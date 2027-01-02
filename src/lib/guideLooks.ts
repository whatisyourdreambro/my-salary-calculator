// 가이드 분류의 그림과 색 (2026-12-27, 입체 그림은 2027-01-02) — 목록·홈·허브의 똑같아 보이던 카드를 한눈에 가른다.
import type { CSSProperties } from "react";

export type GuideArtName = "envelope" | "receipt" | "chart" | "chip" | "house" | "rocket" | "plant";

const LOOKS: Readonly<Record<string, readonly [art: GuideArtName, chart: number]>> = {
  연봉: ["envelope", 1], 세금: ["receipt", 5], 투자: ["chart", 3], 주식: ["chip", 4], 부동산: ["house", 2], 커리어: ["rocket", 4], 기초: ["plant", 3],
  Salary: ["envelope", 1], Tax: ["receipt", 5], Investing: ["chart", 3], Stocks: ["chip", 4], RealEstate: ["house", 2], Career: ["rocket", 4], Basics: ["plant", 3],
};

/** 분류의 그림 이름과, 그 색을 담은 스타일(--c: globals.css 의 --chart-N) */
export function guideLook(category: string): { art: GuideArtName; style: CSSProperties } | null {
  const look = LOOKS[category];
  return look ? { art: look[0], style: { "--c": `var(--chart-${look[1]})` } as CSSProperties } : null;
}
