// R5 CALC2 (2026-11-18) N2-lib-11 2/2 (lib-b02-F05) — /car-loan 추천 목록에서 단종 차종 삭제: 쉐보레 더 넥스트 스파크(2022년 단종),
// 기아 K3(2024년 7월 국내 생산 종료). 묶음 0(경차)·1(준중형)의 카드가 한 장씩 줄 뿐 묶음 순서는 그대로라 InArticleAd(idx 1 뒤)·
// GuideMidAd(idx 4 뒤)는 위로만 움직인다. ★scripts/qa-calculator-experience.mjs(TABLES 단위 파일)의 /car-loan 점검이 스파크 카드와
// 기본 86대·연봉 600만원 4대를 고정하므로 통합 단계에서 같은 커밋 묶음으로 그 기대값을 바꿔야 한다(통합 메모). 이 커밋만 되돌리면 이 파일도 빠진다.
import { describe, expect, it } from "vitest";
import { recommendCarsBySalary } from "@/lib/carLoanCalculator";

describe("자동차 할부 추천 목록 — 단종 차종 없음", () => {
  it("스파크·K3 없음, 기본 84대, 묶음 순서 그대로", () => {
    const cars = recommendCarsBySalary(60_000_000);
    expect(cars.some((c) => c.name.includes("스파크"))).toBe(false);
    expect(cars.some((c) => c.name === "기아 K3")).toBe(false);
    expect(cars).toHaveLength(84);
    const order: string[] = [];
    for (const c of cars) if (!order.includes(c.category)) order.push(c.category);
    expect(order.slice(0, 5)).toEqual(["경차", "준중형", "소형 SUV", "전기차", "중형"]);
    expect(cars[0]).toEqual({ name: "기아 모닝", price: 13_000_000, category: "경차" });
    expect(recommendCarsBySalary(6_000_000).map((c) => c.name)).toEqual(["기아 모닝", "기아 레이", "현대 캐스퍼"]);
  });
});
