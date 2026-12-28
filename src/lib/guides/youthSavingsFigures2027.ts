// src/lib/guides/youthSavingsFigures2027.ts
//
// 청년미래적금 글(youth-jump-account-2026)의 만기 금액과 갈아타기 비교 — 글에 숫자로 적지 않고 여기서 셈한다 (2026-12-27).
//
//  - 이자는 단리다. 넣은 돈마다 예치한 달 수만큼 붙는다(36개월이면 36+35+…+1 = 666달치). 소득세·지방소득세·농어촌특별세가 없다
//    (조세특례제한법 제91조의25, 농어촌특별세법 제4조 제4호).
//  - 내가 넣은 돈에는 계약 금리(기본 + 우대), 정부 기여금에는 기본금리만 붙는다(취급은행 상품 안내 — 카카오뱅크 '정부기여금 유의사항').
//    이렇게 셈하면 금융위원회·서민금융진흥원이 발표한 최고금리 8% 금액(2,138만·2,255만·2,313만·2,507만원)과 만원 단위까지 같다.
//  - 금리는 2026년 1·2차 모집의 값이다(은행연합회 비교공시 2026-12-27: 14곳 모두 기본 5%). 3차 금리가 공시되면 RATE_BASE·RATE_TOP 을 고친다.
//    그때 카드 요약·검색 설명의 손으로 적은 금액도 함께 고친다(y27YouthSavings.test.ts 가 견준다).
//  - 서버 전용(글 본문을 만드는 모듈에서만 가져온다).

/** 기본금리 — 2026년 모집, 취급기관 14곳 모두 */
export const RATE_BASE = 0.05;
/** 우대금리를 모두 받았을 때 가장 높은 금리 — 2026년 모집 */
export const RATE_TOP = 0.08;
export const TERM_MONTHS = 36;
/** 보통 예금·적금은 이자에서 15.4%를 뗀다(소득세 14%, 지방소득세 1.4%) */
const AFTER_TAX = 1 - 0.154;

/** 정부 기여금 비율 — 2027년(금융위원회 2026-12-03, 서민금융진흥원 2026-12-23) */
export const SAVINGS_KINDS = [
  { name: "일반형", percent: 6 },
  { name: "우대형", percent: 15 },
  { name: "지방 중소기업", percent: 25 },
] as const;
export const SAVINGS_MONTHLY = [100_000, 300_000, 500_000] as const;

/** n달 동안 달마다 넣은 돈이 예치된 달 수의 합 — n + (n−1) + … + 1 */
const monthSum = (months: number) => (months * (months + 1)) / 2;

export interface FutureSavings {
  own: number;
  contribution: number;
  interest: number;
  total: number;
}

/** 청년미래적금을 3년 채웠을 때 — 월 납입(원), 기여금 비율(%), 내가 받는 금리 */
export function futureSavings(monthly: number, percent: number, ownRate = RATE_BASE): FutureSavings {
  const own = monthly * TERM_MONTHS;
  const contribution = (own * percent) / 100;
  const interest = ((monthly * ownRate + ((monthly * percent) / 100) * RATE_BASE) / 12) * monthSum(TERM_MONTHS);
  return { own, contribution, interest, total: own + contribution + interest };
}

/** 이자에서 15.4%를 떼는 보통 적금으로 같은 돈을 받으려면 몇 %여야 하나 */
export const equalTaxedRate = (monthly: number, percent: number, ownRate = RATE_BASE): number =>
  (futureSavings(monthly, percent, ownRate).total - monthly * TERM_MONTHS) / ((monthly / 12) * monthSum(TERM_MONTHS) * AFTER_TAX);

// ── 청년도약계좌에서 옮겼을 때 ─────────────────────────────────────────────────────────────
/** 도약계좌의 기본금리 — 처음 3년은 고정, 뒤 2년은 변동(금융위원회 2026-09-16 비교표의 높은 쪽: 4.5%, 3.0%) */
export const LEAP_RATE_FIXED = 0.045;
export const LEAP_RATE_VARIABLE = 0.03;
/** 총급여 2,400만원 초과~3,600만원 이하의 도약계좌 기여금 — 월 50만원까지 4.6%, 그 위 70만원까지 3%(금융위원회 2024-12-26) */
export const leapContribution = (monthly: number): number => Math.min(monthly, 500_000) * 0.046 + Math.max(0, monthly - 500_000) * 0.03;
/** 돌려받은 돈과 남는 돈을 두는 예금 — 2026년 10월 은행 저축성 예금 평균(한국은행, 신규취급액). 이자에서 15.4%를 뗀다 */
export const OUTSIDE_RATE = 0.0362;
const LEAP_MONTHS = 60;

/** 도약계좌에 months 달을 넣고 (특별중도해지나 만기로) 혜택을 다 받으며 찾는 돈 */
export function leapPayout(monthly: number, months: number): number {
  const paid = monthly + leapContribution(monthly);
  const fixed = Math.min(months, 36);
  const units = monthSum(fixed) * LEAP_RATE_FIXED + (monthSum(months) - monthSum(fixed)) * LEAP_RATE_VARIABLE;
  return paid * months + (paid * units) / 12;
}

const afterDeposit = (amount: number, months: number) => amount * (1 + (OUTSIDE_RATE * AFTER_TAX * months) / 12);
const taxedSavings = (monthly: number, months: number) => monthly * months + ((monthly * OUTSIDE_RATE) / 12) * monthSum(months) * AFTER_TAX;

/**
 * 도약계좌에 paidMonths 달을 넣은 사람이 미래적금으로 옮겼을 때, 그대로 두었을 때보다 더 갖게 되는 돈(원).
 * 두 통장이 모두 만기가 되는 날에 가진 돈을 견준다. 달마다 넣는 돈은 같다 — 미래적금 한도 50만원을 넘는 몫과 만기 뒤의 돈은 보통 예금·적금에 넣는다.
 */
export function switchGain(monthly: number, paidMonths: number, percent: number): number {
  const left = LEAP_MONTHS - paidMonths;
  const horizon = Math.max(left, TERM_MONTHS);
  const stay = afterDeposit(leapPayout(monthly, LEAP_MONTHS), horizon - left) + taxedSavings(monthly, horizon - left);
  const future = Math.min(monthly, 500_000);
  const move =
    afterDeposit(leapPayout(monthly, paidMonths), horizon) +
    afterDeposit(futureSavings(future, percent).total, horizon - TERM_MONTHS) +
    taxedSavings(future, horizon - TERM_MONTHS) +
    taxedSavings(monthly - future, horizon);
  return move - stay;
}

// ── 3년 전에 해지했을 때 ─────────────────────────────────────────────────────────────────────
/** 카카오뱅크 상품 안내의 중도해지금리(2026-12-27 기준) — [예치 개월 미만, 기본금리에 곱하는 비율, 최저금리]. 다른 은행은 다를 수 있다 */
const EARLY_STEPS: readonly (readonly [under: number, share: number, floor: number])[] = [
  [1, 0.1, 0.001], [3, 0.3, 0.003], [6, 0.5, 0.005], [9, 0.7, 0.005], [11, 0.8, 0.005], [Infinity, 0.9, 0.005],
];

/**
 * months 달을 넣고 해지했을 때의 이자(세금을 뗀 뒤) — 넣은 돈마다 기본금리 × 비율 × 지난 달/계약 달 을 그 돈이 있던 기간만큼 준다.
 * 상품 안내의 '경과일수/계약일수' 에서 계약일수가 36개월 전체인지 그 돈을 넣은 날부터 만기까지인지는 적혀 있지 않다(뒤쪽이면 이자가 조금 많다).
 * 그래서 글에는 어느 쪽이어도 맞는 말(월 50만원 1년이면 3만원이 안 됨)만 적는다.
 */
export function earlyInterest(monthly: number, months: number, termFromDeposit = false): number {
  let interest = 0;
  for (let held = 1; held <= months; held++) {
    const [, share, floor] = EARLY_STEPS.find(([under]) => held < under)!;
    const term = termFromDeposit ? TERM_MONTHS - months + held : TERM_MONTHS;
    interest += (monthly * Math.max(floor, (RATE_BASE * share * held) / term) * held) / 12;
  }
  return interest * AFTER_TAX;
}

/** 원 → "2,055만" (만원에서 반올림, '원'은 붙이지 않는다) */
export const inMan = (won: number): string => `${Math.round(won / 10_000).toLocaleString("en-US")}만`;
