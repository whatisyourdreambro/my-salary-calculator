// src/lib/freelancerCalculator.ts

import { calculateSalary2026 } from "./TaxLogic";

// 인적용역 사업소득 원천징수 세율(소득세법 제129조 제1항 제3호). 지방소득세는 소득세의 10%.
// 2027-01-01 지급분부터 2%(합계 2.2%, 법률 제22151호 부칙 제16조). 2026년 지급분은 3%(합계 3.3%)였다.
// 의료보건 용역·보험모집인·방문판매원·음료품 배달원은 3%(합계 3.3%) 그대로다.
const FREELANCER_INCOME_TAX_RATE = 0.02;
const LOCAL_TAX_RATIO = 0.1;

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
 * @returns 월 실수령액, 공제액 합계, 각 공제 항목
 */
export function calculatePartTimeSalary(
 income: number,
 taxType: "freelancer" | "part_time"
) {
 if (!Number.isFinite(income) || income <= 0) return { ...ZERO_RESULT };

 if (taxType === "freelancer") {
 const incomeTax = Math.round(income * FREELANCER_INCOME_TAX_RATE);
 const localTax = Math.round(income * FREELANCER_INCOME_TAX_RATE * LOCAL_TAX_RATIO);
 const totalDeduction = incomeTax + localTax;
 return {
 ...ZERO_RESULT,
 netPay: Math.round(income - totalDeduction),
 totalDeduction,
 incomeTax,
 localTax,
 };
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
