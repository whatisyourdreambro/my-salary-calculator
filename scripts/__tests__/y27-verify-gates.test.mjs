// 2026-12-25 scripts-11: 점검 스크립트가 "보지 못한 것"을 통과로 세던 구멍의 회귀 시험.
// 실제 스크립트를 임시 폴더의 작은 가짜 저장소에서 돌린다(네트워크·서버 없음).
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const SCRIPTS = fileURLToPath(new URL('..', import.meta.url));

function fixture(t, script) {
  const root = mkdtempSync(path.join(tmpdir(), 'msy y27 gate '));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const write = (relative, contents) => {
    const file = path.join(root, relative);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, contents);
  };
  mkdirSync(path.join(root, 'scripts'));
  cpSync(path.join(SCRIPTS, script), path.join(root, 'scripts', script));
  const run = (env = {}) => {
    const r = spawnSync(process.execPath, [path.join(root, 'scripts', script)], { cwd: root, encoding: 'utf8', timeout: 20000, env: { ...process.env, ...env } });
    return { status: r.status, output: r.stdout + r.stderr };
  };
  return { root, write, run };
}

const profile = (payout, source = '    sourceFile: "src/a.ts",\n') =>
  `  {\n    calcSlug: "a-bonus",\n    nameKo: "가",\n${source}    payouts: [\n${payout}    ],\n  },\n`;
const payout = (field) => `      {\n        year: 2026,\n${field}      },\n`;

test('verify-bonus-data: every payout must yield exactly one number', (t) => {
  const { write, run } = fixture(t, 'verify-bonus-data.mjs');
  write('src/a.ts', 'export const rate = 150;\n');
  write('src/data/bonusData.ts', profile(payout('        percentOfBase: 150,\n')));
  assert.equal(run().status, 0, run().output);

  // 줄 끝 주석이 붙어 읽히지 않는 틀린 값 — 종전에는 검사 없이 통과했다
  write('src/data/bonusData.ts', profile(payout('        percentOfBase: 150,\n') + payout('        percentOfBase: 999, // 오타\n')));
  const skipped = run();
  assert.equal(skipped.status, 1, skipped.output);
  assert.match(skipped.output, /숫자 필드가 정확히 1개가 아닌 지급 기록 1건/);

  // 한 줄 객체는 year 도 숫자도 줄 스캔에 걸리지 않는다 — 통째로 사라지지 않고 실패해야 한다
  write('src/data/bonusData.ts', profile(payout('        percentOfBase: 150,\n') + '      { year: 2025, percentOfBase: 999 },\n'));
  const oneLine = run();
  assert.equal(oneLine.status, 1, oneLine.output);
  assert.match(oneLine.output, /읽지 못한 숫자 필드 1줄/);
});

test('verify-bonus-data: a profile without its own sourceFile is not checked against the previous one', (t) => {
  const { write, run } = fixture(t, 'verify-bonus-data.mjs');
  write('src/a.ts', 'export const rate = 150;\n');
  const good = payout('        percentOfBase: 150,\n');
  write('src/data/bonusData.ts', profile(good) + profile(good, ''));
  const r = run();
  assert.equal(r.status, 1, r.output);
  assert.match(r.output, /sourceFile 이전에 등장한 숫자 필드 1건/);
});

test('verify-tax-constants: the 2027 pointer needs every rate status to read "confirmed"', (t) => {
  const { write, run } = fixture(t, 'verify-tax-constants.mjs');
  const status = (body) => `export const INSURANCE_RATES_2027_STATUS: Readonly<Record<string, "confirmed" | "provisional">> = {\n${body}};\n`;
  const env = { VERIFY_TAX_NOW: '2027-01-02T00:00:00+09:00' };
  write('scripts/tax-constants-allow.json', '{ "files": [] }');
  write('src/config/currentRates.ts', 'export const CURRENT_RATES_YEAR: RateYear = 2027;\n');
  write('src/app/calc/samsung-bonus/model.ts', 'export {};\n');
  write('src/lib/taxConstants2027.ts', status('  PENSION: "confirmed", // provisional 이었음\n  HEALTH: "confirmed",\n'));
  assert.equal(run(env).status, 0, run(env).output);
  for (const body of ['  PENSION: "confirmed",\n  EMPLOYMENT: "provisional",\n', '  PENSION: "confirmed",\n  EMPLOYMENT: "announced",\n', '  PENSION: "confirmed",\n  EMPLOYMENT: EMPLOYMENT_STATUS,\n',
    '  PENSION: "confirmed",\n  "EMPLOYMENT": "provisional",\n', '  PENSION: "confirmed",\n  EMPLOYMENT,\n']) {
    write('src/lib/taxConstants2027.ts', status(body));
    const r = run(env);
    assert.equal(r.status, 1, r.output);
    assert.match(r.output, /확인 안 된 2027 요율: EMPLOYMENT —/);
  }
  write('src/lib/taxConstants2027.ts', status(''));
  assert.match(run(env).output, /항목을 읽지 못함/);
  assert.equal(run(env).status, 1);
});

test('verify-qa-safety: a hand-started Chrome with a CDP port is an unmanaged launcher', (t) => {
  const { write, run } = fixture(t, 'verify-qa-safety.mjs');
  for (const file of ['qa-crawl.ts', 'qa-english.ts', 'qa-calculator-routes.mjs', 'qa-cloudflare-http.mjs', 'qa-pages-http.mjs']) {
    write(`scripts/${file}`, 'export const run = (url) => fetchQaDocument(url);\n');
  }
  for (const file of ['trend-publish/verify-prod.mjs', 'naver-template-panel.ts', 'indexnow-ping.mjs', 'health-check.mjs', 'crawl-cache-sampler.mjs']) {
    write(`scripts/${file}`, '// qa-production-http.cjs\nexport const run = (url) => fetchProductionQaDocument(url);\n');
  }
  write('scripts/trend-publish/publish-approved.mjs', 'export {};\n');
  write('lighthouserc.cjs', '// qa-safety.cjs qa:start blockedUrlPatterns\n');
  const pkg = Object.fromEntries(['dev', 'qa:dev', 'qa:build', 'qa:start'].map((name) => [name, 'node scripts/qa-server.mjs']));
  for (const name of ['qa:crawl', 'qa:english', 'ad-depth']) pkg[name] = 'node scripts/qa-run.mjs';
  write('package.json', JSON.stringify({ scripts: pkg }));
  assert.equal(run().status, 0, run().output);

  write('scripts/probe-cdp.mjs', "spawn(chrome, ['--remote-" + "debugging-port=9222', url]);\n");
  write('scripts/probe.py', 'import ' + 'playwright.sync_api as p\n');
  const r = run();
  assert.equal(r.status, 1);
  assert.match(r.output, /scripts\/probe-cdp\.mjs: unmanaged browser launcher/);
  assert.match(r.output, /scripts\/probe\.py: unmanaged browser launcher/);
});

test('verify-no-adsense-figures: covers every tracked text file and never passes on nothing', (t) => {
  const { root, write } = fixture(t, 'verify-no-adsense-figures.mjs');
  const guard = path.join(SCRIPTS, 'verify-no-adsense-figures.mjs');
  const run = () => spawnSync(process.execPath, [guard, root], { encoding: 'utf8' });
  const sample = '# 페이지 ' + 'RP' + 'M ' + '$' + '0.00\n';
  execFileSync('git', ['init', '-q'], { cwd: root });
  const empty = run();
  assert.notEqual(empty.status, 0);
  assert.match(empty.stderr, /검사할 추적 파일이 없습니다/);
  for (const file of ['scripts/note.py', 'public/llms.txt', 'workers/a.ts', 'migrations/1.sql', 'src/notes.md']) write(file, sample);
  write('src/data/a.json', JSON.stringify({ note: sample }));
  execFileSync('git', ['add', 'public', 'workers', 'migrations', 'src', 'scripts/note.py'], { cwd: root });
  const r = run();
  assert.equal(r.status, 1);
  assert.deepEqual(r.stdout.trim().split(/\r?\n/).sort(), ['migrations/1.sql:1 [rpm]', 'public/llms.txt:1 [rpm]', 'scripts/note.py:1 [rpm]', 'src/notes.md:1 [rpm]', 'workers/a.ts:1 [rpm]']);
});

test('the storage checks refuse to run with stripped asserts, and npm audit always includes dev packages', () => {
  for (const name of ['contact', 'fixed-feedback', 'participation']) {
    const source = readFileSync(path.join(SCRIPTS, `verify-${name}-storage.py`), 'utf8');
    assert.match(source, /if not __debug__:/);
    assert.ok(source.indexOf('if not __debug__:') < source.search(/^\s*assert /m), name);
  }
  const audit = readFileSync(path.join(SCRIPTS, 'verify-framework-security.mjs'), 'utf8');
  assert.match(audit, /'audit', '--json', '--include=dev', '--include=optional', '--include=peer'/);
});
