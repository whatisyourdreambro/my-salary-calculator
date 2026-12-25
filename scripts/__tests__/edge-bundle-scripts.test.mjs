// scripts/verify-edge-bundle.mjs · scripts/check-worker-size.mjs 픽스처 테스트 (2026-09-25 B1)
// 실행: node --test scripts/__tests__/edge-bundle-scripts.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPTS = fileURLToPath(new URL('..', import.meta.url));
const run = (script, arg) => spawnSync(process.execPath, [join(SCRIPTS, script), arg], { encoding: 'utf8' });

/** 가짜 .next — edge 청크 1개 + 매니페스트가 배정한 route 1개, 각각 소스맵 포함 */
function fakeNext({ chunkSources, routeSources }) {
  const dir = mkdtempSync(join(tmpdir(), 'edge-bundle-'));
  mkdirSync(join(dir, 'server', 'edge-chunks'), { recursive: true });
  mkdirSync(join(dir, 'server', 'app', 'widget', 'dsr'), { recursive: true });
  writeFileSync(join(dir, 'server', 'edge-chunks', '901.js'), '');
  writeFileSync(join(dir, 'server', 'edge-chunks', '901.js.map'), JSON.stringify({ version: 3, sources: chunkSources }));
  writeFileSync(join(dir, 'server', 'app', 'widget', 'dsr', 'route.js'), '');
  writeFileSync(join(dir, 'server', 'app', 'widget', 'dsr', 'route.js.map'), JSON.stringify({ version: 3, sources: routeSources }));
  writeFileSync(
    join(dir, 'server', 'middleware-manifest.json'),
    JSON.stringify({
      version: 3,
      middleware: {},
      functions: {
        '/widget/dsr/route': { page: '/widget/dsr/route', files: ['server/middleware-build-manifest.js', 'server/app/widget/dsr/route.js'] },
        '/glossary/[slug]/page': { page: '/glossary/[slug]/page', files: ['server/edge-chunks/901.js'] },
      },
    }),
  );
  return dir;
}

test('verify-edge-bundle: searchIndex in a shared edge chunk fails with the owning routes', (t) => {
  const dir = fakeNext({
    chunkSources: ['webpack://_N_E/./src/components/Header.tsx', 'webpack://_N_E/./src/lib/searchIndex.ts'],
    routeSources: ['webpack://_N_E/./src/app/widget/dsr/route.ts'],
  });
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const r = run('verify-edge-bundle.mjs', dir);
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, /FAIL {2}server\/edge-chunks\/901\.js \(사용: \/glossary\/\[slug\]\/page\)/);
  assert.match(r.stdout, /\.\/src\/lib\/searchIndex\.ts/);
});

test('verify-edge-bundle: simpleCalculators in a route bundle (manifest file) fails', (t) => {
  const dir = fakeNext({
    chunkSources: ['webpack://_N_E/./src/components/Header.tsx'],
    routeSources: ['webpack://_N_E/./src/app/widget/dsr/route.ts', 'webpack://_N_E/./src/lib/simpleCalculators/batch1.ts'],
  });
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const r = run('verify-edge-bundle.mjs', dir);
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, /server\/app\/widget\/dsr\/route\.js \(사용: \/widget\/dsr\/route\)/);
});

test('verify-edge-bundle: clean bundle passes and company/guide data is INFO only', (t) => {
  const dir = fakeNext({
    chunkSources: [
      'webpack://_N_E/./src/components/header/HeaderSearch.tsx',
      'webpack://_N_E/./src/data/krCompanies_Batch2.ts',
      'webpack://_N_E/./src/lib/guidesMeta.generated.ts',
      'webpack://_N_E/./src/lib/widgets/dsrLimit.ts',
    ],
    routeSources: ['webpack://_N_E/./src/app/widget/dsr/route.ts'],
  });
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const r = run('verify-edge-bundle.mjs', dir);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /INFO .*krCompanies_Batch 1개/);
  assert.match(r.stdout, /INFO .*guidesMeta\.generated 1개/);
  assert.match(r.stdout, /금지 모듈 0건/);
});

test('verify-edge-bundle: missing build output is not a pass', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'edge-bundle-empty-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const r = run('verify-edge-bundle.mjs', dir);
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stderr, /middleware-manifest\.json 없음/);
});

/** Next 15/OpenNext: middleware remains Edge; DSR is a traced Node route. */
function fakeNodeNext({ chunkSources = ['./src/lib/widgets/dsrLimit.ts'], middlewareSources = ['./src/middleware.ts'] } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'node-bundle-'));
  const put = (file, text) => {
    const parts = file.split('/');
    mkdirSync(join(dir, ...parts.slice(0, -1)), { recursive: true });
    writeFileSync(join(dir, ...parts), text);
  };
  put('server/src/middleware.js', '');
  put('server/src/middleware.js.map', JSON.stringify({ version: 3, sources: middlewareSources }));
  put('server/middleware-manifest.json', JSON.stringify({ functions: {}, middleware: { '/': { page: '/', files: ['server/edge-runtime-webpack.js', 'server/src/middleware.js'] } } }));
  put('server/app-paths-manifest.json', JSON.stringify({ '/widget/dsr/route': 'app/widget/dsr/route.js' }));
  put('server/app/widget/dsr/route.js', '');
  put('server/app/widget/dsr/route.js.map', JSON.stringify({ version: 3, sources: ['./src/app/widget/dsr/route.ts'] }));
  put('server/app/widget/dsr/route.js.nft.json', JSON.stringify({ version: 1, files: ['../../../chunks/321.js', '../../../webpack-runtime.js', '../../../../../node_modules/next/dist/server/next-server.js'] }));
  put('server/chunks/321.js', '');
  put('server/chunks/321.js.map', JSON.stringify({ version: 3, sources: chunkSources }));
  return dir;
}

test('verify-edge-bundle: Next 15 middleware plus traced Node DSR passes without edge-chunks', (t) => {
  const dir = fakeNodeNext();
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const result = run('verify-edge-bundle.mjs', dir);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /소스맵 3개 검사/);
});

test('verify-edge-bundle: Node DSR traced chunk containing the calculator registry fails', (t) => {
  const dir = fakeNodeNext({ chunkSources: ['webpack://_N_E/./src/lib/simpleCalculators/batch1.ts'] });
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const result = run('verify-edge-bundle.mjs', dir);
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout, /server\/chunks\/321\.js.*node trace/);
  assert.match(result.stdout, /simpleCalculators\/batch1\.ts/);
});

test('verify-edge-bundle: middleware source map is inspected without edge-chunks', (t) => {
  const dir = fakeNodeNext({ middlewareSources: ['webpack://_N_E/./src/lib/searchIndexEn.ts'] });
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const result = run('verify-edge-bundle.mjs', dir);
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout, /server\/src\/middleware\.js.*searchIndexEn/s);
});

test('verify-edge-bundle: a missing Node chunk map cannot pass because other maps exist', (t) => {
  const dir = fakeNodeNext();
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  unlinkSync(join(dir, 'server/chunks/321.js.map'));
  const result = run('verify-edge-bundle.mjs', dir);
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout, /검사 공백.*server\/chunks\/321\.js/);
});

test('verify-edge-bundle: missing Node route trace and invalid sources both fail closed', (t) => {
  const dir = fakeNodeNext();
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  writeFileSync(join(dir, 'server/chunks/321.js.map'), JSON.stringify({ version: 3, sources: [] }));
  const invalid = run('verify-edge-bundle.mjs', dir);
  assert.equal(invalid.status, 1, invalid.stdout + invalid.stderr);
  assert.match(invalid.stderr, /소스맵 파싱 실패: .*321\.js\.map/);
  unlinkSync(join(dir, 'server/app/widget/dsr/route.js.nft.json'));
  const result = run('verify-edge-bundle.mjs', dir);
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /매니페스트\/trace 검사 불가/);
});

test('check-worker-size: sums gzip per file, skips nop-build-log.json, exits 0', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'worker-size-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, '__next-on-pages-dist__', 'functions'), { recursive: true });
  writeFileSync(join(dir, 'index.js'), 'export default {};\n'.repeat(100));
  writeFileSync(join(dir, '__next-on-pages-dist__', 'functions', 'a.func.js'), 'x'.repeat(5000));
  writeFileSync(join(dir, 'nop-build-log.json'), '{}');
  const r = run('check-worker-size.mjs', dir);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /파일 2개 \(nop-build-log\.json 제외;/);
  assert.match(r.stdout, /__next-on-pages-dist__\/functions\/a\.func\.js/);
  assert.match(r.stdout, /OK {2}경고선까지 여유/);
});

test('check-worker-size: missing output directory exits 1', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'worker-size-missing-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const r = run('check-worker-size.mjs', join(dir, 'nope'));
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stderr, /산출물 디렉터리 없음/);
});
