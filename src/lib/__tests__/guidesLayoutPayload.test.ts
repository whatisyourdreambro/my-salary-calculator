// 가이드 보강(guideSupplements) 크기 게이트 — 항목마다 상한 (2026-09-30 WP-01 PC-04, 2026-12-25 WP-08 에서 바꿈)
// 전에는 guides/layout.tsx 가 맵 전체(64,735B)를 클라이언트로 넘겨 모든 가이드 쪽이 함께 싣고 갔고, 이 파일은 합계를 막았다.
// 지금은 병렬 라우트 src/app/guides/@below/[slug] 가 그 글의 항목 하나만 그린다 — 그래서 합계가 아니라 항목당 상한을 본다.
// 쪽 전체 크기는 빌드 뒤 npm run verify:payload 가 본다.
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { GUIDE_CONTENT_REVISED_PAY_STATS } from "@/lib/guideContentRevisions.payStats";
import { guideSupplements } from "@/lib/guides/supplements";
import { koGuideCards } from "@/lib/guidesData";
import { fitPhoneTables } from "@/lib/phoneTables";
import { readingMarks } from "@/lib/readingMarks";
import GuideBelow from "@/app/guides/@below/[slug]/page";

/** 항목 하나의 상한 (2026-12-25 최대 nurse-salary) */
const ITEM_LIMIT = 12_000;
/**
 * 회사·은행·업종 표가 곧 답인 연봉 통계 세 편(2026-12-26)의 상한. 본문은 광고 높이 때문에 늘릴 수 없어 긴 표가 모두 여기 있다.
 * 같은 태그가 되풀이되어 압축하면 한 편에 2.8~4.1KB 다.
 */
const TABLE_ITEM_LIMIT = 18_000;
const limitOf = (slug: string) => (slug in GUIDE_CONTENT_REVISED_PAY_STATS ? TABLE_ITEM_LIMIT : ITEM_LIMIT);

const render = async (slug: string) =>
  renderToStaticMarkup(createElement("div", null, await GuideBelow({ params: Promise.resolve({ slug }) })));

describe("가이드 보강 — 쪽마다 자기 항목만", () => {
  it("layout 은 보강 자료를 import 하지 않고 {below} 자리만 둔다", () => {
    const layout = readFileSync("src/app/guides/layout.tsx", "utf8");
    expect(layout).not.toMatch(/from "@\/lib\/guides\/supplements/);
    expect(layout.match(/^\s*\{below\}\s*$/gm)).toHaveLength(1);
  });

  it("GuideSupplement 는 서버 컴포넌트다(보강 문장이 브라우저 코드에 들어가지 않는다)", () => {
    expect(readFileSync("src/components/GuideSupplement.tsx", "utf8")).not.toMatch(/^["']use client["']/m);
  });

  it.each(Object.entries(guideSupplements))(`%s: ${ITEM_LIMIT.toLocaleString("en-US")}B(표가 답인 글은 ${TABLE_ITEM_LIMIT.toLocaleString("en-US")}B) 이하`, (slug, html) => {
    expect(Buffer.byteLength(html)).toBeLessThanOrEqual(limitOf(slug));
  });

  it("항목이 있는 글은 그 항목 하나만, 없는 글은 아무것도 그리지 않는다", async () => {
    let empty = 0;
    for (const { slug } of koGuideCards) {
      const html = await render(slug);
      const item = guideSupplements[slug];
      if (!item) {
        empty += 1;
        expect(html, slug).toBe("<div></div>");
        continue;
      }
      expect(html.startsWith('<div><section data-msy-module="guide-supplement" aria-label="추가로 확인할 내용"'), slug).toBe(true);
      // 표에 다는 휴대폰용 클래스(phoneTables)와 형광펜·막대 표시(readingMarks)만 다르다 — 글자는 그대로다(readingMarks.test.ts)
      expect(html.endsWith(`>${readingMarks(fitPhoneTables(item, 32))}</div></section></div>`), slug).toBe(true);
    }
    expect(empty).toBeGreaterThan(100);
  }, 20_000);
});
