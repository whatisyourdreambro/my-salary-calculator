// /widget/bonus — 블로그 임베드용 성과급 세후 실수령 계산기 (edge Route Handler).
//
// 계산 단일 소스: src/lib/bonusTaxCalc.calcBonusNet (연간 결정세액 차이 모델 — 요율·산식 재구현 금지).
// calcBonusNet(s, b).totalDeductions 는 순수 한계차 G(s+b) − G(s) 로 텔레스코핑됨을
// 수치 검증(오차 ≤1원 2026-08-25, 2026-09-25 A18 엔진 교체 후 ≤3원(연봉 500만~2억 × 성과급 100만~2억 격자 실측) — 항목별 원 단위 반올림) — 연소득 축 1D 공제 그리드만 인라인하면
// 위젯 JS 는 보간·차감만 수행한다(외부 요청 0회, 산식 중복 0).
//
// 회사별 지급률(OPI/PS 시나리오)은 다루지 않는다 — 제네릭 성과급 세후 계산 전용.
// (회사별은 /calc/*-bonus 본편이 담당 — docs/serp-strategy-2026.md "Client.tsx 수정 금지")
// 요율·연도 표기는 현행 요율 포인터(src/config/currentRates.ts)를 따른다 — calcBonusNet 기본 요율과 같은
// 포인터라 1/1 전환 때 공제 그리드와 '2026 성과급'·'2026년 세법' 표기가 함께 바뀐다 (2026-09-25 N3).
import { calcBonusNet } from "@/lib/bonusTaxCalc";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import { WIDGET_HEADERS, widgetShell } from "../shared";

export const dynamic = "force-static";


// 연소득(연봉+성과급 합산) 축 그리드: 0 ~ 4억, 10만원 스텝.
// 기준점 0 — 하한을 1,200만으로 두면 그 미만 연소득에서 공제가 0 으로 눌려
// 저소득 구간 세후가 과대 표기된다 (2026-08 점검에서 수정: 500만+600만 케이스
// 공제 749,363원이 0 으로 나오던 버그). 기준점 0 텔레스코핑은 수치 검증 완료(오차 ≤1원).
const GRID_MIN = 0;
const GRID_MAX = 400_000_000;
// 10만원 스텝 — 근로소득세액공제 한도가 7,000만~7,032만·1억 2,000만~1억 2,060만에서 가파르게 꺾여
// 100만원 스텝은 그 구간 공제를 최대 12.9만원 틀리게 보였다. 10만원 스텝의 최대 오차는 약 8,800원
// (연 7,032만에서, 2026-12-25 실측, 0~4억 1만원 간격). 연말정산 위젯도 같은 이유로 10만원 스텝이다.
const GRID_STEP = 100_000;

/** G(x) = 연소득 x 에서의 누적 공제(기준점 0 대비) — calcBonusNet 로만 계산 */
function buildDeductionGrid(): number[] {
  const grid: number[] = [];
  for (let x = GRID_MIN; x <= GRID_MAX; x += GRID_STEP) {
    grid.push(x <= 0 ? 0 : Math.round(calcBonusNet(0, x).totalDeductions));
  }
  return grid;
}

function buildHtml(): string {
  const gridJson = JSON.stringify(buildDeductionGrid());
  return widgetShell({
    title: `${CURRENT_RATES_YEAR} 성과급 실수령액 계산기 — 머니샐러리`,
    bodyHtml: `  <p class="title">🎁 ${CURRENT_RATES_YEAR} 성과급 <span>세후 실수령</span> 계산기</p>
  <div class="row">
    <label for="salary">연봉</label>
    <input id="salary" type="text" data-number-input="grouped" role="spinbutton" inputmode="decimal" min="500" max="20000" step="100" value="5,000">
    <span class="unit">만원</span>
  </div>
  <div class="row">
    <label for="bonus">성과급</label>
    <input id="bonus" type="text" data-number-input="grouped" role="spinbutton" inputmode="decimal" min="0" max="20000" step="50" value="1,000">
    <span class="unit">만원</span>
  </div>
  <div class="result">
    <span class="label">성과급 세후 수령액</span>
    <span class="value" id="net">—</span>
  </div>
  <div class="result minor">
    <span class="label">공제 합계(추정)</span>
    <span class="value" id="ded">—</span>
  </div>
  <p class="note">${CURRENT_RATES_YEAR}년 세법 기준 추정치입니다. 성과급을 연봉에 합산한 연간 세액(근로소득세액공제 포함)과 4대보험 증가분을 공제로 반영합니다.</p>`,
    script: `(function () {
  var G = ${gridJson};
  var MIN = ${GRID_MIN}, MAX = ${GRID_MAX}, STEP = ${GRID_STEP};
  var salary = document.getElementById("salary");
  var bonus = document.getElementById("bonus");
  var net = document.getElementById("net");
  var ded = document.getElementById("ded");
  function gOf(x) {
    if (x <= MIN) return 0;
    var idx = (x - MIN) / STEP;
    if (idx >= G.length - 1) return G[G.length - 1];
    var lo = Math.floor(idx), hi = Math.ceil(idx), t = idx - lo;
    return G[lo] + (G[hi] - G[lo]) * t;
  }
  function render() {
    var s = parseFloat(salary.value.replace(/,/g, "")) * 10000;
    var b = parseFloat(bonus.value.replace(/,/g, "")) * 10000;
    if (!isFinite(s) || s <= 0 || !isFinite(b) || b < 0) { net.textContent = "—"; ded.textContent = "—"; return; }
    if (s + b > MAX) {
      net.innerHTML = "<small>합산 4억 초과는 아래 버튼으로</small>"; ded.textContent = "—"; return;
    }
    var deductions = Math.max(0, gOf(s + b) - gOf(s));
    var netWon = Math.max(0, b - deductions);
    net.innerHTML = Math.round(netWon / 10000).toLocaleString("ko-KR") + "<small>만원</small>";
    ded.innerHTML = Math.round(deductions / 10000).toLocaleString("ko-KR") + "<small>만원</small>";
  }
  bindGroupedNumberInput(salary, render);
  bindGroupedNumberInput(bonus, render);
  render();
})();`,
    ctaHref: "/tools/finance/bonus",
    ctaLabel: "성과급 상세 공제 추정하기 →",
  });
}

// 그리드(4,001회 세법 계산)와 HTML 은 배포 단위 상수 — 요청마다 재계산하지 않도록
// 모듈 스코프에서 1회 생성 (엣지 CPU 예산 보호).
const WIDGET_HTML = buildHtml();

export async function GET() {
  return new Response(WIDGET_HTML, { headers: WIDGET_HEADERS });
}
