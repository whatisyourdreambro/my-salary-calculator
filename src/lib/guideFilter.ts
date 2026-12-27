// 가이드 목록을 고르고 늘어놓는 규칙 가운데 목록 화면이 늘 쓰는 것만 (2026-12-27 guideDiscovery.ts 에서 나눔) — 순수 함수.
// 낱말로 나눠 찾기(searchMatch.ts)와 치는 도중의 한글 찾기(listTools.ts)는 곧이곧대로 맞는 글이 없을 때만 필요해서 따로 받는다.
import { getGuideModifiedDate } from "./guideDates";

export type GuideSortOrder = "latest" | "oldest";

export type DatedGuide = { slug: string; publishedDate: string; modifiedDate?: string };
export type SearchableGuide = DatedGuide & {
  title: string;
  description: string;
  category: string;
  tags: string[];
};

export function compareGuideDates(a: DatedGuide, b: DatedGuide): number {
  return getGuideModifiedDate(b).localeCompare(getGuideModifiedDate(a)) || a.slug.localeCompare(b.slug);
}

/** 제목·설명·태그에 친 글이 그대로 있는 글(대소문자만 가리지 않는다). 광고 자리와 묶인 규칙이라 바꾸지 않는다 — r4GuideListParity.test.ts */
export function directGuides<T extends SearchableGuide>(guides: readonly T[], query = "", category = "all"): T[] {
  const normalized = query.trim().toLocaleLowerCase();
  return guides.filter((guide) => (category === "all" || guide.category === category) &&
    (!normalized || [guide.title, guide.description, ...guide.tags].some((value) => value.toLocaleLowerCase().includes(normalized))));
}

export const sortGuides = <T extends DatedGuide>(guides: readonly T[], order: GuideSortOrder = "latest"): T[] =>
  [...guides].sort((a, b) => order === "oldest"
    ? getGuideModifiedDate(a).localeCompare(getGuideModifiedDate(b)) || a.slug.localeCompare(b.slug)
    : compareGuideDates(a, b));

export function readGuideSearchQuery(params: Pick<URLSearchParams, "get">): string {
  return (params.get("q") ?? "").trim();
}

export function guideSearchHref(query: string, lang: "ko" | "en" = "ko"): string {
  const path = lang === "en" ? "/en/guides" : "/guides";
  const value = query.trim();
  return value ? `${path}?${new URLSearchParams({ q: value })}` : path;
}
