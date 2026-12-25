// misc-04 (2026-12-25) — 알바 탭과 직장인 탭의 계산 일치, 가이드 '관련 계산기' 카드가 실제 계산기와 맞는지 고정
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { calculatePartTimeSalary } from "@/lib/freelancerCalculator";
import { calculateSalary2026 } from "@/lib/TaxLogic";
import { STATIC_CALC_CARDS } from "@/lib/crossLink";
import { calculatePathToGoal } from "@/lib/futureCalculator";

const read = (file: string) => readFileSync(resolve(process.cwd(), file), "utf8");

describe("아르바이트(4대보험) 탭", () => {
  it.each([500_000, 1_234_567, 2_156_880, 2_500_000, 3_000_000, 7_777_777, 20_000_000])(
    "월 %i원 — 비과세 0원 직장인 계산과 항목별로 같고, 항목의 합이 총 공제액이다",
    (monthly) => {
      const part = calculatePartTimeSalary(monthly, "part_time");
      const employee = calculateSalary2026(monthly * 12, 0, 1, 0);
      expect(part.netPay).toBe(employee.netPay);
      expect(part.totalDeduction).toBe(
        part.incomeTax + part.localTax + part.nationalPension + part.healthInsurance + part.longTermCare + part.employmentInsurance,
      );
      expect(part.netPay + part.totalDeduction).toBe(monthly);
    },
  );

  it.each(["freelancer", "part_time"] as const)("%s — 0·음수·숫자가 아닌 값은 모두 0, 아주 작은 값도 음수가 되지 않는다", (type) => {
    for (const bad of [0, -1, NaN, Infinity]) {
      expect(Object.values(calculatePartTimeSalary(bad, type)).every((value) => value === 0)).toBe(true);
    }
    expect(calculatePartTimeSalary(1, type).netPay).toBeGreaterThanOrEqual(0);
  });
});

describe("가이드의 관련 계산기 카드", () => {
  it("그 페이지가 하지 않는 계산을 약속하지 않는다", () => {
    const text = (slug: string) => `${STATIC_CALC_CARDS[slug].title} ${STATIC_CALC_CARDS[slug].description}`;
    expect(text("housing-subscription")).not.toContain("가점");
    expect(text("car-loan")).not.toContain("리스");
    expect(text("january-bonus")).toContain("연말정산");
    expect(text("january-bonus")).not.toContain("성과급");
    expect(text("year-end-bonus-tax")).toContain("귀속");
    expect(text("donation-tax-credit-2026")).not.toContain("전액공제");
    // 카드가 가리키는 화면 쪽 사실
    expect(read("src/app/calc/housing-subscription/Client.tsx")).not.toContain("가점");
    expect(read("src/app/calc/january-bonus/page.tsx")).toContain("13월의 월급 시뮬레이터");
  });
});

describe("목표 연봉 달성 경로", () => {
  it("두 경로는 같은 기간에 끝나므로 어느 하나를 '가장 빠른' 경로라고 하지 않는다", () => {
    const paths = calculatePathToGoal(50_000_000, 100_000_000, 10);
    expect(paths).toHaveLength(2);
    expect(paths.map((path) => path.description).join(" ")).not.toContain("가장 빠른");
  });
});
