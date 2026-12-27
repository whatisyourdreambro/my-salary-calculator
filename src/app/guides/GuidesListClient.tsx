'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import type { GuideCardMeta } from '@/lib/guidesData';

import { Calendar, BookOpen, Clock } from 'lucide-react';
import GuideListingCard from "@/components/guides/GuideListingCard";
import ListSearch, { Marked } from "@/components/ListSearch";
import { fill } from "@/components/motion/Meter";
import CoupangBanner from '@/components/CoupangBanner';
import { GuideMidAd } from '@/components/AdPlacement';
import { useListTools } from '@/hooks/useListTools';
import { directGuides, readGuideSearchQuery, sortGuides, type GuideSortOrder } from '@/lib/guideFilter';

type SortOption = GuideSortOrder;

const SORT_OPTIONS: { id: SortOption; label: string; icon: React.ElementType }[] = [
 { id: "latest", label: "최신순", icon: Calendar },
 { id: "oldest", label: "오래된순", icon: Clock },
];

const ITEMS_PER_PAGE = 9;

/** 찾은 것이 없을 때 눌러 볼 말 — 모두 결과가 있는 말이다(guidesList.test.ts) */
export const TRY_WORDS = ["연말정산", "성과급", "퇴직금", "실업급여", "전세"];

export default function GuidesListClient({
 guides,
 categories,
}: {
 guides: GuideCardMeta[];
 categories: readonly { id: string; name: string }[];
}) {
 const [selectedCategoryId, setSelectedCategoryId] = useState('all');
 const [searchQuery, setSearchQuery] = useState('');
 const [sortBy, setSortBy] = useState<SortOption>('latest');
 const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);
 const board = useRef<HTMLDivElement>(null);
 const { tools, load, glide } = useListTools(board, "article");

 // 정적 HTML은 유지하며 태그 링크의 검색어와 뒤로가기 상태를 복원한다.
 useEffect(() => {
 const restoreFilters = () => {
 const params = new URLSearchParams(window.location.search);
 const cat = params.get('category');
 setSelectedCategoryId(cat && categories.some((c) => c.id === cat) ? cat : 'all');
 const query = readGuideSearchQuery(params);
 setSearchQuery(query);
 if (query) load();
 setVisibleCount(ITEMS_PER_PAGE);
 };
 restoreFilters();
 window.addEventListener('popstate', restoreFilters);
 return () => window.removeEventListener('popstate', restoreFilters);
 }, [categories, load]);

 const featuredGuide = useMemo(() => sortGuides(guides)[0], [guides]);

 // 최근 글을 목록에서도 유지한다. 데스크톱 전용 Hero 때문에 모바일에서 누락하지 않는다.
 const filteredGuides = useMemo(() => {
 const direct = directGuides(guides, searchQuery, selectedCategoryId);
 if (direct.length > 0 || !tools || !searchQuery.trim()) return sortGuides(direct, sortBy);
 // 친 글이 그대로 있는 글이 없다 — 치는 도중의 한글, 한/영 자판, 낱말로 나눠 다시 찾는다(listTools.ts)
 const all = directGuides(guides, "", selectedCategoryId);
 const fits = tools.findLoose(searchQuery, all.map((g) => [g.title, g.description, ...g.tags]));
 return sortGuides(all.filter((_, i) => fits[i]), sortBy);
 }, [guides, selectedCategoryId, searchQuery, sortBy, tools]);

 // 찾기 칸 바로 아래에 뜨는 다섯 — 제목에 있는 것이 앞선다
 const hits = useMemo(() => {
 const word = searchQuery.trim().toLocaleLowerCase();
 if (!word) return [];
 const inTitle = (guide: GuideCardMeta) => guide.title.toLocaleLowerCase().includes(word);
 return [...filteredGuides.filter(inTitle), ...filteredGuides.filter((guide) => !inTitle(guide))].slice(0, 5)
 .map((guide) => ({ href: `/guides/${guide.slug}`, name: guide.title, sub: guide.description }));
 }, [filteredGuides, searchQuery]);

 const visibleGuides = filteredGuides.slice(0, visibleCount);
 // PC 는 맨 위 큰 카드가 첫 글이다 — 바로 아래에 같은 글이 또 나오지 않게, PC 에서만 첫 카드를 빼고 일곱째 글로 여섯 칸을 채운다
 const showHero = selectedCategoryId === 'all' && !searchQuery.trim() && sortBy === 'latest' && !!featuredGuide;
 const hasMore = visibleCount < filteredGuides.length;

 const handleLoadMore = () => glide(() => setVisibleCount(prev => prev + ITEMS_PER_PAGE));

 const handleCategoryChange = (id: string) => glide(() => {
 setSelectedCategoryId(id);
 setVisibleCount(ITEMS_PER_PAGE);
 });

 const search = (query: string) => { setSearchQuery(query); setVisibleCount(ITEMS_PER_PAGE); };

 // 친 글자가 빛나는 것은 맨 앞 세 장뿐이다 — 한꺼번에 움직이는 것을 12개 안으로
 const card = (guide: GuideCardMeta) => (
 <GuideListingCard guide={guide} locale="ko" {...(searchQuery.trim() ? { lit: visibleGuides.indexOf(guide) < 3 ? searchQuery.length % 2 : undefined, mark: (text: string) => <Marked text={text} query={searchQuery} tools={tools} /> } : {})} />
 );

 return (
 <div className="min-h-screen bg-background text-foreground pb-16" onPointerDown={load} onFocus={load}>
 {/* Hero Section */}
 <section className="ms-page pt-24 pb-6 sm:pt-28 sm:pb-8">
 <div data-ms-enter="each" className="border-b border-border pb-6 sm:pb-8">
 <p className="ms-eyebrow mb-4">MoneySalary · 금융 가이드</p>
 <h1 className="ms-title mb-4">
 금융·연봉 <span className="text-link">가이드</span>
 </h1>
 <p className="ms-description max-w-3xl mb-6">
 급여명세서부터 세금, 대출까지. 공식 기준과 적용 조건을 확인하고 내 상황에 필요한 정보를 찾아보세요.
 </p>
 <ListSearch
 id="guide-search"
 label="가이드 키워드 검색"
 placeholder="예: 연말정산, 성과급, 전세"
 value={searchQuery}
 onChange={search}
 tools={tools}
 count={`${filteredGuides.length}편`}
 hits={hits}
 all={`${filteredGuides.length}편 모두 보기`}
 action="/guides"
 className="max-w-xl"
 inputClassName="ms-field w-full !pl-12"
 />
 </div>
 </section>

 <div className="page-width" ref={board}>
 {/* Categories */}
 <div className="ms-chips mb-3 flex flex-wrap gap-2 py-2 sm:mb-6">
 {categories.map(category => (
 <button
 key={category.id}
 type="button"
 onClick={() => handleCategoryChange(category.id)}
 aria-pressed={selectedCategoryId === category.id}
 className={"ms-button text-sm " + (selectedCategoryId === category.id
 ? 'ms-button-primary'
 : 'ms-button-secondary'
 )}
 >
 {category.name}
 </button>
 ))}
 </div>

 {/* 정렬 옵션 — 휴대폰에서는 개수와 두 단추가 한 줄이다 */}
 <div className="flex items-center gap-2 mb-6 sm:mb-12 flex-wrap">
 <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider mr-2 max-sm:sr-only">
 수정·발행일 기준
 </span>
 {SORT_OPTIONS.map((option) => {
 const Icon = option.icon;
 return (
 <button
 key={option.id}
 type="button"
 onClick={() => glide(() => { setSortBy(option.id); setVisibleCount(ITEMS_PER_PAGE); })}
 aria-pressed={sortBy === option.id}
 className={"ms-button text-sm " + (sortBy === option.id
 ? 'bg-secondary text-link border border-border'
 : 'ms-button-secondary'
 )}
 >
 <Icon className="w-3.5 h-3.5" />
 {option.label}
 </button>
 );
 })}
 <span role="status" className="text-sm font-semibold tabular-nums text-muted-foreground ml-auto">
 총 {filteredGuides.length}개
 </span>
 </div>

 {/* Featured Hero */}

 {showHero && (
 <section
 className="hidden md:block"
 >
 <GuideListingCard guide={featuredGuide} locale="ko" featured />
 </section>
 )}


 {/* Ad Unit: Top — 쿠팡 파트너스 */}
 <div className="mb-12">
 <CoupangBanner
 responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }}
 />
 </div>

 {/* Guides Grid — 6번째 카드 뒤 중간 광고를 위해 2블록 분할 (AnimatePresence popLayout 은 motion 자식만 허용해 그리드 안에 광고 셀을 끼울 수 없음) */}
 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-8">

 {visibleGuides.slice(0, 6).map((guide, i) => (
 <div key={guide.slug} className={showHero && i === 0 ? "contents md:hidden" : "contents"}>
 {card(guide)}
 </div>
 ))}
 {showHero && visibleGuides[6] && (
 <div className="hidden md:contents">
 {card(visibleGuides[6])}
 </div>
 )}

 </div>
 {/* 목록 중간 광고(6번째 카드 뒤) — GUIDE_MID 는 이 페이지·guides/layout(PageFooterAds) 미사용 슬롯 — 전면 최적화 (운영자 지시 2026-09-02) */}
 {visibleGuides.length > 6 && (
 <div className="my-8 max-w-3xl mx-auto">
 <GuideMidAd />
 </div>
 )}
 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-8">

 {visibleGuides.slice(6).map((guide, i) => (
 <div key={guide.slug} className={showHero && i === 0 ? "contents md:hidden" : "contents"}>
 {card(guide)}
 </div>
 ))}

 </div>

 {/* Empty State */}
 {visibleGuides.length === 0 && (
 <div className="ms-surface px-4 py-12 text-center" data-ms-enter="new">
 <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" aria-hidden="true" />
 <h3 className="text-2xl font-bold text-muted-blue mb-2">검색 결과가 없습니다</h3>
 <p className="text-muted-foreground mb-5">낱말을 짧게 줄여 보거나, 많이 찾는 말을 눌러 보세요.</p>
 <div className="mb-6 flex flex-wrap justify-center gap-2">
 {TRY_WORDS.map((word) => (
 <button key={word} type="button" onClick={() => { setSelectedCategoryId('all'); search(word); }} className="ms-button ms-button-secondary text-sm">{word}</button>
 ))}
 </div>
 <button
 type="button"
 onClick={() => { search(''); setSelectedCategoryId('all'); }}
 className="ms-button ms-button-primary px-8"
 >
 전체 목록 보기
 </button>
 </div>
 )}

 {/* Load More — 얼마나 봤는지와 남은 편수. 줄이 늘어난 만큼 위 여백을 줄였다 */}
 {hasMore && (
 <div className="mt-8 text-center">
 <p className="mx-auto mb-3 max-w-60 text-sm tabular-nums text-muted-foreground">
 {`${filteredGuides.length}편 중 ${visibleGuides.length}편을 보고 있어요`}
 <span aria-hidden="true" className="ms-meter mt-2 !h-1.5">
 <span className="ms-fill" style={fill(visibleGuides.length / filteredGuides.length)} />
 </span>
 </p>
 <button
 type="button"
 onClick={handleLoadMore}
 className="ms-button ms-button-secondary px-8"
 >
 더 많은 가이드 보기
 </button>
 </div>
 )}


 </div>
 </div>
 );
}
