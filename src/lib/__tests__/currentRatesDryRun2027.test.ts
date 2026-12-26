// 1/1 요율 전환 리허설 — 포인터(src/config/currentRates.ts)를 2027 로 바꾼 상태를 모킹해, 한 줄 전환만으로
// 계산·문구가 함께 2027 로 넘어가고 연도 고정 표면은 2026 에 머무는지 확인한다 (2026-09-25 N3).
// 실제 전환(CURRENT_RATES_YEAR = 2027) 뒤에도 그대로 통과한다. 금액 기대값은 엔진에서 계산하므로
// 2027 장기요양·고용보험 요율이 확정돼 taxConstants2027 이 바뀌어도 이 파일은 고칠 필요가 없다.
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/config/currentRates", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/config/currentRates")>();
  const rates = actual.INSURANCE_RATES_BY_YEAR[2027];
  // CURRENT_* 를 새로 export 하면 여기에도 2027 값을 넣는다 — 아래 '모킹이 적용됐다' 가 빠진 항목을 잡는다
  return {
    ...actual,
    CURRENT_RATES_YEAR: 2027,
    CURRENT_INSURANCE_RATES: rates,
    CURRENT_RATE_LABELS: actual.rateLabels(rates),
    CURRENT_RATES_AS_OF: actual.RATES_AS_OF_BY_YEAR[2027],
  };
});

const { stub } = vi.hoisted(() => ({ stub: () => null }));
vi.mock("@/components/AdPlacement", () => ({
  HomeTopAd: stub,
  CalcResultAd: stub,
  GuideMidAd: stub,
  SidebarAd: stub,
  InArticleAd: stub,
  MultiplexAd: stub,
  Display2Ad: stub,
  ResultAd: stub,
}));
vi.mock("@/components/CoupangBanner", () => ({ default: stub }));
vi.mock("@/components/AppLink", () => ({
  default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children),
}));
vi.mock("next/dynamic", () => ({ default: () => stub }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push() {}, replace() {}, prefetch() {} }),
  useSearchParams: () => new URLSearchParams(),
  notFound: () => {
    throw new Error("notFound");
  },
}));

import * as currentRates from "@/config/currentRates";
import { CURRENT_RATES_YEAR, INSURANCE_RATES_BY_YEAR, RATES_AS_OF_BY_YEAR, rateLabels } from "@/config/currentRates";
import { INSURANCE_RATES_2027 } from "@/lib/taxConstants2027";
import { calculateSalary2026 } from "@/lib/TaxLogic";
import { calcBonusNet, DEFAULT_BONUS_CREDIT_RATE } from "@/lib/bonusTaxCalc";
import { calculateNetSalary, calculateNetSalary2026 } from "@/lib/calculator";
import { generateAnnualSalaryTableData2026 } from "@/lib/generateData2026";
import { krSocialInsurance } from "@/lib/global/taxEngine";
import { HOME_EXAMPLE_NET_MANWON, HOME_FAQ_ITEMS } from "@/lib/homeContent";
import { calcAnnualNet } from "@/app/salary-raise-2026/raiseMath";
import MonthlyPage, { generateMetadata as monthlyMetadata } from "@/app/monthly/[amount]/page";
import SalaryPage, { generateMetadata as salaryMetadata } from "@/app/salary/[amount]/page";
import { GET as salaryWidget } from "@/app/widget/salary/route";
import { calcSamsungBonusNet } from "@/app/calc/samsung-bonus/model";
import { computeComp, defaultTaiBaseMonthly, SAMSUNG_OPI1_DEFAULT_PCT } from "@/lib/bonusHome/compEngines";
import { companyScenarioOps } from "@/lib/bonusHome/scenarios";
import { INSURANCE_RATES_2026 } from "@/lib/taxConstants2026";
import { RATE_YEAR_SURFACES } from "./currentRatesSurfaces";

const adv = { isSmeYouth: false, disabledDependents: 0, seniorDependents: 0 };
const titleOf = (t: unknown) => (typeof t === "string" ? t : (t as { absolute: string }).absolute);
const manwon = (won: number) => Math.round(won / 10_000);

describe("1/1 전환 리허설 — 포인터 2027", () => {
  it("모킹이 적용됐다 — 포인터에서 파생되는 CURRENT_* export 전부", () => {
    expect(CURRENT_RATES_YEAR).toBe(2027);
    const expected: Record<string, unknown> = {
      CURRENT_RATES_YEAR: 2027,
      CURRENT_INSURANCE_RATES: INSURANCE_RATES_BY_YEAR[2027],
      CURRENT_RATE_LABELS: rateLabels(INSURANCE_RATES_BY_YEAR[2027]),
      CURRENT_RATES_AS_OF: RATES_AS_OF_BY_YEAR[2027],
    };
    // 새 CURRENT_* export 가 모킹에서 빠지면 리허설이 조용히 2026 값을 쓴다 — 여기서 막는다
    expect(Object.keys(currentRates).filter((k) => k.startsWith("CURRENT_")).sort()).toEqual(Object.keys(expected).sort());
    for (const [k, v] of Object.entries(expected)) expect((currentRates as Record<string, unknown>)[k], k).toEqual(v);
  });

  it("엔진 기본값이 2027 요율(국민연금 5.0%)로 바뀐다", () => {
    const r = calculateSalary2026(50_000_000);
    // 월 과세 보수 3,966,666.67원 × 5.0% → 10원 절사
    expect(r.nationalPension).toBe(198_330);
    expect(r).toEqual(calculateSalary2026(50_000_000, 200_000, 1, 0, INSURANCE_RATES_2027));
    expect(calcBonusNet(60_000_000, 10_000_000)).toEqual(
      calcBonusNet(60_000_000, 10_000_000, DEFAULT_BONUS_CREDIT_RATE, true, INSURANCE_RATES_2027)
    );
    expect(calcBonusNet(60_000_000, 10_000_000).pensionDelta).toBe(500_000);
    expect(calculateNetSalary(200_000_000, 0, 1, 0, adv).pension).toBe(Math.round(6_590_000 * 0.05));
    const g = 30_000_000;
    const r27 = INSURANCE_RATES_2027;
    expect(krSocialInsurance(g)).toBeCloseTo(
      (g / 12) * 12 * r27.NATIONAL_PENSION + g * r27.HEALTH_INSURANCE * (1 + r27.LONG_TERM_CARE_RATIO) + g * r27.EMPLOYMENT_INSURANCE,
      6
    );
  });

  it("연봉 인상률 쪽의 세후 금액도 2027 요율로 바뀐다 (/salary-raise-2026, 2026-12-26 포인터로 옮김)", () => {
    expect(calcAnnualNet(50_000_000)).toBe(calculateSalary2026(50_000_000, 200_000, 1, 0, INSURANCE_RATES_2027).netPay * 12);
    expect(calcAnnualNet(50_000_000)).toBeLessThan(calculateSalary2026(50_000_000, 200_000, 1, 0, INSURANCE_RATES_2026).netPay * 12);
  });

  it("연도 고정 표면은 2026 에 머문다 (/table/2026 · calculateNetSalary2026)", () => {
    const row = generateAnnualSalaryTableData2026().find((x) => x.preTax === 50_000_000)!;
    expect(row.monthlyNet).toBe(3_571_546);
    // 2026-11-18 N2-lib-08 A: 10원 미만 절사 (313,025 → 313,020)
    expect(calculateNetSalary2026(200_000_000, 0, 1, 0, adv).pension).toBe(Math.floor(6_590_000 * 0.0475 / 10) * 10);
  });

  it("삼성 성과급 계산기(samsung-bonus/model.ts)도 기본 요율이 2027 로 바뀐다 — 런북 P-3 (2026-11-01 B17)", () => {
    // 연봉 5,000만은 국민연금 연 상한 미달 → 성과급 500만 전액 × 5.0%
    const t = calcSamsungBonusNet(50_000_000, 5_000_000, 0, true);
    expect(t).toEqual(calcSamsungBonusNet(50_000_000, 5_000_000, 0, true, INSURANCE_RATES_2027));
    expect(t.breakdown.nationalPension).toBeCloseTo(250_000, 6);
    // 공통 엔진(calcBonusNet 기본 = 포인터)과 원 단위 일치 — model.test.ts 와 같은 단언이 전환 뒤에도 성립
    const s = calcSamsungBonusNet(80_000_000, 40_000_000, 0, true);
    const b = calcBonusNet(80_000_000, 40_000_000);
    expect(Math.abs(s.net - b.net)).toBeLessThanOrEqual(1);
    expect(Math.abs(s.breakdown.incomeTax - b.incomeTaxDelta)).toBeLessThanOrEqual(1);
  });

  it("성과급 내 집 마련 계산기(/calc/bonus-home-plan, 2026 요율·세율 기준)의 삼성 세후는 2026 요율에 머문다", () => {
    const r = computeComp({
      company: "samsung",
      division: "memory",
      salary0: 80_000_000,
      wageGrowthPct: 6.2,
      ops: companyScenarioOps("samsung", "base"),
      opi1Pct: SAMSUNG_OPI1_DEFAULT_PCT,
      taiBaseMonthly0: defaultTaiBaseMonthly(80_000_000),
      piPct: 150,
      customBonusPct: 0,
      stockGrowthPct: 0,
    });
    const y = r.years[0];
    expect(y.net).toBe(calcSamsungBonusNet(y.salary, y.gross, 0, true, INSURANCE_RATES_2026).net);
    // 포인터(2027) 기본 호출과는 달라야 한다 — 같으면 2026 고정이 풀린 것
    expect(y.net).not.toBe(calcSamsungBonusNet(y.salary, y.gross, 0, true).net);
  });

  it("/monthly/3000000 — 제목·설명·FAQ 가 2027 연도·요율·금액으로 함께 바뀐다", async () => {
    const params = { amount: "3000000" };
    const net = manwon(calculateSalary2026(36_000_000, 200_000, 1, 0, INSURANCE_RATES_2027).netPay);
    const html = renderToStaticMarkup(await MonthlyPage({ params: Promise.resolve(params) }));
    expect(html).toContain(
      `세전 월급 300만원 기준 2027년 실수령액은 약 ${net}만원입니다. 국민연금 5.0%, 건강보험 3.595%(+장기요양), 고용보험`
    );
    expect(html).not.toContain("국민연금 4.75%");
    const meta = await monthlyMetadata({ params: Promise.resolve(params) });
    expect(titleOf(meta.title)).toBe(`월급 300만원 실수령액 — 세후 월 ${net}만원 (2027 기준) | 머니샐러리`);
  });

  it("/salary/50000000 — 제목·HowTo·FAQ 가 2027 로 함께 바뀐다", async () => {
    const params = { amount: "50000000" };
    const net = manwon(calculateSalary2026(50_000_000, 200_000, 1, 0, INSURANCE_RATES_2027).netPay);
    const html = renderToStaticMarkup(await SalaryPage({ params: Promise.resolve(params) }));
    expect(html).toContain("비과세를 뺀 월 보수에 국민연금 5.0%(기준소득월액 상·하한 적용), 건강보험 3.595%");
    expect(html).toContain(`연봉 5,000만원의 2027년 예상 월 실수령액은 약 ${net}만원입니다.`);
    expect(html).toContain("2027 REPORT");
    expect(html).not.toContain("국민연금 4.75%");
    const meta = await salaryMetadata({ params: Promise.resolve(params) });
    expect(titleOf(meta.title)).toBe(`연봉 5,000만원 실수령액 월 ${net}만원 (2027 세후 월급) | 머니샐러리`);
  }, 30_000); // 보통 1.3~2.8초 — PC 가 바쁠 때 기본 5초를 넘긴 적이 있다(2026-12-25). 검사 내용은 그대로

  it("홈 FAQ — 2027 요율 문장과 2027 예시 금액", () => {
    const faq = JSON.stringify(HOME_FAQ_ITEMS);
    expect(faq).toContain("2027년 기준 근로자 부담 4대보험 요율: 국민연금 5.0%, 건강보험 3.595%");
    expect(faq).toContain(`연봉 5,000만원은 월 약 ${HOME_EXAMPLE_NET_MANWON[2027][50000000]}만원입니다`);
    expect(HOME_EXAMPLE_NET_MANWON[2027][50000000]).toBe(
      manwon(calculateSalary2026(50_000_000, 200_000, 1, 0, INSURANCE_RATES_2027).netPay)
    );
    expect(faq).not.toContain("4.75%");
  });

  it("임베드 위젯 — 2027 표기와 2027 요율 그리드", async () => {
    const html = await (await salaryWidget()).text();
    expect(html).toContain("<title>2027 연봉 실수령액 계산기 — 머니샐러리</title>");
    expect(html).toContain("2027년 세법 · 부양가족 1인");
    const grid = JSON.parse(/var GRID = (\[[^\]]*\]);/.exec(html)![1]) as number[];
    // 그리드 첫 칸 = 연봉 1,200만원(비과세 연 240만) 현행 요율 월 실수령
    expect(grid[0]).toBe(calculateNetSalary(12_000_000, 2_400_000, 1, 0, adv).monthlyNet);
  });

  // 회사 상세(FAQ·실수령 표)·상장사 FAQ·/widget/bonus·임베드 스니펫·성과급 계산기 출처 문장 등 —
  // 포인터 금액 옆의 연도 표기가 2027 로 함께 바뀌고 종전 '2026' 문장은 남지 않는다 (2026-09-25 N3 리뷰 반영)
  it.each(RATE_YEAR_SURFACES.map((s) => [s.id, s] as const))("%s — 2027 표기로 바뀐다", async (_id, s) => {
    const html = await s.load();
    for (const text of s.expected(2027)) expect(html).toContain(text);
    for (const text of s.expected(2026)) expect(html).not.toContain(text);
  });
});
