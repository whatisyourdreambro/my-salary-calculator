// src/lib/yearEndResult2026.ts
//
// '연말정산 결과 보는 법'(/year-end-tax-settlement-2026)에 나오는 보기 금액 — 글에 숫자로 적지 않고 사이트 엔진으로 셈한다 (2026-12-27).
//
//  - 결정세액: calculateYearEndTax (/year-end-tax 와 같은 엔진, 2026년 귀속 상수). 본인 한 명의 기본공제만 넣는다.
//  - 매달 뗀 세금: 근로소득 간이세액표(withholdingIncomeTax2026) — 부양가족 없음, 100%. 자녀가 없으면 2026년 1~2월분 표와 3월분부터의 표가 같다.
//  - 서류를 안 낸 사람: 본인 기본공제·표준세액공제만(소득세법 제137조 제3항). 국세청 문답(2026년 귀속 '연말정산 방법' 2번)은 여기에
//    근로소득공제·근로소득세액공제만 더한다. 그래서 국민연금·건강보험·고용보험료를 0 으로 넘긴다.
//  - 지방소득세: 결정세액의 10%(지방세법 제103조의15)에서 매달 뗀 지방소득세(소득세의 10%, 10원 미만 버림)를 뺀다. 국세청 근로자용 안내문의
//    보기(결정 200,000 / 20,000, 기납부 234,240 / 23,420, 차감 -34,240 / -3,420)와 같은 방식이다.
//  - 성과급에서 뗀 세금: 지급대상기간이 정해지지 않은 상여(소득세법 제136조 제1항 제2호 — 1월부터 준 달까지로 나눠 간이세액표를 적용).
//  - 값은 y27YearEndResult.test.ts 가 손으로 셈한 값과 견준다. ★2026년 귀속 값이다 — 2027년 귀속 글을 쓸 때는 새 파일을 만든다.
//  서버 전용(쪽과 글 부품에서만 가져온다).

import { calculateYearEndTax, deriveAnnualSocialInsurance2026, type TaxInputs } from "@/lib/yearEndTaxCalculator";
import {
  INSURANCE_RATES_2026,
  PENSION_ACCOUNT_CREDIT_2026,
} from "@/lib/taxConstants2026";
import { WITHHOLDING_CHILD_DEDUCTION_2026, withholdingIncomeTax2026 } from "@/lib/withholdingTaxTable2026";

const LOCAL = INSURANCE_RATES_2026.LOCAL_INCOME_TAX_RATIO;
/** 소수점 오차를 지우고 버림 */
const floorTo = (value: number, unit: number) => Math.floor(Math.round(value * 1000) / 1000 / unit) * unit;

type Papers = Partial<Pick<TaxInputs, "creditCard" | "debitCardAndCash" | "pensionSavings" | "dependents">>;

/** 서류를 하나도 안 낸 사람 — 회사가 본인 기본공제와 표준세액공제만 넣는다 */
const NO_PAPERS = { nationalPension: 0, healthInsurance: 0, employmentInsurance: 0 } as const;

function settle(grossSalary: number, papers: Papers | typeof NO_PAPERS = {}) {
  return calculateYearEndTax({
    grossSalary,
    prepaidTax: 0,
    ...deriveAnnualSocialInsurance2026(grossSalary),
    dependents: 1,
    disabledDependents: 0,
    seniorDependents: 0,
    housingSubscription: 0,
    creditCard: 0,
    debitCardAndCash: 0,
    traditionalMarket: 0,
    publicTransport: 0,
    children: 0,
    childTaxCreditEligibleChildren: 0,
    birthsOrAdoptions: 0,
    pensionSavings: 0,
    irp: 0,
    lifeInsurance: 0,
    medicalExpenses: 0,
    educationExpenses: 0,
    donation: 0,
    monthlyRent: 0,
    ...papers,
  });
}

/** 월급에서 뗀 세금 — ratio 는 근로자가 고른 비율(80·100·120%) */
function withheld(monthlyPay: number, months: number, ratio = 1) {
  const tax = floorTo(withholdingIncomeTax2026(monthlyPay) * ratio, 10);
  return { tax: tax * months, local: floorTo(tax * LOCAL, 10) * months };
}

export interface ReceiptFigures {
  /** 21번 총급여 */
  grossSalary: number;
  /** 47번 종합소득 과세표준 */
  taxBase: number;
  /** 48번 산출세액 */
  calculatedTax: number;
  /** 70번 세액공제 계 */
  taxCredit: number;
  /** 71번 결정세액 — 소득세, 지방소득세 */
  determined: number;
  determinedLocal: number;
  /** 72번 기납부세액 종(전)근무지 — 전 직장 영수증의 결정세액 */
  previous: number;
  previousLocal: number;
  /** 73번 기납부세액 주(현)근무지 */
  current: number;
  currentLocal: number;
  /** 75번 차감징수세액 — 마이너스면 환급, 플러스면 추가 납부 */
  due: number;
  dueLocal: number;
  /** 소득세와 지방소득세를 더한 금액(부호 그대로) */
  total: number;
}

function receipt(
  grossSalary: number,
  current: { tax: number; local: number },
  papers: Papers | typeof NO_PAPERS = {},
  previous = 0,
): ReceiptFigures {
  const r = settle(grossSalary, papers);
  const determinedLocal = floorTo(r.determinedTax * LOCAL, 1);
  const previousLocal = floorTo(previous * LOCAL, 1);
  const due = r.determinedTax - previous - current.tax;
  const dueLocal = determinedLocal - previousLocal - current.local;
  return {
    grossSalary,
    taxBase: r.taxBase,
    calculatedTax: r.calculatedTax,
    taxCredit: r.taxCredit,
    determined: r.determinedTax,
    determinedLocal,
    previous,
    previousLocal,
    current: current.tax,
    currentLocal: current.local,
    due,
    dueLocal,
    total: due + dueLocal,
  };
}

/** 카드 2,000만원 — 신용카드 1,500만원, 체크카드·현금영수증 500만원 */
const CARD = { creditCard: 15_000_000, debitCardAndCash: 5_000_000 } as const;

// ── 보기 셋 ────────────────────────────────────────────────
/** 돌려받는 사람 — 월급 375만원(총급여 4,500만원), 카드 2,000만원, 연금저축 300만원 */
export const REFUND_PENSION_SAVINGS = 3_000_000;
export const REFUND_EXAMPLE = receipt(45_000_000, withheld(3_750_000, 12), { ...CARD, pensionSavings: REFUND_PENSION_SAVINGS });
/** 위 사람의 연금저축 세액공제 — 총급여 5,500만원 이하 15% */
export const REFUND_PENSION_CREDIT = REFUND_PENSION_SAVINGS * PENSION_ACCOUNT_CREDIT_2026.RATE_HIGH;

/** 결정세액 0원 — 9월에 입사한 신입, 월급 280만원 */
export const ZERO_MONTHLY = 2_800_000;
export const ZERO_MONTHS = 4;
export const ZERO_EXAMPLE = receipt(ZERO_MONTHLY * ZERO_MONTHS, withheld(ZERO_MONTHLY, ZERO_MONTHS), NO_PAPERS);

/** 더 내는 사람 — 6월까지 월급 400만원, 7월에 옮긴 회사에서 450만원, 카드 2,000만원 */
const FORMER = withheld(4_000_000, 6);
/** 전 직장이 퇴사한 달에 한 정산 — 반년치 급여, 서류 없이 */
export const FORMER_DETERMINED = settle(24_000_000, NO_PAPERS).determinedTax;
export const FORMER_WITHHELD = FORMER.tax;
export const FORMER_REFUND = FORMER_WITHHELD - FORMER_DETERMINED;
export const MORE_EXAMPLE = receipt(51_000_000, withheld(4_500_000, 6), CARD, FORMER_DETERMINED);
/** 두 회사가 한 해 동안 뗀 세금과 견주면 — 마이너스면 한 해로는 돌려받은 셈 */
export const MORE_WHOLE_YEAR = MORE_EXAMPLE.determined - FORMER.tax - MORE_EXAMPLE.current;

// ── 더 내게 된 이유의 크기 ─────────────────────────────────
/** 이유를 견주는 사람 — 총급여 5,000만원, 부양가족 없음, 카드 2,000만원 */
export const BASE_SALARY = 50_000_000;
const BASE_MONTHLY = Math.round(BASE_SALARY / 12);
export const BASE_PERSON = receipt(BASE_SALARY, withheld(BASE_MONTHLY, 12), CARD);
/** 매달 80%만 뗐을 때 한 해에 덜 뗀 소득세 */
export const LESS_AT_80_PERCENT = BASE_PERSON.current - withheld(BASE_MONTHLY, 12, 0.8).tax;
/** 기본공제 대상이던 가족 한 명이 빠지면 늘어나는 소득세 */
export const ONE_DEPENDENT_LESS = settle(BASE_SALARY, CARD).determinedTax - settle(BASE_SALARY, { ...CARD, dependents: 2 }).determinedTax;
/** 8세 이상 20세 이하 자녀 — 2026년 3월분부터 매달 덜 떼는 금액의 열 달 치 [1명, 2명]. 종전 표의 공제액은 국세청 신고안내(2026년 귀속) 7쪽 */
export const CHILD_WITHHOLDING_BEFORE = [12_500, 29_160] as const;
const CHILD_MONTHS = 10;
export const CHILD_LESS_WITHHELD = [
  (WITHHOLDING_CHILD_DEDUCTION_2026.ONE - CHILD_WITHHOLDING_BEFORE[0]) * CHILD_MONTHS,
  (WITHHOLDING_CHILD_DEDUCTION_2026.TWO - CHILD_WITHHOLDING_BEFORE[1]) * CHILD_MONTHS,
] as const;

// ── 서류를 안 냈을 때 ─────────────────────────────────────
/** 위 사람이 공제신고서를 안 냈을 때 */
export const BASE_WITHOUT_PAPERS = receipt(BASE_SALARY, withheld(BASE_MONTHLY, 12), NO_PAPERS);
/** 서류를 안 내도 결정세액이 0원인 가장 많은 총급여(만원 단위) — 부양가족 없음 */
export const ZERO_TAX_SALARY_MANWON = (() => {
  let manwon = 500;
  while (settle((manwon + 1) * 10_000, NO_PAPERS).determinedTax === 0) manwon += 1;
  return manwon;
})();

// ── 성과급 ────────────────────────────────────────────────
export const BONUS = 10_000_000;
/** 성과급에 붙는 한 해 소득세 — 총급여 5,000만원인 위 사람 */
export const BONUS_TAX = settle(BASE_SALARY + BONUS, CARD).determinedTax - BASE_PERSON.determined;
/** 그 성과급을 준 달에 떼는 소득세 */
export function bonusWithheld(month: number): number {
  const both = withholdingIncomeTax2026(Math.round(BONUS / month) + BASE_MONTHLY) * month;
  return both - withholdingIncomeTax2026(BASE_MONTHLY) * month;
}

// ── 글자로 ────────────────────────────────────────────────
/** "1,389,702" — 마이너스는 영수증처럼 '-' */
export const num = (value: number) => value.toLocaleString("ko-KR");
/** "1,389,702원" */
export const won = (value: number) => `${num(value)}원`;
