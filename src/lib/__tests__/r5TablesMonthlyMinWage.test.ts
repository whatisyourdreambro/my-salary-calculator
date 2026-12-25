// R5 TABLES — N2-app-data-pages-05 (app-data-pages-b02-F04): /monthly 160만~210만원 쪽의 접힌 FAQ '시급으로 얼마인가요?'
// 답변이 그 금액이 현행 연도 최저임금(월 209시간 환산)보다 적다고 조건부로 알린다. 보이는 시급 상자·링크는 그대로.
// 최저임금은 현행 요율 포인터(CURRENT_RATES_YEAR)를 따른다 — 여기는 2026, r5TablesMonthlyMinWage2027.test.ts 는 2027 로 모킹한다.
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/config/currentRates", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/config/currentRates")>();
  const rates = actual.INSURANCE_RATES_BY_YEAR[2026];
  return {
    ...actual,
    CURRENT_RATES_YEAR: 2026,
    CURRENT_INSURANCE_RATES: rates,
    CURRENT_RATE_LABELS: actual.rateLabels(rates),
    CURRENT_RATES_AS_OF: actual.RATES_AS_OF_BY_YEAR[2026],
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
const unescape = (s: string) => s.replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replaceAll("<!-- -->", "");
const faq3 = (html: string) => {
  const blocks = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .flatMap((m) => { const p = JSON.parse(m[1]) as Ld | Ld[]; return Array.isArray(p) ? p : [p]; });
  return blocks.find((d) => d["@type"] === "FAQPage")!.mainEntity![2];
};
const SENTENCE_2026 =
  " 이 금액은 2026년 최저임금(시급 10,320원, 월 209시간 환산 2,156,880원)보다 적습니다. 주 40시간 전일제라면 매월 받는 수당까지 합친 금액이 이보다 적을 때 최저임금 미달이니 근로시간과 임금 구성을 확인하세요.";

describe("/monthly 접힌 FAQ 최저임금 안내 — 포인터 2026 모킹", () => {
  it("모킹이 적용됐다", () => {
    expect(CURRENT_RATES_YEAR).toBe(2026);
  });

  it.each([1_600_000, 1_800_000, 2_000_000, 2_100_000])("월급 %i원: 2026 최저임금보다 적다고 알리고, 화면 답변 = FAQPage JSON-LD", async (monthly) => {
    const html = await render(monthly);
    const q = faq3(html);
    expect(q.name).toContain("시급으로 얼마인가요?");
    expect(q.acceptedAnswer.text.endsWith(`만원 수준입니다.${SENTENCE_2026}`)).toBe(true);
    // 접힌 <details> 안 화면 답변도 같은 문장
    expect(unescape(html)).toContain(q.acceptedAnswer.text);
  });

  it.each([2_200_000, 3_000_000, 10_000_000])("월급 %i원: 최저임금 이상이면 문장이 없다", async (monthly) => {
    const q = faq3(await render(monthly));
    expect(q.acceptedAnswer.text).not.toContain("최저임금(시급");
    expect(q.acceptedAnswer.text.endsWith("만원 수준입니다.")).toBe(true);
  });

  it("보이는 시급 상자·FAQ 밖 본문은 바뀌지 않는다 (화면에는 접힌 FAQ 답변 한 곳, 나머지는 FAQPage JSON-LD)", async () => {
    const html = await render(2_000_000);
    const visible = unescape(html.replace(/<script\b[\s\S]*?<\/script>/g, ""));
    expect(visible.split("최저임금 미달이니").length - 1).toBe(1);
    const details = [...visible.matchAll(/<details\b[\s\S]*?<\/details>/g)].map((m) => m[0]);
    expect(details.filter((d) => d.includes("최저임금 미달이니")).length).toBe(1);
  });
});
