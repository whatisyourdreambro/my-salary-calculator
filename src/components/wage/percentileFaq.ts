// /fun/rank 의 질문과 답 — 화면(광고 아래)과 FAQPage 구조화 데이터가 같은 글을 쓴다. 숫자는 모두 자료에서 셈한다.
import { OFFICIAL_WAGE_STATS, grossAtTop, salaryAtTop } from "@/data/officialWageStats";
import { GROUP_PAY_2024, NO_TAX_DUE_PERCENT_2025, WAGE_FILERS_2024, WAGE_TENTHS_2025 } from "@/data/officialWageTable.generated";
import { formatManwonKorean as won } from "@/lib/manwonFormat";
import { peopleKorean } from "@/lib/salaryRankText";
import type { FaqItem } from "@/lib/structuredData";

const { year, filers, meanManwon, medianManwon } = OFFICIAL_WAGE_STATS;
const [top10Mean, top10PayShare, top10TaxShare] = WAGE_TENTHS_2025[0];
/** 상위 10% 에 든 사람(발표값 2,126,397명과 같다) */
const top10People = Math.floor(filers / 10);
/** 2024년 귀속 상위 1% — 0.1% 묶음 열 개 */
const top1People2024 = Math.floor(WAGE_FILERS_2024 / 100);
const top1Mean2024 = Math.round((GROUP_PAY_2024.slice(0, 10).reduce((sum, pay) => sum + pay, 0) * 10_000) / top1People2024 / 10) * 10;

export const PERCENTILE_FAQ: FaqItem[] = [
  {
    question: "상위 10% 연봉은 얼마인가요?",
    answer: `총급여 약 ${won(grossAtTop(10))}, 식대를 합친 연봉으로는 약 ${won(salaryAtTop(10))}부터입니다. 상위 10%에 든 ${peopleKorean(top10People)}의 평균은 ${won(top10Mean)}입니다(국세청 ${year}년 귀속).`,
  },
  {
    question: "상위 1% 연봉은 얼마인가요?",
    answer: `${year}년 귀속으로 셈하면 총급여 약 ${won(grossAtTop(1))}부터입니다. 2024년 귀속 발표 자료에서 상위 1%인 ${peopleKorean(top1People2024)}의 평균은 ${won(top1Mean2024)}이었습니다.`,
  },
  {
    question: "상위 20%, 30%, 40%는 얼마부터인가요?",
    answer: `총급여로 상위 20%는 약 ${won(grossAtTop(20))}, 30%는 약 ${won(grossAtTop(30))}, 40%는 약 ${won(grossAtTop(40))}부터입니다(${year}년 귀속, 셈한 값).`,
  },
  {
    question: "중위 연봉은 얼마인가요?",
    answer: `한가운데인 상위 50% 자리는 총급여 약 ${won(medianManwon)}입니다(${year}년 귀속, 셈한 값). 평균 ${won(meanManwon)}보다 ${won(Math.round((meanManwon - medianManwon) / 10) * 10)}쯤 낮습니다. 국가데이터처가 발표한 중위 보수는 2024년 12월에 세전 월 288만원이었습니다.`,
  },
  {
    question: "상위 10%가 소득세를 얼마나 내나요?",
    answer: `${year}년 귀속 근로소득세(결정세액)의 ${top10TaxShare}%입니다. 급여는 전체의 ${top10PayShare}%를 받았습니다. 결정세액이 0원인 사람은 신고한 사람의 ${NO_TAX_DUE_PERCENT_2025}%입니다.`,
  },
  {
    question: "1% 단위 표는 왜 2024년 귀속인가요?",
    answer: `국세청이 1% 단위로 나눈 자료는 2024년 귀속이 가장 새것입니다. ${year}년 귀속 자료는 2027년 2월 26일에 올라올 예정입니다(공공데이터포털).`,
  },
];
