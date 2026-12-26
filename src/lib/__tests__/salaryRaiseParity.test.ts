// src/lib/__tests__/salaryRaiseParity.test.ts
//
// /salary-raise-2026 의 세후 금액이 홈 연봉 계산기와 같은 정본 엔진·현행 요율에서 나오는지, 글에 적힌 금액이 그 값과 같은지 고정한다
// (2026-09-25 감사 CALC-06). 종전에는 구간표·근로소득공제를 페이지에 따로 두고 "세액공제 20% 가정"으로 계산해
// 연 실수령이 3,000만 −69만 ~ 1.5억 +516만 어긋났고, 본문 수치도 그 모델에서 나왔다.
// 2026-12-26: 쪽이 '연봉 인상률 2027'로 바뀌며 요율을 2026 고정에서 현행 포인터로 옮기고, 글의 금액도 같은 함수로 셈한다(raiseMath.ts).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/salary-raise-2026" }));
vi.mock("@/components/AppLink", () => ({ default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children) }));
vi.mock("@/components/AdPlacement", () => Object.fromEntries(["HomeTopAd", "InArticleAd", "CalcResultAd", "GuideMidAd", "MultiplexAd"].map((name) => [name, () => null])));
vi.mock("@/components/CoupangBanner", () => ({ default: () => null }));
vi.mock("@/components/ShareButtons", () => ({ default: () => null }));
vi.mock("@/components/RelatedCalculators", () => ({ default: () => null }));

import SalaryRaisePage from "@/app/salary-raise-2026/page";
import SalaryRaiseClient from "@/app/salary-raise-2026/Client";
import { calcAnnualNet, fiveYearGain, netGain } from "@/app/salary-raise-2026/raiseMath";
import { CURRENT_INSURANCE_RATES, CURRENT_RATES_YEAR } from "@/config/currentRates";
import { calculateSalary2026 } from "@/lib/TaxLogic";

const read = (rel: string) => readFileSync(join(process.cwd(), rel), "utf8");
const engineAnnualNet = (salary: number) => calculateSalary2026(salary, 200_000, 1, 0, CURRENT_INSURANCE_RATES).netPay * 12;
const man = (won: number) => Math.round(won / 10_000).toLocaleString("ko-KR");
const text = (node: ReactNode) => renderToStaticMarkup(node).replaceAll("<!-- -->", "").replace(/<[^>]+>/g, "").replaceAll("&quot;", '"');

describe("연봉 인상 계산 — 정본 엔진 일치", () => {
  it("연 실수령이 홈 기본값(비과세 식대 월 20만원·본인 1인)·현행 요율의 calculateSalary2026 × 12 와 같다", () => {
    for (const salary of [24_000_000, 30_000_000, 50_000_000, 55_000_000, 80_000_000, 100_000_000, 150_000_000, 300_000_000]) {
      expect(calcAnnualNet(salary)).toBe(engineAnnualNet(salary));
    }
    expect(calcAnnualNet(0)).toBe(0);
    expect(calcAnnualNet(-1)).toBe(0);
  });

  it("늘어나는 금액·손에 남는 비율·다섯 해 합계도 같은 엔진에서 나오고, 0 을 넣어도 숫자다", () => {
    const gain = netGain(50_000_000, 10);
    expect(gain.yearly).toBe(engineAnnualNet(55_000_000) - engineAnnualNet(50_000_000));
    expect(gain.monthly).toBe(gain.yearly / 12);
    expect(gain.keptPercent).toBeCloseTo((gain.yearly / 5_000_000) * 100, 10);
    let sum = 0;
    let salary = 50_000_000;
    for (let i = 0; i < 5; i++) sum += engineAnnualNet((salary *= 1.05)) - engineAnnualNet(50_000_000);
    expect(fiveYearGain(50_000_000, 5)).toBeCloseTo(sum, 6);
    expect(netGain(0, 5)).toEqual({ yearly: 0, monthly: 0, keptPercent: 0 });
    expect(fiveYearGain(0, 5)).toBe(0);
  });

  it("페이지 로컬 세율표·요율 리터럴이 남아 있지 않다", () => {
    expect(read("src/app/salary-raise-2026/raiseMath.ts")).toContain('from "@/lib/TaxLogic"');
    for (const file of ["Client.tsx", "raiseMath.ts", "page.tsx", "RaiseTables.tsx"]) {
      expect(read(`src/app/salary-raise-2026/${file}`), file).not.toMatch(/TAX_BRACKETS|0\.0475|0\.03595|0\.1314|79_080_000|\* 0\.8\b/);
    }
  });

  it("계산기 첫 화면(연봉 5,000만원, 10%)의 결과가 엔진 값이다", () => {
    const shown = text(createElement(SalaryRaiseClient));
    const gain = netGain(50_000_000, 10);
    expect(shown).toContain(`${man(engineAnnualNet(55_000_000))}만원`);
    expect(shown).toContain(`+${man(gain.monthly)}만`);
    expect(shown).toContain(`+${man(gain.yearly)}만`);
    expect(shown).toContain(`${gain.keptPercent.toFixed(1)}%`);
    expect(shown).toContain(`+${man(fiveYearGain(50_000_000, 10))}만원`);
  });
});

describe("글에 적힌 금액 — 엔진 값과 같다", () => {
  const page = text(createElement(SalaryRaisePage));
  const five = netGain(50_000_000, 5);
  const ten = netGain(50_000_000, 10);
  const high = netGain(120_000_000, 10);

  it("FAQ: 연봉 5,000만원이 5%·10% 오를 때 늘어나는 세후 월급과 요율의 해", () => {
    expect(page).toContain(`5% 오르면 세후 월급이 약 ${man(five.monthly)}만원, 10% 오르면 약 ${man(ten.monthly)}만원 늘어납니다(${CURRENT_RATES_YEAR}년 요율`);
  });

  it("본문: 손에 남는 비율 두 보기 — 소득이 많을수록 비율이 작다", () => {
    expect(page).toContain(`500만원 가운데 약 ${man(ten.yearly)}만원(${Math.round(ten.keptPercent)}%)이 손에 남습니다`);
    expect(page).toContain(`1,200만원 가운데 약 ${man(high.yearly)}만원(${Math.round(high.keptPercent)}%)입니다`);
    expect(high.keptPercent).toBeLessThan(ten.keptPercent);
  });

  it("본문: 해마다 3%와 5% 오를 때 다섯 해 동안의 차이(100만원 단위)", () => {
    const gap = Math.round((fiveYearGain(50_000_000, 5) - fiveYearGain(50_000_000, 3)) / 1_000_000) * 100;
    expect(gap).toBeGreaterThan(500);
    expect(page).toContain(`약 ${gap.toLocaleString("ko-KR")}만원 차이 납니다`);
  });
});
