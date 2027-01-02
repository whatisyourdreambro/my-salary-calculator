// 병렬 라우트 @below (2026-12-25 WP-08·09) — 가이드·회사 쪽의 마지막 광고 아래에 그 쪽의 몫만 그린다.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { isInRouteSlot, isRouteSlotDir } from "../../../scripts/lib/app-route-slots.mjs";
import CompanyBelow from "@/app/salary-db/@below/[id]/page";
import CompareBelow from "@/app/salary-db/@below/compare/[slug]/page";
import ListedBelow from "@/app/salary-db/@below/listed/[stockCode]/page";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { getComparePairs } from "@/lib/salary-data/companyComparePairs";
import { listedCohort } from "@/lib/salary-data/dartLite";

vi.mock("@/components/AppLink", async () => {
  const { createElement: h } = await import("react");
  return { default: ({ children, ...props }: { children: React.ReactNode }) => h("a", props, children) };
});

const APP = path.join(process.cwd(), "src/app");
const pagesIn = (dir: string) =>
  readdirSync(path.join(APP, dir), { recursive: true, encoding: "utf8" })
    .map((file) => file.replaceAll("\\", "/"))
    .filter((file) => file === "page.tsx" || file.endsWith("/page.tsx"));

describe("병렬 라우트 폴더 판별", () => {
  it("@ 로 시작하는 폴더만", () => {
    expect(["@below", "[slug]", "(group)", "guides"].map(isRouteSlotDir)).toEqual([true, false, false, false]);
    expect(isInRouteSlot("guides/@below/[slug]/page.tsx")).toBe(true);
    expect(isInRouteSlot("guides\\@below\\page.tsx")).toBe(true);
    expect(isInRouteSlot("guides/[slug]/page.tsx")).toBe(false);
  });

  it("쓰는 곳은 guides·salary-db·glossary·qna·insights 의 @below 다섯뿐이다", () => {
    const slots = readdirSync(APP, { recursive: true, encoding: "utf8" })
      .map((dir) => dir.replaceAll("\\", "/"))
      .filter((dir) => isRouteSlotDir(dir.split("/").at(-1)!));
    expect(slots.sort()).toEqual(["glossary/@below", "guides/@below", "insights/@below", "qna/@below", "salary-db/@below"]);
  });
});

describe.each(["guides", "salary-db", "glossary", "qna", "insights"])("%s/@below", (section) => {
  const slotFiles = readdirSync(path.join(APP, section, "@below"), { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".tsx"));
  const source = (file: string) => readFileSync(path.join(APP, section, "@below", file), "utf8").replace(/^\s*\/\/.*$/gm, "");

  // 짝이 없는 주소로 화면 안에서 옮겨 가면 Next 는 앞 쪽의 @below 내용을 남긴다(다른 글의 보강이 목록에 남는다)
  it("모든 쪽에 짝이 하나씩 있고, 짝 없는 @below 쪽도 없다", () => {
    const own = pagesIn(section).filter((file) => !isInRouteSlot(file));
    expect(pagesIn(`${section}/@below`).sort()).toEqual(own.sort());
    expect(slotFiles).toContain("default.tsx");
  });

  it("광고를 그리지 않고, 브라우저 코드도 아니다", () => {
    for (const file of slotFiles) {
      expect(source(file), file).not.toMatch(/AdPlacement|PageFooterAds|CoupangBanner|adsbygoogle|<\w*Ads?\b/);
      expect(source(file), file).not.toMatch(/^["']use client["']/m);
      expect(source(file), file).not.toMatch(/generateMetadata|generateStaticParams|export const metadata/);
    }
  });

  it("layout 은 {below} 를 마지막 광고 뒤, 공유 앞에 한 번 둔다", () => {
    const layout = readFileSync(path.join(APP, section, "layout.tsx"), "utf8").replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
    expect(layout.match(/^\s*\{below\}\s*$/gm)).toHaveLength(1);
    expect(layout.lastIndexOf("{below}")).toBeGreaterThan(layout.lastIndexOf("<PageFooterAds"));
    expect(layout.lastIndexOf("{below}")).toBeLessThan(layout.indexOf("<AutoShareSection"));
  });
});

describe("salary-db/@below 가 그리는 것", () => {
  type SlotPage<P> = (props: { params: Promise<P> }) => Promise<React.ReactElement>;
  const html = async <P,>(page: SlotPage<P>, params: P) =>
    renderToStaticMarkup(createElement("div", null, await page({ params: Promise.resolve(params) })));
  const modules = (markup: string) => [...markup.matchAll(/data-msy-module="([^"]+)"/g)].map((match) => match[1]);

  it("회사 쪽은 육아휴직·유연근무 현황, 직업 링크, 투표, 비교·성과급 블록, 그 회사 이름으로", async () => {
    expect(modules(await html(CompanyBelow, { id: "samsung-electronics" }))).toEqual(["company-bonus-line", "company-welfare", "job-related", "vote", "company-after-ads"]);
    expect(modules(await html(CompanyBelow, { id: "kb-bank" }))).toEqual(["company-bonus-line", "company-welfare", "job-related", "company-pay-extra", "vote", "company-after-ads"]);
    expect(await html(CompanyBelow, { id: "naver" })).toContain('href="/calc/naver-bonus"');
    for (const { id } of companyRepository.getAll()) expect(modules(await html(CompanyBelow, { id })), id).toContain("company-after-ads");
  }, 20_000);

  it("상장사 쪽은 셈한 법·실적·질문답과 육아휴직·유연근무 현황, 직업 링크만, 비교 쪽은 비교 블록과 확인한 급여만", async () => {
    let withJobs = 0;
    for (const { stockCode } of listedCohort) {
      const found = modules(await html(ListedBelow, { stockCode }));
      if (found.includes("job-related")) withJobs += 1;
      expect(found[0], stockCode).toBe("listed-more");
      expect(found.slice(1).filter((name) => !["job-related", "company-welfare"].includes(name)), stockCode).toEqual([]);
    }
    expect(withJobs).toBeGreaterThan(100);
    for (const { slug } of getComparePairs()) {
      // compare-pay-facts 는 공시 평균 표를 만들 수 없는 쌍에만(어느 쌍인지는 y27TopPagesT3.test.ts)
      expect(modules(await html(CompareBelow, { slug })).filter((name) => !["company-after-ads", "compare-pay-facts", "compare-bonus-facts"].includes(name)), slug).toEqual([]);
    }
  }, 20_000);
});
