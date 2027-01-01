// 사람들이 실제로 견주는 회사 짝(comparePairSlugs.ts 의 COMPARE_DEMAND_SLUGS, 2026-12-26)
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import CompanyBelowAdsBlocks from "@/components/CompanyBelowAdsBlocks";
import CompanyConnections from "@/components/CompanyConnections";
import { COMPARE_DEMAND_SLUGS } from "@/data/comparePairSlugs";
import ComparePage, { generateMetadata } from "@/app/salary-db/compare/[slug]/page";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { getComparePairs, getComparePairsOf } from "@/lib/salary-data/companyComparePairs";
import { metadataTitleText } from "@/lib/companyPageMetadata";

vi.mock("@/components/AdPlacement", async (original) => {
  const real = (await original()) as Record<string, unknown>;
  return Object.fromEntries(Object.keys(real).map((key) => [key, () => null]));
});

const demand = getComparePairs().filter((p) => p.demand);
const links = (html: string) => [...html.matchAll(/href="(\/salary-db\/compare\/[^"]+)"/g)].map((m) => m[1]);

describe("많이 찾는 짝", () => {
  it("모두 열리고, 업종 짝과 겹치지 않는다", () => {
    expect(demand).toHaveLength(COMPARE_DEMAND_SLUGS.length);
    expect(demand.length).toBeGreaterThan(130);
    expect(demand.map((p) => p.slug)).toContain("samsung-electronics-vs-sk-hynix");
  });

  it("쪽마다 두 회사 이름과 금액이 있고, 깨진 글자가 없다", async () => {
    const titles = new Set<string>();
    for (const { slug, aId, bId } of demand) {
      const [a, b] = [companyRepository.getById(aId)!, companyRepository.getById(bId)!];
      const props = { params: Promise.resolve({ slug }) };
      const title = metadataTitleText((await generateMetadata(props)).title);
      expect(title, slug).toContain(`${a.name.ko} vs ${b.name.ko} 연봉 비교`);
      titles.add(title);
      const html = renderToStaticMarkup(await ComparePage(props)).replaceAll("<!-- -->", "");
      expect(html, slug).not.toMatch(/undefined|NaN|\[object/);
      expect(html, slug).toContain(`${a.name.ko} vs ${b.name.ko} 연봉 비교</h1>`);
    }
    expect(titles.size).toBe(demand.length);
  }, 60_000);

  it("회사 쪽의 광고 사이 비교 칸은 처음부터 있던 업종 짝 그대로다 — 이름이 긴 짝으로 바꾸면 아래 광고가 내려간다", () => {
    for (const company of companyRepository.getAll()) {
      const before = getComparePairs().filter((p) => !p.demand && (p.aId === company.id || p.bId === company.id)).slice(0, 6);
      const shown = links(renderToStaticMarkup(createElement(CompanyConnections, { company: company })));
      expect(shown, company.id).toEqual(before.map((p) => `/salary-db/compare/${p.slug}`));
    }
  });

  it("마지막 광고 아래에는 그 회사의 많이 찾는 짝이 모두, 먼저 온다", () => {
    for (const id of ["samsung-electronics", "sk-hynix", "hana-bank", "toss", "emart"]) {
      const mine = getComparePairsOf(id).filter((p) => p.demand).map((p) => `/salary-db/compare/${p.slug}`);
      const shown = links(renderToStaticMarkup(createElement(CompanyBelowAdsBlocks, { path: `/salary-db/${id}` })));
      expect(mine.length, id).toBeGreaterThan(0);
      expect(shown.slice(0, mine.length), id).toEqual(mine);
    }
  });

  it("마지막 광고 아래에서 모든 짝으로 가는 길이 있다", () => {
    const reachable = new Set(
      companyRepository.getAll().flatMap((c) => [
        ...links(renderToStaticMarkup(createElement(CompanyConnections, { company: c }))),
        ...links(renderToStaticMarkup(createElement(CompanyBelowAdsBlocks, { path: `/salary-db/${c.id}` }))),
      ]),
    );
    for (const { slug } of demand) links(renderToStaticMarkup(createElement(CompanyBelowAdsBlocks, { path: `/salary-db/compare/${slug}` }))).forEach((href) => reachable.add(href));
    expect(demand.map((p) => `/salary-db/compare/${p.slug}`).filter((href) => !reachable.has(href))).toEqual([]);
  });

  it("업종이 다른 짝도 공시 평균 표를 만든다", () => {
    const html = renderToStaticMarkup(createElement(CompanyBelowAdsBlocks, { path: "/salary-db/compare/samsung-electronics-vs-hyundai" }));
    expect(html).toContain("삼성전자·현대자동차 공시 평균연봉</h2>");
  });
});
