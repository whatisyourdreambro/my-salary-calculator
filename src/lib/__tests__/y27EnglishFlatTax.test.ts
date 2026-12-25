import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const location = vi.hoisted(() => ({ pathname: "/en/season" }));
vi.mock("next/navigation", () => ({ usePathname: () => location.pathname, useSearchParams: () => new URLSearchParams() }));

import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import EnglishAfterAdsLinks, { FLAT_TAX_EXAMPLES } from "@/components/english/EnglishAfterAdsLinks";
import { metadata as englishMetadata } from "@/app/en/layout";
import { compareKoreanIncomeTax } from "@/lib/englishCalculators";

// 조세특례제한법 제18조의2: 2026년에 번 급여 19%, 2027년부터 21% (법률 제22152호, 부칙 제43조)
describe("foreign-employee flat tax, 2026 and 2027 pay", () => {
  it.each([
    [0, 0, 0],
    [60_000_000, 12_540_000, 13_860_000],
    [1_000_000_000, 209_000_000, 231_000_000],
  ])("remuneration %i: %i on 2026 pay, %i on pay from 2027", (gross, tax2026, tax2027) => {
    const result = compareKoreanIncomeTax(gross, 0, 0)!;
    expect(result.flat.total).toBe(tax2026);
    expect(result.flatFrom2027.total).toBe(tax2027);
    expect(result.difference).toBe(tax2026 - result.progressive.total);
  });

  it("keeps the example table and the two break-even salaries equal to the calculator", () => {
    for (const [pay, progressive, flat, from2027] of FLAT_TAX_EXAMPLES) {
      const result = compareKoreanIncomeTax(pay, 0, 0)!;
      expect([result.progressive.total, result.flat.total, result.flatFrom2027.total]).toEqual([progressive, flat, from2027]);
    }
    const gap = (pay: number, key: "flat" | "flatFrom2027") => { const result = compareKoreanIncomeTax(pay, 0, 0)!; return result[key].total - result.progressive.total; };
    expect(gap(134_500_000, "flat")).toBeGreaterThan(0);
    expect(gap(135_500_000, "flat")).toBeLessThan(0);
    expect(gap(154_500_000, "flatFrom2027")).toBeGreaterThan(0);
    expect(gap(155_500_000, "flatFrom2027")).toBeLessThan(0);
    location.pathname = "/en/flat-tax";
    const html = renderToStaticMarkup(createElement(EnglishAfterAdsLinks));
    expect(html).toContain("KRW 135 million a year on 2026 pay and above about KRW 155 million on pay from 2027");
    expect(html).not.toMatch(/[가-힣]/);
  });

  it("keeps the limits of the comparison on the page after the result line was shortened", () => {
    const source = readFileSync("src/app/en/flat-tax/page.tsx", "utf8");
    expect(source).toContain("not take-home pay, a refund estimate or a recommendation to elect a method");
  });

  it("no longer states the superseded 31 December 2026 start limit", () => {
    for (const file of ["src/app/en/flat-tax/page.tsx", "src/app/en/help/page.tsx"]) {
      const source = readFileSync(file, "utf8");
      expect(source, file).toContain("31 December 2029");
      expect(source, file).not.toContain("31 December 2026");
    }
  });
});

describe("English season page: settlement dates below the last ad", () => {
  it("gives the dates, both flat rates and official sources without Korean text in the markup", () => {
    location.pathname = "/en/season";
    const html = renderToStaticMarkup(createElement(EnglishAfterAdsLinks));
    for (const text of ["January 15, 2027 (Friday)", "January 20", "March 10, 2027", "19% on pay earned in 2026", "21% on pay earned from January 1, 2027", 'href="/en/flat-tax"', "nttSn=1356780"]) expect(html).toContain(text);
    expect(html).not.toMatch(/[가-힣]/);
  });
  it("is not drawn on other English hubs", () => {
    location.pathname = "/en/bonus";
    expect(renderToStaticMarkup(createElement(EnglishAfterAdsLinks))).toBe("");
  });
});

it("names the rate-pointer year in the English home title", () => {
  expect(englishMetadata.title).toEqual({ absolute: `Korea Salary Calculator ${CURRENT_RATES_YEAR} & Income Tax Tools | Moneysalary` });
});
