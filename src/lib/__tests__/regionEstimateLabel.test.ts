// /region/[slug] 히어로 라벨 — 자체 집계 추정치를 '전체 평균'이 아니라 '추정 평균'으로 (2026-11-15 app-data-pages-b03-F07).
// 검색 제목은 이미 '추정', 허브(/region)는 '자체 자료 … 참고 연봉'인데 상세 히어로만 '2026년 전체 평균 연봉'이었다.
// HomeTopAd 위라 종전보다 길어지면 안 된다 — 게시 전 가드 스윕 대상(지역 상세 19쪽).
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  permanentRedirect: () => {
    throw new Error("redirect");
  },
  notFound: () => {
    throw new Error("not found");
  },
}));
vi.mock("@/components/AppLink", () => ({
  default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children),
}));
vi.mock("@/components/AdPlacement", () => ({
  CalcResultAd: () => null,
  InArticleAd: () => null,
  HomeTopAd: () => createElement("div", { "data-test-ad": "HomeTopAd" }),
  GuideMidAd: () => null,
  MultiplexAd: () => null,
}));
vi.mock("@/components/CoupangBanner", () => ({ default: () => null }));
vi.mock("@/components/ShareSection", () => ({ default: () => null }));

import { regionsData } from "@/data/regionsData";
import { regionAverage } from "@/lib/regionAverage";
import RegionDetailPage from "@/app/region/[slug]/page";

describe("/region/[slug] 히어로 평균 연봉 라벨", () => {
  it("지역 상세는 19쪽이다 (스윕 목록과 같은 수)", () => {
    expect(regionsData).toHaveLength(19);
  });

  // 2026-12-26: 시·도 17곳은 국세청 평균(사는 곳 기준), 공식 통계가 없는 판교·여의도만 추정
  it.each(regionsData.map((r) => [r.id] as const))("/region/%s — 첫 광고 위의 금액이 통계인지 추정인지 밝힌다", async (id) => {
    const html = renderToStaticMarkup(await RegionDetailPage({ params: Promise.resolve({ slug: id }) }));
    const region = regionsData.find((r) => r.id === id)!;
    const { official, manwon } = regionAverage(region);
    expect(official).toBe(!["pangyo", "yeouido"].includes(id));
    const hero = html.slice(0, html.indexOf('data-test-ad="HomeTopAd"'));
    expect(hero).toContain(official ? "2025년 평균 연봉 (국세청)" : "2026년 추정 평균 연봉");
    expect(hero).toContain(manwon.toLocaleString("ko-KR"));
    expect(hero.includes("사는 곳 기준 총급여 평균")).toBe(official);
    expect(html).not.toContain("2026년 전체 평균 연봉");
    expect(html).toContain("경력별 추정 연봉");
  });
});
