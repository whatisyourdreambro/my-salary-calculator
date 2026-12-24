// R5 TABLES — N2-lib-08 C·C5 (2026-11-18): 2026년 귀속 국민연금 공제 상한 1~6월 637만·7~12월 659만
//
// - deriveAnnualSocialInsurance2026 은 1~6월분(2025-07~2026-06 고시 637만/40만)과 7~12월분(659만/41만)을 나눠 4.75% 를 곱한다.
// - /guides/earned-income-deduction-2026 '총급여별 계산 예시' 표는 '연말정산 계산기와 같은 엔진'이라 적었으므로
//   총급여 7,644만 초과인 1억·1억 5,000만 두 행이 엔진 값과 같아야 한다(같은 자릿수, 표는 tabular-nums).
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import {
  calculateYearEndTax,
  deriveAnnualSocialInsurance2026,
  type TaxInputs,
} from "@/lib/yearEndTaxCalculator";
import { INSURANCE_RATES_2026, PENSION_BASE_2026, PENSION_BASE_2026_JAN_JUN } from "@/lib/taxConstants2026";

describe("C) 연금 공제 상한 분리", () => {
  it("1~6월 637만/40만, 7~12월 659만/41만 (요율 4.75%)", () => {
    expect(PENSION_BASE_2026_JAN_JUN).toEqual({ MAX_MONTHLY: 6_370_000, MIN_MONTHLY: 400_000 });
    expect(PENSION_BASE_2026.MAX_MONTHLY).toBe(6_590_000);
    expect(PENSION_BASE_2026.MIN_MONTHLY).toBe(410_000);
    expect(INSURANCE_RATES_2026.NATIONAL_PENSION).toBe(0.0475);
    expect(deriveAnnualSocialInsurance2026(100_000_000).nationalPension).toBe(3_693_600);
    expect(deriveAnnualSocialInsurance2026(3_000_000).nationalPension).toBe(230_850);
    // 상한 637만 이하·하한 41만 이상(총급여 492만~7,644만)은 종전 12개월 산식과 같다
    for (const g of [4_920_000, 30_000_000, 50_000_000, 76_440_000]) {
      expect(deriveAnnualSocialInsurance2026(g).nationalPension).toBe(Math.round((g / 12) * 0.0475 * 12));
    }
    // 7,908만 이상은 종전(7월 상한 12개월) 대비 62,700원 적다
    expect(Math.round(6_590_000 * 0.0475 * 12) - deriveAnnualSocialInsurance2026(79_080_000).nationalPension).toBe(62_700);
  });
});

describe("C5) /guides/earned-income-deduction-2026 총급여별 계산 예시 표", () => {
  const src = fs.readFileSync("src/lib/guides/hot-news-2026-extended.ts", "utf8");
  const plain = (g: number): TaxInputs => ({
    grossSalary: g, prepaidTax: 0, ...deriveAnnualSocialInsurance2026(g),
    dependents: 1, disabledDependents: 0, seniorDependents: 0, housingSubscription: 0, mortgageInterest: 0,
    creditCard: 0, debitCardAndCash: 0, traditionalMarket: 0, publicTransport: 0, children: 0,
    childTaxCreditEligibleChildren: 0, birthsOrAdoptions: 0, pensionSavings: 0, irp: 0, lifeInsurance: 0,
    medicalExpenses: 0, educationExpenses: 0, donation: 0, monthlyRent: 0,
  });
  const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;

  for (const [label, gross] of [["1억원", 100_000_000], ["1억 5,000만원", 150_000_000]] as const) {
    it(`${label} 행의 산출세액·결정세액 = 엔진`, () => {
      const r = calculateYearEndTax(plain(gross));
      const row = src.split(/\r?\n/).find((l) => l.startsWith(`<tr><td>${label}</td>`))!;
      expect(row).toContain(`<td>${won(r.calculatedTax)}</td>`);
      expect(row.endsWith(`<td>${won(r.determinedTax)}</td></tr>`)).toBe(true);
    });
  }

  it("옛 7월 상한 12개월 값은 남아 있지 않다", () => {
    for (const old of ["12,246,316원", "11,746,316원", "27,099,919원", "26,899,919원"]) expect(src).not.toContain(old);
  });
});
