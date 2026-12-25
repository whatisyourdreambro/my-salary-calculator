// 성과급·주식 보상 보강(supplements-2026-12-i)을 2026-12-25 에 다시 검산하며 고친 숫자와 규칙을 지킨다.
// 표의 세금은 y27ThinBonusFigures.test.ts 가, 여기서는 이자·연금·우리사주·근무 기간에 나눈 금액과 틀리기 쉬운 문장을 본다. 단위는 만원.
import { describe, expect, it } from "vitest";
import { annualTax2026, bonusNet2026 } from "@/lib/guides/bonusNetFigures2026";
import {
  INSURANCE_RATES_2026 as R,
  PENSION_BASE_2026,
  calcIncomeTax2026,
  earnedIncomeDeduction2026,
  earnedIncomeTaxCredit2026,
} from "@/lib/taxConstants2026";
import { guideSupplements202612I as I } from "@/lib/guides/supplements-2026-12-i";

const M = 10_000;
const tax = (man: number) => (annualTax2026(man * M).decidedTax * 1.1) / M;
const text = (slug: string) => I[slug].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const has = (slug: string, ...parts: string[]) => {
  for (const s of parts) expect(text(slug), `${slug}: ${s}`).toContain(s);
};

describe("성과급 1억원 분할 — 나눠 받을 때 잃는 것", () => {
  it("늦게 들어오는 돈은 세금과 보험료를 뺀 금액이고, 이자는 그 돈에 붙는다", () => {
    for (const salary of [5_000, 8_000, 12_000]) {
      const late = (bonusNet2026(salary * M, 10_000 * M).net - bonusNet2026(salary * M, 5_000 * M).net) / M;
      expect(late, `연봉 ${salary}`).toBeGreaterThan(2_800);
      expect(late, `연봉 ${salary}`).toBeLessThan(3_100);
      const interest = late * 0.03 * (1 - 0.154);
      expect(interest).toBeGreaterThan(70);
      expect(interest).toBeLessThan(80);
    }
    expect(Math.round(3_000 * 0.03 * (1 - 0.154))).toBe(76);
    has("bonus-split-payout-1000-saving-2026", "3,000만원쯤", "약 76만원", "세금 88만원");
  });
  it("연봉이 국민연금 상한보다 적으면 두 해 모두 상한까지 낸다", () => {
    const cap = PENSION_BASE_2026.MAX_ANNUAL / M;
    expect(cap).toBe(7_908);
    expect(Math.round((cap - 5_000) * R.NATIONAL_PENSION)).toBe(138);
    has("bonus-split-payout-1000-saving-2026", "연봉이 7,908만원(월 659만원 상한)보다 적으면", "약 138만원");
  });
});

describe("먼저 받은 보너스는 약속한 근무 기간에 나눈다 (소득세법 기본통칙 20-0…5)", () => {
  it("7월에 입사해 2년을 약속한 사인온 5,000만원", () => {
    const month = 5_000 / 24;
    expect([6, 12, 6].map((n) => Math.round(month * n))).toEqual([1_250, 2_500, 1_250]);
    has("sign-on-bonus-tax-2026", "첫해 1,250만원, 둘째 해 2,500만원, 셋째 해 1,250만원");
  });
  it("돌려주는 조건의 보너스를 '받은 해의 소득'이라고 쓰지 않는다", () => {
    for (const slug of ["sign-on-bonus-tax-2026", "retention-bonus-3year-split-2026"]) {
      expect(text(slug)).not.toMatch(/받은 해의 소득으로 세금을/);
      expect(I[slug]).toContain("ntstExrBaseSn=2024173");
      has(slug, "약속한 근무 기간에");
    }
  });
});

describe("스톡옵션과 성과급", () => {
  it("한 해에 몰 때의 차이와 주가 4%", () => {
    const more = tax(15_000) + tax(7_000) - tax(10_000) - tax(12_000);
    expect(Math.round(more / 10) * 10).toBe(400);
    expect((5_000 / 0.5) * 0.04).toBe(400); // 행사가격이 시가의 절반이면 이익 5,000만원의 시가는 1억원
    has("stock-option-with-bonus-2026", "약 400만원을 더 냅니다", "주가가 4%만 내려도 세전 이익이 400만원 줄어듭니다");
  });
  it("적격 특례의 신청 기한과 취소 조건", () => {
    has("stock-option-exercise-timing-2026", "행사하기 전날까지", "1년 안에 팔거나, 언제든 다른 사람에게 증여하면", "다음 해 5월 종합소득세를 신고할 때 세무서에");
  });
});

describe("우리사주 400만원 (연봉 6,000만원)", () => {
  /** 인출금은 그해 급여에 더해진다(조세특례제한법 제88조의4 제5항) — 보험료는 연봉분만 */
  const withdrawn = (man: number) => {
    const gross = (6_000 + man) * M;
    const pay = annualTax2026(6_000 * M);
    const insurance = pay.pension + pay.healthAndCare + pay.employment;
    const calculated = calcIncomeTax2026(gross - earnedIncomeDeduction2026(gross) - 1_500_000 - insurance);
    return ((calculated - earnedIncomeTaxCredit2026(calculated, gross)) * 1.1) / M;
  };
  it("넣을 때 줄어드는 세금과 찾을 때 내는 세금", () => {
    const { taxBase } = annualTax2026(6_000 * M);
    expect(((calcIncomeTax2026(taxBase) - calcIncomeTax2026(taxBase - 400 * M)) * 1.1) / M).toBeCloseTo(66, 6);
    expect(withdrawn(0)).toBeCloseTo(tax(6_000), 6);
    expect(Math.round(withdrawn(100) - withdrawn(0))).toBe(16);
    expect(Math.round(withdrawn(400) - withdrawn(0))).toBe(63);
    has("employee-stock-ownership-2026", "66만원 줄어듭니다", "약 16만원", "약 63만원");
  });
  it("회사가 준 주식도 과세하고, 20% 우선 배정은 코스피 회사의 의무다", () => {
    has("employee-stock-ownership-2026", "소득공제를 받은 돈으로 산 주식과 회사가 준 주식에 과세", "코스피에 상장했거나 상장하려는 회사가");
  });
});

describe("월급 밖의 소득을 합친 해", () => {
  it("종합소득세 계산기에 넣을 공제액과 근로소득세액공제", () => {
    const pay = annualTax2026(12_000 * M);
    expect(Math.round((12_000 * M - pay.taxBase) / M)).toBe(2_637);
    expect((pay.credit * 1.1) / M).toBeCloseTo(55, 6);
    const byCalculator = (calcIncomeTax2026((18_000 - 2_637) * M) * 1.1) / M; // /income-tax-2026 과 같은 식
    expect(Math.round(byCalculator - 55)).toBe(4_173);
    has("total-income-adjustment-bonus-2026", "총소득 1억 8,000만원, 공제 2,637만원", "근로소득세액공제 55만원");
    expect(I["total-income-adjustment-bonus-2026"]).toContain('href="/income-tax-2026"');
  });
  it("배당은 입금일이 아니라 결의한 날의 해", () => {
    has("total-income-adjustment-bonus-2026", "회사가 배당을 결의한 날의 해");
  });
});

describe("토스 주식 — 상장한 시장마다 세금이 다르다", () => {
  it("미국에 상장한 뒤에는 22%, 상장 전 대주주는 더 높은 세율", () => {
    has("toss-rsu-ipo-tax-2026", "미국에 상장한 뒤 그곳에서 팔 때", "10억원어치 이상 또는 지분 4% 이상", "22~27.5%", "33%");
  });
});
