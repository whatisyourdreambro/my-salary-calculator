// src/components/YearEndTaxClusterView.tsx
//
// 연말정산 관련 페이지 cross-link cluster.
// 같은 도메인(연말정산·종소세)의 다른 의도 페이지를 명확히 안내해
// 검색엔진과 사용자 모두에게 카니발이 아닌 의도 차이임을 신호.
// 정밀 계산기 3종(카드·의료비·월세)은 칩 과밀을 피해 허브가 연결한다.
//
//   /year-end-tax-2027                  : ★허브 — 시즌 전체 로드맵 (2026-08-23 신설)
//   /year-end-tax                       : 계산기 도구 (시즌 무관)
//   /year-end-tax-preview               : 홈택스 미리보기 이용법 (2026-08-23 신설)
//   /year-end-tax-settlement-2026       : 결과 보는 법(차감징수세액·추가 납부 이유·안 했을 때, 2026-12-27 새로 씀)
//   /year-end-tax-checklist             : 회사 제출 전 체크리스트
//   /year-end-tax-2026                  : 프리랜서 5월 종소세 가이드
//   /income-tax-2026                    : 종소세 계산기 (누진세율 산출)
//   /year-end-tax-mid-resign            : 중도퇴사·이직자 연말정산 (2026-08-15 신설)

// 서버에서 그린다 — 자기 경로를 아는 쪽은 <YearEndTaxClusterView current="/year-end-tax" /> 로 쓰고, 모르는 쪽만 YearEndTaxCluster(usePathname) 를 쓴다.
import Link from "@/components/AppLink";

const PAGES = [
 { path: "/year-end-tax-2027", label: "2027 총정리", hint: "시즌 전체 로드맵·일정" },
 { path: "/year-end-tax", label: "계산기", hint: "도구·즉시 계산" },
 { path: "/year-end-tax-preview", label: "미리보기", hint: "홈택스 미리보기 이용법" },
 { path: "/year-end-tax-settlement-2026", label: "결과 보기", hint: "차감징수세액·추가 납부" },
 { path: "/year-end-tax-checklist", label: "체크리스트", hint: "제출 전 40+ 항목" },
 { path: "/year-end-tax-2026", label: "프리랜서 5월", hint: "종소세 신고" },
 { path: "/income-tax-2026", label: "종소세 계산기", hint: "누진세율 즉시 산출" },
 { path: "/year-end-tax-mid-resign", label: "중도퇴사·이직", hint: "퇴사 후 환급 방법" },
];

export default function YearEndTaxClusterView({ current, className = "" }: { current: string; className?: string }) {
 return (
 <nav
 data-msy-module="year-end-cluster"
 className={`mt-4 mb-2 inline-flex flex-wrap items-center gap-x-1 gap-y-1 px-4 py-2 bg-canvas-100 dark:bg-canvas-800 rounded-xl border border-canvas-200 dark:border-canvas-700 text-xs ${className}`}
 aria-label="연말정산 시즌 페이지 모음"
 >
 <span className="text-muted-foreground mr-1">📍 연말정산 시리즈:</span>
 {PAGES.map((page, i) => {
 const isCurrent = current === page.path;
 return (
 <span key={page.path} className="inline-flex items-center">
 {i > 0 && <span className="mx-1 text-muted-foreground" aria-hidden="true">·</span>}
 {isCurrent ? (
 <span className="font-bold text-navy dark:text-canvas-50" aria-current="page">
 {page.label}
 </span>
 ) : (
 <Link
 href={page.path}
 className="text-electric font-bold hover:underline"
 title={page.hint}
 >
 {page.label}
 </Link>
 )}
 </span>
 );
 })}
 </nav>
 );
}
