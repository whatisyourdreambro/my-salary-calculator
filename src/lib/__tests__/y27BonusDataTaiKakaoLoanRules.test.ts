// 2026-12-25 bonus-11 — 성과급 기록(bonusData)·대출 규칙·세후 엔진 회귀.
// 출처: 삼성전자 하반기 TAI https://zdnet.co.kr/view?no=20261222150706 · 삼성디스플레이 https://news.dealsitetv.com/articles/180394 ·
//       카카오 타결 https://www.inews24.com/view/1993056 · 지방 스트레스 DSR https://www.fnnews.com/news/202612101202333910
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ENCOURAGEMENT_BONUS } from "@/app/calc/kakao-bonus/data";
import { TAI_RATES_2026_H1, TAI_RATES_2026_H2 } from "@/app/calc/samsung-bonus/taiData";
import { BONUS_PROFILES } from "@/data/bonusData";
import { calcBonusNet } from "@/lib/bonusTaxCalc";
import { LOAN_RULE_SOURCES, REVIEW_BY, STRESS_ADD_PCT } from "@/lib/bonusHome/loanRules";
import { INSURANCE_RATES_2026 } from "@/lib/taxConstants2026";

const tai = (slug: string) =>
  BONUS_PROFILES.filter((p) => p.calcSlug === slug).flatMap((p) => p.payouts.filter((r) => r.scheme === "TAI" && r.year === 2026));

describe("bonusData — 2026 하반기 TAI", () => {
  it("삼성전자 행은 계산기 하반기 지급률과 같다", () => {
    const rate = new Map(TAI_RATES_2026_H2!.map((r) => [r.division, r.rate]));
    for (const row of tai("samsung-bonus")) {
      const expected = row.division === "MX·VD" ? rate.get("MX (스마트폰)") : rate.get(row.division!);
      expect(row.percentOfBase, row.division).toBe(expected);
      expect(row.note, row.division).toContain("2026년 하반기 TAI(상반기 ");
    }
    expect(rate.get("MX (스마트폰)")).toBe(rate.get("VD (TV)"));
    expect(tai("samsung-bonus")).toHaveLength(10);
  });
  // 기록 표는 2026-12-26 부터 마지막 광고 아래(insights/@below)라 줄이 늘어도 광고가 내려가지 않는다. 91번째는 HD현대중공업 2026년분 763%(2027-01-02)
  it("삼성디스플레이 중소형 100%·대형 75%, 리포트 행 수는 91(표는 마지막 광고 아래)", () => {
    expect(tai("samsung-display-bonus").map((r) => [r.division, r.percentOfBase])).toEqual([["중소형", 100], ["대형", 75]]);
    expect(BONUS_PROFILES.reduce((n, p) => n + p.payouts.length, 0)).toBe(91);
    expect(readFileSync("src/app/insights/@below/bonus-payout-history-2026/page.tsx", "utf8")).toContain("<PayoutHistoryTables />");
  });
  it("집 계획 계산기가 쓰는 세 사업부는 상·하반기 지급률이 같다(compEngines 의 × 2 근거)", () => {
    for (const id of ["memory", "lab", "foundry"]) {
      const h1 = TAI_RATES_2026_H1.find((r) => r.id === id)!.rate;
      expect(TAI_RATES_2026_H2!.find((r) => r.id === id)!.rate, id).toBe(h1);
    }
  });
});

it("카카오 격려금 기록은 계산기 값과 같다(300만원)", () => {
  const row = BONUS_PROFILES.find((p) => p.calcSlug === "kakao-bonus")!.payouts.find((r) => r.scheme === "격려금")!;
  expect(row.fixedAmountManwon).toBe(ENCOURAGEMENT_BONUS / 10_000);
  expect(row.note).toContain("300만원");
});

it("지방 스트레스 금리 0.75%p 는 2027-06-30 까지 — 출처 문구·재확인 기한이 같은 날을 본다", () => {
  expect(STRESS_ADD_PCT.local).toBe(0.75);
  expect(REVIEW_BY).toBe("2027-06-30");
  expect(LOAN_RULE_SOURCES.some((s) => s.label.includes("2027 상반기 유지: 금융위 2026-12-10"))).toBe(true);
});

describe("calcBonusNet — 잘못된 입력", () => {
  const net = (salary: number, bonus: number) => calcBonusNet(salary, bonus, 0, true, INSURANCE_RATES_2026);
  it("성과급이 NaN·0·음수면 모두 0", () => {
    for (const b of [Number.NaN, 0, -1]) expect(net(80_000_000, b)).toMatchObject({ gross: 0, net: 0, totalDeductions: 0, effectiveRate: 0 });
  });
  it("연봉이 NaN·음수면 0원으로 본다", () => {
    const zero = net(0, 10_000_000);
    expect(Number.isFinite(zero.net)).toBe(true);
    expect(net(Number.NaN, 10_000_000)).toEqual(zero);
    expect(net(-5_000_000, 10_000_000)).toEqual(zero);
  });
});
