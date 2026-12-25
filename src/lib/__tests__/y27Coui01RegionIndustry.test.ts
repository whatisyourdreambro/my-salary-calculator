// 지역·업계·공공기관 쪽의 공식 자료 블록과 움직임 정리 (2026-12-25 coui-01).
//  1) 공시 평균 급여는 마지막 광고(MultiplexAd) 아래에만 있고 그 뒤에는 광고가 없다.
//  2) 지역 본사 목록의 고유번호는 모두 DART 자료에 있고, 시·도 17곳 사이에 겹치지 않는다.
//  3) 화면의 회사별 평균은 그 회사 페이지의 공시 평균과 같다.
//  4) 누르면 작아지는 카드(ms-interactive) 안에는 광고가 없고, 움직임 줄이기 설정에서는 변형이 없다.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { dartDisclosed } from "@/data/dart/dartDisclosed";
import { regionHeadquarters } from "@/data/dart/regionHeadquarters";
import { industriesData } from "@/data/industriesData";
import { regionsData } from "@/data/regionsData";
import { getPublicPay } from "@/data/publicPay";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { getDisclosedCompanies, getRegionDisclosedPay } from "@/lib/salary-data/disclosedPay";
import { RANKING_DIVERGENCE_MAX_PCT } from "@/lib/salary-data/dartRankingGuards";
import { getIndustryAggregate } from "@/lib/salary-data/industryAggregates";

const read = (p: string) => readFileSync(p, "utf8").replace(/\r\n/g, "\n");
const AD = /<(?:\w*Ad|\w*AdSlot|AdUnit|CoupangBanner\w*|ins)\b/;

describe("지역·업계 공시 평균 급여", () => {
  it("공기업 순위는 회사 페이지가 싣는 알리오 평균까지 모두 센다 (한국투자공사·수출입은행이 빠져 한수원이 1위로 나오던 것)", () => {
    const industry = industriesData.find((i) => i.id === "public-enterprise")!;
    const companies = getIndustryAggregate(industry)!.rows.map((r) => r.company);
    const top = getDisclosedCompanies(companies)!;
    expect(top.rows.slice(0, 3).map((r) => r.id)).toEqual(["kic", "exim-bank", "khnp"]);
    expect(top.count).toBeGreaterThanOrEqual(38);
    const withOfficial = companies.filter((c) => getPublicPay(c.id)).length;
    expect(top.count).toBeGreaterThanOrEqual(withOfficial);
  });

  it("마지막 광고 아래에만 있고 뒤에 광고가 없다", () => {
    for (const [file, marker] of [
      ["src/app/region/[slug]/page.tsx", "<RegionDisclosedPaySection"],
      ["src/app/industry/[slug]/page.tsx", "{disclosedCompanies && ("],
      ["src/app/industry/[slug]/page.tsx", "getIndustryRanking(pair.listed)"],
    ]) {
      const src = read(file);
      const at = src.indexOf(marker);
      expect(at, `${file} ${marker}`).toBeGreaterThan(src.lastIndexOf("<MultiplexAd"));
      expect(src.slice(at), `${file} ${marker}`).not.toMatch(AD);
    }
  });

  it("본사 목록의 고유번호는 DART 자료에 있고 시·도끼리 겹치지 않는다", () => {
    const known = new Set(dartDisclosed.map((d) => d.corpCode));
    const seen = new Set<string>();
    for (const [region, list] of Object.entries(regionHeadquarters)) {
      const corps = list.split(" ");
      expect(corps.every((c) => known.has(c)), region).toBe(true);
      if (region === "pangyo" || region === "yeouido") {
        const parent = new Set(regionHeadquarters[region === "pangyo" ? "gyeonggi" : "seoul"].split(" "));
        expect(corps.every((c) => parent.has(c)), region).toBe(true);
        continue;
      }
      for (const c of corps) { expect(seen.has(c), `${region} ${c}`).toBe(false); seen.add(c); }
    }
  });

  it("모든 지역에 회사가 있고, 회사 페이지가 있으면 그 페이지의 공시 평균과 같다", () => {
    for (const { id } of regionsData) {
      const pay = getRegionDisclosedPay(id);
      expect(pay?.largestEmployers.length, id).toBe(6);
      expect(pay!.companyCount, id).toBeGreaterThanOrEqual(6);
      for (const row of pay!.largestEmployers) {
        const company = companyRepository.getAll().find((c) => row.href === `/salary-db/${c.id}`);
        if (company?.disclosed) expect(row.avgManwon, row.name).toBe(company.disclosed.avgSalaryManwon);
      }
    }
  });

  it("모수에서 뺀 회사가 있는 지역이 있으므로 화면이 그 기준을 밝힌다", () => {
    const listed = regionHeadquarters.seoul.split(" ").length;
    expect(getRegionDisclosedPay("seoul")!.companyCount).toBeLessThan(listed);
    const src = read("src/app/region/[slug]/page.tsx");
    expect(src).toContain(`1인 평균과 ${RANKING_DIVERGENCE_MAX_PCT}% 넘게 다른 곳 등은 뺐습니다`);
  });

  it("공기업·대기업은 공시 평균이 확인된 등록 회사를 보여 준다", () => {
    for (const id of ["public-enterprise", "large-conglomerate"]) {
      const industry = industriesData.find((i) => i.id === id)!;
      const result = getDisclosedCompanies(getIndustryAggregate(industry)!.rows.map((r) => r.company));
      expect(result?.rows.length, id).toBe(8);
      expect(result!.count, id).toBeGreaterThan(8);
    }
  });
});

describe("누르는 느낌(ms-interactive)", () => {
  const css = read("src/app/globals.css");

  it("쓰이지 않는 hover-lift·ms-grow-x 규칙이 없고, 움직임 줄이기에서 누름 변형도 멈춘다", () => {
    expect(css).not.toMatch(/hover-lift|ms-grow-x/);
    expect(css).toMatch(/\.ms-interactive:hover, \.ms-interactive:active,[^{]+\{ transform: none; \}/);
  });

  it("ms-interactive 요소 안에 광고가 없다", () => {
    const files = readdirSync("src", { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".tsx") && !f.includes("__tests__"));
    let used = 0;
    for (const f of files) {
      const src = read(join("src", f));
      for (const m of src.matchAll(/<([A-Za-z.]+)\b[^<]*?ms-interactive/g)) {
        used += 1;
        const end = src.indexOf(`</${m[1]}>`, m.index);
        expect(src.slice(m.index, end < 0 ? m.index + 400 : end), f).not.toMatch(AD);
      }
    }
    expect(used).toBeGreaterThan(0);
  });
});
