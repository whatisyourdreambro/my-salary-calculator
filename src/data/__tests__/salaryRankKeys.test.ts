import { describe, expect, it } from "vitest";
import { calculateSalaryRank } from "../salaryRankData";

describe("salary-rank age-group fallback", () => {
  it.each(["constructor", "toString", "__proto__", "unknown"])(
    "treats unknown object key %s like the documented 30s fallback", ageGroup => {
      expect(calculateSalaryRank(ageGroup, 70_000_000)).toEqual(calculateSalaryRank("30s", 70_000_000));
    },
  );

  it("still uses the table of a known age group (the fallback is not used for everyone)", () => {
    // 7,000만원: 20대 초반은 상위 1% 기준(6,000만원) 위, 30대 전체는 상위 25% 기준(5,500만원) 위
    expect(calculateSalaryRank("20s_early", 70_000_000).percentile).toBe(1);
    expect(calculateSalaryRank("30s", 70_000_000).percentile).toBe(25);
  });
});
