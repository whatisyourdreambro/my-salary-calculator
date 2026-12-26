// 직업 급여 안내(JobPayGuide)의 세전 연봉 → 세후 월급.
// 회사원은 국민연금·고용보험이 있는 사이트 공통 계산식, 공무원·판사·검사와 군인은 공무원연금·군인연금 기여금을 뺀 계산식을 쓴다.
import { CURRENT_INSURANCE_RATES } from "@/config/currentRates";
import type { JobPayGuide } from "@/data/jobPay/types";
import { calculateSalary2026, floorTo10 } from "@/lib/TaxLogic";
import { CIVIL_MEAL_ALLOWANCE_2026, CIVIL_PENSION_2026 } from "@/lib/civilServantAllowances2026";
import { withholdingIncomeTax2026 } from "@/lib/withholdingTaxTable2026";

/** 군인연금법 제42조제2항(2026-12-10 시행본, 2026-12-25 확인): 기준소득월액의 7퍼센트, 상한은 공무원 평균액의 180퍼센트 */
export const MILITARY_PENSION = { rate: 0.07, capMultiplier: 1.8 } as const;

/** 회사원 — 본인 1명, 비과세 식대 월 20만원 */
function employeeNet(annualWon: number): number {
  return calculateSalary2026(annualWon, 200_000, 1, 0).netPay;
}

/** 공무원연금·군인연금 가입자 — 본인 1명, 고용보험 없음. 급식비(meal)가 금액에 들어 있으면 비과세로 뺀다 */
function publicOfficerNet(annualWon: number, pension: NonNullable<JobPayGuide["publicPension"]>, meal: number): number {
  const rates = CURRENT_INSURANCE_RATES;
  const monthly = annualWon / 12;
  const base = Math.max(0, monthly - (pension.mealIncluded ? meal : 0));
  const military = pension.fund === "military";
  const cap = military ? CIVIL_PENSION_2026.avgBaseIncome * MILITARY_PENSION.capMultiplier : CIVIL_PENSION_2026.cap;
  const contribution = floorTo10(Math.min(base, cap) * (military ? MILITARY_PENSION.rate : CIVIL_PENSION_2026.rate));
  const health = floorTo10(base * rates.HEALTH_INSURANCE);
  const longTermCare = floorTo10(health * rates.LONG_TERM_CARE_RATIO);
  const incomeTax = withholdingIncomeTax2026(base, 1, 0);
  const localIncomeTax = floorTo10(incomeTax * rates.LOCAL_INCOME_TAX_RATIO);
  return monthly - contribution - health - longTermCare - incomeTax - localIncomeTax;
}

/** 세전 연봉(만원) → 세후 월급(만원). meal 은 비과세 급식비(월, 원)로, 공무원 정액급식비와 다를 때만 넘긴다 */
export function jobPayMonthlyNet(annualManwon: number, publicPension?: JobPayGuide["publicPension"], meal: number = CIVIL_MEAL_ALLOWANCE_2026): number {
  const won = annualManwon * 10_000;
  return Math.round((publicPension ? publicOfficerNet(won, publicPension, meal) : employeeNet(won)) / 10_000);
}
