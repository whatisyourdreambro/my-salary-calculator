// 실업급여·주휴수당·교사 호봉표·급여표 비교 상자·급여명세서 2026-12-25 정비 가드 (pay-05).
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/AppLink", () => ({
  default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children),
}));

import SalaryTableNextSteps from "@/components/SalaryTableNextSteps";
import PayStubGenerator from "@/components/PayStubGenerator";
import UnemploymentBenefitContent from "@/app/unemployment-benefit/UnemploymentBenefitContent";
import WeeklyHolidayAllowanceClient from "@/app/weekly-holiday-allowance-2026/WeeklyHolidayAllowanceClient";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import { MINIMUM_WAGE_2026, MINIMUM_WAGE_2027 } from "@/config/minimumWage";
import { UNEMPLOYMENT_BENEFIT_2026, unemploymentDailyLowerBound } from "@/config/unemploymentBenefit";

const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8").replace(/\r\n/g, "\n");
const afterLastAd = (src: string, marker: string) => {
  const at = src.indexOf(marker);
  expect(at, marker).toBeGreaterThan(-1);
  for (const m of src.matchAll(/<(?:\w+Ad|CoupangBanner)\b/g)) expect(m.index, m[0]).toBeLessThan(at);
};

describe("/unemployment-benefit", () => {
  const src = read("src/app/unemployment-benefit/UnemploymentBenefitContent.tsx");
  it("2027년 퇴사자 하한액 표는 모든 광고 아래, 값은 최저시급 × 80% × 시간", () => {
    afterLastAd(src, 'id="lower-bound-2027"');
    expect(Math.round(unemploymentDailyLowerBound(8, MINIMUM_WAGE_2026))).toBe(66_048);
    expect(Math.round(unemploymentDailyLowerBound(8, MINIMUM_WAGE_2027))).toBe(68_480);
    expect(Math.round(unemploymentDailyLowerBound(4, MINIMUM_WAGE_2027))).toBe(34_240);
    expect(unemploymentDailyLowerBound(8, MINIMUM_WAGE_2027)).toBeGreaterThan(UNEMPLOYMENT_BENEFIT_2026.DAILY_UPPER);
  });
  it("화면의 표에 연도별 하한액이 그려진다", () => {
    const html = renderToStaticMarkup(createElement(UnemploymentBenefitContent));
    const table = html.slice(html.indexOf('id="lower-bound-2027"'));
    const rows = [...table.matchAll(/<th scope="row"[^>]*>(\d)시간<\/th><td[^>]*>([\d,]+)원<\/td><td[^>]*>([\d,]+)원<\/td>/g)].map((m) => m.slice(1, 4));
    expect(rows).toEqual([
      ["8", "66,048", "68,480"],
      ["7", "57,792", "59,920"],
      ["6", "49,536", "51,360"],
      ["5", "41,280", "42,800"],
      ["4", "33,024", "34,240"],
    ]);
  });
  it("2027년 상한은 최저시급 × 8시간 × 1.374배의 60%(대통령령 제37052호, 2026-12-31 공포)인 70,568원이다", () => {
    expect(src).toContain("70,568원");
    expect(src).toContain("× 8시간 × {WAGE_CAP_MULTIPLE_2027}배의 60%입니다");
    expect(src).not.toMatch(/70,534|103%/);
  });
  it("고르는 단추는 눌린 상태를 알린다", () => {
    expect(src.match(/aria-pressed=/g)).toHaveLength(3);
  });
});

describe("/weekly-holiday-allowance-2026", () => {
  it("주당 시간별 표는 모든 광고 아래", () => {
    afterLastAd(read("src/app/weekly-holiday-allowance-2026/page.tsx"), 'id="weekly-holiday-table"');
  });
  it("빠른 단추로 2026·2027 최저시급을 모두 고를 수 있고 기본 결과는 85,600원", () => {
    const html = renderToStaticMarkup(createElement(WeeklyHolidayAllowanceClient));
    expect(html).toContain(">10,320원</button>");
    expect(html).toContain(">10,700원</button>");
    expect(html).toContain("85,600원"); // 10,700 × 8
  });
});

describe("/teacher-pay-2026", () => {
  const src = read("src/app/teacher-pay-2026/page.tsx");
  it("교사에게 국민연금 계산기를 권하지 않는다 (교사는 공무원연금)", () => {
    expect(src).not.toContain('href="/national-pension-estimate-2026"');
  });
  it("2027 봉급표 안내는 광고 아래", () => {
    expect(src.lastIndexOf('href="/civil-servant-pay-2027"')).toBeGreaterThan(src.lastIndexOf("<ShareButtons"));
  });
});

describe("급여표 비교 상자 (REV-A3)", () => {
  it("새해에 틀리는 말이 없다", () => {
    for (const year of [2026, 2027] as const) {
      const html = renderToStaticMarkup(createElement(SalaryTableNextSteps, { year, unit: "monthly" }));
      expect(html).not.toMatch(/다음 연도|전망|확정 전|내년|올해/);
      expect(html).toContain("2027년 보험료율을 반영한 참고용 금액");
    }
  });
});

describe("급여명세서 예시", () => {
  const html = renderToStaticMarkup(createElement(PayStubGenerator));
  it("귀속월은 계산에 쓰는 요율 연도와 같은 해", () => {
    expect(html).toContain(`${CURRENT_RATES_YEAR}년 `);
    expect(html).toContain(`지급일: ${CURRENT_RATES_YEAR}.`);
  });
  it("공식 문서·실제 법인처럼 보이는 말이 없다", () => {
    expect(html).not.toMatch(/Official Document|\(주\)/);
    expect(html).not.toContain("<h1");
  });
});
