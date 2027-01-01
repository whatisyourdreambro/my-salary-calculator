// 더할 상장사 522곳의 문이 닫혀 있는 동안(src/config/newPages.ts LISTED_MORE_PAGES_LIVE) — 주소·사이트맵·목록·검색·링크 어디에도 나오지 않고,
// 처음부터 있던 219곳은 그대로다. 문을 열면 이 시험은 건너뛴다.
import { execFileSync } from "node:child_process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", async (original) => ({ ...(await original<typeof import("next/navigation")>()), notFound: () => { throw new Error("NOT_FOUND"); } }));

import ListedCompanyPage, { dynamicParams, generateStaticParams } from "@/app/salary-db/listed/[stockCode]/page";
import ListedIndexPage, { metadata } from "@/app/salary-db/listed/page";
import ListedIndexBelow from "@/app/salary-db/@below/listed/page";
import { LISTED_MORE_PAGES_LIVE } from "@/config/newPages";
import { LISTED_MORE_CODES, LISTED_STOCK_CODES } from "@/data/dart/listedStockCodes";
import { officialEntryRows } from "@/data/officialEntryPay";
import { entryHref } from "@/lib/salary-data/officialEntryRanking";
import { allListedCompanies, listedCohortStockCodes, listedMore } from "@/lib/salary-data/dartLite";
import { createSearch } from "@/lib/searchEngine";
import { listedSearchEntry, searchEntries, searchIndex } from "@/lib/searchIndex";

describe.skipIf(LISTED_MORE_PAGES_LIVE)("더할 상장사 522곳의 문이 닫혀 있는 동안", () => {
  const closed = new Set(LISTED_MORE_CODES);
  const links = (html: string) => [...html.matchAll(/\/salary-db\/listed\/([0-9A-Z]{6})/g)].map((m) => m[1]);

  it("219곳만 쪽이 되고, 주소를 직접 열면 없는 쪽이다", async () => {
    expect(closed.size).toBe(522);
    expect(LISTED_STOCK_CODES.filter((code) => closed.has(code))).toEqual([]);
    expect(dynamicParams).toBe(false);
    expect(generateStaticParams().map((p) => p.stockCode).sort()).toEqual([...LISTED_STOCK_CODES].sort());
    await expect(ListedCompanyPage({ params: Promise.resolve({ stockCode: LISTED_MORE_CODES[0] }) })).rejects.toThrow("NOT_FOUND");
  });

  it("사이트맵·검색 목록·회사 목록에 없다", () => {
    const fixture = "const {default:sitemap}=require('./src/app/sitemap.ts');console.log(JSON.stringify(sitemap().map(e=>new URL(e.url).pathname).filter(p=>/^\\/salary-db\\/listed\\/[0-9A-Z]{6}$/.test(p))))";
    const listed = JSON.parse(execFileSync(process.execPath, ["--import", "tsx", "-e", fixture], { cwd: process.cwd(), encoding: "utf8", timeout: 30_000, maxBuffer: 1024 * 1024 })) as string[];
    expect(listed).toHaveLength(LISTED_STOCK_CODES.length);
    expect(listed.filter((path) => closed.has(path.slice(-6)))).toEqual([]);
    expect(searchIndex.filter((entry) => closed.has(entry.href.slice(-6))).map((entry) => entry.title)).toEqual([]);
    const index = renderToStaticMarkup(createElement(ListedIndexPage));
    expect(new Set(links(index)).size).toBe(219);
    expect(links(index).filter((code) => closed.has(code))).toEqual([]);
    expect(JSON.stringify(metadata.title)).toContain("219곳");
    expect(listedMore).toEqual([]);
    expect(renderToStaticMarkup(createElement(ListedIndexBelow))).toBe("");
  }, 60_000);

  it("다른 쪽이 쓰는 링크(초봉 순위, 공시 평균 표)에도 없다", () => {
    for (const row of officialEntryRows) expect(closed.has((entryHref(row) ?? "").slice(-6)), row.company).toBe(false);
    for (const code of listedCohortStockCodes) expect(closed.has(code), code).toBe(false);
  });
});

// 문이 열려 있든 닫혀 있든 — 이름이 같은 상장사가 목록에 들어와도 사람들이 찾는 쪽이 먼저다 (2027-01-01)
describe("이름이 같은 말의 검색", () => {
  const sungwoo = allListedCompanies.find((company) => company.nameKo === "성우")!;
  const opened = createSearch([...searchIndex.filter((entry) => entry.href !== listedSearchEntry(sungwoo).href), listedSearchEntry(sungwoo)]);

  it("'성우'는 상장사 성우보다 직업 성우가 먼저다", () => {
    for (const query of ["성우", "성우 연봉", "성우 월급"]) {
      expect(searchEntries(query, 1)[0].href, query).toBe("/job/voice-actor");
      expect(opened.search(query, 5).map((entry) => entry.href).slice(0, 2), query).toEqual(["/job/voice-actor", `/salary-db/listed/${sungwoo.stockCode}`]);
    }
  });

  it("제 이름이 다른 이름보다 먼저다 — 순경(경찰관의 다른 이름), 소방사(소방관의 다른 이름), 교장(교사 쪽의 다른 이름)", () => {
    for (const [query, href] of [
      ["순경", "/police-pay/sungyeong"], ["순경 월급", "/police-pay/sungyeong"], ["순경 실수령액", "/police-pay/sungyeong"], ["순경 연봉", "/police-pay/sungyeong"],
      ["소방사 월급", "/firefighter-pay/sobangsa"], ["교장 연봉", "/teacher-pay/principal"], ["교장 월급", "/teacher-pay/principal"], ["교감 월급", "/teacher-pay/principal"],
      ["경찰관 연봉", "/job/police-officer"], ["소방관 월급", "/job/firefighter"],
    ] as const) expect(searchEntries(query, 1)[0]?.href, query).toBe(href);
  });
});
