// src/components/FeaturedGuides.tsx
//
// 메인 페이지 편집 추천 가이드 8개 카드. 명시된 시즌 이슈
// 가이드를 첫 슬롯에 우선 노출하여 메인 → 가이드 유입을 강화.

import Link from "@/components/AppLink";
import { withoutHeldBackGuides } from "@/lib/guideReleaseHoldback";
import { ArrowRight, BookOpen, TrendingUp } from "lucide-react";
// 카드 메타만 사용 — 본문 포함 guidesContent 를 import 하면 홈 청크에
// 가이드 본문 전체가 실린다 (2026-08-26 Phase 4 물리 분리)
import { koGuideCards as allKoGuideCards } from "@/lib/guidesData";
import { compareGuideDates } from "@/lib/guideDiscovery";
import { guideLook } from "@/lib/guideLooks";
import Art from "@/components/art/Art";
import { guideArt } from "@/lib/art/pick";
import { TREND_BRIEF_TAG } from "@/lib/trendBriefs/types";
import "@/components/guides/cards.css";

// 시즌 우선 노출 슬러그 — 월별 분기 (빌드 시점 기준. '승인 후 게시'마다 재빌드 — 12/1 이후 게시 필요)
const PRIORITY_SLUGS_BY_SEASON: Record<string, string[]> = {
 // 임금협상 시즌 (3~5월)
 negotiation: ["samsung-wage-negotiation-2026", "sk-hynix-wage-2026"],
 // 성과급 시즌 (6~2월: 6~8월 TAI·9~11월 OPI/PS 전망·12~2월 OPI/PS 지급)
 bonus: ["samsung-opi-tai-complete-2026", "sk-hynix-ps-history-2026-prospect"],
};

// 공개 보류 중인 새 가이드는 편집 추천(GuideMidAd·MultiplexAd 위)에 넣지 않는다 — 광고 위 높이 불변
// (guideReleaseHoldback.ts). 최신순 후보가 모두 이 목록에서 나온다.
const koGuideCards = withoutHeldBackGuides(allKoGuideCards);

// 9~11월도 성과급 쪽이다 — 종전 월 목록은 9~11월을 임금협상(3~5월)으로 보내, 타결된(삼성 5/27·SK하이닉스 9/16 가결)
// 협상 가이드를 홈 '시즌 이슈' 첫 두 칸에 올렸다 (2026-11-15 N2-components-04, components-b03-F01).
// 2027-03 전에: 협상 갈래가 2026 협상 가이드를 다시 올리므로 2027 가이드로 바꾸거나 갈래를 없앤다.
// 카드 높이(광고 위): 성과급 두 편의 화면 설명은 바뀌는 협상 카드 설명보다 좁게 둔다 — 넓으면 572~639px 에서 블록이
// 늘어 GuideMidAd·MultiplexAd 가 내려간다(COMPA 리뷰 2026-11-15). 갈래 슬러그를 바꾸면 폭도 다시 잴 것 (featuredGuidesSeason.test.ts).
function getSeasonSlugs(): string[] {
 const month = new Date().getMonth() + 1;
 if ([3, 4, 5].includes(month)) return PRIORITY_SLUGS_BY_SEASON.negotiation;
 return PRIORITY_SLUGS_BY_SEASON.bonus;
}

export default function FeaturedGuides() {
 const prioritySlugs = getSeasonSlugs();
 // 1) 시즌 우선 슬러그를 첫 자리에 고정
 const prioritized = prioritySlugs
 .map((slug) => koGuideCards.find((g) => g.slug === slug))
 .filter((g): g is NonNullable<typeof g> => Boolean(g));

 // 2) 시즌 후보 다음에는 본문을 갖춘 가이드를 실제 수정일(없으면 발행일) 순서로 선택.
 const recent = [...koGuideCards]
 .filter((g) => !prioritySlugs.includes(g.slug))
 .filter((g) => !g.tags?.includes(TREND_BRIEF_TAG))
 .sort(compareGuideDates)
 .filter((g) => g.contentChars > 1500)
 .slice(0, 8 - prioritized.length);

 const items = [...prioritized, ...recent];

 // 본문 길이 기준 후보가 부족하면 나머지 한국어 가이드를 최신순으로 보충.
 if (items.length < 8) {
 const fallback = [...koGuideCards]
 .filter((g) => !items.find((it) => it.slug === g.slug))
 .filter((g) => !g.tags?.includes(TREND_BRIEF_TAG))
 .sort(compareGuideDates)
 .slice(0, 8 - items.length);
 items.push(...fallback);
 }

 return (
 <section className="py-16 bg-white">
 <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
 <div className="flex items-end justify-between mb-8 flex-wrap gap-4">
 <div>
 <p className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-electric-10 text-electric font-bold text-xs mb-3">
 <BookOpen className="w-3 h-3" />
 편집 추천 · 시즌 가이드
 </p>
 <h2 className="text-2xl sm:text-3xl font-black text-navy tracking-tight">
 지금 함께 읽을 가이드
 </h2>
 <p className="text-sm text-muted-blue mt-2">시즌 주제를 먼저, 나머지는 최근 수정·발행된 글부터 골랐습니다.</p>
 </div>
 <Link
 href="/guides"
 className="inline-flex items-center gap-1 text-sm font-bold text-electric hover:text-blue-600 transition-colors"
 >
 금융 가이드 전체 보기
 <ArrowRight className="w-4 h-4" />
 </Link>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
 {items.map((guide) => {
 const isSeasonal = prioritySlugs.includes(guide.slug);
 const look = guideLook(guide.category);
 const art = guideArt(guide.category);
 return (
 <Link
 key={guide.slug}
 href={`/guides/${guide.slug}`}
 className={`ms-guide-card group flex flex-col p-5 rounded-2xl border transition-all ${
 isSeasonal
 ? "bg-electric-10 border-electric hover:bg-white"
 : "bg-canvas border-canvas-200 hover:border-electric hover:bg-white"
 }`}
 >
 {/* 휴대폰에서는 그림이 왼쪽에 서고 글이 옆에 붙어 카드가 낮아진다(guides/cards.css .ms-guide-card) */}
 {look && art && <span aria-hidden="true" className="ms-cat" style={look.style}><Art name={art} lazy className="h-[88%] w-[88%]" /></span>}
 <span
 className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest mb-3 self-start ${
 isSeasonal
 ? "bg-electric text-white"
 : "bg-electric-10 text-electric"
 }`}
 >
 {isSeasonal && <TrendingUp className="w-2.5 h-2.5" />}
 {isSeasonal ? "시즌 이슈" : guide.category}
 </span>
 <h3 className="font-bold text-navy text-sm mb-2 leading-tight line-clamp-2 group-hover:text-electric transition-colors">
 {guide.title}
 </h3>
 <p className="text-xs text-faint-blue line-clamp-2 leading-relaxed mb-4 flex-1">
 {guide.description}
 </p>
 <div className="flex items-center gap-1 text-xs font-bold text-electric mt-auto">
 자세히 읽기
 <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
 </div>
 </Link>
 );
 })}
 </div>
 </div>
 </section>
 );
}
