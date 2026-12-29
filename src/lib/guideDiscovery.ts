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

/**
 * 2027년으로 넘기며 연도 꼬리표를 바꾼 글. 관련 글 점수에서는 종전 꼬리표(2026)로 본다 —
 * 일곱 편의 꼬리표만 바뀌어도 67편의 관련 글 카드가 다른 글로 바뀌고, 카드 글자 수가 달라져 아래 광고가 내려갔다(새해 판 측정, 2026-12-25).
 */
const YEAR_TAG_ROLLED: ReadonlySet<string> = new Set([
  "coupang-fulfillment-night-pay-2026",
  "four-major-insurance-complete",
  "minimum-wage-2026",
  "minimum-wage-impact-2026",
  "national-pension-strategy-2026",
  "salary-guide-2026",
  "unemployment-benefits-complete",
]);
export const relationTags = (slug: string, tags: readonly string[]): string[] =>
  YEAR_TAG_ROLLED.has(slug) ? tags.map((tag) => tag.replace("2027", "2026")) : [...tags];

export function rankRelatedGuides<T extends SearchableGuide>(
  guides: readonly T[],
  { currentSlug, category, tags = [] }: {
    currentSlug: string;
    category?: string;
    tags?: string[];
  },
): T[] {
  const currentTags = new Set(relationTags(currentSlug, tags).map((tag) => tag.toLocaleLowerCase()));
  const score = (guide: T) =>
    (guide.category === category ? 10 : 0) +
    relationTags(guide.slug, guide.tags).filter((tag) => currentTags.has(tag.toLocaleLowerCase())).length * 3;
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
