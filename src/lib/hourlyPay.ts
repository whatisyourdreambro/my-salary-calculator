// 시급 → 한 달에 받는 돈: 일한 시간 + 주휴수당 + 야간수당 − 떼는 세금·보험료.
//
// 근거 (2026-12-27 확인)
//  - 주휴수당: 근로기준법 제55조·제18조 제3항, 시행령 제30조 — 4주 평균 주 15시간 이상이고 그 주를 개근한 사람. 주 40시간까지 5분의 1(8시간)
//  - 한 달: 주 40시간 + 주휴 8시간 = 48시간을 209시간으로 치는 최저임금 월 환산액의 자(최저임금법 시행령 제5조) → 주 시간 × 209 ÷ 48
//  - 야간수당: 근로기준법 제56조 제3항 — 밤 10시부터 아침 6시까지 시급의 50%를 더 준다. 상시 5명 이상인 곳(같은 법 제11조, 시행령 별표 1)
//  - 국민연금·건강보험은 한 달 소정근로시간 60시간부터. 그 아래는 3개월 이상 일하는 사람의 고용보험료만(고용보험법 시행령 제3조).
//    고용보험은 2027-01-01 부터 시간 대신 월 보수로 가르지만(법률 제21473호, 제10조 제1항 제2호) 3개월 이상 이어서 일하는 사람은
//    그대로 든다(같은 조 제2항 제2호) — 이 셈은 바뀌지 않는다
import { CURRENT_INSURANCE_RATES } from "@/config/currentRates";
import { MONTHLY_HOURS } from "@/config/minimumWage";
import { calculateSalary2026 } from "@/lib/TaxLogic";
import { withheld } from "@/lib/withholding";

/** 한 달 = 209 ÷ 48 주 */
export const WEEKS = MONTHLY_HOURS / 48;

/** 떼는 것 — 0 없음, 33·22 사업소득 원천징수(lib/withholding.ts), 4 4대보험과 근로소득세 */
export type HourlyCut = 0 | 33 | 22 | 4;

export function hourlyPay(hourly: number, weekHours: number, night: number, cut: HourlyCut) {
  const holidayHours = weekHours >= 15 ? Math.min(weekHours, 40) / 5 : 0;
  const work = hourly * WEEKS * weekHours;
  const holiday = hourly * WEEKS * holidayHours;
  const nightPay = hourly * 0.5 * WEEKS * Math.min(night, weekHours);
  const gross = Math.round(work + holiday + nightPay);
  /** 한 달 소정근로시간(주휴 빼고, 1년 365일 ÷ 7일 ÷ 12달) */
  const short = (weekHours * 365) / 84 < 60;
  const deduction = cut === 33 || cut === 22 ? withheld(gross, cut).tax
    : cut === 4 ? (short ? Math.floor((gross * CURRENT_INSURANCE_RATES.EMPLOYMENT_INSURANCE) / 10) * 10 : calculateSalary2026(gross * 12, 0, 1, 0).totalDeductions)
    : 0;
  return { hours: WEEKS * (weekHours + holidayHours), work, holiday, nightPay, gross, short, deduction, net: gross - deduction, yearly: Math.round((work + holiday + nightPay) * 12) };
}
