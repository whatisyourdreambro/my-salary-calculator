import { describe, expect, it } from "vitest";
import type { StoredFinancialData } from "@/app/types";
import { calculateDTI, calculateHealthScore, calculateSavingRate } from "@/lib/dashboardAnalysis";

const complete: StoredFinancialData = {
  lastUpdated: "2026-09-09T00:00:00Z",
  salary: { annualSalary: 60_000_000, monthlyNet: 4_000_000, payBasis: "annual", severanceType: "separate",
    nonTaxableAmount: 200_000, dependents: 1, children: 0, monthlyExpenses: 2_000_000 },
  homeLoan: { monthlyPayment: 0, loanSuggestion: "" },
  rank: { annualSalary: 60_000_000, rank: 20, condition: "", median: 0, average: 0 },
  futureSalary: { years: 5, finalSalary: 80_000_000, totalIncrease: 20_000_000 },
};

describe("dashboard unknown inputs", () => {
  it("does not treat missing loan data as a debt-free score", () => {
    const data = { ...complete, homeLoan: undefined };
    expect(calculateDTI(data)).toBeNull();
    expect(calculateHealthScore(data)).toMatchObject({ score: null });
    expect(calculateHealthScore(data).missing).toContain("주택대출 월 상환액");
  });
  it("preserves an explicitly stored zero repayment and zero expense", () => {
    expect(calculateDTI(complete)).toBe(0);
    expect(calculateHealthScore(complete).score).not.toBeNull();
    expect(calculateSavingRate({ ...complete, salary: { ...complete.salary!, monthlyExpenses: 0 } })).toBe(100);
  });
  it.each(["salary", "rank", "futureSalary"] as const)("withholds a score when %s is absent", field => {
    expect(calculateHealthScore({ ...complete, [field]: undefined }).score).toBeNull();
  });
  it("supports older saved salary records with no optional monthly expenses", () => {
    const legacy = { ...complete, salary: { ...complete.salary!, monthlyExpenses: undefined } };
    expect(calculateSavingRate(legacy)).toBeNull();
    expect(calculateHealthScore(legacy).score).toBeNull();
    expect(legacy.salary.annualSalary).toBe(60_000_000);
  });
  it.each([NaN, Infinity, -1])("does not certify invalid repayment %s", monthlyPayment => {
    const data = { ...complete, homeLoan: { monthlyPayment, loanSuggestion: "" } };
    expect(calculateDTI(data)).toBeNull();
    expect(calculateHealthScore(data).score).toBeNull();
  });
  it("computes only the saved loan's ratio to gross monthly salary", () => {
    expect(calculateDTI({ ...complete, homeLoan: { monthlyPayment: 1_000_000, loanSuggestion: "" } })).toBe(20);
  });
  it("does not combine a rank from a different salary into a definitive score", () => {
    expect(calculateHealthScore({ ...complete, rank: { ...complete.rank!, annualSalary: 50_000_000 } }).score).toBeNull();
  });
  // 손 계산: 순위 (50 − 상위 %) ÷ 2, 저축률 50% 이상 35점·10% 이상 14점, 상환 비율 20% 미만 25점·40% 미만 5점,
  // 연 증가율 5% 초과 10.5점·3% 초과 6점
  it("scores the saved example as worked out by hand: 15 + 35 + 25 + 10.5 = 85.5", () => {
    expect(calculateSavingRate(complete)).toBe(50);
    expect(calculateHealthScore(complete)).toEqual({ score: 86, rating: "참고 점수 높음", missing: [] });
  });
  it("scores a tight budget as worked out by hand: 0 + 14 + 5 + 6 = 25", () => {
    const tight: StoredFinancialData = { ...complete,
      salary: { ...complete.salary!, monthlyExpenses: 3_500_000 }, // 50만 ÷ 400만 = 12.5% → 13%
      homeLoan: { monthlyPayment: 1_500_000, loanSuggestion: "" }, // 150만 ÷ 500만 = 30%
      rank: { ...complete.rank!, rank: 60 },
      futureSalary: { years: 5, finalSalary: 70_000_000, totalIncrease: 10_000_000 }, // 연 3.33%
    };
    expect(calculateSavingRate(tight)).toBe(13);
    expect(calculateDTI(tight)).toBe(30);
    expect(calculateHealthScore(tight)).toEqual({ score: 25, rating: "참고 점수 낮음", missing: [] });
  });
  it("scores the middle bands as worked out by hand: 20 + 24.5 + 15 + 15 = 74.5, then 15 + 3.5 + 0 + 0 = 18.5", () => {
    const middle: StoredFinancialData = { ...complete,
      salary: { ...complete.salary!, monthlyExpenses: 2_600_000 }, // 140만 ÷ 400만 = 35% → 35 × 0.7
      homeLoan: { monthlyPayment: 1_250_000, loanSuggestion: "" }, // 125만 ÷ 500만 = 25% → 25 × 0.6
      rank: { ...complete.rank!, rank: 10 },
      futureSalary: { years: 5, finalSalary: 90_000_000, totalIncrease: 30_000_000 }, // 연 10%
    };
    expect(calculateHealthScore(middle)).toEqual({ score: 75, rating: "참고 점수 중상", missing: [] });
    const low: StoredFinancialData = { ...complete,
      salary: { ...complete.salary!, monthlyExpenses: 3_800_000 }, // 20만 ÷ 400만 = 5% → 35 × 0.1
      homeLoan: { monthlyPayment: 2_000_000, loanSuggestion: "" }, // 200만 ÷ 500만 = 40% → 0점
      futureSalary: { years: 5, finalSalary: 66_000_000, totalIncrease: 6_000_000 }, // 연 2% → 0점
    };
    expect(calculateHealthScore(low)).toEqual({ score: 19, rating: "참고 점수 낮음", missing: [] });
  });
  it("accepts a finite zero percentile rather than treating it as missing", () => {
    const outcome = calculateHealthScore({ ...complete, rank: { ...complete.rank!, rank: 0 } });
    expect(outcome.missing).toEqual([]);
    expect(outcome.score).toBe(96); // 25 + 35 + 25 + 10.5 = 95.5
  });
});
