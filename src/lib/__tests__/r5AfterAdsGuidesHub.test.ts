// R5 AFTERADS (2026-11-18, RL-52 재착지 — 10월 640e8d117 MI-14) — /guides 인덱스 주제별 허브 링크 컴포넌트.
// /guides 에서만 렌더(layout 은 /guides/[slug]·category 에도 적용), 편수는 보류 가이드를 뺀 수(withoutHeldBackGuides).
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const nav = vi.hoisted(() => ({ pathname: "/guides" as string | null }));
vi.mock("next/navigation", () => ({ usePathname: () => nav.pathname }));
vi.mock("@/components/AppLink", () => ({
  default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children),
}));

import GuideIndexHubLinks from "@/components/GuideIndexHubLinks";
import { GUIDE_CATEGORY_HUBS } from "@/lib/guideCategories";
import { koGuideCards } from "@/lib/guidesData";
import { withoutHeldBackGuides } from "@/lib/guideReleaseHoldback";

const published = withoutHeldBackGuides(koGuideCards);
const hubs = GUIDE_CATEGORY_HUBS.map((h) => ({ slug: h.slug, title: h.title, count: published.filter((g) => g.category === h.categoryId).length }));
const render = (p: string | null) => {
  nav.pathname = p;
  return renderToStaticMarkup(createElement(GuideIndexHubLinks, { hubs }));
};

describe("주제별 가이드 허브 링크 (RL-52 MI-14)", () => {
  it("/guides 에서 허브 7곳을 보류 가이드를 뺀 편수와 함께 SSR 로 낸다", () => {
    const html = render("/guides");
    expect(hubs).toHaveLength(7);
    for (const h of hubs) {
      expect(h.count).toBeGreaterThan(0);
      expect(html).toContain(`href="/guides/category/${h.slug}"`);
      expect(html).toContain(`>${h.count}편</span>`);
    }
    expect(html).toContain('data-msy-module="guides-hub-links"');
    expect(html).toContain("주제별 가이드 허브");
    expect(render("/guides/")).toBe(html);
  });

  it.each(["/guides/salary-guide-2026", "/guides/category/tax", "/en/guides", "/", null])("%s 에서는 렌더하지 않는다", (p) => {
    expect(render(p)).toBe("");
  });

  it("허브가 없으면 빈 출력, 광고·JSON-LD 없음", () => {
    nav.pathname = "/guides";
    expect(renderToStaticMarkup(createElement(GuideIndexHubLinks, { hubs: [] }))).toBe("");
    expect(render("/guides")).not.toMatch(/ad-container|adsbygoogle|application\/ld\+json/);
  });

  it("layout 이 모든 /guides/* 쪽 RSC 에 싣는 props 는 1KB 미만(허브 7곳 slug·title·count)", () => {
    const bytes = Buffer.byteLength(JSON.stringify(hubs));
    expect(bytes).toBeLessThan(1024);
  });
});
