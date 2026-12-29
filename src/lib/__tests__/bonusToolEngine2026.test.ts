// src/lib/__tests__/bonusToolEngine2026.test.ts
//
// /tools/finance/bonus 가 회사별 성과급 계산기(calcBonusNet)와 같은 정본 산식을 쓰는지 (2026-11 CALC-03).
// 종전 페이지는 4대보험료 공제 없이 과세표준을 잡아 성과급 소득세를 과다 추정했다
// (연봉 1억 + 성과급 5,000만 기준 소득세+지방세 18,680,750원 vs 정본 16,668,963원, 성과급이 클수록 차이가 커진다).
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  calcBonusNet,
  estimateAnnualIncomeTax2026,
  estimateAnnualIncomeTaxBreakdown2026,
} from "@/lib/bonusTaxCalc";
import { CURRENT_INSURANCE_RATES } from "@/config/currentRates";
import { INSURANCE_RATES_2026, type InsuranceRates } from "@/lib/taxConstants2026";
import { INSURANCE_RATES_2027 } from "@/lib/taxConstants2027";

/** page.tsx calculate() 의 성과급 소득세+지방세 부분과 같은 식 — 아래 소스 검사가 페이지의 식을 고정한다. 요율은 페이지처럼 현행 포인터가 기본 */
function toolBonusTax(salary: number, bonus: number, personal = 1_500_000, rates: InsuranceRates = CURRENT_INSURANCE_RATES) {
  const before = estimateAnnualIncomeTaxBreakdown2026(salary, rates, salary, personal);
  const after = estimateAnnualIncomeTaxBreakdown2026(salary + bonus, rates, salary + bonus, personal);
  const delta = Math.max(0, after.determinedTax - before.determinedTax);
  return Math.round(delta) + Math.round(delta * rates.LOCAL_INCOME_TAX_RATIO);
}

describe("estimateAnnualIncomeTaxBreakdown2026", () => {
  it("결정세액은 기존 estimateAnnualIncomeTax2026 과 원 단위까지 같다 (기존 호출부 무변경)", () => {
    for (const g of [0, 12_000_000, 30_000_000, 50_000_000, 79_080_000, 100_000_000, 150_000_000, 300_000_000]) {
      expect(estimateAnnualIncomeTaxBreakdown2026(g).determinedTax).toBe(estimateAnnualIncomeTax2026(g));
      expect(estimateAnnualIncomeTaxBreakdown2026(g, INSURANCE_RATES_2026, g * 0.8).determinedTax)
        .toBe(estimateAnnualIncomeTax2026(g, INSURANCE_RATES_2026, g * 0.8));
    }
  });

  it("단계별 값이 산식대로 이어진다", () => {
    const b = estimateAnnualIncomeTaxBreakdown2026(60_000_000, INSURANCE_RATES_2026, 60_000_000, 3_000_000);
    expect(b.taxBase).toBeCloseTo(60_000_000 - b.earnedIncomeDeduction - 3_000_000 - b.insuranceDeduction, 6);
    expect(b.determinedTax).toBe(Math.max(0, b.calculatedTax - b.earnedIncomeTaxCredit));
    expect(b.personalDeduction).toBe(3_000_000);
  });
});

describe("/tools/finance/bonus = 회사별 성과급 계산기 (1인)", () => {
  const PAIRS: [number, number][] = [
    [40_000_000, 3_000_000],
    [40_000_000, 5_000_000],
    [60_000_000, 10_000_000],
    [80_000_000, 20_000_000],
    [100_000_000, 50_000_000],
    [150_000_000, 30_000_000],
  ];
  it.each(PAIRS)("연봉 %i + 성과급 %i → 소득세+지방세가 calcBonusNet 과 같다", (salary, bonus) => {
    const c = calcBonusNet(salary, bonus);
    expect(toolBonusTax(salary, bonus)).toBe(c.incomeTaxDelta + c.localTaxDelta);
  });

  // 요율을 직접 넘긴다 — 1/1 에 현행 포인터가 2027 로 바뀌어도 2026 손 검산값은 그대로다.
  it("고정값(2026 요율): 연봉 6,000만 + 성과급 1,000만 → 1,407,163원 (종전 2,087,250원)", () => {
    // 6,000만: 공제 1,275만·150만·연금 285만·건강+요양 2,440,430·고용 54만 → 과표 39,919,570 → 15% − 126만 − 세액공제 66만 = 4,067,935.5
    // 7,000만: 공제 1,325만·150만·332.5만·2,847,168·63만 → 과표 48,447,832 → 5,347,174.8. 차이 1,279,239 + 지방세 127,924
    expect(toolBonusTax(60_000_000, 10_000_000, 1_500_000, INSURANCE_RATES_2026)).toBe(1_407_163);
  });

  it("고정값(2027 연금 5.0%·장기요양 13.90%, 고용보험 0.9%): 같은 입력 → 1,402,587원", () => {
    // 6,000만: 연금 300만·건강+요양 2,456,823·고용 54만 → 과표 39,753,177 → 4,042,976.6
    // 7,000만: 350만·2,866,293.5·63만 → 과표 48,253,706.5 → 5,318,056.0. 차이 1,275,079 + 지방세 127,508
    // 고용보험은 0.9% 를 직접 적는다 — 확정값(1.0%)이 바뀌어도 이 손 검산은 그대로다.
    expect(toolBonusTax(60_000_000, 10_000_000, 1_500_000, { ...INSURANCE_RATES_2027, EMPLOYMENT_INSURANCE: 0.009 })).toBe(1_402_587);
  });

  it("고정값(2027 확정 요율, 고용보험 1.0% — 2026-12-29 국무회의 의결): 같은 입력 → 1,400,937원", () => {
    expect(toolBonusTax(60_000_000, 10_000_000, 1_500_000, INSURANCE_RATES_2027)).toBe(1_400_937);
  });

  it("부양가족이 늘면 성과급 세금이 같거나 줄어든다", () => {
    expect(toolBonusTax(60_000_000, 10_000_000, 4_500_000)).toBeLessThanOrEqual(toolBonusTax(60_000_000, 10_000_000));
  });

  it("페이지는 자체 세율표·근로소득공제 재구현 없이 정본을 부른다 (소스 검사)", () => {
    const src = readFileSync(resolve(process.cwd(), "src/app/tools/finance/bonus/page.tsx"), "utf8");
    expect(src).toContain("estimateAnnualIncomeTaxBreakdown2026(annualSalary, CURRENT_INSURANCE_RATES, annualSalary, basicDeduct)");
    // 위 toolBonusTax 가 베낀 나머지 식 — 페이지 식이 바뀌면 여기서 걸린다
    expect(src).toContain("estimateAnnualIncomeTaxBreakdown2026(totalIncome, CURRENT_INSURANCE_RATES, totalIncome, basicDeduct)");
    expect(src).toContain("const incomeTaxDelta = Math.max(0, after.determinedTax - before.determinedTax);");
    expect(src).toMatch(/const bonusIncomeTax = Math\.round\(incomeTaxDelta\);/);
    expect(src).toMatch(/const localTax\s+= Math\.round\(incomeTaxDelta \* CURRENT_INSURANCE_RATES\.LOCAL_INCOME_TAX_RATIO\);/);
    expect(src).not.toMatch(/function calcEmpDeduction|function calcProgressiveTax|const calcTaxCredit/);
    expect(src).not.toContain("보험료의 소득공제, 추가 소득·세액공제");
  });

  it("접힌 상세 패널은 펼쳐도 문구가 늘지 않는다 — ③ 라벨만 교체·보조 문구 유지, 면책 한 구절만 교체", () => {
    const src = readFileSync(resolve(process.cwd(), "src/app/tools/finance/bonus/page.tsx"), "utf8");
    // ③ 행: 값은 인적공제 + 4대보험료 공제 합계, 보조 문구(본인+배우자+부양가족 n명)는 종전 그대로
    expect(src).toContain('label: "인적·보험료 공제"');
    expect(src).toContain('value: "-" + fmt(r.basicDeduct + r.insuranceDeductNew) + "원"');
    expect(src).toContain('부양가족 ${dependents}명` }');
    expect(src).not.toContain("명·4대보험");
    expect(src).not.toContain("기본 인적공제");
    // 패널 면책 첫 문장: 기본 인적공제 → 인적·보험료공제 (한글 1자 증가, 기호·공백 수 동일)
    const before = "근로소득공제·기본 인적공제·근로소득세액공제를 적용한 연간 세액의 전후 차이입니다.";
    const after = "근로소득공제·인적·보험료공제·근로소득세액공제를 적용한 연간 세액의 전후 차이입니다.";
    expect(src).toContain(after);
    expect(src).not.toContain(before);
    const hangul = (s: string) => [...s].filter((ch) => /[가-힣]/.test(ch)).length;
    expect(hangul(after) - hangul(before)).toBe(1);
    expect([...after].length - hangul(after)).toBe([...before].length - hangul(before));
  });
});
