// Static contracts only: tracked files and git metadata, no network, no browser.
// 2026-12-25: SEC-10 (actions pinned to commits), SEC-11 (weekly advisory check), SEC-03 (security contact),
// PERF-03 / BRAND-03 (new icons and manifest reach returning visitors), season page cache list.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { parse } from 'yaml';
import { pagesRoutingConfig } from '../../next.config.mjs';
import { PUBLIC_BUILD_KEYS } from '../lib/pages-export.mjs';

const url = path => new URL(`../../${path}`, import.meta.url);
const read = path => readFileSync(url(path), 'utf8');
const workflows = readdirSync(url('.github/workflows')).filter(name => /\.ya?ml$/.test(name));

test('every workflow action is pinned to a full commit with its version in a comment', () => {
  let seen = 0;
  for (const name of workflows) {
    for (const line of read(`.github/workflows/${name}`).split(/\r?\n/)) {
      if (!/^\s*(?:-\s+)?uses:/.test(line)) continue;
      seen++;
      assert.match(line, /uses: [\w.-]+\/[\w./-]+@[a-f0-9]{40} # v\d+\.\d+\.\d+$/, `${name}: ${line.trim()}`);
    }
  }
  assert.ok(seen > 0);
});

test('the weekly run checks new package advisories without a second job called verify', () => {
  const { jobs } = parse(read('.github/workflows/ci.yml'));
  const weekly = jobs['security-weekly'];
  assert.equal(weekly.if, "github.event_name == 'schedule' || github.event_name == 'workflow_dispatch'");
  assert.equal(weekly['continue-on-error'], undefined);
  assert.deepEqual(weekly.steps.filter(step => step.run).map(step => step.run), ['npm ci', 'npm run verify:framework-security']);
  assert.ok(weekly.steps.every(step => step['continue-on-error'] === undefined));
  assert.deepEqual(Object.entries(jobs).filter(([id, job]) => id === 'verify' || job.name === 'verify').map(([id]) => id), ['verify']);
  assert.ok(jobs.verify.steps.some(step => step.run === 'npm run verify:framework-security'), 'the push gate keeps the same check');
});

test('both security.txt copies are equal, name the contact form first and carry one readable expiry date', () => {
  const fields = path => read(path).split(/\r?\n/).filter(line => line && !line.startsWith('#'));
  const main = fields('public/.well-known/security.txt');
  assert.deepEqual(fields('public/security.txt'), main);
  assert.equal(main.find(line => line.startsWith('Contact:')), 'Contact: https://www.moneysalary.com/contact');
  const expires = main.filter(line => line.startsWith('Expires:'));
  assert.equal(expires.length, 1);
  // The format only: a comparison with today would stop an unrelated release on the day the date passes.
  assert.match(expires[0], /^Expires: \d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/);
  assert.ok(Number.isFinite(Date.parse(expires[0].slice(9))));
  assert.ok(existsSync(url('SECURITY.md')), 'Policy points to the repository security policy');
});

test('manifest icons share one version query and name files that exist', () => {
  const versions = new Set();
  for (const path of ['public/manifest.webmanifest', 'public/manifest.en.webmanifest']) {
    const manifest = JSON.parse(read(path));
    for (const icon of [...manifest.icons, ...manifest.shortcuts.flatMap(item => item.icons)]) {
      const [file, query] = icon.src.split('?');
      assert.ok(existsSync(url(`public${file}`)), `${path}: ${icon.src}`);
      versions.add(query);
    }
  }
  assert.equal(versions.size, 1);
  assert.match([...versions][0], /^v=\d+$/);
});

test('.env.local.example lists every public build name once and never a value', () => {
  const lines = read('.env.local.example').split(/\r?\n/).filter(line => line && !line.startsWith('#'));
  assert.ok(lines.every(line => /^[A-Z][A-Z0-9_]*=$/.test(line)), 'names only: this file is public');
  assert.deepEqual(lines.map(line => line.slice(0, -1)).filter(name => name.startsWith('NEXT_PUBLIC_')).sort(), [...PUBLIC_BUILD_KEYS].sort());
});

test('season and policy pages all have the six-hour document cache rule', async () => {
  const { headers } = await pagesRoutingConfig();
  const listed = headers.map(rule => rule.source).filter(source => /^\/(?:[a-z0-9-]+-20(?:26|27)|year-end-tax[a-z0-9-]*)$/.test(source)).sort();
  const pages = readdirSync(url('src/app'), { withFileTypes: true })
    .filter(entry => entry.isDirectory() && /-20(?:26|27)$|^year-end-tax/.test(entry.name) && existsSync(url(`src/app/${entry.name}/page.tsx`)))
    .map(entry => `/${entry.name}`).sort();
  assert.deepEqual(listed, pages);
});
