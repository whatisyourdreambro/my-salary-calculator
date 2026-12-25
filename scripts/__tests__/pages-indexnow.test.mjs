import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createPagesIndexNowManifest, validatePagesIndexNowManifest, assertPagesNotificationVerification,
  submitPagesNotificationOnce, readCanonicalSitemap, assertLocalIndexNowContext } from '../pages-indexnow.mjs';
import { assertIndexNowProduction } from '../indexnow-ping.mjs';
const commit = 'a'.repeat(40), marker = { mode: 'production', adsDisabled: false, buildId: 'fixture', outputHash: 'b'.repeat(64), sourceHash: 'c'.repeat(64) };
const url = 'https://www.moneysalary.com/guides/fixture';
const previous = { ok: true, entries: new Map([[url, '2026-10-16']]) };
const build = { ok: true, entries: new Map([[url, '2026-10-17']]) };
const make = (overrides = {}) => createPagesIndexNowManifest({ commit, marker, previous, build, ...overrides });
test('local notification cannot use dirty or mismatched source, QA flags, CI impersonation or another receipt directory', () => {
  const root = fileURLToPath(new URL('../..', import.meta.url));
  const options = { commit, receiptDirectory: path.join(root, '.artifacts/pages-release-local', commit), env: {} };
  const local = { head: commit, status: '', origin: 'https://github.com/whatisyourdreambro/my-salary-calculator.git' };
  assert.doesNotThrow(() => assertLocalIndexNowContext('capture', options, local));
  for (const change of [{ head: 'b'.repeat(40) }, { status: ' M source' }, { origin: 'https://example.invalid/repo' }])
    assert.throws(() => assertLocalIndexNowContext('submit', options, { ...local, ...change }));
  for (const env of [{ GITHUB_ACTIONS: 'true' }, { MSY_QA_MODE: '1' }])
    assert.throws(() => assertLocalIndexNowContext('capture', { ...options, env }, local));
  assert.throws(() => assertLocalIndexNowContext('submit', { ...options, receiptDirectory: root }, local));
});
test('Pages delta captures only changed URLs and rejects QA/tampered identity', () => {
  const manifest = make(); assert.deepEqual(manifest.plan.urls, [url]);
  assert.deepEqual(validatePagesIndexNowManifest(manifest, { commit, marker }), manifest);
  assert.throws(() => make({ marker: { ...marker, adsDisabled: true } }));
  assert.throws(() => validatePagesIndexNowManifest({ ...manifest, commit: 'd'.repeat(40) }, { commit, marker }));
  assert.throws(() => validatePagesIndexNowManifest(manifest, { commit, marker: { ...marker, buildId: 'other' } }));
  for (const change of [{ previous: { ...previous, ok: false } }, { build: { ...build, ok: false } }, { commit: commit.slice(0, 7) },
    ...[{ mode: 'qa' }, { buildId: '' }, { outputHash: 'short' }, { sourceHash: 'short' }].map(part => ({ marker: { ...marker, ...part } })),
    { previous: { ok: true, entries: new Map() } }, { build: { ok: true, entries: new Map([[url, 20261017]]) } }])
    assert.throws(() => make(change), JSON.stringify(change));
  assert.throws(() => make({ build: { ok: true, entries: new Map([['https://www.moneysalary.com/adgk/fixture', null]]) } }));
});
test('Pages QA cannot submit even with force or paths disguised as root', () => {
  // The same call from the production stage passes, so only the QA path or flag refuses the others.
  assert.doesNotThrow(() => assertIndexNowProduction({ INDEXNOW_FORCE: '1' }, path.resolve('.pages-build')));
  assert.throws(() => assertIndexNowProduction({ INDEXNOW_FORCE: '1' }, path.resolve('.pages-qa')));
  assert.throws(() => assertIndexNowProduction({ MSY_QA_PAGES_STAGE: '1', INDEXNOW_FORCE: '1' }));
});
test('notification requires exact successful HTTP evidence', () => {
  const manifest = make(), pins = { deploymentId: 'fixture-id', commit, buildId: marker.buildId, artifactHash: marker.outputHash, sourceHash: marker.sourceHash, configurationHash: 'e'.repeat(64), purgeVerified: true };
  const good = { finished: true, pins, purgeVerified: true, expectedRequests: 16, attemptedRequests: 16, passedRequests: 16, canonicalVerifiedBefore: true, canonicalVerifiedAfter: true, executedDocumentJavaScript: false, followedRedirects: 0, subresourceRequests: 0, automaticRetries: 0 };
  assert.doesNotThrow(() => assertPagesNotificationVerification(good, pins, manifest));
  assert.throws(() => assertPagesNotificationVerification({ ...good, finished: false }, pins, manifest));
  assert.throws(() => assertPagesNotificationVerification({ ...good, pins: { ...pins, deploymentId: 'other' } }, pins, manifest));
  assert.throws(() => assertPagesNotificationVerification({ ...good, passedRequests: 0 }, pins, manifest));
  assert.throws(() => assertPagesNotificationVerification({ ...good, purgeVerified: false }, pins, manifest));
  for (const change of [{ canonicalVerifiedBefore: false }, { canonicalVerifiedAfter: false }, { expectedRequests: 15 }, { attemptedRequests: 15 },
    { executedDocumentJavaScript: true }, { followedRedirects: 1 }, { subresourceRequests: 1 }, { automaticRetries: 1 }])
    assert.throws(() => assertPagesNotificationVerification({ ...good, ...change }, pins, manifest), JSON.stringify(change));
  // The pins and the evidence agree with each other but not with the captured manifest, or the pins record no purge.
  for (const change of [{ commit: 'd'.repeat(40) }, { buildId: 'other' }, { artifactHash: 'd'.repeat(64) }, { sourceHash: 'd'.repeat(64) },
    { purgeVerified: false }, { configurationHash: undefined }]) {
    const other = { ...pins, ...change };
    assert.throws(() => assertPagesNotificationVerification({ ...good, pins: other }, other, manifest), JSON.stringify(change));
  }
  assert.throws(() => assertPagesNotificationVerification({ ...good, pins: { ...pins, sourceHash: 'f'.repeat(64) } }, pins, manifest));
});
test('notification claims before POST, saves only sanitized status, never resends', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'msy-pages-indexnow-')), receiptFile = path.join(dir, 'receipt.json');
  let requests = 0; const manifest = make();
  const args = { manifest, deploymentId: 'fixture-id', receiptFile, key: 'd'.repeat(32), fetchFn: async (target, options) => {
    requests++; assert.equal(JSON.parse(readFileSync(receiptFile)).state, 'claimed');
    assert.ok(['https://api.indexnow.org/indexnow', 'https://searchadvisor.naver.com/indexnow'].includes(target));
    assert.equal(options.redirect, 'error'); assert.deepEqual(JSON.parse(options.body).urlList, [url]);
    return new Response(null, { status: 202 });
  } };
  try {
    for (const key of [undefined, 'd'.repeat(31), 'D'.repeat(32)]) await assert.rejects(submitPagesNotificationOnce({ ...args, key }));
    assert.equal(requests, 0); assert.equal(existsSync(receiptFile), false);
    const result = await submitPagesNotificationOnce(args); assert.equal(result.state, 'completed'); assert.equal(requests, 2);
    await submitPagesNotificationOnce(args); assert.equal(requests, 2);
    // A receipt of another deployment or another manifest is not evidence for this one.
    await assert.rejects(submitPagesNotificationOnce({ ...args, deploymentId: 'other-id' }));
    await assert.rejects(submitPagesNotificationOnce({ ...args, manifest: make({ build: previous }) })); assert.equal(requests, 2);
    assert.ok(!readFileSync(receiptFile, 'utf8').includes('d'.repeat(32)));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
test('ambiguous notification stops subsequent attempts; empty delta sends nothing', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'msy-pages-indexnow-'));
  let requests = 0;
  const args = { manifest: make(), deploymentId: 'fixture-id', receiptFile: path.join(dir, 'bad.json'), key: 'd'.repeat(32), fetchFn: async () => { requests++; throw Error('private transport detail'); } };
  try {
    await assert.rejects(submitPagesNotificationOnce(args)); assert.equal(requests, 2);
    await assert.rejects(submitPagesNotificationOnce(args)); assert.equal(requests, 2);
    assert.ok(!readFileSync(args.receiptFile, 'utf8').includes('private transport detail'));
    const empty = await submitPagesNotificationOnce({ ...args, manifest: make({ build: previous }), receiptFile: path.join(dir, 'empty.json') });
    assert.equal(empty.state, 'completed'); assert.equal(requests, 2);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
test('canonical sitemap reader is bounded non-rendering and refuses redirects', async () => {
  let calls = 0;
  const result = await readCanonicalSitemap(async (target, options) => {
    calls++; assert.equal(target, 'https://www.moneysalary.com/sitemap.xml'); assert.equal(options.redirect, 'manual');
    assert.match(options.headers.get('user-agent'), /MoneySalary-QA/);
    return new Response(`<urlset><url><loc>${url}</loc><lastmod>2026-10-17</lastmod></url></urlset>`);
  });
  assert.equal(result.ok, true); assert.equal(calls, 1);
  await assert.rejects(readCanonicalSitemap(async () => new Response(null, { status: 302, headers: { location: 'https://example.invalid/' } })));
  await assert.rejects(readCanonicalSitemap(async () => new Response(`<urlset><url><loc>${url}</loc></url></urlset>`, { status: 503 })));
});
