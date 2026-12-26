// src/lib/companyFaqItems.ts
//
// 회사 상세(/salary-db/[id]) FAQ 문항 — FAQPage JSON-LD 와 화면 CompanyFaq 가 같은 배열을 쓴다.
// 2026-09-25 B14: 페이지 파일(page.tsx)은 Next 규약상 임의 export 를 둘 수 없어, 회귀 테스트
// (전 회사 FAQ 에 "12,000만원" 같은 다섯 자리 만원 표기 0건)를 위해 옮겼다.
// 서버 전용 — companyContentBuilder 가 전체 회사 데이터를 import 하므로 클라이언트에서 import 금지.

import type { CompanyProfile } from "@/types/company";
import { COMPANY_BONUS_LINES } from "@/data/companyBonusLines";
import { getCompanyPayNotes } from "@/data/companyPay";
import { getCompanyPayBelowNotes } from "@/data/companyPay/below";
import { getOfficialEntryPay, companySalaryTableRow } from "@/data/publicEntryPay";
import { getPublicPay, publicPayGradeText, tenureYears } from "@/data/publicPay";
import { getIndustryBenchmark, getIndustryRanking, industryLabelKo } from "@/lib/companyContentBuilder";
import { buildCompanySalaryFaq, getCompanySalaryBasis } from "@/lib/companySalaryBasis";
import { josa } from "@/lib/josa";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { publicBodyUse } from "@/lib/publicBodyUse";
import { calculateSalary2026 } from "@/lib/TaxLogic";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";

/** 금액 표기: 1억 이상은 "1억 2,000만원", 1억 미만은 "N,NNN만원" (2026-09-25 B14 META-06) */
const label = (won: number) => formatManwonKorean(Math.round(won / 10000));

/** 월 실수령액 — 직급별 연봉표(CompanySalaryTable)와 같은 계산: 본인 1명, 비과세 식대 월 20만원 */
const monthlyNetLabel = (annualWon: number) => label(calculateSalary2026(annualWon, 200_000, 1, 0).netPay);

/** 답이 모든 회사에서 똑같은 문항(대출·협상·퇴직금·최신 여부)은 두지 않는다. 남은 답은 첫 문장에 이 회사 숫자를 적는다. */
export function buildCompanyFaq(company: CompanyProfile | undefined) {
  if (!company) return [];
  const koName = company.name.ko;
  const estimateLabel = label(getCompanySalaryBasis(company).entryTotalWon);
  // 신입 금액은 직급별 연봉표 신입 행과 같은 값 — 알리오 공시 초임이 있는 공공기관은 그 초임
  const officialEntry = getOfficialEntryPay(company);
  const publicPay = getPublicPay(company.id);
  const scale = publicPay?.scale;
  const entryTotal = companySalaryTableRow(company, "entry").total;
  const juniorTotal = companySalaryTableRow(company, "junior").total;
  const seniorTotal = companySalaryTableRow(company, "senior").total;
  const entryName = officialEntry ? "알리오 공시 신입 초임" : "신입 세전 총연봉 추정";
  const seniorGapPercent = Math.round(((seniorTotal - entryTotal) / entryTotal) * 100);

  const realHours = company.workLife.weeklyHours.real;
  const hoursGapPercent = Math.round((Math.abs(realHours - 40) / 40) * 100);
  const hoursComparison =
    realHours === 40 ? "주 40시간과 같습니다" : `주 40시간보다 약 ${hoursGapPercent}% ${realHours > 40 ? "깁니다" : "짧습니다"}`;

  // 공시 카드는 없지만 공식 평균을 적은 회사(본문 또는 마지막 광고 아래) — '공시 자료는 없습니다' 대신 그 값으로 답한다
  const notes = getCompanyPayNotes(company.id);
  const average = company.disclosed ? undefined : (notes ?? getCompanyPayBelowNotes(company.id))?.average;
  const [averageItem, entryItem] = buildCompanySalaryFaq(company);
  const bonusLine = COMPANY_BONUS_LINES[company.id];

  const items = [
    average
      ? {
          question: averageItem.question,
          answer: `${koName}의 ${average} 신입 초봉이 아닌 전체 평균입니다. 자체 추정한 세전 총연봉은 3~5년차 약 ${label(juniorTotal)}, 6~10년차 약 ${label(seniorTotal)}입니다.`,
        }
      : averageItem,
    // 신입 연봉 보도가 있으면 자체 추정 뒤에 붙인다
    notes?.entry ? { ...entryItem, answer: `${entryItem.answer} ${notes.entry}` } : entryItem,
    {
      question: `${koName} 신입 월급 실수령액은 얼마인가요?`,
      answer: `${koName} 신입의 월 실수령액은 약 ${monthlyNetLabel(entryTotal)}입니다. ${entryName} ${label(entryTotal)}을 12개월로 나눈 월평균(세전 약 ${label(entryTotal / 12)})에서 세금과 4대보험을 뺀 값으로, 연봉 실수령액 계산기와 같은 ${CURRENT_RATES_YEAR}년 세법·4대보험 요율에 본인 1명·비과세 식대 월 20만원을 적용했습니다.`,
    },
    // 성과급을 확인한 회사는 그 답으로 바꾼다(2026-12-26) — 시니어 금액은 다음 질문에도 있다. 질문이 더 짧아 광고 위 줄이 늘지 않는다
    bonusLine
      ? { question: `${koName} 2027년 성과급은 언제 나오나요?`, answer: bonusLine.answer }
      : {
          question: `${koName} 시니어 연봉은 신입 대비 얼마나 오르나요?`,
          answer: `${koName} 시니어(6~10년차)의 세전 총연봉 추정은 약 ${label(seniorTotal)}으로, ${entryName} ${label(entryTotal)}보다 약 ${seniorGapPercent}% 높습니다.${publicPay ? ` 시니어는 공시 초임과 정규직 평균보수(평균 근속 ${tenureYears(publicPay.tenureMonths)}년, 성과급 포함) 사이를 근속으로 이은 자체 추정입니다.` : officialEntry ? " 신입은 공시 초임, 시니어는 자체 추정이라 기준이 다릅니다." : ""}`,
        },
    {
      question: `${koName} 대리·과장 직급 연봉은 얼마인가요?`,
      answer: `${koName} 대리급(주니어, 3~5년차)의 세전 총연봉 추정은 약 ${label(juniorTotal)}, 과장급(시니어, 6~10년차)은 약 ${label(seniorTotal)}입니다. 월 실수령액으로는 각각 약 ${monthlyNetLabel(juniorTotal)}, 약 ${monthlyNetLabel(seniorTotal)}입니다.${scale ? ` 규정에 적힌 직급별 ${scale.head}은 ${publicPayGradeText(scale)}입니다(${scale.rule.name}, ${scale.rule.revised} 개정). 수당과 성과급은 따로 붙습니다.` : ""}`,
    },
    {
      question: `${koName} 워라밸은 어떤가요?`,
      // 근무시간은 출처 없는 DB 입력값 — 공식 통계·공시처럼 단정하지 않는다 (COMP-09, 2026-09-25)
      answer: publicPay
        ? `${josa(koName, "이/가")} ${publicBodyUse(company.id, publicPay).answer} 실제 근무시간은 공시되지 않습니다. 이 페이지의 주당 근무시간은 머니샐러리 DB 입력 참고값 기준 약 ${realHours}시간(공식 통계·회사 공시 아님)입니다.`
        : `${koName}의 주당 근무시간은 머니샐러리 DB 입력 참고값 기준 약 ${realHours}시간(공식 통계·회사 공시 아님)으로, ${hoursComparison}.`,
    },
  ];

  // 업종 순위·평균은 화면의 업종 비교와 같은 함수에서 온다. 비교 대상이 없는 글로벌 회사는 문항을 만들지 않는다.
  const ranking = getIndustryRanking(company);
  const benchmark = getIndustryBenchmark(company);
  if (ranking && benchmark) {
    const mine = ranking.rows[ranking.myRank - 1].entryTotal;
    const ties = ranking.rows.filter((row) => row.entryTotal === mine).length - 1;
    items.push({
      question: `${koName} 같은 업종 내 연봉 수준은 어느 정도인가요?`,
      answer: `${koName}의 신입 세전 총연봉 추정 ${estimateLabel}은 머니샐러리에 실린 국내 ${industryLabelKo(company.industry)} ${ranking.total}개사 중 ${ranking.myRank}위${ties > 0 ? `(같은 금액 ${ties}곳)` : ""}이고, 나머지 ${ranking.total - 1}개사 평균은 약 ${label(benchmark.averageEntry)}입니다.${officialEntry ? " 회사끼리 같은 기준으로 견주려고 공시 초임이 아닌 1~2년차 자체 추정을 썼습니다." : ""}`,
    });
  }
  return items;
}
