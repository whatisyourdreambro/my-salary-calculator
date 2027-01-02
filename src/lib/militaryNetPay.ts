// src/lib/militaryNetPay.ts
//
// 군 간부(하사~소장)의 월급 세후 — /military-pay-2026 과 계급별 월급 쪽(/military-pay/[rank]). 공무원 실수령액 계산기(civilServantNetPay.ts)에는 군 간부가 없다.
// 셈은 그 엔진과 같다: 봉급 + 과세 수당 + 급식비 − 기여금 − 건강·장기요양보험료 − 소득세(간이세액표) − 지방소득세.
// 군인만 다른 것:
//   - 급식비는 해마다 예산으로 정한다(아래 MILITARY_MEAL). 2026년에는 공무원 정액급식비 16만원보다 적다
//   - 기여금 7%, 상한은 공무원 평균 기준소득월액의 180% (군인연금법 제42조)
//   - 직급보조비 별표 15 의 군인 칸, 정근수당 가산금 별표 2 제2호의 군인 칸(5년 이상 7년 미만 40,000원). 의무복무가 3년 이하인
//     군인은 가산금이 없다(별표 2 비고 나). 소위와 중위는 단기복무 장교로 본다. 의무복무가 10년인 사관학교 졸업자는 longTerm 으로 셈한다
//   - 시간외 단가의 기준호봉 별표 12. 소위와 하사는 기준호봉이 마지막 호봉이라 근속가봉(보수규정 제30조의2 제3항) 3회·5회를 더해야
//     업무지침(예규 제226호) 별표 2 의 단가 11,198원·10,883원과 같아진다
//   - 소령부터는 시간외근무수당이 없다(업무지침 제7장 별표 1). 대신 받는 관리업무수당은 국방부장관이 정하고 비율이 공개돼 있지 않아
//     (수당규정 별표 13 비고 1) 넣지 않는다 — 쪽마다 뺐다고 적는다
// 검산(2026-12-26): 여덟 계급의 2026년 시간외 단가가 업무지침 별표 2 와 같다. 하사 1호봉 평달 세후는 2,239,940원이다(2027-01-02, 급식비를 국방부 값으로 고침).

import { MILITARY_PAY_FULL, MILITARY_RANKS, type MilitaryRank } from "./militaryPayFull";
import { CIVIL_HOLIDAY_BONUS_RATE_2026, CIVIL_PENSION_2026 } from "./civilServantAllowances2026";
import { civilRulesOf, floor10, jeonggeunPct, overtimePricesOf, type CivilPayMonth, type OvertimePrices } from "./civilServantNetPay";
import type { CivilAllowanceRules } from "./civilServantAllowances2027";
import { forecast2027 } from "./civilServantPay";
import { INSURANCE_RATES_2026 } from "./taxConstants2026";
import { INSURANCE_RATES_2027 } from "./taxConstants2027";
import { withholdingIncomeTax2026 } from "./withholdingTaxTable2026";

type PayYear = 2026 | 2027;
export type OfficerRank = Extract<MilitaryRank, "하사" | "중사" | "상사" | "원사" | "준위" | "소위" | "중위" | "대위">;
/** 시간외근무수당이 없는 계급 */
export type SeniorRank = Extract<MilitaryRank, "소령" | "중령" | "대령" | "준장" | "소장">;

/** 2027년 별표 13 이 들어왔는지 — /military-pay-2026 의 글과 금액이 이 값으로 바뀐다 */
export const MILITARY_2027_CONFIRMED = MILITARY_PAY_FULL[2027] !== undefined;
/** 그 쪽이 보여 주는 봉급표의 해 */
export const MILITARY_YEAR: PayYear = MILITARY_2027_CONFIRMED ? 2027 : 2026;
const { extra } = MILITARY_PAY_FULL[MILITARY_YEAR]!;
/** 병 봉급(별표 13 비고 6) */
export const ENLISTED_PAY = { 이병: extra.이등병, 일병: extra.일등병, 상병: extra.상등병, 병장: extra.병장 } as const;

/**
 * 부대 밖에 사는 군 간부의 급식비(월, 원). 수당규정 제18조의 정액급식비는 월 16만원이지만 '예산의 범위에서' 주는 돈이고, 군 간부의 몫은 국방예산에 따로 적힌다.
 * 국방부 2027년 국방예산 확정 보도자료(2026-12-03, https://www.korea.kr/briefing/pressReleaseView.do?newsId=156792063):
 * '영외 거주간부 급식비 (2026) 월 13.7만원 → (2027) 16만원'. 국방부가 밝힌 하사 1호봉의 2026년 월평균 보수 282만5,680원도 16만원을 넣으면 2만원 넘친다.
 */
export const MILITARY_MEAL: Readonly<Record<PayYear, number>> = { 2026: 137_000, 2027: 160_000 };
const PENSION_RATE = 0.07;
const PENSION_CAP = CIVIL_PENSION_2026.avgBaseIncome * 1.8;

/** 별표 15 군인 칸 — 하사만 수당규정 개정안이 바꾼다(rules.sergeantPosition) */
const POSITION: Readonly<Record<Exclude<OfficerRank | SeniorRank, "하사">, number>> = {
  중사: 175_000, 상사: 180_000, 원사: 185_000, 준위: 200_000, 소위: 175_000, 중위: 175_000, 대위: 250_000,
  소령: 400_000, 중령: 500_000, 대령: 650_000, 준장: 750_000, 소장: 900_000,
};
/** 별표 2 제2호 군인 칸 — [이 연수 미만, 월액] */
const ADDON: ReadonlyArray<readonly [number, number]> = [[5, 30_000], [7, 40_000], [10, 50_000], [15, 60_000], [20, 80_000], [Infinity, 100_000]];
/** 별표 12 기준호봉. more 는 마지막 호봉 뒤 근속가봉의 횟수, raise 는 그 금액이 되는 승급(소위는 계급의 승급액, 하사는 최종 승급액) */
const OVERTIME_BASE: Readonly<Record<OfficerRank, { hobong: number; more?: number; raise?: number }>> = {
  대위: { hobong: 8 }, 중위: { hobong: 7 }, 소위: { hobong: 3, more: 3, raise: 2 }, 준위: { hobong: 11 },
  원사: { hobong: 1 }, 상사: { hobong: 7 }, 중사: { hobong: 9 }, 하사: { hobong: 10, more: 5, raise: 10 },
};
/** 8급 상당 이하 — 시간외 단가에 곱하는 비율이 다르다 */
const LOW_RATE: readonly OfficerRank[] = ["하사", "중사", "소위", "중위"];
const SHORT_SERVICE: readonly MilitaryRank[] = ["소위", "중위"];
/** 시간외근무수당은 대위까지다(업무지침 제7장 별표 1) */
export const hasOvertime = (rank: MilitaryRank): rank is OfficerRank => rank in OVERTIME_BASE;

/** 월 봉급. 2027년은 공포된 별표 13 이 있으면 그 금액, 없으면 2026년 봉급 × 1.039 (가정 계산에만 쓴다) */
export function militaryPayOf(rank: MilitaryRank, hobong: number, year: PayYear): number {
  const column = MILITARY_RANKS.indexOf(rank);
  const confirmed = MILITARY_PAY_FULL[year]?.grid[hobong - 1]?.[column];
  if (typeof confirmed === "number") return confirmed;
  const before = MILITARY_PAY_FULL[2026]!.grid[hobong - 1]?.[column];
  if (typeof before !== "number" || MILITARY_PAY_FULL[year]) throw new Error(`[militaryNetPay] ${year}년 ${rank} ${hobong}호봉 봉급이 없습니다`);
  return forecast2027(before);
}

export const officerPosition = (rank: OfficerRank | SeniorRank, rules: CivilAllowanceRules): number =>
  rank === "하사" ? rules.sergeantPosition : POSITION[rank];

/** 정근수당 가산금 월액 */
function officerAddon(rank: OfficerRank | SeniorRank, years: number, longTerm = false): number {
  if (!longTerm && SHORT_SERVICE.includes(rank)) return 0;
  const base = ADDON.find(([under]) => years < under)![1];
  return base + (years >= 25 ? 30_000 : years >= 20 ? 10_000 : 0);
}

/** 시간외·야간·휴일 단가 */
export function officerUnitPrices(rank: OfficerRank, year: PayYear, rules: CivilAllowanceRules = civilRulesOf(year)): OvertimePrices {
  const { hobong, more = 0, raise } = OVERTIME_BASE[rank];
  const step = raise ? militaryPayOf(rank, raise, year) - militaryPayOf(rank, raise - 1, year) : 0;
  return overtimePricesOf((militaryPayOf(rank, hobong, year) + more * step) * (LOW_RATE.includes(rank) ? rules.overtimeRateLow : rules.overtimeRateBase));
}

export interface OfficerPayCase {
  rank: OfficerRank | SeniorRank;
  hobong: number;
  /** 근무연수 — 병으로 복무한 기간도 들어간다 */
  years: number;
  /** 한 달 시간외근무 시간 */
  hours?: number;
  /** 의무복무기간이 3년을 넘는 장교 — 소위와 중위도 정근수당 가산금을 받는다 */
  longTerm?: boolean;
}

export interface OfficerPay {
  pay: number;
  gross: number;
  net: number;
  /** 군인연금 기여금 */
  contribution: number;
  /** 건강보험료와 장기요양보험료 */
  health: number;
  /** 소득세와 지방소득세 */
  tax: number;
  /** 정근수당·명절휴가비 1회분 */
  jeonggeunEach: number;
  holidayBonusEach: number;
  /** 월 지급액 × 12 + 정근수당 2회 + 명절휴가비 2회 */
  annualGross: number;
}

export function officerPay(
  c: OfficerPayCase,
  options: { year?: PayYear; rules?: CivilAllowanceRules; month?: CivilPayMonth; pay?: number } = {},
): OfficerPay {
  const year = options.year ?? 2026;
  const rates = year === 2027 ? INSURANCE_RATES_2027 : INSURANCE_RATES_2026;
  const rules = options.rules ?? civilRulesOf(year);
  const month = options.month ?? "regular";
  const pay = options.pay ?? militaryPayOf(c.rank, c.hobong, year);
  const overtime = hasOvertime(c.rank) ? officerUnitPrices(c.rank, year, rules).hour * (c.hours ?? 0) : 0;
  const taxable = pay + officerPosition(c.rank, rules) + officerAddon(c.rank, c.years, c.longTerm) + overtime;
  const holidayBonusEach = Math.floor(Math.round(pay * CIVIL_HOLIDAY_BONUS_RATE_2026 * 100) / 100);
  const jeonggeunEach = Math.floor((pay * jeonggeunPct(c.years)) / 100);
  const bonuses = (holidayBonusEach + jeonggeunEach) * 2;

  const baseIncome = Math.floor((taxable * 12 + bonuses) / 12);
  const contribution = floor10(Math.min(baseIncome, PENSION_CAP) * PENSION_RATE);
  const care = floor10(baseIncome * rates.HEALTH_INSURANCE);
  const health = care + floor10(care * rates.LONG_TERM_CARE_RATIO);

  const extra = month === "january" ? jeonggeunEach - overtime : month === "february" ? holidayBonusEach : 0;
  const incomeTax = floor10(withholdingIncomeTax2026(taxable + extra, 1, 0));
  const tax = incomeTax + floor10(incomeTax * rates.LOCAL_INCOME_TAX_RATIO);
  const meal = MILITARY_MEAL[year];
  const gross = taxable + meal + extra;
  return {
    pay,
    gross,
    net: gross - contribution - health - tax,
    contribution,
    health,
    tax,
    jeonggeunEach,
    holidayBonusEach,
    annualGross: (taxable + meal) * 12 + bonuses,
  };
}
