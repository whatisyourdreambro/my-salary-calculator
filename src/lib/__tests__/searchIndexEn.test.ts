import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it, expect } from "vitest";
import { englishSearchIndex, searchEnglishEntries } from "../searchIndexEn";
import { enGuideCards } from "../guidesData";
import { EN_GUIDE_SLUGS } from "../enGuideSlugs";
import { ENGLISH_TOOLS } from "../englishTools";

/** 고정 쪽은 page.tsx 파일, 가이드·도구는 [slug] 라우트가 만드는 슬러그 목록으로 확인한다 */
function routeExists(href: string): boolean {
  const [, kind, slug] = href.match(/^\/en\/(guides|tools)\/([^/]+)$/) ?? [];
  if (kind === "guides") return EN_GUIDE_SLUGS.has(slug);
  if (kind === "tools") return ENGLISH_TOOLS.some(tool => tool.slug === slug);
  return existsSync(resolve(process.cwd(), "src/app", href.slice(1), "page.tsx"));
}

describe("English site search", () => {
  it("only offers actual English routes and keeps every English guide discoverable", () => {
    expect(new Set(englishSearchIndex.map(entry => entry.href)).size).toBe(englishSearchIndex.length);
    expect(englishSearchIndex.every(entry => entry.href === "/en" || entry.href.startsWith("/en/"))).toBe(true);
    expect(englishSearchIndex.filter(entry => !routeExists(entry.href)).map(entry => entry.href)).toEqual([]);
    expect(enGuideCards.length).toBeGreaterThan(0);
    for (const guide of enGuideCards) expect(englishSearchIndex.some(entry => entry.href === `/en/guides/${guide.slug}`)).toBe(true);
  });
  it("finds the intended task with mixed case and whitespace", () => {
    expect(searchEnglishEntries("  FOREIGN   tax ")[0].href).toBe("/en/flat-tax");
    expect(searchEnglishEntries("currency")[0].href).toBe("/en/salary-converter");
    expect(searchEnglishEntries("privacy")[0].href).toBe("/en/privacy");
  });
  it("does not invent a translation when no English result matches", () => {
    expect(searchEnglishEntries("zznonexistentzz")).toEqual([]);
    expect(searchEnglishEntries(" ")).toEqual([]);
    expect(searchEnglishEntries("salary", 0)).toEqual([]);
    expect(searchEnglishEntries("salary", 2)).toHaveLength(2);
  });
});
