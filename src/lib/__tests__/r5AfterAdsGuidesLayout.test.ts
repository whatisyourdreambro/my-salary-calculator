// R5 AFTERADS (2026-11-18, RL-52 마운트) — guides/layout.tsx 에서 GuideIndexHubLinks 의 자리와 편수 파생을 고정한다.
// PageFooterAds(마지막 광고) → GuideSupplement → AutoShareSection → GuideIndexHubLinks. 이 커밋 하나를 되돌리면 /guides 에서 블록이 빠진다.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { GUIDE_CATEGORY_HUBS } from "@/lib/guideCategories";
import { koGuideCards } from "@/lib/guidesData";
import { withoutHeldBackGuides } from "@/lib/guideReleaseHoldback";

const layout = fs.readFileSync(path.join(process.cwd(), "src/app/guides/layout.tsx"), "utf8");
const code = layout.replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/^\s*\/\/.*$/gm, "");
const at = (s: string) => code.indexOf(s);

describe("guides/layout — GuideIndexHubLinks 자리 (RL-52)", () => {
  it("모든 광고·보강·공유 뒤 맨 끝에 한 번", () => {
    expect(code.match(/<GuideIndexHubLinks /g)).toHaveLength(1);
    expect(at("<PageFooterAds")).toBeGreaterThan(-1);
    expect(at("<PageFooterAds")).toBeLessThan(at("<GuideSupplement"));
    expect(at("<GuideSupplement")).toBeLessThan(at("<AutoShareSection"));
    expect(at("<AutoShareSection")).toBeLessThan(at("<GuideIndexHubLinks"));
    expect(code.slice(at("<GuideIndexHubLinks")).replace(/\s+/g, "")).toMatch(/^<GuideIndexHubLinkshubs=\{GUIDE_INDEX_HUBS\}\/><\/>/);
    // 보강 맵 게이트(guidesLayoutPayload.test.ts)의 전제는 그대로
    expect(layout).toMatch(/<GuideSupplement\s+map=\{guideSupplements\}/);
  });

  it("편수는 보류 가이드를 뺀 목록에서 파생하고, 허브 쪽 목록 수와 같다", () => {
    expect(layout).toContain("const PUBLISHED_KO_GUIDES = withoutHeldBackGuides(koGuideCards);");
    expect(layout).toContain("PUBLISHED_KO_GUIDES.filter((g) => g.category === hub.categoryId).length");
    const pub = withoutHeldBackGuides(koGuideCards);
    for (const h of GUIDE_CATEGORY_HUBS) {
      const n = pub.filter((g) => g.category === h.categoryId).length;
      expect(n, h.slug).toBeGreaterThan(0);
    }
    // 카테고리 허브 쪽도 같은 보류 필터를 쓴다(편수와 목록이 어긋나지 않게)
    const hubPage = fs.readFileSync(path.join(process.cwd(), "src/app/guides/category/[slug]/page.tsx"), "utf8");
    expect(hubPage).toContain("withoutHeldBackGuides(allKoGuideCards)");
  });
});
