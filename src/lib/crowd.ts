// "직장인 100명" — 연봉대로 세운 그림의 자리 계산 (2026-12-27, 구역 F). 순수 함수만. 그림은 src/components/stats/PeopleHill.tsx·Stand.tsx
//
// 한 사람이 1% 다. i번째 사람의 연봉은 아래에서 (i+0.5)% 자리의 값이고, 국세청 통계(officialWageStats.ts)에서 셈한다.
// 가로는 연봉 500만원씩 스물다섯 칸 — 마지막 칸은 1억 2,000만원 이상을 모두 담는다.
import { NON_TAXABLE_MEAL_MANWON, OFFICIAL_WAGE_CURVE } from "@/data/officialWageStats";
import { payAtTopPercent } from "@/lib/wageCurve";

/** 한 칸의 폭(만원)·칸 수·가로 끝(만원) */
export const BIN = 500;
export const BINS = 25;
export const CROWD_END = BIN * BINS;

/** 100명의 연봉(만원, 비과세 식대 포함) — 낮은 쪽부터 */
const PAYS = Array.from({ length: 100 }, (_, i) => payAtTopPercent(OFFICIAL_WAGE_CURVE, 99.5 - i) + NON_TAXABLE_MEAL_MANWON);
const binOf = (manwon: number) => Math.min(BINS - 1, Math.max(0, Math.floor(manwon / BIN)));

/** 칸마다 서 있는 사람 수 — 모두 더하면 100 */
export const CROWD: readonly number[] = PAYS.reduce((bins, pay) => { bins[binOf(pay)]++; return bins; }, Array<number>(BINS).fill(0));
/** 가장 높이 쌓인 칸의 사람 수 */
export const TALLEST = Math.max(...CROWD);

/** 가로 자리(0~1) — 끝을 넘는 연봉은 끝에 선다 */
export const place = (manwon: number): number => Math.min(1, Math.max(0, manwon / CROWD_END));
/** 그 자리의 언덕 높이(사람 수) — 두 칸에 걸쳐 서면 높은 쪽을 딛는다(사람의 반 폭이 100만원쯤이다) */
export const heightAt = (manwon: number): number => Math.max(CROWD[binOf(manwon - 100)], CROWD[binOf(manwon + 99)]);

/** 100명 가운데 앞에서 몇 번째인지 — "상위 45.6%" 는 46번째, 1% 안이면 1번째 */
export const rankOf100 = (topPercent: number): number => Math.min(100, Math.max(1, Math.round(topPercent)));

/** 색칠할 자리의 모서리: 칸의 왼쪽·오른쪽(0~1)과 그 칸에서 칠한 사람 수 */
export interface Lit { left: number; right: number; rows: number }

/** 낮은 쪽부터 count 명을 칠한다 */
export function litFromLeft(count: number): Lit {
  let rest = Math.min(100, Math.max(0, count));
  for (let bin = 0; bin < BINS; bin++) {
    if (rest <= CROWD[bin]) return { left: bin / BINS, right: (bin + 1) / BINS, rows: rest };
    rest -= CROWD[bin];
  }
  return { left: 1, right: 1, rows: 0 };
}

/** 높은 쪽부터 count 명을 칠한다. rows 는 그 칸에서 칠하지 않고 남긴 사람 수(아래쪽) */
export const litFromRight = (count: number): Lit => litFromLeft(100 - count);

/** 사람 하나가 차지하는 칸(그림 단위) */
export const CELL = { w: 10, h: 10.6 } as const;
/** 그림의 높이(그림 단위) */
export const CROWD_HEIGHT = +(TALLEST * CELL.h).toFixed(1);
/** 언덕의 겉모양 — 사람 무늬로 채울 길 */
export const CROWD_PATH = CROWD.map((count, bin) => {
  const tall = +(count * CELL.h).toFixed(1);
  return count ? `M${bin * CELL.w} ${CROWD_HEIGHT}v-${tall}h${CELL.w}v${tall}z` : "";
}).join("");
/** 사람 하나 — 머리와 어깨 */
export const PERSON = "M5 1a2.05 2.05 0 1 1 0 4.1A2.05 2.05 0 0 1 5 1ZM1.6 10V8.9a3.4 3.1 0 0 1 6.8 0V10Z";
