// R5 TABLES — N2-lib-08 B (2026-11-18)
//
// B) /table/2027 4종의 행은 TaxLogic.calculateSalary2026(…, INSURANCE_RATES_2027) — /table/2026·상세 페이지와 같은 함수(lib-b03-M01).
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { calculateSalary2026 } from "@/lib/TaxLogic";
import { INSURANCE_RATES_2027 } from "@/lib/taxConstants2027";
import { generateAnnualSalaryTableData2026 } from "@/lib/generateData2026";
import {
  generateAnnualSalaryTableData2027,
  generateHourlyWageTableData2027,
  generateWeeklyPayTableData2027,
} from "@/lib/generateData2027";

describe("B) /table/2027 행 = TaxLogic + 2027 요율", () => {
  it("연봉·월급 표 177행: 월 실수령 = TaxLogic, '2026比' = 같은 연봉의 /table/2026/annual 행과의 차", () => {
    const t26 = new Map(generateAnnualSalaryTableData2026().map((r) => [r.preTax, r.monthlyNet]));
    const rows = generateAnnualSalaryTableData2027();
    expect(rows.length).toBe(177);
    for (const r of rows) {
      const t = calculateSalary2026(r.preTax, 200_000, 1, 0, INSURANCE_RATES_2027);
      expect(r.monthlyNet).toBe(t.netPay);
      expect(r.totalDeduction).toBe(t.totalDeductions);
      expect(r.changeValue).toBe(t.netPay - t26.get(r.preTax)!);
    }
  });

  it("주급·시급 표 행 = generateData.ts buildRow 와 같은 매핑(요율만 2027)", () => {
    for (const [rows, toAnnual] of [
      [generateWeeklyPayTableData2027(), (w: number) => w * 52],
      [generateHourlyWageTableData2027(), (h: number) => h * 209 * 12],
    ] as const) {
      for (const r of rows) {
        const annual = toAnnual(r.preTax);
        const t = calculateSalary2026(annual, Math.min(200_000, Math.floor(annual / 12)), 1, 0, INSURANCE_RATES_2027);
        expect(r).toEqual({
          preTax: r.preTax, monthlyNet: t.netPay, health: t.healthInsurance, employment: t.employmentInsurance,
          longTermCare: t.longTermCare, pension: t.nationalPension, incomeTax: t.incomeTax, localTax: t.localIncomeTax,
          totalDeduction: t.totalDeductions,
        });
      }
    }
  });

  it("행 생성기는 요율 코어를 쓰지 않는다 (코어는 calculateNetSalary2027 시뮬레이터 전용)", () => {
    const src = fs.readFileSync("src/lib/generateData2027.ts", "utf8");
    expect(src.match(/calculateNetSalaryWithRates\(/g)?.length).toBe(1);
  });
});
