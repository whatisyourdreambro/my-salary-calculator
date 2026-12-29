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

/** 같은 날 고친 글이 여럿일 때 먼저 보일 순서 — 지금 철에 찾는 글부터(연말정산 간소화, 성과급, 연봉협상). 나머지는 주소 순서다.
 *  /guides 첫 여섯 장은 첫 광고 위라, 순서를 바꾸면 320~1442px 모든 폭에서 광고 자리를 다시 잰다(docs/ad-experiments.md 2026-12-27). */
const SAME_DAY_FIRST: readonly string[] = [
  "hometax-year-end-preview-2026", "lg-hyundai-posco-bonus-2026", "samsung-opi-forecast-2027", "year-end-tax-2026",
  "salary-negotiation-secret", "salary-negotiation-real-scripts-2026",
];
const sameDayOrder = (slug: string) => (SAME_DAY_FIRST.indexOf(slug) + 1 || SAME_DAY_FIRST.length + 1);

/** /guides 목록의 순서 — 최신순이고, 같은 날이면 위 순서가 먼저다 */
export function compareGuideListOrder(a: DatedGuide, b: DatedGuide): number {
  return getGuideModifiedDate(b).localeCompare(getGuideModifiedDate(a)) || sameDayOrder(a.slug) - sameDayOrder(b.slug) || a.slug.localeCompare(b.slug);
}

/** 관련 글·계산기 보충 카드의 순서 — 여기에는 철 순서를 넣지 않는다(카드가 바뀌면 그 쪽들의 광고 자리가 움직인다 — calcGuideFallbackPin.test.ts) */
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
    : compareGuideListOrder(a, b));

export function readGuideSearchQuery(params: Pick<URLSearchParams, "get">): string {
  return (params.get("q") ?? "").trim();
}

export function guideSearchHref(query: string, lang: "ko" | "en" = "ko"): string {
  const path = lang === "en" ? "/en/guides" : "/guides";
  const value = query.trim();
  return value ? `${path}?${new URLSearchParams({ q: value })}` : path;
}
