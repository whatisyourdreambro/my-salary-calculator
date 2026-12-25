// All responses and GitHub references are synthetic; no publisher/network calls.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { crc32, deflateSync } from 'node:zlib';
import { pagesReleaseCases } from '../verify-pages-release-http.mjs';
import { ATTESTATION_PATH, articleContract, assertCloudVerificationContext, assertAttestationMatches,
  validateAttestation, assertPromotion, readNativeAttestation, waitForNativeAttestation,
  captureCloudSitemap, verifyNativePublicRelease, cloudIndexNowPlan, submitCloudIndexNowOnce,
  verifyCloudArticle, assertCloudRemoteRef, cloudFailureDiagnostic, cloudIndexNowSummary,
  cloudIndexNowStepSummary, reportCloudIndexNow, main } from '../pages-cloud-verify.mjs';

const COMMIT = 'a'.repeat(40), ORIGIN = 'https://www.moneysalary.com';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const sitemap = Buffer.from('<urlset><url><loc>' + ORIGIN + '/</loc></url><url><loc>' + ORIGIN + '/guides/approved-article</loc><lastmod>2026-10-18</lastmod></url></urlset>');
function attestation() { return { schema: 'moneysalary-native-pages-release-v1', schemaVersion: 1, mode: 'production', adsDisabled: false,
  commit: COMMIT, branch: 'codex/pages-production', buildId: 'synthetic-build', sourceHash: 'b'.repeat(64), lockHash: 'c'.repeat(64),
  publicConfigHash: 'd'.repeat(64), sitemapSha256: sha(sitemap), ci: { runId: 21, jobId: 22 }, approval: { runId: 31, actor: 'whatisyourdreambro' } }; }
function promotion() { return { schemaVersion: 1, commit: COMMIT, branch: 'codex/pages-production', previousCommit: 'f'.repeat(40),
  runId: 31, runAttempt: 1, ci: { runId: 21, jobId: 22 }, promotedAt: '2026-10-18T01:00:00.000Z', promoted: true }; }
function context() { return {
  env: { GITHUB_ACTIONS: 'true', GITHUB_EVENT_NAME: 'workflow_dispatch', GITHUB_REF: 'refs/heads/main', GITHUB_SHA: COMMIT,
    GITHUB_REPOSITORY: 'whatisyourdreambro/my-salary-calculator', GITHUB_REPOSITORY_OWNER: 'whatisyourdreambro',
    GITHUB_ACTOR: 'whatisyourdreambro', GITHUB_TRIGGERING_ACTOR: 'whatisyourdreambro', GITHUB_RUN_ID: '31',
    GITHUB_RUN_ATTEMPT: '1', PAGES_CLOUD_PUBLISH_ENABLED: 'true', GITHUB_TOKEN: 'offline-generated-github-token' },
  event: { repository: { full_name: 'whatisyourdreambro/my-salary-calculator', owner: { login: 'whatisyourdreambro' } },
    sender: { login: 'whatisyourdreambro' }, ref: 'main', inputs: { approved_commit: COMMIT } },
}; }
function guarded(raw, init) {
  const url = new URL(raw); assert.equal(url.origin, ORIGIN); assert.equal(url.hash, '');
  assert.ok(['GET', 'HEAD'].includes(init.method)); assert.equal(init.redirect, 'manual'); assert.equal(init.credentials, 'omit');
  assert.match(init.headers.get('user-agent'), /MoneySalary-QA\/1\.0/); assert.ok(init.signal instanceof AbortSignal);
  for (const name of ['authorization', 'cookie', 'host', 'cache-control', 'pragma']) assert.equal(init.headers.get(name), null);
  return url.pathname + url.search;
}
function attestationResponse(value = attestation(), change = () => {}) {
  const headers = new Headers({ 'content-type': 'application/json', 'cache-control': 'private, no-store',
    'cdn-cache-control': 'no-store', 'cloudflare-cdn-cache-control': 'no-store', 'cf-cache-status': 'DYNAMIC',
    'x-robots-tag': 'noindex, nofollow', 'x-moneysalary-build': value.buildId });
  const output = { headers, status: 200, body: JSON.stringify(value) }; change(output);
  return new Response(output.body, { status: output.status, headers });
}

test('native context requires exact owner approval, commit, first run, no CF credentials or QA flags', () => {
  const { env, event } = context(); assert.equal(assertCloudVerificationContext(COMMIT, env, COMMIT, event), null);
  for (const change of [e => e.GITHUB_RUN_ATTEMPT = '2', e => e.GITHUB_SHA = 'b'.repeat(40),
    e => e.GITHUB_ACTOR = 'other', e => e.CF_API_TOKEN = 'never-print', e => e.CLOUDFLARE_OAUTH_TOKEN = 'never-print',
    e => e.NEXT_PUBLIC_ADS_DISABLED = '1', e => e.PAGES_CLOUD_PUBLISH_ENABLED = 'false', e => e.GITHUB_TOKEN = '',
    e => e.PAGES_ARTICLE_SLUG = 'unapproved']) {
    const copy = { ...env }; change(copy); assert.throws(() => assertCloudVerificationContext(COMMIT, copy, COMMIT, event));
  }
  assert.throws(() => assertCloudVerificationContext(COMMIT, env, 'b'.repeat(40), event));
  assert.throws(() => assertCloudVerificationContext(COMMIT, env, COMMIT, { ...event, inputs: { approved_commit: 'b'.repeat(40) } }));
  for (const change of [{ MSY_QA_SERVER: '1' }, { GITHUB_TOKEN: 'line\nbreak' }])
    assert.throws(() => assertCloudVerificationContext(COMMIT, { ...env, ...change }, COMMIT, event));
  // A complete, well-formed article is accepted only when the approval form named the same one.
  const article = { PAGES_ARTICLE_SLUG: 'approved-article', PAGES_ARTICLE_MARKER: 'Title' };
  const approved = { ...event, inputs: { approved_commit: COMMIT, article_slug: 'approved-article', article_marker: 'Title' } };
  assert.deepEqual(assertCloudVerificationContext(COMMIT, { ...env, ...article }, COMMIT, approved), { slug: 'approved-article', retire: false, marker: 'Title' });
  assert.throws(() => assertCloudVerificationContext(COMMIT, { ...env, ...article }, COMMIT, event));
  assert.throws(() => assertCloudVerificationContext(COMMIT, env, COMMIT, approved));
});

test('attestation strict allowlist refuses extra secrets, wrong production state or unbound CI/approval IDs', () => {
  assert.deepEqual(validateAttestation(attestation()), attestation()); assert.doesNotThrow(() => assertAttestationMatches(attestation(), promotion()));
  for (const change of [a => a.secret = 'do-not-log', a => a.adsDisabled = true, a => a.branch = 'main',
    a => a.commit = 'short', a => a.buildId = '../other', a => a.ci.runId = '21', a => a.approval.actor = 'other',
    a => a.lockHash = 'bad', a => a.deploymentId = 'invented']) {
    const value = attestation(); change(value); assert.throws(() => validateAttestation(value));
  }
  for (const change of [a => a.ci.jobId++, a => a.approval.runId++, a => a.commit = 'b'.repeat(40)]) {
    const value = attestation(); change(value); assert.throws(() => assertAttestationMatches(value, promotion()));
  }
  assert.doesNotThrow(() => assertPromotion(promotion(), COMMIT, '31'));
  assert.throws(() => assertPromotion({ ...promotion(), promoted: false }, COMMIT, '31'));
  assert.throws(() => assertPromotion(promotion(), COMMIT, '32'));
  for (const change of [p => p.schemaVersion = 2, p => p.commit = 'b'.repeat(40), p => p.branch = 'main', p => p.runAttempt = 2,
    p => p.previousCommit = 'f'.repeat(12), p => p.ci.runId = '21', p => p.ci.jobId = 0, p => p.promotedAt = 'yesterday', p => p.promotedAt = 1]) {
    const value = promotion(); change(value); assert.throws(() => assertPromotion(value, COMMIT, '31'), { code: 'ERR_ASSERTION' });
  }
});

test('manifest GET is fixed, bounded, credential-free and never executes document URLs', async () => {
  let count = 0;
  const value = await readNativeAttestation({ fetchFn: async (raw, init) => {
    assert.equal(guarded(raw, init), ATTESTATION_PATH); count++; return attestationResponse();
  } });
  assert.equal(count, 1); assert.deepEqual(value, attestation());
  assert.deepEqual(await readNativeAttestation({ fetchFn: async () => attestationResponse(attestation(), o => o.headers.delete('cloudflare-cdn-cache-control')) }), attestation());
  assert.equal(await readNativeAttestation({ fetchFn: async () => new Response('Old release', { status: 404 }) }), null);
});

test('manifest rejects redirect, cached or QA headers, oversized JSON and incorrect release header', async () => {
  for (const change of [o => { o.status = 302; o.headers.set('location', 'https://ads.invalid/'); },
    o => o.headers.set('cf-cache-status', 'HIT'), o => o.headers.set('age', '0'),
    o => o.headers.set('x-moneysalary-qa', 'ads-disabled'), o => o.headers.set('x-moneysalary-build', 'old'),
    o => o.headers.set('cloudflare-cdn-cache-control', 'public'), o => o.headers.set('content-length', '16385'),
    o => o.headers.set('content-type', 'text/html'), o => o.headers.delete('x-robots-tag'),
    // Valid JSON one byte over the limit: only the size limit can refuse it.
    o => o.body = o.body.padEnd(16385), o => o.body = '{invalid'] ) {
    let calls = 0;
    await assert.rejects(readNativeAttestation({ fetchFn: async () => { calls++; return attestationResponse(attestation(), change); } }));
    assert.equal(calls, 1);
  }
  assert.deepEqual(await readNativeAttestation({ fetchFn: async () => attestationResponse(attestation(), o => { o.body = o.body.padEnd(16384); }) }), attestation());
});

test('bounded readiness polls only absent/old manifests and matches exact approval before returning', async () => {
  let time = 0, calls = 0; const receipts = [];
  const value = await waitForNativeAttestation(promotion(), {
    attempts: 3, intervalMs: 1000, timeoutMs: 10000, now: () => time, sleep: async ms => { time += ms; },
    persist: r => receipts.push(structuredClone(r)), fetchFn: async (raw, init) => {
      assert.equal(guarded(raw, init), ATTESTATION_PATH); calls++;
      return calls === 1 ? new Response('Absent', { status: 404 }) : attestationResponse({ ...attestation(), commit: calls === 2 ? 'b'.repeat(40) : COMMIT });
    },
  });
  assert.equal(calls, 3); assert.equal(time, 2000); assert.deepEqual(value, attestation()); assert.equal(receipts.at(-1).finished, true);
  assert.deepEqual(receipts.at(-1).polls.map(p => p.state), ['endpoint-absent', 'other-commit', 'expected-commit']);
});

test('readiness stops at its request budget or wrong expected approval without replaying a contract', async () => {
  let count = 0;
  await assert.rejects(waitForNativeAttestation(promotion(), { attempts: 2, intervalMs: 1000, sleep: async () => {},
    fetchFn: async () => { count++; return new Response('Absent', { status: 404 }); } }));
  assert.equal(count, 2); count = 0;
  await assert.rejects(waitForNativeAttestation(promotion(), { fetchFn: async () => {
    count++; return attestationResponse({ ...attestation(), approval: { runId: 999, actor: 'whatisyourdreambro' } });
  } })); assert.equal(count, 1);
  count = 0;
  for (const budget of [{ attempts: 62 }, { attempts: 0 }, { attempts: 1.5 }, { intervalMs: 999 }, { intervalMs: 60001 }, { intervalMs: 1000.5 },
    { timeoutMs: 0 }, { timeoutMs: 1200001 }, { timeoutMs: 1000.5 }])
    await assert.rejects(waitForNativeAttestation(promotion(), { attempts: 1, ...budget, sleep: async () => {},
      fetchFn: async () => { count++; return new Response('Absent', { status: 404 }); } }), { code: 'ERR_ASSERTION' });
  assert.equal(count, 0);
});

function chunk(type, data) { const bytes = Buffer.alloc(data.length + 12); bytes.writeUInt32BE(data.length, 0); bytes.write(type, 4); data.copy(bytes, 8);
  bytes.writeUInt32BE(crc32(bytes.subarray(4, -4)), bytes.length - 4); return bytes; }
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(1200, 0); ihdr.writeUInt32BE(630, 4); ihdr[8] = 8; ihdr[9] = 3;
const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('PLTE', Buffer.alloc(768)), chunk('IDAT', deflateSync(Buffer.alloc(1201 * 630))), chunk('IEND', Buffer.alloc(0))]);
function html(item) {
  if (item.english404) return '<html><head><title>Page not found | Moneysalary</title><meta name="robots" content="noindex, nofollow"></head><body><main data-page-state="not-found"><div lang="en" data-english-page><h1>This English page could not be found</h1><a href="/en">Home</a><a href="/en/calculators">Calculators</a><a href="/en/guides">Guides</a></div></main></body></html>';
  if (item.shareToken) return `<html><head><title>공유된 연봉 결과 | 머니샐러리</title></head><body><main>50,000,000</main><script id="msy-pages-share-bootstrap" type="application/json">${JSON.stringify({ token: item.shareToken })}</script></body></html>`;
  if (item.invalidShare) return '<html><head><title>공유된 연봉 결과 | 머니샐러리</title></head><body><main data-pages-share-invalid="true">Invalid</main></body></html>';
  // Public pages carry one absolute self-canonical (origin only for /), as Next renders them.
  return `<html><head><title>Fixture</title><link rel="canonical" href="${ORIGIN}${item.route === '/' ? '' : item.route}"/><meta name="robots" content="index, follow"/></head><body><main>Fixture</main><script src="https://ads.invalid/never"></script></body></html>`;
}
function cohort(change = () => {}, readAfter = async () => attestation()) {
  const cases = pagesReleaseCases(), calls = [], receipts = []; let refChecks = 0;
  return { calls, receipts, refChecks: () => refChecks, options: {
    assertRef: async () => { refChecks++; }, readAttestation: readAfter, persist: r => receipts.push(structuredClone(r)),
    fetchFn: async (raw, init) => {
      const item = cases[calls.length]; assert.ok(item); assert.equal(guarded(raw, init), item.route); calls.push(item.route);
      const headers = new Headers({ 'content-type': item.png ? 'image/png' : item.staticAsset ? 'application/xml' : 'text/html',
        'cache-control': item.private ? 'private, no-store' : 'public, max-age=0', 'cf-cache-status': item.private ? 'DYNAMIC' : 'MISS' });
      if (item.private) headers.set('cdn-cache-control', 'no-store');
      if (item.robots) headers.set('x-robots-tag', item.robots);
      if (item.ogFallback) headers.set('x-og-fallback', item.ogFallback);
      if (!item.staticAsset) headers.set('x-moneysalary-build', attestation().buildId);
      const output = { status: item.status, headers, body: item.png ? png : item.staticAsset ? sitemap : html(item) }; change(item, output, calls.length);
      return new Response(output.body, { status: output.status, headers });
    },
  } };
}

test('native acceptance reuses all sixteen substantive contracts without fabricated control-plane flags', async () => {
  const f = cohort(), report = await verifyNativePublicRelease(attestation(), promotion(), f.options);
  assert.equal(report.finished, true); assert.equal(f.calls.length, 16); assert.equal(f.refChecks(), 2);
  assert.equal(report.sitemap.sha256, attestation().sitemapSha256); assert.equal(report.attestationVerifiedAfter, true);
  assert.equal(report.controlPlaneVerified, false); assert.equal(report.executedDocumentJavaScript, false);
  for (const field of ['purgeVerified', 'canonicalVerifiedBefore', 'canonicalVerifiedAfter', 'deploymentId', 'configurationHash', 'artifactHash']) assert.equal(field in report, false);
  assert.equal(JSON.stringify(report).includes('ads.invalid'), false);
});

test('wrong build, sitemap, private-cache HIT, broken share, PNG, noindex or wrong canonical fail fast; no second cohort', async () => {
  for (const change of [(item, o) => o.headers.set('x-moneysalary-build', 'old'),
    (item, o) => { if (item.staticAsset) o.body = '<urlset></urlset>'; },
    (item, o, n) => { if (n === 12) o.headers.set('cf-cache-status', 'HIT'); },
    (item, o) => { if (item.shareToken) o.body = '<html>wrong title</html>'; },
    (item, o) => { if (item.png) { o.body = Buffer.from(png); o.body[40] ^= 1; } },
    // G2/PD-02: a prebuilt card served as the fallback, or an unmarked fallback, fails the release.
    (item, o) => { if (item.kind === 'prebuilt-og') o.headers.set('x-og-fallback', 'not-prebuilt'); },
    (item, o) => { if (item.kind === 'fallback-og') o.headers.delete('x-og-fallback'); },
    (item, o) => { if (item.kind === 'home') o.body = o.body.replace('content="index, follow"', 'content="noindex, follow"'); },
    (item, o) => { if (item.kind === 'samsung-calculator') o.body = o.body.replace(`${ORIGIN}/calc/samsung-bonus"`, `${ORIGIN}/"`); },
  ]) {
    const f = cohort(change); await assert.rejects(verifyNativePublicRelease(attestation(), promotion(), f.options));
    assert.ok(f.calls.length <= 12); assert.equal(f.refChecks(), 2); assert.equal(f.receipts.at(-1).finished, false);
  }
});

test('post-cohort manifest change rejects success and retains only sanitized diagnostics', async () => {
  const f = cohort(undefined, async () => ({ ...attestation(), buildId: 'different-build' }));
  await assert.rejects(verifyNativePublicRelease(attestation(), promotion(), f.options));
  assert.equal(f.calls.length, 16); assert.equal(f.receipts.at(-1).identityRecheckFailed, true);
  const transport = cohort(); transport.options.fetchFn = async () => { throw new DOMException('secret response / signed URL', 'TimeoutError'); };
  await assert.rejects(verifyNativePublicRelease(attestation(), promotion(), transport.options));
  assert.equal(JSON.stringify(transport.receipts).includes('secret response'), false); assert.equal(transport.receipts.at(-1).attemptedRequests, 1);
});

test('pre-promotion sitemap capture parses a bounded public document without requesting its URLs', async () => {
  let count = 0;
  const capture = await captureCloudSitemap(COMMIT, { fetchFn: async (raw, init) => {
    assert.equal(guarded(raw, init), '/sitemap.xml'); count++; return new Response(sitemap, { headers: { 'content-type': 'application/xml' } });
  } });
  assert.equal(count, 1); assert.equal(capture.snapshot.entries.length, 2); assert.equal(capture.snapshot.sha256, sha(sitemap));
  for (const body of ['<html>error code: 1102</html>', '<urlset>truncated', '<urlset></urlset>'])
    await assert.rejects(captureCloudSitemap(COMMIT, { fetchFn: async () => new Response(body, { headers: { 'content-type': 'application/xml' } }) }));
  // The valid sitemap is refused as well when the answer is an error or comes from the QA build, or the commit is not a full SHA.
  const answer = (status = 200, headers = {}) => async () => new Response(sitemap, { status, headers: { 'content-type': 'application/xml', ...headers } });
  await assert.doesNotReject(captureCloudSitemap(COMMIT, { fetchFn: answer() }));
  for (const fetchFn of [answer(503), answer(200, { 'x-moneysalary-qa': 'ads-disabled' })]) await assert.rejects(captureCloudSitemap(COMMIT, { fetchFn }));
  await assert.rejects(captureCloudSitemap(COMMIT.slice(0, 7), { fetchFn: answer() }));
});

test('IndexNow computes only added/changed/removed URLs and refuses incomplete or mismatched gates', async () => {
  const f = cohort(), verification = await verifyNativePublicRelease(attestation(), promotion(), f.options);
  const capture = { schemaVersion: 1, commit: COMMIT, capturedAt: '2026-10-18T00:59:00.000Z',
    snapshot: { sha256: 'f'.repeat(64), entries: [[ORIGIN + '/', null], [ORIGIN + '/guides/removed', null]] } };
  const manifest = cloudIndexNowPlan(capture, verification, promotion());
  assert.deepEqual(manifest.plan.urls, [ORIGIN + '/guides/approved-article', ORIGIN + '/guides/removed']);
  assert.equal(manifest.plan.urls.includes(ORIGIN + '/'), false);
  for (const mutate of [v => v.finished = false, v => v.attestationVerifiedAfter = false, v => v.attestation.commit = 'f'.repeat(40),
    v => v.results.pop(), v => v.sitemap.sha256 = 'e'.repeat(64), v => v.executedDocumentJavaScript = true,
    v => v.commit = 'f'.repeat(40), v => v.attestationHash = '0'.repeat(64), v => v.attestationVerifiedBefore = false,
    v => v.expectedRequests = 15, v => v.attemptedRequests = 15, v => v.results[3].contractPassed = false, v => v.followedRedirects = 1,
    v => v.subresourceRequests = 1, v => v.automaticRetries = 1, v => v.article = { slug: 'unapproved', contractPassed: true },
    v => v.sitemap.entries.push(v.sitemap.entries[0]), v => v.sitemap.entries = []]) {
    const v = structuredClone(verification); mutate(v); assert.throws(() => cloudIndexNowPlan(capture, v, promotion()));
  }
  for (const change of [{ schemaVersion: 2 }, { commit: 'f'.repeat(40) }])
    assert.throws(() => cloudIndexNowPlan({ ...capture, ...change }, verification, promotion()));
  // A damaged sitemap record taken before the release cannot decide what is notified.
  for (const change of [{ sha256: 'short' }, { entries: [[ORIGIN + '/']] }, { entries: [[ORIGIN + '/', 20261018]] }, { entries: [['https://other.invalid/', null]] }])
    assert.throws(() => cloudIndexNowPlan({ ...capture, snapshot: { ...capture.snapshot, ...change } }, verification, promotion()), JSON.stringify(change));
  // An approved article must have passed its own check under the same slug and marker.
  const article = { slug: 'approved-article', retire: false, marker: 'Title' };
  const checked = { ...verification, article: { ...article, contractPassed: true } };
  assert.doesNotThrow(() => cloudIndexNowPlan(capture, checked, promotion(), article));
  for (const change of [{ contractPassed: false }, { marker: 'Other' }, { slug: 'other' }])
    assert.throws(() => cloudIndexNowPlan(capture, { ...checked, article: { ...checked.article, ...change } }, promotion(), article));
  assert.throws(() => cloudIndexNowPlan(capture, verification, promotion(), article));
  assert.throws(() => cloudIndexNowPlan({ ...capture, capturedAt: '2999-01-01' }, verification, promotion()));
});

test('IndexNow sends at most two fixed POSTs, retains ambiguous failure and refuses replay', async () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'msy-native-notify-'));
  try {
    const file = path.join(dir, 'receipt.json'), requests = [], key = 'e'.repeat(32);
    const manifest = { commit: COMMIT, sha256: 'b'.repeat(64), plan: { submit: true, urls: [ORIGIN + '/guides/new'] } };
    for (const badKey of [undefined, 'e'.repeat(31), 'E'.repeat(32)])
      await assert.rejects(submitCloudIndexNowOnce(manifest, { receiptFile: file, key: badKey, fetchFn: async () => { requests.push('bad key'); return new Response(''); } }));
    assert.equal(existsSync(file), false); assert.deepEqual(requests, []);
    await assert.rejects(submitCloudIndexNowOnce(manifest, { receiptFile: file, key, fetchFn: async (url, init) => {
      requests.push(url); assert.equal(init.method, 'POST'); assert.equal(init.redirect, 'error');
      assert.match(init.headers['user-agent'], /MoneySalary-QA/); assert.equal(init.headers.authorization, undefined);
      assert.deepEqual(JSON.parse(init.body).urlList, manifest.plan.urls); return new Response('', { status: requests.length === 1 ? 202 : 503 });
    } }));
    assert.deepEqual(requests, ['https://api.indexnow.org/indexnow', 'https://searchadvisor.naver.com/indexnow']);
    const receipt = JSON.parse(readFileSync(file)); assert.equal(receipt.state, 'needs-review'); assert.equal(JSON.stringify(receipt).includes(key), false);
    await assert.rejects(submitCloudIndexNowOnce(manifest, { receiptFile: file, key, fetchFn: () => assert.fail('No retry') }));
    const empty = await submitCloudIndexNowOnce({ ...manifest, plan: { submit: false, urls: [] } }, { receiptFile: path.join(dir, 'empty.json'), fetchFn: () => assert.fail('No empty notification') });
    assert.equal(empty.state, 'completed'); assert.deepEqual(empty.results, []);
  } finally { assert.equal(path.dirname(realpathSync(dir)), realpathSync(os.tmpdir())); assert.ok(path.basename(dir).startsWith('msy-native-notify-')); rmSync(dir, { recursive: true }); }
});

test('IndexNow summary lists counts, first paths and each endpoint status, never the key (lens-crawl-F04)', async () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'msy-native-notify-'));
  try {
    const key = 'e'.repeat(32), file = path.join(dir, 'receipt.json');
    const urls = Array.from({ length: 25 }, (_, i) => ORIGIN + '/guides/item-' + i);
    const manifest = { commit: COMMIT, sha256: 'b'.repeat(64),
      plan: { submit: true, reason: '변경분', urls, counts: { added: 1, changed: 23, removed: 1, build: 9, prod: 9 } } };
    await assert.rejects(submitCloudIndexNowOnce(manifest, { receiptFile: file, key,
      fetchFn: async url => url.includes('naver') ? Promise.reject(new Error('private transport detail ' + key)) : new Response('', { status: 202 }) }));
    const summary = cloudIndexNowSummary(manifest, JSON.parse(readFileSync(file)));
    assert.deepEqual(summary, { stage: 'indexnow-summary', submit: true, counts: { added: 1, changed: 23, removed: 1 }, urlCount: 25,
      firstPaths: urls.slice(0, 20).map(url => new URL(url).pathname), state: 'needs-review',
      endpoints: [{ name: 'indexnow', status: 202, ok: true }, { name: 'naver', status: null, ok: false }] });
    const text = JSON.stringify(summary) + cloudIndexNowStepSummary(summary);
    for (const secret of [key, 'private transport detail']) assert.equal(text.includes(secret), false);
    assert.match(cloudIndexNowStepSummary(summary), /공유\(api\.indexnow\.org\): HTTP 202/);
    assert.match(cloudIndexNowStepSummary(summary), /네이버 직접: 응답 없음 \(실패\)/);
    assert.match(cloudIndexNowStepSummary(summary), /6b/);
    // The receipt contract stays: one failed endpoint keeps the step red (needs-review).
    const empty = { commit: COMMIT, sha256: 'c'.repeat(64), plan: { submit: false, reason: '변경 없음', urls: [], counts: { added: 0, changed: 0, removed: 0 } } };
    const receipt = await submitCloudIndexNowOnce(empty, { receiptFile: path.join(dir, 'empty.json'), fetchFn: () => assert.fail('No empty notification') });
    assert.deepEqual(cloudIndexNowSummary(empty, receipt), { stage: 'indexnow-summary', submit: false,
      counts: { added: 0, changed: 0, removed: 0 }, urlCount: 0, firstPaths: [], state: 'completed', endpoints: [] });
    // Submission threw before any receipt existed: still a summary, marked no-receipt.
    const missing = cloudIndexNowSummary(manifest, null);
    assert.equal(missing.state, 'no-receipt'); assert.deepEqual(missing.endpoints, []); assert.equal(missing.urlCount, 25);
    assert.match(cloudIndexNowStepSummary(missing), /전송 없음/);
    // Forged receipt fields are reduced to fixed names, bounded statuses and booleans.
    const forged = cloudIndexNowSummary(manifest, { state: key, results: [{ name: key, status: key, ok: 'yes', error: key }] });
    assert.deepEqual(forged.endpoints, [{ name: 'unknown', status: null, ok: false }]); assert.equal(forged.state, 'no-receipt');
    assert.equal(JSON.stringify(forged).includes(key), false);
  } finally { assert.equal(path.dirname(realpathSync(dir)), realpathSync(os.tmpdir())); assert.ok(path.basename(dir).startsWith('msy-native-notify-')); rmSync(dir, { recursive: true }); }
});

test('the IndexNow report prints one sanitized line, appends the step summary and never throws', t => {
  const dir = realpathSync(mkdtempSync(path.join(os.tmpdir(), 'msy-native-notify-')));
  try {
    const lines = [], logged = t.mock.method(console, 'log', line => { lines.push(line); });
    const key = 'e'.repeat(32), receiptFile = path.join(dir, 'receipt.json'), target = path.join(dir, 'step-summary.md');
    const manifest = { commit: COMMIT, sha256: 'b'.repeat(64),
      plan: { submit: true, reason: '변경분', urls: [ORIGIN + '/guides/item-1'], counts: { added: 0, changed: 1, removed: 0, build: 9, prod: 9 } } };
    writeFileSync(receiptFile, JSON.stringify({ state: 'needs-review', key,
      results: [{ name: 'indexnow', status: 202, ok: true }, { name: 'naver', status: 503, ok: false, error: key }] }));
    writeFileSync(target, 'earlier step\n');
    reportCloudIndexNow(manifest, receiptFile, { GITHUB_STEP_SUMMARY: target });
    assert.equal(lines.length, 1);
    assert.deepEqual(JSON.parse(lines[0]), cloudIndexNowSummary(manifest, JSON.parse(readFileSync(receiptFile, 'utf8'))));
    const text = readFileSync(target, 'utf8');
    assert.ok(text.startsWith('earlier step\n### IndexNow 알림\n'));
    assert.match(text, /상태: 확인 필요\(needs-review\) · 알림 대상 URL 1개 \(신규 0 · 변경 1 · 삭제 0\)\n/);
    assert.match(text, /공유\(api\.indexnow\.org\): HTTP 202\n/); assert.match(text, /네이버 직접: HTTP 503 \(실패\)\n/);
    assert.match(text, /`\/guides\/item-1`/); assert.equal((lines[0] + text).includes(key), false);
    // No receipt, no summary variable, a relative or unwritable target, no environment: one line each, nothing thrown or written.
    const absent = path.join(dir, 'absent.json');
    for (const env of [{}, { GITHUB_STEP_SUMMARY: '' }, { GITHUB_STEP_SUMMARY: 'relative-step-summary.md' },
      { GITHUB_STEP_SUMMARY: path.join(dir, 'missing', 'summary.md') }, undefined]) reportCloudIndexNow(manifest, absent, env);
    assert.equal(lines.length, 6); assert.equal(JSON.parse(lines[5]).state, 'no-receipt');
    assert.equal(existsSync('relative-step-summary.md'), false);
    assert.deepEqual(readdirSync(dir).sort(), ['receipt.json', 'step-summary.md']);
    assert.equal(readFileSync(target, 'utf8'), text);
    // A summary of an unsent plan never says the URLs were sent.
    const unsent = cloudIndexNowStepSummary(cloudIndexNowSummary(manifest, null));
    assert.match(unsent, /상태: 전송 전 중단\(no-receipt\) · 알림 대상 URL 1개/); assert.doesNotMatch(unsent, /보낸 URL/);
    assert.match(cloudIndexNowStepSummary({ ...cloudIndexNowSummary(manifest, null), state: key }), /상태: 알 수 없음 ·/);
    // A closed output stream is swallowed as well.
    logged.mock.mockImplementation(() => { throw new Error('closed stream ' + key); });
    reportCloudIndexNow(manifest, receiptFile, { GITHUB_STEP_SUMMARY: target });
    assert.equal(readFileSync(target, 'utf8'), text);
  } finally { assert.equal(path.dirname(dir), realpathSync(os.tmpdir())); assert.ok(path.basename(dir).startsWith('msy-native-notify-')); rmSync(dir, { recursive: true }); }
});

test('the IndexNow CLI step reports in a finally block and keeps the needs-review exit', () => {
  const source = readFileSync(new URL('../pages-cloud-verify.mjs', import.meta.url), 'utf8');
  assert.match(source, /try \{ await submitCloudIndexNowOnce\(manifest, \{ receiptFile, key \}\); \}\s*finally \{ reportCloudIndexNow\(manifest, receiptFile, env\); \}/);
  assert.match(source, /log: \(\) => \{\}/);
  assert.match(source, /writeVerificationJson\(receiptFile, receipt\); assert\.equal\(receipt\.state, 'completed'\);/);
});

test('the CLI refuses every other command form before it reads anything, and rechecks the article and the live release before notifying', async () => {
  for (const args of [[], ['--verify', '--commit'], ['--publish', '--commit', COMMIT], ['--verify', '--sha', COMMIT], ['--verify', '--commit', COMMIT, '--force']])
    await assert.rejects(main(args, {}), { code: 'ERR_ASSERTION' }, args.join(' '));
  const source = readFileSync(new URL('../pages-cloud-verify.mjs', import.meta.url), 'utf8');
  assert.match(source, /const capture = readJson\(file\('sitemap-before\.json'\)\); assert\.deepEqual\(capture\.article, article\);/);
  assert.match(source, /assert\.deepEqual\(await readNativeAttestation\(\), verification\.attestation\); await assertRef\(\);[\s\S]*claim\(file\('indexnow\.json'\), manifest\)/);
});

test('article inputs are one approved slug with either a bounded marker or a distinct internal retirement target', () => {
  assert.equal(articleContract({}), null);
  assert.deepEqual(articleContract({ PAGES_ARTICLE_SLUG: 'approved-article', PAGES_ARTICLE_MARKER: 'Title & salary' }), { slug: 'approved-article', retire: false, marker: 'Title & salary' });
  for (const env of [{ PAGES_ARTICLE_SLUG: '../escape', PAGES_ARTICLE_MARKER: 'x' }, { PAGES_ARTICLE_MARKER: 'x' },
    { PAGES_ARTICLE_SLUG: 'approved-article' }, { PAGES_ARTICLE_SLUG: 'a', PAGES_ARTICLE_MARKER: 'x', PAGES_RETIREMENT_TO: '/' },
    { PAGES_ARTICLE_SLUG: 'a', PAGES_RETIREMENT_TO: '//evil.invalid' }, { PAGES_ARTICLE_SLUG: 'a', PAGES_RETIREMENT_TO: '/guides/a/' },
    { PAGES_RETIREMENT_TO: '/guides' }, { PAGES_ARTICLE_SLUG: 'a'.repeat(161), PAGES_ARTICLE_MARKER: 'x' }, { PAGES_ARTICLE_SLUG: 'a', PAGES_ARTICLE_MARKER: ' x' },
    { PAGES_ARTICLE_SLUG: 'a', PAGES_ARTICLE_MARKER: 'x'.repeat(501) }, { PAGES_ARTICLE_SLUG: 'a', PAGES_ARTICLE_MARKER: 'x\ny' }]) assert.throws(() => articleContract(env));
});

test('article acceptance checks title and sitemap; retirement checks one HEAD 308 without redirect following', async () => {
  const snapshot = { sha256: sha(sitemap), entries: [[ORIGIN + '/', null], [ORIGIN + '/guides/approved-article', null]] };
  const article = { slug: 'approved-article', retire: false, marker: 'Title & "salary"' }; let requests = 0;
  const good = await verifyCloudArticle(article, attestation(), snapshot, { fetchFn: async (raw, init) => {
    assert.equal(guarded(raw, init), '/guides/approved-article'); assert.equal(init.method, 'GET'); requests++;
    return new Response('<html><head><title>Title &amp; &quot;salary&quot; | MoneySalary</title></head></html>', { headers: { 'content-type': 'text/html', 'x-moneysalary-build': attestation().buildId } });
  } }); assert.equal(good.contractPassed, true); assert.equal(requests, 1);
  const page = (title, { body = '', status = 200, headers = {} } = {}) => async () => new Response(`<html><head><title>${title}</title></head><body>${body}</body></html>`,
    { status, headers: { 'content-type': 'text/html', 'x-moneysalary-build': attestation().buildId, ...headers } });
  await assert.doesNotReject(verifyCloudArticle(article, attestation(), snapshot, { fetchFn: page('Title & "salary"') }));
  // The exact marker outside the title is not enough; neither is the right title from an old or QA build, an error answer or an error text.
  for (const fetchFn of [page('Other', { body: '<script>Title & "salary"</script><h1>Title &amp; &quot;salary&quot;</h1>' }),
    page('Title & "salary"', { headers: { 'x-moneysalary-build': 'old' } }), page('Title & "salary"', { headers: { 'x-moneysalary-qa': 'ads-disabled' } }),
    page('Title & "salary"', { status: 404 }), page('Title & "salary"', { body: 'error code: 1102' })])
    await assert.rejects(verifyCloudArticle(article, attestation(), snapshot, { fetchFn }));
  // Nor is a document that has no title element at all.
  await assert.rejects(verifyCloudArticle(article, attestation(), snapshot, { fetchFn: async () => new Response('<html><script>Title & "salary"</script></html>',
    { headers: { 'content-type': 'text/html', 'x-moneysalary-build': attestation().buildId } }) }), { code: 'ERR_ASSERTION' });
  await assert.rejects(verifyCloudArticle({ ...article, slug: 'not-in-sitemap' }, attestation(), snapshot, { fetchFn: page('Title & "salary"') }));
  assert.equal(await verifyCloudArticle(null, attestation(), snapshot, { fetchFn: () => assert.fail('No request without an article') }), null);
  const retired = { slug: 'removed', retire: true, to: '/guides' };
  const result = await verifyCloudArticle(retired, attestation(), snapshot, { fetchFn: async (raw, init) => {
    assert.equal(guarded(raw, init), '/guides/removed'); assert.equal(init.method, 'HEAD'); requests++;
    return new Response(null, { status: 308, headers: { location: ORIGIN + '/guides', 'x-moneysalary-build': attestation().buildId } });
  } }); assert.equal(result.status, 308); assert.equal(requests, 2);
  const redirect = (status, location) => async () => new Response(null, { status, headers: { location, 'x-moneysalary-build': attestation().buildId } });
  for (const fetchFn of [redirect(307, '/guides'), redirect(308, '/'), redirect(308, 'https://other.invalid/guides')])
    await assert.rejects(verifyCloudArticle(retired, attestation(), snapshot, { fetchFn }));
  // A withdrawn article that the new sitemap still lists is refused.
  await assert.rejects(verifyCloudArticle({ ...retired, slug: 'approved-article' }, attestation(), snapshot, { fetchFn: redirect(308, '/guides') }));
});

test('public acceptance rechecks main and production branch through read-only injected GitHub API', async () => {
  const calls = [], api = { readMain: async () => { calls.push('main'); return COMMIT; },
    readProduction: async () => { calls.push('production'); return COMMIT; }, promote: () => assert.fail('No mutations') };
  await assertCloudRemoteRef(COMMIT, api, false); await assertCloudRemoteRef(COMMIT, api, true);
  assert.deepEqual(calls, ['main', 'main', 'production']);
  await assert.rejects(assertCloudRemoteRef(COMMIT, { ...api, readMain: async () => 'b'.repeat(40) }, true));
  await assert.rejects(assertCloudRemoteRef(COMMIT, { ...api, readProduction: async () => 'b'.repeat(40) }, true));
});

test('failure diagnostics retain an actionable fixed phase and safe class without raw assertion or transport details', () => {
  let error; try { assert.equal('secret response', 'expected'); } catch (caught) { error = caught; }
  assert.deepEqual(cloudFailureDiagnostic(error, 'readiness-attestation'), { stage: 'readiness-attestation', kind: 'contract-assertion' });
  assert.deepEqual(cloudFailureDiagnostic(new DOMException('signed URL and token', 'TimeoutError'), 'public-response-contracts'),
    { stage: 'public-response-contracts', kind: 'TimeoutError' });
});
