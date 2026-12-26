// src/lib/__tests__/y27YearEndLibs.test.ts
//
// 2026-12-25 연말정산·퇴직금 공용 모듈 점검에서 고친 내용의 회귀 가드.
//   · 퇴직금 결과의 재직기간 'N년 M개월'은 달력으로 센다(종전 365일·30일 나눗셈은 '4년 12개월'을 냈다)
//   · 날짜 박힌 FAQ·한도 표는 2026-12-22 공포된 개정법과 국세청 일정을 쓰고, 정부안 단계 문구·상대 연도가 없다
//   · 4월 9일은 국세청이 '회사에' 환급금을 주는 법정 기한이다(국세청 nttSn=1349564)
//   · 보유세 쪽 첫 문단(광고 위)의 비시즌 문장은 종부세 시즌 문장보다 길지 않다
import { afterEach, describe, expect, it } from "vitest";

import { calcCardDeduction2026, cardBaseLimit } from "@/lib/cardDeduction2026";
import { calcHousingSubscriptionSaving } from "@/lib/housingSubscriptionSaving";
import { PERIOD_COMPREHENSIVE, PERIOD_OFFSEASON } from "@/lib/propertyTaxPeriod";
import { calculateSeverancePay, calculateSeveranceTax, serviceYearsFromDates } from "@/lib/severanceCalculator";
import {
  CARD_DATED_FAQS,
  DONATION_DATED_FAQS,
  MEDICAL_DATED_FAQS,
  RENT_DATED_FAQS,
  YEAR_END_HUB_DATED_FAQS,
} from "@/lib/yearEndDatedFaqs";
import { YEAR_END_LIMIT_FAQS, YEAR_END_LIMITS_SOURCE_NOTE } from "@/lib/yearEndLimits2026";

const WAGE = [3_000_000, 3_000_000, 3_000_000];
const period = (start: string, last: string) => calculateSeverancePay(start, last, WAGE).yearsOfService;

describe("퇴직금 재직기간 표시 — 달력 기준", () => {
  it.each([
    ["2021-10-01", "2026-09-30", 5, 0],
    ["2021-10-01", "2026-09-29", 4, 11], // 종전 1,825일 ÷ 365 = 5년 0개월
    ["2022-01-01", "2026-12-28", 4, 11], // 종전 4년 12개월
    ["2016-06-01", "2026-05-31", 10, 0],
    ["2024-01-31", "2024-02-29", 1 / 12, 0], // 31일 입사 → 2월 말일까지 근무하면 한 달
    ["2024-02-29", "2025-02-28", 1, 0],
    ["2026-01-15", "2026-02-13", 0, 0],
  ])("%s ~ %s", (start, last, years, months) => {
    const r = period(start, last);
    expect(r.years * 12 + r.months).toBe(Math.round(years * 12) + months);
    expect(r.months).toBeLessThan(12);
  });

  it("어느 퇴사일이든 개월은 0~11 이고 하루 늘 때 줄지 않는다", () => {
    let prev = -1;
    for (let i = 0; i < 1600; i++) {
      const last = new Date(Date.UTC(2023, 2, 1 + i)).toISOString().slice(0, 10);
      const { years, months } = period("2023-01-31", last);
      expect(months).toBeGreaterThanOrEqual(0);
      expect(months).toBeLessThan(12);
      expect(years * 12 + months).toBeGreaterThanOrEqual(prev);
      prev = years * 12 + months;
    }
  });

  it("날짜가 비었거나 거꾸로면 0년 0개월", () => {
    expect(period("", "2026-05-31")).toEqual({ years: 0, months: 0 });
    expect(period("2026-05-31", "2025-05-31")).toEqual({ years: 0, months: 0 });
  });
});

describe("근속연수·세후 금액", () => {
  const originalTz = process.env.TZ;
  afterEach(() => {
    if (originalTz === undefined) delete process.env.TZ;
    else process.env.TZ = originalTz;
  });

  it.each(["America/Los_Angeles", "Asia/Seoul", "UTC"])("%s 에서도 근속연수가 같다", (tz) => {
    process.env.TZ = tz;
    expect(serviceYearsFromDates("2023-03-01", "2025-02-28")).toBe(2);
    expect(serviceYearsFromDates("2023-03-01", "2025-03-01")).toBe(3);
    expect(serviceYearsFromDates("2020-02-29", "2024-02-28")).toBe(4);
    expect(serviceYearsFromDates("2024-02-29", "2025-02-28")).toBe(1);
  });

  it("세금이 없는 구간도 세후 금액은 원 단위다", () => {
    expect(calculateSeveranceTax(900_000.4, 365).netSeverancePay).toBe(900_000);
    const r = calculateSeverancePay("2025-01-01", "2025-12-31", [500_000, 500_000, 500_000]);
    expect(r.incomeTax).toBe(0);
    expect(r.netSeverancePay).toBe(r.estimatedSeverancePay);
  });
});

describe("2026년 귀속 공제 모듈", () => {
  it("카드 기본 한도는 빈칸·소수 자녀 수에도 숫자를 낸다", () => {
    expect(cardBaseLimit(true, Number.NaN)).toBe(3_000_000);
    expect(cardBaseLimit(true, 1.5)).toBe(3_500_000);
    expect(cardBaseLimit(false, 7)).toBe(3_000_000);
    expect(cardBaseLimit(false, -1)).toBe(2_500_000);
    const r = calcCardDeduction2026({
      grossSalary: 40_000_000,
      children: Number.NaN,
      creditCard: 30_000_000,
      checkCash: 0,
      traditionalMarket: 0,
      publicTransport: 0,
    });
    expect(r.finalDeduction).toBe(3_000_000);
  });

  it("청약저축은 연 300만원에서 한도가 찬다", () => {
    expect(calcHousingSubscriptionSaving(249_999, 40_000_000).maxedOut).toBe(false);
    const full = calcHousingSubscriptionSaving(250_000, 40_000_000);
    expect(full.maxedOut).toBe(true);
    expect(full.deduction).toBe(1_200_000);
    expect(calcHousingSubscriptionSaving(250_000, 70_000_001).deduction).toBe(0);
  });
});

describe("연말정산 FAQ·출처 문구 — 공포된 개정법과 국세청 일정", () => {
  const dated = [...CARD_DATED_FAQS, ...RENT_DATED_FAQS, ...DONATION_DATED_FAQS, ...MEDICAL_DATED_FAQS, ...YEAR_END_HUB_DATED_FAQS];
  const all = [...dated, ...YEAR_END_LIMIT_FAQS].map((f) => `${f.question} ${f.answer}`).join("\n") + YEAR_END_LIMITS_SOURCE_NOTE;

  it("정부안 단계 문구와 해가 바뀌면 틀리는 표현이 없다", () => {
    expect(all).not.toMatch(/정부안|세제개편안|국회|1,200만원|올해|내년|작년|이번 달|곧 /);
  });

  it("2027년분 변경은 적용 시작일과 함께 적는다", () => {
    expect(CARD_DATED_FAQS[0].answer).toContain("2027년 1월 1일 이후 사용분(2028년 초 연말정산)부터 대중교통 40% 공제를 없애");
    expect(CARD_DATED_FAQS[0].answer).toContain("200만원(총급여 7,000만원 초과 100만원)");
    expect(RENT_DATED_FAQS[0].answer).toContain("총급여 8,000만원 이하 청년은 2029년 지급분까지 17%");
    expect(DONATION_DATED_FAQS[1].answer).toContain("2027년 기부분부터는 10만원 초과 20만원 이하 구간 공제율이 기부한 지역에 따라 40% 또는 50%");
  });

  it("4월 9일은 국세청이 회사에 지급하는 기한이고, 근로자가 받는 날로 쓰지 않는다", () => {
    const when = YEAR_END_HUB_DATED_FAQS[0].answer;
    expect(when).toContain("국세청이 회사에 환급금을 지급하는 법정 기한은 2027년 4월 9일입니다");
    expect(when).not.toContain("회사가 환급금을 지급해야 하는");
    expect(when.match(/4월 9일/g)).toHaveLength(1);
    expect(when).toContain("회사마다 다르니");
  });

  it("허브 FAQ — 일괄제공 동의·부양가족 동의 기한과 제외 기준", () => {
    const text = YEAR_END_HUB_DATED_FAQS.map((f) => f.answer).join("\n");
    expect(text).toContain("2027년 1월 19일까지 홈택스나 모바일 홈택스에서 합니다");
    expect(text).toContain("1월 20일부터 자료를 회사에 제공");
    // 2026-12-26: 의료비·교육비·보험료 자료는 소득 기준을 넘어도 나온다(국세청 2026년 귀속 간소화 문답)
    expect(text).toContain("소득금액이 100만원(근로소득만 있으면 총급여 500만원)을 넘는 부양가족은 의료비·교육비·보험료 자료만 나오고, 카드와 기부금 자료는 빠집니다");
    expect(text).not.toContain("부양가족의 자료는 제공되지 않습니다");
    expect(new Set(YEAR_END_HUB_DATED_FAQS.map((f) => f.question)).size).toBe(YEAR_END_HUB_DATED_FAQS.length);
  });
});

describe("/property-holding-tax-2026 첫 문단(광고 위)", () => {
  it("비시즌 문장·배지는 종부세 시즌 것보다 길지 않다", () => {
    expect(PERIOD_OFFSEASON.headerCta.length).toBeLessThan(PERIOD_COMPREHENSIVE.headerCta.length);
    expect(PERIOD_OFFSEASON.headerCta).toContain("12월 1~15일");
  });
});
