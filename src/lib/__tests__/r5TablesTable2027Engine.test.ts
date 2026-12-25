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
    for (const [rows, toAnnual, count] of [
      [generateWeeklyPayTableData2027(), (w: number) => w * 52, 57], // 20만~300만원 5만원 간격
      [generateHourlyWageTableData2027(), (h: number) => h * 209 * 12, 63], // 9,500~50,000원 + 최저시급 10,700원
    ] as const) {
      expect(rows.length).toBe(count);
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

  // 위 두 시험은 표와 같은 함수로 기대값을 만든다. 아래 값은 요율로 손으로 계산한 것이다(보험료마다 10원 미만 버림).
  it("손 계산: 연봉 5,000만원 행의 연금·건보와 '2026比', 최저시급 10,700원 행의 연금·건보·장기요양", () => {
    // 과세 월급 4,166,666.67 - 200,000 = 3,966,666.67원. 연금 5.0% 198,333, 건보 3.595% 142,601, 장기요양 건보료 142,600 의 13.90% 19,821
    const annual = generateAnnualSalaryTableData2027().find((r) => r.preTax === 50_000_000)!;
    expect(annual.pension).toBe(198_330);
    expect(annual.health).toBe(142_600 + 19_820);
    // 2026: 연금 4.75% 188,416, 장기요양 13.14% 18,737 → 늘어나는 공제 = (198,330 - 188,410) + (19,820 - 18,730)
    // 고용보험은 2027 요율이 2026 과 같을 때(0.9%)의 값 — 1.0% 로 공포되면 39,660 - 35,700 만큼 더 줄어든다
    expect(annual.changeValue + (annual.employment - 35_700)).toBe(-(9_920 + 1_090));
    // 시급 10,700원 x 209시간 = 2,236,300원, 과세 2,036,300원. 5.0% 101,815, 3.595% 73,204, 73,200 의 13.90% 10,174
    const hourly = generateHourlyWageTableData2027().find((r) => r.preTax === 10_700)!;
    expect([hourly.pension, hourly.health, hourly.longTermCare]).toEqual([101_810, 73_200, 10_170]);
  });

  it("행 생성기는 요율 코어를 쓰지 않는다 (코어는 calculateNetSalary2027 시뮬레이터 전용)", () => {
    const src = fs.readFileSync("src/lib/generateData2027.ts", "utf8");
    expect(src.match(/calculateNetSalaryWithRates\(/g)?.length).toBe(1);
  });
});
