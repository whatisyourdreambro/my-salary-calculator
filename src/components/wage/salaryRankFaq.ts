// /fun/salary-rank 의 질문과 답 — 화면(광고 아래)과 FAQPage 구조화 데이터가 같은 글을 쓴다. 숫자는 모두 자료에서 셈한다.
import { OVER_100M_PERCENT_2024, PEER_AGES } from "@/data/officialWageCurve.generated";
import { NON_TAXABLE_MEAL_MANWON, OFFICIAL_WAGE_STATS, grossTopPercent, salaryTopPercent, topPercentLabel } from "@/data/officialWageStats";
import { formatManwonKorean as won } from "@/lib/manwonFormat";
import { peopleKorean } from "@/lib/salaryRankText";
import type { FaqItem } from "@/lib/structuredData";
import { monthlyPayAtTop } from "@/lib/wageCurve";

const { year, filers, meanManwon, medianManwon, over100m } = OFFICIAL_WAGE_STATS;
const bySalary = (annual: number) => `상위 ${topPercentLabel(salaryTopPercent(annual))}`;
const byGross = (gross: number) => `상위 ${topPercentLabel(grossTopPercent(gross))}`;

/** 나이대 안에서 상위 몇 % 에 드는 한 달 보수(만원, 10만원 단위로 반올림) — 맨 위 구간 안이면 null */
export function peerMonthlyAtTop(ageBand: string, topPercent: number): number | null {
  const shares = PEER_AGES.find(([, band]) => band === ageBand)![6];
  const monthly = monthlyPayAtTop(shares, topPercent);
  return monthly === null ? null : Math.round(monthly / 10) * 10;
}
const peerTop10 = (ageBand: string) => {
  const monthly = peerMonthlyAtTop(ageBand, 10)!;
  return `${ageBand}는 세전 월 약 ${won(monthly)}(열두 달이면 ${won(monthly * 12)})`;
};

export const SALARY_RANK_FAQ: FaqItem[] = [
  {
    question: "연봉 5,000만원은 상위 몇 %인가요?",
    answer: `${bySalary(5_000)}입니다(국세청 ${year}년 귀속). 식대 월 20만원을 뺀 총급여 ${won(5_000 - NON_TAXABLE_MEAL_MANWON)}으로 견준 값입니다. 식대 없이 모두 과세되는 연봉이면 ${byGross(5_000)}입니다.`,
  },
  {
    question: "연봉 1억원은 상위 몇 %인가요?",
    answer: `${bySalary(10_000)}입니다(식대 월 20만원을 뺀 총급여 ${won(10_000 - NON_TAXABLE_MEAL_MANWON)}으로 셈). 총급여가 1억원을 넘은 사람은 ${year}년에 ${peopleKorean(over100m.people)}으로 전체의 ${((over100m.people / filers) * 100).toFixed(2)}%였고, ${year - 1}년에는 ${OVER_100M_PERCENT_2024}%였습니다.`,
  },
  {
    question: "세전 월급 300만원은 상위 몇 %인가요?",
    answer: `${bySalary(3_600)}입니다. 식대 월 20만원이 든 월급을 열두 달 받는 연봉 3,600만원으로 셈했습니다. 월급 400만원은 ${bySalary(4_800)}, 500만원은 ${bySalary(6_000)}입니다.`,
  },
  {
    question: "30대 연봉 상위 10%는 얼마인가요?",
    answer: `국가데이터처의 2024년 12월 자료로 셈하면 ${peerTop10("30~34세")}, ${peerTop10("35~39세")}부터입니다. 발표된 급여 구간의 비중으로 셈한 값입니다.`,
  },
  {
    question: "평균 연봉을 받으면 딱 가운데인가요?",
    answer: `아닙니다. 평균인 총급여 ${won(meanManwon)}은 ${byGross(meanManwon)}입니다. 급여가 아주 많은 사람이 평균을 끌어올려서, 한가운데(중위)는 약 ${won(medianManwon)}으로 더 낮습니다.`,
  },
  {
    question: "누구와 견준 순위인가요?",
    answer: `회사가 ${year}년분 연말정산을 신고한 ${peopleKorean(filers)}입니다. 그해 몇 달만 일한 사람도 들어 있고 일용근로자는 빠집니다. 그래서 한 해를 꼬박 일한 사람끼리 견주면 같은 연봉의 순위가 이보다 낮아집니다.`,
  },
];
