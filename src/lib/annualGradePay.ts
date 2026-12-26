// src/lib/annualGradePay.ts
//
// 성과급적 연봉제를 적용받는 급수·계급(5급·4급, 경정·총경)의 연봉과 세후. 봉급표의 금액은 월급이 아니라 연봉을 처음 정할 때 쓰는 기준이다.
// 셈하는 법: 공무원보수규정 제36조 제2항과 「공무원보수 등의 업무지침」(예규 제226호) 제4장 Ⅳ 1.
//   연봉 = 봉급 12달 + 정근수당 두 번 + 정근수당 가산금 12달 + 명절휴가비 두 번(120%) + 관리업무수당 12달(4급·총경만, 봉급의 9%)
//   - 정근수당의 근무연수는 실제보다 길게 친다: 실제 5년 이하이고 6호봉 이하인 신규채용자는 8년, 그 밖은 2년을 더한다
//   - 천원 단위로 올리고, 별표 33 의 하한액보다 적으면 하한액이 연봉이다
//   - 지침은 다음 승급일까지 남은 달에 맞춰 승급액의 일부를 봉급에 더한다. 사람마다 달라 표에서는 뺀다(raise 로 넣으면 지침의 예시와 같다)
// 달마다 받는 돈 = 연봉 ÷ 12 + 직급보조비 + 정액급식비 + 시간외근무수당(5급·경정만). 성과연봉은 뺀 값이다.
// 검산(2026-12-26, y27RankPay.test.ts): 지침의 세 예시 — 2026년 7월 신규 5급 3호봉 45,816,000원·월 3,818,000원,
//   2025년 8월 승진 5급 10호봉의 2025년 급여연액 57,838,080원, 4급으로 승진한 5급 68,741,000원 — 과 끝자리까지 같다.

import { PAY_FULL_2027 } from "./payTablesFull2027";
import { GENERAL_GRADES_FULL, GENERAL_PAY_FULL_2026, POLICE_FIRE_PAY_FULL_2026, POLICE_FIRE_RANKS_FULL, payAt } from "./payTablesFull2026";
import {
  CIVIL_HOLIDAY_BONUS_RATE_2026,
  CIVIL_MEAL_ALLOWANCE_2026,
  CIVIL_OVERTIME_2026,
  CIVIL_PENSION_2026,
  CIVIL_POSITION_ALLOWANCE_POLICE_FIRE_UPPER_2026,
} from "./civilServantAllowances2026";
import { civilRulesOf, floor10, jeonggeunAddon, jeonggeunPct, overtimePricesOf } from "./civilServantNetPay";
import { forecast2027 } from "./civilServantPay";
import { INSURANCE_RATES_2026 } from "./taxConstants2026";
import { INSURANCE_RATES_2027 } from "./taxConstants2027";
import { withholdingIncomeTax2026 } from "./withholdingTaxTable2026";

type PayYear = 2026 | 2027;
export type AnnualGrade = "5급" | "4급" | "경정" | "총경";
export const ANNUAL_GRADES: readonly AnnualGrade[] = ["5급", "4급", "경정", "총경"];
export const isAnnualGrade = (name: string): name is AnnualGrade => (ANNUAL_GRADES as readonly string[]).includes(name);

/** 관리업무수당 — 4급·총경은 봉급의 9%이고 시간외근무수당이 없다(수당규정 제17조의2). 5급·경정은 그 반대다 */
export const MANAGEMENT_RATE = 0.09;
const hasManagement = (grade: AnnualGrade) => grade === "4급" || grade === "총경";
const isPolice = (grade: AnnualGrade) => grade === "경정" || grade === "총경";

/**
 * 연봉한계액(별표 33, 원) — [하한, 상한]. 2027년 표가 공포되면 2027 칸을 더한다. 칸이 없으면 2026년 하한액을 쓰고, 쪽의 글도 그렇게 적는다.
 * 4·5급 복수직 자리의 4급은 하한이 57,125,000원이다(비고 4).
 */
export const ANNUAL_LIMITS: Readonly<Partial<Record<PayYear, Readonly<Record<AnnualGrade, readonly [number, number]>>>>> = {
  2026: { "5급": [42_099_000, 86_520_000], "4급": [60_991_000, 104_933_000], 경정: [43_492_000, 86_520_000], 총경: [63_274_000, 104_933_000] },
};

/** 성과연봉 기준액(업무지침 제4장, 2026년) — S 8%, A 6%, B 4%, C 0%(별표 34의2) */
export const PERFORMANCE_BASE_2026: Readonly<Record<AnnualGrade, number>> = { "5급": 102_596_000, 경정: 102_596_000, "4급": 121_648_000, 총경: 121_648_000 };
/** 성과연봉 — 천원 단위로 올린다(지침 제4장: 5급 B등급 4,104,000원) */
export const performancePay = (grade: AnnualGrade, rate: number) => Math.ceil(Math.round(PERFORMANCE_BASE_2026[grade] * rate) / 1000) * 1000;

/** 직급보조비 — 별표 15 의 5급·경정, 4급·총경 칸 */
export const annualGradePosition = (grade: AnnualGrade): number => CIVIL_POSITION_ALLOWANCE_POLICE_FIRE_UPPER_2026[hasManagement(grade) ? 1 : 0];

/** 봉급표의 금액. 2027년은 공포된 표가 있으면 그 금액, 없으면 2026년 봉급 × 1.039 */
export function annualGradeTablePay(grade: AnnualGrade, step: number, year: PayYear): number {
  const column = 1 + (isPolice(grade) ? POLICE_FIRE_RANKS_FULL.findIndex((rank) => rank.police === grade) : GENERAL_GRADES_FULL.indexOf(grade));
  const table = (from: typeof GENERAL_PAY_FULL_2026) => payAt(from, step, column);
  if (year === 2027 && PAY_FULL_2027) return table(isPolice(grade) ? PAY_FULL_2027.policeFire : PAY_FULL_2027.general);
  const pay = table(isPolice(grade) ? POLICE_FIRE_PAY_FULL_2026 : GENERAL_PAY_FULL_2026);
  return year === 2027 ? forecast2027(pay) : pay;
}

/** 봉급 하나로 셈한 한 해 급여(원 단위) — years 는 정근수당을 정하는 근무연수(가산을 마친 값) */
export function yearlyPay(grade: AnnualGrade, pay: number, years: number): number {
  const bonus = Math.round(pay * CIVIL_HOLIDAY_BONUS_RATE_2026 * 2) + Math.round((pay * jeonggeunPct(years) * 2) / 100);
  const management = hasManagement(grade) ? Math.round(pay * MANAGEMENT_RATE * 12) : 0;
  return pay * 12 + bonus + jeonggeunAddon(years) * 12 + management;
}

/** 연봉을 정할 때 치는 근무연수 — 실제 근무연수가 호봉보다 하나 적은 사람(경력 1년에 한 호봉)을 놓는다 */
export const countedYears = (step: number): number => (step <= 6 ? 8 : step + 1);

const ceil1000 = (n: number) => Math.ceil(n / 1000) * 1000;

/** 그 호봉에서 처음 정해지는 연봉. raise 는 봉급에 미리 더하는 승급액 */
export function startingSalary(grade: AnnualGrade, step: number, year: PayYear, raise = 0, years = countedYears(step)): number {
  const salary = ceil1000(yearlyPay(grade, annualGradeTablePay(grade, step, year) + raise, years));
  return Math.max(salary, (ANNUAL_LIMITS[year] ?? ANNUAL_LIMITS[2026]!)[grade][0]);
}

/** 시간외근무수당 1시간 단가 — 4급·총경은 0 */
export function annualGradeOvertime(grade: AnnualGrade, year: PayYear, rules = civilRulesOf(year)): number {
  if (hasManagement(grade)) return 0;
  return overtimePricesOf(annualGradeTablePay(grade, CIVIL_OVERTIME_2026.generalBaseHobong, year) * rules.overtimeRateBase).hour;
}

/** 승진할 때 기본연봉에 더하는 금액(보수규정 제37조 제2항, 2026년). 개정안(공고 제2026-670호)은 9,257,000원과 10,153,000원이다 */
export const PROMOTION_RAISE_2026 = { "4급": 8_909_000, 총경: 8_909_000, "3급": 9_772_000, 경무관: 9_772_000 } as const;
/**
 * 연봉제인 5급·경정이 4급·총경으로 승진한 뒤의 기본연봉(2026년) — 승진 전 기본연봉에 정해진 금액을 더하고, 그 연봉월액의 84%에 9%를 곱한
 * 관리업무수당 해당액을 얹는다(업무지침 제4장, 예시: 55,000,000원 → 68,741,000원).
 */
export function promotedSalary(base: number, grade: "4급" | "총경"): number {
  const raised = base + PROMOTION_RAISE_2026[grade];
  return ceil1000(raised + floor10(raised * 0.84 * MANAGEMENT_RATE));
}

export interface AnnualGradePay {
  salary: number;
  /** 연봉월액 — 일원 단위는 버린다 */
  monthly: number;
  gross: number;
  net: number;
  contribution: number;
  health: number;
  tax: number;
}

/** 연봉 하나를 달마다 받는 세전·세후로 — 본인 1명, 시간외근무 10시간(5급·경정) */
export function annualGradePay(
  grade: AnnualGrade,
  salary: number,
  year: PayYear,
  hours = CIVIL_OVERTIME_2026.flatHours as number,
  rules = civilRulesOf(year),
): AnnualGradePay {
  const rates = year === 2027 ? INSURANCE_RATES_2027 : INSURANCE_RATES_2026;
  const monthly = floor10(salary / 12);
  const taxable = monthly + annualGradePosition(grade) + annualGradeOvertime(grade, year, rules) * hours;
  const contribution = floor10(Math.min(taxable, CIVIL_PENSION_2026.cap) * CIVIL_PENSION_2026.rate);
  const care = floor10(taxable * rates.HEALTH_INSURANCE);
  const health = care + floor10(care * rates.LONG_TERM_CARE_RATIO);
  const incomeTax = floor10(withholdingIncomeTax2026(taxable, 1, 0));
  const tax = incomeTax + floor10(incomeTax * rates.LOCAL_INCOME_TAX_RATIO);
  const gross = taxable + CIVIL_MEAL_ALLOWANCE_2026;
  return { salary, monthly, gross, net: gross - contribution - health - tax, contribution, health, tax };
}
