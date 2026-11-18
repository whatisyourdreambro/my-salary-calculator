// R5 TABLES — N2-app-data-pages-10 (1) 시급·주급 표 4종의 공제 칸이 '월 공제액 합계'와 맞는다 (app-data-pages-b04-F02)
//
// 종전에는 시급·주급 표의 보이는 칸(국민연금·건강보험·고용보험·소득세)에 장기요양과 지방소득세가 빠져 어느 행도 합계와 맞지 않았다
// (2026 최저시급 행 11,060원 모자람). 연봉·월급 표와 같은 관행으로 두 항목을 합쳐 '건강보험·장기요양', '소득세·지방세' 로 보인다.
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import {
  combineDisplayDeductions,
  generateHourlyWageTableData2026,
  generateWeeklyPayTableData2026,
  type SalaryData,
} from "@/lib/generateData";
import { generateHourlyWageTableData2027, generateWeeklyPayTableData2027 } from "@/lib/generateData2027";

const PAGES: [string, () => SalaryData[]][] = [
  ["2026/hourly", generateHourlyWageTableData2026],
  ["2026/weekly", generateWeeklyPayTableData2026],
  ["2027/hourly", generateHourlyWageTableData2027],
  ["2027/weekly", generateWeeklyPayTableData2027],
];

describe("보이는 공제 칸의 합 = 월 공제액 합계", () => {
  for (const [page, gen] of PAGES) {
    it(`/table/${page}: 모든 행에서 국민연금 + 건강보험·장기요양 + 고용보험 + 소득세·지방세 = 합계 (오차 0원)`, () => {
      const rows = combineDisplayDeductions(gen());
      expect(rows.length).toBeGreaterThan(50);
      for (const r of rows) {
        expect(r.pension + r.health + r.employment + r.incomeTax, `${page} ${r.preTax}`).toBe(r.totalDeduction);
      }
    });
  }

  it("항목별 값(장기요양·지방세)과 생성 함수는 그대로 — /api/salary-table 은 합치지 않은 행을 쓴다", () => {
    const raw = generateHourlyWageTableData2026();
    const shown = combineDisplayDeductions(raw);
    const min = raw.find((r) => r.preTax === 10_320)!;
    const minShown = shown.find((r) => r.preTax === 10_320)!;
    // 2026 최저시급 행: 종전 보이는 네 칸은 합계보다 장기요양 + 지방세만큼(11,060원) 모자랐다
    expect(min.longTermCare + min.localTax).toBe(11_060);
    expect(minShown.health).toBe(min.health + min.longTermCare);
    expect(minShown.incomeTax).toBe(min.incomeTax + min.localTax);
    expect(minShown.longTermCare).toBe(min.longTermCare);
    expect(raw[0]).not.toBe(shown[0]);
  });
});

describe("열 이름과 배선", () => {
  for (const [page] of PAGES) {
    it(`/table/${page} 는 합친 행을 쓰고 연봉·월급 표와 같은 열 이름을 단다`, () => {
      const src = fs.readFileSync(`src/app/table/${page}/page.tsx`, "utf8");
      expect(src).toMatch(/const allData = combineDisplayDeductions\(generate\w+\(\)\);/);
      expect(src).toMatch(/\{ key: "health", label: "건강보험·장기요양" \}/);
      expect(src).toMatch(/\{ key: "incomeTax", label: "소득세·지방세" \}/);
      expect(src).not.toMatch(/label: "건강보험" \}|label: "소득세" \}/);
    });
  }
});
