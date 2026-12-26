// R5 AFTERADS (2026-11-18, RL-52 재착지 — 10월 03c4cf6e0 MI-15) — 주제 허브 3곳의 '새로 추가된 계산기·안내' 블록.
// - /hub/tax-saving(6)·career(8, 2026-12-26 연봉 통계 가이드 세 편을 앞에 더함)·insurance(3) 에만, 마지막 광고(MultiplexAd)·공유 뒤, TopicNextSteps 앞.
// - 목적지는 실재 라우트·URL 원장 사이트맵, 같은 허브의 섹션 링크·TopicNextSteps 상자와 겹치지 않는다(10월 real-estate 항목은 뺐다).
import fs from "node:fs";
import path from "node:path";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const nav = vi.hoisted(() => ({ pathname: "/hub/tax-saving" as string | null }));
vi.mock("next/navigation", () => ({
  usePathname: () => nav.pathname,
  permanentRedirect: () => {
    throw new Error("redirect");
  },
}));
vi.mock("@/components/AppLink", () => ({
  default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children),
}));
vi.mock("@/components/AdPlacement", () => {
  const ad = (name: string) => {
    const MockAd = () => createElement("div", { "data-test-ad": name });
    MockAd.displayName = `MockAd(${name})`;
    return MockAd;
  };
  return { HomeTopAd: ad("home-top"), InArticleAd: ad("in-article"), GuideMidAd: ad("guide-mid"), CalcResultAd: ad("calc-result"), MultiplexAd: ad("multiplex") };
});
vi.mock("@/components/CoupangBanner", () => ({ default: () => createElement("div", { "data-test-ad": "coupang" }) }));
vi.mock("@/components/ShareSection", () => ({ default: () => createElement("div", { "data-test-share": "1" }) }));
vi.mock("@/components/Breadcrumbs", () => ({ default: () => null }));

import HubPage from "@/app/hub/[id]/page";
import { hubs } from "@/lib/hubs";
import { TOPIC_NEXT_STEPS } from "@/lib/topicNextSteps";

const ROOT = process.cwd();
const EXPECTED: Record<string, string[]> = {
  "tax-saving": ["/guides/hometax-year-end-preview-2026", "/calc/dual-income-year-end", "/calc/dependent-check", "/calc/child-deduction", "/donation-tax-credit-2026", "/calc/smb-income-tax-break"],
  career: ["/guides/big-corp-vs-mid-2026", "/guides/career-change-mid-level", "/guides/industry-best-jobs-2026", "/calc/civil-servant-net-pay", "/calc/ordinary-wage", "/calc/annual-leave-days", "/calc/offer-compare", "/calc/voluntary-retirement"],
  insurance: ["/social-insurance-rates-2027", "/calc/pension-hike-2027", "/health-insurance-dependent"],
};

async function renderHub(id: string): Promise<string> {
  nav.pathname = `/hub/${id}`;
  const page = HubPage as unknown as (p: { params: Promise<{ id: string }> }) => Promise<ReactNode>;
  return renderToStaticMarkup((await page({ params: Promise.resolve({ id }) })) as React.ReactElement);
}

describe("주제 허브 새로 추가된 계산기·안내 (RL-52 MI-15)", () => {
  it("대상 3곳에 6·8·3개, 나머지 허브에는 없다", () => {
    for (const h of hubs) {
      expect((h.afterAdsLinks ?? []).map((l) => l.href), h.id).toEqual(EXPECTED[h.id] ?? []);
    }
  });

  it("목적지는 실재 라우트·원장 사이트맵이고, 같은 허브의 섹션 링크·TopicNextSteps 상자와 겹치지 않는다", () => {
    const ledger = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/url-ledger.snapshot.json"), "utf8")) as { sitemap: string[] };
    for (const h of hubs) {
      const sectionHrefs = new Set(h.sections.flatMap((s) => s.links.map((l) => l.href)));
      const boxed = new Set(TOPIC_NEXT_STEPS[`/hub/${h.id}`] ?? []);
      for (const l of h.afterAdsLinks ?? []) {
        // 가이드는 동적 라우트 하나로 만들어진다(슬러그 실재 여부는 아래 원장 사이트맵 검사가 본다)
        const page = l.href.startsWith("/guides/") ? "src/app/guides/[slug]/page.tsx" : `src/app${l.href}/page.tsx`;
        expect(fs.existsSync(path.join(ROOT, page)), l.href).toBe(true);
        expect(ledger.sitemap, l.href).toContain(l.href);
        expect(sectionHrefs.has(l.href), `${h.id} 섹션 ${l.href}`).toBe(false);
        expect(boxed.has(l.href), `${h.id} TopicNextSteps ${l.href}`).toBe(false);
        expect(l.desc.length).toBeGreaterThan(0);
      }
    }
    // 오늘 /hub/tax-saving 의 TopicNextSteps 상자가 /year-end-tax-2027 을 보여 주므로 10월 첫 항목은 빠졌다
    expect(TOPIC_NEXT_STEPS["/hub/tax-saving"]).toContain("/year-end-tax-2027");
    expect(hubs.find((h) => h.id === "tax-saving")!.afterAdsLinks!.map((l) => l.href)).not.toContain("/year-end-tax-2027");
    // 10월 real-estate 항목(/calc/bonus-home-plan)은 TopicNextSteps 가 이미 링크해 넣지 않는다
    expect(hubs.find((h) => h.id === "real-estate")!.afterAdsLinks).toBeUndefined();
  });

  it("R5 규칙 6: 블록 문구에 정부안·국회 통과·올해가 마지막이 없다", () => {
    const text = JSON.stringify(hubs.map((h) => h.afterAdsLinks ?? [])) + "새로 추가된 계산기·안내";
    for (const word of ["정부안", "국회 통과", "올해가 마지막"]) expect(text, word).not.toContain(word);
  });

  it.each(Object.keys(EXPECTED))("/hub/%s — MultiplexAd·공유 뒤, TopicNextSteps 앞이고 광고 목록·순서는 그대로", async (id) => {
    const html = await renderHub(id);
    const at = html.indexOf('data-msy-module="hub-after-ads"');
    expect(at).toBeGreaterThan(html.lastIndexOf('data-test-ad="multiplex"'));
    expect(at).toBeGreaterThan(html.indexOf('data-test-share="1"'));
    expect([...html.matchAll(/data-test-ad="([^"]+)"/g)].map((m) => m[1])).toEqual(["home-top", "calc-result", "in-article", "guide-mid", "coupang", "multiplex"]);
    const topic = html.indexOf('data-msy-module="topic-next-steps"');
    // TopicNextSteps 상자가 있는 허브에서만 순서를 본다 — 있어야 할 상자가 빠지면 여기서 걸린다
    expect(topic > -1).toBe((TOPIC_NEXT_STEPS[`/hub/${id}`] ?? []).length > 0);
    if (topic > -1) expect(at).toBeLessThan(topic);
    const block = html.slice(at);
    expect(block).toContain("새로 추가된 계산기·안내");
    for (const href of EXPECTED[id]) expect(block).toContain(`href="${href}"`);
  });

  it.each(["fire", "invest", "real-estate", "business", "daily-life"])("/hub/%s 에는 블록이 없다", async (id) => {
    expect(await renderHub(id)).not.toContain("hub-after-ads");
  });
});
