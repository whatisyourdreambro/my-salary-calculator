import type { CompanyProfile } from "@/types/company";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { displayedDisclosedSource } from "@/lib/companyMetaGate";
import { getOfficialEntryPay, type OfficialEntryPay } from "@/data/publicEntryPay";
import { bonusPercentOfBase, entryHasFullBonus, getPublicPay, tenureYears, type PublicPay } from "@/data/publicPay";

type SalaryBasisCompany = Pick<CompanyProfile, "salary" | "disclosed">;

export function getCompanySalaryBasis(
  company: SalaryBasisCompany,
  { dartSalaryManwon = null }: { dartSalaryManwon?: number | null } = {},
) {
  const disclosed = company.disclosed;
  const entryBaseWon = company.salary.entry.base;
  const entryIncentiveWon = company.salary.entry.incentive.avgAmount || 0;

  return {
    disclosed,
    entryBaseWon,
    entryIncentiveWon,
    entryTotalWon: entryBaseWon + entryIncentiveWon,
    dartSalaryManwon,
    // 수기 블록 전용 — DART 자동 주입 블록(basis 있음)은 헤드라인 자체가 같은 공시의 값이고
    // 같은 사업연도 산정치는 카드의 '급여총액÷인원' 이력 표 첫 행으로 따로 보여 주므로
    // (CompanyDisclosedSalary disclosedHistoryRows) 인라인 병기를 붙이지 않는다
    // (A19 헤드라인 기준 전환 후에도 광고 위 카드 문단 길이 불변, 2026-09-25).
    hasDartGap: Boolean(
      disclosed &&
      !disclosed.basis &&
      dartSalaryManwon != null &&
      disclosed.avgSalaryManwon > 0 &&
      Math.abs(dartSalaryManwon - disclosed.avgSalaryManwon) / disclosed.avgSalaryManwon > 0.05,
    ),
  };
}

/** 금액 표기: 1억 이상은 "1억 5,800만원", 1억 미만은 "N,NNN만원" (2026-09-25 B14 META-06) */
const wonLabel = (won: number) => formatManwonKorean(Math.round(won / 10000));

/** 알리오 공시 초임이 있는 공공기관 — 직급별 연봉표 신입 행과 같은 값으로 답한다 (COMPANY-05) */
function officialEntryAnswer(name: string, official: OfficialEntryPay, estimateLabel: string, publicPay: PublicPay | null) {
  const parts =
    official.bonusWon > 0
      ? `기본급 ${wonLabel(official.baseWon)}·성과상여금 ${wonLabel(official.bonusWon)}과 수당${official.bonusCoversAppraisal ? " 포함" : ", 경영평가 성과급 미포함"}`
      : `기본급 ${wonLabel(official.baseWon)}과 수당, 성과급 미포함`;
  const estimateNote = publicPay
    ? `성과급까지 받는 2년차는 약 ${estimateLabel}으로 추정합니다. ${entryHasFullBonus(publicPay) ? "초임에 이미 직원 평균보다 많은 성과급이 들어 있어 같은 금액으로 보았고" : `성과급을 직원 평균 비율(기본급의 ${bonusPercentOfBase(publicPay)}%)만큼 받는다고 본 금액이고`}, 업종 순위와 회사 비교에도 씁니다.`
    : `페이지 제목·요약의 신입 ${estimateLabel}은 1~2년차 기본급에 평균 인센티브를 더한 자체 추정치로 기준이 다릅니다.`;
  return `${name} 신입사원 초임은 ${official.fiscalYear}년 결산 공시 기준 ${wonLabel(official.totalWon)}입니다(${parts}, 알리오 기관코드 ${official.apbaId}). ${official.budgetYear}년 예산 기준은 ${wonLabel(official.budgetWon)}입니다. ${estimateNote}`;
}

export function buildCompanySalaryFaq(
  company: SalaryBasisCompany & Pick<CompanyProfile, "name"> & { id?: string },
) {
  const { disclosed, entryBaseWon, entryIncentiveWon, entryTotalWon } = getCompanySalaryBasis(company);
  const name = company.name.ko;
  const estimateLabel = wonLabel(entryTotalWon);
  const officialEntry = getOfficialEntryPay(company);
  // 사업보고서를 내지 않는 공공기관은 알리오 정규직 평균보수로 답한다 — 종전에는 같은 쪽에 평균이 있는데 '공시 자료는 없습니다'라고 했다(2026-12-25)
  const publicPay = getPublicPay(company.id);
  const totalOf = (rank: "junior" | "senior") =>
    company.salary[rank].base + (company.salary[rank].incentive.avgAmount || 0);
  // 출처 문구는 공시 카드 출처 줄과 같은 표시 규칙(A4', L10' 빌드 시점 게이트) —
  // 켜진 빌드는 DART 주입 꼬리(' — OpenDART 수집')만 뺀다.
  const sourceText = disclosed ? displayedDisclosedSource(disclosed.source) : "";

  return [
    {
      question: `${name} 평균 연봉은 얼마인가요?`,
      // 공시 원값은 소수 만원도 반올림 없이 보존한다.
      answer: disclosed
        ? `${name}의 공시 기준 직원 평균연봉은 ${disclosed.fiscalYear} 사업연도 ${formatManwonKorean(disclosed.avgSalaryManwon)}${disclosed.basis === "computed" ? "(연간 급여총액÷인원 산정)" : ""}입니다. 공시 인용 출처: ${sourceText}. 신입 초봉이 아니라 직원 전체 평균입니다.`
        : publicPay
        ? `${name}의 ${publicPay.years[0][0]}년 정규직 1인 평균 보수는 ${formatManwonKorean(Math.round(publicPay.years[0][2] / 10))}입니다(알리오 공시, 평균 근속 ${tenureYears(publicPay.tenureMonths)}년). 추정한 세전 총연봉은 3~5년차 약 ${wonLabel(totalOf("junior"))}, 6~10년차 약 ${wonLabel(totalOf("senior"))}입니다.`
        : `본 DB에서 확인한 ${name}의 직원 전체 평균연봉 공시 자료는 없습니다. 자체 추정한 세전 총연봉은 3~5년차 약 ${wonLabel(totalOf("junior"))}, 6~10년차 약 ${wonLabel(totalOf("senior"))}이며, 직원 전체 평균은 아닙니다.`,
    },
    {
      question: `${name} 신입 초봉(첫해 연봉)은 얼마인가요?`,
      answer: officialEntry
        ? officialEntryAnswer(name, officialEntry, estimateLabel, getPublicPay(company.id))
        : `${name} 신입(1~2년차)의 세전 총연봉 추정은 약 ${estimateLabel}입니다. ${entryIncentiveWon > 0 ? `이 가운데 기본급 추정은 약 ${wonLabel(entryBaseWon)}이고 나머지는 평균 인센티브입니다.` : "인센티브를 뺀 기본급만의 추정입니다."} 자체 추정치라 직무·입사 시점에 따라 실제 첫해 금액은 달라집니다.`,
    },
  ];
}
