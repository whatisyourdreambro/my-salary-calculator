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
    : compareGuideListOrder(a, b));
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
