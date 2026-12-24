// /widget/year-end-tax — 블로그 임베드용 연말정산 환급 계산기 (edge Route Handler).
//
// widget/salary 패턴 복제 (2026-08-23 위젯 2호): 루트 레이아웃 우회 자가완결
// HTML + 헤더 직접 세팅(정본) + "그리드 사전계산 → 인라인 → 보간".
//
// 축소판 성립 근거: 표준 가정(본인 1인 기본공제, 4대보험은 총급여에서 요율로
// 자동 산출, 그 외 공제 0)을 두면 결정세액이 총급여만의 함수가 된다 —
// 결정세액 1D 그리드를 인라인하고, 환급 = 기납부세액 − 결정세액(보간)만
// 클라이언트에서 뺄셈. 그리드 값은 엔진(calculateYearEndTax)이 두 방식 중 낮은 쪽으로 고른
// 결정세액이다 — 건강·장기요양·고용보험료 특별소득공제(소득세법 §52) 방식과, 그 공제 없이
// 표준세액공제 연 13만원(§59의4⑨1)을 받는 방식(국민연금 공제는 두 방식 모두). 2026 상수로는
// 총급여 3,040만원 이하 그리드 점이 표준세액공제 쪽, 3,050만원부터 보험료 공제 쪽이다.
// 그래서 note·/embed 설명은 '4대보험만 반영'이라 쓰지 않는다(2026-11-02 OF3 C4).
// 결과는 "기본 공제만 반영한 보수적 추정"으로 프레이밍
// (카드·연금저축 등 입력 시 실제 환급은 이보다 늘어남 → 본편 CTA).
// ★가정 문구와 계산 로직 일치 유지 — 아래 상수 변경 시 note 문구도 함께.

import {
  calculateYearEndTax,
  deriveAnnualSocialInsurance2026,
} from "@/lib/yearEndTaxCalculator";
import { WIDGET_CSP, WIDGET_REFERRER_SCRIPT, WIDGET_NUMBER_INPUT_SCRIPT } from "../shared";

export const dynamic = "force-static";


// 총급여 그리드: 1,200만 ~ 2억, 10만원 스텝 (결정세액은 구간 선형보간).
// 2026-11-18 N2-app-data-pages-06(app-data-pages-b05-M02): 종전 100만원 스텝은 근로소득세액공제 한도가 가파르게 꺾이는
// 7,000만~7,100만·1억 2,000만~1억 2,100만 구간을 뭉개 결정세액을 최대 10~12만원 적게(환급은 많게) 보였다.
// 10만원 스텝이면 1만원 단위 입력 전 구간의 보간 오차가 최대 8,000원(7,032만 꺾임점)이고, 인라인 JSON 은 약 15.7KB 다.
const GRID_MIN = 12_000_000;
const GRID_MAX = 200_000_000;
const GRID_STEP = 100_000;

function buildGrid(): number[] {
  const grid: number[] = [];
  for (let s = GRID_MIN; s <= GRID_MAX; s += GRID_STEP) {
    // 표준 가정 하 연간 4대보험(근로자 부담분) — 연말정산 엔진·계산기와 같은 헬퍼
    // (국민연금 상·하한 1~6월 637만/40만, 7~12월 659만/41만 — 2026-11-18 N2-lib-08 C)
    const ins = deriveAnnualSocialInsurance2026(s);
    const r = calculateYearEndTax({
      grossSalary: s,
      prepaidTax: 0,
      ...ins,
      dependents: 1,
      disabledDependents: 0,
      seniorDependents: 0,
      housingSubscription: 0,
      mortgageInterest: 0,
      creditCard: 0,
      debitCardAndCash: 0,
      traditionalMarket: 0,
      publicTransport: 0,
      children: 0,
      childTaxCreditEligibleChildren: 0,
      birthsOrAdoptions: 0,
      pensionSavings: 0,
      irp: 0,
      lifeInsurance: 0,
      medicalExpenses: 0,
      educationExpenses: 0,
      donation: 0,
      monthlyRent: 0,
    });
    grid.push(Math.round(r.determinedTax));
  }
  return grid;
}

function buildHtml(): string {
  const gridJson = JSON.stringify(buildGrid());

  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>2026 연말정산 환급 계산기 — 머니샐러리</title>
<style>
  :root {
    --bg: #ffffff; --card: #f4f6f9; --text: #0a1829; --sub: #5b6b82;
    --accent: #0145F2; --minus: #d13636; --border: #e2e8f0;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --bg: #0f172a; --card: #1e293b; --text: #f1f5f9; --sub: #94a3b8;
      --accent: #5b8bff; --minus: #ff7b7b; --border: #334155;
    }
  }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { background: var(--bg); }
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo",
      "Malgun Gothic", "Segoe UI", sans-serif;
    color: var(--text); padding: 16px; font-size: 14px;
  }
  .title { font-size: 15px; font-weight: 800; margin-bottom: 12px; }
  .title span { color: var(--accent); }
  .row { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
  label { font-weight: 700; font-size: 13px; color: var(--sub); white-space: nowrap; width: 74px; }
  input[data-number-input="grouped"] {
    flex: 1; min-width: 0; padding: 10px 12px; font-size: 16px; font-weight: 700;
    border: 1px solid var(--border); border-radius: 10px;
    background: var(--bg); color: var(--text); outline: none;
  }
  input[data-number-input="grouped"]:focus { border-color: var(--accent); }
  .unit { font-weight: 700; color: var(--sub); font-size: 13px; }
  .result {
    background: var(--card); border-radius: 12px; padding: 14px 16px;
    display: flex; align-items: baseline; justify-content: space-between;
    gap: 8px; flex-wrap: wrap; margin: 12px 0 10px;
  }
  .result .label { font-size: 13px; font-weight: 700; color: var(--sub); }
  .result .value { font-size: 22px; font-weight: 900; color: var(--accent); }
  .result .value.minus { color: var(--minus); }
  .result .value small { font-size: 13px; font-weight: 700; }
  .note { font-size: 11px; color: var(--sub); line-height: 1.5; margin-bottom: 10px; }
  .cta {
    display: block; text-align: center; padding: 10px 12px;
    background: var(--accent); color: #fff; font-weight: 800; font-size: 13px;
    border-radius: 10px; text-decoration: none;
  }
  /* 다크 모드 강조색 #5b8bff 위 흰 13px 글자는 3.19:1 — 짙은 글자로 5.63:1 (WCAG AA 4.5:1, 2026-11-18 N2-app-data-pages-06) */
  @media (prefers-color-scheme: dark) { .cta { color: #0f172a; } }
  .brand { margin-top: 8px; text-align: center; font-size: 11px; }
  .brand a { color: var(--sub); text-decoration: none; font-weight: 700; }
</style>
</head>
<body>
  <p class="title">🧾 2026 연말정산 <span>환급</span> 계산기</p>
  <div class="row">
    <label for="salary">연간 총급여</label>
    <input id="salary" type="text" data-number-input="grouped" role="spinbutton" inputmode="decimal" min="1200" max="20000" step="100" value="5,000">
    <span class="unit">만원</span>
  </div>
  <div class="row">
    <label for="prepaid">기납부세액</label>
    <input id="prepaid" type="text" data-number-input="grouped" role="spinbutton" inputmode="decimal" min="0" step="10" placeholder="월급 소득세×12">
    <span class="unit">만원</span>
  </div>
  <div class="result">
    <span class="label" id="resLabel">올해 결정세액(추정)</span>
    <span class="value" id="res">—</span>
  </div>
  <p class="note">2026년 귀속 · 본인 1인 공제 반영한 보수적 추정 — 공제 요건과 결정세액에 따라 실제 환급액은 달라질 수 있습니다. 지방소득세(소득세의 10%)는 별도.</p>
  <a class="cta" href="https://www.moneysalary.com/year-end-tax?utm_source=widget&amp;utm_medium=iframe" target="_blank" rel="noopener">추가 공제 넣고 예상액 비교하기 →</a>
  <p class="brand"><a href="https://www.moneysalary.com/year-end-tax?utm_source=widget&amp;utm_medium=iframe" target="_blank" rel="noopener">by 머니샐러리</a></p>
<script>
${WIDGET_NUMBER_INPUT_SCRIPT}
(function () {
  var GRID = ${gridJson};
  var MIN = ${GRID_MIN}, MAX = ${GRID_MAX}, STEP = ${GRID_STEP};
  var salaryEl = document.getElementById("salary");
  var prepaidEl = document.getElementById("prepaid");
  var out = document.getElementById("res");
  var lab = document.getElementById("resLabel");
  function taxOf(annualWon) {
    var idx = (annualWon - MIN) / STEP;
    if (idx <= 0) return GRID[0] * (annualWon / MIN);
    if (idx >= GRID.length - 1) return GRID[GRID.length - 1];
    var lo = Math.floor(idx), hi = Math.ceil(idx), t = idx - lo;
    return GRID[lo] + (GRID[hi] - GRID[lo]) * t;
  }
  function fmtMan(won) { return Math.round(won / 10000).toLocaleString("ko-KR"); }
  function render() {
    var manwon = parseFloat(salaryEl.value.replace(/,/g, ""));
    // 계산하지 않는 상태(빈 칸·0 이하·2억 초과)에서는 직전 결과의 '예상 추가 납부'·빨간 값을 남기지 않는다
    if (!isFinite(manwon) || manwon <= 0) { lab.textContent = "올해 결정세액(추정)"; out.className = "value"; out.textContent = "—"; return; }
    if (manwon * 10000 > MAX) {
      lab.textContent = "올해 결정세액(추정)";
      out.className = "value";
      out.innerHTML = "<small>2억 초과는 아래 버튼으로</small>";
      return;
    }
    var tax = taxOf(manwon * 10000);
    var prepaidMan = parseFloat(prepaidEl.value.replace(/,/g, ""));
    if (prepaidMan < 0) {
      lab.textContent = "기납부세액은 0 이상 입력";
      out.className = "value";
      out.textContent = "—";
      return;
    }
    if (!isFinite(prepaidMan)) {
      lab.textContent = "올해 결정세액(추정)";
      out.className = "value";
      out.innerHTML = "약 " + fmtMan(tax) + "<small>만원</small>";
      return;
    }
    var refund = prepaidMan * 10000 - tax;
    if (refund >= 0) {
      lab.textContent = "예상 환급액";
      out.className = "value";
      out.innerHTML = "+" + fmtMan(refund) + "<small>만원</small>";
    } else {
      lab.textContent = "예상 추가 납부";
      out.className = "value minus";
      out.innerHTML = "-" + fmtMan(-refund) + "<small>만원</small>";
    }
  }
  bindGroupedNumberInput(salaryEl, render);
  bindGroupedNumberInput(prepaidEl, render);
  render();
})();
</script>
<script>${WIDGET_REFERRER_SCRIPT}</script>
</body>
</html>`;
}

// 요청마다 1,881개 결정세액 계산 + 템플릿 조립을 반복하지 않도록 isolate 당 1회만 생성
// (2026-09-23 Worker CPU 10ms 한도 대응). 배포 시에만 바뀌는 내용이라 안전.
const WIDGET_HTML = buildHtml();

export async function GET() {
  return new Response(WIDGET_HTML, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": WIDGET_CSP,
      "X-Robots-Tag": "noindex, nofollow",
      "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400",
    },
  });
}
