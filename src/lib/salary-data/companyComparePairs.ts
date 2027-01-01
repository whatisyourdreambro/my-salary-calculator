// src/lib/salary-data/companyComparePairs.ts
//
// 회사 비교 페이지(/salary-db/compare/[slug])용 페어 화이트리스트.
// "A vs B 연봉 비교" 검색을 노린다. 전 조합(N×N)을 만들면 도어웨이 스팸이 되므로,
// 같은 업종 내에서 연봉 인접한 회사 + 업종 상위 3개사끼리만 고른 목록을 고정해 두고 쓴다(src/data/comparePairSlugs.ts).
// 모든 페어는 (1) 같은 업종이라 비교 의미가 있고 (2) 양쪽 모두 실제 데이터를 가진다.

import { COMPARE_DEMAND_SLUGS, COMPARE_PAIR_SLUGS } from "@/data/comparePairSlugs";
import { companyRepository } from "./CompanyRepository";

export interface ComparePair {
  /** companyA-vs-companyB 형태 슬러그 (순서는 주소를 정한 날의 것 — 어느 쪽이 높은지는 숫자로 본다) */
  slug: string;
  aId: string;
  bId: string;
  /** 사람들이 검색창에 함께 치는 짝 — 회사 쪽 비교 링크에서 먼저 보인다 */
  demand: boolean;
}

let cached: ComparePair[] | null = null;
const demandSlugs = new Set(COMPARE_DEMAND_SLUGS);

/** 화이트리스트 페어 전체 — 두 회사가 모두 있는 짝만 */
export function getComparePairs(): ComparePair[] {
  cached ??= COMPARE_PAIR_SLUGS.flatMap((slug) => {
    const [aId, bId] = slug.split("-vs-");
    return companyRepository.getById(aId) && companyRepository.getById(bId) ? [{ slug, aId, bId, demand: demandSlugs.has(slug) }] : [];
  });
  return cached;
}

/** 슬러그로 페어 조회 (화이트리스트에 없으면 undefined). */
export function getComparePairBySlug(slug: string): ComparePair | undefined {
  return getComparePairs().find((p) => p.slug === slug);
}

/** 그 회사가 들어간 짝 — 많이 찾는 짝을 앞에 둔다 */
export function getComparePairsOf(companyId: string): ComparePair[] {
  const mine = getComparePairs().filter((p) => p.aId === companyId || p.bId === companyId);
  return [...mine.filter((p) => p.demand), ...mine.filter((p) => !p.demand)];
}
