// 연봉 인상 계산 — 계산기(Client.tsx)와 쪽의 글·표(page.tsx, RaiseTables.tsx)가 함께 쓰는 한 벌의 셈.
//
// 세후 금액은 홈 연봉 계산기와 같은 엔진(TaxLogic, 간이세액표)과 현행 요율(CURRENT_INSURANCE_RATES)이다.
// 조건은 비과세 식대 월 20만원, 본인 1인, 자녀 0명(홈·연봉표 기본값). 해가 바뀌면 요율 포인터를 따라 함께 바뀐다.
// (2026-12-26: 종전에는 2026년 요율 고정이었다. 쪽이 '2027'을 다루게 되면서 홈 계산기와 같은 요율을 쓴다.)
import { CURRENT_INSURANCE_RATES } from "@/config/currentRates";
import { calculateSalary2026 } from "@/lib/TaxLogic";

/**
 * 계산기 안의 안내 글에 쓰는 최근 평균(%) — 2026년 1~9월 월급 전체와 기본급·고정 수당.
 * 자료 파일(src/data/payRaiseStats.ts)을 브라우저로 보내지 않으려고 따로 둔다. 두 값이 같은지는 y27RaisePages.test.ts 가 지킨다.
 */
export const RECENT_AVERAGE = { total: 3.3, base: 2.3 } as const;

/** 세전 연봉 → 한 해 세후 금액 */
export function calcAnnualNet(salary: number): number {
  if (salary <= 0) return 0;
  return calculateSalary2026(salary, 200_000, 1, 0, CURRENT_INSURANCE_RATES).netPay * 12;
}

export interface NetGain {
  /** 늘어나는 세후 연봉 */
  yearly: number;
  /** 늘어나는 세후 월급 */
  monthly: number;
  /** 늘어난 세전 연봉 가운데 손에 남는 비율(%) */
  keptPercent: number;
}

/** 연봉이 raisePercent% 오르면 늘어나는 세후 금액 */
export function netGain(salary: number, raisePercent: number): NetGain {
  const yearly = calcAnnualNet(salary * (1 + raisePercent / 100)) - calcAnnualNet(salary);
  const gross = salary * (raisePercent / 100);
  return { yearly, monthly: yearly / 12, keptPercent: gross > 0 ? (yearly / gross) * 100 : 0 };
}

/** 같은 인상률이 다섯 해 이어질 때, 지금 연봉이 그대로인 것보다 더 받는 세후 합계 */
export function fiveYearGain(salary: number, raisePercent: number): number {
  const now = calcAnnualNet(salary);
  let total = 0;
  let next = salary;
  for (let year = 1; year <= 5; year++) {
    next *= 1 + raisePercent / 100;
    total += calcAnnualNet(next) - now;
  }
  return total;
}
