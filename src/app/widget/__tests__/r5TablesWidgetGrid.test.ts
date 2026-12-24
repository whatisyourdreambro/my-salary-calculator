// R5 TABLES — N2-app-data-pages-06 (1): /widget/year-end-tax 결정세액 그리드 10만원 간격 (app-data-pages-b05-M02, 2026-11-18)
// 근로소득세액공제 한도 꺾임(7,000만~7,100만·1억 2,000만~1억 2,100만)을 100만원 간격 보간이 뭉개 결정세액을 최대 10~12만원 적게 보이던 것.
// 실행은 inputValidation.test.ts 와 같은 방식: 라우트의 첫 인라인 계산 스크립트만 가짜 DOM 에서 돌린다(브라우저·네트워크·광고 없음).
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { calculateYearEndTax, deriveAnnualSocialInsurance2026, type TaxInputs } from "@/lib/yearEndTaxCalculator";
import { GET as getYearEndTax } from "../year-end-tax/route";

async function calculator(get: () => Promise<Response>, values: Record<string, string>) {
  const elements = new Map<string, {
    value: string; textContent: string; innerHTML: string; className: string;
    setAttribute: () => void; removeAttribute: () => void; addEventListener: () => void;
  }>();
  const document = {
    getElementById(id: string) {
      if (!elements.has(id)) elements.set(id, {
        value: values[id] ?? "", textContent: "", innerHTML: "", className: "",
        setAttribute() {}, removeAttribute() {}, addEventListener() {},
      });
      return elements.get(id)!;
    },
  };
  const html = await (await get()).text();
  const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
  expect(script).toBeDefined();
  runInNewContext(script!, { document }, { timeout: 1000 });
  return (id: string) => document.getElementById(id);
}

const plain = (g: number): TaxInputs => ({
  grossSalary: g, prepaidTax: 0, ...deriveAnnualSocialInsurance2026(g),
  dependents: 1, disabledDependents: 0, seniorDependents: 0, housingSubscription: 0, mortgageInterest: 0,
  creditCard: 0, debitCardAndCash: 0, traditionalMarket: 0, publicTransport: 0, children: 0,
  childTaxCreditEligibleChildren: 0, birthsOrAdoptions: 0, pensionSavings: 0, irp: 0, lifeInsurance: 0,
  medicalExpenses: 0, educationExpenses: 0, donation: 0, monthlyRent: 0,
});

describe("(1) 연말정산 위젯 그리드 10만원 간격", () => {
  it("인라인 STEP 은 100000, 그리드 1,881칸", async () => {
    const html = await (await getYearEndTax()).text();
    expect(html).toContain("STEP = 100000;");
    const grid = JSON.parse(/var GRID = (\[[^\]]*\]);/.exec(html)![1]) as number[];
    expect(grid.length).toBe(1881);
  });

  // 한도 꺾임 바로 위 — 종전 100만원 간격 보간은 7,030만에서 엔진보다 약 10만원 적었다
  it.each(["7030", "7050", "12030", "12050", "5000"])("총급여 %s만원: 위젯 결정세액(만원) = 엔진 결정세액 ±1만원", async (man) => {
    const el = await calculator(getYearEndTax, { salary: man, prepaid: "" });
    const shown = Number(/약 ([\d,]+)<small>/.exec(el("res").innerHTML)![1].replace(/,/g, ""));
    const exact = calculateYearEndTax(plain(Number(man) * 10_000)).determinedTax / 10_000;
    expect(Math.abs(shown - exact)).toBeLessThanOrEqual(1);
  });
});
