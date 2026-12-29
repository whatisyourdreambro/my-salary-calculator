// Y27 pay-04 (2026-12-25) — 마지막 광고 아래에 더한 세 표와, 새해 전후 모두 맞아야 하는 2027 표 문구
//  1) INDEXING-04: 2026 월급 표 끝에 /monthly 정적 금액 전부, 연봉 표 끝에 낮은 연봉 5개 링크. 다른 경로에는 없다.
//  2) SEARCHINTENT-04: 2027 연봉 표 끝의 2026·2027 비교 7행 = 표 엔진 값.
//  3) SEARCHINTENT-13: 2027 4대보험 쪽의 '2027년 월급에 영향을 주는 변화' 는 마지막 광고 아래.
import fs from "node:fs";
import path from "node:path";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const location = vi.hoisted(() => ({ pathname: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => location.pathname }));
vi.mock("@/components/AppLink", () => ({
  default: function TestLink({ children, ...props }: { children: ReactNode }) {
    return createElement("a", props, children);
  },
}));

import AmountLinksFromPath from "@/app/table/2026/AmountLinksFromPath";
import AnnualComparisonFromPath from "@/app/table/2027/AnnualComparisonFromPath";
import { metadata as annual2027 } from "@/app/table/2027/annual/page";
import { metadata as monthly2027 } from "@/app/table/2027/monthly/page";
import { getStaticMonthlyAmounts } from "@/lib/monthlyStaticParams";
import { generateAnnualSalaryTableData2027 } from "@/lib/generateData2027";
import { generateAnnualSalaryTableData2026 } from "@/lib/generateData2026";
import { sitemapGridAmounts } from "@/lib/salaryStaticParams";

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8").replace(/\r\n/g, "\n");
const linksAt = (pathname: string) => {
  location.pathname = pathname;
  return [...renderToStaticMarkup(createElement(AmountLinksFromPath)).matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
};

describe("2026 표 끝의 금액 링크", () => {
  it("월급 표: /monthly 정적 금액 전부를 한 번씩", () => {
    const hrefs = linksAt("/table/2026/monthly");
    expect(hrefs).toEqual(getStaticMonthlyAmounts().map((amount) => `/monthly/${amount}`));
    expect(new Set(hrefs).size).toBe(hrefs.length);
    expect(linksAt("/table/2026/monthly/")).toEqual(hrefs);
    expect(linksAt("/table/2027/monthly")).toEqual(hrefs);
  });
  it("연봉 표: 사이트맵에 있는 낮은 연봉 5개", () => {
    const hrefs = linksAt("/table/2026/annual");
    expect(hrefs).toHaveLength(5);
    const grid = new Set<number>(sitemapGridAmounts());
    for (const href of hrefs) expect(grid.has(Number(href.replace("/salary/", ""))), href).toBe(true);
  });
  it("주급·시급 표에는 없다", () => {
    for (const p of ["/table/2026/weekly", "/table/2026/hourly", "/table/2027/annual", "/table/2027/weekly", "/table/2027/hourly", "/"]) expect(linksAt(p), p).toEqual([]);
  });
  it("모든 광고·공유 뒤에 있다", () => {
    const src = read("src/app/table/2026/layout.tsx");
    for (const before of ["<GuideMidAd", "<PageFooterAds", "<AutoShareSection", "<SalaryTableNextStepsFromPath"]) {
      expect(src.indexOf(before), before).toBeGreaterThan(-1);
      expect(src.indexOf(before), before).toBeLessThan(src.indexOf("<AmountLinksFromPath />"));
    }
  });
});

describe("2027 연봉 표 끝의 비교표", () => {
  const rows = [{ label: "5,000만원", net2026: "1", net2027: "2", change: "1" }];
  it("연봉 표에서만 보인다", () => {
    location.pathname = "/table/2027/annual";
    expect(renderToStaticMarkup(createElement(AnnualComparisonFromPath, { rows }))).toContain("5,000만원");
    location.pathname = "/table/2027/monthly";
    expect(renderToStaticMarkup(createElement(AnnualComparisonFromPath, { rows }))).toBe("");
  });
  it("차이로 구한 2026 값은 2026 표의 값과 같다", () => {
    const prev = new Map(generateAnnualSalaryTableData2026().map((row) => [row.preTax, row.monthlyNet]));
    for (const salary of [30, 40, 50, 60, 70, 80, 100].map((n) => n * 1_000_000)) {
      const row = generateAnnualSalaryTableData2027().find((r) => r.preTax === salary)!;
      expect(row, String(salary)).toBeDefined();
      expect(row.monthlyNet - row.changeValue, String(salary)).toBe(prev.get(salary));
    }
  });
  it("모든 광고 뒤에 있다", () => {
    const src = read("src/app/table/2027/layout.tsx");
    for (const box of ["<AnnualComparisonFromPath", "<AmountLinksFromPath />"]) {
      expect(src.indexOf("<PageFooterAds"), box).toBeGreaterThan(-1);
      expect(src.indexOf("<PageFooterAds"), box).toBeLessThan(src.indexOf(box));
      expect(src.indexOf("<SalaryTableNextStepsFromPath"), box).toBeLessThan(src.indexOf(box));
    }
  });
});

describe("2027 표 문구", () => {
  it("검색 설명의 금액은 표와 같고 160자 이하", () => {
    const net = generateAnnualSalaryTableData2027().find((r) => r.preTax === 50_000_000)!.monthlyNet.toLocaleString("ko-KR");
    expect(annual2027.description).toContain(`연봉 5,000만원이면 월 ${net}원`);
    const net3m = generateAnnualSalaryTableData2027().find((r) => r.preTax === 36_000_000)!.monthlyNet.toLocaleString("ko-KR");
    expect(monthly2027.description).toContain(`세전 월급 300만원이면 월 ${net3m}원`);
    for (const meta of [annual2027, monthly2027]) expect(meta.description!.length).toBeLessThanOrEqual(160);
  });
  it("해가 바뀌면 틀리는 '내년'·'올해' 가 없다", () => {
    for (const unit of ["annual", "monthly", "weekly", "hourly"]) {
      const src = read(`src/app/table/2027/${unit}/page.tsx`).replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/^\s*\/\/.*$/gm, "");
      expect(src, unit).not.toMatch(/내년|올해/);
    }
  });
});

describe("2027년 월급에 영향을 주는 변화 표", () => {
  const src = read("src/app/social-insurance-rates-2027/page.tsx");
  it("마지막 광고 아래, 확인 방법 상자 위", () => {
    const at = src.indexOf('id="pay-changes-2027"');
    expect(src.lastIndexOf("Ad />")).toBeLessThan(at);
    expect(at).toBeLessThan(src.lastIndexOf("<EditorialTrustNote"));
  });
  it("고용보험은 공포된 1.0%로 적고 해가 바뀌면 틀리는 말을 쓰지 않는다", () => {
    const block = src.slice(src.indexOf("const PAY_CHANGES_2027"), src.indexOf("export default function"));
    expect(block).toContain('item: "고용보험 (근로자)", before: "0.9%", after: "1.0%", from: "2027년 1월 1일"');
    expect(block).not.toContain("미확정");
    expect(block).not.toMatch(/올해|내년|작년/);
  });
});
