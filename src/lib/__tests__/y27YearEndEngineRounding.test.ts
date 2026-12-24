import { describe, expect, it } from "vitest";
import {
  calculateYearEndTax,
  deriveAnnualSocialInsurance2026,
  estimatePrepaidIncomeTax2026,
  type TaxInputs,
} from "@/lib/yearEndTaxCalculator";

// 상세 분석 리포트는 '기납부세액 (F) − 결정세액 (E) = 최종 환급/납부액 (F-E)' 을 세 줄로 보여준다.
// 종전 엔진은 반올림하기 전 결정세액에서 환급을 구해, 결정세액 끝이 0.5원이면 세 줄이 1원 어긋났다
// (총급여 1,500만원: 44,400 − 12,763 = 31,637 인데 31,638 로 표시).
const inputs = (grossSalary: number, over: Partial<TaxInputs> = {}): TaxInputs => ({
  grossSalary,
  prepaidTax: estimatePrepaidIncomeTax2026(grossSalary, 1, 0),
  ...deriveAnnualSocialInsurance2026(grossSalary),
  dependents: 1, disabledDependents: 0, seniorDependents: 0, housingSubscription: 0,
  creditCard: 0, debitCardAndCash: 0, traditionalMarket: 0, publicTransport: 0,
  children: 0, childTaxCreditEligibleChildren: 0, birthsOrAdoptions: 0,
  pensionSavings: 0, irp: 0, lifeInsurance: 0, medicalExpenses: 0,
  educationExpenses: 0, donation: 0, monthlyRent: 0,
  ...over,
});

describe("연말정산 엔진 — 환급액은 화면에 나온 두 금액의 차와 1원까지 같다", () => {
  it("총급여 1,500만원 1인: 44,400 − 12,763 = 31,637", () => {
    const i = inputs(15_000_000);
    const r = calculateYearEndTax(i);
    expect([i.prepaidTax, r.determinedTax, r.finalRefund]).toEqual([44_400, 12_763, 31_637]);
  });

  it("총급여 0~2억원 전 구간에서 기납부세액 − 결정세액 = 환급", () => {
    const off: number[] = [];
    for (let gross = 0; gross <= 200_000_000; gross += 100_000) {
      const i = inputs(gross);
      const r = calculateYearEndTax(i);
      if (r.finalRefund !== i.prepaidTax - r.determinedTax) off.push(gross);
    }
    expect(off).toEqual([]);
  });

  it("기부금 1,000만원까지 15%, 넘는 금액 30%", () => {
    const tax = (donation: number) => calculateYearEndTax(inputs(120_000_000, { donation })).determinedTax;
    expect(tax(0) - tax(10_000_000)).toBe(1_500_000);
    expect(tax(10_000_000) - tax(12_000_000)).toBe(600_000);
  });
});
