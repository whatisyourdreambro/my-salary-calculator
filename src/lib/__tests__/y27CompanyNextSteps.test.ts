// 회사·비교 페이지 마지막 광고 아래 블록 — 위치, 링크 실재, 공시 값 일치, 자료 크기 (2026-12-25)
import { existsSync, readFileSync } from "node:fs";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/AppLink", () => ({
  default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children),
}));

import CompanyNextSteps from "@/components/CompanyNextSteps";
import { COMPANY_BONUS_SLUG, resolveCompanyNextSteps } from "@/lib/companyNextSteps";
import { buildCompanyNextStepsGroups } from "@/lib/companyNextStepsMap";
import { buildCompanyJobsMap } from "@/lib/companyJobsMap";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { getComparePairs } from "@/lib/salary-data/companyComparePairs";
import { getIndustryRanking } from "@/lib/salary-data/dartRanking";
import { listedCohort } from "@/lib/salary-data/dartLite";

const code = (file: string) =>
  readFileSync(file, "utf8").replace(/\r\n/g, "\n").replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/^\s*\/\/.*$/gm, "");

const companies = companyRepository.getAll();
const jobs = buildCompanyJobsMap(companies, listedCohort);
const groups = buildCompanyNextStepsGroups(jobs);
const compareSlugs = new Set(getComparePairs().map((pair) => pair.slug));
const at = (pathname: string) => resolveCompanyNextSteps(pathname, jobs, groups);

const render = (pathname: string) => renderToStaticMarkup(createElement(CompanyNextSteps, { content: at(pathname) }));

/** 링크가 가리키는 페이지가 실제로 있는지 */
function linkExists(href: string): boolean {
  const compare = /^\/salary-db\/compare\/(.+)$/.exec(href);
  if (compare) return compareSlugs.has(compare[1]);
  const industry = /^\/salary-db\/listed\/industry\/(.+)$/.exec(href);
  if (industry) return getIndustryRanking(industry[1]) !== null;
  return existsSync(`src/app${href}/page.tsx`);
}

describe("위치와 자료", () => {
  it("layout 의 PageFooterAds 뒤 {below} 자리에 직업 링크 다음으로 한 번만 있고 page.tsx 에는 없다", () => {
    const layout = code("src/app/salary-db/layout.tsx");
    expect(layout.lastIndexOf("{below}")).toBeGreaterThan(layout.indexOf("<PageFooterAds"));
    expect(layout.lastIndexOf("{below}")).toBeLessThan(layout.indexOf("<AutoShareSection"));
    const blocks = code("src/components/CompanyBelowAdsBlocks.tsx");
    expect(blocks.indexOf("<CompanyNextSteps ")).toBeGreaterThan(blocks.indexOf("<CompanyRelatedJobs "));
    expect(blocks.match(/<CompanyNextSteps /g)).toHaveLength(1);
    for (const page of ["[id]", "compare/[slug]"]) {
      expect(code(`src/app/salary-db/${page}/page.tsx`)).not.toContain("CompanyNextSteps");
    }
  });

  it("한 쪽에 실리는 내용은 1.5KB 미만 — 전체 자료(약 10KB)는 서버에만 있다", () => {
    const paths = [...companies.map((company) => company.id), ...[...compareSlugs].map((slug) => `compare/${slug}`)];
    for (const path of paths) {
      expect(Buffer.byteLength(JSON.stringify(at(`/salary-db/${path}`)), "utf8"), path).toBeLessThan(1_500);
    }
  });

  it("화면 컴포넌트와 형식 파일은 회사 자료를 import 하지 않는다", () => {
    for (const file of ["src/components/CompanyNextSteps.tsx", "src/lib/companyNextSteps.ts"]) {
      expect(readFileSync(file, "utf8"), file).not.toMatch(/from "@\/(?:data|lib\/salary-data|lib\/companyNextStepsMap|lib\/companyJobsMap)/);
    }
  });

  it("성과급 계산기 목록은 회사 페이지 카드(COMPANY_BONUS_MAP)와 같다", () => {
    const source = readFileSync("src/components/CompanyBonusCalculatorLink.tsx", "utf8");
    const map = Object.fromEntries(
      [...source.matchAll(/^ {2}"?([a-z0-9-]+)"?: \{\s+calc: "\/calc\/([a-z0-9-]+)"/gm)].map((m) => [m[1], m[2]]),
    );
    expect(map).toEqual(COMPANY_BONUS_SLUG);
  });
});

describe("회사 페이지", () => {
  it("모든 회사에 2~4개 링크가 나오고 모두 있는 페이지다", () => {
    for (const company of companies) {
      const content = at(`/salary-db/${company.id}`);
      expect(content?.kind, company.id).toBe("company");
      const hrefs = content!.links.map((link) => link.href);
      expect(hrefs.length, company.id).toBeGreaterThanOrEqual(2);
      expect(hrefs.length, company.id).toBeLessThanOrEqual(4);
      expect(new Set(hrefs).size, company.id).toBe(hrefs.length);
      for (const href of hrefs) expect(linkExists(href), `${company.id}: ${href}`).toBe(true);
      for (const href of hrefs.filter((h) => h.includes("/compare/"))) {
        expect(href.split("/compare/")[1].split("-vs-"), company.id).toContain(company.id);
      }
    }
  });

  it("비교 페이지가 있는 회사는 빠짐없이 비교 링크를 받는다", () => {
    // 업종 짝 기준 — 많이 찾는 짝(업종이 달라도 됨)의 링크는 CompanyBelowAdsBlocks 가 더한다(y27DemandPairs.test.ts)
    for (const id of new Set(getComparePairs().filter((pair) => !pair.demand).flatMap((pair) => [pair.aId, pair.bId]))) {
      expect(at(`/salary-db/${id}`)!.links[0].href, id).toContain("/salary-db/compare/");
    }
  });

  it("다른 회사 기준 계산기는 라벨에 기준을 밝힌다", () => {
    const labels = (id: string) => at(`/salary-db/${id}`)!.links.map((link) => link.label);
    expect(labels("samsung-electronics")).toContain("삼성전자 성과급 계산기");
    expect(labels("kogas")).toContain("공기업 경영평가 성과급 계산기 (한전 기준)");
    expect(labels("sk-on")).toContain("SK이노베이션 계열 성과급 계산기");
    expect(labels("lgelectronics")).toContain("회사별 성과급 계산기 모음");
  });
});

describe("비교 페이지", () => {
  it("표는 두 회사 모두 2025 사업연도 공시 평균이 있을 때만, 값은 회사 자료와 같다", () => {
    let tables = 0;
    for (const pair of getComparePairs()) {
      const [a, b] = [companyRepository.getById(pair.aId)!, companyRepository.getById(pair.bId)!];
      const content = at(`/salary-db/compare/${pair.slug}`);
      const both = [a, b].every((c) => c.disclosed?.fiscalYear === "2025");
      const table = content?.kind === "compare" ? content.table : null;
      expect(Boolean(table), pair.slug).toBe(both);
      if (!table) continue;
      tables += 1;
      [a, b].forEach((company, i) => {
        expect(table[i].id).toBe(company.id);
        expect(table[i].disclosed!.avgSalaryManwon, company.id).toBe(company.disclosed!.avgSalaryManwon);
        const tenure = company.disclosed!.avgTenureYears;
        expect(table[i].disclosed!.avgTenureYears, company.id).toBe(tenure == null ? null : Math.round(tenure * 10) / 10);
      });
    }
    expect(tables).toBeGreaterThan(190);
  });

  it("다른 비교는 최대 3개, 두 회사 중 정확히 한 곳이 들어간 있는 페이지다", () => {
    for (const pair of getComparePairs()) {
      const links = at(`/salary-db/compare/${pair.slug}`)?.links ?? [];
      expect(links.length, pair.slug).toBeLessThanOrEqual(3);
      for (const { href } of links) {
        const slug = href.split("/compare/")[1];
        expect(compareSlugs.has(slug), href).toBe(true);
        expect(slug.split("-vs-").filter((id) => id === pair.aId || id === pair.bId), `${pair.slug} → ${slug}`).toHaveLength(1);
      }
    }
  });
});

describe("렌더", () => {
  it("제목·모듈 표지가 있고 광고는 없다", () => {
    const company = render("/salary-db/samsung-electronics");
    expect(company).toContain("삼성전자 연봉 비교·성과급·순위</h2>");
    const compare = render("/salary-db/compare/samsung-sdi-vs-lgensol");
    expect(compare).toContain("삼성SDI·LG에너지솔루션 공시 평균연봉</h2>");
    expect(compare).toContain("9,500만원");
    expect(compare).toContain("1억 1,200만원");
    expect(compare).toContain("같은 회사가 들어간 다른 비교</h2>");
    for (const html of [company, compare]) {
      expect(html.startsWith('<aside data-msy-module="company-after-ads"')).toBe(true);
      expect(html).not.toMatch(/adsbygoogle|data-ad-/);
    }
  });

  it("다른 경로에서는 아무것도 그리지 않는다", () => {
    for (const path of [
      "/salary-db", "/salary-db/ranking", "/salary-db/submit", "/salary-db/listed", "/salary-db/listed/005930",
      "/salary-db/listed/top-raise", "/salary-db/listed/industry/semiconductor", "/salary-db/compare",
      "/salary-db/compare/no-such-vs-company", "/salary-db/no-such-company", "/salary-db/%E0%A4%A", "/calc/samsung-bonus",
    ]) {
      expect(render(path), path).toBe("");
    }
  });
});
