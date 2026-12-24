// R5 CALC2 (2026-11-18) — lens-meta-M01: 간이 계산기는 화면에 날짜가 없고 사이트맵 lastmod 는 CalculatorDef.publishedAt 하나만 읽는다.
// 이 단위가 설명·FAQ·meta 사실을 고친 계산기에 실제 수정일(KST)을 단다. 링크 교체(inventory-order-quantity)·가드(mortgage-monthly-quick,
// N2-simple-calc-01 의 11-15 유지)·표시 형식(time-zone-converter)·define() 고정 날짜(storage-unit-cost)는 대상이 아니다.
import { describe, expect, it } from "vitest";
import { getCalculatorBySlug } from "@/lib/simpleCalculators";

const DATED = [
  "medical-expense-coverage", "wedding-cost-quick", "daily-pay", "side-business-net", "dividend-tax-quick", "dividend-yield-quick",
  "unemployment-benefit", "sleep-cycle-quick", "split-bill", "electricity-bill", "real-estate-capital-gains-quick", "interest-tax-quick",
];

describe("R5 CALC2 날짜 손잡이 — 고친 계산기의 publishedAt", () => {
  it("실제 수정일 2026-11-18, 미래 날짜 아님", () => {
    for (const slug of DATED) {
      const c = getCalculatorBySlug(slug);
      expect(c?.publishedAt, slug).toBe("2026-11-18");
      expect(new Date(`${c?.publishedAt}T00:00:00+09:00`).getTime(), slug).toBeLessThanOrEqual(Date.now());
    }
  });
  it("대상이 아닌 계산기는 종전 날짜 그대로", () => {
    expect(getCalculatorBySlug("mortgage-monthly-quick")?.publishedAt).toBe("2026-11-15");
    expect(getCalculatorBySlug("time-zone-converter")?.publishedAt).toBeUndefined();
    expect(getCalculatorBySlug("inventory-order-quantity")?.publishedAt).toBe("2026-09-10");
    expect(getCalculatorBySlug("storage-unit-cost")?.publishedAt).toBe("2026-09-10");
  });
});
