// /guides/bonus-1eok-net-payment-2026 의 마지막 광고 아래 — 성과급 1억원에서 무엇이 얼마나 빠지는지 항목별 표와 질문 둘 (2026-12-26).
// 본문에 두면 글이 길어져 글 끝의 광고 셋이 최대 549px 내려간다(모든 폭 실측). 숫자는 bonusNetFigures2026.ts 에서만 온다.
import { PENSION_BASE_2026 } from "@/lib/taxConstants2026";
import { bracketRateOf, EOK_MAIN, EOK_SALARY_ONLY, EOK_WITH_BONUS, manwon, PENSION_LABEL, RATE_LABEL, ratio, won } from "./bonusNetFigures2026";

const BONUS_EOK_BREAKDOWN = `
<h2>연봉 7,000만원 + 성과급 1억, 무엇이 얼마나 빠지나</h2>
<p>성과급 1억원에서 약 ${manwon(EOK_MAIN.totalDeductions)}이 빠지고 세후 약 ${manwon(EOK_MAIN.net)}(${ratio(EOK_MAIN.net, EOK_MAIN.gross)})이 남습니다. 소득세는 '연봉만 받았을 때의 연간 결정세액'과 '성과급까지 합친 연간 결정세액'의 차이로 계산합니다. 연말정산에서 실제로 확정되는 방식과 같습니다.</p>
<div class="overflow-x-auto"><table class="w-full text-sm">
<thead><tr><th>항목</th><th>금액(2026년)</th><th>계산 근거</th></tr></thead>
<tbody>
<tr><td>소득세 증가분</td><td>${won(EOK_MAIN.incomeTaxDelta)}원</td><td>연간 결정세액 ${won(EOK_SALARY_ONLY.decidedTax)}원 → ${won(EOK_WITH_BONUS.decidedTax)}원</td></tr>
<tr><td>지방소득세</td><td>${won(EOK_MAIN.localTaxDelta)}원</td><td>소득세 증가분의 ${RATE_LABEL.local}</td></tr>
<tr><td>국민연금</td><td>${won(EOK_MAIN.pensionDelta)}원</td><td>연 상한 ${PENSION_LABEL.maxAnnual}까지 남은 ${manwon(PENSION_BASE_2026.MAX_ANNUAL - 70_000_000)} × ${RATE_LABEL.pension}</td></tr>
<tr><td>건강보험·장기요양</td><td>${won(EOK_MAIN.healthDelta)}원</td><td>1억 × ${RATE_LABEL.health} × (1 + ${RATE_LABEL.ltcRatio})</td></tr>
<tr><td>고용보험</td><td>${won(EOK_MAIN.empInsDelta)}원</td><td>1억 × ${RATE_LABEL.employment}</td></tr>
<tr><td><strong>합계</strong></td><td><strong>${won(EOK_MAIN.totalDeductions)}원</strong></td><td>성과급의 ${ratio(EOK_MAIN.totalDeductions, EOK_MAIN.gross)}</td></tr>
<tr><td><strong>세후 성과급</strong></td><td><strong>${won(EOK_MAIN.net)}원</strong></td><td>1억 − 합계</td></tr>
</tbody>
</table></div>
<p>연봉만 받을 때 과세표준은 약 ${manwon(EOK_SALARY_ONLY.taxBase)}으로 ${bracketRateOf(EOK_SALARY_ONLY.taxBase)} 구간입니다. 성과급까지 더하면 과세표준이 약 ${manwon(EOK_WITH_BONUS.taxBase)}이 되어 ${bracketRateOf(EOK_WITH_BONUS.taxBase)} 구간에 들어갑니다. 성과급 1억원은 15%·24%·35% 구간에 나뉘어 과세되므로 세금 부담률은 35%보다 낮습니다. 국민연금은 기준소득월액 상한(월 ${PENSION_LABEL.max}, 연 ${PENSION_LABEL.maxAnnual})까지만 붙어, 연봉이 이 상한을 넘으면 성과급을 받아도 더 늘지 않습니다.</p>

<ul>
<li><strong>Q. 성과급은 따로 떼어 분리과세하나요?</strong> — 아닙니다. 성과급·상여는 근로소득이라(소득세법 제20조) 그해 연봉과 합산합니다. 인센티브·격려금처럼 이름이 달라도 근로의 대가로 받은 돈이면 같습니다.</li>
<li><strong>Q. 건강보험료는 성과급 받을 때 바로 떼나요?</strong> — 보통은 아닙니다. 성과급분은 이듬해 4월 건강보험료 정산에 반영되는 경우가 많고, 성과급 1억원이면 근로자 몫 건강보험·장기요양보험료는 약 ${manwon(EOK_MAIN.healthDelta)}입니다.</li>
</ul>
`;

export const guideSupplementsBonusEok: Record<string, string> = { "bonus-1eok-net-payment-2026": BONUS_EOK_BREAKDOWN };
