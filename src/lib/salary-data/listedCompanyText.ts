// src/lib/salary-data/listedCompanyText.ts
//
// 상장사 쪽(/salary-db/listed/[stockCode])의 제목·설명·첫 문단·질문답 문구 (2026-12-26). 본 쪽과 광고 아래 블록이 함께 쓴다.
// 값은 사업보고서 두 값(평균연봉·평균 근속)과 그것으로 어림한 연차별 연봉(careerEstimate)뿐이다. 어림한 값에는 늘 '약'이나 '어림'을 붙인다.
// ★ 서버 전용 — dartLite 를 읽는다.
import { calculateSalary2026 } from "@/lib/TaxLogic";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { careerEstimate, ASSUMED_TENURE, ENTRY_FIT, type CareerEstimate } from "@/lib/salary-data/careerEstimate";
import type { DartLiteCompany } from "@/lib/salary-data/dartLite";
import { getStaffPayByCorp, type StaffPay } from "@/lib/salary-data/staffPay";

const won = formatManwonKorean;
const count = (n: number) => n.toLocaleString("ko-KR");

/** 연봉(만원) → 월 실수령액(만원). 본인 1명, 비과세 월 20만원 */
export const netMonthlyManwon = (manwon: number): number =>
  Math.round(calculateSalary2026(manwon * 10_000, 200_000, 1, 0).netPay / 10_000);

/** 평균 근속 — 회사 전체 값이 없으면 남녀 근속을 직원 수로 평균한다 */
function tenureOf(c: DartLiteCompany, staff: StaffPay | null): number | undefined {
  if (c.avgTenureYears != null) return Math.round(c.avgTenureYears * 10) / 10;
  const cells = [staff?.men, staff?.women].filter((cell) => cell != null);
  const people = cells.reduce((n, cell) => n + cell[0], 0);
  if (!people || cells.some((cell) => cell[1] === null) || people < c.employeeCount * 0.8) return undefined;
  return Math.round((cells.reduce((n, cell) => n + cell[0] * cell[1]!, 0) / people) * 10) / 10;
}

export interface ListedView {
  company: DartLiteCompany;
  staff: StaffPay | null;
  /** 공시에서 읽은 평균 근속(년) */
  tenureYears?: number;
  estimate: CareerEstimate | null;
  /** 평균연봉의 월 실수령액(만원) */
  avgNet: number;
}

export function listedView(company: DartLiteCompany): ListedView {
  const staff = getStaffPayByCorp(company.corpCode);
  const tenureYears = tenureOf(company, staff);
  return {
    company,
    staff,
    tenureYears,
    estimate: careerEstimate({ ...company, avgTenureYears: tenureYears }),
    avgNet: netMonthlyManwon(company.avgSalaryManwon),
  };
}

export function listedTitle({ company: c, estimate, avgNet }: ListedView): string {
  return estimate
    ? `${c.nameKo} 연봉 ${CURRENT_RATES_YEAR} — 신입 약 ${won(estimate.entry)}~평균 ${won(c.avgSalaryManwon)} 연차별 연봉표`
    : `${c.nameKo} 연봉 ${CURRENT_RATES_YEAR} — 공시 평균 ${won(c.avgSalaryManwon)}, 세후 월 ${count(avgNet)}만원`;
}

export function listedDescription({ company: c, estimate, avgNet }: ListedView): string {
  const head = `${c.nameKo} 직원 ${count(c.employeeCount)}명의 평균연봉은 ${won(c.avgSalaryManwon)}(${c.fiscalYear}년 사업보고서), 세후 월 약 ${count(avgNet)}만원입니다.`;
  if (!estimate) return `${head} 공시기업 ${count(c.listedTotal)}곳 가운데 ${count(c.listedRank)}위입니다. 업종 안의 위치와 해마다 바뀐 금액도 확인하세요.`;
  const [entry, junior, senior] = estimate.rows;
  return `${head} 신입 약 ${won(entry.manwon)}, 3~5년 차 약 ${won(junior.manwon)}, 6~10년 차 약 ${won(senior.manwon)}은 공시 평균으로 어림한 값입니다.`;
}

/** 첫 문단 — 첫 광고 위라 종전 문단(약 118자)보다 길어지면 안 된다 */
export function listedLead({ company: c, estimate, avgNet }: ListedView): string {
  const head = `${c.nameKo} 직원 ${count(c.employeeCount)}명의 평균연봉은 ${won(c.avgSalaryManwon)}, 세후 월 약 ${count(avgNet)}만원입니다(${c.fiscalYear}년 사업보고서).`;
  return estimate
    ? `${head} 신입은 약 ${won(estimate.entry)}, 11~15년 차는 약 ${won(estimate.rows[3].manwon)}으로 어림됩니다.`
    : `${head} 등기임원을 뺀 전 직급 평균이고 신입 초봉이 아닙니다.`;
}

export interface Faq {
  question: string;
  answer: string;
}

export function listedFaq(view: ListedView): Faq[] {
  const { company: c, estimate, avgNet, tenureYears } = view;
  const name = c.nameKo;
  const vsIndustry =
    c.industryWeightedAvgManwon != null
      ? Math.round(((c.avgSalaryManwon - c.industryWeightedAvgManwon) / c.industryWeightedAvgManwon) * 100)
      : null;
  const items: Faq[] = [];
  if (estimate) {
    const low = Math.round((estimate.entry * 0.91) / 100) * 100;
    const high = Math.round((estimate.entry * 1.09) / 100) * 100;
    items.push(
      {
        question: `${name} 신입 연봉은 얼마인가요?`,
        answer: `사업보고서에는 신입 초봉이 없습니다. 초봉이 확인된 ${ENTRY_FIT.companies}개 회사로 맞춘 식에 이 회사의 공시 평균연봉 ${won(c.avgSalaryManwon)}을 넣으면 첫해 약 ${won(estimate.entry)}입니다(성과급 포함). 그 ${ENTRY_FIT.companies}곳에서 식은 평균 ${ENTRY_FIT.meanErrorPct}% 빗나갔으니 ${won(low)}~${won(high)}으로 보세요. 실제 금액은 채용 공고와 근로계약서로 확인하세요.`,
      },
      {
        question: `${name} 10년 차 연봉은 얼마쯤인가요?`,
        answer: `6~10년 차 약 ${won(estimate.rows[2].manwon)}, 11~15년 차 약 ${won(estimate.rows[3].manwon)}으로 어림됩니다. 신입 어림값에서 공시 평균${
          tenureYears ? `(평균 근속 ${tenureYears}년)` : ""
        }까지 이은 선에서 읽은 값입니다. 직무와 직급, 성과급에 따라 달라집니다.`,
      },
    );
  }
  items.push(
    {
      question: `${name} 평균연봉의 세후 월급은 얼마인가요?`,
      answer: `평균연봉 ${won(c.avgSalaryManwon)}을 ${CURRENT_RATES_YEAR}년 요율로 셈하면 월 실수령액은 약 ${count(avgNet)}만원입니다. 본인 1명, 비과세 식대 월 20만원으로 봤습니다.`,
    },
    {
      question: `${name} 연봉은 업계에서 어느 수준인가요?`,
      answer:
        `${c.fiscalYear}년 공시 평균연봉으로 공시기업 ${count(c.listedTotal)}곳 가운데 ${count(c.listedRank)}위입니다.` +
        (c.industryTotal >= 5
          ? ` ${c.industryKo} 업종에서는 ${count(c.industryTotal)}곳 가운데 ${c.industryRank}위${
              vsIndustry != null
                ? `이고, 업종 평균 ${won(c.industryWeightedAvgManwon!)}보다 ${vsIndustry === 0 ? "거의 같습니다" : `${Math.abs(vsIndustry)}% ${vsIndustry > 0 ? "높습니다" : "낮습니다"}`}`
                : "입니다"
            }.`
          : ""),
    },
  );
  return items;
}

/** 어림하는 법을 적은 문장 — 화면 '이렇게 셈했습니다' */
export function estimateMethod(view: ListedView): string[] {
  const { company: c, tenureYears } = view;
  return [
    `신입 연봉은 초봉이 언론 보도, 지속가능경영보고서, 모집요강으로 확인된 ${ENTRY_FIT.companies}개 회사의 초봉과 공시 평균연봉을 견주어 만든 식으로 셈했습니다. 한 곳씩 빼고 맞춰 보면 평균 ${ENTRY_FIT.meanErrorPct}% 빗나갔고, ${ENTRY_FIT.companies}곳 가운데 ${ENTRY_FIT.within15}곳이 15% 안에 들었습니다.`,
    tenureYears
      ? `3년 차부터는 신입 연봉에서 공시 평균연봉까지, 평균 근속 ${tenureYears}년에 닿도록 이은 선에서 읽었습니다.`
      : `3년 차부터는 신입 연봉에서 공시 평균연봉까지 이은 선에서 읽었습니다. ${c.nameKo}의 평균 근속은 공시에서 읽을 수 없어 ${ASSUMED_TENURE}년으로 봤습니다.`,
    "회사가 발표한 급여표가 아닙니다. 생산직, 판매직, 연구직처럼 직군마다 급여가 다른 회사일수록 실제와 차이가 큽니다.",
  ];
}
