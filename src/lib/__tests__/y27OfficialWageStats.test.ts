import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import SalaryTierCard from "@/components/SalaryTierCard";
import { OFFICIAL_WAGE_STATS, officialWageStanding, officialWageTier } from "@/data/officialWageStats";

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

describe("연봉 카드", () => {
  it("카드의 큰 글자는 같은 통계의 구간과 같다", () => {
    for (let gross = 0; gross <= 20_000; gross += 37) {
      const { headline } = officialWageTier(gross);
      const standing = officialWageStanding(gross);
      expect(standing.startsWith(headline) || (headline === "중위보다 아래" && standing.endsWith("보다 아래")), `${gross}: ${headline} / ${standing}`).toBe(true);
    }
    expect(["CHALLENGER", "GRANDMASTER", "MASTER", "DIAMOND", "PLATINUM", "GOLD", "SILVER"]).toEqual(
      [10_001, 9_117, 6_500, 5_100, 4_100, 3_417, 3_416].map((gross) => officialWageTier(gross).name));
  });

  it("비과세 식대 연 240만원을 뺀 총급여로 견주고, 출처 없는 30대 참고표를 쓰지 않는다", () => {
    const card = (annualSalary: number) => renderToStaticMarkup(createElement(SalaryTierCard, { annualSalary }));
    // 연봉 5,300만원 − 240만원 = 5,060만원 → 30~40%, 5,340만원 − 240만원 = 5,100만원 → 20~30%
    expect(card(53_000_000)).toContain("상위 30~40%");
    expect(card(53_400_000)).toContain("상위 20~30%");
    const html = card(50_000_000);
    expect(html).toContain("국세청 2024년 귀속 통계 기준");
    expect(html).not.toMatch(/30대|자체 참고표|LEVEL MAX|🥔/);
  });
});
