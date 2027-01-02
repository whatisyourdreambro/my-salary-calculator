// 2026년 요율로 고정한 성과급 글 다섯 편의 마지막 광고 아래 — '2027년에 받으면' (2027-01-02).
// 2027년 1월에 받는 성과급은 2027년 보험료율로 셈한다. 본문의 표는 2026년 그대로 두고, 여기서 같은 보기를 두 해로 견준다.
// 숫자는 모두 계산기와 같은 엔진(calcBonusNet)에서 온다 — 2026년은 bonusNet2026, 2027년은 INSURANCE_RATES_2027 을 넘긴다. 손으로 적은 금액은 없다.
// 소득세율(소득세법 제55조)과 근로소득공제·근로소득세액공제는 두 해가 같다. 국민연금을 매기는 소득의 상한은 2027년 6월까지 그대로다
// (7월 새 상한이 고시되면 셋째·넷째 표를 다시 본다). 건강보험료 월 상한은 taxConstants2027.ts HEALTH_PREMIUM_LIMITS_2027.
import { calcBonusNet, type BonusNetResult } from "@/lib/bonusTaxCalc";
import { rateLabels } from "@/config/currentRates";
import { HEALTH_PREMIUM_LIMITS_2027, INSURANCE_RATES_2027 } from "@/lib/taxConstants2027";
import { PENSION_BASE_2026 } from "@/lib/taxConstants2026";
import { bonusNet2026, manwon, PENSION_LABEL, RATE_LABEL, won } from "./bonusNetFigures2026";

/** 성과급 세후 — 2027년 요율, 추가 세액공제 가정 0 */
export const bonusNet2027 = (salary: number, bonus: number): BonusNetResult => calcBonusNet(salary, bonus, 0, true, INSURANCE_RATES_2027);

const R27 = rateLabels(INSURANCE_RATES_2027);
/** 장기요양은 고시와 같은 자릿수(13.90%)로 */
const CARE_2027 = `${(INSURANCE_RATES_2027.LONG_TERM_CARE_RATIO * 100).toFixed(2)}%`;
const RATES = {
  pension: `국민연금 ${RATE_LABEL.pension} → ${R27.pension}`,
  care: `장기요양은 건강보험료의 ${RATE_LABEL.ltcRatio} → ${CARE_2027}`,
  employment: `고용보험 ${RATE_LABEL.employment} → ${R27.employment}`,
};

/** 2026년보다 얼마나 늘거나 주나 — 원 단위, 부호를 붙여 */
const change = (before: number, after: number): string => {
  const d = Math.round(after) - Math.round(before);
  return d === 0 ? "0" : `${d > 0 ? "+" : "−"}${won(Math.abs(d))}`;
};
const table = (head: readonly string[], rows: readonly (readonly string[])[]): string => `<div class="overflow-x-auto"><table class="w-full text-sm">
<thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead>
<tbody>
${rows.map((r) => `<tr>${r.map((c, i) => `<td>${i === r.length - 1 ? `<strong>${c}</strong>` : c}</td>`).join("")}</tr>`).join("\n")}
</tbody>
</table></div>`;
const CALC = '<p>내 연봉과 성과급으로는 <a href="/tools/finance/bonus">성과급 세금 계산기</a>가 2027년 요율로 셈합니다.</p>';

// ── 성과급 1억~13억 글 — 연봉 1억원
const EOK = [1, 3, 5, 10].map((eok) => ({ eok, a: bonusNet2026(100_000_000, eok * 100_000_000), b: bonusNet2027(100_000_000, eok * 100_000_000) }));
const eok = `
<h2>2027년에 받으면</h2>
<p>위 표는 모두 2026년 요율로 계산했습니다. 2027년에도 소득세율은 같고 보험료율이 올랐습니다(${RATES.care}, ${RATES.employment}). 연봉 1억원은 국민연금 상한(연 ${PENSION_LABEL.maxAnnual})을 넘어, 성과급에는 국민연금이 더 붙지 않습니다.</p>
${table(["성과급(연봉 1억원)", "2026년 세후(원)", "2027년 세후(원)", "차이(원)"], EOK.map(({ eok: e, a, b }) => [`${e}억원`, won(a.net), won(b.net), change(a.net, b.net)]))}
${CALC}
`;

// ── 성과급 5,000만원 글 — 연봉별
const FIVE = [40_000_000, 60_000_000, 80_000_000, 100_000_000].map((salary) => ({ salary, a: bonusNet2026(salary, 50_000_000), b: bonusNet2027(salary, 50_000_000) }));
const five = `
<h2>2027년에 받으면</h2>
<p>위 표는 모두 2026년 요율로 계산했습니다. 2027년에도 소득세율은 같고 보험료율이 올랐습니다(${RATES.pension}, ${RATES.care}, ${RATES.employment}). 성과급 5,000만원을 받을 때 남는 돈은 이렇게 달라집니다.</p>
${table(["연봉", "2026년 세후(원)", "2027년 세후(원)", "차이(원)"], FIVE.map(({ salary, a, b }) => [manwon(salary), won(a.net), won(b.net), change(a.net, b.net)]))}
<p>연봉이 국민연금 상한(연 ${PENSION_LABEL.maxAnnual})을 넘으면 차이가 거의 없습니다. 성과급에는 국민연금이 더 붙지 않고, 오른 보험료만큼 소득에서 더 빼 주어 세금이 조금 줄기 때문입니다.</p>
${CALC}
`;

// ── 성과급 건강보험료 글 — 금액별 본인 몫(엔진의 건강·장기요양 증가분)
const HEALTH = [10_000_000, 30_000_000, 50_000_000, 100_000_000].map((bonus) => ({ bonus, a: bonusNet2026(60_000_000, bonus).healthDelta, b: bonusNet2027(60_000_000, bonus).healthDelta }));
const health = `
<h2>2027년에 받으면</h2>
<p>건강보험료율 ${R27.healthTotal}(본인 ${R27.health})는 2027년에도 같고 장기요양보험료만 올랐습니다(건강보험료의 ${RATE_LABEL.ltcRatio} → ${CARE_2027}). 성과급에 붙는 본인 몫은 이렇게 달라집니다.</p>
${table(["성과급", "2026년 본인 몫(원)", "2027년 본인 몫(원)", "차이(원)"], HEALTH.map(({ bonus, a, b }) => [manwon(bonus), won(a), won(b), change(a, b)]))}
<p>2027년에 받은 성과급분은 보통 2028년 4월 정산에서 고지됩니다. 2027년 월 보험료 상한은 회사 몫을 합쳐 ${won(HEALTH_PREMIUM_LIMITS_2027.MONTHLY_CAP_TOTAL)}원, 본인 몫 ${won(HEALTH_PREMIUM_LIMITS_2027.MONTHLY_CAP_TOTAL / 2)}원입니다(<a href="https://www.law.go.kr/행정규칙/월별건강보험료액의상한과하한에관한고시" target="_blank" rel="noopener noreferrer">보건복지부고시 제2026-280호</a>). 월급에 붙는 보험료는 <a href="/health-insurance-fee-2026">건강보험료 계산기</a>에서 2027년 요율로 계산합니다.</p>
`;

// ── 4대보험 상한 글 — 성과급 1억원의 4대보험 본인 추가분
const insuranceOf = (r: BonusNetResult) => r.pensionDelta + r.healthDelta + r.empInsDelta;
const CEILING = [50_000_000, 70_000_000, PENSION_BASE_2026.MAX_ANNUAL, 120_000_000].map((salary) => ({ salary, a: insuranceOf(bonusNet2026(salary, 100_000_000)), b: insuranceOf(bonusNet2027(salary, 100_000_000)) }));
const ceiling = `
<h2>2027년에 성과급 1억원을 받으면</h2>
<p>본문의 표와 같은 보기를 2027년 요율로 다시 계산했습니다. 성과급 때문에 본인이 더 내는 4대보험료입니다.</p>
${table(["연봉", "2026년(원)", "2027년(원)", "차이(원)"], CEILING.map(({ salary, a, b }) => [manwon(salary), won(a), won(b), change(a, b)]))}
<p>연봉이 국민연금 상한(연 ${PENSION_LABEL.maxAnnual}) 이상이면 건강보험·장기요양과 고용보험만 늘어 금액이 같습니다.</p>
`;

// ── 소득세율 8단계 글 — 세율은 같고 공제되는 보험료만 달라진다
const BRACKET = ([[60_000_000, 10_000_000], [60_000_000, 50_000_000], [70_000_000, 100_000_000], [100_000_000, 100_000_000]] as const).map(([salary, bonus]) => ({ salary, bonus, a: bonusNet2026(salary, bonus), b: bonusNet2027(salary, bonus) }));
const taxOf = (r: BonusNetResult) => r.incomeTaxDelta + r.localTaxDelta;
const bracket = `
<h2>2027년에 받으면</h2>
<p>위 세율표와 누진공제는 2027년에 버는 소득에도 그대로 씁니다(소득세법 제55조). 달라지는 것은 소득에서 빼 주는 보험료입니다. 보험료율이 올라(${RATES.pension}, ${RATES.care}, ${RATES.employment}) 과세표준이 조금 낮아지고, 성과급에 붙는 세금도 조금 줄어듭니다.</p>
${table(["연봉 + 성과급", "2026년 세금(원)", "2027년 세금(원)", "차이(원)"], BRACKET.map(({ salary, bonus, a, b }) => [`${manwon(salary)} + ${manwon(bonus)}`, won(taxOf(a)), won(taxOf(b)), change(taxOf(a), taxOf(b))]))}
<p>성과급 몫의 소득세와 지방소득세입니다. 세금은 줄지만 보험료를 더 내므로 통장에 남는 돈은 2026년보다 조금 적습니다. 연봉 6,000만원에 성과급 5,000만원이면 ${won(BRACKET[1].a.net - BRACKET[1].b.net)}원 덜 남습니다.</p>
${CALC}
`;

export const guideSupplementsBonus2027: Record<string, string> = {
  "bonus-1eok-net-payment-2026": eok,
  "bonus-5000-net-payment-2026": five,
  "bonus-health-4-percent-2026": health,
  "four-insurance-ceiling-summary-2026": ceiling,
  "income-tax-8-step-bracket-2026": bracket,
};
