// R5 CALC2 (2026-11-18) N2-lib-11 1/2 (lib-b02-F05) — /car-loan 추천 목록의 '르노 XM3' -> 2024년 4월부터 국내 판매명 '르노 아르카나'.
// 차종 카드 제목(18px 굵게, InArticleAd 와 GuideMidAd 사이 소형 SUV 묶음)이 73.93 -> 96.24px 로 길어지지만 카드 안쪽 폭은 320px 화면에서도
// 약 246px 라 한 줄 그대로다. 묶음 순서·카드 수·가격은 그대로(QA 스크립트의 기본 추천 86대도 그대로). 이 커밋만 되돌리면 이 파일도 빠진다.
import { describe, expect, it } from "vitest";
import { recommendCarsBySalary } from "@/lib/carLoanCalculator";

describe("자동차 할부 추천 목록 — 르노 아르카나", () => {
  it("이름만 바뀌고 가격·분류·전체 수·묶음 순서는 그대로", () => {
    const cars = recommendCarsBySalary(60_000_000);
    expect(cars.find((c) => c.name === "르노 아르카나")).toEqual({ name: "르노 아르카나", price: 24_000_000, category: "소형 SUV" });
    expect(cars.some((c) => c.name.includes("XM3"))).toBe(false);
    expect(cars).toHaveLength(84); // 단종 2종 삭제 커밋(N2-lib-11 2/2)이 86 -> 84 로 바꿨다 — 그 커밋을 빼면 86 으로 돌아간다
    const order: string[] = [];
    for (const c of cars) if (!order.includes(c.category)) order.push(c.category);
    expect(order.slice(0, 5)).toEqual(["경차", "준중형", "소형 SUV", "전기차", "중형"]);
  });
});
