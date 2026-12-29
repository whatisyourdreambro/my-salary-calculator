// Browser QA scripts name labels that the site must still show. Those steps run last in CI, after about half an hour, so a
// renamed label used to turn CI red very late (CODE-08). This test compares the same labels with the source in a second.
// It launches no browser and makes no request.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { failingTextSummary } from '../qa-interaction-states.mjs';
import { caseFailureNotes, runFailureNotes } from '../qa-focus-input.mjs';
import { qualityFailed, qualityFailureLines } from '../qa-page-quality.mjs';

const root = fileURLToPath(new URL('../..', import.meta.url));
const read = file => readFileSync(path.join(root, file), 'utf8');

const LABELS = {
  'scripts/qa-interaction-states.mjs': {
    'src/components/SalaryCalculator.tsx': ['계약 연봉', '결과 확인하기', 'salary-invalid-hint', '비과세액 설정', '월 비과세액'],
    'src/components/SalaryResultCard.tsx': ['이전 결과 · 다시 계산해 주세요'],
    'src/components/SimpleCalculatorView.tsx': ['현재 조건의 계산 결과', '입력값 확인'],
    'src/components/calculators/LoanCalculator.tsx': ['상환 방식', 'loan-input-error'],
    'src/components/calculators/DepositCalculator.tsx': ['저축 방식', '과세 구분', 'deposit-input-error'],
    'src/components/PrivateFeedback.tsx': ['헷갈려요', '가장 가까운 이유 하나를 골라 주세요'],
    'src/components/header/HeaderSearch.tsx': ['검색 열기', '사이트 검색', '회사·계산기·가이드 검색'],
    'src/components/header/SearchBody.tsx': ['검색 결과가 없습니다. 다른 키워드로 검색해 보세요.', 'site-search-results'],
    'src/components/Header.tsx': ['메뉴 열기', '모바일 메뉴', '메뉴 닫기'],
    'src/app/fun/salary-battle/SalaryBattleClient.tsx': ['대결 시작'],
    'src/components/BoxingGame.tsx': ['연봉 비교 게임', '애니메이션 건너뛰고 결과 보기', '게임이 끝났습니다.', '재미용 게임 결과이며 실제 보상 비교 결과와 별개입니다.'],
    'src/app/contact/ContactForm.tsx': ['운영자에게 비공개로 보내기', 'inquiry-page', 'inquiry-body', '접수 확인'],
    'src/app/company/simulator/page.tsx': ['ms-simulator-field-2', '소득세 90% 감면·연 200만원 한도'],
    'src/app/calc/child-deduction/Client.tsx': ['기본공제 대상 전체', '그중 연간 자녀세액공제 대상', '자녀 공제액 결과'],
    'src/app/calc/dual-income-year-end/Client.tsx': ['자녀 수 (기본공제 대상)', '그중 연간 자녀세액공제 대상 (2026년 귀속)', '본인 총급여 (연봉, 비과세 제외)',
      '배우자 총급여 (연봉, 비과세 제외)', '자녀 의료비 (연간)', '자녀 교육비 (연간)', '자녀 명의 기부금 (연간)', '서로를 위한 의료비 (부부 상호 지출분)', '2017년생은 제외'],
    'src/components/YearEndTaxCalculator.tsx': ['기납부세액 (간이세액표 추정·수정 가능)', '예상 추가 납부액', '예상 환급액', '3. 세액 공제 항목',
      '연금저축 납입액', 'IRP·퇴직연금 본인 납입액', '조정할 연금계좌', '일반·특례 기부금 공제대상액'],
  },
  'scripts/qa-focus-input.mjs': {
    'src/app/fire-calculator/Client.tsx': ['시뮬레이션 시작', '다음 단계', '이벤트 추가'],
    'src/app/calc/bonus-home-plan/Client.tsx': ['가정 바꾸기'],
  },
  'scripts/qa-pages-navigation.mjs': {
    'src/components/Header.tsx': ['Money Salary — 머니샐러리 홈', 'Money Salary home'],
    'src/components/header/LocaleSwitcher.tsx': ['View in English', '한국어로 보기'],
    'src/app/guides/GuidesListClient.tsx': ['가이드 키워드 검색', '검색 결과가 없습니다'],
    'src/app/not-found.tsx': ['페이지를 찾을 수 없습니다'],
    'src/app/en/not-found.tsx': ['This English page could not be found'],
    'src/lib/pagesShare.ts': ['월 수령 추정액', '잘못된 정보입니다', '공유된 연봉 결과'],
    'src/app/calc/samsung-bonus/Client.tsx': ['DS부문 영업이익 (조원)', 'avg-result-title'],
  },
};

for (const [script, files] of Object.entries(LABELS)) {
  test(`${script}: every label it looks for is still on the page`, () => {
    const code = read(script);
    for (const [file, labels] of Object.entries(files)) {
      const source = read(file);
      for (const label of labels) {
        assert.ok(code.includes(label), `"${label}" 은 ${script} 가 더 이상 찾지 않습니다. 이 목록에서 지우세요.`);
        assert.ok(source.includes(label), `${file} 에 "${label}" 이 없습니다. 문구를 바꿨다면 ${script} 와 이 목록도 같은 커밋에서 고치세요.`);
      }
    }
  });
}

test('money-check QA expects no analytics event, because trackEvent is off outside the live site', () => {
  assert.match(read('src/lib/analytics.ts'), /if \(!canRequestLiveAds\(\)\) return;/);
  assert.match(read('scripts/qa-money-check.mjs'), /assert\.deepEqual\(await page\.evaluate\(\(\) => window\.__qaEvents\), \[\]/);
});

test('failing browser cases name their cause', () => {
  const record = (text, assessment) => ({ text, assessment });
  const ok = record('통과', { pass: true, status: 'pass' });
  const bad = n => record(`글자 ${n}`, { pass: false, status: 'unassessed', reason: 'generated-pseudo-paint' });
  const low = record('흐린 글자', { pass: false, status: 'fail', reason: 'contrast-below-threshold' });
  assert.equal(failingTextSummary({ records: [ok, bad(1), low] }, 'unassessed'), '"글자 1" (generated-pseudo-paint)');
  assert.match(failingTextSummary({ records: [bad(1), bad(2), bad(3), bad(4), ok] }, 'unassessed'), /글자 3.* and 1 more$/);
  // Unjudged texts listed first must not hide the measured failure.
  assert.equal(failingTextSummary({ records: [bad(1), bad(2), bad(3), low] }, 'failed'), '"흐린 글자" (contrast-below-threshold)');
  assert.deepEqual(caseFailureNotes({ errors: ['boom'] }), ['boom']);
  assert.deepEqual(caseFailureNotes({
    errors: [], expectedControls: [{}], unvisited: [{ label: '저장', tag: 'button' }],
    focus: [{ label: '계산', assessment: { pass: false, status: 'fail', reason: 'indicator-clipped-or-obscured' } }, { label: 'x', assessment: { pass: true } }],
    text: [], relationships: [{ found: false, reference: 'help' }, { found: true, reference: 'ok' }],
  }), ['not reached by Tab: "저장"', 'focus "계산": indicator-clipped-or-obscured', 'missing aria-describedby target: help']);
  assert.equal(caseFailureNotes({ errors: ['1', '2', '3', '4', '5', '6', '7'] }).at(-1), 'and 2 more');
});

test('a focus run that fails outside the page cases names the cause', () => {
  const summary = { errors: [], forcedColors: { samples: [] }, forbiddenRequests: [], externalResponses: [] };
  assert.deepEqual(runFailureNotes(summary), []);
  assert.deepEqual(runFailureNotes({ errors: ['boom'],
    forcedColors: { samples: [{ route: '/contact', width: 390, reached: false, passed: false }, { route: '/ok', width: 1280, reached: true, passed: true },
      { route: '/table', width: 1280, reached: true, passed: false, record: { assessment: { status: 'fail', reason: 'low-contrast' } } }] },
    forbiddenRequests: [{ route: '/a', method: 'GET', origin: 'https://example.com', path: '/x' }], externalResponses: [{ route: '/a', status: 200 }],
  }), ['boom', 'forced colors 390 /contact: target not reached by Tab', 'forced colors 1280 /table: low-contrast',
    'forbidden request on /a: GET https://example.com/x', 'external response on /a: HTTP 200']);
});

test('a failed quality run prints the page, the link or the sitemap cause', () => {
  const counts = { issuePages: 1, unresolvedLinkOccurrences: 3, sitemapDuplicatePaths: 1, sitemapQueryEntries: 2 };
  const ledger = { counts, records: [{ path: '/ok', issues: [] }, { path: '/bad', issues: ['canonical-not-self', 'jsonld-parse-error'] }],
    unresolvedLinks: [{ source: '/ok', target: '/gone', kind: 'unresolved-page', occurrences: 2 }, { source: '/bad', kind: 'invalid-url', occurrences: 1 }] };
  assert.equal(qualityFailed(ledger), true);
  assert.deepEqual(qualityFailureLines(ledger), [
    '  issue: /bad (canonical-not-self, jsonld-parse-error)',
    '  unresolved-page: /ok -> /gone (x2)', '  invalid-url: /bad -> (invalid URL) (x1)',
    '  sitemap: 1 duplicate paths', '  sitemap: 2 URLs with a query string']);
  assert.match(qualityFailureLines(ledger, 0)[0], /1 more/);
  assert.deepEqual(qualityFailureLines({ counts: {}, records: [{ path: '/ok', issues: [] }], unresolvedLinks: [] }), []);
});
