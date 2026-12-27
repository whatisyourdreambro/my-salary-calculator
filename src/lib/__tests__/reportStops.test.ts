// 데이터 리포트의 따라오는 목차 (2026-12-27) — 목차에 적은 제목과 자리가 쪽의 h2 와 같은지 본다. 제목을 고치면 STOPS 도 함께 고친다.
import { createElement, type AnchorHTMLAttributes } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { GuideHeading } from "@/lib/guideHeadings";

vi.mock("@/components/AppLink", () => ({ default: ({ prefetch, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { prefetch?: boolean }) => (void prefetch, createElement("a", props)) }));
vi.mock("@/components/AdPlacement", () => ({ HomeTopAd: () => null, InArticleAd: () => null, GuideMidAd: () => null, MultiplexAd: () => null }));
vi.mock("@/components/CoupangBanner", () => ({ default: () => null }));
vi.mock("@/components/guides/ReadingProgressBar", () => ({ default: ({ headings }: { headings: GuideHeading[] }) => createElement("i", { "data-stops": JSON.stringify(headings) }) }));

import BonusPayoutHistoryReport from "@/app/insights/bonus-payout-history-2026/page";
import EntrySalaryByIndustryReport from "@/app/insights/entry-salary-by-industry-2026/page";
import ListedAvgSalaryTop100Report from "@/app/insights/listed-avg-salary-top100-2026/page";

const text = (html: string) => html.replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();

describe.each([
  ["성과급 지급일·지급률", BonusPayoutHistoryReport],
  ["업종별 초봉", EntrySalaryByIndustryReport],
  ["공시 평균연봉 TOP 100", ListedAvgSalaryTop100Report],
])("%s 리포트", (_name, Page) => {
  const html = renderToStaticMarkup(createElement(Page));
  const stops = JSON.parse(text(/data-stops="([^"]*)"/.exec(html)![1])) as GuideHeading[];

  it("목차의 제목은 모두 그 자리의 h2 와 글자까지 같고, 쪽에 나오는 차례다", () => {
    const titles = [...html.matchAll(/<h2\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => ({ id: m[1], text: text(m[2]) }));
    expect(stops.length).toBeGreaterThanOrEqual(4);
    expect(titles.filter(({ id }) => stops.some((stop) => stop.id === id))).toEqual(stops.map(({ id, text: title }) => ({ id, text: title })));
  });

  it("'표'라고 적은 구역에는 표가 있고, 글의 끝(data-reading-end)이 마지막 구역에 하나 있다", () => {
    const sections = html.split(/(?=<h2\b)/);
    for (const stop of stops) expect(/<table\b/.test(sections.find((part) => part.startsWith("<h2") && part.includes(`id="${stop.id}"`))!), stop.text).toBe(Boolean(stop.table));
    expect(html.match(/data-reading-end/g)).toHaveLength(1);
    expect(html).toMatch(/<main data-reading=""/);
    expect(html.indexOf("data-reading-end")).toBeGreaterThan(html.indexOf(`id="${stops[stops.length - 2].id}"`));
  });
});
