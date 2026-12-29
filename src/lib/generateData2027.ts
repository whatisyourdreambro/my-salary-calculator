// src/lib/generateData2027.ts
//
// /table/2027/{annual,monthly,weekly,hourly} 표의 행 데이터 (2026-08-30 신설, 성장 제안 ④).
//
// 2027 요율 상태 (검증 2026-08-30 · 건보 2026-09-25 재검증):
// - 국민연금 근로자 5.0% — ★확정 (연금개혁법 법정 스케줄, 2027-01-01 시행)
// - 최저시급 10,700원 / 월 2,236,300원 — ★확정 (고용노동부 고시 제2026-60호)
// - 건강보험 — ★확정: 2027 동결 (2026과 동일 총 7.19%·근로자 3.595%, 건정심 2026-09-08 의결
//   — 보건복지부 보도자료 2026-09-08 보험정책과, 2026년 제15차 건강보험정책심의위원회)
// - 장기요양 — ★확정: 2027 건강보험료의 13.90% (2026년 제5차 장기요양위원회 2026-10-30 의결,
//   소득 대비 0.9994% — 보건복지부 보도자료 2026-10-30)
// - 간이세액표 — 새 표가 공포되기 전: 2026-03-01 지급분부터 쓰는 표 그대로 (페이지 고지 배너 필수)
// - 고용보험 1.0% — 2026-12-29 국무회의 의결, 2027-01-01 시행. 실업급여 요율 2.0%(근로자·회사 각 0.9%→1.0%) — 안은 고용노동부 보도자료
//   2026-09-01(고용보험위원회 「고용보험 제도개편 방안」 심의, moel.go.kr news_seq=19866).
//   값과 공포 확인 조건은 taxConstants2027.ts 머리 주석을 따른다.
//
// ★ 갱신 슬롯: ① (완료 2026-09-25) 건보 2027 동결 확정 — 2026 정본 참조 유지 (건정심 2026-09-08)
//   ② (완료 2026-11-01) 장기요양료율 13.90% 확정 반영 ③ 2027년 2월 — 간이세액표(소득세) 개정 여부
//   ④ 2027년 7월 — 연금 기준소득월액 상·하한 재조정.
//   ⑤ 고용보험 실업급여 요율 법령 개정 공포 시 — employment 교체 + 요율표·표 4종 고지 문구 동기화
//      (healthRate2027Freeze.test.ts 의 employment 준용 단언도 함께 수정).
//   요율 값은 src/lib/taxConstants2027.ts(INSURANCE_RATES_2027·_STATUS)가 정본이다(2026-09-25 N3) —
//   ⑤ 는 그 파일만 고치면 4표·요율표·1/1 현행 포인터(src/config/currentRates.ts)에 일괄 반영된다.
//
// 표시 엔진: TaxLogic.calculateSalary2026(…, INSURANCE_RATES_2027) — /table/2026 표·상세 페이지(/salary/[amount])와
// 같은 함수·같은 기준(비과세 식대 월 20만원·본인 1인, 보험료 10원 미만 절사). 2026-11-18 N2-lib-08 B 전에는
// 요율 코어(calculator.ts)를 써서 '2026比' 열이 두 표의 실제 차이와 어긋났고, 1/1 포인터 전환 뒤 각 행이 링크하는
// /salary/[amount](TaxLogic+2027) 값과도 달랐다. changeValue = 이 표의 행 − 같은 연봉의 /table/2026/annual 행
// (연금 +0.25%p·장기요양 13.14→13.90% 효과, 음수). calculateNetSalary2027·NET_SALARY_RATES_2027 은
// /minimum-wage-2027·시급·주급 표의 시뮬레이터 카드용으로 남긴다(요율 코어도 10원 절사 — N2-lib-08 A).

import type { AdvancedSettings } from "@/app/types";
import { MINIMUM_WAGE_2027 } from "@/config/minimumWage";
import {
  calculateNetSalaryWithRates,
  toNetSalaryRates,
  type NetSalaryRates,
} from "./calculator";
import { calculateSalary2026 } from "./TaxLogic";
import { INSURANCE_RATES_2026 } from "./taxConstants2026";
import { INSURANCE_RATES_2027 } from "./taxConstants2027";
import type { SalaryData as SalaryDataRow } from "./generateData";
import type { SalaryData as SalaryDataAnnual } from "./generateData2026";

/** 2027 최저시급 10,700원 — 고용노동부 고시 제2026-60호 (값은 config/minimumWage.ts 정본) */
export const MIN_WAGE_2027 = MINIMUM_WAGE_2027.hourly;
/** 2027 최저임금 월 환산액 2,236,300원 (209h) — 고시 원문과 같은 값 */
export const MIN_WAGE_2027_MONTHLY = MINIMUM_WAGE_2027.monthly;

// 연금 5.0%(★확정, 총 10.0%의 근로자 절반)·건보 2027 동결(★확정, 2026 정본값 참조)·장기요양 13.90%(★확정)·고용 2026 준용 —
// 값과 확정 상태는 taxConstants2027.ts 정본. 연금 상·하한은 2027-06-30까지 2026-07 고시값 유지
// (2027-07 재조정 예정 — toNetSalaryRates 가 PENSION_BASE_2026 을 쓴다).
export const NET_SALARY_RATES_2027: NetSalaryRates = toNetSalaryRates(INSURANCE_RATES_2027);

// 표 4종 공통 기준 — 비과세 식대 월 20만원 (2026 표·상세 페이지와 동일)
const NON_TAXABLE_MONTHLY = 200_000;

/** 2027 요율 단일 계산 — InteractiveTable calculationFn 등에서 사용 */
export function calculateNetSalary2027(
  annualSalary: number,
  nonTaxableAmount: number,
  dependents: number,
  children: number,
  advancedSettings: AdvancedSettings
) {
  return calculateNetSalaryWithRates(
    annualSalary,
    nonTaxableAmount,
    dependents,
    children,
    advancedSettings,
    NET_SALARY_RATES_2027
  );
}

// 연봉 → weekly/hourly 표 행 (generateData.ts SalaryData shape)
function buildRow2027(annualSalary: number, preTax: number): SalaryDataRow {
  if (annualSalary <= 0) {
    return {
      preTax, monthlyNet: 0, health: 0, employment: 0, longTermCare: 0,
      pension: 0, incomeTax: 0, localTax: 0, totalDeduction: 0,
    };
  }
  const nonTaxable = Math.min(NON_TAXABLE_MONTHLY, Math.floor(annualSalary / 12));
  // generateData.ts buildRow 와 같은 함수·같은 매핑 — 요율만 2027
  const r = calculateSalary2026(annualSalary, nonTaxable, 1, 0, INSURANCE_RATES_2027);
  return {
    preTax,
    monthlyNet: r.netPay,
    health: r.healthInsurance,
    employment: r.employmentInsurance,
    longTermCare: r.longTermCare,
    pension: r.nationalPension,
    incomeTax: r.incomeTax,
    localTax: r.localIncomeTax,
    totalDeduction: r.totalDeductions,
  };
}

/** /table/2027/{annual,monthly} — 2,400만~2억 100만 단위 177행 (2026 격자와 동일) */
export function generateAnnualSalaryTableData2027(): SalaryDataAnnual[] {
  const data: SalaryDataAnnual[] = [];
  for (let salary = 24000000; salary <= 200000000; salary += 1000000) {
    const t27 = calculateSalary2026(salary, NON_TAXABLE_MONTHLY, 1, 0, INSURANCE_RATES_2027);
    // t26.netPay 는 /table/2026/annual 의 같은 연봉 행 그대로 — '2026比' 열 = 두 표에 보이는 금액의 차
    const t26 = calculateSalary2026(salary, NON_TAXABLE_MONTHLY, 1, 0, INSURANCE_RATES_2026);
    data.push({
      preTax: salary,
      monthlyNet: t27.netPay,
      totalDeduction: t27.totalDeductions,
      pension: t27.nationalPension,
      // 표시 관행 유지 (2026 표와 동일): health = 건보+장기요양, incomeTax = 소득세+지방세
      health: t27.healthInsurance + t27.longTermCare,
      employment: t27.employmentInsurance,
      incomeTax: t27.incomeTax + t27.localIncomeTax,
      // 2027 vs 2026 — 연금 4.75→5.0%·장기요양 13.14→13.90% 인상 효과 (통상 음수)
      changeValue: t27.netPay - t26.netPay,
    });
  }
  return data;
}

/** /table/2027/weekly — 주급 20만~300만원 5만원 단위 (2026과 동일 격자) */
export function generateWeeklyPayTableData2027(): SalaryDataRow[] {
  const steps: number[] = [];
  for (let weekly = 200000; weekly <= 3000000; weekly += 50000) steps.push(weekly);
  return steps.map((weekly) => buildRow2027(weekly * 52, weekly));
}

/** /table/2027/hourly — 9,500~50,000원 + 2027 최저시급 10,700원 행 명시 */
export function generateHourlyWageTableData2027(): SalaryDataRow[] {
  const steps: number[] = [];
  for (let hourly = 9500; hourly <= 30000; hourly += 500) steps.push(hourly);
  steps.push(MIN_WAGE_2027); // 2027 최저시급 행
  for (let hourly = 31000; hourly <= 50000; hourly += 1000) steps.push(hourly);
  return [...new Set(steps)]
    .sort((a, b) => a - b)
    .map((hourly) => buildRow2027(hourly * 209 * 12, hourly));
}
