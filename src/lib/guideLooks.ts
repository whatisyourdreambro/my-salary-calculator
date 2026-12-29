// 가이드 분류의 그림과 색 (2026-12-27) — 목록·홈·허브의 똑같아 보이던 카드를 한눈에 가른다. 그림은 /guides 의 분류 칩과 같다.
import type { CSSProperties } from "react";

const LOOKS: Readonly<Record<string, readonly [picture: string, chart: number]>> = {
  연봉: ["💰", 1], 세금: ["💸", 5], 투자: ["📈", 3], 주식: ["📊", 4], 부동산: ["🏠", 2], 커리어: ["🚀", 4], 기초: ["🌱", 3],
  Salary: ["💰", 1], Tax: ["💸", 5], Investing: ["📈", 3], Stocks: ["📊", 4], RealEstate: ["🏠", 2], Career: ["🚀", 4], Basics: ["🌱", 3],
};

/** 분류의 그림과, 그 색을 담은 스타일(--c: globals.css 의 --chart-N) */
export function guideLook(category: string): { picture: string; style: CSSProperties } | null {
  const look = LOOKS[category];
  return look ? { picture: look[0], style: { "--c": `var(--chart-${look[1]})` } as CSSProperties } : null;
}
