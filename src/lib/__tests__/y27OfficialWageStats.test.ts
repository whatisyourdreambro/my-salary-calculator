import { describe, expect, it } from "vitest";
import { OFFICIAL_WAGE_STATS, officialWageStanding } from "@/data/officialWageStats";

describe("국세청 근로소득 통계로 본 위치", () => {
  it("백분위 값 사이는 채워 넣지 않고 구간으로만 말한다", () => {
    expect(officialWageStanding(4760)).toBe("상위 30~40% 사이");
    expect(officialWageStanding(5100)).toBe("상위 20~30% 사이");
    expect(officialWageStanding(6499)).toBe("상위 20~30% 사이");
    expect(officialWageStanding(6500)).toBe("상위 10~20% 사이");
    expect(officialWageStanding(9117)).toBe("상위 10% 안");
    expect(officialWageStanding(10_000)).toBe("상위 10% 안");
    expect(officialWageStanding(10_001)).toBe("상위 7.3% 안");
    expect(officialWageStanding(3417)).toBe("상위 40~50% 사이");
    expect(officialWageStanding(3416)).toBe("중위(3,417만원)보다 아래");
    expect(officialWageStanding(0)).toBe("중위(3,417만원)보다 아래");
  });

  it("자료는 한 해치만 담고, 큰 금액부터 늘어놓으며, 중위가 마지막 값이다", () => {
    const { points, medianManwon, meanManwon } = OFFICIAL_WAGE_STATS;
    for (let i = 1; i < points.length; i++) {
      expect(points[i][0]).toBeGreaterThan(points[i - 1][0]);
      expect(points[i][1]).toBeLessThan(points[i - 1][1]);
    }
    expect(points[points.length - 1]).toEqual([50, medianManwon]);
    expect(meanManwon).toBeGreaterThan(medianManwon);
  });
});
