// R5 TABLES — N2-app-data-pages-05: 1/1 현행 요율 포인터 전환(2027) 모킹 — /monthly 접힌 FAQ 최저임금 안내가 2027 값을 따른다.
// 2027 최저임금 시급 10,700원·월 2,236,300원(고용노동부 2026-08-05 결정 고시) → 월급 220만원도 미만에 들어간다.
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/config/currentRates", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/config/currentRates")>();
  const rates = actual.INSURANCE_RATES_BY_YEAR[2027];
  return {
    ...actual,
    CURRENT_RATES_YEAR: 2027,
    CURRENT_INSURANCE_RATES: rates,
    CURRENT_RATE_LABELS: actual.rateLabels(rates),
    CURRENT_RATES_AS_OF: actual.RATES_AS_OF_BY_YEAR[2027],
  };
});
vi.mock("next/navigation", () => ({ notFound: () => { throw new Error("not found"); } }));
vi.mock("@/components/AppLink", () => ({ default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children) }));
vi.mock("@/components/SalaryResultCard", () => ({ default: () => null }));
vi.mock("@/components/AdPlacement", () => ({ CalcResultAd: () => null, Display2Ad: () => null, GuideMidAd: () => null, HomeTopAd: () => null }));
vi.mock("@/components/CoupangBanner", () => ({ default: () => null }));
vi.mock("@/components/FavoritesButton", () => ({ default: () => null }));
vi.mock("@/app/table/2026/SeasonalLinks", () => ({ default: () => null }));
vi.mock("@/components/RelatedCalculators", () => ({ default: () => null }));
vi.mock("@/components/RelatedCompanies", () => ({ default: () => null }));
vi.mock("@/components/ListedSalaryBandTable", () => ({ default: () => null }));
vi.mock("@/components/ShareSection", () => ({ default: () => null }));
vi.mock("@/components/NextActions", () => ({ default: () => null }));
vi.mock("@/components/Breadcrumbs", () => ({ default: () => null }));

import MonthlyPage from "@/app/monthly/[amount]/page";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";

type Ld = { "@type"?: string; mainEntity?: { name: string; acceptedAnswer: { text: string } }[] };
const render = async (monthly: number) => renderToStaticMarkup(await MonthlyPage({ params: Promise.resolve({ amount: String(monthly) }) }));
const faq3Answer = (html: string) => {
  const blocks = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .flatMap((m) => { const p = JSON.parse(m[1]) as Ld | Ld[]; return Array.isArray(p) ? p : [p]; });
  return blocks.find((d) => d["@type"] === "FAQPage")!.mainEntity![2].acceptedAnswer.text;
};

describe("/monthly 접힌 FAQ 최저임금 안내 — 포인터 2027 모킹", () => {
  it("모킹이 적용됐다", () => {
    expect(CURRENT_RATES_YEAR).toBe(2027);
  });

  it.each([1_600_000, 2_100_000, 2_200_000])("월급 %i원: 2027 최저임금(월 2,236,300원)보다 적다", async (monthly) => {
    const a = faq3Answer(await render(monthly));
    expect(a).toContain("이 금액은 2027년 최저임금(시급 10,700원, 월 209시간 환산 2,236,300원)보다 적습니다.");
    expect(a).not.toContain("2026년 최저임금");
  });

  it("월급 230만원은 2027 최저임금 이상이라 문장이 없다", async () => {
    expect(faq3Answer(await render(2_300_000))).not.toContain("최저임금(시급");
  });
});
