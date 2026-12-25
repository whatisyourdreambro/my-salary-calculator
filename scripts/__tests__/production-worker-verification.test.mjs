import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { assertProductionEnvironment, inspectClientAdvertising, verifyProductionWorker } from '../verify-production-worker.mjs';
import { verifyPagesAdvertising } from '../verify-pages-advertising.mjs';

// Synthetic webpack AST only. Never evaluated, imported, or sent to a browser.
const guard = `function can(){if(typeof window==='undefined')return false;try{
const off=window.__MSY_TEST_MODE__===true||window.__MSY_ADS_DISABLED__===true;
if(off)window.sessionStorage.setItem('msy:disable-live-services','1');
return context({production:true,protocol:window.location.protocol,hostname:window.location.hostname,
topLevel:window.top===window&&window.parent===window&&window.frameElement===null,
automated:window.navigator.webdriver,userAgent:window.navigator.userAgent,
disabled:off||window.sessionStorage.getItem('msy:disable-live-services')==='1'});
}catch(e){return false;}}
function context(c){return c.production===true&&c.protocol==='https:'&&(c.hostname==='moneysalary.com'||c.hostname==='www.moneysalary.com')&&c.topLevel===true&&c.automated!==true&&c.disabled!==true&&!/headless|playwright|puppeteer|selenium|lighthouse|moneysalary-qa/i.test(c.userAgent??'');}`;
// Public policy shape emitted by Next 15.5.28/SWC; parsed as text only.
const inlineGuard = `let a="msy:disable-live-services";function can(){try{var e,t;let n=!0===window.__MSY_TEST_MODE__||!0===window.__MSY_ADS_DISABLED__||function(e){let t=new URLSearchParams(e);return t.getAll("ads").some(e=>/^(off|0|false|disabled)$/i.test(e))||t.getAll("test_mode").some(e=>/^(1|true|on)$/i.test(e))}(window.location.search);return n&&window.sessionStorage.setItem(a,"1"),e={production:!0,protocol:window.location.protocol,hostname:window.location.hostname,topLevel:window.top===window&&window.parent===window&&null===window.frameElement,automated:window.navigator.webdriver,userAgent:window.navigator.userAgent,disabled:n||"1"===window.sessionStorage.getItem(a)},!0===e.production&&"https:"===e.protocol&&("moneysalary.com"===e.hostname||"www.moneysalary.com"===e.hostname)&&!0===e.topLevel&&!0!==e.automated&&!0!==e.disabled&&!/headless|playwright|puppeteer|selenium|lighthouse|moneysalary-qa/i.test(null!=(t=e.userAgent)?t:"")}catch(e){return!1}}`;
function chunk(guardSource = guard, importedGuard = 1) {
  return `(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[42],{
1:(e,t,n)=>{n.d(t,{U4:()=>can});${guardSource}},
2:(e,t,n)=>{var a=n(${importedGuard});const id='G-EZ8GT7RPEZ';
function append(){if(!a.U4())return false;document.head.appendChild({id:'msy-ga-loader'});}
function install(){if(!a.U4())return false;append('msy-adsense-loader','https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2873403048341290');}
}}]);`;
}
const json = (value) => JSON.stringify(value);
function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'msy-production-artifact-'));
  const write = (relative, value) => { const file = path.join(root, relative); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, value); };
  write('wrangler.jsonc', json({ name: 'moneysalary', account_id: 'b01a4e306f09d28f1a0f1d57bda8410d', main: 'cloudflare/worker-entry.mjs', workers_dev: false, preview_urls: false,
    assets: { directory: '.open-next/assets', binding: 'ASSETS' } }));
  write('cloudflare/worker-entry.mjs', `import generated from '../.open-next/worker.js'; import {withRequestBodyLimits} from './request-body-limit.mjs'; export * from '../.open-next/worker.js'; export default withRequestBodyLimits(generated);`);
  write('cloudflare/request-body-limit.mjs', 'export function withRequestBodyLimits(worker){return worker}');
  write('.open-next/worker.js', `export default {async fetch(r,e,c){const {handler}=await import('./server-functions/default/handler.mjs');return handler(r,e,c)}};`);
  write('.open-next/server-functions/default/handler.mjs', 'export function handler(){}');
  write('.next/required-server-files.json', json({ appDir: root, config: { distDir: '.next', output: 'standalone', env: {}, eslint: { ignoreDuringBuilds: false }, typescript: { ignoreBuildErrors: false } } }));
  write('.next/routes-manifest.json', json({ headers: [{ source: '/:path*', headers: [{ key: 'Content-Security-Policy', value: "script-src 'self' https://pagead2.googlesyndication.com https://www.googletagmanager.com; frame-src https://googleads.g.doubleclick.net;" }] }] }));
  write('.next/BUILD_ID', 'offline-build'); write('.open-next/assets/BUILD_ID', 'offline-build');
  for (const base of ['.open-next/cache', '.open-next/assets/cdn-cgi/_next_cache']) {
    write(`${base}/offline-build/index.cache`, 'synthetic-home-cache');
    write(`${base}/offline-build/en/index.cache`, 'synthetic-english-cache');
  }
  write('.next/app-build-manifest.json', json({ pages: { '/layout': ['static/chunks/app/layout.js'] } }));
  write('.next/static/chunks/app/layout.js', chunk()); write('.open-next/assets/_next/static/chunks/app/layout.js', chunk());
  t.after(() => { assert.equal(path.dirname(path.resolve(root)), path.resolve(os.tmpdir())); assert.match(path.basename(root), /^msy-production-artifact-/); fs.rmSync(root, { recursive: true, force: true }); });
  return { root, write, read: relative => JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8')), verify: () => verifyProductionWorker({ root, env: {} }) };
}

test('root historical Worker config claims no canonical routes', () => {
  const source = fs.readFileSync(new URL('../../wrangler.jsonc', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /"routes?"\s*:/);
});

test('production guard rejects all QA environments and QA build roots', () => {
  for (const key of ['MSY_QA_MODE', 'MSY_QA_WORKER_STAGE', 'NEXT_PUBLIC_ADS_DISABLED']) assert.throws(() => assertProductionEnvironment({ [key]: '1' }, '/production'), /disables production/);
  assert.throws(() => assertProductionEnvironment({}, '/project/.open-next-qa'), /QA directories/);
  assert.throws(() => assertProductionEnvironment({ NODE_ENV: 'test' }, '/production'), /NODE_ENV/);
  assert.doesNotThrow(() => assertProductionEnvironment({ NEXT_PUBLIC_ADS_DISABLED: '0', NODE_ENV: 'production' }, '/production'));
});

test('Pages publication rejects a QA package, altered served chunks and absent ordinary visitor CSP', t => {
  const f = fixture(t);
  const pages = { mode: 'production', headers: f.read('.next/routes-manifest.json').headers };
  f.write('generated/pages-manifest.json', json(pages));
  f.write('dist/_next/static/chunks/app/layout.js', chunk());
  assert.equal(verifyPagesAdvertising(f.root).generatedJavaScriptExecuted, false);
  f.write('dist/_next/static/chunks/app/layout.js', chunk('function can(){return false;}'));
  assert.throws(() => verifyPagesAdvertising(f.root), /differs from Next output/);
  f.write('.next/static/chunks/app/layout.js', chunk('function can(){return false;}'));
  assert.throws(() => verifyPagesAdvertising(f.root), /no executable/);
  f.write('.next/static/chunks/app/layout.js', chunk());
  f.write('dist/_next/static/chunks/app/layout.js', chunk());
  f.write('generated/pages-manifest.json', json({ ...pages, mode: 'qa' }));
  assert.throws(() => verifyPagesAdvertising(f.root), /requires a production/);
  f.write('generated/pages-manifest.json', json({ ...pages, headers: [] }));
  assert.throws(() => verifyPagesAdvertising(f.root), /CSP is missing/);
  f.write('generated/pages-manifest.json', json({ ...pages, headers: [...pages.headers, { headers: [{ key: 'X-MoneySalary-QA', value: 'ads-disabled' }] }] }));
  assert.throws(() => verifyPagesAdvertising(f.root), /QA response header/);
});
test('AST requires a live guard connected to the loader module', () => {
  const inspect = source => inspectClientAdvertising([{ filename: 'layout.js', source }]);
  assert.equal(inspect(chunk()).guard.moduleId, '1');
  assert.throws(() => inspect(chunk('function can(){return false;}')), /no executable/);
  assert.throws(() => inspect(chunk(`/* ${guard} */ function can(){return false;}`)), /no executable/);
  assert.throws(() => inspect(chunk(guard, 99)), /not connected/);
  assert.throws(() => inspect('const decoy=' + JSON.stringify(chunk()) + ';'), /no executable/);
  assert.throws(() => inspect(chunk(guard.replace('return false;}}', 'return true;}}'))), /no executable/, 'an error must not allow ads');
  assert.throws(() => inspect(chunk().replace('U4:()=>can', 'U4:()=>other')), /no executable/, 'the checked function must be the exported one');
  assert.throws(() => inspect(chunk().replace("function install(){if(!a.U4())return false;", 'function install(){')), /not connected/, 'both loaders need the guard');
  assert.throws(() => inspect(chunk(guard.replace('return context({', 'return false&&context({'))), /no executable/);
});
test('the called context policy must retain every required predicate and truth value', () => {
  const inspect = source => inspectClientAdvertising([{ filename: 'layout.js', source: chunk(source) }]);
  for (const [before, after] of [
    ['c.production===true', 'c.production===false'],
    ["c.protocol==='https:'", "c.protocol==='http:'"],
    ['c.topLevel===true', 'c.topLevel===false'],
    ['c.automated!==true', 'c.automated===true'],
    ['c.disabled!==true', 'c.disabled===true'],
    ['&&!/headless', '&&/headless'],
    ['production:true,protocol:', 'production:false,protocol:'],
    ['window.top===window', 'window.top!==window'],
    ['disabled:off||', 'disabled:true||'],
  ]) assert.throws(() => inspect(guard.replace(before, after)), /no executable/, `${before} -> ${after}`);
  const falsePolicy = guard.replace('function context(c){return ', 'function unusedContext(c){return ') + '\nfunction context(c){return false;}';
  assert.throws(() => inspect(falsePolicy), /no executable/, 'unused correct conditions cannot authorize the false callee');
  assert.throws(() => inspect(guard + '\ncontext=()=>false;'), /no executable/, 'reassigned callee');
  assert.throws(() => inspect(guard.replace('try{', 'try{const context=()=>false;')), /no executable/, 'shadowed callee');
});
test('each condition is tied to its own property, host and browser value; none can be dropped or added', () => {
  const inspect = source => inspectClientAdvertising([{ filename: 'layout.js', source: chunk(source) }]);
  const uaTest = /&&!\/[^/]+\/i\.test\(c\.userAgent\?\?''\)/.exec(guard)[0]; // read from the fixture: the safety audit refuses driver names in new strings
  for (const [before, after] of [
    ['c.production===true', 'c.other===true'], ["c.protocol==='https:'", "c.scheme==='https:'"], ['c.topLevel===true', 'c.other===true'],
    ['c.automated!==true', 'c.other!==true'], ['c.disabled!==true', 'c.other!==true'], ["c.userAgent??''", "c.other??''"], ["c.userAgent??''", "c.userAgent??'selenium'"],
    // Without the www address no visitor would see an ad; the other cases would allow ads where they are forbidden.
    ["||c.hostname==='www.moneysalary.com'", ''], ["c.hostname==='www.moneysalary.com'", "c.hostname==='preview.pages.dev'"],
    ["c.hostname==='www.moneysalary.com')", "c.hostname==='www.moneysalary.com'||c.hostname==='preview.pages.dev')"],
    ['&&c.topLevel===true', ''], ['&&c.automated!==true', ''], ['&&c.disabled!==true', ''], [uaTest, ''], [uaTest, uaTest + '&&c.extra===true'],
    ['lighthouse|moneysalary-qa', 'moneysalary-qa'],
    ['protocol:window.location.protocol', "protocol:'https:'"], ['hostname:window.location.hostname', "hostname:'www.moneysalary.com'"],
    ['automated:window.navigator.webdriver', 'automated:false'], ['userAgent:window.navigator.userAgent', "userAgent:''"],
    ['&&window.parent===window', ''], ['window.frameElement===null', 'window.frameElement!==null'], ['&&window.frameElement===null', '&&true'],
    [/disabled:off[^}]*/, 'disabled:false'], ['disabled:off||', "disabled:off&&false&&"], ['production:true,', 'production:true,production:true,'], ['userAgent:window.navigator.userAgent,', 'userAgent:window.navigator.userAgent,...window.other,'],
    ["if(typeof window==='undefined')return false;", 'if(true)return false;'], ['try{', "try{if(window.x)throw new Error('x');"], ['try{', 'try{if(window.x)return false;'],
    ['}catch(e){return false;}', '}finally{}'], ['return context({', 'return !context({'],
  ]) {
    const changed = guard.replace(before, () => after);
    assert.notEqual(changed, guard, String(before));
    assert.throws(() => inspect(changed), /no executable/, `${before} -> ${after}`);
  }
  // The right address elsewhere in the module does not repair a wrong one in the condition.
  for (const host of ['moneysalary.com', 'www.moneysalary.com'])
    assert.throws(() => inspect(guard.replace(`c.hostname==='${host}'`, "c.hostname==='preview.pages.dev'") + `\nconst unused='${host}';`), /no executable/, host);
  assert.throws(() => inspect('function broken( {'), /cannot parse/);
  assert.throws(() => inspectClientAdvertising([{ filename: 'a.js', source: chunk() }, { filename: 'b.js', source: chunk() }]), /duplicate client module/);
  assert.throws(() => inspectClientAdvertising([{ filename: 'a.js', source: chunk().replace('document.head.appendChild(', 'console.log(') }]), /not connected/);
});
test('policy comparison supports reversed minified booleans and SWC user-agent fallback', () => {
  const compact = guard.replace('c.production===true', '!0===c.production').replace('c.automated!==true', '!0!==c.automated')
    .replace('function context(c){return ', 'function context(c){var ua;return ').replace("c.userAgent??''", "null!=(ua=c.userAgent)?ua:''");
  assert.equal(inspectClientAdvertising([{ filename: 'layout.js', source: chunk(compact) }]).guard.moduleId, '1');
});
test('SWC inline policy resolves only its adjacent context assignment', () => {
  const inspect = source => inspectClientAdvertising([{ filename: 'layout.js', source: chunk(source) }]);
  assert.equal(inspect(inlineGuard).guard.moduleId, '1');
  for (const [before, after] of [
    ['!0===e.production', '!1===e.production'],
    ['production:!0,', 'production:!1,'],
    ['!0!==e.automated', '!0===e.automated'],
    ['!0!==e.disabled', '!0===e.disabled'],
    ['disabled:n||', 'disabled:!0||'],
    ['window.top===window', 'window.top!==window'],
    ['},!0===e.production', '},e={production:!1},!0===e.production'],
    ['},!0===e.production', '},false&&(!0===e.production'],
  ]) {
    let changed = inlineGuard.replace(before, after);
    if (after.includes('false&&(')) changed = changed.replace('t:"")}catch', 't:""))}catch');
    assert.throws(() => inspect(changed), /no executable/, `${before} -> ${after}`);
  }
  assert.throws(() => inspect(inlineGuard.replace('return n&&', 'return e={production:!1},n&&')), /no executable/, 'multiple context writes fail closed');
  assert.throws(() => inspect(inlineGuard.replace('var e,t;', 'var e={},t;')), /no executable/, 'context initializer outside the recognized assignment fails closed');
});
test('verified synthetic artifact records hashes without running its JavaScript', t => {
  const f = fixture(t); const result = f.verify();
  assert.equal(result.pass, true); assert.equal(result.buildId, 'offline-build');
  assert.match(result.files['.open-next/worker.js'].sha256, /^[a-f0-9]{64}$/);
  assert.equal(result.staticCache.files, 2);
  assert.equal(result.staticCache.bytes, Buffer.byteLength('synthetic-home-cachesynthetic-english-cache'));
  assert.match(result.staticCache.sha256, /^[a-f0-9]{64}$/);
  assert.equal(Object.keys(result.files).some(file => file.includes('/_next_cache/')), false, 'cache receipt stays compact');
  assert.equal(f.verify().staticCache.sha256, result.staticCache.sha256, 'aggregate is deterministic');
  assert.ok(fs.existsSync(path.join(f.root, '.artifacts/production-worker-verification.json')));
});
for (const [label, mutate, expected] of [
  ['QA header', f => { const value = f.read('.next/routes-manifest.json'); value.headers[0].headers.push({ key: 'X-MoneySalary-QA', value: 'ads-disabled' }); f.write('.next/routes-manifest.json', json(value)); }, /QA response header/],
  ['QA source directory', f => { const value = f.read('.next/required-server-files.json'); value.appDir += '/.open-next-qa'; f.write('.next/required-server-files.json', json(value)); }, /different or QA/],
  ['QA-only CSP', f => f.write('.next/routes-manifest.json', json({ headers: [{ headers: [{ key: 'Content-Security-Policy', value: "default-src 'self'; frame-src 'none'" }] }] })), /CSP is absent/],
  ['wrong Worker', f => { const value = f.read('wrangler.jsonc'); value.name = 'preview'; f.write('wrangler.jsonc', json(value)); }, /Worker identity/],
  ['wrong assets root', f => { const value = f.read('wrangler.jsonc'); value.assets.directory = '.open-next-qa/.open-next/assets'; f.write('wrangler.jsonc', json(value)); }, /entry\/assets/],
  ['workers.dev address', f => { const value = f.read('wrangler.jsonc'); value.workers_dev = true; f.write('wrangler.jsonc', json(value)); }, /preview or environment-specific/],
  ['preview addresses', f => { const value = f.read('wrangler.jsonc'); value.preview_urls = true; f.write('wrangler.jsonc', json(value)); }, /preview or environment-specific/],
  ['named environments', f => { const value = f.read('wrangler.jsonc'); value.env = { staging: {} }; f.write('wrangler.jsonc', json(value)); }, /preview or environment-specific/],
  ['ads switched off in the Worker config', f => { const value = f.read('wrangler.jsonc'); value.vars = { NEXT_PUBLIC_ADS_DISABLED: 1 }; f.write('wrangler.jsonc', json(value)); }, /QA variable in deployment config/],
  ['ads switched off in the Next build', f => { const value = f.read('.next/required-server-files.json'); value.config.env.NEXT_PUBLIC_ADS_DISABLED = '1'; f.write('.next/required-server-files.json', json(value)); }, /QA env in Next artifact/],
  ['a build that skipped the type check', f => { const value = f.read('.next/required-server-files.json'); value.config.typescript.ignoreBuildErrors = true; f.write('.next/required-server-files.json', json(value)); }, /build validation was disabled/],
  ['a build that skipped lint', f => { const value = f.read('.next/required-server-files.json'); value.config.eslint.ignoreDuringBuilds = true; f.write('.next/required-server-files.json', json(value)); }, /build validation was disabled/],
  ['an entry without the request size limit', f => f.write('cloudflare/worker-entry.mjs', `import generated from '../.open-next/worker.js'; import {withRequestBodyLimits} from './request-body-limit.mjs'; export * from '../.open-next/worker.js'; export default generated;`), /guard is not applied/],
  ['an entry that drops the generated exports', f => f.write('cloudflare/worker-entry.mjs', `import generated from '../.open-next/worker.js'; import {withRequestBodyLimits} from './request-body-limit.mjs'; export default withRequestBodyLimits(generated);`), /named exports are not preserved/],
  ['a Worker without the server handler', f => f.write('.open-next/worker.js', 'export default {async fetch(){return new Response()}};'), /not linked to the server handler/],
  ['another account', f => { const value = f.read('wrangler.jsonc'); value.account_id = '0'.repeat(32); f.write('wrangler.jsonc', json(value)); }, /Worker identity/],
  ['another entry file', f => { const value = f.read('wrangler.jsonc'); value.main = '.open-next/worker.js'; f.write('wrangler.jsonc', json(value)); }, /entry\/assets/],
  ['another assets binding', f => { const value = f.read('wrangler.jsonc'); value.assets.binding = 'FILES'; f.write('wrangler.jsonc', json(value)); }, /entry\/assets/],
  ['a single attached route', f => { const value = f.read('wrangler.jsonc'); value.route = 'www.moneysalary.com/*'; f.write('wrangler.jsonc', json(value)); }, /routes must stay detached/],
  ['QA mode in the Worker config', f => { const value = f.read('wrangler.jsonc'); value.vars = { MSY_QA_MODE: '1' }; f.write('wrangler.jsonc', json(value)); }, /QA variable in deployment config/],
  ['a broken Worker config', f => f.write('wrangler.jsonc', '{ "name": '), /invalid Wrangler JSONC/],
  ['another Next output folder', f => { const value = f.read('.next/required-server-files.json'); value.config.distDir = '.next-other'; f.write('.next/required-server-files.json', json(value)); }, /unexpected Next output/],
  ['a static export build', f => { const value = f.read('.next/required-server-files.json'); value.config.output = 'export'; f.write('.next/required-server-files.json', json(value)); }, /unexpected Next output/],
  ['a build from another folder', f => { const value = f.read('.next/required-server-files.json'); value.appDir = os.tmpdir(); f.write('.next/required-server-files.json', json(value)); }, /different or QA/],
  ['QA mode in the Next build', f => { const value = f.read('.next/required-server-files.json'); value.config.env.MSY_QA_MODE = '1'; f.write('.next/required-server-files.json', json(value)); }, /QA env in Next artifact/],
  ['an empty build ID', f => { f.write('.next/BUILD_ID', ''); f.write('.open-next/assets/BUILD_ID', ''); }, /BUILD_ID mismatch/],
  ['a layout without scripts', f => f.write('.next/app-build-manifest.json', json({ pages: { '/layout': ['static/css/a.css'] } })), /layout client manifest is empty/],
  ['an entry without the generated Worker', f => f.write('cloudflare/worker-entry.mjs', `export * from '../.open-next/worker.js'; export default {};`), /does not import the generated/],
  ['a missing server handler file', f => fs.unlinkSync(path.join(f.root, '.open-next/server-functions/default/handler.mjs')), /ENOENT/],
  ['attached canonical routes', f => { const value = f.read('wrangler.jsonc'); value.routes = [{ pattern: 'www.moneysalary.com/*', zone_name: 'moneysalary.com' }]; f.write('wrangler.jsonc', json(value)); }, /routes must stay detached/],
  ['different build ID', f => f.write('.open-next/assets/BUILD_ID', 'other'), /BUILD_ID mismatch/],
  ['changed deployed JS', f => f.write('.open-next/assets/_next/static/chunks/app/layout.js', chunk() + '\n// drift'), /client chunk differs/],
  ['QA optimized guard with real ad URL strings', f => { const source = chunk('function can(){return!1;}'); f.write('.next/static/chunks/app/layout.js', source); f.write('.open-next/assets/_next/static/chunks/app/layout.js', source); }, /no executable/],
  ['manifest traversal', f => f.write('.next/app-build-manifest.json', json({ pages: { '/layout': ['static/../escape.js'] } })), /unsafe client/],
  ['missing generated default handler', f => f.write('.open-next/worker.js', 'export default {};'), /no default fetch/],
]) test(`production artifact rejects ${label}`, t => { const f = fixture(t); mutate(f); assert.throws(f.verify, expected); });

for (const [label, mutate, expected] of [
  ['missing source', f => fs.renameSync(path.join(f.root, '.open-next/cache'), path.join(f.root, '.open-next/cache-removed')), /missing static cache tree/],
  ['missing mirror', f => fs.renameSync(path.join(f.root, '.open-next/assets/cdn-cgi/_next_cache'), path.join(f.root, '.open-next/assets/cdn-cgi/cache-removed')), /missing static cache tree/],
  ['empty source', f => {
    fs.unlinkSync(path.join(f.root, '.open-next/cache/offline-build/index.cache'));
    fs.unlinkSync(path.join(f.root, '.open-next/cache/offline-build/en/index.cache'));
  }, /static cache source is empty/],
  ['missing cache file', f => fs.unlinkSync(path.join(f.root, '.open-next/assets/cdn-cgi/_next_cache/offline-build/index.cache')), /mirror paths differ/],
  ['changed cache bytes', f => f.write('.open-next/assets/cdn-cgi/_next_cache/offline-build/index.cache', 'synthetic-HOME-cache'), /mirror bytes differ/],
  ['extraneous cache file', f => f.write('.open-next/assets/cdn-cgi/_next_cache/stale.cache', 'stale'), /mirror paths differ/],
  ['extraneous directory', f => fs.mkdirSync(path.join(f.root, '.open-next/assets/cdn-cgi/_next_cache/empty')), /mirror paths differ/],
  ['cache directory symlink', f => fs.symlinkSync(path.join(f.root, '.open-next/cache/offline-build'), path.join(f.root, '.open-next/assets/cdn-cgi/_next_cache/linked'), 'junction'), /symlinks are not allowed/],
]) test(`production static cache rejects ${label}`, t => { const f = fixture(t); mutate(f); assert.throws(f.verify, expected); });
