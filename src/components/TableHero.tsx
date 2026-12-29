import { TrendingUp } from "lucide-react";
interface TableHeroProps {
 badgeText: string;
 title: React.ReactNode;
 description: React.ReactNode;
 /**
  * 바로 아래 표 래퍼가 -mt-20(80px)으로 히어로 아래쪽을 덮는 쪽(연봉 표 2026·2027 2쪽).
  * 종전 py-10 sm:py-14 에서는 표 카드가 설명 마지막 줄을 모바일 39px·sm 이상 23px 덮었다(code19-01).
  * 히어로 총높이는 그대로 두고(위·아래 여백 합 = 종전, 모바일은 배지·제목 아래 여백 8px씩을 위 여백에서 뺌)
  * 글만 위로 올린다 — 표와 그 아래 광고 위치는 움직이지 않는다.
  *   모바일: 16 + (본문 − 16) + 80 + 1 = 본문 + 81 = 종전 40 + 본문 + 40 + 1, 표 위끝은 설명 아래 1px
  *   sm 이상: 32 + 본문 + 80 + 1 = 본문 + 113 = 종전 56 + 본문 + 56 + 1, 표 위끝은 설명 아래 1px
  * 월급 표 2쪽은 2026-10-19 에 표 래퍼를 -mt-8 로 바꿔 겹침을 따로 풀었으므로 이 속성을 켜지 않는다.
  */
 tableOverlap?: boolean;
 /**
  * 설명 자리에 줄 찾기 막대(TableFinder)를 넣은 쪽(연봉·월급 표 4쪽, 2026-12-27). 배지는 640px 부터만 보이고 제목 둘레 여백을 줄여,
  * 총높이는 모든 폭에서 종전(배지 + 제목 + 설명 글)을 넘지 않는다 — 표 중간·끝 광고가 내려가지 않는다.
  */
 finder?: boolean;
}

// 상단 여백은 table/2026 layout 의 탭 바가 헤더 높이를 확보하므로 작게 유지
export default function TableHero({ badgeText, title, description, tableOverlap = false, finder = false }: TableHeroProps) {
 const sectionPad = tableOverlap ? "pt-4 pb-20 sm:pt-8 sm:pb-20" : "py-10 sm:py-14";
 const blockGap = finder ? "mb-2 sm:mb-1" : tableOverlap ? "mb-2 sm:mb-4" : "mb-4";
 return (
 <section className={`border-b border-border bg-card ${sectionPad}`}>
 <div className="ms-page max-w-5xl">
 {/* 배지 */}
 <div className={`ms-eyebrow ${blockGap} ${finder ? "hidden sm:inline-flex" : "inline-flex"} items-center gap-2`}>
 <TrendingUp className="ms-icon-rise h-4 w-4" aria-hidden="true" />
 <span>{badgeText}</span>
 </div>

 {/* 타이틀 */}
 <h1 className={`ms-title ${blockGap} max-w-4xl`}>
 {title}
 </h1>

 {/* 서브 텍스트 */}
 <div className="ms-description max-w-3xl">
 {description}
 </div>
 </div>
 </section>
 );
}
