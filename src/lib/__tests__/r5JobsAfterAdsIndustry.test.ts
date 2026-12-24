// R5 JOBS (2026-11-18) — /industry/public-enterprise 마지막 광고(MultiplexAd) 아래 공기업·공공기관 연봉 계산기 한 줄
// (RL-55, 10월 MI-13 e543847f7 재착지). 운영자 질문 2(2026-11-13 예): 마지막 광고 아래 새 링크 줄 허용(새 URL 없음).
// 목적지 /public-institutions 는 기관별 평균보수 목록이 아니라 ALIO·클린아이 공시 조회 경로 + 내 연보수 실수령 계산이라 그 뜻으로 쓴다.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ permanentRedirect: () => { throw new Error("redirect"); }, notFound: () => { throw new Error("not found"); } }));
vi.mock("@/components/AppLink", () => ({ default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children) }));
vi.mock("@/components/AdPlacement", () => {
  const ad = (name: string) => {
    const MockAd = () => createElement("div", { "data-test-ad": name });
    MockAd.displayName = `MockAd(${name})`;
    return MockAd;
  };
  return { CalcResultAd: ad("calc-result"), InArticleAd: ad("in-article"), HomeTopAd: ad("home-top"), GuideMidAd: ad("guide-mid"), MultiplexAd: ad("multiplex") };
});
vi.mock("@/components/CoupangBanner", () => ({ default: () => createElement("div", { "data-test-ad": "coupang" }) }));
vi.mock("@/components/ShareSection", () => ({ default: () => null }));

import IndustryPage from "@/app/industry/[slug]/page";

type Page = (p: { params: Promise<{ slug: string }> }) => Promise<ReactNode>;
const render = async (slug: string) => renderToStaticMarkup((await (IndustryPage as unknown as Page)({ params: Promise.resolve({ slug }) })) as never);
const ads = (h: string) => [...h.matchAll(/data-test-ad="([^"]+)"/g)].map((m) => m[1]);

describe("R5 JOBS — /industry/public-enterprise → 공기업·공공기관 연봉 계산기 (MultiplexAd 뒤)", () => {
  it("MultiplexAd 뒤 한 줄, 광고 목록 그대로", async () => {
    const h = await render("public-enterprise");
    const at = h.indexOf('data-msy-module="industry-after-ads"');
    expect(at).toBeGreaterThan(h.lastIndexOf('data-test-ad="multiplex"'));
    expect(h.slice(at)).toContain('href="/public-institutions"');
    expect(h.slice(at)).toContain("ALIO·클린아이");
    expect(ads(h).at(-1)).toBe("multiplex");
    expect(ads(h).filter((a) => a === "multiplex")).toHaveLength(1);
  });

  it.each(["semiconductor", "education", "large-conglomerate"])("%s 에는 없다", async (slug) => {
    const h = await render(slug);
    expect(h).not.toContain('data-msy-module="industry-after-ads"');
  });

  it("목적지 /public-institutions 가 실재하고 ALIO·클린아이 조회와 실수령 계산을 다룬다", () => {
    const src = readFileSync(resolve(process.cwd(), "src/app/public-institutions/page.tsx"), "utf8");
    expect(src).toContain("ALIO");
    expect(src).toContain("클린아이");
    expect(src).toContain("실수령");
  });
});
