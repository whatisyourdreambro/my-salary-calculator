import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createPagesHandler } from '../../cloudflare/pages-router.mjs';
import { canonicalPathname } from '../lib/pages-export.mjs';

const htmlRoute = (name, status = 200) => ({ asset: `/_msy/doc/${name}.body`, rscAsset: `/_msy/doc/${name}.txt`, status, contentType: 'text/html; charset=utf-8' });
const korean = '/glossary/' + encodeURIComponent('연봉');
const manifest = {
  version: 1, mode: 'qa', buildId: 'fixture-build',
  routes: { '/': htmlRoute('home'), '/guides': htmlRoute('guides'), '/en/guides': htmlRoute('en-guides'),
    '/share': htmlRoute('share'), '/404': htmlRoute('404', 404), '/en/page-unavailable': htmlRoute('en404', 404), [korean]: htmlRoute('korean') },
  publicAssets: ['/ads.txt', '/b112e39a5933ca97201c83a7c5d7d91e.txt'], notFound: { ko: '/404', en: '/en/page-unavailable' },
  headers: [{ regex: '^/.*$', headers: [{ key: 'Content-Security-Policy', value: "default-src 'self'" }, { key: 'Cache-Control', value: 'public, max-age=0, s-maxage=21600' }] }],
  redirects: [{ regex: '^/old/([^/]+)$', keys: ['id'], destination: '/new/:id', statusCode: 308 },
    { regex: '^/fixed-query$', destination: '/guides?q=fixed', permanent: true }],
};

function fixture(dependencies = {}) {
  const reads = [];
  const handler = createPagesHandler(manifest, dependencies);
  const env = { ASSETS: { async fetch(request) {
    reads.push({ url: request.url, headers: Object.fromEntries(request.headers), method: request.method });
    const pathname = new URL(request.url).pathname;
    return new Response(pathname.endsWith('.txt') ? 'FLIGHT:' + pathname : '<html>' + pathname + '</html>', {
      headers: { 'Content-Type': 'application/octet-stream', 'Cache-Control': 'public, max-age=0, must-revalidate' },
    });
  } } };
  return { reads, request: (path, init = {}) => handler.fetch(new Request('https://www.moneysalary.com' + path,
    { ...init, headers: { 'User-Agent': 'MoneySalary-QA/1.0', ...init.headers } }), env), handler, env };
}

test('HTML and native export Flight have different URLs, MIME and private ASCII assets', async () => {
  const f = fixture();
  const html = await f.request('/guides?utm_source=fixture', { headers: { cookie: 'private=1', authorization: 'Bearer fixture' } });
  assert.equal(html.status, 200); assert.match(await html.text(), /guides.body/);
  assert.match(html.headers.get('Content-Type'), /^text\/html/);
  assert.equal(html.headers.get('Cache-Control'), 'public, max-age=0, s-maxage=21600');
  assert.equal(html.headers.get('X-MoneySalary-QA'), 'ads-disabled');
  assert.equal(html.headers.get('Content-Security-Policy'), "default-src 'self'");
  const rsc = await f.request('/guides.txt?_rsc=fixture', { headers: { rsc: '1' } });
  assert.match(rsc.headers.get('Content-Type'), /^text\/x-component/); assert.match(await rsc.text(), /^FLIGHT:/);
  assert.equal(rsc.headers.get('X-Robots-Tag'), 'noindex');
  assert.equal(html.headers.get('X-Robots-Tag'), null);
  assert.equal((await f.request('/index.txt', { headers: { rsc: '1' } })).status, 200);
  for (const path of ['/guides.pdf', '/guidesabcd']) assert.equal((await f.request(path)).status, 404, 'only .txt asks for page data: ' + path);
  assert.ok(f.reads.every(read => !new URL(read.url).search && !read.headers.cookie && !read.headers.authorization));
  assert.equal((await f.request('/guides', { headers: { rsc: '1' } })).status, 404);
});

test('guide queries and every missing/404 route cannot enter a shared document cache', async () => {
  const f = fixture();
  for (const path of ['/guides?q=tax', '/en/guides?q=tax', '/guides.txt?q=tax', '/unknown', '/en/unknown', '/404', '/en/page-unavailable']) {
    const response = await f.request(path);
    assert.equal(response.headers.get('Cache-Control'), 'private, no-store', path);
    assert.equal(response.headers.get('Cloudflare-CDN-Cache-Control'), 'no-store', path);
    if (path.includes('q=')) assert.equal(response.headers.get('X-Robots-Tag'), 'noindex, follow');
    else assert.equal(response.status, 404);
    assert.equal(response.headers.get('CDN-Cache-Control'), 'no-store', path);
    // The router answers these itself; /404 is the exported page, whose own HTML carries the robots tag.
    if (!path.includes('q=') && path !== '/404') assert.equal(response.headers.get('X-Robots-Tag'), 'noindex, nofollow', path);
  }
  const english = await f.request('/en/not-a-page');
  assert.match(await english.text(), /en404.body/);
  assert.equal(english.headers.get('X-Robots-Tag'), 'noindex, nofollow');
});

test('canonical, config and salary redirects preserve the query without fetching an asset', async () => {
  const f = fixture({ salaryRedirect: path => path === '/salary/123' ? '/salary/100' : null });
  for (const [path, target] of [['/old/item?x=1', '/new/item?x=1'], ['/salary/123?x=1', '/salary/100?x=1'], ['/guides/?x=1', '/guides?x=1'],
    // The rule's own query wins over the visitor's value of the same key.
    ['/fixed-query?q=visitor&x=1', '/guides?q=fixed&x=1']]) {
    const response = await f.request(path);
    assert.equal(response.status, 308); assert.equal(response.headers.get('location'), 'https://www.moneysalary.com' + target);
  }
  const apex = await f.handler.fetch(new Request('https://moneysalary.com/guides?q=x'), f.env);
  assert.equal(apex.status, 301); assert.equal(apex.headers.get('location'), 'https://www.moneysalary.com/guides?q=x');
  const plain = await f.handler.fetch(new Request('http://moneysalary.com/guides'), f.env);
  assert.equal(plain.headers.get('location'), 'https://www.moneysalary.com/guides', 'one hop from http apex to https www');
  assert.equal(f.reads.length, 0);
});

test('Korean canonical and previously double-encoded aliases retain the same known page', async () => {
  const f = fixture();
  assert.equal((await f.request(korean)).status, 200);
  const alias = await f.request('/glossary/' + encodeURIComponent(encodeURIComponent('연봉')));
  assert.equal(alias.status, 308); assert.equal(new URL(alias.headers.get('location')).pathname, korean);
  assert.equal((await f.request('/glossary/unknown')).status, 404);
});

test('private assets, malformed paths, wrong methods and denied agents fail before asset access', async () => {
  const f = fixture();
  for (const path of ['/_msy', '/_msy/doc/home.body', '/_msy/data/v1/company/test.html', '/guides%2fsecret', '/%xx', '/guides%5csecret', '/guides%00', '/guides%20x', '/guides%3fq=1', '/guides%23x']) {
    assert.ok((await f.request(path)).status >= 400, path);
  }
  assert.equal((await f.request('/guides', { method: 'POST', body: 'x' })).status, 405);
  for (const agent of ['curl/9', '', 'Mozilla/5.0 (compatible; SemrushBot/7~bl; +http://www.semrush.com/bot.html)'])
    assert.equal((await f.request('/guides', { headers: { 'User-Agent': agent } })).status, 403, agent);
  assert.equal((await f.request('/guides?q=' + 'x'.repeat(8192))).status, 414);
  assert.equal(f.reads.length, 0);
  assert.equal((await f.request('/guides', { headers: { 'User-Agent': 'Googlebot SemrushBot' } })).status, 200);
  // IndexNow verifiers may use library agents; the public key file stays readable (SEO-05).
  for (const agent of ['', 'Go-http-client/1.1', 'python-requests/2.32']) {
    assert.equal((await f.request('/b112e39a5933ca97201c83a7c5d7d91e.txt', { headers: { 'User-Agent': agent } })).status, 200, agent);
  }
  assert.equal((await f.request('/other.txt', { headers: { 'User-Agent': 'curl/9' } })).status, 403);
  const head = await f.request('/guides', { method: 'HEAD' }); assert.equal(await head.text(), '');
});

test('private API response policy wins even if the underlying handler provides a public header', async () => {
  const f = fixture({ dynamic: async request => new URL(request.url).pathname === '/api/contact'
    ? Response.json({ ok: false }, { status: 400, headers: { 'Cache-Control': 'public, max-age=3600' } }) : null });
  const response = await f.request('/api/contact', { method: 'POST', body: '{}' });
  assert.equal(response.status, 400); assert.equal(response.headers.get('Cache-Control'), 'private, no-store');
  assert.equal(f.reads.length, 0);
});

test('contact, feedback and participation responses override public cache policy even on success', async () => {
  const f = fixture({ dynamic: async request => new URL(request.url).pathname.startsWith('/api/')
    ? Response.json({ ok: true }, { headers: { 'Cache-Control': 'public, max-age=3600' } }) : null });
  for (const path of ['/api/contact', '/api/feedback', '/api/participation/opinions', '/api/participation/reactions', '/api/participation/summary', '/api/participation/votes']) {
    const response = await f.request(path);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('Cache-Control'), 'private, no-store');
    assert.equal(response.headers.get('Cloudflare-CDN-Cache-Control'), 'no-store');
  }
  assert.equal(f.reads.length, 0);
});

test('only build-listed public assets can be read, never guessed deployment controls', async () => {
  const f = fixture();
  assert.equal((await f.request('/ads.txt')).status, 200);
  for (const path of ['/_worker.js', '/_routes.json', '/unknown.js', '/unknown.json']) {
    assert.equal((await f.request(path)).status, 404);
  }
  assert.ok(f.reads.every(read => ['/ads.txt', '/_msy/doc/404.body'].includes(new URL(read.url).pathname)));
});

test('catch-all chunk filenames are valid assets but traversal segments never reach ASSETS', async () => {
  const f = fixture();
  const chunk = '/_next/static/chunks/app/en/%5B...missing%5D/page-fixture.js';
  const handler = createPagesHandler({ ...manifest, publicAssets: [chunk] });
  for (const pathname of [chunk, chunk.replace('%5B', '[').replace('%5D', ']')]) {
    const response = await handler.fetch(new Request('https://qa.invalid' + pathname), f.env);
    assert.equal(response.status, 200);
    assert.equal(f.reads.at(-1).url, 'https://qa.invalid' + chunk);
  }
  for (const asset of ['/../secret', '/nested/./secret', '/nested/%2e%2e/secret',
    '//other.invalid/secret', '/nested%2fsecret', '/nested%5csecret', '/safe?secret', '/safe#secret']) {
    const invalid = createPagesHandler({ ...manifest, routes: { ...manifest.routes, '/': { ...htmlRoute('bad'), asset } } });
    const count = f.reads.length;
    await assert.rejects(() => invalid.fetch(new Request('https://qa.invalid/', {
      headers: { 'User-Agent': 'MoneySalary-QA/1.0' },
    }), f.env), /Unsafe manifest asset path/);
    assert.equal(f.reads.length, count, asset);
  }
});

test('chunks of a parallel route folder (@below) are found under the packaged spelling', async () => {
  const f = fixture();
  const chunk = canonicalPathname('/_next/static/chunks/app/salary-db/@below/[id]/page-fixture.js');
  assert.equal(chunk, '/_next/static/chunks/app/salary-db/@below/%5Bid%5D/page-fixture.js');
  const handler = createPagesHandler({ ...manifest, publicAssets: [chunk] });
  for (const pathname of [chunk, chunk.replace('@', '%40')]) {
    const response = await handler.fetch(new Request('https://qa.invalid' + pathname), f.env);
    assert.equal(response.status, 200, pathname);
    assert.equal(f.reads.at(-1).url, 'https://qa.invalid' + chunk);
  }
});

test('personal share documents stay private; token Flight never receives a generic success payload', async () => {
  const f = fixture({ share: async (_request, response) => new Response((await response.text()) + 'PERSONAL') });
  const response = await f.request('/share/opaque');
  assert.match(await response.text(), /PERSONAL/); assert.equal(response.headers.get('Cache-Control'), 'private, no-store');
  assert.equal(response.headers.get('X-Robots-Tag'), 'noindex, nofollow');
  assert.equal((await f.request('/share/opaque.txt', { headers: { rsc: '1' } })).status, 404);
  assert.equal((await f.request('/share/opaque/extra')).status, 404);
  assert.equal((await f.request('/share/' + 'x'.repeat(2049))).status, 404);
});

test('request-agent policy stays in sync with the reviewed Next middleware', () => {
  const original = readFileSync(new URL('../../src/middleware.ts', import.meta.url), 'utf8');
  const router = readFileSync(new URL('../../cloudflare/pages-router.mjs', import.meta.url), 'utf8');
  for (const name of ['ALLOWED_BOTS', 'BAD_BOTS', 'SUSPICIOUS_UA']) {
    const expression = new RegExp(`const ${name} = ([^;]+);`);
    assert.equal(expression.exec(router)?.[1], expression.exec(original)?.[1], name);
  }
});

test('a production package never answers with the QA header and names its build', async () => {
  const handler = createPagesHandler({ ...manifest, mode: 'production' });
  const response = await handler.fetch(new Request('https://www.moneysalary.com/guides', { headers: { 'User-Agent': 'Googlebot/2.1' } }), fixture().env);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('X-MoneySalary-QA'), null);
  assert.equal(response.headers.get('X-MoneySalary-Build'), 'fixture-build');
});

test('a cookie response is never cached and internal Next headers are not published', async () => {
  const f = fixture({ dynamic: async () => new Response('ok', { headers: { 'Set-Cookie': 'id=1', 'Cache-Control': 'public, max-age=3600' } }) });
  assert.equal((await f.request('/api/other')).headers.get('Cache-Control'), 'private, no-store');
  const handler = createPagesHandler({ ...manifest, routes: { ...manifest.routes, '/guides': { ...htmlRoute('guides'), headers: { 'x-next-cache-tags': 'internal', 'X-Page': 'kept' } } } });
  const page = await handler.fetch(new Request('https://qa.invalid/guides', { headers: { 'User-Agent': 'MoneySalary-QA/1.0' } }), f.env);
  assert.equal(page.headers.get('X-Page'), 'kept');
  assert.equal(page.headers.get('x-next-cache-tags'), null);
});

test('a document the assets binding cannot serve is an uncached 503, never an empty or shared 200', async () => {
  const handler = createPagesHandler(manifest, { share: async () => assert.fail('no template, no personal document') });
  const env = { ASSETS: { fetch: async () => new Response('missing', { status: 404 }) } };
  for (const path of ['/guides', '/share/opaque']) {
    const response = await handler.fetch(new Request('https://qa.invalid' + path, { headers: { 'User-Agent': 'MoneySalary-QA/1.0' } }), env);
    assert.equal(response.status, 503, path);
    assert.equal(response.headers.get('Cache-Control'), 'private, no-store', path);
  }
});

test('only the exact share-image path reaches the image renderer', async () => {
  const f = fixture({ og: async () => new Response('PNG', { headers: { 'Content-Type': 'image/png' } }) });
  const image = await f.request('/api/og?type=salary');
  assert.equal(image.status, 200); assert.equal(image.headers.get('Content-Type'), 'image/png');
  assert.equal((await f.request('/api/og/extra')).status, 404);
  assert.equal((await f.request('/api/og', { method: 'POST', body: 'x' })).status, 405);
});

test('the public release identity belongs to exactly this production build and is never cached', async () => {
  const hash = 'b'.repeat(64);
  const nativeRelease = { schema: 'moneysalary-native-pages-release-v1', schemaVersion: 1, mode: 'production', adsDisabled: false, commit: 'a'.repeat(40),
    branch: 'codex/pages-production', buildId: 'fixture-build', sourceHash: hash, lockHash: hash, publicConfigHash: hash, sitemapSha256: hash,
    ci: { runId: 1, jobId: 2 }, approval: { runId: 3, actor: 'whatisyourdreambro' } };
  assert.throws(() => createPagesHandler({ ...manifest, nativeRelease }), /identity does not match/, 'a QA package');
  assert.throws(() => createPagesHandler({ ...manifest, mode: 'production', buildId: 'other', nativeRelease }), /identity does not match/, 'another build');
  const handler = createPagesHandler({ ...manifest, mode: 'production', nativeRelease });
  const get = path => handler.fetch(new Request('https://www.moneysalary.com' + path), fixture().env);
  const response = await get('/.well-known/moneysalary-release.json');
  assert.deepEqual(await response.json(), nativeRelease);
  assert.equal(response.headers.get('Cache-Control'), 'private, no-store');
  assert.equal((await get('/.well-known/moneysalary-release.json?x=1')).status, 404);
  assert.equal((await get('/.well-known/moneysalary%2Drelease.json')).status, 404, 'only the exact spelling');
  const post = await handler.fetch(new Request('https://www.moneysalary.com/.well-known/moneysalary-release.json', { method: 'POST', body: 'x' }), fixture().env);
  assert.equal(post.status, 405); assert.equal(post.headers.get('Allow'), 'GET, HEAD');
  assert.equal((await fixture().request('/.well-known/moneysalary-release.json')).status, 404, 'a build without a release identity');
});

test('a broken manifest stops the build instead of serving an empty site', () => {
  assert.throws(() => createPagesHandler({ ...manifest, version: 2 }), /Unsupported Pages manifest/);
  assert.doesNotThrow(() => createPagesHandler({ ...manifest, version: undefined, schemaVersion: 1 }));
  for (const routes of [undefined, {}]) assert.throws(() => createPagesHandler({ ...manifest, routes }), /Missing Pages routes/);
});

test('a search word matters only on the guide lists; other pages stay shared and indexable', async () => {
  const response = await fixture().request('/?q=tax');
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Cache-Control'), 'public, max-age=0, s-maxage=21600');
  assert.equal(response.headers.get('X-Robots-Tag'), null);
});

test('errors, redirects and API replies carry the site security header without replacing their own headers', async () => {
  const f = fixture({ dynamic: async request => new URL(request.url).pathname === '/api/other'
    ? new Response('bad', { status: 400, headers: { 'Cache-Control': 'public, max-age=3600', 'Content-Security-Policy': "default-src 'none'" } }) : null });
  for (const path of ['/unknown', '/old/item', '/guides%2fsecret'])
    assert.equal((await f.request(path)).headers.get('Content-Security-Policy'), "default-src 'self'", path);
  const failed = await f.request('/api/other');
  assert.equal(failed.headers.get('Content-Security-Policy'), "default-src 'none'");
  assert.equal(failed.headers.get('Cache-Control'), 'private, no-store', 'an error is never stored for other visitors');
});

test('missing pages answer HEAD without a body, use the English page for /en and survive a failing asset store', async () => {
  const f = fixture();
  const head = await f.request('/unknown', { method: 'HEAD' });
  assert.equal(head.status, 404); assert.equal(await head.text(), '');
  assert.match(await (await f.request('/en')).text(), /en404.body/);
  const broken = await f.handler.fetch(new Request('https://qa.invalid/unknown', { headers: { 'User-Agent': 'MoneySalary-QA/1.0' } }),
    { ASSETS: { fetch: async () => new Response('store error', { status: 500 }) } });
  assert.equal(broken.status, 404); assert.equal(await broken.text(), 'Not Found');
  assert.equal(broken.headers.get('Cache-Control'), 'private, no-store');
});

test('garbled and overlong Korean aliases reach the one canonical page', async () => {
  const f = fixture();
  // The UTF-8 bytes of the word read as Latin-1, as some old links wrote them.
  const garbled = await f.request('/glossary/' + encodeURIComponent(Buffer.from('연봉', 'utf8').toString('latin1')));
  assert.equal(garbled.status, 308); assert.equal(new URL(garbled.headers.get('location')).pathname, korean);
  // Question addresses are cut at 60 characters, glossary addresses are not.
  const [question, term] = ['qna', 'glossary'].map(kind => `/${kind}/` + encodeURIComponent('가'.repeat(60)));
  const handler = createPagesHandler({ ...manifest, routes: { ...manifest.routes, [question]: htmlRoute('q'), [term]: htmlRoute('t') } });
  const get = kind => handler.fetch(new Request(`https://qa.invalid/${kind}/` + encodeURIComponent('가'.repeat(70)), { headers: { 'User-Agent': 'MoneySalary-QA/1.0' } }), f.env);
  const long = await get('qna');
  assert.equal(long.status, 308); assert.equal(new URL(long.headers.get('location')).pathname, question);
  assert.equal((await get('glossary')).status, 404);
});

test('share data requests are never answered with a document, and a missing template is an uncached 503', async () => {
  const f = fixture({ share: async () => assert.fail('no personal document for a data request') });
  assert.equal((await f.request('/share/opaque.txt')).status, 404);
  assert.equal((await f.request('/share/opaque', { headers: { rsc: '1' } })).status, 404);
  const routes = { ...manifest.routes }; delete routes['/share'];
  const handler = createPagesHandler({ ...manifest, routes }, { share: async () => assert.fail('no template') });
  const response = await handler.fetch(new Request('https://qa.invalid/share/opaque', { headers: { 'User-Agent': 'MoneySalary-QA/1.0' } }), f.env);
  assert.equal(response.status, 503); assert.equal(response.headers.get('Cache-Control'), 'private, no-store');
});
