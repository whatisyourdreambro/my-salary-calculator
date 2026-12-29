// src/lib/publicPay2027.ts
//
// 2027 봉급 쪽(일반직·교사·경찰·소방)과 실수령액 계산기 글이 함께 쓰는 세후·단가 계산과 표기.
// 금액은 렌더할 때 봉급표에서 셈한다. 2027 봉급은 공포된 표(PAY_FULL_2027)가 있으면 그 금액, 없으면 2026년 봉급 × 1.039 예상치다
// (civilServantNetPay.ts civilPayOf). 그래서 표가 들어오면 문장과 표가 손대지 않아도 확정 금액으로 바뀐다.
// 본인 1명, 다른 공제 없음을 놓은 값이다. 문구는 쪽마다 따로 쓴다(같은 문장을 두 쪽에 쓰지 않는다).

import {
  CIVIL_DEFAULT_INPUT,
  CIVIL_RANKS,
  civilPayOf,
  computeCivilNetPay,
  floor10,
  overtimePrices,
  type CivilEngineOptions,
  type CivilKind,
  type CivilNetPayResult,
  type OvertimePrices,
} from "./civilServantNetPay";
import { ALLOWANCE_DECREE_2027, CIVIL_RULES_2026, CIVIL_RULES_2027, type CivilAllowanceRules } from "./civilServantAllowances2027";
import { CIVIL_HAZARD_ALLOWANCE_2026 } from "./civilServantAllowances2026";
import { approvedPoliceFireEntry } from "./payForecast2027";
import { PAY_FULL_2027, pay2027Date } from "./payTablesFull2027";
import { POLICE_FIRE_PAY_FULL_2026 } from "./payTablesFull2026";
import { INSURANCE_RATES_2027 } from "./taxConstants2027";
import { INSURANCE_RATES_2026, PENSION_BASE_2026 } from "./taxConstants2026";

type PayYear = 2026 | 2027;

/** 2027 봉급표가 공포됐으면 그 날('2027년 1월 ○일'), 아니면 null */
export const PAY_2027_DATE: string | null = PAY_FULL_2027 ? pay2027Date(PAY_FULL_2027.basis) : null;

/** 개정 수당규정까지 공포됐는지 — 봉급표보다 먼저 켜지 않는다 */
export const ALLOWANCE_2027_CONFIRMED = PAY_FULL_2027 !== null && ALLOWANCE_DECREE_2027 !== null;

/** 2027년분 단가와 수당을 셈할 때 쓰는 값: 시행 중인 규정, 그리고 12월 22일 예고된 개정안 */
export const RULES_IN_FORCE_2027: CivilAllowanceRules = ALLOWANCE_2027_CONFIRMED ? CIVIL_RULES_2027 : CIVIL_RULES_2026;
export const RULES_DRAFT_2027: CivilAllowanceRules = CIVIL_RULES_2027;

/** 위험근무수당 월액(갑종 + 가산금) — 2027년에 시행 중인 금액, 그리고 개정안대로일 때의 금액 */
export const HAZARD_2027 = CIVIL_HAZARD_ALLOWANCE_2026.gap + RULES_IN_FORCE_2027.hazardSurcharge;
export const HAZARD_DRAFT_2027 = CIVIL_HAZARD_ALLOWANCE_2026.gap + RULES_DRAFT_2027.hazardSurcharge;

export const won = (n: number) => n.toLocaleString("ko-KR");
/** 만원, 소수 첫째 자리 — 2,288,730 → 228.9 */
export const man = (n: number) => (n / 10000).toFixed(1);
/** 만원, 정수 — 34,276,080 → 3,428 */
export const manInt = (n: number) => won(Math.round(n / 10000));
/** 인상률(%), 소수 첫째 자리 */
export const risePct = (before: number, after: number) => ((after / before - 1) * 100).toFixed(1);
/** 인상률(%), 정수 — '13%쯤' */
export const risePctInt = (before: number, after: number) => String(Math.round((after / before - 1) * 100));

/** 급수·계급 이름 → 직종과 봉급표 열 */
function rankOf(name: string): { kind: CivilKind; rank: number } {
  for (const kind of ["general", "police", "fire", "teacher"] as const) {
    const rank = CIVIL_RANKS[kind].indexOf(name);
    if (rank >= 0) return { kind, rank };
  }
  throw new Error(`[publicPay2027] 모르는 급수·계급: ${name}`);
}

export const payOf = (name: string, hobong: number, year: PayYear = 2027): number => {
  const { kind, rank } = rankOf(name);
  return civilPayOf(kind, rank, hobong, year);
};

export interface PublicPayCase {
  /** 급수·계급 이름 — '9급', '순경', '소방사', '교사' */
  name: string;
  hobong: number;
  /** 정근수당과 가산금을 정하는 근무연수 */
  years: number;
  /** 한 달 시간외근무 시간 — 일반직은 월 15일 이상 출근하면 나오는 정액분 10시간이 보통이다 */
  hours?: number;
  homeroom?: boolean;
  /** 위험근무수당(소방은 화재진화수당까지)을 받는 자리 */
  field?: boolean;
}

/** 한 사람의 월급 — 연도·수당 값·달을 바꿔 셈한다. 2027년은 기본으로 시행 중인 수당 값을 쓴다 */
export function payCase(c: PublicPayCase, options: Pick<CivilEngineOptions, "year" | "rules" | "month" | "pay"> = {}): CivilNetPayResult {
  const { kind, rank } = rankOf(c.name);
  const year = options.year ?? 2027;
  const rules = options.rules ?? (year === 2027 ? RULES_IN_FORCE_2027 : CIVIL_RULES_2026);
  // 순경·소방사 1호봉은 의결된 1호봉 인상률로 셈한다(봉급표가 공포되면 null 이라 확정표를 쓴다)
  const pay = options.pay ?? (year === 2027 && c.hobong === 1 && (c.name === "순경" || c.name === "소방사") ? approvedPoliceFireEntry(POLICE_FIRE_PAY_FULL_2026[0][1] ?? 0) ?? undefined : undefined);
  return computeCivilNetPay(
    {
      ...CIVIL_DEFAULT_INPUT,
      kind,
      rank,
      hobong: c.hobong,
      yearsOfService: c.years,
      overtimeHours: c.hours ?? 0,
      homeroom: c.homeroom ?? false,
      hazard: c.field ? "gapPlus" : "none",
      otherTaxableMonthly: c.field && kind === "fire" ? rules.rescueFire : 0,
    },
    { ...options, year, rules, ...(pay ? { pay } : {}) },
  );
}

/** 9급 1호봉 평달(근무 1년 미만, 시간외 정액분 10시간) — 여러 쪽의 첫 답이 같은 숫자를 쓴다 */
export const GENERAL_ENTRY = payCase({ name: "9급", hobong: 1, years: 0, hours: 10 });
export const GENERAL_ENTRY_2026 = payCase({ name: "9급", hobong: 1, years: 0, hours: 10 }, { year: 2026 });

/** 초과근무수당 단가 — hobong 은 교사만 쓴다(단가 기준이 호봉 구간마다 다르다) */
export function unitPrices(name: string, year: PayYear, rules: CivilAllowanceRules = year === 2027 ? RULES_IN_FORCE_2027 : CIVIL_RULES_2026, hobong = 1): OvertimePrices {
  const { kind, rank } = rankOf(name);
  return overtimePrices(kind, rank, hobong, year, rules);
}

/** 한 해 세전을 열두 달로 나눈 한 달치 — 정부가 말하는 '월 300만원'의 셈 */
export const monthlyAverage = (r: CivilNetPayResult) => Math.round(r.annual.annualGross / 12);
/** 명절휴가비 두 번과 정근수당 두 번의 한 달치 */
export const bonusPerMonth = (r: CivilNetPayResult) => Math.round((r.annual.holidayBonusTotal + r.annual.jeonggeunTotal) / 12);

export interface ContractTeacherPay {
  nationalPension: number;
  employment: number;
  net: number;
}

/**
 * 기간제 교사의 평달 세후 — 공무원연금 대신 국민연금과 고용보험에 든다. 정규 교사와 견주려고 보험료를 똑같이 한 해 평균
 * (정근수당·명절휴가비 포함)에 매긴다. 건강보험과 세금은 정규 교사와 같다.
 */
export function contractTeacherPay(regular: CivilNetPayResult): ContractTeacherPay {
  const nationalPension = floor10(Math.min(regular.baseIncome, PENSION_BASE_2026.MAX_MONTHLY) * INSURANCE_RATES_2027.NATIONAL_PENSION);
  const employment = floor10(regular.baseIncome * INSURANCE_RATES_2027.EMPLOYMENT_INSURANCE);
  return {
    nationalPension,
    employment,
    net: regular.grossMonthly - nationalPension - employment - regular.health - regular.longTermCare - regular.incomeTax - regular.localIncomeTax,
  };
}

/** 고용보험 요율의 해 — 2027년 인상안(본인 1.0%)이 공포되어 값이 바뀌면 2027 */
export const EMPLOYMENT_RATE_YEAR: PayYear = INSURANCE_RATES_2027.EMPLOYMENT_INSURANCE === INSURANCE_RATES_2026.EMPLOYMENT_INSURANCE ? 2026 : 2027;
