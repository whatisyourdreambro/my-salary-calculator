// src/lib/eitc.ts
//
// 근로장려금 금액 — /earned-income-credit 의 계산기와 산정표가 함께 쓴다 (2026-12-27).
//
//  - 기준은 소득이 생긴 해로 갈린다. 2026년 소득은 2027년 3월·5월 신청까지 종전 기준, 2027년 소득은 2027년 9월 신청부터 오른 기준이다
//    (조세특례제한법 법률 제22152호, 2026-12-22 공포 — 제100조의3 제1항 제2호, 제100조의5 제1항, 부칙 제61조. law.go.kr 에서 표까지 확인).
//  - 실제 지급액은 계산식이 아니라 근로장려금산정표(같은 법 시행령 별표 11, 2025-02-28 개정)로 정한다. 소득 10만원마다 한 줄이고 1천원에서 올린다.
//    늘어나는 구간은 그 줄의 끝 금액, 줄어드는 구간은 첫 금액으로 셈한다. 홑벌이의 400만원 미만은 단독가구 금액이 더 커서 그 금액을 쓴다.
//    eitc2027.test.ts 가 별표 11 의 447줄 전부를 견준다.
//  - 2027년 소득분의 산정표는 2026년 12월 27일까지 나오지 않았다(시행령 개정 전). 그래서 2027년은 법의 계산식을 지금 산정표와 같은 방법으로 셈한 값이다.
//    새 별표 11 이 공포되면(2027년 2월쯤) 표를 받아 견주고, 다르면 여기를 고친다.
//  - 화면 기본값은 2026년 소득이다. 2027년 9월 신청이 시작되면 EITC_DEFAULT_YEAR 를 2027 로 바꾼다.

export type EitcYear = 2026 | 2027;
export type EitcHousehold = "single" | "one-earner" | "dual-earner";
/** 소득이 늘 때 금액이 늘어나는 구간, 최대액을 받는 구간, 줄어드는 구간 */
export type EitcZone = "rising" | "flat" | "falling";

export interface EitcRule {
  /** 이 금액부터는 받지 못한다(만원) */
  maxIncome: number;
  /** 최대액을 받는 소득의 시작과 끝(만원) */
  peakStart: number;
  peakEnd: number;
  /** 최대 지급액(만원) */
  maxBenefit: number;
}

export const EITC_YEARS: readonly EitcYear[] = [2026, 2027];
export const EITC_DEFAULT_YEAR: EitcYear = 2026;
export const EITC_HOUSEHOLDS: readonly EitcHousehold[] = ["single", "one-earner", "dual-earner"];

export const EITC_RULES: Readonly<Record<EitcYear, Readonly<Record<EitcHousehold, EitcRule>>>> = {
  2026: {
    single: { maxIncome: 2200, peakStart: 400, peakEnd: 900, maxBenefit: 165 },
    "one-earner": { maxIncome: 3200, peakStart: 700, peakEnd: 1400, maxBenefit: 285 },
    "dual-earner": { maxIncome: 4400, peakStart: 800, peakEnd: 1700, maxBenefit: 330 },
  },
  2027: {
    single: { maxIncome: 2600, peakStart: 400, peakEnd: 900, maxBenefit: 180 },
    "one-earner": { maxIncome: 3700, peakStart: 700, peakEnd: 1400, maxBenefit: 310 },
    "dual-earner": { maxIncome: 5200, peakStart: 800, peakEnd: 1800, maxBenefit: 360 },
  },
};

/** 재산이 이만큼이면 절반만 받는다(만원) — 제100조의5 제4항 */
export const EITC_PROPERTY_HALF = 17000;
/** 재산이 이만큼이면 받지 못한다(만원) — 제100조의3 제1항 제4호 */
export const EITC_PROPERTY_MAX = 24000;
/** 맞벌이는 부부 각각 300만원 이상이라 합계가 이보다 적을 수 없다(만원) — 제100조의3 제5항 제3호 */
export const EITC_DUAL_MIN = 600;

const MAN = 10_000;
/** 나눗셈의 작은 오차 때문에 한 칸 더 올라가지 않게 */
const ceilTo = (won: number, unit: number) => Math.ceil(won / unit - 1e-9) * unit;

export function eitcZone(incomeMan: number, rule: Pick<EitcRule, "peakStart" | "peakEnd">): EitcZone {
  if (incomeMan < rule.peakStart) return "rising";
  return incomeMan <= rule.peakEnd ? "flat" : "falling";
}

/** 법의 계산식 — 소득(원)에 대한 금액(원), 올림 전 */
function formula(incomeWon: number, { maxIncome, peakStart, peakEnd, maxBenefit }: EitcRule): number {
  if (incomeWon <= peakStart * MAN) return (incomeWon * maxBenefit) / peakStart;
  if (incomeWon <= peakEnd * MAN) return maxBenefit * MAN;
  return (maxBenefit * (maxIncome * MAN - incomeWon)) / (maxIncome - peakEnd);
}

/**
 * 산정표가 10만원 줄을 한 번 더 나누는 곳(원) — 금액이 3만원, 1만 5천원 밑으로 내려가는 소득이다.
 * 2026년은 별표 11 에 적힌 그대로(맞벌이 칸은 다른 가구의 나누는 곳에서도 다시 셈한다), 2027년은 같은 방법으로 셈해 100원에서 올린 값이다.
 */
const EXTRA_LINES: Readonly<Record<EitcYear, Readonly<Record<EitcHousehold, readonly number[]>>>> = {
  2026: {
    single: [21_770_000, 21_881_900],
    "one-earner": [31_810_600, 31_905_300],
    "dual-earner": [21_770_000, 21_881_900, 31_810_600, 31_905_300, 43_754_600, 43_877_300],
  },
  2027: {
    single: [25_716_700, 25_858_400],
    "one-earner": [36_777_500, 36_888_800],
    "dual-earner": [51_716_700, 51_858_400],
  },
};

/** 산정표의 금액(원). 소득이 기준을 넘거나 표에 없으면 0 */
export function eitcTableAmount(incomeMan: number, household: EitcHousehold, year: EitcYear): number {
  const rule = EITC_RULES[year][household];
  const income = Math.round(incomeMan * MAN);
  if (!(income >= 40_000) || incomeMan >= rule.maxIncome) return 0;
  if (household === "dual-earner" && incomeMan < EITC_DUAL_MIN) return 0;
  const line = Math.floor(income / 100_000) * 100_000;
  if (income < rule.peakStart * MAN) {
    const amount = ceilTo(formula(income < 70_000 ? 70_000 : line + 100_000, rule), 1000);
    // 홑벌이의 적은 소득은 단독가구 식이 더 많다. 산정표가 그 금액을 쓴다
    return household === "one-earner" && income < EITC_RULES[year].single.peakStart * MAN ? Math.max(amount, eitcTableAmount(incomeMan, "single", year)) : amount;
  }
  const from = EXTRA_LINES[year][household].reduce((best, extra) => (extra <= income && extra > best ? extra : best), line);
  const amount = formula(from, rule);
  return amount < 15_000 ? 0 : ceilTo(amount, 1000);
}

/** 최소 지급액 — 제100조의7 제3항. 깎인 뒤 1만 5천원이 안 되면 없고, 늘어나는 구간은 10만원, 줄어드는 구간은 3만원까지 올려 준다 */
export function eitcDecide(won: number, zone: EitcZone): number {
  if (won < 15_000) return 0;
  if (zone === "rising") return Math.max(100_000, won);
  return zone === "falling" ? Math.max(30_000, won) : won;
}

export interface EitcResult {
  status: "eligible" | "over-property" | "over-income" | "not-dual" | "no-income";
  zone: EitcZone;
  /** 재산을 보기 전의 산정표 금액(원) */
  table: number;
  /** 재산이 1억 7천만원 이상이라 절반이 됐나 */
  halved: boolean;
  /** 제때(3월·5월·9월) 신청했을 때 한 해에 받는 금액(원) */
  amount: number;
  /** 6월 1일~11월 30일에 늦게 신청했을 때 — 95% (제100조의7 제2항) */
  late: number;
  /** 9월에 신청해 12월에 먼저 받는 35%. 15만원이 안 되면 12월에는 없고 6월에 한꺼번에 받는다(시행령 제100조의9 제4항) */
  december: number;
}

export function eitcResult({ income, property, household, year }: { income: number; property: number; household: EitcHousehold; year: EitcYear }): EitcResult {
  const rule = EITC_RULES[year][household];
  const zone = eitcZone(income, rule);
  const none = { zone, table: 0, halved: false, amount: 0, late: 0, december: 0 };
  if (property >= EITC_PROPERTY_MAX) return { ...none, status: "over-property" };
  if (!(income > 0)) return { ...none, status: "no-income" };
  if (income >= rule.maxIncome) return { ...none, status: "over-income" };
  if (household === "dual-earner" && income < EITC_DUAL_MIN) return { ...none, status: "not-dual" };
  const table = eitcTableAmount(income, household, year);
  const halved = property >= EITC_PROPERTY_HALF;
  const due = halved ? table / 2 : table;
  const amount = eitcDecide(due, zone);
  const first = Math.round(due * 0.35);
  return { status: "eligible", zone, table, halved, amount, late: eitcDecide(due * 0.95, zone), december: first >= 150_000 ? first : 0 };
}
