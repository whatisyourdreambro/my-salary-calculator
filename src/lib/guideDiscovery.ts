// 가이드 탐색 기준: 목록은 실제 수정일(없으면 발행일), 관련 글은 주제·태그 다음 날짜.
// 출처와 집계 기간이 없는 legacy views 값은 표시·추천에 사용하지 않는다.
import { getGuideModifiedDate } from "./guideDates";
import { matchesSearch } from "./searchMatch";

export type GuideSortOrder = "latest" | "oldest";

type DatedGuide = { slug: string; publishedDate: string; modifiedDate?: string };
type SearchableGuide = DatedGuide & {
  title: string;
  description: string;
  category: string;
  tags: string[];
};

export function compareGuideDates(a: DatedGuide, b: DatedGuide): number {
  return getGuideModifiedDate(b).localeCompare(getGuideModifiedDate(a)) || a.slug.localeCompare(b.slug);
}

export function filterAndSortGuides<T extends SearchableGuide>(
  guides: readonly T[],
  { query = "", category = "all", order = "latest" }: {
    query?: string;
    category?: string;
    order?: GuideSortOrder;
  } = {},
): T[] {
  const normalized = query.trim().toLocaleLowerCase();
  const inCategory = guides.filter((guide) => category === "all" || guide.category === category);
  const found = inCategory.filter((guide) =>
    !normalized || [guide.title, guide.description, ...guide.tags]
      .some((value) => value.toLocaleLowerCase().includes(normalized)));
  // 태그 링크(/guides?q=…)의 결과 수는 광고 자리와 묶여 있어 그대로 두고(r4GuideListParity.test.ts), 한 편도 없을 때만 낱말로 나눠 찾는다.
  return (found.length > 0 ? found : inCategory.filter((guide) =>
    matchesSearch(query, [guide.title, guide.description, ...guide.tags]))
  ).sort((a, b) => order === "oldest"
    ? getGuideModifiedDate(a).localeCompare(getGuideModifiedDate(b)) || a.slug.localeCompare(b.slug)
    : compareGuideDates(a, b));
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

export function readGuideSearchQuery(params: Pick<URLSearchParams, "get">): string {
  return (params.get("q") ?? "").trim();
}

export function isGuideSearchVariant(
  pathname: string,
  params: Pick<URLSearchParams, "get">,
): boolean {
  const path = pathname.replace(/\/$/, "");
  return (path === "/guides" || path === "/en/guides") &&
    readGuideSearchQuery(params).length > 0;
}

export function guideSearchHref(query: string, lang: "ko" | "en" = "ko"): string {
  const path = lang === "en" ? "/en/guides" : "/guides";
  const value = query.trim();
  return value ? `${path}?${new URLSearchParams({ q: value })}` : path;
}
