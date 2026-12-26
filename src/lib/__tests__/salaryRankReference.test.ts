// 홈의 '연봉 순위' 탭과 리포트가 쓰는 분포 — 국세청 2025년 귀속 통계와 같은 값인지, 표와 계산이 어긋나지 않는지.
import { createElement, cloneElement, type ReactElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { OFFICIAL_WAGE_STATS, salaryTopPercent } from "@/data/officialWageStats";
import { calculateFutureSalary } from "@/lib/futureCalculator";
import { calculateRank, salaryData, salaryStatIn } from "@/lib/salaryData";

type ChartRow = { salaryRange: number; percentage: number };
const observed = vi.hoisted(() => ({ rows: [] as ChartRow[], salaryAxis: (value: number) => String(value) }));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("react-countup", () => ({ default: ({ end }: { end: number }) => String(end) }));
vi.mock("recharts", () => {
  const childrenOnly = ({ children }: { children?: ReactNode }) => createElement("div", null, children);
  return {
    ResponsiveContainer: childrenOnly,
    BarChart: ({ data, children }: { data: ChartRow[]; children?: ReactNode }) => {
      observed.rows = data;
      return createElement("div", null, children);
    },
    Bar: childrenOnly,
    XAxis: ({ tickFormatter }: { tickFormatter: (value: number) => string }) => {
      observed.salaryAxis = tickFormatter;
      return null;
    },
    YAxis: () => null,
    Cell: () => null,
    Tooltip: ({ content }: { content: ReactElement }) => {
      const row = observed.rows[observed.rows.length - 1];
      return cloneElement(content, {
        active: true,
        label: String(row.salaryRange),
        payload: [{ value: row.percentage }],
      } as Record<string, unknown>);
    },
  };
});

import SalaryRank from "@/components/SalaryRank";

const { median, average, percentiles } = salaryData["all-all-all-all"];

describe("연봉 순위 탭의 결과와 차트", () => {
  it("모든 기준점에서 차트 상위 비율이 계산 결과와 일치한다", () => {
    renderToStaticMarkup(createElement(SalaryRank));
    expect(observed.rows).toHaveLength(Object.keys(percentiles).length);
    for (const row of observed.rows) {
      expect(row.percentage, `${row.salaryRange}만원`).toBe(calculateRank(row.salaryRange * 10_000, "all-all-all-all").rank);
    }
    expect(observed.rows.at(-1)).toEqual({ salaryRange: 21_200, percentage: 1 });
    expect([970, 2_240, 9_500, 15_000].map((value) => observed.salaryAxis(value))).toEqual(["970만", "2,240만", "9,500만", "1.5억"]);
  });

  it("평균·중위는 국세청 총급여에 비과세 식대 연 240만원을 더한 연봉이다", () => {
    expect(average).toBe((OFFICIAL_WAGE_STATS.meanManwon + 240) * 10_000);
    expect(median).toBe((OFFICIAL_WAGE_STATS.medianManwon + 240) * 10_000);
    expect(calculateRank(50_000_000, "all-all-all-all").rank).toBe(Math.round(salaryTopPercent(5_000)));
  });

  it("미래 연봉의 비교선은 통계의 해(2025년)부터 같은 상승률로 올린다 — 첫 점이 내년이면 두 해치", () => {
    const [next] = calculateFutureSalary(50_000_000, 1, 5, [], salaryStatIn(2026, 5));
    expect(next.marketAverage).toBe(Math.round(average * 1.05 ** 2));
    expect(next.marketTop10).toBe(Math.round(percentiles[10] * 1.05 ** 2));
    expect(salaryStatIn(2025, 5)).toEqual({ median, average, percentiles });
    expect(salaryStatIn(2027, 0)).toEqual({ median, average, percentiles });
  });

  it("어느 해 어느 통계인지 밝히고 자체 참고표라는 말을 쓰지 않는다", () => {
    const html = renderToStaticMarkup(createElement(SalaryRank));
    expect(html).toContain("국세청 2025년 귀속");
    expect(html).toContain("상위 1%");
    expect(html).toContain("중위는 셈한 값입니다.");
    expect(html).not.toMatch(/참고표|미확인|등 이내/);
  });
});
