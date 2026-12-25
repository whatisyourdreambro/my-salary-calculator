// 구직급여: 평균임금이 통상임금보다 적으면 통상임금이 기초일액이다(고용보험법 제45조 제2항). 화면 설명과 용어 사전 예시의 숫자를 고정한다(2026-12-25).
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { MINIMUM_WAGE_2027 } from "@/config/minimumWage";
import { UNEMPLOYMENT_BENEFIT_2026, UNEMPLOYMENT_BENEFIT_2027, unemploymentDailyLowerBound } from "@/config/unemploymentBenefit";
import { glossaryData } from "@/data/glossaryData";

vi.mock("next/navigation", () => ({ usePathname: () => "/unemployment-benefit" }));

describe("통상임금 기준 구직급여", () => {
  it("월급 300만원이 모두 통상임금이면 60%가 상한을 넘는다", () => {
    const daily = (3_000_000 / 209) * 8;
    expect(Math.round(daily)).toBe(114_833);
    expect(daily * 0.6).toBeGreaterThan(UNEMPLOYMENT_BENEFIT_2026.DAILY_UPPER);
    // 평균임금(3개월 900만원 ÷ 92일)만 보면 하한액이다
    expect((9_000_000 / 92) * 0.6).toBeLessThan(unemploymentDailyLowerBound());
  });

  it("계산기 쪽 맨 아래에 이 규칙과 근거를 적는다", async () => {
    const { default: Page } = await import("@/app/unemployment-benefit/UnemploymentBenefitContent");
    const text = renderToStaticMarkup(createElement(Page)).replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
    expect(text).toContain("월급 ÷ 209시간 × 8시간 = 114,833원입니다. 그 60%는 68,900원이라 2026년 퇴사자는 상한액인 하루 68,100원을 받고, 2027년 퇴사자는 하한액이 더 커서 68,480원 그대로입니다.");
    expect(text).toContain("고용보험법 제45조 제2항");
  });

  it("용어 사전의 월급 300만원 예시도 두 경우를 함께 말한다", () => {
    const examples = glossaryData.map((g) => g.example300 ?? "").filter((t) => t.includes("68,480원"));
    expect(examples).toHaveLength(2);
    for (const t of examples) {
      expect(t).toContain("약 205만원");
      expect(t).toContain("월급이 모두 통상임금이어도 같습니다");
    }
    // 2027년: 하한(8시간)이 상한보다 커서 통상임금 기준 60%(68,900원)도 하한액을 받는다(고용보험법 제46조 제2항)
    const lower2027 = unemploymentDailyLowerBound(8, MINIMUM_WAGE_2027);
    expect(lower2027).toBe(68_480);
    expect(lower2027).toBeGreaterThan(UNEMPLOYMENT_BENEFIT_2027.DAILY_UPPER);
    expect(Math.round((lower2027 * 30) / 10_000)).toBe(205);
  });
});
