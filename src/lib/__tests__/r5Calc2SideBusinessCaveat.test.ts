// R5 CALC2 (2026-11-18) RL-26 T05c-2 2/2 — /calc/side-business-net 유의사항 1번(calc/layout 의 InArticleAd·CoupangBanner·HomeTopAd 위).
// '단순' -> '기본' 한글 2음절 제자리 교체: 사이트 글꼴 한글 음절 폭이 모두 같아(864/1000em) 줄바꿈 자리가 그대로다.
// 이 커밋만 되돌리면 이 파일도 함께 빠진다.
import { describe, expect, it } from "vitest";
import { getCalculatorBySlug } from "@/lib/simpleCalculators";

const OLD = "부업 소득만 떼어 단순 세율을 적용한 추정으로, 본업과 합산하면 실제 세금은 더 큽니다.";
const NEW = "부업 소득만 떼어 기본 세율을 적용한 추정으로, 본업과 합산하면 실제 세금은 더 큽니다.";
const shape = (s: string) => s.split(" ").map((w) => `${[...w].filter((c) => /[가-힣]/.test(c)).length}|${[...w].filter((c) => !/[가-힣]/.test(c)).join("")}`);

describe("부업 순수입 유의사항 1 — 8단계 기본세율 (광고 위, 같은 폭)", () => {
  it("문구와 어절 구성", () => {
    const c = getCalculatorBySlug("side-business-net");
    expect(c?.caveats?.[0]).toBe(NEW);
    expect(shape(NEW)).toEqual(shape(OLD));
  });
});
