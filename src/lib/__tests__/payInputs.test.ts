// 금액을 사람이 쓰는 대로 읽기(parseMoney), 연봉 막대의 눈금(payScale), 월급의 몫(payParts) — 2026-12-27.
import { describe, expect, it } from "vitest";
import { likelyManwon, readMoney } from "@/lib/parseMoney";
import { payGroups, payParts } from "@/lib/payParts";
import { ANNUAL_SCALE, MONTHLY_SCALE, nearestIndex } from "@/lib/payScale";
import { calculateSalary2026 } from "@/lib/TaxLogic";

describe("금액 읽기", () => {
  it.each([
    ["5천", 50_000_000], ["5천만", 50_000_000], ["5천만원", 50_000_000], ["5000만", 50_000_000], ["6,000만원", 60_000_000],
    ["1억", 100_000_000], ["1억원", 100_000_000], ["1억2천", 120_000_000], ["1억 2천만원", 120_000_000], ["1억 2,500만원", 125_000_000],
    ["1억2500", 125_000_000], ["1.5억", 150_000_000], ["4천5백", 45_000_000], ["4천5백만원", 45_000_000], ["4천 5백 50만", 45_500_000],
    ["3백", 3_000_000], ["300만", 3_000_000], ["250만원", 2_500_000], ["２５０만원", 2_500_000], ["0.5억", 50_000_000],
  ])("%s", (text, won) => { expect(readMoney(text)).toBe(won); });

  it.each(["50000000", "50,000,000", "5000", "", "만", "천", "억", "원", "5천3억", "1억2억", "1억 20000", "만5천", "오천만", "연봉 5천", "-5천", "5천만5"])(
    "읽지 않는다: '%s' — 숫자만 적은 글은 종전대로 원이다", (text) => { expect(readMoney(text)).toBeNull(); });

  it("만원으로 적은 듯한 작은 수만 되묻는다", () => {
    expect(likelyManwon(5_000, 10_000_000)).toBe(50_000_000);
    expect(likelyManwon(12_000, 10_000_000)).toBe(120_000_000);
    expect(likelyManwon(300, 500_000)).toBe(3_000_000); // 월급 칸의 300
    expect(likelyManwon(5, 10_000_000)).toBeNull(); // 아직 치는 중
    expect(likelyManwon(0, 10_000_000)).toBeNull();
    expect(likelyManwon(50_000_000, 10_000_000)).toBeNull();
  });
});

describe("연봉 막대의 눈금", () => {
  it.each([["연봉", ANNUAL_SCALE], ["월급", MONTHLY_SCALE]])("%s: 커지기만 하고, 적어 둔 눈금은 모두 실제 칸이다", (_, scale) => {
    const { amounts, ticks } = scale;
    for (let i = 1; i < amounts.length; i++) expect(amounts[i]).toBeGreaterThan(amounts[i - 1]);
    for (const [manwon] of ticks) expect(amounts).toContain(manwon);
    expect(ticks[0][0]).toBe(amounts[0]);
    expect(ticks.at(-1)![0]).toBe(amounts.at(-1));
  });

  it("가장 가까운 칸을 찾고, 밖의 금액은 양 끝에 세운다", () => {
    const at = (manwon: number) => ANNUAL_SCALE.amounts[nearestIndex(ANNUAL_SCALE, manwon)];
    expect([at(5_000), at(5_049), at(5_051), at(500), at(99_999), at(10_260), at(Number.NaN)]).toEqual([5_000, 5_000, 5_100, 2_000, 20_000, 10_500, 2_000]);
    // Page Up 한 번(열 칸)은 연봉 1,000만원이다
    expect(ANNUAL_SCALE.amounts[nearestIndex(ANNUAL_SCALE, 5_000) + 10]).toBe(6_000);
    expect(Math.round((ANNUAL_SCALE.amounts.length - 1) / 10)).toBe(10);
  });
});

describe("월급의 몫", () => {
  it.each([24_000_000, 50_000_000, 120_000_000])("연봉 %d: 다섯 몫·세 몫의 합이 세전 월급이고 순서와 색이 같다", (annual) => {
    const tax = calculateSalary2026(annual);
    const pay = { monthlyNet: tax.netPay, pension: tax.nationalPension, health: tax.healthInsurance, longTermCare: tax.longTermCare, employment: tax.employmentInsurance, incomeTax: tax.incomeTax, localTax: tax.localIncomeTax };
    for (const parts of [payParts(pay), payGroups(pay)]) {
      expect(parts.reduce((sum, { value }) => sum + value, 0)).toBe(Math.floor(annual / 12));
      expect(parts[0]).toMatchObject({ key: "net", label: "실수령", color: "var(--pay-net)" });
      expect(parts.at(-1)!.key).toBe("tax");
    }
    expect(payParts(pay).map(({ key }) => key)).toEqual(["net", "pension", "health", "work", "tax"]);
  });
});
