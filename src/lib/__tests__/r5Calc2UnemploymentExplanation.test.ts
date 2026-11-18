// R5 CALC2 (2026-11-18) N2-simple-calc-02 5단계(simple-calc-b01-M01) — /calc/unemployment-benefit 계산 방식 설명(GuideMidAd 위, meta 재료).
// 고용보험법 제40조 수급 요건은 이직일 이전 18개월간 '피보험 단위기간'(보수 지급의 기초가 된 날, 제41조) 합산 180일이다 —
// 달력상 가입기간이 아니어서 주 5일 근무면 약 7~8개월이 걸린다. 같은 계산기 유의사항 3번과 /unemployment-benefit 이 이미 이 말을 쓴다.
// 한글 '고용보험 가입기간이' 9음절·공백 2 -> '피보험 단위기간이' 8음절·공백 1 — 더 짧다. 이 커밋만 되돌리면 이 파일·freeze 칸·fixture 항목도 빠진다.
import { describe, expect, it } from "vitest";
import { getCalculatorBySlug } from "@/lib/simpleCalculators";

describe("실업급여 간편 계산기 설명 — 피보험 단위기간 180일", () => {
  it("설명과 유의사항이 같은 용어", () => {
    const c = getCalculatorBySlug("unemployment-benefit");
    expect(c?.explanation).toContain("이직 전 18개월 중 피보험 단위기간이 180일 이상이어야 합니다.");
    expect(c?.explanation).not.toContain("고용보험 가입기간이 180일");
    expect(c?.caveats?.[2]).toContain("피보험 단위기간 180일 이상");
  });
});
