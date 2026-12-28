// 야간·연장·휴일 수당과 하루 일당 — 시급이나 월급에서 통상시급을 구해 셈한다.
//
// 근거 (2026-12-27 확인)
//  - 근로기준법 제56조: 연장근로 50%, 밤 10시~아침 6시 50%, 휴일근로 8시간까지 50%·넘긴 시간 100% 를 더 준다. 겹치면 따로따로 더한다. 상시 5명 이상인 곳(제11조, 시행령 별표 1)
//  - 월급에서 통상시급: 주 40시간이면 209시간으로 나눈다(시행령 제6조 제2항 제4호, 최저임금법 시행령 제5조 제1항 제3호)
//  - 일용근로자 소득세: (일당 − 15만원) × 6% 에서 55% 를 뺀다(소득세법 제47조 제2항·제129조 제1항 제4호·제59조 제3항). 떼는 세금이 1,000원이 안 되면 떼지 않는다(제86조)
//  - 끝수: 10원 미만은 버린다(국고금 관리법 제47조, 지방회계법 제55조)
import { CURRENT_INSURANCE_RATES } from "@/config/currentRates";
import { MONTHLY_HOURS } from "@/config/minimumWage";

/** 이 금액부터는 시급이 아니라 월급으로 읽는다 */
export const MONTHLY_FROM = 200_000;

/** 시급 칸에 월급을 넣어도 통상시급으로 */
export const ordinaryHourly = (wage: number): number => (wage >= MONTHLY_FROM ? wage / MONTHLY_HOURS : wage);

const ten = (n: number) => Math.floor(n / 10 + 1e-9) * 10;

/** 일용근로자의 하루치에서 떼는 것 */
export function dayLabour(day: number) {
  const national = ten(Math.max(0, day - 150_000) * 0.06 * 0.45);
  const income = national < 1_000 ? 0 : national;
  const local = ten(income * 0.1);
  const employment = ten(day * CURRENT_INSURANCE_RATES.EMPLOYMENT_INSURANCE);
  return { income, local, tax: income + local, employment, net: Math.round(day) - income - local - employment };
}
