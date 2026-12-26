// R5 AFTERADS (2026-11-18, RL-29 마운트) — calc/layout.tsx 에서 CalcAfterAdsLink 의 자리를 고정한다.
// 광고 블록(InArticleAd·쿠팡·HomeTopAd) → 공유 fallback → FloatingShareBar → CalcNewsNote → CalcAfterAdsLink → TopicNextSteps →
// EditorialTrustNoteFromPath 순서. 이 커밋 하나를 되돌리면 /calc 전 페이지에서 블록이 빠진다(마운트만 이 파일에 있다).
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const layout = fs.readFileSync(path.join(process.cwd(), "src/app/calc/layout.tsx"), "utf8");
const code = layout.replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/^\s*\/\/.*$/gm, "");
const at = (s: string) => code.indexOf(s);

describe("calc/layout — CalcAfterAdsLink 자리 (RL-29)", () => {
  it("한 번만 마운트되고 모든 광고·공유·보도 요약 뒤, TopicNextSteps 앞이다", () => {
    expect(code.match(/<CalcAfterAdsLink \/>/g)).toHaveLength(1);
    for (const before of ["<InArticleAd />", "<CoupangBanner", "<HomeTopAd />", "<AutoShareSection", "<FloatingShareBar />", "<CalcNewsNote />"]) {
      expect(at(before), before).toBeGreaterThan(-1);
      expect(at(before), before).toBeLessThan(at("<CalcAfterAdsLink />"));
    }
    expect(at("<CalcAfterAdsLink />")).toBeLessThan(at("<TopicNextSteps />"));
    expect(at("<TopicNextSteps />")).toBeLessThan(at("<EditorialTrustNoteFromPath"));
    // CalcNewsNote 다음은 그 상자를 대신하는 글(CalcArticle, 2026-12-26 — 없는 경로는 null), 그 다음이 CalcAfterAdsLink·TopicNextSteps
    expect(code.slice(at("<CalcNewsNote />")).replace(/\s+/g, "")).toMatch(
      /^<CalcNewsNote\/><CalcArticle\/><CalcAfterAdsLink\/><TopicNextSteps\/><EditorialTrustNoteFromPath[^>]*\/><\/>/,
    );
  });

  it("layout 은 장문 본문 데이터·컴포넌트를 직접 import 하지 않는다(본문은 CalcAfterAdsLink 의 next/dynamic 청크)", () => {
    expect(layout).toContain('import CalcAfterAdsLink from "@/components/CalcAfterAdsLink";');
    expect(layout).not.toContain("CalcAfterAdsBody");
    expect(layout).not.toContain("afterAdsBodies");
  });
});
