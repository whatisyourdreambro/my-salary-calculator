// usage (cwd = the site checkout, its ad-free QA server running on 127.0.0.1:3100): node shots.mjs request.json outdir
// Every browser goes through the repository's guard: loopback only, ads and analytics refused, ad-free build verified first.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import path from 'node:path';
const require = createRequire(path.join(process.cwd(), 'package.json'));
const { assertLocalQaTarget, assertQaEnvironment, launchQaBrowser } = require('./scripts/lib/qa-safety.cjs');
const { chromium } = require('playwright-core');
const [reqFile, out] = process.argv.slice(2);
const req = JSON.parse(readFileSync(reqFile, 'utf8')); mkdirSync(out, { recursive: true });
const BASE = assertLocalQaTarget('http://127.0.0.1:3100'); assertQaEnvironment();
const log = line => { appendFileSync(path.join(out, 'summary.txt'), line + '\n'); console.log(line); };
const browser = await launchQaBrowser(chromium, BASE, { args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const only = process.env.LABEL;
async function open(route, o) {
  const mobile = o.width < 768;
  const ctx = await browser.newContext({ viewport: { width: o.width, height: o.height ?? (mobile ? 844 : 900) }, isMobile: mobile, hasTouch: mobile,
    deviceScaleFactor: o.scale ?? 1, colorScheme: o.theme === 'dark' ? 'dark' : 'light', reducedMotion: o.motion ? 'no-preference' : 'reduce',
    javaScriptEnabled: o.js !== false, locale: 'ko-KR', timezoneId: 'Asia/Seoul' });
  if (o.js !== false) await ctx.addInitScript(t => { try { localStorage.setItem('theme', t); } catch {} }, o.theme ?? 'light');
  // optional "mock": {"POST /api/x": {"status":200,"body":{...},"headers":{...}}} answers a request of our own pages inside the page (the guard lets no POST out)
  if (o.mock && o.js !== false) await ctx.addInitScript(mock => {
    const real = window.fetch.bind(window);
    window.fetch = async (input, options = {}) => {
      const url = new URL(input instanceof Request ? input.url : String(input), location.href);
      const answer = url.origin === location.origin && mock[`${options.method ?? 'GET'} ${url.pathname}`];
      return answer ? new Response(JSON.stringify(answer.body), { status: answer.status ?? 200, headers: { 'Content-Type': 'application/json', ...answer.headers } }) : real(input, options);
    };
  }, o.mock);
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', e => errors.push(String(e.message).slice(0, 300)));
  page.on('console', m => { if (m.type() === 'error' && !/ERR_BLOCKED_BY_CLIENT|Failed to load resource/.test(m.text())) errors.push('console: ' + m.text().slice(0, 300)); });
  const r = await page.goto(BASE + route, { waitUntil: 'load', timeout: 45000 });
  return { ctx, page, errors, status: r?.status() };
}
// --- pictures
for (const s of req.shots ?? []) {
  if (s.only && s.only !== only) continue;
  for (const width of s.widths ?? [390]) for (const theme of s.themes ?? ['light']) {
    const name = `${(s.name ?? (s.route.replace(/\W+/g, '_').replace(/^_|_$/g, '') || 'home'))}-${width}-${theme}`;
    let h;
    try {
      h = await open(s.route, { width, theme, scale: s.scale, height: s.height, motion: s.motion, mock: s.mock });
      await h.page.waitForTimeout(s.wait ?? 700);
      for (const a of s.actions ?? []) {
        if (a.click) await h.page.locator(a.click).first().click({ timeout: 8000 });
        if (a.fill) await h.page.locator(a.fill[0]).first().fill(a.fill[1], { timeout: 8000 });
        if (a.press) await h.page.keyboard.press(a.press);
        if (a.hover) await h.page.locator(a.hover).first().hover({ timeout: 8000 });
        if (a.scrollTo) { await h.page.locator(a.scrollTo).first().scrollIntoViewIfNeeded({ timeout: 8000 }); }
        // {"seq": 8, "every": 300, "element": ".sel"} : a run of pictures of one place, to see something move
        if (a.seq) { const c = a.element ? await h.page.locator(a.element).first().boundingBox() : null; const pad = a.pad ?? 24;
          for (let i = 0; i < a.seq; i++) { await h.page.screenshot({ path: path.join(out, `${name}-seq${String(i).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 80, ...(c ? { clip: { x: Math.max(0, c.x - pad), y: Math.max(0, c.y - pad), width: c.width + 2 * pad, height: c.height + 2 * pad } } : {}) }); await h.page.waitForTimeout(a.every ?? 300); } }
        if (a.scrollY !== undefined) await h.page.evaluate(y => window.scrollTo(0, y), a.scrollY);
        await h.page.waitForTimeout(a.wait ?? 400);
      }
      const file = path.join(out, name + '.jpg');
      if (s.element) await h.page.locator(s.element).first().screenshot({ path: file, type: 'jpeg', quality: 82, timeout: 15000 });
      else if (s.full) {
        // walk down once so that blocks that wait for the screen are drawn
        await h.page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } window.scrollTo(0, 0); await new Promise(r => setTimeout(r, 200)); });
        const H = await h.page.evaluate(() => document.documentElement.scrollHeight); const from = s.from ?? 0; const max = Math.min(H - from, s.maxHeight ?? 6000);
        await h.page.screenshot({ path: file, type: 'jpeg', quality: 78, fullPage: true, clip: { x: 0, y: from, width, height: max } });
      } else await h.page.screenshot({ path: file, type: 'jpeg', quality: 82 });
      const over = await h.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      log(`SHOT ${name} http ${h.status}${over > 0 ? ` OVERFLOW ${over}px` : ''}${h.errors.length ? ' ERRORS ' + JSON.stringify(h.errors.slice(0, 3)) : ''}`);
    } catch (e) { log(`SHOT ${name} FAILED ${String(e.message).split('\n')[0].slice(0, 200)}`); if (h) await h.page.screenshot({ path: path.join(out, name + '-failed.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); }
    finally { await h?.ctx.close().catch(() => {}); }
  }
}
// --- where each ad place stands (first paint without scripts, and after hydration), page height, overflow, layout shift
if (req.sweep) {
  const rows = []; const list = [];
  for (const route of req.sweep.routes) for (const width of req.sweep.widths ?? [360, 375, 390, 412, 430, 768, 1280, 1440]) for (const js of req.sweep.js ?? [true, false]) list.push({ route, width, js });
  await Promise.all(Array.from({ length: 3 }, async () => {
    for (let job; (job = list.shift());) {
      let h; try {
        h = await open(job.route, { width: job.width, js: job.js }); if (job.js) await h.page.waitForTimeout(900);
        const d = job.js ? await h.page.evaluate(measure) : await measureStatic(h.page);
        rows.push({ ...job, status: h.status, ...d, errors: h.errors.slice(0, 3) });
      } catch (e) { rows.push({ ...job, error: String(e.message).split('\n')[0].slice(0, 200) }); } finally { await h?.ctx.close().catch(() => {}); }
    }
  }));
  rows.sort((a, b) => a.route.localeCompare(b.route) || a.width - b.width || Number(b.js) - Number(a.js));
  writeFileSync(path.join(out, 'sweep.json'), JSON.stringify(rows)); log(`SWEEP ${rows.length} rows, ${rows.filter(r => r.error).length} failed`);
}
function measure() {
  const y = el => { const r = el.getBoundingClientRect(); return { top: Math.round(r.top + scrollY), h: Math.round(r.height), cls: el.className.toString().replace('ad-container', '').trim().slice(0, 60) }; };
  const ads = [...document.querySelectorAll('.ad-container')].map(y).filter(a => a.h > 0).sort((a, b) => a.top - b.top);
  let cls = 0; try { for (const e of performance.getEntriesByType('layout-shift')) if (!e.hadRecentInput) cls += e.value; } catch {}
  return { ads, doc: document.documentElement.scrollHeight, over: document.documentElement.scrollWidth - document.documentElement.clientWidth, cls: Math.round(cls * 1000) / 1000 };
}
async function measureStatic(page) { // page scripts are off; Playwright can still read boxes
  const ads = []; for (const el of await page.locator('.ad-container').all()) { const b = await el.boundingBox(); if (b && b.height > 0) ads.push({ top: Math.round(b.y), h: Math.round(b.height) }); }
  const body = await page.locator('body').boundingBox(); return { ads: ads.sort((a, b) => a.top - b.top), doc: Math.round(body?.height ?? 0) };
}
await browser.close();
