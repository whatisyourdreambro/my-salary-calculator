// 연봉·월급 막대(MoneySlider)의 눈금 (2026-12-27). 만원 단위.
//
// 많은 사람이 있는 구간은 촘촘하게(연봉 1억까지 100만원씩), 그 위는 성기게(500만원씩) 둔다 → 휴대폰에서 한 칸이 3px 쯤이라
// 손가락으로 원하는 금액에 세울 수 있다. 막대의 값은 금액이 아니라 칸 번호다(화면 읽기 도구에는 aria-valuetext 로 금액을 읽어 준다).
// 화살표 한 칸 = 한 눈금, Page Up/Down 은 브라우저가 열 칸(연봉 1,000만원)씩 옮긴다.

const steps = (...parts: [from: number, to: number, by: number][]) =>
  parts.flatMap(([from, to, by]) => Array.from({ length: Math.round((to - from) / by) }, (_, i) => from + i * by)).concat(parts[parts.length - 1][1]);

export interface PayScale {
  /** 칸 번호 → 만원 */
  amounts: number[];
  /** 막대 아래 적는 눈금(만원과 글) */
  ticks: [manwon: number, label: string][];
}

/** 연봉 2,000만 ~ 2억 */
export const ANNUAL_SCALE: PayScale = {
  amounts: steps([2_000, 10_000, 100], [10_000, 20_000, 500]),
  ticks: [[2_000, "2천만"], [5_000, "5천만"], [8_000, "8천만"], [10_000, "1억"], [20_000, "2억"]],
};

/** 월급·월 소득 100만 ~ 2,000만 */
export const MONTHLY_SCALE: PayScale = {
  amounts: steps([100, 1_000, 10], [1_000, 2_000, 50]),
  ticks: [[100, "100만"], [300, "300만"], [500, "500만"], [1_000, "1천만"], [2_000, "2천만"]],
};

/** 가장 가까운 칸 번호 — 막대 밖의 금액은 양 끝에 선다 */
export function nearestIndex({ amounts }: PayScale, manwon: number): number {
  if (!(manwon > amounts[0])) return 0;
  const above = amounts.findIndex((amount) => amount >= manwon);
  if (above < 0) return amounts.length - 1;
  return amounts[above] - manwon < manwon - amounts[above - 1] ? above : above - 1;
}
