// One-tap votes in a real browser (QA_VOTES_MODE=1 of scripts/qa-calculator-experience.mjs, which owns the guarded browser).
// The server is a fixture inside the page: the guard lets no POST through, and the QA build has no database anyway.
import assert from 'node:assert/strict';
import path from 'node:path';

const PAGES = [
  { route: '/calc/samsung-bonus', heading: '2026년 실적분 OPI, 몇 %로 예상하세요?', answers: ['0%', '1~19%', '20~39%', '40~49%', '50% (상한)'] },
  { route: '/salary-db/samsung-electronics', heading: '이 연봉, 실제와 비슷한가요?', answers: ['비슷해요', '실제보다 높아요', '실제보다 낮아요'] },
  { route: '/salary-db/naver', heading: '이 연봉, 실제와 비슷한가요?', answers: ['비슷해요', '실제보다 높아요', '실제보다 낮아요'] },
];

/** Answers as the server would, or as `next` says: 503, 429, offline, closed. */
function installVoteFixture() {
  const original = window.fetch.bind(window);
  const fixture = window.__QA_VOTES__ = { calls: [], next: [], polls: {} };
  window.fetch = async (input, options = {}) => {
    const url = new URL(input instanceof Request ? input.url : String(input), location.href);
    if (url.origin !== location.origin || url.pathname !== '/api/participation/votes') return original(input, options);
    const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...headers } });
    const body = options.body ? JSON.parse(options.body) : null;
    const poll = body?.poll ?? url.searchParams.get('poll');
    fixture.calls.push({ method: options.method ?? 'GET', poll, body });
    const mode = fixture.next.shift();
    if (mode === 'offline') throw new TypeError('Synthetic network failure');
    if (mode === 'down') return json({ ok: false, error: 'UNAVAILABLE' }, 503);
    if (mode === 'busy') return json({ ok: false, error: 'RATE_LIMITED' }, 429, { 'Retry-After': '1200' });
    if (mode === 'closed') return json({ ok: false, error: 'CLOSED' }, 409);
    const size = poll.startsWith('pay.') ? 3 : 5;
    const counts = fixture.polls[poll] ??= Array.from({ length: size }, (_, i) => [12, 31, 7, 22, 3][i]);
    if (body) {
      if (fixture.mine?.poll === poll) counts[fixture.mine.answer - 1] -= 1;
      counts[body.answer - 1] += 1;
      fixture.mine = body;
    }
    return json({ ok: true, open: !fixture.over, counts: [...counts] });
  };
}

export async function auditVotes(browser, base, { auditPage, report, output }) {
  for (const [width, theme, motion] of [[320, 'light', 'reduce'], [390, 'dark', 'no-preference'], [1280, 'light', 'reduce']]) for (const { route, heading, answers } of PAGES) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme, reducedMotion: motion, serviceWorkers: 'block' });
    await context.addInitScript(value => localStorage.setItem('theme', value), theme);
    await context.addInitScript(installVoteFixture);
    const transport = [], errors = [];
    context.on('request', request => { if (new URL(request.url()).pathname.startsWith('/api/')) transport.push(`${request.method()} ${request.url()}`); });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error' && /hydrat|Minified React error/i.test(message.text())) errors.push(message.text()); });
    const where = `${route} ${width}px ${theme}`;
    try {
      const response = await page.goto(base + route, { waitUntil: 'networkidle', timeout: 120000 });
      assert.equal(response.status(), 200, where);
      const calls = () => page.evaluate(() => window.__QA_VOTES__.calls);
      const say = next => page.evaluate(modes => { window.__QA_VOTES__.next = modes; }, next);
      const box = page.locator('[data-vote]');
      assert.equal(await box.count(), 1, where);
      const group = box.getByRole('group', { name: heading, exact: true });
      const status = box.getByRole('status');
      const answer = name => group.getByRole('button', { name: new RegExp(`^${name.replace(/[()]/g, '\\$&')}( |$)`) });

      // Opening and reading the whole page asks nothing.
      await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 800) { scrollTo(0, y); await new Promise(done => setTimeout(done, 30)); } });
      await box.scrollIntoViewIfNeeded();
      assert.deepEqual(await calls(), [], `${where}: a page that is only opened sends nothing`);
      assert.deepEqual(transport, [], where);

      // Below the last ad, at least 120px away, and nothing to buy after it.
      const place = await page.evaluate(() => {
        const top = el => el.getBoundingClientRect().top + scrollY;
        const vote = document.querySelector('[data-vote] .ms-vote-card');
        const ads = [...document.querySelectorAll('.ad-container,[data-msy-ad],.coupang-banner-wrapper,[data-affiliate-offer],ins.adsbygoogle')].filter(el => el.getBoundingClientRect().height > 0);
        // The ad block of the calculator layout is empty in this build (a slot is drawn once a page, and the affiliate banner needs its partner).
        // A synthetic box stands in for the banner, because an empty block lets the margins fall together.
        const far = vote.parentElement.matches('.ms-vote-far'), block = vote.parentElement.previousElementSibling;
        let gap = null;
        if (far) { block.style.minHeight = '90px'; gap = top(vote) - top(block) - block.getBoundingClientRect().height; block.style.minHeight = ''; }
        return { top: top(vote), far, gap, ads: ads.length, last: Math.max(...ads.map(el => top(el) + el.getBoundingClientRect().height)), after: ads.filter(el => vote.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING).length };
      });
      assert(place.ads >= 3, `${where}: ad places were found`);
      assert.equal(place.after, 0, `${where}: no ad follows the vote`);
      assert(place.top - place.last >= 120, `${where}: ${Math.round(place.top - place.last)}px below the last ad`);
      assert.equal(place.far, route === '/calc/samsung-bonus', where);
      if (place.far) assert(place.gap >= 120, `${where}: ${Math.round(place.gap)}px below the ad block`);

      // Names and sizes before the tap.
      const size = () => group.evaluate(el => [...el.children].map(row => Math.round(row.getBoundingClientRect().height)));
      const before = await size();
      assert(before.every(height => height >= 44), `${where}: ${before}`);
      for (const name of answers) assert.equal(await answer(name).getAttribute('aria-pressed'), 'false', `${where}: ${name}`);

      // Trouble first: the words say what is wrong, nothing is marked, and the same button works again.
      await say(['down', 'busy', 'offline']);
      for (const words of ['투표를 주고받지 못하고', '20분쯤 뒤에', '투표를 주고받지 못하고']) {
        await answer(answers[1]).click();
        await status.filter({ hasText: words }).waitFor();
        assert.equal(await group.locator('[aria-pressed="true"]').count(), 0, `${where}: ${words}`);
        assert.equal(await group.getByText(/\d명/).count(), 0, `${where}: no figure is made up`);
      }

      // By keyboard: the answer is marked, every answer gets its figures, no row changes its height, and it is said once.
      await answer(answers[1]).focus();
      await page.keyboard.press('Enter');
      await status.filter({ hasText: '참여했습니다' }).waitFor();
      const mine = answer(answers[1]);
      assert.equal(await mine.getAttribute('aria-pressed'), 'true', where);
      assert.match((await mine.textContent()).replace(/\s+/g, ' '), /32명 \d+%$/, where);
      assert.equal(await mine.evaluate(el => el === document.activeElement), true, `${where}: the keyboard stays on the answer`);
      assert.deepEqual(await size(), before, `${where}: rows keep their height`);
      const voters = (await calls()).map(call => call.body.voter);
      assert.equal(new Set(voters).size, 1, `${where}: the same browser number in every attempt`);
      assert.deepEqual(Object.keys((await calls())[0].body).sort(), ['answer', 'poll', 'voter'], where);
      await page.waitForTimeout(1100);
      const bars = await group.evaluate(el => [...el.querySelectorAll('.ms-vote-bar')].map(bar => bar.getBoundingClientRect().width / bar.parentElement.getBoundingClientRect().width));
      assert(bars[1] > bars[0] && bars[1] > bars[2] && bars[2] > 0, `${where}: ${bars}`);
      assert.equal(await page.evaluate(() => document.querySelector('[data-vote]').getAnimations({ subtree: true }).length), 0, `${where}: everything has come to rest`);
      const colours = await page.evaluate(auditPage, { strict: true, selector: '[data-vote] *' });
      assert.deepEqual(colours.lowContrast.map(({ text, ratio }) => [text, ratio]), [], where);
      assert(colours.coverage.measured > 5 && colours.coverage.unassessed === 0, `${where}: ${JSON.stringify(colours.unassessed.map(({ text, reason }) => [text, reason]))}`);
      assert.equal(colours.overflow, false, `${where}: horizontal overflow`);
      await page.locator('[data-vote]').screenshot({ path: path.join(output, `${route.replaceAll('/', '_')}-${width}-${theme}.png`) });

      // A change moves the vote.
      await answer(answers[0]).click();
      await page.waitForFunction(() => window.__QA_VOTES__.calls.length === 5);
      await group.locator('[aria-pressed="true"]').filter({ hasText: answers[0] }).waitFor();
      assert.equal(await group.locator('[aria-pressed="true"]').count(), 1, where);

      // Another division: its answers come at once, and this browser has not voted there.
      if (route === '/calc/samsung-bonus') {
        await box.getByRole('group', { name: '내 사업부', exact: true }).getByRole('button', { name: 'MX', exact: true }).click();
        await status.filter({ hasText: '75명이 참여했습니다' }).waitFor();
        assert.equal(await group.locator('[aria-pressed="true"]').count(), 0, where);
        assert.deepEqual((await calls()).at(-1), { method: 'GET', poll: 'opi26.mx', body: null });
        // The calculator at the top of the page moves the question too.
        await page.getByRole('group', { name: '내 부문', exact: true }).getByRole('button', { name: 'DS부문', exact: true }).evaluate(el => el.click());
        await page.getByRole('group', { name: '내 부문', exact: true }).getByRole('button', { name: 'DX부문', exact: true }).evaluate(el => el.click());
        await page.getByRole('group', { name: '내 사업부 선택', exact: true }).getByRole('button', { name: /^경영지원/ }).evaluate(el => el.click());
        await page.locator('[data-vote="opi26.biz-support"]').waitFor();
      }

      // Next visit: the choice is remembered, and again nothing is asked. Then only the result, and the vote closes meanwhile.
      await page.reload({ waitUntil: 'networkidle', timeout: 120000 });
      await group.locator('[aria-pressed="true"]').filter({ hasText: answers[0] }).waitFor();
      assert.deepEqual(await calls(), [], `${where}: a second visit sends nothing`);
      await box.getByRole('button', { name: '지금 결과 보기', exact: true }).focus();
      await page.keyboard.press('Enter');
      await status.filter({ hasText: '참여했습니다' }).waitFor();
      assert.equal(await group.evaluate(el => el === document.activeElement), true, `${where}: the keyboard moves to the answers when the button goes`);
      await page.evaluate(() => { window.__QA_VOTES__.over = true; });
      await say(['closed']);
      await answer(answers[2]).click();
      await status.filter({ hasText: '투표가 끝났습니다.' }).waitFor();
      assert.equal(await group.getByRole('button').count(), 0, `${where}: a closed vote takes no more taps`);
      if (answers.length === 5) {
        // The badge of the announced rate, as OpiVote draws it once OPI_VOTE_RESULT is filled: no row gets taller.
        await group.evaluate(el => { const badge = document.createElement('b'); badge.textContent = ' 확정'; el.children[3].querySelector('.ms-vote-label').append(badge); });
        assert.deepEqual(await size(), before, `${where}: the badge fits on the line`);
        await page.locator('[data-vote]').screenshot({ path: path.join(output, `closed-${width}-${theme}.png`) });
      }
      assert.deepEqual(transport, [], `${where}: the fixture answered everything`);
      assert.deepEqual(errors, [], where);
      report.push({ route, width, theme, motion, place, rows: before, measured: colours.coverage.measured });
      console.log(`${where}: ${Math.round(place.top - place.last)}px below the last ad${place.far ? ` and ${Math.round(place.gap)}px below the ad block` : ''}, rows ${before.join('/')}`);
    } catch (error) {
      await page.screenshot({ path: path.join(output, `failed${route.replaceAll('/', '_')}-${width}-${theme}.png`) }).catch(() => {});
      throw error;
    } finally { await context.close(); }
  }

  // Without the fixture: the real route of the build has no database. The page says so and goes on.
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  try {
    const page = await context.newPage();
    await page.goto(`${base}/salary-db/naver`, { waitUntil: 'networkidle', timeout: 120000 });
    const box = page.locator('[data-vote]');
    const answered = page.waitForResponse(response => new URL(response.url()).pathname === '/api/participation/votes');
    await box.getByRole('button', { name: '결과만 보기', exact: true }).click();
    assert.equal((await answered).status(), 503);
    await box.getByRole('status').filter({ hasText: '투표를 주고받지 못하고' }).waitFor();
    report.push({ route: '/salary-db/naver', case: 'real route without a database' });
  } finally { await context.close(); }
}
