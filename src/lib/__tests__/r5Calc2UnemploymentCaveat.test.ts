// R5 CALC2 (2026-11-18) RL-24 실업급여 한 줄 — /calc/unemployment-benefit 유의사항 2번(calc/layout 광고 위).
// 고용보험법 별표 1: 50세 이상·장애인은 피보험기간 1년 이상 구간에서만 30일이 늘고(150->180 … 240->270), 1년 미만은 50세 미만과 같은 120일.
// '구간별 30일 가산'은 모든 구간(1년 미만 포함)에 붙는 것처럼 읽혀 '구간별'만 지운다 — 1년 조건은 결과 칸 안내(note)가 이미
// '50세 이상·장애인은 1년부터 +30일(최대 270일)'로 적는다. 10월안('1년 이상·' 추가)은 더 넓어 쓰지 않았다.
import { describe, expect, it } from "vitest";
import { getCalculatorBySlug } from "@/lib/simpleCalculators";

describe("실업급여 간편 계산기 유의사항 2 — 50세 이상·장애인 30일 가산 (지우기만)", () => {
  const c = getCalculatorBySlug("unemployment-benefit");
  if (!c) throw new Error("missing");
  it("구간별 삭제, 결과 칸 안내는 1년부터 +30일", () => {
    expect(c.caveats?.[1]).toBe("소정급여일수는 50세 미만 기준 120~240일만 반영하고, 50세 이상·장애인의 30일 가산(최대 270일)은 넣지 않았습니다.");
    const d = Object.fromEntries(c.fields.map((f) => [f.name, f.defaultValue])) as Record<string, number>;
    expect(c.compute(d).note).toContain("50세 이상·장애인은 1년부터 +30일(최대 270일)");
  });
});
