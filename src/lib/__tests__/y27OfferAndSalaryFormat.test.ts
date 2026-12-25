import { describe, expect, it } from "vitest";
import { compareOffers, initialOfferComparisonState, type OfferInput } from "@/lib/offerComparison";
import { formatSalaryKorean } from "@/lib/seo";

describe("이직 오퍼 비교 — 원 단위가 아닌 금액", () => {
  const offer = (id: number, salary: string): OfferInput => ({ id, companyName: "", salary, bonus: "", overtime: "" });
  const settings = { nonTaxableAmount: "0", dependents: 1, children: 0 };

  it("만원 단위로 적은 금액은 음수 실수령액 대신 어느 오퍼인지와 단위 안내를 준다", () => {
    const outcome = compareOffers([offer(1, "50,000,000"), offer(2, "5,000")], settings);
    expect(outcome.ok).toBe(false);
    if (outcome.ok) return;
    expect(outcome.error).toContain("2번째 오퍼");
    expect(outcome.error).toContain("원 단위");
  });

  // 화면의 기본값은 월 비과세 200,000원이라, 만원 단위로 잘못 적으면 보험료가 아니라 비과세 검사에서 먼저 걸린다.
  it("기본 비과세액(월 20만원)에서도 원 단위 안내를 준다", () => {
    const { settings: defaults } = initialOfferComparisonState;
    const outcome = compareOffers([offer(1, "5,000"), offer(2, "50,000,000")], defaults);
    expect(outcome.ok).toBe(false);
    if (outcome.ok) return;
    expect(outcome.error).toContain("1번째 오퍼");
    expect(outcome.error).toContain("비과세액");
    expect(outcome.error).toContain("원 단위");
  });

  it("적지만 계산되는 금액은 그대로 비교한다", () => {
    const outcome = compareOffers([offer(1, "50,000,000"), offer(2, "3,000,000")], settings);
    expect(outcome.ok).toBe(true);
    if (outcome.ok) expect(outcome.comparison.results.every((result) => result.monthlyNet >= 0)).toBe(true);
  });
});

describe("formatSalaryKorean — 억 경계 반올림", () => {
  it("반올림으로 1억이 차면 억 자리로 올린다", () => {
    expect(formatSalaryKorean(99_996_000)).toBe("1억원");
    expect(formatSalaryKorean(199_996_000)).toBe("2억원");
  });

  it("만원 단위 금액 표기는 그대로다", () => {
    expect(formatSalaryKorean(0)).toBe("0만원");
    expect(formatSalaryKorean(52_000_000)).toBe("5,200만원");
    expect(formatSalaryKorean(100_000_000)).toBe("1억원");
    expect(formatSalaryKorean(102_000_000)).toBe("1억 200만원");
    expect(formatSalaryKorean(199_994_000)).toBe("1억 9,999만원");
  });
});
