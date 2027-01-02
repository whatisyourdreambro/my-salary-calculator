// src/components/RelatedCalculators.tsx
//
// 페이지 하단 cross-link 추천 카드.
// 결과창 직하 또는 페이지 끝에 배치하여 평균 세션 페이지뷰 증가.
//
// 2026-11-15 N2-perf-02 (lens-perf-F10): 서버 컴포넌트(훅·onClick 없음). 이 컴포넌트를 그리는 서버 파일 90여 곳에서
// 이 컴포넌트·추천 목록·아이콘 JS 를 내려보내지 않는다. 클릭 계측은 section 의 모듈 속성(related-calc)을
// 루트 InternalLinkTracker 가 위임으로 잡아 예전 onClick 과 같은 guide_cta_click(slug=href, position=related-calc,
// dest_tpl) 을 보낸다. 경로는 호출부가 currentPath 로 넘긴다 — 경로를 모르는 레이아웃은 RelatedCalculatorsAuto.

import Link from "@/components/AppLink";
import { ArrowRight } from "lucide-react";
import ArtPicture from "@/components/art/ArtPicture";
import { CARD_STILLS } from "@/lib/art/cardStills";
import { getRelatedCalculators } from "@/lib/relatedCalculators";

/** 추천 목록(relatedCalculators)이 적은 아이콘 이름 → 입체 그림 */
const ART: Record<string, keyof typeof CARD_STILLS> = {
 Calculator: "calculator", Receipt: "receipt", Home: "house", Briefcase: "briefcase", Building2: "company", Percent: "cards", Scale: "scales", CreditCard: "cards",
 Gift: "gift", Laptop: "laptop", Zap: "plug", TrendingUp: "chart", PiggyBank: "piggy", Flame: "burner", Heart: "heart", Users: "chat", Fuel: "barrel", RefreshCw: "safe",
 Calendar: "calendar",
};

interface RelatedCalculatorsProps {
 /** 현재 페이지 경로 (필수 — 경로를 모르는 레이아웃은 RelatedCalculatorsAuto 사용) */
 currentPath: string;
 /** 표시할 개수 (기본 4) */
 limit?: number;
 /** 섹션 제목 (기본: "이런 계산기도 함께 보세요") */
 title?: string;
 className?: string;
 /** /calc/[slug] 전용: 계산기 데이터 category (서버에서 문자열만 전달) */
 calcCategory?: string;
 /**
 * 같은 페이지의 위 블록(NextActions·/calc 결과 핀)이 이미 보여준 href — 여기서는 빼고 다른 항목으로
 * 채운다(개수 limit 유지, 2026-09-12 S2-3). href 정본은 @/lib/nextActionLinks.
 */
 exclude?: string[];
}

export default function RelatedCalculators({
 currentPath,
 limit = 4,
 title = "이런 계산기도 함께 보세요",
 className = "",
 calcCategory,
 exclude,
}: RelatedCalculatorsProps) {
 const items = getRelatedCalculators(currentPath, limit, calcCategory, exclude);

 if (items.length === 0) return null;

 return (
 <section data-msy-module="related-calc" className={`my-12 ${className}`}>
 <h2 className="text-lg font-black text-navy mb-4">
 {title}
 </h2>
 <div className="ms-rise-list grid grid-cols-2 md:grid-cols-4 gap-3">
 {items.map((item) => {
 const art = (item.icon && ART[item.icon]) || "calculator";
 return (
 <Link
 key={item.path}
 href={item.path}
 className="group flex flex-col gap-2 p-4 rounded-2xl bg-white border border-canvas-200 hover:border-electric hover:bg-electric-5 transition-all"
 >
 <ArtPicture name={art} {...CARD_STILLS[art]} lazy className="h-10 w-10" />
 <p className="text-sm font-bold text-navy mt-1 leading-tight">
 {item.title}
 </p>
 <p className="text-xs text-faint-blue line-clamp-2">
 {item.description}
 </p>
 <div className="flex items-center gap-1 text-xs font-bold text-electric mt-auto pt-1">
 바로가기
 <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
 </div>
 </Link>
 );
 })}
 </div>
 </section>
 );
}
