// 움직임이 한계를 지키는지 실제 브라우저로 확인한다(2026-12-27). 광고 없는 로컬 QA 서버에만 붙고, 광고 자리는 빈 상자다.
//   qa:build 뒤 qa:start(개발 서버에는 광고 자리가 없다), 그다음  BASE_URL=http://127.0.0.1:3100 npm run qa:run -- scripts/qa-motion.mjs
//   QA_ROUTES=/a,/b 쪽 바꾸기 · QA_WIDTHS=390,1280 폭 바꾸기
// 한 쪽마다
//  1) 읽는 속도로 끝까지 스크롤하며 매 프레임 본다: 움직이는 것이 광고·광고를 품은 것·광고의 이웃이 아니고, 한꺼번에 12개를 넘지 않는다
//     엔진(element.animate)이 움직이는 것과, CSS 로 움직이는 장면의 조각(막대·계단·메달 — src/lib/motion/scene.ts)을 함께 센다
//  2) 다 멈춘 뒤 모든 요소의 자리·투명도·변형·글이 '동작 줄이기' 화면과 같다 — 움직임은 끝에 아무것도 남기지 않는다
//  3) 접힌 칸 셋을 열고, 다시 닫아도 같다
//  4) '동작 줄이기' 화면에서는 움직이는 것이 하나도 없다
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import qaSafety from './lib/qa-safety.cjs';
const { assertLocalQaTarget, assertQaEnvironment, launchQaBrowser } = qaSafety;
const { chromium } = createRequire(import.meta.url)('playwright-core');

const base = assertLocalQaTarget(process.env.BASE_URL || 'http://127.0.0.1:3100');
assertQaEnvironment();
const routes = (process.env.QA_ROUTES || '/,/calc/samsung-bonus,/salary-db/samsung-electronics,/salary-db/ranking,/calc/bmi-quick,/job/nurse').split(',').filter(Boolean);
const widths = (process.env.QA_WIDTHS || '390,1280').split(',').map(Number);
const AD = '.ad-container,ins.adsbygoogle,.adsbygoogle-noablate,.google-auto-placed,[data-affiliate-offer],[data-msy-ad],.coupang-banner-wrapper,iframe';

async function open(browser, route, width, reducedMotion) {
  const mobile = width < 768;
  const ctx = await browser.newContext({ viewport: { width, height: mobile ? 800 : 900 }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1, serviceWorkers: 'block', reducedMotion });
  await ctx.addInitScript(() => { try { sessionStorage.setItem('msy_sharebar_dismissed', '1'); } catch { /* 저장소가 막힌 화면 */ } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(String(error).slice(0, 200)));
  await page.goto(base + route, { waitUntil: 'load', timeout: 120000 });
  await page.evaluate(() => document.fonts.ready.then(() => 1));
  await page.waitForTimeout(3000);
  return { ctx, page, errors };
}

/** 스크롤하며 매 프레임 살핀다. speed 는 초당 px */
const walk = (page, speed) => page.evaluate(async ([AD, speed]) => {
  const out = { seen: 0, most: 0, onAd: [], nearAd: [], kinds: {} };
  const seen = new WeakSet();
  const name = el => `${el.tagName.toLowerCase()} "${(el.textContent || '').trim().slice(0, 30)}"`;
  const look = () => {
    const ads = [...document.querySelectorAll(AD)].map(el => el.getBoundingClientRect()).filter(r => r.width && r.height);
    const running = document.getAnimations().filter(a => a.timeline === document.timeline && a.playState === 'running' && !(a instanceof CSSTransition)
      && (!(a instanceof CSSAnimation) || /^ms-(run|climb|late|medal|pen)/.test(a.animationName)));
    out.most = Math.max(out.most, running.length);
    for (const a of running) {
      const el = a.effect.target;
      if (!el || seen.has(a)) continue;
      seen.add(a); out.seen++;
      const kind = Object.keys(a.effect.getKeyframes()[0]).filter(key => !/offset|easing|composite/i.test(key)).sort().join('+');
      out.kinds[kind] = (out.kinds[kind] || 0) + 1;
      if (el.closest(AD) || el.querySelector(AD)) out.onAd.push(name(el));
      // 엔진은 40px 안쪽을 고르지 않고, 올라오는 거리는 24px 이다 → 움직이는 동안에도 15px 보다 가까워지지 않는다
      const r = el.getBoundingClientRect();
      if (ads.some(ad => r.bottom > ad.top - 15 && r.top < ad.bottom + 15 && r.right > ad.left - 15 && r.left < ad.right + 15)) out.nearAd.push(name(el));
    }
  };
  let last = performance.now(), y = 0;
  await new Promise(done => {
    const go = now => {
      y += speed * Math.min(50, now - last) / 1000; last = now;
      scrollTo({ top: y, behavior: 'instant' }); look();
      if (y < document.body.scrollHeight - innerHeight) requestAnimationFrame(go); else done();
    };
    requestAnimationFrame(go);
  });
  const limit = performance.now() + 4000;
  while (performance.now() < limit && document.getAnimations().some(a => a.timeline === document.timeline && a.playState === 'running')) await new Promise(r => setTimeout(r, 50));
  await new Promise(r => setTimeout(r, 400));
  scrollTo({ top: 0, behavior: 'instant' });
  await new Promise(r => setTimeout(r, 600));
  return out;
}, [AD, speed]);

const picture = page => page.evaluate(() => [...document.body.querySelectorAll('*')]
  // 홈의 움직이는 로고 그림과 숨은 것은 뺀다
  .filter(el => el.checkVisibility() && !el.closest('.ms-hero-mark,script,style,noscript,[data-pwa-install-banner],nextjs-portal'))
  .map(el => {
    const r = el.getBoundingClientRect(), s = getComputedStyle(el), half = v => Math.round(v * 2) / 2;
    const own = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.nodeValue).join('|').trim();
    return [el.tagName, half(r.top + scrollY), half(r.left), half(r.width), half(r.height), s.opacity, s.transform, s.translate, s.scale, s.clipPath, s.backgroundPosition, el.getAttribute('style') || '', own].join(' ¦ ');
  }));

async function same(label, a, b) {
  const [x, y] = [await picture(a), await picture(b)];
  const at = x.findIndex((row, i) => row !== y[i]);
  assert.ok(at < 0 && x.length === y.length, `${label}: 움직임이 끝난 화면이 움직임 없는 화면과 다르다 (${x.length}/${y.length})\n  있음 ${x[at]?.slice(0, 260)}\n  없음 ${y[at]?.slice(0, 260)}`);
  return x.length;
}

async function toggle(page) {
  const list = page.locator('#main-content details > summary').filter({ visible: true });
  const count = Math.min(3, await list.count());
  for (let i = 0; i < count; i++) { await list.nth(i).scrollIntoViewIfNeeded(); await list.nth(i).click(); await page.waitForTimeout(650); }
  // 누른 자리에 마우스가 남아 있으면, 맨 위로 올라간 뒤 그 아래에 온 카드가 '가리킨' 모습(화살표 3px)이 된다 → 비켜 둔다
  if (count) await page.mouse.move(1, 1);
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.mouse.move(1, 1); // 누르던 자리에 남은 마우스가 링크의 화살표를 밀어 두지 않게
  await page.waitForTimeout(500);
  return count;
}

const browser = await launchQaBrowser(chromium, base, { ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : process.platform === 'win32' ? { channel: 'chrome' } : {}) });
let failed = 0;
try {
  for (const width of widths) for (const route of routes) {
    const moving = await open(browser, route, width, 'no-preference');
    const still = await open(browser, route, width, 'reduce');
    try {
      const w = await walk(moving.page, 1100);
      const calm = await walk(still.page, 2600);
      assert.deepEqual(w.onAd, [], '광고이거나 광고를 품은 것이 움직였다');
      assert.deepEqual(w.nearAd, [], '광고의 이웃이 움직였다');
      assert.ok(w.most <= 12, `한꺼번에 ${w.most}개가 움직였다`);
      assert.equal(calm.seen, 0, '동작 줄이기인데 움직였다');
      const count = await same('다 멈춘 뒤', moving.page, still.page);
      const folds = await toggle(moving.page);
      await toggle(still.page);
      if (folds) {
        await same('접힌 칸을 연 뒤', moving.page, still.page);
        await toggle(moving.page); await toggle(still.page);
        await same('다시 닫은 뒤', moving.page, still.page);
      }
      assert.deepEqual([...moving.errors, ...still.errors], [], '화면 오류');
      console.log(`통과 ${width}px ${route}: 움직인 것 ${w.seen}, 한꺼번에 최대 ${w.most}, 요소 ${count}개 같음, 접힌 칸 ${folds} ${JSON.stringify(w.kinds)}`);
    } catch (error) {
      failed++;
      console.error(`실패 ${width}px ${route}: ${String(error.message).slice(0, 900)}`);
    }
    await moving.ctx.close();
    await still.ctx.close();
  }
} finally { await browser.close(); }
console.log(failed ? `실패 ${failed}` : '모두 통과');
process.exitCode = failed ? 1 : 0;
