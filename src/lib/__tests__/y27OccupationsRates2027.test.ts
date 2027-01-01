// 1/1 요율 전환 리허설 — 요율 연도를 2027 로 바꾸면 새 직업 쪽 111개와 /job 의 연도·세후 금액·문장이 함께 넘어간다 (2026-12-26).
// 오늘(2026) 값은 y27Occupations.test.ts 가 본다. 실제로 전환한 뒤에도 그대로 통과한다.
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/config/currentRates", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/config/currentRates")>();
  const rates = actual.INSURANCE_RATES_BY_YEAR[2027];
  return { ...actual, CURRENT_RATES_YEAR: 2027, CURRENT_INSURANCE_RATES: rates, CURRENT_RATE_LABELS: actual.rateLabels(rates), CURRENT_RATES_AS_OF: actual.RATES_AS_OF_BY_YEAR[2027] };
});
const { stub } = vi.hoisted(() => ({ stub: () => null }));
vi.mock("next/navigation", () => ({ permanentRedirect: () => { throw new Error("redirect"); }, usePathname: () => "/" }));
vi.mock("@/components/AppLink", () => ({ default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children) }));
vi.mock("@/components/AdPlacement", () => ({ CalcResultAd: stub, InArticleAd: stub, HomeTopAd: stub, GuideMidAd: stub, MultiplexAd: stub }));
vi.mock("@/components/CoupangBanner", () => ({ default: stub }));
vi.mock("@/components/ShareSection", () => ({ default: stub }));

import JobPage, { generateMetadata } from "@/app/job/[slug]/page";
import JobIndexPage, { metadata as jobIndexMetadata } from "@/app/job/page";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import { occupationPages } from "@/data/occupations";
import { OCCUPATION_PENSIONS, OCCUPATION_TITLE_MAX, occupationView } from "@/lib/occupationText";
import { calculateSalary2026 } from "@/lib/TaxLogic";
import { INSURANCE_RATES_2026 } from "@/lib/taxConstants2026";
import { INSURANCE_RATES_2027 } from "@/lib/taxConstants2027";

// 문(src/config/newPages.ts)이 닫혀 있어도 111쪽은 열린 상태로 늘 시험한다. 닫힌 상태는 y27OccupationPagesClosed.test.ts
vi.mock("@/config/newPages", async (original) => ({ ...(await original<typeof import("@/config/newPages")>()), OCCUPATION_PAGES_LIVE: true }));

const net = (manwon: number, rates: typeof INSURANCE_RATES_2027) => Math.round(calculateSalary2026(manwon * 10_000, 200_000, 1, 0, rates).netPay / 10_000);
const textOf = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("요율 연도 2027", () => {
  it("111쪽의 제목·표·설명이 2027년 요율로 바뀌고 제목은 40자 안에 머문다", async () => {
    expect(CURRENT_RATES_YEAR).toBe(2027);
    let changed = 0;
    for (const page of occupationPages) {
      const params = Promise.resolve({ slug: page.slug });
      const title = ((await generateMetadata({ params })).title as { absolute: string }).absolute.replace(/ \| 머니샐러리$/, "");
      expect(title, title).toContain(`${page.searchName} 연봉 2027 — ${page.slug === "army-officer" ? "가운데" : "중위"} `);
      expect(title.length, title).toBeLessThanOrEqual(OCCUPATION_TITLE_MAX);
      const text = textOf(renderToStaticMarkup(await JobPage({ params })));
      expect(text, page.slug).not.toMatch(/NaN|undefined|Infinity/);
      expect(text, page.slug).toMatch(OCCUPATION_PENSIONS[page.slug] ? /기여금 [79]%, 2027년 건강보험료와 소득세/ : /직장인으로 보고 2027년 요율로 셈했습니다/);
      expect(text, page.slug).not.toMatch(/2026년 (?:요율|건강보험료)/);
      // 군 간부 급식비도 2027년 금액(16만원)으로 넘어가 공무원과 같아진다
      expect(text.includes("비과세 급식비 월 16만원"), page.slug).toBe(page.slug in OCCUPATION_PENSIONS);
      // 조사한 해는 요율 연도를 따라가지 않는다
      expect(text, page.slug).toContain("한국고용정보원이 2025년에 직업마다 평균 30명에게 물은");
      if (OCCUPATION_PENSIONS[page.slug]) continue;
      for (const row of occupationView(page).rows) {
        expect(row.net, `${page.slug} ${row.annual}`).toBe(net(row.annual, INSURANCE_RATES_2027));
        if (row.net !== net(row.annual, INSURANCE_RATES_2026)) changed += 1;
      }
    }
    expect(changed).toBeGreaterThan(200); // 국민연금 4.75% → 5.0% 라 거의 모든 칸이 1만원쯤 준다
  }, 60_000);

  it("/job 의 제목과 큰 제목도 2027 이다", () => {
    expect((jobIndexMetadata.title as { absolute: string }).absolute).toBe("직업별 연봉 순위 2027 — 461개 직업 하위·중위·상위 | 머니샐러리");
    const html = renderToStaticMarkup(createElement(JobIndexPage));
    expect(html).toContain("직업별 연봉 순위 2027</h1>");
    expect(html).toContain("한국고용정보원 2025년 재직자 조사");
  });
});
