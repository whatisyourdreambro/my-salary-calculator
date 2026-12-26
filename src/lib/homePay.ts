// 홈 연봉 계산기의 한 달 급여 — 미리 보기(치는 동안)와 "결과 확인하기"가 같은 함수를 쓴다 (2026-12-27).
// 세금·보험료 계산은 종전 엔진 그대로다(TaxLogic.calculateSalary2026 · freelancerCalculator.calculatePartTimeSalary). 여기서는 고르고 모으기만 한다.
import { calculatePartTimeSalary } from "@/lib/freelancerCalculator";
import type { MonthlyPay } from "@/lib/payParts";
import { calculateSalary2026 } from "@/lib/TaxLogic";

export type IncomeType = "regular" | "freelancer" | "part_time";
export type PayBasis = "annual" | "monthly";

export type HomePay = MonthlyPay & { totalDeduction: number };

export interface HomePayInput {
  incomeType: IncomeType;
  /** 직장인: 연 환산한 세전 연봉(원) */
  annualSalary: number;
  /** 프리랜서·알바: 월 소득(원) */
  monthlyIncome: number;
  nonTaxableMonthly: number;
  dependents: number;
  children: number;
}

export function homePay({ incomeType, annualSalary, monthlyIncome, nonTaxableMonthly, dependents, children }: HomePayInput): HomePay {
  if (incomeType === "regular") {
    const tax = calculateSalary2026(annualSalary, nonTaxableMonthly, dependents, children);
    return { monthlyNet: tax.netPay, totalDeduction: tax.totalDeductions, pension: tax.nationalPension, health: tax.healthInsurance,
      longTermCare: tax.longTermCare, employment: tax.employmentInsurance, incomeTax: tax.incomeTax, localTax: tax.localIncomeTax };
  }
  const pay = calculatePartTimeSalary(monthlyIncome, incomeType);
  return { monthlyNet: pay.netPay, totalDeduction: pay.totalDeduction, pension: pay.nationalPension, health: pay.healthInsurance,
    longTermCare: pay.longTermCare, employment: pay.employmentInsurance, incomeTax: pay.incomeTax, localTax: pay.localTax };
}

/**
 * 연봉 칸을 월급 칸으로(또는 거꾸로) 바꿀 때의 금액. 5,000만원을 그대로 두면 "월급 5,000만원"이 된다.
 * 연봉 → 월급은 만원, 월급 → 연봉은 10만원에서 반올림한다 → 만원 단위 월급으로 갔다가 돌아와도 흔한 연봉은 그대로다.
 */
export const toMonthlyPay = (annual: number) => Math.round(annual / 12 / 10_000) * 10_000;
export const toAnnualPay = (monthly: number) => Math.round((monthly * 12) / 100_000) * 100_000;
