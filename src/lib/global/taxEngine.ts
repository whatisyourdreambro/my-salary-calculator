// src/lib/global/taxEngine.ts
//
// 같은 연봉을 한국·미국·일본·싱가포르에서 받으면 세금과 사회보험료를 빼고 얼마가 남는지 — /global 의 비교 도구와 현지 연봉표.
// 부양가족이 없는 1인 가구가 한 해 내내 월급만 받았다고 본다. 금액은 모두 그 나라 통화다(원화로 바꾸는 일은 부르는 쪽이 한다).
//
// 2026-12-26: 미국·일본·싱가포르를 2026년 규정으로 새로 씀. 종전 식은 표준공제·급여소득공제·기본공제가 없고 주세를 8% 하나로,
// 일본 사회보험료를 15% 로 어림해 6,000만원의 세후가 미국 73%, 일본 61% 로 나왔다(이 식으로는 83%, 77%). 쓰지 않던 영국 식은 지웠다.
//   미국   국세청 Rev. Proc. 2025-32(세율표 3, 표준공제 16,100달러) https://www.irs.gov/pub/irs-drop/rp-25-32.pdf
//          사회보장세 상한 184,500달러 https://www.ssa.gov/oact/cola/cbb.html , 요율 https://www.irs.gov/taxtopics/tc751
//   캘리포니아 2026 세율표 X https://www.ftb.ca.gov/forms/2026/2026-540-tax-rate-schedules.pdf ,
//          표준공제 5,900달러·본인 세액공제 158달러 https://www.ftb.ca.gov/about-ftb/newsroom/tax-news/2026/10.html ,
//          장애보험료 1.3%(상한 없음) https://edd.ca.gov/en/payroll_taxes/rates_and_withholding/
//   일본   급여소득공제 https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1410.htm , 기초공제 …/1199.htm , 세율 …/2260.htm (令和8年分),
//          도쿄 건강보험 9.85%·아동 지원금 0.23%·후생연금 18.3% 와 표준보수월액 https://www.kyoukaikenpo.or.jp/assets/R8_13tokyo.pdf ,
//          고용보험 직원 몫 0.5% https://www.mhlw.go.jp/content/001692566.pdf , 주민세 https://www.tax.metro.tokyo.lg.jp/kazei/life/kojin_ju ,
//          소득이 많을 때 주민세 기초공제 29만·15만 엔 https://www.nishi.or.jp/kurashi/shizei/kojinshiminzei/kisotishiki/juminshotoku-sa.html
//   싱가포르 거주자 세율 https://www.iras.gov.sg/taxes/individual-income-tax/basics-of-individual-income-tax/tax-residency-and-tax-rates/individual-income-tax-rates ,
//          근로소득 공제 1,000싱가포르달러, 외국인은 중앙적립기금(CPF)을 내지 않음 https://www.cpf.gov.sg/employer/employer-obligations/who-should-receive-cpf-contributions
// 규정을 읽은 날 2026-12-26. 세 나라의 2027년 숫자는 여기에 섞지 않는다 — 해를 바꾸려면 OVERSEAS_RULES_YEAR 와 아래 표를 함께 고친다.
import { PENSION_BASE_2026 } from "@/lib/taxConstants2026";
// 4대보험 요율은 현행 포인터 — 1/1 연도 전환 시 src/config/currentRates.ts 한 줄로 반영 (2026-09-25 N3)
import { CURRENT_INSURANCE_RATES } from "@/config/currentRates";
import { estimateAnnualIncomeTax2026 } from "@/lib/bonusTaxCalc";

export type NetPayCountry = "KR" | "US" | "JP" | "SG";

/** 미국·일본·싱가포르 규정의 해. 한국은 CURRENT_RATES_YEAR 를 따른다 */
export const OVERSEAS_RULES_YEAR = 2026;

export interface NetPay {
  /** 세전 연봉 */
  gross: number;
  /** 소득세 — 한국 지방소득세, 캘리포니아 주세, 일본 주민세를 더한 금액 */
  tax: number;
  /** 직원이 내는 사회보험료 */
  social: number;
  net: number;
}

/** [구간의 위 끝, 세율] */
export type Bracket = readonly [upTo: number, rate: number];

/** 누진세 — 구간마다 넘는 만큼만 그 구간의 세율을 매긴다 */
export function progressiveTax(taxable: number, brackets: readonly Bracket[]): number {
  let tax = 0;
  let from = 0;
  for (const [upTo, rate] of brackets) {
    if (taxable <= from) break;
    tax += (Math.min(taxable, upTo) - from) * rate;
    from = upTo;
  }
  return tax;
}

const floorTo = (value: number, unit: number) => Math.floor(Math.max(0, value) / unit) * unit;

// 4대보험 본인부담 합계 — 요율은 현행 포인터(CURRENT_INSURANCE_RATES)
export function krSocialInsurance(grossAnnual: number): number {
  if (grossAnnual <= 0) return 0;
  // 기준소득월액 상·하한 클램프 (2026.7~2027.6: 41만~659만원, taxConstants2026 정본)
  const pensionBase = Math.min(Math.max(grossAnnual / 12, PENSION_BASE_2026.MIN_MONTHLY), PENSION_BASE_2026.MAX_MONTHLY);
  const pension = pensionBase * 12 * CURRENT_INSURANCE_RATES.NATIONAL_PENSION;
  const health = grossAnnual * CURRENT_INSURANCE_RATES.HEALTH_INSURANCE;
  const longTermCare = health * CURRENT_INSURANCE_RATES.LONG_TERM_CARE_RATIO;
  const employment = grossAnnual * CURRENT_INSURANCE_RATES.EMPLOYMENT_INSURANCE;
  return pension + health + longTermCare + employment;
}

/** 한국 소득세 = 사이트 정본의 연간 추정(근로소득공제·본인 기본공제·보험료 공제·근로소득세액공제) + 지방소득세 10% */
const koreaTax = (gross: number) =>
  estimateAnnualIncomeTax2026(gross, CURRENT_INSURANCE_RATES) * (1 + CURRENT_INSURANCE_RATES.LOCAL_INCOME_TAX_RATIO);

// ── 미국: 연방 + 캘리포니아주, 1인 신고(single), 표준공제 ─────────────────────────────
export const US_STANDARD_DEDUCTION = 16_100;
export const US_FEDERAL_BRACKETS: readonly Bracket[] = [
  [12_400, 0.1], [50_400, 0.12], [105_700, 0.22], [201_775, 0.24], [256_225, 0.32], [640_600, 0.35], [Infinity, 0.37],
];
export const CALIFORNIA_STANDARD_DEDUCTION = 5_900;
export const CALIFORNIA_EXEMPTION_CREDIT = 158;
/** 세율표 X(1인 신고). 과세소득 100만 달러를 넘는 부분의 정신건강세 1% 는 넣지 않았다 */
export const CALIFORNIA_BRACKETS: readonly Bracket[] = [
  [11_456, 0.01], [27_157, 0.02], [42_861, 0.04], [59_498, 0.06], [75_197, 0.08], [384_109, 0.093], [460_927, 0.103], [768_213, 0.113], [Infinity, 0.123],
];

export const usFederalTax = (gross: number) => progressiveTax(gross - US_STANDARD_DEDUCTION, US_FEDERAL_BRACKETS);
export const californiaTax = (gross: number) =>
  Math.max(0, progressiveTax(gross - CALIFORNIA_STANDARD_DEDUCTION, CALIFORNIA_BRACKETS) - CALIFORNIA_EXEMPTION_CREDIT);
/** 사회보장세 6.2%(상한 184,500달러), 메디케어 1.45%(20만 달러를 넘는 부분은 0.9% 더), 캘리포니아 장애보험료 1.3% */
export const usPayrollTax = (gross: number) =>
  Math.min(gross, 184_500) * 0.062 + gross * 0.0145 + Math.max(0, gross - 200_000) * 0.009 + gross * 0.013;

// ── 일본: 도쿄, 협회건강보험(협회켄포), 40세 미만, 상여 없이 열두 달 같은 월급 ───────────────────
/** 표준보수월액 — [월급이 이 금액보다 적으면, 표준보수월액]. 도쿄 보험료액표(2026년 3월분부터)의 50등급 그대로 */
export const JAPAN_STANDARD_MONTHLY: readonly (readonly [under: number, standard: number])[] = (
  [
    [63, 58], [73, 68], [83, 78], [93, 88], [101, 98], [107, 104], [114, 110], [122, 118], [130, 126], [138, 134],
    [146, 142], [155, 150], [165, 160], [175, 170], [185, 180], [195, 190], [210, 200], [230, 220], [250, 240], [270, 260],
    [290, 280], [310, 300], [330, 320], [350, 340], [370, 360], [395, 380], [425, 410], [455, 440], [485, 470], [515, 500],
    [545, 530], [575, 560], [605, 590], [635, 620], [665, 650], [695, 680], [730, 710], [770, 750], [810, 790], [855, 830],
    [905, 880], [955, 930], [1005, 980], [1055, 1030], [1115, 1090], [1175, 1150], [1235, 1210], [1295, 1270], [1355, 1330], [Infinity, 1390],
  ] as const
).map(([under, standard]) => [under * 1_000, standard * 1_000] as const);

/** 건강보험 9.85% + 아동·육아 지원금 0.23%, 후생연금 18.3%(표준보수월액 65만 엔까지)는 회사와 반씩, 고용보험은 직원 몫 0.5% */
export function japanSocialInsurance(gross: number): number {
  const monthly = gross / 12;
  const standard = JAPAN_STANDARD_MONTHLY.find(([under]) => monthly < under)![1];
  return 12 * ((standard * (0.0985 + 0.0023)) / 2 + (Math.min(standard, 650_000) * 0.183) / 2 + monthly * 0.005);
}

/** 급여소득 = 급여 − 급여소득공제(令和8年分). 220만~660만 엔은 소득세법 별표 5 처럼 4,000엔 단위로 끊는다 */
export function japanEmploymentIncome(gross: number): number {
  if (gross <= 2_200_000) return Math.max(0, gross - 740_000);
  const quarter = floorTo(gross / 4, 1_000);
  if (gross <= 3_600_000) return quarter * 2.8 - 80_000;
  if (gross < 6_600_000) return quarter * 3.2 - 440_000;
  if (gross <= 8_500_000) return gross * 0.9 - 1_100_000;
  return gross - 1_950_000;
}

/** 소득세 기초공제(令和8年分) — [급여소득이 이 금액 이하이면, 공제] */
const JAPAN_BASIC_DEDUCTION: readonly (readonly [number, number])[] = [
  [4_890_000, 1_040_000], [6_550_000, 670_000], [23_500_000, 620_000], [24_000_000, 480_000], [24_500_000, 320_000], [25_000_000, 160_000], [Infinity, 0],
];
export const JAPAN_INCOME_BRACKETS: readonly Bracket[] = [
  [1_950_000, 0.05], [3_300_000, 0.1], [6_950_000, 0.2], [9_000_000, 0.23], [18_000_000, 0.33], [40_000_000, 0.4], [Infinity, 0.45],
];

/** 소득세 + 부흥특별소득세 2.1% — 과세소득은 1,000엔, 세액은 100엔 아래를 버린다 */
export const japanIncomeTax = (taxable: number) =>
  floorTo(Math.round(progressiveTax(floorTo(taxable, 1_000), JAPAN_INCOME_BRACKETS) * 1.021), 100);

/** 주민세 기초공제 — [급여소득이 이 금액 이하이면, 공제]. 소득이 2,400만 엔을 넘으면 줄고 2,500만 엔을 넘으면 없다 */
const JAPAN_RESIDENT_BASIC_DEDUCTION: readonly (readonly [number, number])[] = [
  [24_000_000, 430_000], [24_500_000, 290_000], [25_000_000, 150_000], [Infinity, 0],
];

/**
 * 주민세(도쿄) — 소득에 10%, 조정공제(본인 기초공제 차이 5만 엔의 5%, 과세소득 200만 엔을 넘어도 2,500엔. 소득 2,500만 엔을 넘으면 없음),
 * 균등분 4,000엔과 산림환경세 1,000엔. 이듬해에 나오는 세금이지만 같은 소득에 매기므로 그해 부담으로 본다.
 * @param deductions 사회보험료 등 소득공제 — 본인 기초공제는 이 안에서 더한다
 */
export function japanResidentTax(employmentIncome: number, deductions: number): number {
  const basic = JAPAN_RESIDENT_BASIC_DEDUCTION.find(([upTo]) => employmentIncome <= upTo)![1];
  const taxable = floorTo(employmentIncome - deductions - basic, 1_000);
  const credit = basic === 0 ? 0 : Math.min(50_000, taxable) * 0.05;
  return Math.max(0, taxable * 0.1 - credit) + 5_000;
}

// ── 싱가포르: 세법상 거주자(한 해 183일 이상 일한 외국인), 55세 미만 ─────────────────────
export const SINGAPORE_BRACKETS: readonly Bracket[] = [
  [20_000, 0], [30_000, 0.02], [40_000, 0.035], [80_000, 0.07], [120_000, 0.115], [160_000, 0.15], [200_000, 0.18],
  [240_000, 0.19], [280_000, 0.195], [320_000, 0.2], [500_000, 0.22], [1_000_000, 0.23], [Infinity, 0.24],
];
const SINGAPORE_EARNED_INCOME_RELIEF = 1_000;

/** 세전 연봉(그 나라 통화) → 세금·사회보험료·세후 연봉. 0 이나 숫자가 아닌 값은 모두 0 으로 돌려준다 */
export function netPay(country: NetPayCountry, grossLocal: number): NetPay {
  const gross = Number.isFinite(grossLocal) ? Math.max(0, grossLocal) : 0;
  if (gross === 0) return { gross: 0, tax: 0, social: 0, net: 0 };
  let tax = 0;
  let social = 0;
  if (country === "KR") {
    tax = koreaTax(gross);
    social = krSocialInsurance(gross);
  } else if (country === "US") {
    tax = usFederalTax(gross) + californiaTax(gross);
    social = usPayrollTax(gross);
  } else if (country === "JP") {
    const income = japanEmploymentIncome(gross);
    social = japanSocialInsurance(gross);
    const basic = JAPAN_BASIC_DEDUCTION.find(([upTo]) => income <= upTo)![1];
    tax = japanIncomeTax(income - social - basic) + japanResidentTax(income, social);
  } else {
    tax = progressiveTax(gross - SINGAPORE_EARNED_INCOME_RELIEF, SINGAPORE_BRACKETS);
  }
  return { gross, tax, social, net: gross - tax - social };
}
