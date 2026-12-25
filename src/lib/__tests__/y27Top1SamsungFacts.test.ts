// 방문이 가장 많은 삼성 계열 쪽(성과급 계산기, 회사 6곳, 삼성물산·삼성E&A 비교)의 문장별 사실 재확인 — 2026-12-25.
// 값을 바꿀 때는 아래 출처를 다시 열어 본다. 임원 1인평균은 2025년 사업보고서 '미등기임원 보수 현황'이다.
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

const { stub } = vi.hoisted(() => ({ stub: () => null }));
vi.mock("@/components/AdPlacement", () => ({
  HomeTopAd: stub, CalcResultAd: stub, GuideMidAd: stub, SidebarAd: stub, InArticleAd: stub, MultiplexAd: stub, Display2Ad: stub, ResultAd: stub,
}));
vi.mock("@/components/CoupangBanner", () => ({ default: stub }));
vi.mock("@/components/CompareViewTracker", () => ({ default: stub }));
vi.mock("@/components/RelatedCalculators", () => ({ default: stub }));
vi.mock("@/components/ShareButtons", () => ({ default: stub }));
vi.mock("@/components/AppLink", () => ({
  default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children),
}));
vi.mock("next/navigation", () => ({ usePathname: () => "/salary-db", permanentRedirect: () => { throw new Error("redirect"); } }));

import ComparePage from "@/app/salary-db/compare/[slug]/page";
import CompanyInsights from "@/components/CompanyInsights";
import CompanyNarrative from "@/components/CompanyNarrative";
import CompanyUniqueStats from "@/components/CompanyUniqueStats";
import { getIndustryRanking } from "@/lib/companyContentBuilder";
import { getComparePairs } from "@/lib/salary-data/companyComparePairs";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";

const get = (id: string) => companyRepository.getById(id)!;
const read = (path: string) => readFileSync(path, "utf8");
const text = (html: string) => html.replace(/<[^>]*>/g, "");
const SIX = ["samsung-electronics", "samsung-display", "samsung-electro-mechanics", "samsung-cnt", "samsung-engineering", "samsung-life"];

describe("삼성 성과급 문장", () => {
  it("적자 사업부는 2027년분부터 공통 지급률의 60%만 — 보장이 아니라 줄어드는 것이다 (한국경제 2026-05-21)", () => {
    for (const path of [
      "src/app/calc/samsung-bonus/page.tsx",
      "src/lib/guides/semiconductor-bonus-news-2026-09.ts",
      "src/lib/guides/semiconductor-bonus-news-2026-10.ts",
    ]) {
      expect(read(path), path).not.toMatch(/최소 보장|60%가\s+보장|60%\s+보장/);
    }
    expect(read("src/app/calc/samsung-bonus/page.tsx")).toContain("2027년분부터 적자 사업부는 공통 지급률의 60%만 적용");
  });

  it("TAI 의 월 기본급은 연봉의 20분의 1 수준이다 (한국경제 2026-07-06)", () => {
    const src = read("src/app/calc/samsung-bonus/TaiCalculator.tsx").replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/\s+/g, " ");
    expect(src).toContain("(통상 연봉의 20분의 1 수준)");
    expect(src).not.toContain("60~75%");
  });

  it("자사주 매도 제한 답은 삼성의 실제 일정(바로·1년·2년, RSA 1년, PSU 2028년 10월)을 적는다", () => {
    const page = read("src/app/calc/samsung-bonus/page.tsx");
    for (const words of ["3분의 1을 바로 팔 수 있고, 나머지는 1년 뒤와 2년 뒤에", "양도제한주식(RSA)은 1년(사장급 2년)", "2028년 10월부터 3년"]) expect(page).toContain(words);
    expect(page).not.toContain("일반적으로 받은 해 0%, 1~4년차에 25%씩");
  });

  it("주식 시뮬레이터의 처음 값은 실제 지급 방식과 지금 주가에 맞춘다(오르는 전망을 깔지 않는다)", () => {
    const src = read("src/app/calc/samsung-bonus/MultiYearRSUSimulator.tsx");
    expect([...src.matchAll(/stockRatio: (\d+), vestedPct: (\d+), stockPriceFmt: "([\d,]+)"/g)].map((m) => m.slice(1))).toEqual([
      ["45", "100", "180,000"], ["45", "100", "180,000"], ["45", "100", "180,000"], ["45", "67", "180,000"], ["45", "33", "180,000"],
    ]);
    expect(src).toContain('useState("180,000")');
    // 49.5% 원천징수와 건강·고용보험 4.967% 를 뺀 몫 (인더스트리뉴스 2026-10-07)
    expect(Math.floor(100 - 49.5 - 4.967)).toBe(45);
  });
});

describe("삼성 계열 회사 자료", () => {
  it.each([
    ["samsung-electronics", 744_000_000],
    ["samsung-electro-mechanics", 346_000_000],
    ["samsung-cnt", 365_000_000],
    ["samsung-engineering", 435_000_000],
    ["samsung-life", 462_000_000],
  ])("%s: 임원 합계가 사업보고서의 미등기임원 1인평균과 같다", (id, won) => {
    const { base, incentive, stock } = get(id).salary.executive;
    expect(base + (incentive.avgAmount ?? 0)).toBe(won);
    expect(stock).toBeUndefined();
  });

  it("삼성전자: 5단계 표의 임원과 직급표의 미등기임원 평균이 같다", () => {
    const row = get("samsung-electronics").careerLevels!.flatMap((g) => g.steps).find((s) => s.label.startsWith("미등기임원"))!;
    const { base, incentive } = get("samsung-electronics").salary.executive;
    expect(row.totalManwon! * 10_000).toBe(base + (incentive.avgAmount ?? 0));
  });

  it("개인 한도가 연봉의 50%인 OPI 회사는 인센티브 최대도 50%다", () => {
    for (const id of SIX) expect(get(id).salary.entry.incentive.max, id).toBe(50);
  });

  it("삼성생명: 신입~리드 성과급이 세 해 OPI 평균(29%·38%·41%)과 1%포인트 안에서 같고 총액은 그대로다", () => {
    const { salary } = get("samsung-life");
    const totals = (["entry", "junior", "senior", "lead"] as const).map((k) => {
      const { base, incentive } = salary[k];
      expect(Math.abs((incentive.avgAmount! / base) * 100 - (29 + 38 + 41) / 3), k).toBeLessThan(1);
      return base + incentive.avgAmount!;
    });
    expect(totals).toEqual([71_000_000, 90_000_000, 125_000_000, 175_000_000]);
  });

  it("복지에 근거 없는 금액을 붙이지 않는다 — 삼성전기 OPI(지급률 평균)만 금액이 있다", () => {
    for (const id of SIX) {
      const valued = get(id).benefits.filter((b) => b.value !== undefined).map((b) => b.title);
      expect(valued, id).toEqual(id === "samsung-electro-mechanics" ? ["OPI 성과급"] : []);
      expect(JSON.stringify(get(id).benefits), id).not.toMatch(/전액|우리사주|30% 할인|무상/);
    }
  });

  it("삼성물산은 원격근무 사용자가 없는 회사라 '출근'이다 (2025년 사업보고서 유연근무 현황)", () => {
    expect(get("samsung-cnt").workLife.remoteWork.policy).toBe("office");
  });

  it("없어진 진급 연차와 근거 없는 변동 폭을 적지 않는다", () => {
    const all = JSON.stringify(get("samsung-electronics")) + read("src/components/CompanyCareerLevels.tsx").replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
    expect(all).not.toMatch(/9년차 CL3|평균 9년차|19년차|±30%|±15%|셀러리캡|하만 3대/);
  });
});

describe("회사·비교 쪽 틀", () => {
  it("업종 안 위치를 '업종 연봉 순위'와 같은 순위로 적는다", () => {
    for (const id of [...SIX, "sk-hynix", "hyundai-enc"]) {
      const rank = getIndustryRanking(get(id))!.myRank;
      expect(text(renderToStaticMarkup(createElement(CompanyNarrative, { company: get(id) }))), id).toContain(`업종 내 ${rank}위입니다.`);
      expect(text(renderToStaticMarkup(createElement(CompanyInsights, { company: get(id) }))), id).toContain(`신입 기준 업종 내 ${rank}위`);
    }
  });

  it("복지 금액 카드는 업종 평균과 견주지 않는다", () => {
    for (const company of companyRepository.getAll()) {
      const html = text(renderToStaticMarkup(createElement(CompanyUniqueStats, { company })));
      expect(html, company.id).not.toContain("업종 평균(연");
      if (SIX.includes(company.id)) expect(html, company.id).not.toMatch(/복지/);
    }
  });

  it("둘 다 대기업·공공기관인 비교에서는 안정성으로 한쪽을 권하지 않는다", async () => {
    const stable = (id: string) => ["conglomerate", "public"].includes(get(id).tier);
    let both = 0;
    for (const pair of getComparePairs()) {
      const html = text(renderToStaticMarkup(await ComparePage({ params: Promise.resolve({ slug: pair.slug }) })));
      if (stable(pair.aId) && stable(pair.bId)) {
        both++;
        expect(html, pair.slug).toContain("워라밸은 주당 실근무시간이 짧은 회사를 고려하세요.");
        expect(html, pair.slug).not.toContain("안정성은");
      } else {
        expect(html, pair.slug).toContain("짧은 회사를, 안정성은 ");
      }
    }
    expect(both).toBeGreaterThan(100);
  });
});
