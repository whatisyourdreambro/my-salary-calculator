// src/lib/relatedGuides.ts
//
// 서버 전용 헬퍼 — 가이드 cross-link 후보를 점수화해 선별하고, content(본문)를
// 제외한 가벼운 메타데이터(RelatedGuideItem)만 반환한다.
//
// 목적: RelatedGuides(클라이언트 컴포넌트)가 guides 전체 배열(본문 ~888KB 포함)을
// 직접 import 하던 것을 제거. 서버 페이지에서 이 함수를 호출해 결과만 props 로
// 넘기면, 가이드 본문이 클라이언트 번들(First Load JS)에 실리지 않는다.
// (이 모듈은 guides 를 import 하므로 반드시 서버 컴포넌트/페이지에서만 호출할 것)

import { koGuides } from "@/lib/guidesContent";
import type { Guide } from "@/lib/guidesData";
import { rankRelatedGuides, relationTags } from "@/lib/guideDiscovery";
import { withoutHeldBackGuides } from "@/lib/guideReleaseHoldback";
import { buildRelatedContentGraph } from "@/lib/relatedContentGraph";

export interface RelatedGuideItem {
  slug: string;
  title: string;
  description: string;
  category: string;
  level: Guide["level"];
  /** 읽는 데 걸리는 분 — 글 쪽에 적힌 분량과 같다 */
  minutes?: number;
}

interface GetRelatedGuidesOptions {
  currentSlug: string;
  category?: string;
  tags?: string[];
  limit?: number;
  /**
   * 명시적 가이드 슬러그 우선 — cross-link 매핑(crossLink.ts)에서 전달.
   * 명시 슬러그를 우선 채우고, 부족분은 score 기반 자동 추천으로 보충.
   */
  explicitSlugs?: string[];
  /** 같은 페이지의 앞선 추천 영역에 이미 노출된 글. 개수 제한 전에 제외한다. */
  excludeSlugs?: readonly string[];
}

function toItem(g: Guide): RelatedGuideItem {
  return {
    slug: g.slug,
    title: g.title,
    description: g.description,
    category: g.category,
    level: g.level,
    minutes: Math.ceil(g.content.length / 1000),
  };
}

let guidePageGraph: Map<string, Guide[]> | undefined;
function guidePageRecommendations(currentSlug: string): Guide[] {
  if (!guidePageGraph) {
    const published = withoutHeldBackGuides(koGuides);
    const meaningfulTags = (guide: Guide) => new Set(relationTags(guide.slug, guide.tags).map((tag) => tag.toLocaleLowerCase().trim())
      .filter((tag) => !/^\d{4}(?:년)?$/.test(tag)));
    const tagSets = new Map(published.map((guide) => [guide.slug, meaningfulTags(guide)]));
    guidePageGraph = buildRelatedContentGraph(published, {
      id: (guide) => guide.slug,
      limit: () => 6,
      existing: (guide) => rankRelatedGuides(published, { currentSlug: guide.slug, category: guide.category, tags: guide.tags })
        .slice(0, 3).map((item) => item.slug),
      score: (source, target) => (source.category === target.category ? 10 : 0) +
        [...tagSets.get(source.slug)!].filter((tag) => tagSets.get(target.slug)!.has(tag)).length * 3,
    });
  }
  return guidePageGraph.get(currentSlug) ?? [];
}

export function getRelatedGuides({
  currentSlug,
  category,
  tags,
  limit = 6,
  explicitSlugs,
  excludeSlugs = [],
}: GetRelatedGuidesOptions): RelatedGuideItem[] {
  const excluded = new Set(excludeSlugs);
  // 링크 대상은 /guides/*이므로 한국어 후보만 사용하고 중복 slug를 제외한다.
  const explicit = [...new Set(explicitSlugs ?? [])]
    .filter((slug) => !excluded.has(slug))
    .map((slug) => koGuides.find((g) => g.slug === slug && g.slug !== currentSlug))
    .filter((g): g is Guide => Boolean(g));

  const explicitSlugSet = new Set(explicit.map((g) => g.slug));
  // 자동 추천 후보에서는 공개 보류 중인 새 가이드를 뺀다 — 기존 페이지 광고 위 높이 불변 (guideReleaseHoldback.ts)
  const fallback = [...guidePageRecommendations(currentSlug),
    ...rankRelatedGuides(withoutHeldBackGuides(koGuides, currentSlug), { currentSlug, category, tags })]
    .filter((g) => !explicitSlugSet.has(g.slug) && !excluded.has(g.slug));

  const unique = [...new Map([...explicit, ...fallback].map((guide) => [guide.slug, guide])).values()];
  return unique.slice(0, limit).map(toItem);
}
