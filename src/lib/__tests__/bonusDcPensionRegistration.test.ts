// /calc/bonus-dc-pension 등재 (2026-12-26) — 헤더 검색·사이트맵·URL 원장·관련 계산기·이어서 볼 내용에 싣고,
// 이 쪽으로 오는 링크는 다른 쪽의 마지막 광고 아래에만 둔다. /calc 목록·다른 쪽의 추천 카드·성과급 허브(23종 문구)는 그대로다.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/calc/bonus-dc-pension" }));

import { ROUTE_OVERRIDES, staticRouteLastModified } from "@/app/sitemap";
import { CALC_AFTER_ADS_GROUPS } from "@/components/CalcAfterAdsLink";
import LinksView from "@/components/calc-after/LinksView";
import { CALC_AFTER_ADS_LINKS, calcAfterAdsLinkFor } from "@/components/calc-after/all";
import { NEW_PAGES_PUBLISHED } from "@/config/siteDates";
import { BONUS_CALCS } from "@/data/bonusCalcHub";
import { CALC_TO_GUIDES, STATIC_CALC_CARDS } from "@/lib/crossLink";
import { guideSupplements } from "@/lib/guides/supplements";
import { getRelatedCalculators } from "@/lib/relatedCalculators";
import { getDedicatedCalculatorEntries, searchEntries, searchIndex } from "@/lib/searchIndex";
import { getTopicNextSteps, TOPIC_NEXT_STEPS } from "@/lib/topicNextSteps";

const HREF = "/calc/bonus-dc-pension";
const read = (file: string) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const ledger = JSON.parse(read("scripts/url-ledger.snapshot.json")) as { sitemap: string[] };

function staticRoutes(dir = "src/app", segments: string[] = []): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory() || /^[_[@]/.test(entry.name) || entry.name === "api") continue;
    out.push(...staticRoutes(`${dir}/${entry.name}`, entry.name.startsWith("(") ? segments : [...segments, entry.name]));
  }
  if (existsSync(`${dir}/page.tsx`)) out.push(`/${segments.join("/")}`);
  return out;
}

describe("헤더 검색", () => {
  it("한 번만 싣고, 사람들이 치는 말로 첫 결과가 된다", () => {
    expect(searchIndex.filter((entry) => entry.href === HREF)).toHaveLength(1);
    for (const query of ["성과급 dc", "성과급dc", "성과급dc형", "경영성과급dc", "성과급 퇴직연금", "성과급퇴직연금", "경영성과급 dc", "성과급 DC형", "퇴직연금 성과급"]) {
      expect(searchEntries(query)[0]?.href, query).toBe(HREF);
    }
    // 다른 뜻으로 찾는 말은 원래 쪽이 먼저다
    expect(searchEntries("하이닉스 성과급")[0].href).toBe("/calc/sk-hynix-bonus");
    expect(searchEntries("현대차 성과급")[0].href).toBe("/calc/hyundai-bonus");
    expect(searchEntries("성과급 퇴직금")[0].href).toBe("/guides/bonus-retire-impact-severance-2026");
    for (const query of ["퇴직연금", "DC형 퇴직연금", "dc형"]) expect(searchEntries(query)[0].href, query).not.toBe(HREF);
  });

  it("/calc 목록에는 넣지 않는다 — 카드가 늘면 그 쪽 광고가 내려간다", () => {
    expect(getDedicatedCalculatorEntries().some((entry) => entry.href === HREF)).toBe(false);
  });
});

describe("사이트맵과 URL 원장", () => {
  it("정적 목록에 한 번, 처음 낸 날, 콘텐츠 검토 원장과 URL 원장에 기록", () => {
    expect(read("src/app/sitemap.ts").match(/^ '\/calc\/bonus-dc-pension',$/gm)).toHaveLength(1);
    // 한국 자정. '이어서 확인할 내용' 상자 때문에 걸리는 링크 검토일(10/19)보다 늦어야 그날로 나간다
    expect(ROUTE_OVERRIDES[HREF].lastModified).toEqual(new Date(`${NEW_PAGES_PUBLISHED}T00:00:00+09:00`));
    expect(staticRouteLastModified(HREF)).toEqual(ROUTE_OVERRIDES[HREF].lastModified);
    const reviews = JSON.parse(read("scripts/sitemap-content-reviews.json")) as { routes: Record<string, { contentDate: string; files: string[] }> };
    expect(reviews.routes[HREF].contentDate).toBe(NEW_PAGES_PUBLISHED);
    for (const file of ["article.ts", "Client.tsx", "page.tsx"]) expect(reviews.routes[HREF].files).toContain(`src/app${HREF}/${file}`);
    expect(reviews.routes[HREF].files).toContain("src/lib/bonusDcPension.ts");
    expect(ledger.sitemap.filter((path) => path === HREF)).toHaveLength(1);
    expect(ledger.sitemap).toEqual([...ledger.sitemap].sort());
  });
});

describe("이 쪽에서 나가는 추천", () => {
  it("관련 계산기 네 장과 '이어서 확인할 내용' 세 줄이 서로 겹치지 않고 모두 있는 쪽이다", () => {
    const cards = getRelatedCalculators(HREF).map((item) => item.path);
    expect(cards).toEqual(["/calc/bonus-calculators", "/calc/severance-vs-pension", "/tools/finance/severance", "/tools/finance/irp"]);
    const next = getTopicNextSteps(HREF);
    expect(next.map((item) => item.href)).toEqual(["/retirement-pension-2026", "/calc/sk-hynix-bonus", "/year-end-tax-2027"]);
    for (const item of next) expect(item.title && item.description.length > 20, item.href).toBe(true);
    expect(next.filter((item) => cards.includes(item.href))).toEqual([]);
    for (const href of [...cards, ...next.map((item) => item.href)]) expect(ledger.sitemap, href).toContain(href);
  });

  it("다른 쪽의 관련 계산기 카드는 그대로다", () => {
    const routes = staticRoutes();
    expect(routes.length).toBeGreaterThan(150);
    for (const route of routes) {
      if (route !== HREF) expect(getRelatedCalculators(route, 8).some((item) => item.path === HREF), route).toBe(false);
    }
    for (const [route, hrefs] of Object.entries(TOPIC_NEXT_STEPS)) expect(hrefs, route).not.toContain(HREF);
  });
});

describe("이 쪽으로 오는 링크는 마지막 광고 아래에만", () => {
  it("SK하이닉스·현대차 성과급, 퇴직금 비교 계산기: 마지막 광고 아래 링크 줄 하나씩", () => {
    const from = [...CALC_AFTER_ADS_LINKS].filter(([, items]) => items.some((item) => item.href === HREF)).map(([path]) => path);
    expect(new Set(from)).toEqual(new Set(["/calc/sk-hynix-bonus", "/calc/hyundai-bonus", "/calc/severance-vs-pension"]));
    for (const path of from) {
      // 화면은 글을 묶음으로 나눠 그 쪽에서만 받는다(next/dynamic, 2026-12-27) — 여기서는 같은 그림(LinksView)에 글을 바로 넣어 본다.
      // 그 쪽이 묶음에 올라 있는지도 함께 본다(글과 묶음이 어긋나는지는 calcAfterSlots.test.ts).
      expect(CALC_AFTER_ADS_GROUPS[path.slice("/calc/".length)], path).toBeTruthy();
      const html = renderToStaticMarkup(createElement(LinksView, { links: calcAfterAdsLinkFor(path) }));
      expect(html.split(`href="${HREF}"`), path).toHaveLength(2);
      expect(html).toContain("성과급 퇴직연금(DC) 계산기</a>");
      // 쪽 소스에는 넣지 않는다 — page.tsx 는 calc/layout 의 광고 위다
      for (const file of ["page.tsx", "Client.tsx"]) expect(read(`src/app${path}/${file}`), `${path}/${file}`).not.toContain(HREF);
    }
  });

  it("상여금 세금 가이드: 광고 아래 보강 한 줄, 본문은 그대로", () => {
    const html = guideSupplements["bonus-tax-rate"];
    expect(html.trim()).toMatch(/^<p>[^<]+<a href="\/calc\/bonus-dc-pension">성과급 퇴직연금\(DC\) 계산기<\/a>[^<]+<\/p>$/);
    expect(read("src/lib/guides/legacy-rewrite-2.ts")).not.toContain(HREF);
  });

  it("가이드의 관련 계산기 자리(광고 위)와 성과급 허브 목록에는 넣지 않는다", () => {
    expect(STATIC_CALC_CARDS["bonus-dc-pension"]).toMatchObject({ slug: "bonus-dc-pension", title: "성과급 퇴직연금(DC) 계산기" });
    expect(CALC_TO_GUIDES["bonus-dc-pension"]).toBeUndefined();
    expect(BONUS_CALCS.some((calc) => `/calc/${calc.slug}` === HREF)).toBe(false);
  });
});
