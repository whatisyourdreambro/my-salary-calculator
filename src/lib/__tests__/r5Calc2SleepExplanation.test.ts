// R5 CALC2 (2026-11-18) N2-simple-calc-02 3단계(simple-calc-b03-F04) — /calc/sleep-cycle-quick 계산 방식 설명(GuideMidAd 위).
// 결과는 4·5·6사이클을 함께 보여 주는데 설명은 '4~5사이클(6~7.5시간)'이라 했다. '4~6사이클(6~9시간)'은 두 글자 짧다
// (meta 는 셋째 문장 앞에서 잘려 바뀌지 않는다). 이 커밋만 되돌리면 이 파일도 빠진다.
import { describe, expect, it } from "vitest";
import { getCalculatorBySlug } from "@/lib/simpleCalculators";

describe("수면 주기 계산 설명 — 결과와 같은 4~6사이클", () => {
  it("설명 범위 = 결과 사이클", () => {
    const c = getCalculatorBySlug("sleep-cycle-quick");
    if (!c) throw new Error("missing");
    expect(c.explanation).toContain("이 계산기는 4~6사이클(6~9시간) 기준으로 취침 시각을 알려줍니다.");
    const labels = (c.compute({ wakeHour: 7 }).secondary ?? []).map((s) => s.label);
    expect(labels).toEqual(["4사이클 (6시간)", "5사이클 (7.5시간)", "6사이클 (9시간)"]);
  });
});
