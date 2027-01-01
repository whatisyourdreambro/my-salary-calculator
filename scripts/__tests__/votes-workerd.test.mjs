// One-tap votes on real local Workerd, D1 and edge cache. Only synthetic API requests: no documents, browser,
// remote bindings, production configuration, credentials or ad code. Same isolation as participation-workerd.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const require = createRequire(import.meta.url);
const wranglerRequire = createRequire(require.resolve('wrangler/package.json'));
const cleanEnv = {};
for (const name of ['SystemRoot', 'SYSTEMROOT', 'WINDIR', 'PATH', 'Path', 'TEMP', 'TMP', 'TMPDIR', 'NODE_TEST_CONTEXT']) {
  if (process.env[name] !== undefined) cleanEnv[name] = process.env[name];
}
Object.assign(cleanEnv, { CI: 'true', MSY_QA_MODE: '1', NEXT_PUBLIC_ADS_DISABLED: '1', NEXT_TELEMETRY_DISABLED: '1',
  WRANGLER_SEND_METRICS: 'false', CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV: 'false' });
process.env = cleanEnv;
const { Miniflare, convertV4MiniflareOptions } = wranglerRequire('miniflare');
const root = fileURLToPath(new URL('../../', import.meta.url));
const VOTES = '/api/participation/votes';
const OPEN = Date.parse('2027-01-10T09:00:00+09:00');
/** Same digit sum, so the same one of the twelve hourly buckets of one connection. */
const voter = n => `21926472-c435-4fe1-87c2-${String(n).padStart(6, '0')}${String(n).padStart(6, '0').replace(/\d/g, d => 9 - d)}`;

test('votes are cast, changed, moved and counted on local D1 and kept at the edge for a few minutes', { timeout: 60000 }, async t => {
  const bundle = await build({ absWorkingDir: root, stdin: { contents: `
    import { handlePagesDynamic } from './cloudflare/pages-dynamic';
    import { withRequestBodyLimits } from './cloudflare/request-body-limit.mjs';
    import { handleVotes } from './src/lib/server/voteHandler';
    const pages = new Set(['/salary-db/samsung-electronics', '/salary-db/sk-hynix', '/salary-db/ranking', '/salary-db/listed']);
    export default withRequestBodyLimits({ async fetch(request, env) {
      const url = new URL(request.url);
      if (url.pathname === '/__synthetic_egress') return fetch('https://no-network.invalid/denied');
      // The synthetic wrapper emulates HTTPS termination after loopback dispatch. A fixed clock only for the vote that ends on a date.
      const clock = Number(request.headers.get('x-synthetic-now'));
      const synthetic = new Request('https://votes.invalid' + url.pathname + url.search, request);
      if (clock) return handleVotes(synthetic, env, () => false, clock);
      return await handlePagesDynamic(synthetic, env, path => pages.has(path)) ?? new Response('Not found', { status: 404 });
    } });
  `, resolveDir: root, sourcefile: 'synthetic-votes.ts', loader: 'ts' }, bundle: true, write: false, platform: 'browser', format: 'esm', logLevel: 'silent',
  // The vote is tested open, also after the real result has been filled in.
  plugins: [{ name: 'vote-still-open', setup(api) {
    api.onLoad({ filter: /[\\/]src[\\/]data[\\/]opiVote\.ts$/ }, ({ path }) => {
      const source = readFileSync(path, 'utf8');
      const contents = source.replace(/export const OPI_VOTE_RESULT = [\s\S]*?;\r?\n/, 'export const OPI_VOTE_RESULT = null as OpiVoteResult | null;\n');
      assert.match(contents, /OPI_VOTE_RESULT = null as/);
      return { contents, loader: 'ts' };
    });
  } }] });
  let blocked = 0;
  const deny = () => { blocked++; return new Response('Outbound denied', { status: 403 }); };
  const options = convertV4MiniflareOptions({ name: 'votes-synthetic-local-d1', host: '127.0.0.1', port: 0,
    cf: false, compatibilityDate: '2026-10-12', modulesRoot: '/',
    modules: [{ type: 'ESModule', path: 'votes-synthetic.mjs', contents: bundle.outputFiles[0].text }],
    d1Databases: { FEEDBACK_DB: 'synthetic-votes-only' },
    // No participation switch is set: votes need the database and the secret of the contact form, nothing else.
    bindings: { FEEDBACK_ALLOWED_ORIGIN: 'https://votes.invalid', FEEDBACK_RATE_LIMIT_SECRET: 'synthetic-not-a-real-secret-12345678901234567890' },
    outboundService: deny, unsafeRegisterWorker: false, unsafeLocalExplorer: false, unsafeObservability: false, logRequests: false,
  });
  assert.equal(options.host, '127.0.0.1');
  assert.equal(options.workers[0].dev.outboundService.handler, deny);
  const mf = new Miniflare(options);
  t.after(() => mf.dispose());
  const base = await mf.ready;
  assert.equal(base.hostname, '127.0.0.1');
  const db = await mf.getD1Database('FEEDBACK_DB');
  // Only the first migration, as applied to production in 2026: votes add no table and no column.
  const schema = readFileSync(new URL('../../migrations/0001_private_contact.sql', import.meta.url), 'utf8');
  await db.batch(schema.replace(/--[^\r\n]*/g, '').split(';').map(value => value.trim()).filter(Boolean).map(value => db.prepare(value)));

  const dispatch = (path, init = {}) => mf.dispatchFetch(new URL(path, base).href, { redirect: 'manual', ...init,
    headers: { 'User-Agent': 'MoneySalary-QA/1.0', ...init.headers } });
  const cast = (poll, answer, who, headers = {}, extra = {}) => dispatch(VOTES, { method: 'POST',
    headers: { origin: 'https://votes.invalid', 'content-type': 'application/json', 'cf-connecting-ip': '192.0.2.1', ...headers },
    body: JSON.stringify({ poll, answer, voter: who, ...extra }) });
  const counts = async response => { const body = await response.json(); assert.equal(response.status, 200, JSON.stringify(body)); return body.counts; };
  const votes = async () => (await db.prepare("SELECT bucket_key, attempts, expires_at FROM feedback_rate_limits WHERE bucket_key LIKE 'vote:%' ORDER BY bucket_key").all()).results;
  assert.equal((await dispatch('/__synthetic_egress')).status, 403);

  // Refused before the database is asked.
  for (const [response, status] of [
    [cast('pay.no-such-company', 1, voter(1)), 400], [cast('pay.ranking', 1, voter(1)), 400], [cast('pay.listed', 1, voter(1)), 400],
    [cast('pay.samsung-electronics', 4, voter(1)), 400], [cast('pay.samsung-electronics', 1, 'not-a-uuid'), 400],
    [cast('pay.samsung-electronics', 1, voter(1), {}, { salary: 80000000 }), 400],
    [cast('pay.samsung-electronics', 1, voter(1), { origin: 'https://foreign.invalid' }), 403],
    [cast('pay.samsung-electronics', 1, voter(1), { 'sec-fetch-site': 'cross-site' }), 403],
    [cast('pay.samsung-electronics', 1, voter(1), { 'content-type': 'text/plain' }), 415],
    [cast('pay.samsung-electronics', 1, voter(1), {}, { padding: 'x'.repeat(600) }), 413],
    [dispatch(`${VOTES}?poll=pay.samsung-electronics&x=1`), 400], [dispatch(VOTES), 400], [dispatch(VOTES, { method: 'DELETE' }), 405],
  ]) assert.equal((await response).status, status);
  assert.deepEqual(await votes(), []);

  // Nobody yet, the first vote, a changed mind, a second person.
  assert.deepEqual(await counts(await dispatch(`${VOTES}?poll=pay.sk-hynix`)), [0, 0, 0]);
  assert.deepEqual(await counts(await cast('pay.samsung-electronics', 1, voter(1))), [1, 0, 0]);
  assert.deepEqual(await counts(await cast('pay.samsung-electronics', 3, voter(1))), [0, 0, 1]);
  assert.deepEqual(await counts(await cast('pay.samsung-electronics', 3, voter(1))), [0, 0, 1], 'the same answer again is one vote');
  const second = await cast('pay.samsung-electronics', 1, voter(2));
  assert.equal(second.headers.get('cache-control'), 'private, no-store');
  assert.deepEqual(await counts(second), [1, 0, 1]);

  // What is stored: the poll, an opaque value, the number of the answer and the day it is deleted.
  const [first] = await votes();
  assert.match(first.bucket_key, /^vote:pay\.samsung-electronics:[\da-f]{32}$/);
  const all = JSON.stringify((await db.prepare('SELECT * FROM feedback_rate_limits').all()).results);
  for (const secret of [voter(1), voter(2), '192.0.2.1']) assert.ok(!all.includes(secret), 'neither the browser number nor the address is stored');
  assert.ok(Math.abs(first.expires_at - Date.now() / 1000 - 365 * 86400) < 120);

  // The edge keeps the count: a row written behind its back is not seen yet, a new vote is added to what is kept.
  await db.prepare("INSERT INTO feedback_rate_limits VALUES ('vote:pay.samsung-electronics:synthetic', ?, 2)").bind(Math.floor(Date.now() / 1000) + 9999).run();
  assert.deepEqual(await counts(await dispatch(`${VOTES}?poll=pay.samsung-electronics`)), [1, 0, 1]);
  assert.deepEqual(await counts(await cast('pay.samsung-electronics', 2, voter(3))), [1, 1, 1]);

  // The hour's bucket holds five (four are used above): then it refuses, keeps every vote and says when to come back.
  assert.equal((await cast('pay.samsung-electronics', 1, voter(4))).status, 200);
  const refused = await cast('pay.samsung-electronics', 2, voter(5));
  assert.equal(refused.status, 429);
  assert.deepEqual(await refused.json(), { ok: false, error: 'RATE_LIMITED' });
  const wait = Number(refused.headers.get('retry-after'));
  assert.ok(wait > 0 && wait <= 3600);
  assert.equal((await cast('pay.samsung-electronics', 2, voter(5), { 'cf-connecting-ip': '192.0.2.2' })).status, 200, 'another connection is free');

  // One person has one division of Samsung Electronics: the vote moves with them, and the kept count of the old one is dropped.
  const opi = (poll, answer, who) => cast(poll, answer, who, { 'x-synthetic-now': String(OPEN), 'cf-connecting-ip': '192.0.2.3' });
  const opiCounts = async poll => counts(await dispatch(`${VOTES}?poll=${poll}`, { headers: { 'x-synthetic-now': String(OPEN) } }));
  assert.deepEqual(await counts(await opi('opi26.ds', 5, voter(1))), [0, 0, 0, 0, 1]);
  assert.deepEqual(await counts(await opi('opi26.ds', 4, voter(2))), [0, 0, 0, 1, 1]);
  assert.deepEqual(await counts(await opi('opi26.mx', 1, voter(1))), [1, 0, 0, 0, 0]);
  assert.deepEqual(await opiCounts('opi26.ds'), [0, 0, 0, 1, 0]);
  assert.deepEqual(await opiCounts('opi26.mx'), [1, 0, 0, 0, 0]);
  assert.equal((await votes()).filter(row => row.bucket_key.startsWith('vote:opi26.')).length, 2);
  // Ends on its date even if nobody fills in the result; the answers can still be read.
  const late = { 'x-synthetic-now': String(Date.parse('2027-02-01T00:00:00+09:00')) };
  assert.equal((await cast('opi26.ds', 5, voter(6), late)).status, 409);
  assert.equal((await (await dispatch(`${VOTES}?poll=opi26.ds`, { headers: late })).json()).open, false);
  assert.equal(blocked, 1, 'Only the deliberately denied egress fixture can attempt outbound traffic');
});
