// 성과급·주식 보상 보강(supplements-2026-12-i, 2026-12-25)의 예시 금액이 사이트 세금 엔진과 같은지 확인한다.
// 가정: 본인 공제와 4대보험, 근로소득세액공제만. 소득세에 지방소득세 10%를 더한 값(만원, 반올림).
import { describe, expect, it } from "vitest";
import { annualTax2026, bonusNet2026 } from "@/lib/guides/bonusNetFigures2026";
import { calcIncomeTax2026 } from "@/lib/taxConstants2026";
import { guideSupplements202612I as S } from "@/lib/guides/supplements-2026-12-i";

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
});
