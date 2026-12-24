// 2026-12-25 확장 금융 계산기(expandedFinance.ts) 설명의 사실 정정 회귀 가드.
import { describe, expect, it } from "vitest";
import { getCalculatorBySlug } from "@/lib/simpleCalculators";
import { expandedFinanceCalculators } from "@/lib/simpleCalculators/expandedFinance";

const calc = (slug: string) => getCalculatorBySlug(slug)!;
const answers = (slug: string) => calc(slug).faqs!.map((f) => f.a).join("\n");

describe("expandedFinance 2026-12-25 사실 정정", () => {
  it("소비자물가지수 기준연도를 2020년으로 안내하지 않는다 (2026-12-18 개편, 2025년=100)", () => {
    const text = JSON.stringify(calc("salary-purchasing-power"));
    expect(text).not.toMatch(/2020=100|2020년을 100|2020년 기준 한 표/);
    expect(answers("salary-purchasing-power")).toContain("2020년에서 2025년으로");
  });

  it("한국은행 기준금리는 2026년 11월 3.25% (8월 3.00% 가 남아 있지 않다)", () => {
    for (const slug of ["savings-start-delay", "savings-contribution-pause"]) {
      const text = JSON.stringify(calc(slug));
      expect(text, slug).toContain("3.25%");
      expect(text, slug).not.toMatch(/3\.00%|8월 27일/);
    }
  });

  it("인적용역 원천징수는 접힌 답에서 두 해를 함께, 광고 위 글에서는 세율 숫자 없이", () => {
    const c = calc("irregular-income-baseline");
    expect(answers(c.slug)).toContain("2026년 지급분은 3.3%, 2027년 1월 1일 지급분부터는 2.2%");
    expect(c.details).not.toContain("소득세 3%");
    expect((c.caveats ?? []).join(" ")).not.toContain("3.3%");
  });

  it("자동차세 연납 공제는 납부기한 뒤 남은 기간의 5%, 1월이면 연세액의 약 4.6%", () => {
    const a = answers("sinking-fund-monthly");
    expect(a).toContain("납부기한이 지난 뒤 연말까지에 해당하는 세액의 5%");
    expect(a).toContain("약 4.6%");
    expect(a).not.toContain("100분의 10 범위");
  });

  it("월복리 교육비 저축은 공식 출처 링크를 그대로 보여 준다", () => {
    expect(calc("education-savings-gap").sources).toEqual([
      { title: "SEC Investor.gov: 목표 저축의 월 적립액", url: "https://www.investor.gov/financial-tools-calculators/calculators/savings-goal-calculator" },
    ]);
  });

  it("'배분률' 표기가 없다", () => {
    expect(JSON.stringify(expandedFinanceCalculators)).not.toContain("배분률");
  });
});
