// The repository is public. Console exports (ad, search and traffic reports) are kept in dated local folders;
// this check fails when one of them becomes tracked or stops being ignored (SEC-13, 2026-12-25). Local git only.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('../../', import.meta.url));
const PRIVATE = /^(?:docs\/(?:revenue-audit-|search-console|invalid-traffic-|naver-blog-100-)[^/]*\/|docs\/[^/]+\.zip$|docs\/drafts\/adsense-support-|hf70\.html$)/;
const ignored = path => spawnSync('git', ['check-ignore', '--no-index', '-q', path], { cwd, windowsHide: true }).status;

test('no authenticated console export is tracked', () => {
  const tracked = execFileSync('git', ['ls-files', '-z'], { cwd, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, windowsHide: true }).split('\0');
  assert.ok(tracked.includes('package.json'));
  assert.deepEqual(tracked.filter(path => PRIVATE.test(path)), []);
});

test('new dated export folders are ignored, public documents are not', () => {
  for (const path of ['docs/revenue-audit-2099-01-01/a.csv', 'docs/search-console/runs/a.json', 'docs/search-console-2099-01-01/a.csv',
    'docs/invalid-traffic-2099-01-01/a.md', 'docs/naver-blog-100-2099-01-01/a.md', 'docs/a.zip', 'docs/drafts/adsense-support-a.md', 'hf70.html']) {
    assert.match(path, PRIVATE); assert.equal(ignored(path), 0, `${path} must be ignored`);
  }
  for (const path of ['docs/naver-blog/08-new.md', 'docs/revenue-masterplan-2026-09.md', 'docs/drafts/new.md'])
    assert.equal(ignored(path), 1, `${path} must stay trackable`);
});
