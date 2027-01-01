// Local-only UI regression audit. No analytics, ad requests or ad clicks are allowed.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import qaSafety from './lib/qa-safety.cjs';
import { assessGradientContrast } from './lib/qa-contrast-gradient.mjs';
import { auditVotes } from './lib/qa-votes.mjs';
const { assertLocalQaTarget, assertQaEnvironment, isAllowedQaRequest, launchQaBrowser } = qaSafety;
const { chromium } = createRequire(import.meta.url)('playwright-core');
const base = assertLocalQaTarget(process.env.BASE_URL || 'http://127.0.0.1:3100');
assertQaEnvironment();
const contrastOnly = process.env.QA_CONTRAST_ONLY === '1';
if (contrastOnly) assert(process.env.QA_ROUTES, 'Contrast-only QA requires explicit QA_ROUTES');
const receiptMode = process.env.QA_RECEIPT_MODE || '';
const sharePrivacyMode = process.env.QA_SHARE_PRIVACY_MODE === '1';
const civilRulesMode = process.env.QA_CIVIL_RULES_MODE === '1';
const accuracyLayoutMode = process.env.QA_ACCURACY_LAYOUT_MODE === '1';
// One-tap votes (2027-01-01): keyboard, names, errors, distance from the last ad, and no request before a tap.
const votesMode = process.env.QA_VOTES_MODE === '1';
if (!['', 'public', 'legacy'].includes(receiptMode)) throw new Error('QA_RECEIPT_MODE must be public or legacy.');
if (receiptMode && contrastOnly) throw new Error('Receipt and contrast audits must run separately.');
if (sharePrivacyMode && (receiptMode || contrastOnly)) throw new Error('Share privacy must run separately from receipt and contrast audits.');
const runLabel = process.env.QA_RUN_LABEL || '';
if (runLabel && !/^[a-z0-9][a-z0-9-]{0,63}$/.test(runLabel)) throw new Error('QA_RUN_LABEL must be a short lowercase name without paths.');
const output = path.resolve('.artifacts/experience-qa', runLabel || (votesMode ? 'votes' : accuracyLayoutMode ? 'accuracy-layout' : civilRulesMode ? 'civil-rules' : receiptMode ? `receipt-${receiptMode}` : contrastOnly ? 'contrast' : '.'));
const routes = process.env.QA_ROUTES?.split(',') || ['/calc', '/calc/refinance-break-even', '/calc/advertising-profit-roas', '/', '/en', '/home-loan', '/year-end-tax', '/calc/samsung-bonus', '/calc/jeonse-loan', '/calc/year-end-bonus-tax', '/savings-interest-2026', '/tools/finance/compound', '/money-check'];
const report = [];
const interactionReport = [];
const errors = [];
const expected = Number(process.env.QA_CALC_COUNT || 202);
const participationMode = process.env.QA_PARTICIPATION_MODE || '';
if (!['', 'off', 'fixtures'].includes(participationMode)) throw new Error('QA_PARTICIPATION_MODE must be off or fixtures.');
if (civilRulesMode && (sharePrivacyMode || receiptMode || contrastOnly || participationMode || process.env.QA_ROUTES)) {
  throw new Error('Civil rules QA must run alone, without other modes or QA_ROUTES.');
}
if (accuracyLayoutMode && (civilRulesMode || sharePrivacyMode || receiptMode || contrastOnly || participationMode || process.env.QA_ROUTES)) {
  throw new Error('Accuracy layout QA must run alone, without other modes or QA_ROUTES.');
}
if (votesMode && (accuracyLayoutMode || civilRulesMode || sharePrivacyMode || receiptMode || contrastOnly || participationMode || process.env.QA_ROUTES)) {
  throw new Error('Votes QA must run alone, without other modes or QA_ROUTES.');
}
const participationTargets = {
  '/calc/samsung-bonus': 'samsung_bonus',
  '/civil-servant-pay-2027': 'civil_pay_2027',
  '/salary-db/samsung-electronics': 'samsung_company',
};

// Initial-state geometry only, using the same structural selectors on base and
// candidate builds. No ad fixture, product flag, form edit or link navigation.
// Compare these content coordinates across builds; disabled ads are not measured.
async function auditAccuracyLayout(browser) {
  const layoutRoutes = ['/year-end-tax', '/social-insurance-rates-2026', '/social-insurance-rates-2027', '/calc/auto-insurance-quick'];
  for (const theme of ['light', 'dark']) for (const width of [320, 390, 1280]) for (const route of layoutRoutes) {
    const viewport = { width, height: 900 };
    const context = await browser.newContext({ viewport, colorScheme: theme, reducedMotion: 'reduce', serviceWorkers: 'block' });
    await context.addInitScript(theme => localStorage.setItem('theme', theme), theme);
    const network = { requestCount: 0, responseCount: 0, externalRequests: [], forbiddenRequests: [], externalResponses: [], nonReadRequests: [], failedRequests: [], errorResponses: [] };
    const item = { route, theme, viewport, passed: false, network, pageErrors: [], consoleErrors: [], screenshots: [],
      geometryScope: 'Initial local content with normal default accordion state; ads disabled, no ad geometry or cross-build equivalence asserted' };
    report.push(item); // Preserve diagnostics even when navigation or an assertion fails.
    context.on('request', request => {
      network.requestCount++;
      const url = new URL(request.url());
      const entry = { method: request.method(), origin: url.origin, path: url.pathname };
      if (url.origin !== base) network.externalRequests.push(entry);
      if (!isAllowedQaRequest(url.href, base, request.method())) network.forbiddenRequests.push(entry);
      if (!['GET', 'HEAD'].includes(request.method())) network.nonReadRequests.push(entry);
    });
    context.on('response', response => {
      network.responseCount++;
      const url = new URL(response.url());
      const entry = { origin: url.origin, path: url.pathname, status: response.status() };
      if (url.origin !== base) network.externalResponses.push(entry);
      if (response.status() >= 400) network.errorResponses.push(entry);
    });
    context.on('requestfailed', request => {
      const url = new URL(request.url());
      network.failedRequests.push({ method: request.method(), origin: url.origin, path: url.pathname, error: request.failure()?.errorText });
    });
    const page = await context.newPage();
    page.on('pageerror', error => item.pageErrors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') item.consoleErrors.push(message.text()); });
    try {
      const response = await page.goto(base + route, { waitUntil: 'networkidle', timeout: 120000 });
      item.document = { status: response?.status(), qaHeader: response?.headers()['x-moneysalary-qa'] ?? null };
      assert.equal(item.document.status, 200, route);
      assert.equal(item.document.qaHeader, 'ads-disabled');
      await page.locator('h1').first().waitFor();
      await page.evaluate(() => document.fonts.ready);
      // The existing result CountUp has a finite 500ms initial animation; leave
      // its value untouched and allow it to settle before collecting evidence.
      await page.waitForTimeout(650);
      assert.equal(await page.evaluate(() => document.documentElement.classList.contains('dark')), theme === 'dark');
      assert.equal(await page.locator('#msy-ga-loader,#msy-adsense-loader,ins.adsbygoogle').count(), 0);
      item.geometry = await page.evaluate(() => {
        const rect = element => {
          if (!element) return null;
          const r = element.getBoundingClientRect();
          return { x: r.x + scrollX, top: r.top + scrollY, width: r.width, height: r.height, bottom: r.bottom + scrollY };
        };
        const text = element => element?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
        const heading = element => text(element.querySelector('h1,h2,h3'));
        const main = document.querySelector('h1')?.closest('main');
        if (!main) throw new Error('Missing content main');
        const yearEndResult = main.querySelector('[data-calculation-result="year-end-tax"]');
        const result = yearEndResult ?? main.querySelector('section[aria-label="현재 조건의 계산 결과"]');
        const resultCard = yearEndResult?.parentElement ?? result;
        const calculator = yearEndResult?.closest('.grid') ?? main.querySelector('section[aria-labelledby$="input-heading"]')?.parentElement;
        const next = [...main.querySelectorAll('h3')].find(element => text(element) === '다음 단계로')?.closest('section');
        return {
          documentHeight: document.documentElement.scrollHeight,
          viewport: { width: innerWidth, height: innerHeight, scrollX, scrollY },
          overflow: document.documentElement.scrollWidth > innerWidth,
          main: rect(main),
          sections: [...main.querySelectorAll('section')].map((element, index) => ({ index, heading: heading(element), label: element.getAttribute('aria-label'), ...rect(element) })),
          calculator: rect(calculator), result: rect(result), resultCard: rect(resultCard),
          nextActions: next ? { ...rect(next), cards: [...next.querySelectorAll(':scope > div.grid > a')].map(element => ({ href: element.getAttribute('href'), text: text(element), ...rect(element) })) } : null,
          accordions: [...main.querySelectorAll('h3 > button[aria-expanded]')].map(element => ({ label: text(element), expanded: element.getAttribute('aria-expanded'), ...rect(element.parentElement.parentElement) })),
          openDetails: main.querySelectorAll('details[open]').length,
        };
      });
      const filename = `accuracy-layout${route.replaceAll('/', '_')}-${theme}-${width}.png`;
      await page.screenshot({ path: path.join(output, filename), fullPage: true, animations: 'disabled' });
      item.screenshots.push(filename);
      assert.equal(item.geometry.overflow, false, `${route}: horizontal overflow`);
      assert(item.geometry.sections.length > 0, 'Content section coverage must not be empty');
      assert.equal(item.geometry.openDetails, 0, 'Details must retain their closed initial state');
      if (route === '/year-end-tax') {
        assert(item.geometry.calculator && item.geometry.resultCard, 'Year-end calculator/result geometry is required');
        assert.deepEqual(item.geometry.accordions.map(({ label, expanded }) => ({ label, expanded })), [
          { label: '1. 기본 정보', expanded: 'true' },
          { label: '2. 소득 공제 항목', expanded: 'false' },
          { label: '3. 세액 공제 항목', expanded: 'false' },
        ]);
      }
      if (route === '/calc/auto-insurance-quick') assert.equal(item.geometry.nextActions?.cards.length, 3, 'Existing next-action cards must be measured');
      await page.waitForLoadState('networkidle');
      assert.deepEqual(network.forbiddenRequests, [], 'No external, advertising or analytics request attempted');
      assert.deepEqual(network.externalResponses, [], 'No external response reached the browser');
      assert.deepEqual(network.nonReadRequests, [], 'No non-read request attempted');
      assert.deepEqual(network.failedRequests, [], 'All initial document/asset requests must finish');
      assert.deepEqual(network.errorResponses, [], 'No error response');
      assert.deepEqual(item.pageErrors, [], 'No page runtime error');
      assert.deepEqual(item.consoleErrors.filter(message => /hydration|hydrating|Minified React error #(?:418|423|425)/i.test(message)), [], 'No hydration error');
      item.passed = true;
    } catch (error) {
      item.failure = error instanceof Error ? error.message : String(error);
      errors.push(`${theme}/${width}/${route}: ${item.failure}`);
    } finally {
      await fs.writeFile(path.join(output, 'summary.json'), JSON.stringify({ mode: 'accuracy-layout', report, interactionReport, errors }, null, 2));
      console.log(`accuracy layout ${theme} ${width} ${route}: ${item.passed ? 'PASS' : item.failure}`);
      await context.close();
    }
  }
  assert.equal(report.length, 24, 'Exactly four routes across three widths and two themes');
  assert.deepEqual(errors, []);
}

// In-memory delivery fixtures only: no system clipboard, native share sheet,
// SDK transport, popup or recipient. The network guard exists before the page.
function installShareDeliveryFixtures() {
  const calls = [];
  window.__QA_SHARE_DELIVERIES__ = calls;
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async text => { calls.push({kind:'copy',text}); } } });
  Object.defineProperty(navigator, 'share', { configurable: true, value: async data => { calls.push({kind:'native',url:data.url ?? null,text:data.text ?? '',fileCount:data.files?.length ?? 0}); } });
  Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true });
  window.open = url => { calls.push({kind:'intent',url:String(url)}); return null; };
  window.Kakao = {isInitialized: () => true, Share:{sendDefault: payload => { calls.push({kind:'kakao',payload}); }}};
}

async function auditSharePrivacy(browser) {
  const token = Buffer.from(JSON.stringify({v:1,taxYear:2026,incomeType:'regular',annualSalary:72345678,nonTaxableAmount:200000,dependents:2,children:1})).toString('base64url');
  const fixtures = [
    {name:'salary',route:'/?salary=987654321#private-inputs',destination:'/'},
    {name:'simple',route:'/calc/refinance-break-even?v=private-inputs#private-inputs',destination:'/calc/refinance-break-even'},
    {name:'samsung',route:'/calc/samsung-bonus#d=memory&s=72345678&p=380&y=2026&o1=50&ac=0&ins=1',destination:'/calc/samsung-bonus'},
    {name:'legacy',route:`/share/${token}`,destination:'/'},
  ];
  function publicDestination(value, pathname, channel) {
    const url = new URL(value);
    assert.equal(url.origin, 'https://www.moneysalary.com');
    assert.equal(url.pathname, pathname);
    assert.equal(url.hash, '');
    assert.deepEqual([...url.searchParams], [['utm_source',channel],['utm_medium','share']]);
  }
  for (const theme of ['light','dark']) {
    const context = await browser.newContext({viewport:{width:390,height:844},colorScheme:theme,serviceWorkers:'block'});
    await context.addInitScript(theme => localStorage.setItem('theme',theme), theme);
    await context.addInitScript(installShareDeliveryFixtures);
    const externalResponses = [], nonReadRequests = [];
    context.on('response', response => { if (new URL(response.url()).origin !== base) externalResponses.push(response.url()); });
    context.on('request', request => { if (!['GET','HEAD'].includes(request.method())) nonReadRequests.push(request.method()); });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    try {
      for (const fixture of fixtures) {
        const response = await page.goto(base + fixture.route, {waitUntil:'networkidle',timeout:120000});
        assert.equal(response?.status(),200,fixture.name);
        assert.equal(response.headers()['x-moneysalary-qa'],'ads-disabled');
        if (fixture.name === 'salary') {
          await page.getByLabel('계약 연봉',{exact:true}).fill('72345678');
          await page.getByRole('button',{name:'결과 확인하기',exact:true}).click();
        }
        const panel = page.locator('[data-result-share-panel]').first();
        await panel.waitFor({state:'visible',timeout:30000});
        await panel.locator('[data-share-mode="page"]').getByRole('button',{name:'링크 복사',exact:true}).click();
        let calls = await page.evaluate(() => window.__QA_SHARE_DELIVERIES__);
        assert.equal(calls.length,1);
        publicDestination(calls[0].text,fixture.destination,'copy');
        await panel.getByRole('button',{name:/^(현재 결과 미리보기|결과·이미지 미리보기)$/}).click();
        await panel.getByRole('button',{name:'이 내용으로 공유',exact:true}).click({timeout:30000});
        const result = panel.locator('[data-share-mode="result"]');
        await result.getByRole('button',{name:'결과 문구·링크 복사',exact:true}).click();
        calls = await page.evaluate(() => window.__QA_SHARE_DELIVERIES__);
        assert.equal(calls.length,2);
        assert(calls[1].text.split('\n').length > 1,'Approved result text remains explicit');
        publicDestination(calls[1].text.split('\n').at(-1),fixture.destination,'copy');
        await result.getByRole('button',{name:'카카오톡',exact:true}).click();
        calls = await page.evaluate(() => window.__QA_SHARE_DELIVERIES__);
        const kakao = calls.at(-1);
        assert.equal(kakao.kind,'kakao');
        publicDestination(kakao.payload.content.link.webUrl,fixture.destination,'kakao');
        const image = new URL(kakao.payload.content.imageUrl);
        assert.equal(image.origin,'https://www.moneysalary.com');
        assert(!/72345678|987654321|private-inputs|type=salary|dependents|children/.test(image.href));
        await result.getByRole('button',{name:/^(공유하기|결과 이미지 공유)$/}).click();
        calls = await page.evaluate(() => window.__QA_SHARE_DELIVERIES__);
        const native = calls.at(-1);
        assert.equal(native.kind,'native');
        publicDestination(native.url ?? native.text.split('\n').at(-1),fixture.destination,'webshare');
        assert.equal(native.fileCount,fixture.name === 'simple' ? 1 : 0,'Prepared local image remains attached only when offered');
        assert.equal(await page.locator('[data-share-result-url]').count(),0,'No result URL for floating-share bypass');
        if (fixture.name === 'legacy') {
          assert.match(await page.locator('main').first().innerText(),/72,345,678/,'Old payload still renders');
          assert.equal(await page.locator('meta[property="og:image"]').getAttribute('content'),'https://www.moneysalary.com/og-default.png');
        }
        assert.equal(await page.locator('#msy-ga-loader,#msy-adsense-loader,ins.adsbygoogle').count(),0);
        report.push({theme,name:fixture.name,publicDestination:fixture.destination,deliveryModes:['page-copy','approved-result-copy','stub-kakao','stub-native'],passed:true});
      }
      assert.deepEqual(externalResponses,[],'No external response reached the isolated browser');
      assert.deepEqual(nonReadRequests,[],'No non-read request attempted');
    } finally { await context.close(); }
  }
  assert.deepEqual(errors,[]);
}

// In-memory responses only. The normal transport guard still rejects every POST.
// Exact loopback paths are intercepted before network; all other fetches retain
// the original guarded transport. Never add a remote origin or product switch.
function installParticipationFixtures({ strictReceipts = false } = {}) {
  const original = window.fetch.bind(window);
  const generatedAt = Math.floor(Date.now() / 1000) - 60;
  const summaries = {
    nine: { ok: true, visible: true, total: 9, helpful: 8, confusing: 1, windowDays: 28, generatedAt },
    mismatch: { ok: true, visible: true, total: 10, helpful: 8, confusing: 1, windowDays: 28, generatedAt },
    ten: { ok: true, visible: true, total: 10, helpful: 7, confusing: 3, windowDays: 28, generatedAt },
    expired: { ok: true, visible: true, total: 10, helpful: 7, confusing: 3, windowDays: 28, generatedAt: generatedAt - 26 * 3600 },
    future: { ok: true, visible: true, total: 10, helpful: 7, confusing: 3, windowDays: 28, generatedAt: generatedAt + 3600 },
  };
  const fixture = { calls: [], reactions: [], opinions: [], contacts: [], feedback: [], summaryMode: sessionStorage.getItem('qa:participation:summary') || 'nine' };
  window.__QA_PARTICIPATION__ = fixture;
  window.fetch = async (input, options = {}) => {
    const url = new URL(input instanceof Request ? input.url : String(input), location.href);
    const method = options.method || (input instanceof Request ? input.method : 'GET');
    const isSummary = url.pathname === '/api/participation/summary' && method === 'GET';
    const kind = url.pathname === '/api/participation/reactions' ? 'reactions' : url.pathname === '/api/participation/opinions' ? 'opinions'
      : strictReceipts && url.pathname === '/api/contact' ? 'contacts' : strictReceipts && url.pathname === '/api/feedback' ? 'feedback' : null;
    if (url.origin !== location.origin || (!isSummary && (!kind || method !== 'POST'))) return original(input, options);
    const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
    if (isSummary) {
      fixture.calls.push({ kind: 'summary' });
      return fixture.summaryMode === 'unavailable' ? json({ ok: false, error: 'UNAVAILABLE' }, 503) : json(summaries[fixture.summaryMode] || summaries.nine);
    }
    const body = JSON.parse(options.body);
    fixture.calls.push({ kind, body, serialized: options.body });
    const mode = fixture[kind].shift() || (strictReceipts ? 'unexpected' : 'success');
    if (mode === 'unexpected') throw new Error('Unscheduled synthetic receipt request');
    if (mode === 'network') throw new TypeError('Synthetic offline response');
    if (mode === 'rate') return json({ ok: false, error: 'RATE_LIMITED' }, 429);
    if (mode === 'reject') return json({ ok: false, error: 'CONTENT_NOT_ALLOWED' }, 400);
    if (mode === 'invalid') return json({ ok: true, receiptId: '11111111-1111-4111-8111-111111111111', duplicate: false });
    if (mode === 'contract_changed') return json({ ok: false, error: 'CONTRACT_CHANGED' }, 400);
    // Server expiry is private; the client receives the existing generic 409 contract.
    if (mode === 'expired') return json({ ok: false, error: 'RECEIPT_CONFLICT' }, 409);
    return json({ ok: true, receiptId: body.submissionId, duplicate: false }, 201);
  };
}

// Explicitly run against two ad-free builds: public flags enabled, or legacy flags
// disabled. The test never changes product flags or consent text in the browser.
async function auditReceiptCompatibility(browser) {
  const route = '/calc/samsung-bonus';
  const target = 'samsung_bonus';
  const draft = '보험 계산 기준을 더 자세히 알려주세요.\n공식 자료 설명이 필요합니다.';
  const contracts = { reactions: 'public-reaction-v1', opinions: 'private-opinion-v1', contacts: 'contact-v1', feedback: 'fixed-feedback-v1' };
  const kinds = receiptMode === 'public' ? ['reactions', 'opinions', 'contacts'] : ['feedback', 'contacts'];
  for (const theme of ['light', 'dark']) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: theme, serviceWorkers: 'block' });
    // launchQaBrowser installs the network guard before this context or any page.
    // Fixtures replace only exact same-origin response construction, not transport.
    await context.addInitScript(theme => localStorage.setItem('theme', theme), theme);
    await context.addInitScript(installParticipationFixtures, { strictReceipts: true });
    const transportRequests = [];
    context.on('request', request => {
      const url = new URL(request.url());
      if (!['GET', 'HEAD'].includes(request.method()) || url.pathname.startsWith('/api/participation/')
        || ['/api/contact', '/api/feedback'].includes(url.pathname)) transportRequests.push({ method: request.method(), path: url.pathname });
    });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {
      if (message.type() === 'error' && /hydration|hydrating|Minified React error #(?:418|423|425)/i.test(message.text())) errors.push(message.text());
    });
    try {
      for (const kind of kinds) for (const terminal of ['success', 'contract_changed', 'expired']) {
        const pathname = kind === 'contacts' ? '/contact' : route;
        const response = await page.goto(base + pathname, { waitUntil: 'networkidle', timeout: 120000 });
        assert.equal(response.status(), 200, pathname);
        await page.locator('h1').first().waitFor();
        let form, consent, field, selection;
        if (kind === 'contacts') {
          field = page.locator('#inquiry-body');
          form = field.locator('xpath=ancestor::form[1]');
          await form.locator('#inquiry-type').selectOption('explanation');
          await form.locator('#inquiry-page').fill(route);
          await field.fill(draft);
          consent = form.getByRole('checkbox', { name: /필수.*문의 접수를 위한/ });
        } else {
          const section = page.locator(`section[aria-labelledby="private-feedback-${target}"]`);
          await section.waitFor();
          const choice = section.locator(':scope > form');
          const publicConsent = choice.getByRole('checkbox', { name: /위 정보의 수집·이용과 반응 건수/ });
          const legacyConsent = choice.getByRole('checkbox', { name: /의견 접수를 위한 위 정보/ });
          assert.equal(await publicConsent.count(), receiptMode === 'public' ? 1 : 0, 'built public mode matches the explicit test mode');
          assert.equal(await legacyConsent.count(), receiptMode === 'legacy' ? 1 : 0, 'legacy is tested as built, without a runtime mode override');
          assert.equal(await section.getByText('짧은 의견 비공개로 보내기', { exact: true }).count(), receiptMode === 'public' ? 1 : 0);
          if (kind === 'opinions') {
            await section.getByText('짧은 의견 비공개로 보내기', { exact: true }).click();
            field = section.getByRole('textbox', { name: '개선 의견 · 최대 200자', exact: true });
            form = field.locator('xpath=ancestor::form[1]');
            await field.fill(draft);
            consent = form.getByRole('checkbox', { name: /위 정보의 비공개 수집·이용/ });
          } else {
            form = choice;
            await form.getByRole('button', { name: '헷갈려요', exact: true }).click();
            selection = form.getByRole('radio').first();
            await selection.check();
            consent = receiptMode === 'public' ? publicConsent : legacyConsent;
          }
        }
        await consent.check();
        const submit = form.locator('button[type="submit"]');
        const selectedReason = selection ? await selection.inputValue() : null;
        const getCalls = () => page.evaluate(kind => window.__QA_PARTICIPATION__.calls.filter(call => call.kind === kind), kind);
        const preserveDraft = async () => {
          if (field) assert.equal(await field.inputValue(), draft, `${kind}: draft remains in component memory`);
          if (selection) {
            assert(await selection.isChecked(), `${kind}: selected reason survives uncertain/terminal response`);
            assert.equal(await form.getByRole('button', { name: '헷갈려요', exact: true }).getAttribute('aria-pressed'), 'true');
          }
          if (kind === 'contacts') {
            assert.equal(await form.locator('#inquiry-type').inputValue(), 'explanation');
            assert.equal(await form.locator('#inquiry-page').inputValue(), route);
          }
        };
        await page.evaluate(({ kind, terminal }) => { window.__QA_PARTICIPATION__[kind] = ['network', 'invalid', terminal]; }, { kind, terminal });
        for (const expectedError of ['연결이 끊', kind === 'contacts' ? '접수 완료를 확인하지' : '저장 완료를 확인하지']) {
          assert(!(await submit.isDisabled()), `${kind}: same-attempt retry remains available`);
          await submit.click();
          await form.getByRole('alert').filter({ hasText: expectedError }).waitFor();
          await preserveDraft();
          assert(await consent.isChecked(), `${kind}: uncertain result does not invent a new consent`);
        }
        await submit.click();
        if (terminal === 'success') {
          if (kind === 'contacts') await page.getByRole('heading', { name: '비공개 접수가 완료되었습니다', exact: true }).waitFor();
          else if (kind === 'opinions') await page.getByText('의견이 비공개로 접수되었습니다. 공개 댓글이나 답변 알림은 제공하지 않습니다.', { exact: true }).waitFor();
          else await page.getByRole('heading', { name: kind === 'reactions' ? '선택한 반응이 접수되었습니다' : '의견이 비공개로 저장되었습니다', exact: true }).waitFor();
        } else {
          await form.getByRole('alert').filter({ hasText: terminal === 'contract_changed' ? '동의 내용이 변경' : '내용 또는 유효기간' }).waitFor();
          await preserveDraft();
          assert.equal(await consent.isChecked(), false, `${kind}/${terminal}: consent must be cleared`);
          assert(await submit.isDisabled(), `${kind}/${terminal}: old attempt must not be submitted again`);
          const count = (await getCalls()).length;
          // Dispatch bypasses native required/disabled UI checks, exercising the
          // React handler's restart guard without changing any product state.
          await form.evaluate(async element => {
            element.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          });
          assert.equal((await getCalls()).length, count, `${kind}/${terminal}: manual submit cannot resend or auto-upgrade`);
          assert(await submit.isDisabled());
          assert.equal(await consent.isChecked(), false);
        }
        const calls = await getCalls();
        assert.equal(calls.length, 3, `${kind}/${terminal}: no automatic retries`);
        assert.equal(new Set(calls.map(call => call.serialized)).size, 1, `${kind}/${terminal}: exact first request body and UUID retained`);
        const sent = calls[0].body;
        assert.match(sent.submissionId, /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i);
        assert.equal(sent.contractVersion, contracts[kind], 'only actual released v1 is sent');
        const fields = kind === 'contacts' ? ['submissionId', 'contractVersion', 'type', 'pagePath', 'body', 'inquiryConsent', 'replyEmail', 'replyConsent']
          : kind === 'opinions' ? ['submissionId', 'contractVersion', 'target', 'body', 'inquiryConsent']
            : ['submissionId', 'contractVersion', 'target', 'vote', 'reason', kind === 'reactions' ? 'publicAggregateConsent' : 'feedbackConsent'];
        assert.deepEqual(Object.keys(sent).sort(), fields.sort());
        if (field) assert.equal(sent.body, draft);
        if (kind === 'contacts') { assert.equal(sent.type, 'explanation'); assert.equal(sent.pagePath, route); assert.equal(sent.inquiryConsent, true); assert.equal(sent.replyEmail, ''); assert.equal(sent.replyConsent, false); }
        else {
          assert.equal(sent.target, target);
          if (kind === 'opinions') assert.equal(sent.inquiryConsent, true);
          else { assert.equal(sent.vote, 'confusing'); assert.equal(sent.reason, selectedReason); assert.equal(sent[kind === 'reactions' ? 'publicAggregateConsent' : 'feedbackConsent'], true); }
        }
        assert.deepEqual(transportRequests, [], 'every frame keeps the guard; synthetic POST/summary responses never reach network transport');
        report.push({ route: pathname, theme, kind, outcome: terminal, attempts: calls.length, contractVersion: sent.contractVersion,
          immutableRetry: true, terminalReconsentGate: terminal !== 'success', transport: 'same-origin in-memory fixture; real POST blocked' });
      }
    } finally { await context.close(); }
  }
  assert.equal(report.length, kinds.length * 3 * 2, 'all requested modes, outcomes and themes were exercised');
  assert.deepEqual(errors, []);
}

async function auditParticipation(page, route, theme, networkRequests) {
  const target = participationTargets[route];
  const section = page.locator(`section[aria-labelledby="private-feedback-${target}"]`);
  await section.waitFor();
  const reaction = section.locator(':scope > form');
  const send = reaction.getByRole('button', { name: '의견 보내기', exact: true });
  if (participationMode === 'off') {
    assert.equal(await section.getByText('짧은 의견 비공개로 보내기', { exact: true }).count(), 0);
    assert.equal(await section.getByText(/최근 28일의 공개 집계/).count(), 0);
    assert(await reaction.getByRole('checkbox', { name: /의견 접수를 위한 위 정보/ }).count());
    await reaction.getByRole('button', { name: '도움 됐어요', exact: true }).click();
    assert(await send.isDisabled());
    assert.equal(networkRequests.length, 0, 'default-off participation sends no API requests');
    report.push({ route, theme, participation: 'public reactions/opinions default off; consent required' });
    return;
  }
  const full = route === '/calc/samsung-bonus' && theme === 'light';
  const calls = kind => page.evaluate(kind => window.__QA_PARTICIPATION__.calls.filter(call => call.kind === kind), kind);
  await reaction.getByRole('button', { name: '헷갈려요', exact: true }).click();
  assert(await send.isDisabled());
  await reaction.getByRole('checkbox', { name: /위 정보의 수집·이용과 반응 건수/ }).check();
  assert(await send.isDisabled(), 'reason is required after consent');
  assert.equal((await calls('reactions')).length, 0);
  await reaction.getByRole('radio').first().check();
  if (full) await page.evaluate(() => { window.__QA_PARTICIPATION__.reactions = ['rate', 'network', 'invalid', 'success']; });
  await send.click();
  if (full) {
    for (const expectedError of ['짧은 시간', '연결이 끊기거나', '저장 완료를 확인하지']) {
      await reaction.getByRole('alert').filter({ hasText: expectedError }).waitFor();
      assert.equal(await section.getByRole('heading', { name: '선택한 반응이 접수되었습니다', exact: true }).count(), 0);
      await reaction.getByRole('button', { name: '같은 의견으로 다시 확인', exact: true }).click();
    }
  }
  await section.getByRole('heading', { name: '선택한 반응이 접수되었습니다', exact: true }).waitFor();
  const reactions = await calls('reactions');
  assert.equal(new Set(reactions.map(call => call.body.submissionId)).size, 1, 'uncertain reaction retries retain one UUID');
  assert.equal(reactions.length, full ? 4 : 1);
  assert.deepEqual(Object.keys(reactions[0].body).sort(), ['submissionId', 'target', 'vote', 'reason', 'contractVersion', 'publicAggregateConsent'].sort());
  assert.equal(reactions[0].body.target, target);
  assert.equal(reactions[0].body.publicAggregateConsent, true);

  await section.getByText('짧은 의견 비공개로 보내기', { exact: true }).click();
  const opinion = section.locator('textarea').locator('xpath=ancestor::form[1]');
  const body = opinion.getByRole('textbox', { name: '개선 의견 · 최대 200자', exact: true });
  const opinionSend = opinion.getByRole('button', { name: '비공개 의견 보내기', exact: true });
  const opinionAudit = await page.evaluate(auditPage);
  const opinionField = opinionAudit.inputs.find(input => input.name === `private-opinion-${target}`);
  assert(opinionField && (opinionField.ratio === null || opinionField.ratio >= 4.5), `${theme} opinion field contrast`);
  await body.fill('설명이 부족해서 계산 기준을 찾기 어렵습니다.');
  assert(await opinionSend.isDisabled());
  await opinion.getByRole('checkbox', { name: /위 정보의 비공개 수집·이용/ }).check();
  if (full) {
    await body.fill('이 계산기는 씨발 틀렸어요');
    assert.equal(await body.getAttribute('aria-invalid'), 'true');
    assert(await opinionSend.isDisabled());
    assert.equal((await calls('opinions')).length, 0);
    for (const text of ['example.dev 확인', '테스트.한국 확인']) {
      await body.fill(text);
      assert.equal(await body.getAttribute('aria-invalid'), 'true');
      assert(await opinionSend.isDisabled());
      assert.equal((await calls('opinions')).length, 0);
    }
    for (const text of ['설명이 부족합니다. 개선해 주세요.', '이 문제가 시발점입니다.', '직계비속 공제 설명이 부족합니다.', '보험 계산 근거를 알려주세요.']) {
      await body.fill(text);
      assert.equal(await body.getAttribute('aria-invalid'), 'false', text);
      assert(!(await opinionSend.isDisabled()), text);
    }
    await body.fill('가'.repeat(201));
    assert.equal((await body.inputValue()).length, 200);
    await body.fill('보험 계산 근거를 알려주세요.');
    await body.dispatchEvent('compositionstart', { data: '가' });
    assert(await opinionSend.isDisabled());
    await opinion.evaluate(form => form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
    assert.equal((await calls('opinions')).length, 0, 'IME composition prevents even form submit');
    await body.dispatchEvent('compositionend', { data: '가' });
    await page.evaluate(() => { window.__QA_PARTICIPATION__.opinions = ['reject', 'rate', 'network', 'invalid', 'success']; });
    await opinionSend.click();
    await opinion.getByRole('alert').filter({ hasText: '내용이 접수되지 않았습니다' }).waitFor();
    assert(!(await body.isDisabled()), 'definitive content rejection stays editable');
    assert.equal(await section.getByText('의견이 비공개로 접수되었습니다.', { exact: false }).count(), 0);
    await body.fill('보험 계산 방식에 대한 설명을 추가해 주세요.');
    await opinionSend.click();
    for (const expectedError of ['접수 한도', '연결이 끊겨', '저장 완료를 확인하지']) {
      await opinion.getByRole('alert').filter({ hasText: expectedError }).waitFor();
      assert.equal(await section.getByText('의견이 비공개로 접수되었습니다.', { exact: false }).count(), 0);
      await opinion.getByRole('button', { name: '같은 의견으로 다시 확인', exact: true }).click();
    }
  } else await opinionSend.click();
  await section.getByText('의견이 비공개로 접수되었습니다.', { exact: false }).waitFor();
  const opinions = await calls('opinions');
  assert.equal(opinions.length, full ? 5 : 1);
  assert.equal(new Set(opinions.slice(full ? 1 : 0).map(call => call.body.submissionId)).size, 1);
  if (full) assert.notEqual(opinions[0].body.submissionId, opinions[1].body.submissionId, 'corrected content has a new attempt ID');

  for (const summary of full ? ['nine', 'mismatch', 'unavailable', 'expired', 'future', 'ten'] : ['ten']) {
    await page.evaluate(value => sessionStorage.setItem('qa:participation:summary', value), summary);
    await page.reload({ waitUntil: 'networkidle' });
    if (summary === 'ten') {
      await section.getByText('최근 28일 응답 10건', { exact: true }).waitFor();
      assert(await section.getByText('도움 됐어요 7건 · 헷갈려요 3건', { exact: true }).isVisible());
      assert(await section.getByText(/고유 참여자 수나 전체 이용자의 만족도를 뜻하지/).isVisible());
      assert(await section.locator('time[datetime]').isVisible(), 'public aggregate has a machine-readable update time');
      assert((await section.locator('time').innerText()).includes('KST'), 'update time identifies its timezone');
    } else {
      await section.getByText(/최근 28일의 공개 집계/).waitFor();
      assert.equal(await section.getByText(/최근 28일 응답 \d+건/).count(), 0, summary);
    }
  }
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await section.scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(output, `participation-${target}-${theme}-${width}.png`) });
  }
  report.push({ route, theme, participation: full ? 'full consent/retry/receipt/moderation/IME/summary fixture matrix' : 'reaction/opinion receipt and threshold summary smoke', transport: 'in-memory synthetic responses; real POST remains blocked' });
  assert.equal(networkRequests.length, 0, 'participation fixtures never reach network transport');
}

async function auditCarLoan(page, theme) {
  const names = page.locator('main h4');
  const initialNames = await names.allTextContents();
  assert.equal(initialNames.length, 84, 'default recommendation inventory');
  const card = page.getByRole('heading', { level: 4, name: '기아 모닝', exact: true })
    .locator('xpath=ancestor::div[contains(concat(" ", normalize-space(@class), " "), " group ")][1]');
  const rowText = async label => card.getByText(label, { exact: true }).locator('..').locator(':scope > span').last().innerText();
  const payment = async expected => assert.equal(await rowText('월 할부금'), expected, 'card shows the settled amount immediately');
  await payment('248,315원');
  assert.equal(await rowText('유지비 합계'), '+283,333원');
  assert.equal(await rowText('월 총 지출'), '531,648원');
  assert.equal(await rowText('월 실수령액 대비 지출'), '12.5%');
  assert.equal(await card.getByText('주의', { exact: true }).count(), 0);
  assert(await card.getByText('기회비용 (연 8% 수익 가정)', { exact: true }).isVisible());

  const rate = page.getByLabel('이자율', { exact: true });
  const term = page.getByLabel('할부 기간', { exact: true });
  await rate.focus();
  await rate.press('Home');
  assert.equal(await rate.inputValue(), '0');
  await payment('216,667원');
  await term.focus();
  await term.press('Home');
  assert.equal(await term.inputValue(), '12');
  await payment('1,083,333원');
  assert.equal(await rowText('월 총 지출'), '1,366,666원');
  assert.equal(await rowText('월 실수령액 대비 지출'), '32.2%');
  assert(await card.getByText('주의', { exact: true }).isVisible());
  await term.press('End');
  assert.equal(await term.inputValue(), '120');
  await payment('108,333원');
  assert.equal(await rowText('월 실수령액 대비 지출'), '9.2%');
  assert.equal(await card.getByText('주의', { exact: true }).count(), 0);

  const fuel = page.getByLabel('예상 월 주유/충전비', { exact: true });
  const insurance = page.getByLabel('연간 자동차 보험료', { exact: true });
  await fuel.fill('300000');
  await insurance.fill('1200000');
  assert.equal(await fuel.inputValue(), '300,000');
  assert.equal(await insurance.inputValue(), '1,200,000');
  await payment('108,333원');
  assert.equal(await rowText('유지비 합계'), '+400,000원');
  assert.equal(await rowText('월 총 지출'), '508,333원');
  assert.equal(await rowText('월 실수령액 대비 지출'), '12.0%');

  const salary = page.getByLabel('세전 연봉', { exact: true });
  await salary.fill('6000000');
  assert.equal(await names.count(), 3, 'lower salary narrows eligible cars');
  await payment('108,333원');
  assert(await card.getByText('주의', { exact: true }).isVisible());
  await salary.fill('0');
  assert.equal(await names.count(), 0);
  assert(await page.getByText('추천할 수 있는 차량이 없습니다.', { exact: false }).isVisible());
  await salary.fill('');
  assert.equal(await names.count(), 0, 'empty salary retains the existing empty recommendations');
  await salary.fill('60000000');
  assert.deepEqual(await names.allTextContents(), initialNames, 'restoring salary restores the same inventory and ordering');
  await payment('108,333원');
  // Category entrance animations restart after the empty state. Wait for
  // their paint before collecting the settled card screenshot.
  await page.waitForFunction(() => {
    let node = document.querySelector('main h4')?.closest('div.group');
    if (!node) return false;
    while (node && node.tagName !== 'MAIN') {
      if (Number(getComputedStyle(node).opacity) < 0.999) return false;
      node = node.parentElement;
    }
    return true;
  });

  const faq = page.getByRole('heading', { name: '자동차 할부, 자주 묻는 질문', exact: true }).locator('..');
  assert.equal(await faq.locator('details').count(), 5);
  const firstQuestion = faq.locator('summary').first();
  await firstQuestion.focus();
  await firstQuestion.press('Enter');
  assert.equal(await faq.locator('details').first().getAttribute('open'), '');
  await firstQuestion.press('Enter');
  assert.equal(await faq.locator('details').first().getAttribute('open'), null);
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'car-loan horizontal overflow');
    await card.scrollIntoViewIfNeeded();
    await card.screenshot({ path: path.join(output, `car-loan-${theme}-${width}.png`) });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  report.push({ route: '/car-loan', theme, carLoan: 'default, zero interest, term boundaries, maintenance inputs, recommendation changes and empty salary; keyboard FAQ; 390/1280px', exactCandidateScope: 'vehicle-card settled values; existing calculations and inventory' });
}

async function auditContactInput(page, theme) {
  const body = page.locator('#inquiry-body');
  const form = body.locator('xpath=ancestor::form[1]');
  const send = form.getByRole('button', { name: '운영자에게 비공개로 보내기', exact: true });
  const attempts = [];
  const onRequest = request => { if (new URL(request.url()).pathname === '/api/contact') attempts.push(1); };
  page.on('request', onRequest);
  await form.getByRole('checkbox', { name: /필수.*문의 접수를 위한/ }).check();
  await body.fill('씨발 계산이 틀렸어요');
  assert(await send.isDisabled());
  for (const text of ['설명이 불친절합니다. 개선해 주세요.', '이 문제의 시발점을 알려주세요.', '직계비속 보험 공제 설명이 필요합니다.', '연봉 조정 관련 문의입니다.', '계산 시 발생하는 차이가 있어요.']) {
    await body.fill(text);
    assert(!(await send.isDisabled()), text);
  }
  await body.dispatchEvent('compositionstart', { data: '가' });
  assert(await send.isDisabled());
  await form.evaluate(form => form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
  assert.equal(attempts.length, 0, 'contact IME submit cannot reach transport');
  await body.dispatchEvent('compositionend', { data: '가' });
  assert(!(await send.isDisabled()));
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  }
  page.off('request', onRequest);
  report.push({ route: '/contact', theme, contactInput: 'abuse blocked, ordinary criticism/financial words accepted, IME submit blocked; no POST performed' });
}

// Runs only when the explicit source routes are selected. The enclosing context
// is created by launchQaBrowser; all navigation remains on the guarded loopback.
async function auditFirefighterStepLink(browser) {
  const route = '/firefighter-pay-2026';
  for (const width of [360, 390]) {
    for (const javaScriptEnabled of [true, false]) {
      const context = await browser.newContext({ viewport: { width, height: 844 }, javaScriptEnabled, reducedMotion: 'reduce', serviceWorkers: 'block' });
      try {
        const page = await context.newPage();
        const response = await page.goto(base + route, { waitUntil: 'networkidle', timeout: 120000 });
        assert.equal(response.status(), 200);
        const details = page.locator('#fire-full-table');
        assert.equal(await details.evaluate(node => node.open), false, 'Full pay table starts collapsed');
        const jump = page.getByRole('link', { name: '소방사~소방정감 전 호봉표 보기', exact: true });
        assert.equal(await jump.getAttribute('href'), '#fire-pay-steps');
        await jump.click();
        await page.locator('#fire-full-table[open]').waitFor();
        assert.equal(new URL(page.url()).hash, '#fire-pay-steps');
        const table = details.getByRole('table', { name: '소방사~소방경 (1~32호봉)', exact: true });
        await table.waitFor();
        await page.waitForFunction(() => {
          const rect = document.querySelector('#fire-pay-steps table').getBoundingClientRect();
          return rect.top >= 0 && rect.top < document.documentElement.clientHeight;
        });
        assert.equal(await table.getByRole('columnheader').nth(1).innerText(), '소방사');
        const firstStep = table.getByRole('row').filter({ has: page.getByRole('rowheader', { name: '1호봉', exact: true }) });
        assert.equal(await firstStep.getByRole('cell').first().innerText(), '2,133,000');
        const documentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
        assert(documentWidth <= await page.evaluate(() => document.documentElement.clientWidth), `Open pay table overflows at ${width}px`);

        const promotion = page.locator('details').filter({ has: page.locator('summary', { hasText: '소방사 5호봉이 소방교로 승진하면 월 기본급은 얼마인가요?' }) });
        await promotion.locator('summary').click();
        const answer = await promotion.locator('p').innerText();
        for (const fact of ['2,281,100원', '소방교 4호봉', '2,350,700원', '69,600원', '12개월 이상']) assert(answer.includes(fact), fact);
        interactionReport.push({ route, interaction: 'full-pay-table-link', width, javaScriptEnabled, documentWidth });
      } finally {
        await context.close();
      }
    }
  }
}

async function auditCivilPayHandoff(page, sourceRoute, theme) {
  const occupation = sourceRoute === '/firefighter-pay-2026' ? 'fire' : 'police';
  const label = occupation === 'fire' ? '소방교' : '경장';
  const choice = page.getByRole('button', { name: new RegExp(`^[\\d,]+원, 2026년 ${label} 3호봉 조건으로 실수령액 계산$`) });
  const cell = await choice.boundingBox();
  // 2026-11-01 B11: rows went back to their pre-button 40px height (min-h-10) so the CalcResultAd below the
  // table is not pushed down. 40px still exceeds WCAG 2.2 SC 2.5.8 (AA, 24px); the width keeps 44px.
  assert(cell && cell.height >= 40 && cell.width >= 44, 'mobile selection target');
  await choice.focus();
  await choice.press('Enter');
  const dialog = page.getByRole('dialog');
  await dialog.waitFor({ state: 'visible' });
  assert.equal(new URL(page.url()).pathname, '/calc/civil-servant-net-pay');
  assert.equal(new URL(page.url()).search + new URL(page.url()).hash, '', 'selection is not in the URL');
  // The calculator moves to the 2027 pay table on the day it is promulgated (PAY_FULL_2027); the 2026 table page keeps its year.
  const payYear = new RegExp(`(202[67])년 ${label} 3호봉`).exec(await dialog.innerText())?.[1];
  assert(payYear, 'the dialog names the pay year, rank and step');
  assert((await dialog.innerText()).includes('재직연수는 호봉으로 추정하지 않습니다'));
  assert.equal(await page.locator('#civ-rank').inputValue(), '1');
  assert.equal(await page.locator('#civ-hobong').inputValue(), '3');
  assert.equal(await page.evaluate(() => sessionStorage.getItem('moneysalary:civil-pay-handoff:v1')), null);
  await page.screenshot({ path: path.join(output, `civil-handoff-${occupation}-${theme}.png`) });
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'civ-years');
  await page.locator('#civ-years').selectOption('5');
  const reopen = page.getByRole('button', { name: '급여 가정 확인', exact: true });
  assert(await reopen.isVisible(), 'editing does not bypass confirmation');
  const pendingHeight = await page.locator('[data-civ-block="result"]').evaluate(element => element.getBoundingClientRect().height);
  await reopen.click();
  await dialog.waitFor({ state: 'visible' });
  assert((await dialog.innerText()).includes('재직 5~6년'));
  await dialog.getByRole('button', { name: '이 가정으로 결과 확인', exact: true }).click();
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(await reopen.count(), 0);
  assert.equal(await page.locator('[data-civ-block="result"]').evaluate(element => element.getBoundingClientRect().height), pendingHeight);
  const pay = await page.locator('[data-civ-block="result"] [data-civ-result-row]').filter({ has: page.getByText('봉급', { exact: true }) }).locator('dd').innerText();
  if (payYear === '2026') assert.equal(pay, '2,290,400원');
  else assert(Number(pay.replace(/\D/g, '')) > 2290400, 'the 2027 pay is higher than the 2026 pay');
  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 844 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload({ waitUntil: 'networkidle' });
  assert.equal(await page.locator('dialog[open]').count(), 0, 'consumed selection is not restored');
  await page.goto(`${base}/calc/civil-servant-net-pay#${occupation}`, { waitUntil: 'networkidle' });
  assert.equal(await page.locator('#civ-rank').inputValue(), '0');
  assert.equal(await page.locator('#civ-hobong').inputValue(), '1');
  assert(await page.locator(`#civ-kind-${occupation}`).getAttribute('aria-pressed') === 'true');
  report.push({ route: sourceRoute, theme, civilHandoff: 'pass', analytics: 'disabled in QA; confirmation gate tested offline' });
}

// Two fresh mobile contexts, one per theme. No response fixtures or live ad
// markers are needed: inspect the real local controls and the fixed blocks that
// precede CalcResultAd, which remains disabled by the normal QA build.
async function auditCivilRules(browser) {
  const route = '/calc/civil-servant-net-pay';
  for (const theme of ['light', 'dark']) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: theme, serviceWorkers: 'block' });
    await context.addInitScript(theme => localStorage.setItem('theme', theme), theme);
    const forbiddenRequests = [], externalResponses = [], nonReadRequests = [];
    context.on('request', request => {
      const url = new URL(request.url());
      if (!isAllowedQaRequest(url.href, base, request.method())) forbiddenRequests.push({ method: request.method(), origin: url.origin, path: url.pathname });
      if (!['GET', 'HEAD'].includes(request.method())) nonReadRequests.push(request.method());
    });
    context.on('response', response => { if (new URL(response.url()).origin !== base) externalResponses.push(response.url()); });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {
      if (message.type() === 'error' && /hydration|hydrating|Minified React error #(?:418|423|425)/i.test(message.text())) errors.push(message.text());
    });
    const geometryChecks = [];
    try {
      const response = await page.goto(base + route, { waitUntil: 'networkidle', timeout: 120000 });
      assert.equal(response?.status(), 200);
      assert.equal(response.headers()['x-moneysalary-qa'], 'ads-disabled');
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await page.evaluate(() => document.documentElement.classList.contains('dark')), theme === 'dark');
      const result = page.locator('[data-civ-block="result"]');
      const pension = page.getByLabel('공무원연금 기여금 납부 상태', { exact: true });
      const contribution = result.locator('[data-civ-result-row]').filter({ has: page.getByText('공무원연금 기여금', { exact: true }) }).locator('dd');
      const detail = page.getByRole('heading', { name: '수당 상세 (일반 달, 월)', exact: true }).locator('..');
      const family = detail.getByRole('row').filter({ has: page.getByRole('cell', { name: '가족수당', exact: true }) }).getByRole('cell').nth(1);
      const measure = () => page.locator('[data-civ-block]').evaluateAll(elements => elements.map(element => {
        const rect = element.getBoundingClientRect();
        return { block: element.getAttribute('data-civ-block'), top: rect.top + scrollY, height: rect.height };
      }));
      const baseline = await measure();
      assert.deepEqual(baseline.map(item => item.block), ['input', 'result']);
      assert.equal(await page.locator('[data-civ-row]').count(), 4, 'No extra input row above the result ad');
      assert.equal(await result.locator('[data-civ-result-row]').count(), 8, 'Fixed result rows remain present');
      const assertGeometry = async state => {
        const actual = await measure();
        assert.equal(actual.length, baseline.length);
        actual.forEach((item, index) => {
          assert.equal(item.block, baseline[index].block);
          for (const dimension of ['top', 'height']) assert(Math.abs(item[dimension] - baseline[index][dimension]) <= 1, `${theme}/${state}: ${item.block} ${dimension} changed above the disabled ad`);
        });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${theme}/${state}: mobile horizontal overflow`);
        geometryChecks.push({ state, blocks: actual });
      };
      const expectContribution = async value => {
        const text = `${value.toLocaleString('ko-KR')}원`;
        await page.waitForFunction(expected => [...document.querySelectorAll('[data-civ-block="result"] [data-civ-result-row]')]
          .find(element => element.querySelector('dt')?.textContent === '공무원연금 기여금')?.querySelector('dd')?.textContent === expected, text);
        assert.equal(await contribution.innerText(), text);
      };
      assert.equal(await pension.inputValue(), 'paying', 'No automatic completed status on first visit');
      assert(Number((await contribution.innerText()).replace(/[^0-9]/g, '')) > 0);
      assert(await pension.evaluate(element => element.getBoundingClientRect().top + scrollY > document.querySelector('[data-civ-block="result"]').getBoundingClientRect().bottom + scrollY), 'The new control stays below the fixed result card');

      // A declared base income isolates contribution status from service-year
      // allowances and taxable-family changes; 3,000,000 × 9% = 270,000.
      await page.locator('details').filter({ has: page.locator('#civ-base') }).locator('summary').click();
      await page.locator('#civ-base').fill('3000000');
      await expectContribution(270000);
      await assertGeometry('declared-base');
      await page.locator('#civ-spouse').focus();
      await page.locator('#civ-spouse').press('Enter');
      await page.locator('#civ-children').selectOption('4');
      assert.equal(await family.innerText(), '410,000원', 'All four children remain eligible alongside a spouse');
      await page.locator('#civ-others').selectOption('2');
      assert.equal(await family.innerText(), '450,000원', 'Eligible parents use the non-child capacity independently');
      await assertGeometry('spouse-four-children-two-others');

      await page.locator('#civ-years').selectOption('37');
      assert.equal(await pension.inputValue(), 'paying', 'Service years cannot complete pension contributions');
      await expectContribution(270000);
      await pension.selectOption('completed');
      await expectContribution(0);
      await assertGeometry('explicit-completed');
      await page.locator('#civ-years').selectOption('25');
      assert.equal(await pension.inputValue(), 'completed');
      await expectContribution(0);
      await pension.selectOption('paying');
      await expectContribution(270000);
      await page.locator('#civ-years').selectOption('37');
      await expectContribution(270000);
      await assertGeometry('paying-after-years-change');

      for (const kind of ['teacher', 'police', 'fire']) {
        await pension.selectOption('completed');
        await expectContribution(0);
        await page.locator(`#civ-kind-${kind}`).click();
        assert.equal(await pension.inputValue(), 'paying', `${kind}: completion is not inherited from another occupation`);
        await expectContribution(270000);
        await assertGeometry(kind);
      }
      await pension.selectOption('completed');
      await page.locator('#civ-kind-soldier').click();
      assert.equal(await pension.count(), 0, 'Enlisted soldiers have no civil-pension status control');
      for (const id of ['civ-hobong', 'civ-years', 'civ-spouse', 'civ-children', 'civ-children-8-20', 'civ-others']) assert(await page.locator(`#${id}`).isDisabled(), `${id}: not applicable to enlisted soldiers`);
      await expectContribution(0);
      assert.equal(await result.locator('[data-civ-result-row]').filter({ has: page.getByText('공제 합계', { exact: true }) }).locator('dd').innerText(), '−0원');
      const pay = await result.locator('[data-civ-result-row]').filter({ has: page.getByText('봉급', { exact: true }) }).locator('dd').innerText();
      // 큰 금액은 자리마다 드럼이 도는 글(Reels)이라 읽는 글(.sr-only)로 본다
      assert.equal(await result.locator('#civ-net .sr-only').textContent(), pay, 'Enlisted net pay equals the tax-free base pay');
      assert.equal(await family.count(), 0, 'Civil family allowance is not applied to enlisted pay');
      await assertGeometry('enlisted');
      await page.locator('#civ-kind-general').click();
      assert.equal(await pension.inputValue(), 'paying');
      await expectContribution(270000);
      await assertGeometry('return-general');
      await result.scrollIntoViewIfNeeded();
      await page.screenshot({ path: path.join(output, `civil-rules-${theme}.png`) });
      await page.waitForLoadState('networkidle');
      assert.equal(await page.locator('#msy-ga-loader,#msy-adsense-loader,ins.adsbygoogle').count(), 0);
      assert.deepEqual(forbiddenRequests, [], 'No external, advertising or analytics request attempted');
      assert.deepEqual(externalResponses, [], 'No external response reached the browser');
      assert.deepEqual(nonReadRequests, [], 'No POST or other non-read request attempted');
      report.push({ route, theme, viewport: { width: 390, height: 844 }, passed: true,
        familyAllowance: { spouseAndFourChildren: 410000, plusTwoOtherDependents: 450000 },
        contribution: { declaredBase: 3000000, paying: 270000, explicitlyCompleted: 0, serviceYears: [25, 37] },
        occupationReset: ['teacher', 'police', 'fire', 'soldier', 'general'], geometryChecks,
        network: { forbiddenAttempts: 0, externalResponses: 0, nonReadRequests: 0 },
        geometryScope: 'Fixed input/result blocks above disabled CalcResultAd; no actual advertising rendered or measured' });
    } finally { await context.close(); }
  }
  assert.equal(report.length, 2, 'Exactly one mobile case for each theme');
  assert.deepEqual(errors, []);
}

async function auditPensionHike(page, theme) {
  const salary = page.getByRole('textbox', { name: '월급', exact: true });
  const result = page.getByRole('region', { name: '국민연금 보험료 계산 결과', exact: true });
  await salary.focus();
  await salary.press('ControlOrMeta+A');
  await salary.press('Backspace');
  assert.equal(await salary.inputValue(), '');
  for (const value of ['', '0']) {
    if (value) await salary.pressSequentially(value);
    assert.equal(await salary.getAttribute('aria-invalid'), 'true');
    const text = await result.innerText();
    assert(text.includes('입력 대기'), `${theme} ${value || 'blank'} awaits valid input`);
    assert(!/\d[\d,]*원/.test(text), `${theme} invalid input shows no stale money result`);
  }
  await salary.press('ControlOrMeta+A');
  await salary.pressSequentially('3500000');
  assert.equal(await salary.inputValue(), '3,500,000');
  assert.equal(await salary.getAttribute('aria-invalid'), 'false');
  assert(await result.getByText('+8,750원', { exact: true }).isVisible());
  assert((await result.innerText()).includes('+105,000원'));
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${theme} pension overflow at ${width}px`);
    await result.scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(output, `pension-hike-${theme}-${width}.png`) });
  }
  report.push({ route: '/calc/pension-hike-2027', theme, pensionHike: 'blank/zero wait; keyboard 3500000 -> 8750; mobile pass', analytics: 'disabled in QA' });
}


// Solid colors are measured in-page. Gradient paint evidence is evaluated by
// the offline interval calculator; screenshots never replace numeric evidence.
function auditPage({ strict = false, selector = 'main *' } = {}) {
  const rgba = value => (value.match(/[\d.]+/g) || []).map(Number);
  const blend = (front, back) => {
    const alpha = front[3] ?? 1;
    return front.slice(0, 3).map((value, i) => value * alpha + back[i] * (1 - alpha));
  };
  const luminance = rgb => rgb.map(c => c / 255).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4).reduce((sum, c, i) => sum + c * [.2126, .7152, .0722][i], 0);
  const colorAt = element => {
    const chain = [];
    for (let current = element; current; current = current.parentElement) {
      const style = getComputedStyle(current);
      if (style.backgroundImage !== 'none' || Number(style.opacity) < 1) return null;
      chain.push(rgba(style.backgroundColor));
    }
    return chain.reverse().reduce((back, front) => blend(front, back), [255, 255, 255]);
  };
  const contrast = element => {
    const background = colorAt(element);
    if (!background) return null;
    const style = getComputedStyle(element);
    const front = blend(rgba(style.color), background);
    const a = luminance(front), b = luminance(background);
    return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
  };
  const visible = element => {
    const box = element.getBoundingClientRect();
    return box.width > 0 && box.height > 0 && getComputedStyle(element).visibility !== 'hidden';
  };
  const inputs = [...document.querySelectorAll('input:not([type="hidden"]):not([type="range"]):not([type="radio"]):not([type="checkbox"]),textarea')].filter(visible).map(element => ({
    value: element.value, mode: element.inputMode, type: element.type, grouped: element.dataset.numberInput,
    calendar: element.dataset.numberFormat, ratio: contrast(element), color: getComputedStyle(element).color,
    background: getComputedStyle(element).backgroundColor, name: element.getAttribute('aria-label') || element.id,
  }));
  if (strict) {
    const measurements = [], unassessed = [], excluded = [];
    // Computed RGB(A) only. Unknown color spaces must be reported, not treated
    // as RGB numbers or silently counted as passing.
    const parseRgb = value => {
      const match = /^rgba?\(([^)]+)\)$/.exec(value);
      if (!match || match[1].includes('%')) return null;
      const parts = match[1].trim().split(/[\s,/]+/).map(Number);
      return (parts.length === 3 || parts.length === 4) && parts.every(Number.isFinite) ? parts : null;
    };
    for (const element of document.querySelectorAll(selector)) {
      if (!(element instanceof HTMLElement) || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(element.tagName) || !visible(element)) continue;
      const directText = [...element.childNodes].filter(node => node.nodeType === 3).map(node => node.textContent).join(' ').replace(/\s+/g, ' ').trim();
      if (!directText) continue;
      const style = getComputedStyle(element);
      const fontSizePx = parseFloat(style.fontSize), fontWeight = Number(style.fontWeight);
      const threshold = fontSizePx >= 24 || (fontSizePx >= 14 * 96 / 72 && fontWeight >= 700) ? 3 : 4.5;
      const record = { tag: element.tagName.toLowerCase(), text: directText.slice(0, 160), class: element.className,
        foreground: style.color, fontSizePx, fontWeight, threshold };
      if (element.closest('.sr-only, [hidden]')) { excluded.push({ ...record, reason: 'visually-hidden' }); continue; }
      if (element.getAttribute('aria-hidden') === 'true' && /^[✓✔]$/.test(directText)) {
        excluded.push({ ...record, reason: 'explicitly-decorative-checkmark' }); continue;
      }
      const chain = [];
      let reason = null;
      for (let current = element; current; current = current.parentElement) {
        const currentStyle = getComputedStyle(current);
        chain.push(Object.fromEntries(['backgroundColor', 'backgroundImage', 'backgroundClip', 'backgroundBlendMode',
          'backgroundSize', 'backgroundRepeat', 'backgroundPosition', 'opacity', 'filter', 'backdropFilter', 'mixBlendMode',
          'webkitTextFillColor', 'webkitTextStrokeWidth', 'maskImage', 'clipPath'].map(key => [key, currentStyle[key]])));
        if (Number(currentStyle.opacity) < 1) reason = 'ancestor-or-text-opacity';
        if (currentStyle.filter !== 'none' || currentStyle.mixBlendMode !== 'normal') reason = 'filter-or-blend-mode';
      }
      const layers = [];
      for (const layer of chain) {
        if (reason) break;
        if (layer.backgroundImage !== 'none') { reason = 'background-image-or-gradient'; break; }
        const color = parseRgb(layer.backgroundColor);
        if (!color) { reason = 'unsupported-background-color'; break; }
        layers.push(color);
        // Opaque local panels conceal ancestor backgrounds; their ancestor
        // opacity still matters and was checked over the complete chain above.
        if ((color[3] ?? 1) === 1) break;
      }
      const foreground = parseRgb(style.color);
      if (!foreground) reason ||= 'unsupported-foreground-color';
      if (reason) { unassessed.push({ ...record, reason, layers: chain }); continue; }
      const background = layers.reverse().reduce((back, front) => blend(front, back), [255, 255, 255]);
      const compositedForeground = blend(foreground, background);
      const a = luminance(compositedForeground), b = luminance(background);
      const ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
      measurements.push({ ...record, background, compositedForeground, ratio, pass: ratio >= threshold });
    }
    const lowContrast = measurements.filter(item => !item.pass);
    return { background: getComputedStyle(document.body).backgroundColor, color: getComputedStyle(document.body).color,
      overflow: document.documentElement.scrollWidth > innerWidth, inputs, lowContrast, measurements, unassessed, excluded,
      coverage: { measured: measurements.length, passed: measurements.length - lowContrast.length,
        failed: lowContrast.length, unassessed: unassessed.length, excluded: excluded.length } };
  }
  const lowContrast = [...document.querySelectorAll('main :is(p,h1,h2,h3,label,summary,button,a,span,td,th)')].filter(element => visible(element) && !element.closest('[data-share-color-scope]') && [...element.childNodes].some(node => node.nodeType === 3 && node.textContent.trim())).flatMap(element => {
    const ratio = contrast(element), style = getComputedStyle(element);
    const large = parseFloat(style.fontSize) >= 24 || (parseFloat(style.fontSize) >= 18.66 && Number(style.fontWeight) >= 700);
    return ratio && ratio < (large ? 3 : 4.5) ? [{ text: element.textContent.trim().slice(0, 70), ratio: +ratio.toFixed(2), class: element.className, color: style.color }] : [];
  });
  return { background: getComputedStyle(document.body).backgroundColor, color: getComputedStyle(document.body).color, overflow: document.documentElement.scrollWidth > innerWidth, inputs, lowContrast };
}

function resolveGradientEvidence(audit) {
  const remaining = [];
  for (const record of audit.unassessed) {
    if (record.reason !== 'background-image-or-gradient') { remaining.push(record); continue; }
    const result = assessGradientContrast(record);
    if (result.status === 'unassessed') { remaining.push({ ...record, gradientAssessment: result }); continue; }
    audit.measurements.push({ ...record, reason: undefined, gradientAssessment: result,
      ratio: result.ratio, pass: result.pass, method: result.method });
  }
  audit.unassessed = remaining;
  audit.lowContrast = audit.measurements.filter(item => !item.pass);
  audit.coverage = { measured: audit.measurements.length, passed: audit.measurements.length - audit.lowContrast.length,
    failed: audit.lowContrast.length, unassessed: remaining.length, excluded: audit.excluded.length };
  return audit;
}

async function auditContrastCases(browser) {
  for (const width of [390, 1280]) for (const theme of ['light', 'dark']) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme, serviceWorkers: 'block' });
    try {
      await context.addInitScript(theme => localStorage.setItem('theme', theme), theme);
      const page = await context.newPage();
      page.on('pageerror', error => errors.push(error.message));
      for (const route of routes) {
        const response = await page.goto(base + route, { waitUntil: 'networkidle', timeout: 120000 });
        assert.equal(response.status(), 200, route);
        await page.locator('h1').first().waitFor();
        await page.evaluate(() => document.fonts.ready);
        assert.equal(await page.evaluate(() => document.documentElement.classList.contains('dark')), theme === 'dark');
        const heroLayout = route.startsWith('/table/')
          ? await page.getByRole('heading', { level: 1, name: /^202[67] (월급|연봉) 실수령액/ }).evaluate(heading => {
            const hero = heading.closest('section');
            const description = hero?.querySelector('.ms-description');
            const tableWrapper = hero?.nextElementSibling;
            if (!description || !tableWrapper?.matches('.page-width') || !tableWrapper.querySelector('table')) return null;
            const descriptionBottom = description.getBoundingClientRect().bottom;
            const tableTop = tableWrapper.getBoundingClientRect().top;
            return { descriptionBottom, tableTop, gap: tableTop - descriptionBottom };
          }) : undefined;
        if (route.startsWith('/table/')) {
          // 연봉·월급 표(annual·monthly)의 히어로 설명과 표 위끝 간격 — 연봉 표는 TableHero tableOverlap(code19-01, R5 TABLES)
          assert(heroLayout, 'Salary table hero and table geometry must be inspectable (annual and monthly tables)');
          assert(heroLayout.gap >= 0, `${route}: salary table overlaps the hero description by ${-heroLayout.gap}px`);
        }
        const audit = resolveGradientEvidence(await page.evaluate(auditPage, { strict: true }));
        const screenshots = [];
        report.push({ route, theme, width, ...audit, ...(heroLayout ? { heroLayout } : {}), screenshots });
        const sections = route.startsWith('/table/')
          ? [{ label: 'hero', heading: /^202[67] (월급|연봉) 실수령액/, level: 1 }, { label: 'intro', heading: /^202[67]년 월급/ }, { label: 'faq', heading: /^자주 묻는 질문$/ }]
          : route.startsWith('/job/')
            ? [{ label: 'career', heading: /^경력별 평균 연봉$/ }, { label: 'official', heading: /^정부 (공식 통계|발표)로 보는/ }, { label: 'calculator', heading: /^세후 실수령액 바로 계산$/ }]
            : [];
        for (const { label, heading, level = 2 } of sections) {
          const title = page.getByRole('heading', { level, name: heading });
          if (!await title.count()) continue;
          const panel = title.first().locator('xpath=ancestor::section[1]');
          const filename = `${route.replaceAll('/', '_')}-${theme}-${width}-${label}.png`;
          // Scope screenshots to the explanation/FAQ/card, never the long table.
          await panel.screenshot({ path: path.join(output, filename), animations: 'disabled' });
          screenshots.push(filename);
        }
        if (route.startsWith('/job/')) {
          const panel = page.getByRole('heading', { level: 2, name: '세후 실수령액 바로 계산', exact: true }).locator('xpath=ancestor::section[1]');
          const links = panel.locator('a');
          // 2026-12-28: the three buttons became one slider (PaySlide) and one link to the deductions of the chosen amount.
          const count = await links.count();
          assert.equal(count, 1, 'Expected the one link beside the pay slider');
          for (let index = 0; index < count; index++) {
            const link = links.nth(index);
            for (const state of ['hover', 'focus']) {
              await page.mouse.move(0, 0);
              if (state === 'hover') await link.hover();
              else {
                await page.keyboard.press('Tab');
                await link.focus();
                assert(await link.evaluate(el => el.matches(':focus-visible')), 'Keyboard focus must be visible');
              }
              await link.evaluate(async el => { await Promise.allSettled(el.getAnimations().map(animation => animation.finished)); });
              const selector = state === 'hover' ? 'main a:hover' : 'main a:focus';
              const stateAudit = resolveGradientEvidence(await page.evaluate(auditPage, { strict: true, selector }));
              assert.equal(stateAudit.coverage.measured + stateAudit.coverage.unassessed, 1, 'Interaction must inspect exactly the targeted link');
              interactionReport.push({ route, theme, width, index, state, ...stateAudit });
              await link.evaluate(el => el.blur());
            }
          }
          await page.mouse.move(0, 0);
        }
        console.log(`${theme} ${width}px ${route}: ${audit.coverage.measured} measured, ${audit.lowContrast.length} failed, ${audit.unassessed.length} unassessed`);
      }
    } finally { await context.close(); }
  }
  assert(report.every(item => item.coverage.measured > 0), 'Contrast coverage must not be empty');
  assert(report.every(item => !item.overflow), 'Contrast target horizontal overflow');
  const allCases = [...report, ...interactionReport];
  assert.equal(allCases.reduce((sum, item) => sum + item.unassessed.length, 0), 0, 'Strict contrast coverage includes unassessed paint');
  assert.equal(allCases.reduce((sum, item) => sum + item.lowContrast.length, 0), 0, 'Text contrast is below threshold or cannot be guaranteed across the full gradient');
  assert.deepEqual(errors, []);
}

await fs.mkdir(output, { recursive: true });
const browser = await launchQaBrowser(chromium, base, { headless: true, ...(process.platform === 'win32' ? { channel: 'chrome' } : {}) });
try {
  if (votesMode) await auditVotes(browser, base, { auditPage, report, output });
  else if (accuracyLayoutMode) await auditAccuracyLayout(browser);
  else if (civilRulesMode) await auditCivilRules(browser);
  else if (sharePrivacyMode) await auditSharePrivacy(browser);
  else if (receiptMode) await auditReceiptCompatibility(browser);
  else if (contrastOnly) await auditContrastCases(browser);
  else {
  for (const theme of ['light', 'dark']) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: theme, serviceWorkers: 'block' });
    await context.addInitScript(theme => localStorage.setItem('theme', theme), theme);
    if (participationMode === 'fixtures') await context.addInitScript(installParticipationFixtures);
    await context.route('**/*', route => new URL(route.request().url()).origin === new URL(base).origin ? route.continue() : route.abort());
    const page = await context.newPage();
    const participationNetworkRequests = [];
    page.on('console', message => {
      if (message.type() === 'error' && /hydration|hydrating|Minified React error #(?:418|423|425)/i.test(message.text())) errors.push(message.text());
    });
    page.on('request', request => {
      const url = new URL(request.url());
      if (url.origin === base && url.pathname.startsWith('/api/participation/')) participationNetworkRequests.push(url.pathname);
    });
    page.on('pageerror', error => errors.push(error.message));
    for (const route of routes) {
      const response = await page.goto(base + route, { waitUntil: 'networkidle', timeout: 120000 });
      assert.equal(response.status(), 200, route);
      await page.locator('h1').first().waitFor();
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await page.evaluate(() => document.documentElement.classList.contains('dark')), theme === 'dark');
      const audit = await page.evaluate(auditPage);
      report.push({ route, theme, ...audit });
      assert.equal(audit.overflow, false, `${route} horizontal overflow`);
      for (const input of audit.inputs) {
        if (input.grouped && /^-?\d{4,}(\.\d*)?$/.test(input.value)) throw new Error(`${route}: ungrouped ${input.value}`);
        if (input.ratio !== null) assert(input.ratio >= 4.5, `${route} ${theme} input contrast ${input.ratio}: ${input.name}`);
      }
      if (['/calc', '/calc/refinance-break-even', '/calc/samsung-bonus', '/home-loan'].includes(route)) await page.screenshot({ path: path.join(output, `${route.replaceAll('/', '_')}-${theme}.png`) });
      if (route === '/calc/refinance-break-even') {
        const result = page.getByRole('region', { name: '현재 조건의 계산 결과' });
        assert((await result.innerText()).includes('12개월'));
        const fee = page.getByLabel(/대환 초기 비용 합계/);
        await fee.fill('600000');
        assert.equal(await fee.inputValue(), '600,000');
        assert((await result.innerText()).includes('6개월'));
        await fee.fill('');
        assert.equal(await fee.inputValue(), '');
        assert((await result.innerText()).includes('입력값 확인'));
        assert.equal(await page.locator('[data-result-share-panel]').count(), 0);
        await fee.pressSequentially('6000000');
        assert.equal(await fee.inputValue(), '6,000,000');
        await page.getByLabel(/새 월 납입액/).fill('1000000');
        assert((await result.innerText()).includes('새 월 납입액이 더 작아야'));
        assert.equal(await page.locator('[data-result-share-panel]').count(), 0);
        const restored = Buffer.from(JSON.stringify({ old: 1000000, next: 900000, fee: 600000, hold: 36 })).toString('base64url');
        await page.goto(`${base}${route}?v=${restored}`, { waitUntil: 'networkidle' });
        assert.equal(await page.getByLabel(/대환 초기 비용 합계/).inputValue(), '600,000');
        assert((await page.getByRole('region', { name: '현재 조건의 계산 결과' }).innerText()).includes('6개월'));
        assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), 'https://www.moneysalary.com' + route);
        // FAQ 는 calc.faqs 한 항목당 details 1개(SimpleCalculatorView). expandedFinance.ts 의 이 계산기 질문이 5개로 늘었다(2026-11-02 확인).
        assert.equal(await page.getByRole('heading', { name: '자주 묻는 질문', exact: true }).locator('..').locator('details').count(), 5);
      }
      if (route === '/calc/advertising-profit-roas') {
        const margin = page.getByLabel(/광고 전 공헌이익률/);
        await margin.fill('');
        await margin.pressSequentially('35.5');
        assert.equal(await margin.inputValue(), '35.5');
        assert((await page.getByRole('region', { name: '현재 조건의 계산 결과' }).innerText()).includes('420,000원'));
      }
      if (route === '/calc/samsung-bonus') {
        const scenarios = page.locator('[data-saved-scenarios]');
        await scenarios.locator('summary').first().click();
        const save = scenarios.getByRole('button', { name: '현재 조건 저장', exact: true });
        const salary = page.getByLabel('내 연봉 입력 (원)', { exact: true });
        await save.click();
        assert.equal(await scenarios.locator('article').count(), 1);
        await save.click();
        assert.equal(await scenarios.locator('article').count(), 1, 'same inputs must not fill another slot');
        await salary.fill('100000000');
        await save.click();
        assert.equal(await scenarios.locator('article').count(), 2);
        assert((await scenarios.locator('article').first().innerText()).includes('많습니다.'));
        await salary.fill('140000000');
        await save.click();
        await salary.fill('200000000');
        await save.click();
        assert.equal(await scenarios.locator('article').count(), 3, 'no silent overwrite at capacity');
        await salary.fill('');
        assert(await save.isDisabled());
        await scenarios.getByRole('button', { name: '조건 1 불러오기', exact: true }).click();
        assert.equal(await salary.inputValue(), '80,000,000');
        await page.reload({ waitUntil: 'networkidle' });
        await scenarios.locator('summary').first().click();
        assert.equal(await scenarios.locator('article').count(), 3, 'saved cases survive a reload');
        await scenarios.getByRole('button', { name: '조건 2 삭제', exact: true }).click();
        assert.equal(await scenarios.locator('article').count(), 2);
        for (const width of [320, 768, 1280]) {
          await page.setViewportSize({ width, height: 900 });
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'saved comparison overflow');
        }
        await page.setViewportSize({ width: 390, height: 844 });
        await scenarios.screenshot({ path: path.join(output, `samsung-saved-${theme}.png`) });
        await scenarios.getByRole('button', { name: '저장 조건 전체 삭제', exact: true }).click();
        assert.equal(await scenarios.locator('article').count(), 0);
        assert.equal(await page.evaluate(() => localStorage.getItem('moneysalary:samsung-bonus:scenarios:v1')), null);
        // Simulate unavailable local storage; the calculation and prior input stay usable.
        await page.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException('Synthetic quota', 'QuotaExceededError'); }; });
        await save.click();
        assert((await scenarios.getByRole('status').innerText()).includes('저장하지 못했습니다'));
        assert.equal(await salary.inputValue(), '80,000,000');
        await page.reload({ waitUntil: 'networkidle' });
      }
      if (route === '/') {
        const nonTaxable = page.getByRole('button', { name: /^비과세 / });
        await nonTaxable.click();
        const sheet = page.getByRole('dialog', { name: '비과세액 설정', exact: true });
        await sheet.waitFor({ state: 'visible' });
        assert.equal(await page.evaluate(() => document.body.style.overflow), 'hidden');
        // Inert local geometry fixture: no script, frame, ad request or SDK.
        await page.evaluate(() => {
          const fixture = document.createElement('ins');
          fixture.id = 'qa-inert-anchor'; fixture.className = 'adsbygoogle';
          fixture.style.cssText = 'position:fixed;bottom:0;left:0;width:100%;height:80px;pointer-events:none';
          document.body.appendChild(fixture);
          window.dispatchEvent(new Event('resize'));
        });
        await page.waitForFunction(() => parseFloat(document.querySelector('[role="dialog"][aria-modal="true"]').style.paddingBottom) >= 92);
        await page.evaluate(() => { document.getElementById('qa-inert-anchor').remove(); window.dispatchEvent(new Event('resize')); });
        assert(await sheet.evaluate(el => parseFloat(el.style.paddingBottom) >= 92), 'reserved space must not collapse during an open sheet');
        await page.keyboard.press('Escape');
        await sheet.waitFor({ state: 'hidden' });
        assert.equal(await page.evaluate(() => document.body.style.overflow), '');
        assert(await nonTaxable.evaluate(el => document.activeElement === el));
        const calculate = page.getByRole('button', { name: '결과 확인하기', exact: true });
        await calculate.click();
        const summary = page.locator('[data-salary-result-summary]');
        await summary.waitFor({ state: 'visible' });
        assert(await summary.evaluate(el => document.activeElement === el));
        await page.getByLabel('계약 연봉', { exact: true }).fill('60000000');
        // B07(IVT-03): the stale notice is the result card title, not a box above the card.
        await page.getByText('이전 결과 · 다시 계산해 주세요', { exact: true }).waitFor({ state: 'visible' });
        await calculate.click();
        assert(await summary.evaluate(el => document.activeElement === el));
        const expectedIncomeLinks = {
          '프리랜서': ['/tools/finance/freelance-tax', '/health-insurance-fee-2026', '/calc/freelancer-yearly-quick'],
          '알바': ['/weekly-holiday-allowance-2026', '/minimum-wage-2027', '/tools/finance/severance'],
        };
        for (const [income, links] of Object.entries(expectedIncomeLinks)) {
          await page.getByRole('button', { name: income, exact: true }).click();
          await page.getByLabel('월 지급 총액', { exact: true }).fill('3000000');
          await calculate.click();
          const next = page.getByRole('heading', { name: '다음 단계로', exact: true }).locator('..');
          assert.deepEqual(await next.locator('div.grid').first().locator(':scope > a').evaluateAll(nodes => nodes.map(el => el.getAttribute('href'))), links);
        }
      }
      if (process.env.QA_ROUTES && ['/firefighter-pay-2026', '/police-pay-2026'].includes(route)) {
        if (route === '/firefighter-pay-2026' && theme === 'light') await auditFirefighterStepLink(browser);
        await auditCivilPayHandoff(page, route, theme);
      }
      if (route === '/calc/pension-hike-2027') await auditPensionHike(page, theme);
      if (route === '/car-loan') await auditCarLoan(page, theme);
      if (route === '/salary-db/lig-nex1') {
        const notice = page.locator('[data-msy-module="company-name-change"]');
        assert(await notice.getByRole('heading', { name: '현재 회사명 안내', exact: true }).isVisible());
        assert.equal((await page.locator('h1').first().innerText()).trim(), 'LIG넥스원 연봉 2026');
        assert((await notice.innerText()).includes('엘아이지디펜스앤에어로스페이스 주식회사'));
        assert.deepEqual(await notice.locator('time').evaluateAll(nodes => nodes.map(node => node.dateTime)), ['2026-03-31', '2026-04-14']);
        assert.equal(await notice.getByRole('link').count(), 2);
        for (const width of [390, 1280]) {
          await page.setViewportSize({ width, height: 900 });
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'company notice horizontal overflow');
          await notice.scrollIntoViewIfNeeded();
          await page.screenshot({ path: path.join(output, `lig-name-${theme}-${width}.png`) });
        }
        await page.setViewportSize({ width: 390, height: 844 });
      }
      if (participationMode && participationTargets[route]) await auditParticipation(page, route, theme, participationNetworkRequests);
      if (route === '/contact') await auditContactInput(page, theme);
      console.log(`${theme} ${route}: ${audit.inputs.length} fields; ${audit.lowContrast.length} text contrast candidates`);
      if (route === '/calc') {
        const items = await page.locator('script[type="application/ld+json"]').evaluateAll(nodes => nodes.flatMap(node => JSON.parse(node.textContent)));
        const collection = items.find(item => item['@type'] === 'CollectionPage');
        assert.equal(collection.mainEntity.numberOfItems, expected);
        for (const item of collection.mainEntity.itemListElement) assert(await page.locator(`#calculator-directory-results a[href="${new URL(item.url).pathname}"]`).count(), `Missing directory link: ${item.url}`);
        if (expected === 202) {
          await page.getByRole('button', { name: '추가된 계산기 101개만 보기' }).click();
          assert.equal(await page.locator('#calculator-directory-results a').count(), 101);
          await page.getByRole('searchbox', { name: '계산기 검색' }).fill('대환');
          assert(await page.locator('#calculator-directory-results a').count() > 0);
          await page.getByRole('searchbox', { name: '계산기 검색' }).fill('존재하지않는계산기xyz');
          assert.equal(await page.locator('#calculator-directory-results a').count(), 0);
          await page.getByRole('button', { name: '모든 계산기 보기', exact: true }).click();
        }
        for (const width of [320, 768, 1280, 1440]) {
          await page.setViewportSize({ width, height: 900 });
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
        }
        await page.setViewportSize({ width: 390, height: 844 });
      }
    }
    // Verify explicit switching and persistence rather than only system theme.
    await page.getByRole('button', { name: /모드 \(.*전환\)/ }).click();
    await page.waitForFunction(dark => document.documentElement.classList.contains('dark') === dark, theme === 'light');
    await page.reload({ waitUntil: 'networkidle' });
    // init script deliberately applies the requested audit theme on each document;
    // persisted storage is tested separately without that setup script below.
    await context.close();
  }
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'light', serviceWorkers: 'block' });
  await context.route('**/*', route => new URL(route.request().url()).origin === new URL(base).origin ? route.continue() : route.abort());
  if (participationMode === 'fixtures') await context.addInitScript(installParticipationFixtures);
  const page = await context.newPage();
  // Finish guarded asset requests before reloading or closing this context.
  await page.goto(base + (routes[0] || '/calc'), { waitUntil: 'networkidle', timeout: 120000 });
  await page.getByRole('button', { name: '라이트 모드 (다크로 전환)', exact: true }).click();
  await page.reload({ waitUntil: 'networkidle', timeout: 120000 });
  await page.waitForFunction(() => document.documentElement.classList.contains('dark'));
  await page.getByRole('button', { name: '다크 모드 (라이트로 전환)', exact: true }).click();
  await page.reload({ waitUntil: 'networkidle', timeout: 120000 });
  await page.waitForFunction(() => !document.documentElement.classList.contains('dark'));
  await context.close();
  assert.deepEqual(errors, []);
  }
} finally {
  await fs.writeFile(path.join(output, 'summary.json'), JSON.stringify({ mode: votesMode ? 'votes' : accuracyLayoutMode ? 'accuracy-layout' : civilRulesMode ? 'civil-rules' : sharePrivacyMode ? 'share-privacy' : receiptMode ? `receipt-${receiptMode}` : contrastOnly ? 'contrast-only' : 'experience', report, interactionReport, errors }, null, 2));
  await browser.close();
}
console.log(votesMode
  ? `PASS: ${report.length} vote cases; no request before a tap, keyboard, names, changes, errors, closing and distance from the last ad.`
  : accuracyLayoutMode
  ? `PASS: ${report.length} initial-state accuracy layout cases; content geometry and screenshots recorded for cross-build comparison, without advertising.`
  : civilRulesMode
  ? `PASS: ${report.length} mobile civil-pay cases; explicit pension status, family allowance, fixed pre-ad geometry and no forbidden transport.`
  : sharePrivacyMode
  ? `PASS: ${report.length} share privacy cases; public destinations, explicit result text and isolated delivery fixtures.`
  : receiptMode
  ? `PASS: ${report.length} ${receiptMode} receipt cases; immutable actual-v1 retries, terminal consent/reset gate and no API transport.`
  : contrastOnly
  ? `PASS: ${report.length} contrast cases and ${interactionReport.length} hover/focus cases; all measured or conservatively bounded above threshold; no unassessed paint.`
  : `PASS: ${report.length} theme/page cases, directory links, grouped fields and theme persistence.`);
