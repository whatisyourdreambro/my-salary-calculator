// 성과급·주식 보상과 사업·해외 세금 보강(supplements-2026-12-i, -h, 2026-12-25)의 예시 금액이 사이트 세금 엔진과 같은지 확인한다.
// 가정: 본인 공제와 4대보험, 근로소득세액공제만. 소득세에 지방소득세 10%를 더한 값(만원, 반올림).
import { describe, expect, it } from "vitest";
import { annualTax2026, bonusNet2026 } from "@/lib/guides/bonusNetFigures2026";
import { calcIncomeTax2026 } from "@/lib/taxConstants2026";
import { guideSupplements202612H as H } from "@/lib/guides/supplements-2026-12-h";
import { guideSupplements202612I as I } from "@/lib/guides/supplements-2026-12-i";

const S: Record<string, string> = { ...H, ...I };

const M = 10_000;
const tax = (man: number) => (annualTax2026(man * M).decidedTax * 1.1) / M;
const man = (n: number) => `${n < 10_000 ? "" : `${Math.floor(Math.round(n) / 10_000)}억 `}${(Math.round(n) % 10_000).toLocaleString("ko-KR")}만원`;
const has = (slug: string, ...values: number[]) => {
  for (const v of values) expect(S[slug], `${slug}: ${man(v)}`).toContain(man(v));
};

describe("성과급·주식 보상 보강의 예시 금액", () => {
  it("1억원을 1년에, 2년에 나눠", () => {
    for (const s of [5_000, 8_000, 12_000]) {
      const once = tax(s + 10_000) + tax(s);
      const split = 2 * tax(s + 5_000);
      has("bonus-split-payout-1000-saving-2026", once, split, once - split);
    }
  });
  it("리텐션 1억원을 3년에 나눠", () => {
    const once = tax(18_000) + 2 * tax(8_000);
    const split = 3 * tax(8_000 + 10_000 / 3);
    has("retention-bonus-3year-split-2026", once, split, once - split);
  });
  it("사인온 5,000만원", () => {
    for (const s of [6_000, 8_000, 12_000]) {
      has("sign-on-bonus-tax-2026", bonusNet2026(s * M, 5_000 * M).net / M, Math.abs(tax(s + 5_000) + tax(s) - 2 * tax(s + 2_500)));
    }
  });
  it("이직한 해의 합산", () => {
    const apart = tax(5_000) + tax(7_000);
    has("moving-company-bonus-2026", tax(5_000), tax(7_000), tax(12_000), apart, Math.round(tax(12_000)) - Math.round(apart)); // 글은 반올림한 두 값의 차이를 적는다
  });
  it("주식 보상과 성과급이 겹친 해", () => {
    const kakao = bonusNet2026(9_000 * M, 3_000 * M);
    has("kakao-rsu-tax-saving-2026", (kakao.incomeTaxDelta + kakao.localTaxDelta) / M, (kakao.healthDelta + kakao.empInsDelta) / M, kakao.net / M);
    const naver = bonusNet2026(10_000 * M, 5_000 * M);
    has("naver-rsu-tax-strategy-2026", (naver.incomeTaxDelta + naver.localTaxDelta) / M, (naver.healthDelta + naver.empInsDelta) / M, naver.net / M);
    has("toss-rsu-ipo-tax-2026", naver.totalDeductions / M);
    has("stock-option-exercise-timing-2026", bonusNet2026(8_000 * M, 3_000 * M).totalDeductions / M);
    const same = tax(15_000) + tax(7_000);
    const next = tax(10_000) + tax(12_000);
    has("stock-option-with-bonus-2026", same, next, same - next);
  });
  it("월급 밖의 소득을 합친 해", () => {
    const pay = annualTax2026(12_000 * M);
    const base = pay.taxBase / M + 6_000;
    const all = ((calcIncomeTax2026(base * M) - pay.credit) * 1.1) / M;
    const health = 6_000 * 0.0719 * 1.1314;
    has("total-income-adjustment-bonus-2026", pay.taxBase / M, base, tax(12_000), all, all - tax(12_000), health);
    expect(all + 308 + health).toBeCloseTo(4_970, -1);
    expect(all - tax(12_000) + health).toBeCloseTo(2_810, -1);
  });
  it("외국인 단일세율과 개인·법인 비교", () => {
    has("foreign-flat-tax-19-2026", tax(10_000), tax(15_000), tax(20_000), tax(30_000), 10_000 * 0.209, 15_000 * 0.231, 20_000 * 0.209, 30_000 * 0.231);
    const personal = (profit: number) => (calcIncomeTax2026((profit - 150) * M) * 1.1) / M;
    const corporate = (profit: number) => (Math.min(profit, 20_000) * 0.1 + Math.max(0, profit - 20_000) * 0.2) * 1.1;
    for (const p of [5_000, 10_000, 20_000, 30_000]) has("personal-vs-corporation-tax-2026", personal(p), corporate(p));
    has("personal-vs-corporation-tax-2026", tax(10_000));
  });
  it("부업 손실과 외국에서 낸 세금", () => {
    const base = annualTax2026(5_000 * M).taxBase;
    has("carryover-loss-15year-2026", ((calcIncomeTax2026(base) - calcIncomeTax2026(base - 1_000 * M)) * 1.1) / M);
    const calculated = annualTax2026(10_000 * M).calculatedTax / M;
    has("overseas-resident-tax-2026", calculated, 1_500 - Math.round(calculated), Math.round(calculated) - 800, Math.round(calculated) - 800 - 50);
  });
  it("고쳐서 신고할 때의 가산세 (세금 500만원)", () => {
    const row = (days: number, cut: number) => 500_000 * (1 - cut) + 5_000_000 * 0.00022 * days;
    expect([row(30, 0.9), row(90, 0.75), row(180, 0.5), row(365, 0.3)].map(Math.round)).toEqual([83_000, 224_000, 448_000, 751_500]);
    for (const text of ["약 8만 3천원", "약 22만 4천원", "약 44만 8천원", "약 75만 2천원", "1,100원"]) expect(H["tax-amnesty-self-report-2026"]).toContain(text);
  });
});
