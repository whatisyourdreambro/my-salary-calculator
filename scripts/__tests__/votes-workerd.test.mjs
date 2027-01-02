// One-tap votes on real local Workerd with an isolated D1 and the real migrations (2027-01-01).
// Only synthetic API requests: no documents, browser, remote bindings, production configuration, credentials or ad code.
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
const NOW = Date.parse('2027-01-10T03:20:00Z') / 1000;
const YEAR = 365 * 86400;
const voter = n => `21926472-c435-4fe1-87c2-${String(n).padStart(12, '0')}`;

test('votes live in the existing rate table of real D1 and disturb neither cleanup, limits nor summaries', { timeout: 90000 }, async t => {
  const bundle = await build({ absWorkingDir: root, stdin: { contents: `
    import { handlePagesDynamic } from './cloudflare/pages-dynamic';
    import { withRequestBodyLimits } from './cloudflare/request-body-limit.mjs';
    import { handleVotes } from './src/lib/server/voteHandler';
    import { runParticipationMaintenance } from './src/lib/server/participationMaintenance';
    const pages = new Set(['/salary-db/samsung-electronics', '/salary-db/samsung', '/salary-db/naver', '/salary-db/listed', '/salary-db/ranking']);
    export default withRequestBodyLimits({ async fetch(request, env) {
      const url = new URL(request.url);
      const now = Number(request.headers.get('x-synthetic-now')) * 1000;
      if (url.pathname === '/__synthetic_maintenance') return Response.json(await runParticipationMaintenance(env, now));
      const synthetic = new Request('https://participation.invalid' + url.pathname + url.search, request);
      // The synthetic clock reaches the vote handler only; everything else goes through the real Pages boundary.
      if (url.pathname === '/api/participation/votes' && !request.headers.has('x-through-pages'))
        return handleVotes(synthetic, env, id => pages.has('/salary-db/' + id), now);
      return await handlePagesDynamic(synthetic, env, path => pages.has(path)) ?? new Response('Not found', { status: 404 });
    } });
  `, resolveDir: root, sourcefile: 'synthetic-votes.ts', loader: 'ts' }, bundle: true, write: false, platform: 'browser', format: 'esm', logLevel: 'silent',
  // The vote is tested open, also after the announced rates have been filled in (src/data/opiVote.ts OPI_VOTE_RESULT).
  plugins: [{ name: 'vote-still-open', setup(api) {
    api.onLoad({ filter: /[\\/]src[\\/]data[\\/]opiVote\.ts$/ }, ({ path }) => {
      const contents = readFileSync(path, 'utf8').replace(/export const OPI_VOTE_RESULT = [\s\S]*?;\r?\n/, 'export const OPI_VOTE_RESULT = null as OpiVoteResult | null;\n');
      assert.match(contents, /OPI_VOTE_RESULT = null as/);
      return { contents, loader: 'ts' };
    });
  } }] });
  let outbound = 0;
  const deny = () => { outbound++; return new Response('Outbound denied', { status: 403 }); };
  const options = convertV4MiniflareOptions({ name: 'votes-synthetic-local-d1', host: '127.0.0.1', port: 0,
    cf: false, compatibilityDate: '2026-10-12', modulesRoot: '/',
    modules: [{ type: 'ESModule', path: 'votes-synthetic.mjs', contents: bundle.outputFiles[0].text }],
    d1Databases: { FEEDBACK_DB: 'synthetic-votes-only' },
    bindings: { FEEDBACK_ALLOWED_ORIGIN: 'https://participation.invalid', FEEDBACK_RATE_LIMIT_SECRET: 'synthetic-not-a-real-secret-12345678901234567890',
      PARTICIPATION_OPINIONS_ENABLED: '1', PARTICIPATION_REACTIONS_ENABLED: '1', PARTICIPATION_SUMMARY_ENABLED: '1', PARTICIPATION_MAINTENANCE_ENABLED: '1' },
    outboundService: deny, unsafeRegisterWorker: false, unsafeLocalExplorer: false, unsafeObservability: false, logRequests: false,
  });
  assert.equal(options.host, '127.0.0.1');
  assert.equal(options.cf, false);
  const mf = new Miniflare(options);
  t.after(() => mf.dispose());
  const base = await mf.ready;
  assert.equal(base.hostname, '127.0.0.1');
  const db = await mf.getD1Database('FEEDBACK_DB');
  for (const name of ['0001_private_contact', '0002_fixed_feedback', '0003_private_opinions', '0004_public_reactions']) {
    const sql = readFileSync(new URL(`../../migrations/${name}.sql`, import.meta.url), 'utf8');
    await db.batch(sql.replace(/--[^\r\n]*/g, '').split(';').map(value => value.trim()).filter(Boolean).map(value => db.prepare(value)));
  }
  const send = (path, { body, ip = '192.0.2.1', now = NOW, headers = {} } = {}) => mf.dispatchFetch(new URL(path, base).href, {
    method: body === undefined ? 'GET' : 'POST', redirect: 'manual',
    headers: { 'User-Agent': 'MoneySalary-QA/1.0', 'content-type': 'application/json', 'x-synthetic-now': String(now),
      ...(body === undefined ? {} : { origin: 'https://participation.invalid' }), 'cf-connecting-ip': ip, ...headers },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  const vote = async (poll, answer, who, more) => { const r = await send('/api/participation/votes', { body: { poll, answer, voter: voter(who) }, ...more }); return [r.status, await r.json()]; };
  const look = async (poll, more) => { const r = await send(`/api/participation/votes?poll=${poll}`, more); return [r.status, await r.json()]; };
  const rows = async where => (await db.prepare(`SELECT bucket_key, expires_at, attempts FROM feedback_rate_limits WHERE ${where} ORDER BY bucket_key`).all()).results;
  const votes = poll => rows(`bucket_key LIKE 'vote:${poll}:%'`);
  const spent = async () => (await rows("bucket_key NOT LIKE 'vote:%'")).reduce((sum, row) => sum + row.attempts, 0);
  const closed = counts => [200, { ok: true, open: true, counts }];

  // No votes yet: an honest zero, and a look writes nothing.
  assert.deepEqual(await look('opi26.ds'), closed([0, 0, 0, 0, 0]));
  assert.deepEqual(await look('pay.naver'), closed([0, 0, 0]));
  assert.deepEqual(await rows('1'), []);

  // First vote, the same again, and a change: always one row.
  assert.deepEqual(await vote('opi26.ds', 4, 1), closed([0, 0, 0, 1, 0]));
  assert.deepEqual(await vote('opi26.ds', 4, 1), closed([0, 0, 0, 1, 0]));
  assert.equal(await spent(), 1, 'The same answer again costs nothing');
  assert.deepEqual(await vote('opi26.ds', 5, 1), closed([0, 0, 0, 0, 1]));
  assert.equal(await spent(), 2);
  let [row, ...others] = await votes('opi26.ds');
  assert.deepEqual(others, []);
  assert.match(row.bucket_key, /^vote:opi26\.ds:[0-9a-f]{32}$/);
  assert.equal(row.attempts, 5);
  assert.equal(row.expires_at, NOW + YEAR);
  const everything = JSON.stringify(await rows('1'));
  for (const secret of [voter(1), '192.0.2.1']) assert.ok(!everything.includes(secret), 'Neither the browser number nor the address is stored');

  // One person, one division: a vote for MX takes back the one for DS.
  assert.deepEqual(await vote('opi26.mx', 1, 1), closed([1, 0, 0, 0, 0]));
  assert.deepEqual(await votes('opi26.ds'), []);
  assert.deepEqual(await look('opi26.ds'), closed([0, 0, 0, 0, 0]), 'The kept count of DS is thrown away too');

  // Companies stand apart: the same browser has an unlinkable key at each, and one id is never the prefix of another.
  assert.deepEqual(await vote('pay.samsung', 1, 1), closed([1, 0, 0]));
  assert.deepEqual(await vote('pay.samsung-electronics', 3, 1), closed([0, 0, 1]));
  assert.deepEqual(await look('pay.samsung'), closed([1, 0, 0]));
  const [[a], [b]] = [await votes('pay.samsung'), await votes('pay.samsung-electronics')];
  assert.notEqual(a.bucket_key.slice(-32), b.bucket_key.slice(-32));
  const before = await rows('1');
  for (const bad of ['pay.listed', 'pay.ranking', 'pay.no-such-company', 'opi26.foundry', 'opi25.ds', 'pay.', 'pay.Naver'])
    assert.deepEqual(await vote(bad, 1, 9), [400, { ok: false, error: 'INVALID_REQUEST' }], bad);
  for (const [answer, poll] of [[0, 'pay.naver'], [4, 'pay.naver'], [6, 'opi26.ds'], [1.5, 'opi26.ds'], ['1', 'opi26.ds']])
    assert.deepEqual(await vote(poll, answer, 9), [400, { ok: false, error: 'INVALID_REQUEST' }]);
  assert.deepEqual(await rows('1'), before, 'A refused vote writes nothing');

  // Forty browsers at once: nobody is lost and nobody is counted twice.
  const crowd = await Promise.all(Array.from({ length: 40 }, (_, i) => vote('pay.naver', i % 3 + 1, 100 + i, { ip: `198.51.100.${i}` })));
  assert.ok(crowd.every(([status]) => status === 200));
  assert.equal((await votes('pay.naver')).length, 40);
  // Long after the kept count has run out the answer is counted again from the rows.
  assert.deepEqual(await look('pay.naver', { now: NOW + 3000 }), closed([14, 13, 13]));

  // One address may bring 60 OPI votes an hour, then it is asked to wait; what it chose before stays, and others go on.
  const flood = [];
  for (let i = 0; i < 400; i++) flood.push(await vote('opi26.vd-da-nw-med', 2, 1000 + i, { ip: '203.0.113.9' }));
  assert.equal(flood.filter(([status]) => status === 200).length, 60);
  const [status, refused] = flood.at(-1);
  assert.deepEqual([status, refused], [429, { ok: false, error: 'RATE_LIMITED' }]);
  const held = await send('/api/participation/votes', { body: { poll: 'opi26.vd-da-nw-med', answer: 2, voter: voter(1399) }, ip: '203.0.113.9' });
  assert.ok(Number(held.headers.get('retry-after')) > 0 && Number(held.headers.get('retry-after')) <= 3600);
  assert.equal(held.headers.get('cache-control'), 'private, no-store');
  assert.equal((await votes('opi26.vd-da-nw-med')).length, 60);
  assert.equal((await vote('opi26.vd-da-nw-med', 2, 5000, { ip: '203.0.113.10' }))[0], 200);
  // A company has few votes, so one address may bring only five an hour about it, however many browsers it opens.
  const crowding = [];
  for (let i = 0; i < 30; i++) crowding.push((await vote('pay.samsung', 2, 2000 + i, { ip: '203.0.113.11' }))[0]);
  assert.deepEqual(crowding, [...Array(5).fill(200), ...Array(25).fill(429)]);
  assert.equal((await votes('pay.samsung')).length, 6);
  // The address that has used up its votes may still write to the operator: the limits of the older forms are other rows.
  const contact = { submissionId: voter(7000), type: 'privacy', pagePath: '/contact', body: 'Synthetic request', inquiryConsent: true };
  assert.equal((await send('/api/contact', { body: contact, ip: '203.0.113.9' })).status, 201);
  // And the next hour it votes again.
  assert.equal((await vote('opi26.vd-da-nw-med', 2, 1399, { ip: '203.0.113.9', now: NOW + 3600 }))[0], 200);
  assert.equal((await vote('pay.samsung', 2, 2029, { ip: '203.0.113.11', now: NOW + 3600 }))[0], 200);

  // The twice-a-day cleanup removes the spent limits and keeps every vote for a year; the public summaries do not see votes.
  const kept = (await rows("bucket_key LIKE 'vote:%'")).length;
  const clean = async now => { const r = await send('/__synthetic_maintenance', { now }); assert.deepEqual(await r.json(), { ok: true }); };
  await clean(NOW + 2 * 86400);
  assert.equal((await rows("bucket_key LIKE 'vote:%'")).length, kept);
  assert.deepEqual(await rows("bucket_key NOT LIKE 'vote:%'"), []);
  assert.deepEqual((await db.prepare('SELECT total FROM participation_snapshots').all()).results, [{ total: 0 }, { total: 0 }, { total: 0 }]);
  await clean(NOW + YEAR + 3601);
  assert.deepEqual(await rows('1'), []);

  // Counting reads only the rows of that poll, along the primary key.
  await db.batch(Array.from({ length: 500 }, (_, i) => db.prepare('INSERT INTO feedback_rate_limits VALUES (?, ?, ?)')
    .bind(`vote:${i < 200 ? 'opi26.ds' : 'pay.naver'}:${String(i).padStart(32, '0')}`, NOW + YEAR, i % 5 + 1)));
  const sql = readFileSync(new URL('../../src/lib/server/voteSql.ts', import.meta.url), 'utf8');
  const count = /count: `([^`]+)`/.exec(sql)[1];
  const counted = await db.prepare(count).bind('vote:opi26.ds:', 'vote:opi26.ds;', NOW).run();
  assert.deepEqual(counted.results.map(r => r.votes), [40, 40, 40, 40, 40]);
  assert.ok(counted.meta.rows_read <= 2 * 200 + 10, `rows read: ${counted.meta.rows_read}`);

  // Closing: new votes are refused, the result stays readable.
  const late = { now: Date.parse('2027-02-01T00:00:00+09:00') / 1000 };
  assert.deepEqual(await vote('opi26.ds', 1, 1, late), [409, { ok: false, error: 'CLOSED' }]);
  assert.deepEqual(await look('opi26.ds', late), [200, { ok: true, open: false, counts: [40, 40, 40, 40, 40] }]);
  assert.equal((await look('pay.naver', late))[1].open, true);
  assert.equal((await vote('opi26.ds', 1, 1, { now: late.now - 1 }))[0], 200);

  // Through the real Pages boundary: only GET and POST, only our own page, at most 512 bytes.
  const pages = { headers: { 'x-through-pages': '1' } };
  assert.equal((await look('pay.naver', pages))[0], 200);
  assert.equal((await look('pay.unknown', pages))[0], 400);
  assert.equal((await look('pay.naver&poll=pay.naver', pages))[0], 400);
  const foreign = await send('/api/participation/votes', { body: { poll: 'pay.naver', answer: 1, voter: voter(1) }, headers: { 'x-through-pages': '1', origin: 'https://elsewhere.invalid' } });
  assert.equal(foreign.status, 403);
  const large = await send('/api/participation/votes', { body: { poll: 'pay.naver', answer: 1, voter: voter(1), more: 'x'.repeat(600) }, ...pages });
  assert.equal(large.status, 413);
  const head = await mf.dispatchFetch(new URL('/api/participation/votes?poll=pay.naver', base).href, { method: 'HEAD', headers: { 'x-through-pages': '1' } });
  assert.deepEqual([head.status, head.headers.get('allow')], [405, 'GET, POST']);
  assert.equal(outbound, 0);
});
