import { describe, expect, it } from "vitest";
import { calculateEnglishTakeHome } from "../englishTakeHome";
import { ENGLISH_RESULTS_KEY, loadEnglishSalarySnapshots, saveEnglishSalarySnapshot } from "../englishSavedResults";
import { ENGLISH_TOOL_DETAILS, calculateEnglishTool, englishToolFieldError } from "../englishToolModels";

const metric = (result: ReturnType<typeof calculateEnglishTool>, key: string) => result!.metrics.find(item => item.key === key)!.value;

describe("English saved estimates across the rate-year switch", () => {
  it("keeps 2026 and 2027 records readable side by side, each with its own model year", () => {
    const values = new Map<string, string>();
    const storage = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); } };
    const params = { annualSalary: 60_000_000, nonTaxableMonthly: 200_000, dependents: 1, children: 0 };
    const input = { ...params, ...calculateEnglishTakeHome(params)! };
    expect(saveEnglishSalarySnapshot(input, storage).ok).toBe(true);
    expect(saveEnglishSalarySnapshot(input, storage).ok).toBe(true);
    const stored = JSON.parse(values.get(ENGLISH_RESULTS_KEY)!);
    stored.snapshots[0].model = "kr-regular-employee-2026";
    stored.snapshots[1].model = "kr-regular-employee-2027";
    values.set(ENGLISH_RESULTS_KEY, JSON.stringify(stored));
    const loaded = loadEnglishSalarySnapshots(storage);
    expect(loaded.ok).toBe(true);
    expect(loaded.snapshots.map(item => item.model).sort()).toEqual(["kr-regular-employee-2026", "kr-regular-employee-2027"]);
    expect(saveEnglishSalarySnapshot(input, storage).ok).toBe(true);
    stored.snapshots[1].model = "kr-regular-employee-2025";
    values.set(ENGLISH_RESULTS_KEY, JSON.stringify(stored));
    expect(loadEnglishSalarySnapshots(storage).ok).toBe(false);
  });
});

describe("English tools: decimal inputs that binary fractions used to miss", () => {
  it("rounds an exact half cent of a split bill up, for every whole-cent bill up to 200", () => {
    expect(metric(calculateEnglishTool("split-bill", { bill: 4.7, people: 1, tip: 15, charge: 0 }, "USD"), "total")).toBe(5.41);
    expect(metric(calculateEnglishTool("split-bill", { bill: 6.1, people: 1, tip: 10, charge: 5 }, "USD"), "total")).toBe(7.02);
    for (let cents = 0; cents <= 20_000; cents += 5) for (const tip of [12.5, 15, 18]) {
      const exact = Number((BigInt(cents) * BigInt(10_000 + tip * 100) + BigInt(5_000)) / BigInt(10_000));
      expect(metric(calculateEnglishTool("split-bill", { bill: cents / 100, people: 1, tip, charge: 0 }, "USD"), "total")).toBe(exact / 100);
    }
  });
  it("treats assets equal to the target as reached", () => {
    const result = calculateEnglishTool("fire", { spending: 10_500, withdrawal: 8.75, current: 120_000, contribution: 0, annualRate: 0 }, "USD");
    expect(metric(result, "target")).toBe(120_000);
    expect(metric(result, "gap")).toBe(0);
    expect(metric(result, "years")).toBe(0);
    const cents = calculateEnglishTool("fire", { spending: 1_151.41, withdrawal: 1.25, current: 92_112.8, contribution: 0, annualRate: 0 }, "USD");
    expect(metric(cents, "gap")).toBe(0);
    expect(metric(cents, "years")).toBe(0);
  });
  it("counts the exact number of years when contributions in cents add up to the target", () => {
    for (const [contribution, years, spending] of [[1_000.3, 7, 700.21], [1_000.01, 20, 2_000.02], [1_252.26, 20, 2_504.52], [1_080.73, 30, 3_242.19]]) {
      const result = calculateEnglishTool("fire", { spending, withdrawal: 10, current: 0, contribution, annualRate: 0 }, "USD");
      expect(metric(result, "years"), String(contribution)).toBe(years);
    }
    const short = calculateEnglishTool("fire", { spending: 1_000, withdrawal: 5, current: 19_999.99, contribution: 0.01, annualRate: 0 }, "USD");
    expect(metric(short, "years")).toBe(1);
    expect(metric(short, "gap")).toBeCloseTo(0.01, 8);
  });
  it("names a minimum the visitor can really enter in a whole-unit currency", () => {
    const hourly = ENGLISH_TOOL_DETAILS["work-time-cost"].fields.find(field => field.key === "hourly")!;
    expect(englishToolFieldError(hourly, "0", "USD")).toContain("from 0.01 to");
    expect(englishToolFieldError(hourly, "0", "KRW")).toContain("from 1 to");
    expect(englishToolFieldError(hourly, "1", "KRW")).toBeNull();
  });
});
