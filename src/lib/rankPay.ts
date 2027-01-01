// src/lib/rankPay.ts
//
// 계급·급수별 월급 쪽(/military-pay/[rank]·/police-pay/[rank]·/firefighter-pay/[rank]·/civil-servant-pay/[rank]·/teacher-pay/[rank])과
// /job/civil-servant-9·7·5 맨 아래 표의 계산. 서버에서만 쓴다.
//
// 봉급은 저장소의 봉급표, 세후는 이미 있는 엔진(civilServantNetPay.ts·militaryNetPay.ts·annualGradePay.ts)에서 나온다. 여기서는
// 호봉마다 어떤 조건을 넣는지만 정한다:
//   - 본인 1명, 시간외근무 10시간(한 달 15일 이상 출근하면 나오는 몫, 업무지침 제7장). 시간외근무수당이 없는 계급은 0시간
//   - 근무연수(정근수당과 가산금): 경찰·소방·일반직은 '호봉 − 1'. 군인은 군인보수법 별표 2 의 복무기간(호봉 − 1 이 아니다).
//     교감·교장은 '호봉 − 10'(4년제 사범대를 나와 9호봉에서 시작하고 1급 정교사가 되어 한 호봉이 오른 사람)
//   - 연봉제(5급·4급·경정·총경)는 봉급표의 금액으로 연봉을 정하는 지침의 방법
// 화면의 해는 그 묶음의 봉급표가 공포된 가장 새 해다. 2027년 표가 자료에 들어오면 모든 쪽의 글과 금액이 저절로 2027년이 된다.

import {
  CIVIL_DEFAULT_INPUT,
  CIVIL_PAY_YEAR,
  civilHobongOptions,
  civilPayOf,
  computeCivilNetPay,
  overtimePricesOf,
  type CivilNetPayResult,
} from "./civilServantNetPay";
import { MILITARY_PAY_FULL, MILITARY_RANKS, type MilitaryRank } from "./militaryPayFull";
import { MILITARY_YEAR, hasOvertime, militaryPayOf, officerPay, officerPosition, officerUnitPrices } from "./militaryNetPay";
import { GENERAL_GRADES_FULL, GENERAL_PAY_FULL_2026, POLICE_FIRE_PAY_FULL_2026, POLICE_FIRE_RANKS_FULL } from "./payTablesFull2026";
import { PAY_2027_PAGES_MODIFIED, PAY_APPROVAL_2027, PAY_FULL_2027 } from "./payTablesFull2027";
import { ALLOWANCE_2027_CONFIRMED, RULES_IN_FORCE_2027, payCase, unitPrices } from "./publicPay2027";
import { CIVIL_RULES_2026, type CivilAllowanceRules } from "./civilServantAllowances2027";
import { annualGradeOvertime, annualGradePay, annualGradePosition, annualGradeTablePay, isAnnualGrade, startingSalary, type AnnualGrade } from "./annualGradePay";

export type PayYear = 2026 | 2027;
export type RankFamily = "military" | "police" | "fire" | "general" | "teacher";

/** 호봉이 있는 계급·급수 */
export type SteppedRank =
  | MilitaryRank
  | "순경" | "경장" | "경사" | "경위" | "경감"
  | "소방사" | "소방교" | "소방장" | "소방위" | "소방경"
  | "9급" | "8급" | "7급" | "6급"
  | AnnualGrade
  | "교감" | "교장";

const isMilitary = (name: string): name is MilitaryRank => (MILITARY_RANKS as readonly string[]).includes(name);
const isTeacher = (name: string): name is "교감" | "교장" => name === "교감" || name === "교장";

/** 그 묶음의 봉급표가 공포된 가장 새 해 — 제목과 표의 해 */
export const rankYear = (family: RankFamily): PayYear => (family === "military" ? MILITARY_YEAR : CIVIL_PAY_YEAR);
export const yearOfRank = (name: SteppedRank): PayYear => (isMilitary(name) ? MILITARY_YEAR : CIVIL_PAY_YEAR);

/** 개정 수당규정까지 공포된 뒤인지 — 봉급표보다 먼저 켜지지 않는다 */
export const allowancesConfirmed = (family: RankFamily): boolean => rankYear(family) === 2027 && ALLOWANCE_2027_CONFIRMED;
const rulesOf = (year: PayYear): CivilAllowanceRules => (year === 2027 ? RULES_IN_FORCE_2027 : CIVIL_RULES_2026);

/** 쪽의 수정일 — 처음 낸 날, 2027년 봉급표가 들어오면 그 표를 확인한 날 */
export const RANK_PAGES_PUBLISHED = "2026-12-26";
export function rankPagesModified(family: RankFamily): string {
  if (rankYear(family) === 2026) return RANK_PAGES_PUBLISHED;
  return family === "military" ? MILITARY_PAY_FULL[2027]!.amended : PAY_2027_PAGES_MODIFIED;
}

/** 군인보수법 별표 2 — 1호봉이 끝나는 복무 연수. 2호봉부터는 1년에 하나씩이다(소령 1호봉은 7년 미만, 2호봉은 7년 이상) */
export const SERVICE_FIRST: Readonly<Record<MilitaryRank, number>> = {
  하사: 1, 중사: 3, 상사: 6, 원사: 14, 준위: 1, 소위: 1, 중위: 2, 대위: 4, 소령: 7, 중령: 10, 대령: 13, 준장: 19, 소장: 21,
};
/** 그 복무 연수에 해당하는 호봉 */
export const stepAtService = (rank: MilitaryRank, years: number): number =>
  Math.min(lastStep(rank), years < SERVICE_FIRST[rank] ? 1 : years - SERVICE_FIRST[rank] + 2);
/** 그 호봉의 복무기간 — '5년 이상'의 5. 1호봉은 0 */
export const serviceFrom = (rank: MilitaryRank, step: number): number => (step === 1 ? 0 : SERVICE_FIRST[rank] + step - 2);

/** 표에서 놓는 근무연수. 군인 1호봉은 칸이 여러 해라 그 칸의 마지막 해를 쓴다(대위 1호봉은 3년 — 임관 3년이 지나야 대위가 된다) */
export function yearsOfStep(name: SteppedRank, step: number): number {
  if (isMilitary(name)) return step === 1 ? SERVICE_FIRST[name] - 1 : serviceFrom(name, step);
  return Math.max(0, isTeacher(name) ? step - 10 : step - 1);
}

const columnOf = (name: SteppedRank): number => {
  const police = POLICE_FIRE_RANKS_FULL.findIndex((rank) => rank.police === name || rank.fire === name);
  return 1 + (police >= 0 ? police : GENERAL_GRADES_FULL.indexOf(name));
};
export function lastStep(name: SteppedRank): number {
  if (isMilitary(name)) return MILITARY_PAY_FULL[2026]!.grid.filter((row) => row[MILITARY_RANKS.indexOf(name)] !== null).length;
  if (isTeacher(name)) return civilHobongOptions("teacher", 0).length;
  const table = GENERAL_GRADES_FULL.includes(name) ? GENERAL_PAY_FULL_2026 : POLICE_FIRE_PAY_FULL_2026;
  return table.filter((row) => row[columnOf(name)] !== null).length;
}

/**
 * 7~9급과 순경·소방사의 1호봉 — 2026년 12월 29일 국무회의가 의결한 1호봉 인상률(5.9%)로 셈한 2027년 봉급, 백원 단위.
 * 봉급표가 공포되면 null 이라 그 표를 쓴다. 다른 호봉은 공통 인상률이다.
 */
function approvedEntry(name: SteppedRank, step: number, year: PayYear): number | undefined {
  if (year !== 2027 || step !== 1 || PAY_FULL_2027 || !PAY_APPROVAL_2027) return undefined;
  if (!["9급", "8급", "7급"].includes(name) && !(PAY_APPROVAL_2027.entryRateCoversPoliceFire && (name === "순경" || name === "소방사"))) return undefined;
  return Math.round((payCase({ name, hobong: 1, years: 0 }, { year: 2026 }).pay * (1 + PAY_APPROVAL_2027.entryRate)) / 100) * 100;
}
/** 공포되기 전의 예상에 넣은 인상률(%) — '5.9' 또는 '3.9' */
export const draftRaise = (name: SteppedRank, step: number): string => (approvedEntry(name, step, 2027) ? (PAY_APPROVAL_2027!.entryRate * 100).toFixed(1) : "3.9");

/** 봉급표의 월 봉급. 공포되지 않은 해는 의결된 인상률을 넣은 예상(공통 3.9%, 7~9급·순경·소방사 1호봉 5.9%) */
export function tablePay(name: SteppedRank, step: number, year: PayYear = yearOfRank(name)): number {
  if (isMilitary(name)) return militaryPayOf(name, step, year);
  if (isAnnualGrade(name)) return annualGradeTablePay(name, step, year);
  if (isTeacher(name)) return civilPayOf("teacher", 0, step, year);
  return approvedEntry(name, step, year) ?? payCase({ name, hobong: step, years: 0 }, { year }).pay;
}

export interface StepPay {
  step: number;
  years: number;
  /** 월 봉급 */
  pay: number;
  /** 평달 세전 — 봉급과 매달 나오는 수당. 연봉제는 연봉 ÷ 12 에 연봉 밖 급여를 더한 값 */
  gross: number;
  net: number;
  /** 연금 기여금, 건강·장기요양보험료, 소득세와 지방소득세 */
  contribution: number;
  health: number;
  tax: number;
  /** 한 해 세전 — 정근수당과 명절휴가비 두 번씩 포함, 성과상여금(성과연봉) 제외 */
  annual: number;
  /** 연봉제의 연봉 */
  salary?: number;
}

const HOURS = 10;

/** 교장·교감의 매달 수당 — 직급보조비(별표 15 와 비고 2), 보전수당(별표 11), 관리업무수당 7.8%(교장)·시간외 10시간(교감) */
export const SCHOOL_HEAD = {
  교장: { position: 450_000, keep: 70_000, managementRate: 0.078 },
  교감: { position: 300_000, keep: 10_000, managementRate: 0 },
} as const;
/** 교감 시간외근무 1시간 — 25호봉 봉급으로 셈한다(수당규정 별표 12) */
export const viceOvertime = (year: PayYear, rules: CivilAllowanceRules = rulesOf(year)): number =>
  overtimePricesOf(civilPayOf("teacher", 0, 25, year) * rules.overtimeRateBase).hour;
/** 교장 관리업무수당 월액 — 10원 미만은 버린다. 원으로 반올림한 뒤 버리면 36호봉(444,529.8원)이 10원 많아지므로 정수로 셈한다 */
export const principalManagement = (step: number, year: PayYear): number =>
  Math.floor(Math.round(civilPayOf("teacher", 0, step, year) * SCHOOL_HEAD.교장.managementRate * 1000) / 10_000) * 10;

export interface PayOptions {
  year?: PayYear;
  /** 파출소·소방서처럼 위험근무수당(소방은 화재진화수당까지)을 받는 자리 */
  field?: boolean;
  hours?: number;
  month?: "regular" | "january" | "february";
  years?: number;
  /** 의무복무기간이 3년을 넘는 장교(사관학교 졸업자) — 소위·중위의 정근수당 가산금을 넣는다 */
  longTerm?: boolean;
}

const fromCivil = (step: number, years: number, r: CivilNetPayResult): StepPay => ({
  step,
  years,
  pay: r.pay,
  gross: r.grossMonthly,
  net: r.net,
  contribution: r.contribution,
  health: r.health + r.longTermCare,
  tax: r.incomeTax + r.localIncomeTax,
  annual: r.annual.annualGross,
});

/** 한 호봉의 세전·세후·한 해 세전 */
export function stepPay(name: SteppedRank, step: number, options: PayOptions = {}): StepPay {
  const year = options.year ?? yearOfRank(name);
  const years = options.years ?? yearsOfStep(name, step);
  const hours = options.hours ?? HOURS;
  const month = options.month ?? "regular";
  if (isMilitary(name)) {
    // 2027년 예상은 시행 중인 수당 값(2026년)으로, 공포된 뒤에는 그해의 값으로 셈한다
    const r = officerPay({ rank: name, hobong: step, years, hours, longTerm: options.longTerm }, { year, rules: rulesOf(year), month });
    return { step, years, pay: r.pay, gross: r.gross, net: r.net, contribution: r.contribution, health: r.health, tax: r.tax, annual: r.annualGross };
  }
  if (isAnnualGrade(name)) {
    const salary = startingSalary(name, step, year);
    const r = annualGradePay(name, salary, year, hours, rulesOf(year));
    return { ...r, step, years, pay: annualGradeTablePay(name, step, year), annual: salary + (r.gross - r.monthly) * 12, salary };
  }
  if (isTeacher(name)) {
    const head = SCHOOL_HEAD[name];
    const extra = name === "교장" ? principalManagement(step, year) : viceOvertime(year) * hours;
    const input = { ...CIVIL_DEFAULT_INPUT, kind: "teacher" as const, hobong: step, yearsOfService: years, overtimeHours: 0, otherTaxableMonthly: head.position + head.keep + extra };
    return fromCivil(step, years, computeCivilNetPay(input, { year, rules: rulesOf(year), month }));
  }
  return fromCivil(step, years, payCase({ name, hobong: step, years, hours, field: options.field }, { year, month, pay: approvedEntry(name, step, year) }));
}

/** 1호봉부터 마지막 호봉까지 */
export const stepRows = (name: SteppedRank, year: PayYear = yearOfRank(name)): StepPay[] =>
  Array.from({ length: lastStep(name) }, (_, i) => stepPay(name, i + 1, { year }));

/** 시간외근무 1시간 단가 — 시간외근무수당이 없는 계급은 0 */
export function overtimeHour(name: SteppedRank, year: PayYear = yearOfRank(name), rules: CivilAllowanceRules = rulesOf(year)): number {
  if (isMilitary(name)) return hasOvertime(name) ? officerUnitPrices(name, year, rules).hour : 0;
  if (isAnnualGrade(name)) return annualGradeOvertime(name, year, rules);
  if (isTeacher(name)) return name === "교감" ? viceOvertime(year, rules) : 0;
  return unitPrices(name, year, rules).hour;
}

/** 직급보조비 월액 */
export function positionPay(name: SteppedRank, year: PayYear = yearOfRank(name)): number {
  if (isTeacher(name)) return SCHOOL_HEAD[name].position;
  if (isAnnualGrade(name)) return annualGradePosition(name);
  if (isMilitary(name)) return officerPosition(name, rulesOf(year));
  return payCase({ name, hobong: 1, years: 0 }, { year }).items.find((item) => item.key === "position")!.amount;
}
