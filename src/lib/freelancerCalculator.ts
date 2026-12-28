// src/lib/freelancerCalculator.ts

import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import { calculateSalary2026 } from "./TaxLogic";
import { withheld } from "./withholding";

/** 프리랜서 대금에서 떼는 세율 — 33(2026년 지급분) 또는 22(2027년 1월 1일 지급분부터). 셈과 근거는 withholding.ts */
export type FreelancerRate = 33 | 22;
/** 따로 고르지 않을 때 — 계산에 쓰는 요율의 해를 따른다 */
export const CURRENT_FREELANCER_RATE: FreelancerRate = CURRENT_RATES_YEAR >= 2027 ? 22 : 33;

const ZERO_RESULT = {
 netPay: 0,
 totalDeduction: 0,
 incomeTax: 0,
 localTax: 0,
 nationalPension: 0,
 healthInsurance: 0,
 longTermCare: 0,
 employmentInsurance: 0,
};

/**
 * 원천징수만 하는 사업소득 또는 4대보험 적용 아르바이트 급여를 계산합니다.
 * @param income 월 소득 (세전)
 * @param taxType 세금 종류 ('freelancer' 또는 'part_time')
 * @param rate 프리랜서일 때 떼는 세율(돈을 받는 날로 정한다)
 * @returns 월 실수령액, 공제액 합계, 각 공제 항목
 */
export function calculatePartTimeSalary(
 income: number,
 taxType: "freelancer" | "part_time",
 rate: FreelancerRate = CURRENT_FREELANCER_RATE,
) {
 if (!Number.isFinite(income) || income <= 0) return { ...ZERO_RESULT };

 if (taxType === "freelancer") {
 const cut = withheld(income, rate);
 return { ...ZERO_RESULT, netPay: cut.net, totalDeduction: cut.tax, incomeTax: cut.income, localTax: cut.local };
 }

 // 4대보험 적용 (월 60시간 이상 근로자 기준). 세법상 근로소득자이므로 직장인 탭과 같은 엔진을 그대로 쓴다
 // (본인 1명·비과세 0원). 요율은 현행 포인터(src/config/currentRates.ts)를 따른다.
 // 2026-12-25: 종전에는 같은 식을 따로 적어 보험료를 10원 미만에서 자르지 않았다 — 직장인 탭과 몇십 원씩 달랐고,
 // 화면의 공제 항목을 더해도 총 공제액과 1~2원 어긋났다.
 const salary = calculateSalary2026(income * 12, 0, 1, 0);
 return {
 // 월 소득이 국민연금 하한 보험료보다도 작은 입력(예: 1원)에서 실수령이 음수로 보이지 않게 한다.
 netPay: Math.max(0, salary.netPay),
 totalDeduction: salary.totalDeductions,
 incomeTax: salary.incomeTax,
 localTax: salary.localIncomeTax,
 nationalPension: salary.nationalPension,
 healthInsurance: salary.healthInsurance,
 longTermCare: salary.longTermCare,
 employmentInsurance: salary.employmentInsurance,
 };
}
