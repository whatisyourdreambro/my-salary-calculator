// src/lib/recentSearch.ts
//
// 머리글 검색의 "최근에 찾은 것" — 검색에서 연 쪽 다섯 개를 이 브라우저에만 적어 둔다(서버로 보내지 않는다, 2026-12-27).
// 저장된 값은 믿지 않는다: 우리 쪽 주소(/로 시작)와 제목이 있는 것만 돌려준다.
import type { SearchCategory, SearchEntry } from "@/lib/searchEngine";

export const RECENT_SEARCH_KEY = "msy_recent_search";
export const RECENT_LIMIT = 5;

export type RecentSearch = Pick<SearchEntry, "title" | "href" | "category">;

const KINDS: readonly SearchCategory[] = ["계산기", "가이드", "용어", "Q&A", "회사", "시즌", "도구", "연봉"];

export function parseRecent(value: unknown): RecentSearch[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  return value.flatMap((item: unknown): RecentSearch[] => {
    if (!Array.isArray(item)) return [];
    const [title, href, category] = item as unknown[];
    if (typeof title !== "string" || !title.trim() || title.length > 120 || typeof href !== "string" || href.length > 200 ||
      !/^\/(?!\/)[^\\\s?#]*$/.test(href) || seen.has(href) || !KINDS.includes(category as SearchCategory)) return [];
    seen.add(href);
    return [{ title, href, category: category as SearchCategory }];
  }).slice(0, RECENT_LIMIT);
}

export function readRecent(): RecentSearch[] {
  try {
    return parseRecent(JSON.parse(window.localStorage.getItem(RECENT_SEARCH_KEY) ?? "[]"));
  } catch {
    return [];
  }
}

export function writeRecent(items: readonly RecentSearch[]): void {
  try {
    if (items.length) window.localStorage.setItem(RECENT_SEARCH_KEY, JSON.stringify(items.map((item) => [item.title, item.href, item.category])));
    else window.localStorage.removeItem(RECENT_SEARCH_KEY);
  } catch {
    /* 저장소가 막힌 브라우저 — 적어 두지 않을 뿐 검색은 그대로다 */
  }
}

/** 방금 연 것을 맨 앞으로 */
export const withRecent = (items: readonly RecentSearch[], entry: RecentSearch): RecentSearch[] =>
  [{ title: entry.title, href: entry.href, category: entry.category }, ...items.filter((item) => item.href !== entry.href)].slice(0, RECENT_LIMIT);
