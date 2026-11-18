// R5 TABLES — N2-lib-08 엔진 정합 (2026-11-18)
//
// A) 요율 코어(calculator.ts calculateNetSalaryWithRates)도 TaxLogic 과 같은 floorTo10 으로 보험료를 10원 미만 절사한다.
//    같은 연봉이 /table/2026 시급·주급 카드, 홈 급여명세서 탭, /minimum-wage-2027, /table/2027 에서
//    상세 페이지(TaxLogic)와 최대 41원 다르던 것을 없앤다(lib-b02-F02).
import { describe, expect, it } from "vitest";
import { calculateSalary2026, floorTo10 } from "@/lib/TaxLogic";
import { calculateNetSalaryWithRates, NET_SALARY_RATES_2026 } from "@/lib/calculator";
import { INSURANCE_RATES_2026 } from "@/lib/taxConstants2026";

const ADV = { isSmeYouth: false, disabledDependents: 0, seniorDependents: 0 };

describe("A) 요율 코어 = TaxLogic (2026 요율, 비과세 월 20만·1인)", () => {
  it("연봉 1,200만~3억 10만원 간격 전 구간에서 월 실수령·공제 항목이 1원도 다르지 않다", () => {
    let worst = 0;
    let worstAt = 0;
    for (let s = 12_000_000; s <= 300_000_000; s += 100_000) {
      const t = calculateSalary2026(s, 200_000, 1, 0, INSURANCE_RATES_2026);
      const c = calculateNetSalaryWithRates(s, 2_400_000, 1, 0, ADV, NET_SALARY_RATES_2026);
      const d = Math.abs(t.netPay - c.monthlyNet);
      if (d > worst) { worst = d; worstAt = s; }
      expect(c.pension).toBe(t.nationalPension);
      expect(c.health).toBe(t.healthInsurance);
      expect(c.longTermCare).toBe(t.longTermCare);
      expect(c.employment).toBe(t.employmentInsurance);
      expect(c.localTax).toBe(t.localIncomeTax);
      expect(c.totalDeduction).toBe(t.totalDeductions);
    }
    expect(worst, `최대 차이 지점 ${worstAt}`).toBe(0);
  });

  it("공제 항목과 실수령은 모두 원 단위 정수, 보험료·지방세는 10원 단위", () => {
    for (const s of [3_000_000, 24_000_000, 31_536_000, 50_000_000, 79_080_000, 123_456_789, 200_000_000]) {
      const c = calculateNetSalaryWithRates(s, 2_400_000, 1, 0, ADV, NET_SALARY_RATES_2026);
      for (const v of Object.values(c)) expect(Number.isInteger(v)).toBe(true);
      for (const v of [c.pension, c.health, c.longTermCare, c.employment, c.localTax]) expect(v % 10).toBe(0);
    }
  });

  it("부동소수점 경계 가드: 410,000 × 0.9% = 3,689.999… 는 3,690원 (맨 Math.floor(v/10)*10 이면 3,680원)", () => {
    expect(410_000 * 0.009).toBeLessThan(3_690);
    expect(floorTo10(410_000 * 0.009)).toBe(3_690);
    // 월 과세 보수 41만원(연 492만 + 비과세 0) — 고용보험 0.9%
    const c = calculateNetSalaryWithRates(4_920_000, 0, 1, 0, ADV, NET_SALARY_RATES_2026);
    expect(c.employment).toBe(3_690);
  });
});
