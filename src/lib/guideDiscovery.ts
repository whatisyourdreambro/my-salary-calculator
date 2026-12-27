// 가이드 탐색 기준: 목록은 실제 수정일(없으면 발행일), 관련 글은 주제·태그 다음 날짜.
// 출처와 집계 기간이 없는 legacy views 값은 표시·추천에 사용하지 않는다.
// 목록 화면이 늘 쓰는 규칙은 guideFilter.ts 에 있고 여기서 그대로 내보낸다(2026-12-27).
import { compareGuideDates, directGuides, readGuideSearchQuery, sortGuides, type GuideSortOrder, type SearchableGuide } from "./guideFilter";
import { matchesSearch } from "./searchMatch";

export { compareGuideDates, compareGuideListOrder, guideSearchHref, readGuideSearchQuery, type GuideSortOrder } from "./guideFilter";

export function filterAndSortGuides<T extends SearchableGuide>(
  guides: readonly T[],
  { query = "", category = "all", order = "latest" }: {
    query?: string;
    category?: string;
    order?: GuideSortOrder;
  } = {},
): T[] {
  const found = directGuides(guides, query, category);
  // 태그 링크(/guides?q=…)의 결과 수는 광고 자리와 묶여 있어 그대로 두고(r4GuideListParity.test.ts), 한 편도 없을 때만 낱말로 나눠 찾는다.
  return sortGuides(found.length > 0 ? found : directGuides(guides, "", category).filter((guide) =>
    matchesSearch(query, [guide.title, guide.description, ...guide.tags])), order);
}

export function rankRelatedGuides<T extends SearchableGuide>(
  guides: readonly T[],
  { currentSlug, category, tags = [] }: {
    currentSlug: string;
    category?: string;
    tags?: string[];
  },
): T[] {
  const currentTags = new Set(tags.map((tag) => tag.toLocaleLowerCase()));
  const score = (guide: T) =>
    (guide.category === category ? 10 : 0) +
    guide.tags.filter((tag) => currentTags.has(tag.toLocaleLowerCase())).length * 3;
  return guides.filter((guide) => guide.slug !== currentSlug)
    .sort((a, b) => score(b) - score(a) || compareGuideDates(a, b));
}

export function isGuideSearchVariant(
  pathname: string,
  params: Pick<URLSearchParams, "get">,
): boolean {
  const path = pathname.replace(/\/$/, "");
  return (path === "/guides" || path === "/en/guides") &&
    readGuideSearchQuery(params).length > 0;
}
