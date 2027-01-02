// 한 번 누르는 투표를 실제 브라우저로 써 본다(2027-01-02). 광고 없는 로컬 QA 서버에만 붙는다.
//   qa:build 뒤 qa:start, 그다음  BASE_URL=http://127.0.0.1:3100 npm run qa:run -- scripts/qa-votes.mjs
//   광고 자리(빈 상자)는 qa:build 로 만든 화면에만 있다. CI 가 쓰는 포장한 Pages 빌드와 개발 서버에는 없어 1)의 광고 거리는 재지 못한다 —
//   거기서는 늦게 나타난 상자를 흉내 내 재고(광고 묶음과의 사이), 차례는 votePlacement.test.ts 가 본다.
//   QA_COMPANIES=naver,kepco 회사 바꾸기 · QA_WIDTHS=320,390 폭 바꾸기
// 서버의 답은 쪽 안에서 만든다 — POST 는 안전장치가 막고, QA 서버에는 데이터베이스가 없다.
// 한 쪽마다
//  1) 스크립트가 돌기 전과 뒤 모두 투표가 모든 광고 아래에 있고 120px 넘게 떨어져 있다. 바로 위 광고 묶음이 비면 빈자리를 남기지 않고, 거기에 무엇이 나타나면 다시 물러난다
//  2) 열고 끝까지 훑는 동안 서버에 묻지 않는다
//  3) 누르면 그 답만 골라지고, 사람 수와 막대가 맞고, 줄과 상자의 높이가 그대로이고(320px 에서는 모든 답을, 수천 명일 때로), 한꺼번에 12개 넘게 움직이지 않고, 막대 위의 글이 또렷하다
//  4) 다른 답을 누르면 표가 옮겨 가고, 다시 열면 서버에 묻지 않고도 내 답이 보인다
//  5) 키보드만으로 결과를 보고 표를 준다. 결과는 낭독 구역에서 한 번 말한다
//  6) '동작 줄이기'에서는 바로 끝 모습이다
//  7) 서버가 답하지 않거나, 몰렸거나, 그사이 투표가 끝났으면 그렇다고 말하고 고른 표시를 되돌린다. 데이터베이스가 없는 진짜 주소로도 본다
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import qaSafety from './lib/qa-safety.cjs';
const { assertLocalQaTarget, assertQaEnvironment, launchQaBrowser } = qaSafety;
const { chromium } = createRequire(import.meta.url)('playwright-core');

const base = assertLocalQaTarget(process.env.BASE_URL || 'http://127.0.0.1:3100');
assertQaEnvironment();
const companies = (process.env.QA_COMPANIES || 'hanwha-ocean,kepco').split(',').filter(Boolean);
const widths = (process.env.QA_WIDTHS || '320,390,1280').split(',').map(Number);
const pictures = '.artifacts/votes-qa';
mkdirSync(pictures, { recursive: true });
const AD = '.ad-container,ins.adsbygoogle,.google-auto-placed,[data-affiliate-offer],[data-msy-ad],.coupang-banner-wrapper,iframe';
const VOTE = '[data-msy-module="vote"]';
const START = { opi: [6, 9, 31, 402, 786], pay: [23, 14, 5] };

/** 투표 서버 흉내. window.__VOTES__ = { calls, mode }. mode: ok, offline, UNAVAILABLE, RATE_LIMITED, CLOSED */
function fakeServer(start) {
  const real = window.fetch.bind(window), polls = {}, mine = {}, state = window.__VOTES__ = { calls: [], mode: 'ok' };
  window.fetch = async (input, init = {}) => {
    const url = new URL(typeof input === 'string' ? input : input.url, location.href);
    if (url.pathname !== '/api/participation/votes') return real(input, init);
    const body = init.body ? JSON.parse(init.body) : null, poll = body ? body.poll : url.searchParams.get('poll');
    state.calls.push({ method: init.method || 'GET', poll, body });
    await new Promise(done => setTimeout(done, 120));
    if (state.mode === 'offline') throw new TypeError('Synthetic offline response');
    const over = state.mode === 'CLOSED';
    if (state.mode !== 'ok' && (body || !over)) return new Response(JSON.stringify({ ok: false, error: state.mode }), { status: { RATE_LIMITED: 429, CLOSED: 409 }[state.mode] || 503, headers: { 'Retry-After': '1200' } });
    const counts = polls[poll] ||= [...start[poll.startsWith('opi') ? 'opi' : 'pay']];
    if (body) { if (mine[poll]) counts[mine[poll] - 1]--; counts[body.answer - 1]++; mine[poll] = body.answer; }
    return new Response(JSON.stringify({ ok: true, open: !over, counts }), { headers: { 'Content-Type': 'application/json' } });
  };
}

async function open(browser, route, width, { theme = 'light', reducedMotion = 'no-preference', javaScriptEnabled = true, fake = true, start = START } = {}) {
  const mobile = width < 768;
  const ctx = await browser.newContext({ viewport: { width, height: mobile ? 800 : 900 }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1, serviceWorkers: 'block', reducedMotion, colorScheme: theme, javaScriptEnabled });
  const errors = [], network = [];
  ctx.on('request', request => { if (new URL(request.url()).pathname.startsWith('/api/participation/votes')) network.push(request.method()); });
  if (javaScriptEnabled) {
    await ctx.addInitScript(value => { try { localStorage.setItem('theme', value); sessionStorage.setItem('msy_sharebar_dismissed', '1'); } catch { /* 저장소가 막힌 화면 */ } }, theme);
    if (fake) await ctx.addInitScript(fakeServer, start);
  }
  const page = await ctx.newPage();
  page.on('pageerror', error => errors.push(String(error).slice(0, 200)));
  page.on('console', message => { if (message.type() === 'error' && /hydrat|did not match|Minified React error/i.test(message.text())) errors.push(message.text().slice(0, 200)); });
  await page.goto(base + route, { waitUntil: 'load', timeout: 120000 });
  if (javaScriptEnabled) {
    await page.evaluate(() => document.fonts.ready.then(() => 1));
    await page.waitForTimeout(1500);
  }
  return { ctx, page, errors, network };
}

/** 받던 것을 마저 받은 뒤에 닫는다 — 그사이 닫으면 안전장치가 답하던 요청이 오류로 남는다 */
async function close({ ctx, page }) {
  await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => { /* 오래 받는 것이 있으면 그냥 닫는다 */ });
  await ctx.close();
}
process.on('unhandledRejection', error => {
  // 닫힌 쪽의 요청에 안전장치가 뒤늦게 답한 것뿐일 때만 넘어간다
  if (!/Fetch response has been disposed|Target page, context or browser has been closed/.test(String(error))) { console.error(error); process.exit(1); }
});

const calls = page => page.evaluate(() => window.__VOTES__.calls);
const said = page => page.locator(`${VOTE} [role="status"]`).textContent();
const row = (page, n) => page.locator(`${VOTE} button.ms-ballot-row`).nth(n - 1);
/** 결과가 서고 움직임이 멎을 때까지 */
const settle = page => page.waitForFunction(vote => document.querySelector(`${vote} [role="status"]`).textContent
  && !document.querySelector('.ms-burst') && !document.querySelector(vote).getAnimations({ subtree: true }).some(a => a.playState === 'running'), VOTE, { timeout: 8000 });

/** 투표와 가장 가까운 위쪽 광고의 거리, 아래쪽 광고의 수 */
const distance = page => page.evaluate(([AD, VOTE]) => {
  const vote = document.querySelector(VOTE).firstElementChild.getBoundingClientRect();
  const ads = [...document.querySelectorAll(AD)].filter(el => !el.closest('dialog')).map(el => el.getBoundingClientRect()).filter(r => r.width && r.height);
  return { ads: ads.length, above: Math.min(...ads.map(r => vote.top - r.bottom)), below: ads.filter(r => r.bottom > vote.top).length };
}, [AD, VOTE]);

const shape = page => page.evaluate(VOTE => {
  const card = document.querySelector(VOTE).firstElementChild, top = card.getBoundingClientRect().top;
  return [card.getBoundingClientRect().height, ...[...card.querySelectorAll('.ms-ballot-row')].flatMap(el => { const r = el.getBoundingClientRect(); return [r.top - top, r.height]; })].map(v => Math.round(v * 2) / 2);
}, VOTE);

/** 누른 뒤 결과가 설 때까지 매 프레임 세어, 한꺼번에 움직인 가장 많은 수를 돌려준다 */
const busiest = page => page.evaluate(async VOTE => {
  let most = 0;
  const end = performance.now() + 2200;
  while (performance.now() < end) {
    await new Promise(requestAnimationFrame);
    most = Math.max(most, [...document.querySelector(VOTE).getAnimations({ subtree: true }), ...[...document.querySelectorAll('.ms-burst')].flatMap(el => el.getAnimations({ subtree: true }))].filter(a => a.playState === 'running' && !/^(?:background-color|color|border|box-shadow)/.test(a.transitionProperty || '')).length);
  }
  return most;
}, VOTE);

/** 줄의 글자마다 카드 바탕과 막대의 양 끝 색 위에서 가장 낮은 대비 */
const faintest = page => page.evaluate(VOTE => {
  const pen = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  const rgba = color => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = color; pen.fillRect(0, 0, 1, 1); const [r, g, b, a] = pen.getImageData(0, 0, 1, 1).data; return [r, g, b, a / 255]; };
  const over = ([r, g, b, a], [x, y, z]) => [r * a + x * (1 - a), g * a + y * (1 - a), b * a + z * (1 - a)];
  const light = color => { const [r, g, b] = color.map(v => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const card = rgba(getComputedStyle(document.querySelector(VOTE).firstElementChild).backgroundColor);
  let least = [99, ''];
  for (const row of document.querySelectorAll(`${VOTE} .ms-ballot-row`)) {
    const grounds = [card, ...(getComputedStyle(row.querySelector(':scope > i')).backgroundImage.match(/rgba?\([^)]*\)/g) || []).map(stop => over(rgba(stop), card))];
    for (const el of row.querySelectorAll('span,small,b')) {
      if (![...el.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim()) || el.matches('.sr-only,.ms-ballot-mark')) continue;
      const ink = rgba(getComputedStyle(el).color);
      for (const ground of grounds) { const now = ratio(over(ink, ground), ground); if (now < least[0]) least = [Math.round(now * 100) / 100, el.textContent.trim()]; }
    }
  }
  return least;
}, VOTE);

async function press(page, n, mobile) {
  const button = row(page, n);
  await button.scrollIntoViewIfNeeded();
  await (mobile ? button.tap() : button.click());
}

/** 거리를 재 본 광고 자리의 수 */
let measured = 0;

async function check(browser, route, width) {
  const kind = route.startsWith('/salary-db/') ? 'pay' : 'opi', start = START[kind], total = start.reduce((a, b) => a + b), mobile = width < 768;
  const [first, second] = kind === 'pay' ? [1, 3] : [5, 2], name = `${kind}-${route.split('/').pop()}-${width}`;

  // 1) 스크립트가 돌기 전
  const plain = await open(browser, route, width, { javaScriptEnabled: false });
  const before = await distance(plain.page);
  assert.equal(before.below, 0, '투표 아래에 광고가 있다');
  if (before.ads) assert.ok(before.above >= 120, `스크립트 전 광고까지 ${before.above}px`);
  await close(plain);

  const { ctx, page, errors, network } = await open(browser, route, width);
  const after = await distance(page);
  assert.equal(after.below, 0, '투표 아래에 광고가 있다');
  if (after.ads) assert.ok(after.above >= 120, `광고까지 ${after.above}px`);

  // 2) 훑는 동안 묻지 않는다
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += innerHeight / 2) { scrollTo({ top: y, behavior: 'instant' }); await new Promise(r => setTimeout(r, 30)); } });
  await page.locator(VOTE).scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  assert.deepEqual(await calls(page), [], '누르기 전에 서버에 물었다');
  assert.equal(await said(page), '');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, '옆으로 넘친다');
  for (const size of await page.locator(`${VOTE} button`).evaluateAll(list => list.map(el => { const r = el.getBoundingClientRect(); return [el.textContent.trim(), r.width, r.height]; }))) assert.ok(size[1] >= 44 && size[2] >= 44, `누르는 자리가 작다: ${size}`);
  await page.locator(VOTE).screenshot({ path: `${pictures}/${name}-before.png` });

  // 3) 첫 표
  const still = await shape(page);
  await press(page, first, mobile);
  const most = await busiest(page);
  await settle(page);
  assert.ok(most <= 12, `한꺼번에 ${most}개가 움직였다`);
  assert.deepEqual(await shape(page), still, '누른 뒤 줄이나 상자의 높이가 달라졌다');
  const [cast] = await calls(page);
  assert.deepEqual([cast.method, Object.keys(cast.body).sort(), cast.body.answer], ['POST', ['answer', 'poll', 'voter'], first]);
  assert.match(cast.body.voter, /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/);
  const pressed = () => page.locator(`${VOTE} button.ms-ballot-row`).evaluateAll(list => list.flatMap((el, i) => (el.getAttribute('aria-pressed') === 'true' ? [i + 1] : [])));
  const verify = async (counts, mine) => {
    // 새 결과가 낭독 구역에 적힐 때까지 기다린 다음, 움직임이 멎은 화면을 본다
    const expected = `${(total + 1).toLocaleString('ko-KR')}명이 참여했습니다. 나와 같은 답은 ${counts[mine - 1].toLocaleString('ko-KR')}명입니다.`;
    await page.waitForFunction(([vote, text]) => document.querySelector(`${vote} [role="status"]`).textContent.includes(text), [VOTE, expected], { timeout: 8000 }).catch(() => { /* 아래에서 무엇이 적혔는지 말한다 */ });
    const words = await said(page);
    assert.ok(words.includes(expected), `낭독 구역: ${words}`);
    await settle(page);
    assert.deepEqual(await pressed(), [mine]);
    const seen = await page.locator(`${VOTE} button.ms-ballot-row`).evaluateAll(list => list.map(el => {
      const bar = el.querySelector(':scope > i').getBoundingClientRect(), box = el.getBoundingClientRect();
      return [el.querySelector('.ms-ballot-count b').textContent, (bar.right - box.left) / box.width];
    }));
    for (const [i, [text, share]] of seen.entries()) {
      assert.equal(text, `${counts[i].toLocaleString('ko-KR')}명`);
      assert.ok(Math.abs(share - counts[i] / (total + 1)) < 0.02, `막대 ${i + 1}: ${share} / ${counts[i] / (total + 1)}`);
    }
  };
  const counts = start.map((n, i) => n + (i + 1 === first ? 1 : 0));
  await verify(counts, first);
  const contrast = await faintest(page);
  assert.ok(contrast[0] >= 4.5, `글의 대비 ${contrast}`);
  await page.locator(VOTE).screenshot({ path: `${pictures}/${name}-after.png` });

  // 4) 바꾸기, 같은 답 또 누르기, 다시 열기
  await press(page, second, mobile);
  await verify(start.map((n, i) => n + (i + 1 === second ? 1 : 0)), second);
  await press(page, second, mobile);
  await page.waitForTimeout(300);
  const all = await calls(page);
  assert.equal(all.length, 2, '같은 답을 또 눌렀는데 다시 보냈다');
  assert.equal(all[1].body.voter, cast.body.voter, '표를 바꿀 때 번호가 달라졌다');
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(1500);
  assert.deepEqual(await pressed(), [second], '다시 열었을 때 내 답이 보이지 않는다');
  assert.deepEqual(await calls(page), []);
  assert.equal(await page.locator(`${VOTE} .ms-ballot-peek`).textContent(), '투표 결과 보기');

  // 잘 안 될 때: 고른 표시를 되돌리고 까닭을 말한다. 지어낸 숫자는 없다
  for (const [mode, words] of [['offline', '주고받지 못하고'], ['UNAVAILABLE', '주고받지 못하고'], ['RATE_LIMITED', '20분쯤 뒤에']]) {
    await page.evaluate(value => { window.__VOTES__.mode = value; }, mode);
    await press(page, first, mobile);
    await page.locator(`${VOTE} [role="alert"]`).filter({ hasText: words }).waitFor();
    assert.deepEqual(await pressed(), [second], mode);
    assert.equal(await page.locator(`${VOTE} .ms-ballot-count b`).count(), 0, mode);
  }
  // 그사이 투표가 끝났다: 결과만 남고, 사라진 단추의 자리는 결과 문장으로 간다
  await page.evaluate(() => { window.__VOTES__.mode = 'CLOSED'; });
  await press(page, first, mobile);
  await page.locator(`${VOTE} .ms-ballot-sum`).waitFor();
  await page.waitForFunction(vote => document.activeElement === document.querySelector(`${vote} .ms-ballot-sum`), VOTE);
  assert.equal(await page.locator(`${VOTE} button.ms-ballot-row`).count(), 0);
  assert.match(await said(page), /^투표가 끝나 새 표는 받지 않습니다\. /);
  assert.deepEqual(errors, [], '화면 오류');
  assert.deepEqual(network, [], '흉내 낸 서버 밖으로 요청이 나갔다');
  await close({ ctx, page });
  measured += before.ads;
  return { ...(before.ads ? { before: Math.round(before.above), after: Math.round(after.above) } : {}), most, contrast: contrast[0] };
}

/** 가장 좁은 화면에서 답마다 수천 명이 적혀도 어느 답을 누르든 줄의 높이가 그대로다 */
async function steady(browser, route, answers) {
  const { ctx, page } = await open(browser, route, 320, { reducedMotion: 'reduce', start: { opi: [1031, 1290, 2310, 4402, 7786], pay: [2310, 1400, 1050] } });
  const rows = () => shape(page).then(([, ...each]) => each), still = await rows();
  for (let n = 1; n <= answers; n++) {
    await press(page, n, true);
    await page.waitForFunction(([vote, n]) => document.querySelectorAll(`${vote} .ms-ballot-row`)[n - 1].querySelector('small') && window.__VOTES__.calls.length === n && !document.querySelector(`${vote} .ms-ballot-wait`), [VOTE, n]);
    await settle(page);
    assert.deepEqual(await rows(), still, `${n}번 답을 누르니 줄의 높이나 자리가 달라졌다`);
  }
  await close({ ctx, page });
}

/** 키보드와 낭독, 동작 줄이기, 어두운 화면 */
async function keyboard(browser, route) {
  const { ctx, page, errors } = await open(browser, route, 390, { theme: 'dark', reducedMotion: 'reduce' });
  const peek = page.locator(`${VOTE} .ms-ballot-peek`);
  await peek.focus();
  await page.keyboard.press('Enter');
  await page.waitForFunction(vote => document.querySelector(`${vote} .ms-ballot-sum`) === document.activeElement, VOTE);
  // 자리가 옮겨 가며 들은 문장을 낭독 구역이 되풀이하지 않는다
  const sentence = await page.locator(`${VOTE} .ms-ballot-sum`).textContent();
  assert.match(sentence, /명이 참여했습니다\. 1위는 ‘/);
  assert.ok(!(await said(page)).includes(sentence.slice(0, 12)) && /명 \d+%/.test(await said(page)), await said(page));
  const running = await page.evaluate(vote => document.querySelector(vote).getAnimations({ subtree: true }).filter(a => a.playState === 'running' && Number(a.effect.getComputedTiming().duration) > 1).length, VOTE);
  assert.equal(running, 0, '동작 줄이기인데 움직였다');
  await page.keyboard.press('Shift+Tab');
  const last = await page.evaluate(() => document.activeElement.className);
  assert.equal(last, 'ms-ballot-row');
  await page.keyboard.press('Space');
  await page.waitForFunction(() => window.__VOTES__.calls.length === 2);
  await page.waitForFunction(vote => document.querySelector(`${vote} [role="status"]`).textContent.includes('나와 같은 답은'), VOTE);
  assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-pressed')), 'true', '표를 준 단추에 자리가 남아 있다');
  assert.equal(await page.locator('.ms-burst').count(), 0, '동작 줄이기인데 불꽃이 튀었다');
  const contrast = await faintest(page);
  assert.ok(contrast[0] >= 4.5, `글의 대비 ${contrast}`);
  await page.locator(VOTE).screenshot({ path: `${pictures}/${route.split('/').pop()}-390-dark.png` });
  assert.deepEqual(errors, []);
  await close({ ctx, page });
}

/** 바로 위 광고 묶음이 비었을 때와 거기에 늦게 무엇이 나타났을 때의 자리 */
async function keepsAway(browser) {
  const { ctx, page } = await open(browser, '/calc/samsung-bonus', 390);
  const room = () => page.evaluate(VOTE => {
    const vote = document.querySelector(VOTE), box = vote.previousElementSibling, page = box.previousElementSibling, top = vote.firstElementChild.getBoundingClientRect().top;
    return { empty: box.getBoundingClientRect().height === 0, page: page.tagName === 'MAIN' && Math.round(top - page.getBoundingClientRect().bottom), box: Math.round(top - box.getBoundingClientRect().bottom) };
  }, VOTE);
  const first = await room();
  // 이 쪽의 광고 묶음은 같은 광고가 위에 이미 있어 비어 있다(없는 빌드도 같다). 쪽의 본문 바로 아래에 온다
  assert.ok(first.empty && first.page > 0 && first.page <= 48, `본문과의 사이 ${JSON.stringify(first)}`);
  await page.evaluate(VOTE => {
    const late = document.createElement('div');
    late.className = 'qa-late';
    late.style.height = '250px';
    document.querySelector(VOTE).previousElementSibling.append(late);
  }, VOTE);
  await page.waitForFunction(VOTE => !document.querySelector(VOTE).hasAttribute('data-snug'), VOTE);
  const late = await room();
  assert.ok(late.box >= 120, `늦게 나타난 것에서 ${late.box}px 뿐이다`);
  await page.evaluate(() => document.querySelector('.qa-late').remove());
  await page.waitForTimeout(200);
  assert.deepEqual(await room(), first);
  await close({ ctx, page });
  return { first, late };
}

/** 계산기에서 고른 부문을 투표가 따라간다. 광고 위의 높이는 그대로다 */
async function follows(browser) {
  const { ctx, page } = await open(browser, '/calc/samsung-bonus', 390);
  const chip = () => page.locator(`${VOTE} [aria-label="내 사업부"] button[aria-pressed="true"]`).textContent();
  assert.equal(await chip(), 'DS부문');
  await page.getByRole('button', { name: 'DX부문', exact: true }).tap();
  await page.getByRole('button', { name: /^VD·DA 등/ }).first().tap();
  assert.equal(await chip(), 'VD·DA 등');
  assert.match(await page.locator(VOTE).textContent(), /VD·생활가전·네트워크·의료기기의 2025년 실적분은 12%였습니다\./);
  await page.locator(`${VOTE} [aria-label="내 사업부"] button`).nth(1).tap();
  assert.equal(await chip(), 'MX');
  assert.equal(await page.locator('#div-select-label').locator('xpath=../..').getByRole('button', { name: /^VD·DA 등/ }).getAttribute('aria-pressed'), 'true', '투표가 계산기를 움직였다');
  assert.deepEqual(await calls(page), [], '사업부를 바꾸기만 했는데 서버에 물었다');
  // 한 사업부의 결과를 본 뒤에는 다른 사업부의 결과도 누르는 대로 보인다
  await press(page, 1, true);
  await settle(page);
  await page.locator(`${VOTE} [aria-label="내 사업부"] button`).nth(0).tap();
  await page.waitForFunction(() => window.__VOTES__.calls.length === 2);
  assert.deepEqual((await calls(page)).map(({ method, poll }) => `${method} ${poll}`), ['POST opi26.mx', 'GET opi26.ds']);
  await settle(page);
  assert.equal(await page.locator(`${VOTE} button.ms-ballot-row[aria-pressed="true"]`).count(), 0, '표를 준 적 없는 사업부에 내 답이 있다');
  assert.ok((await said(page)).includes('50% (상한) 786명'));
  await close({ ctx, page });
}

/** 흉내 없이 — QA 서버의 진짜 주소에는 데이터베이스가 없다. 그렇다고 말하고 나머지는 그대로다 */
async function bare(browser) {
  const { ctx, page, errors } = await open(browser, '/salary-db/hanwha-ocean', 390, { fake: false });
  const answered = page.waitForResponse(response => new URL(response.url()).pathname === '/api/participation/votes');
  await page.locator(`${VOTE} .ms-ballot-peek`).tap();
  assert.equal((await answered).status(), 503);
  await page.locator(`${VOTE} [role="alert"]`).filter({ hasText: '주고받지 못하고' }).waitFor();
  assert.equal(await page.locator(`${VOTE} .ms-ballot-count b`).count(), 0, '지어낸 숫자가 있다');
  assert.deepEqual(errors, []);
  await close({ ctx, page });
}

const browser = await launchQaBrowser(chromium, base, { ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : process.platform === 'win32' ? { channel: 'chrome' } : {}) });
let failed = 0;
const run = async (label, work) => {
  try { const more = await work(); console.log(`통과 ${label}${more ? ' ' + JSON.stringify(more) : ''}`); }
  catch (error) { failed++; console.error(`실패 ${label}: ${String(error.message).slice(0, 900)}`); }
};
try {
  for (const width of widths) for (const route of ['/calc/samsung-bonus', ...companies.map(id => `/salary-db/${id}`)]) await run(`${width}px ${route}`, () => check(browser, route, width));
  for (const [route, answers] of [['/calc/samsung-bonus', 5], ['/salary-db/hanwha-ocean', 3]]) await run(`모든 답의 줄 높이 320px ${route}`, () => steady(browser, route, answers));
  for (const route of ['/calc/samsung-bonus', '/salary-db/hanwha-ocean']) await run(`키보드·낭독·동작 줄이기·어두운 화면 ${route}`, () => keyboard(browser, route));
  await run('광고 묶음과의 사이', () => keepsAway(browser));
  await run('계산기에서 고른 부문', () => follows(browser));
  await run('데이터베이스가 없는 서버', () => bare(browser));
} finally { await browser.close(); }
if (!measured) console.log('이 빌드에는 광고 자리가 없어 광고와의 거리는 재지 않았다');
console.log(failed ? `실패 ${failed}` : '모두 통과');
process.exitCode = failed ? 1 : 0;
