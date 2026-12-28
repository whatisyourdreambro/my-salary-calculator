"use client";

// 회사 DB 인덱스 — 검색/필터 UI (클라이언트).
// 전체 회사 프로필(~860KB)을 번들에 싣지 않도록, 서버 컴포넌트(page.tsx)가
// 목록 표시·검색에 필요한 필드만 추린 경량 인덱스를 props 로 내려준다.

import { Fragment, memo, useDeferredValue, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { flushSync } from "react-dom";
import Link from "@/components/AppLink";
import { Search, Building2, CalendarDays, TrendingUp, Users, ArrowRight, Database, Briefcase, MapPin, Factory, Trophy, Calculator, X } from "lucide-react";
import { HomeTopAd, InArticleAd, CalcResultAd, Display2Ad } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import CompanySearch, { type CompanyHit } from "./CompanySearch";
import { flip } from "@/lib/motion/flip";
import { matchesSearch } from "@/lib/searchMatch";
import { formatManwonKorean, formatManwonShortRange } from "@/lib/manwonFormat";
import "./cards.css";
import "@/components/list.css";
import "./looks.css";

/** 목록 카드·검색에 필요한 필드만 담은 경량 인덱스 항목 (서버에서 생성). */
export interface CompanyIndexItem {
 id: string;
 nameKo: string;
 nameEn: string;
 /** 검색 표기 변형 (옛 사명·줄임말 등) */
 aliases?: string[];
 /** 검색 전용 별칭 (NAVER-05) — 검색 매칭에만 쓰고 화면에는 렌더하지 않는다 */
 searchAliases?: string[];
 industry: string;
 tier: "conglomerate" | "unicorn" | "startup" | "foreign" | "public";
 /** 분류 배지 보정(src/lib/companyDisplayTier.ts) — 없으면 tier 라벨 */
 badge?: string;
 logo: string;
 /** 원 단위 — 신입 영끌(기본급+평균 인센티브). 정렬 기준 — 상세 페이지와 통일 */
 entryTotal: number;
 /** 글로벌 본사 기업 — 영끌 정렬 시 국내 기업 뒤로 배치 */
 isGlobal: boolean;
 /** 원 단위 — 시니어 영끌. 카드의 금액은 회사 쪽 제목·정렬과 같은 기준(성과급 포함)이다 — 기본급만 보이면 같은 회사의 두 숫자가 달라 보인다(2026-12-25) */
 seniorTotal: number;
 /** 신입 인센티브 타깃 (%) */
 incentiveTarget: number;
 /** 주 실근무 시간 */
 weeklyHoursReal: number;
 /** 급여 공시를 옮긴 공공기관만(만원) — 알리오 신입 초임과 2025년 1인 평균 성과급. 카드에 추정 대신 이 값을 쓴다. 정렬은 그대로 entryTotal(성과급까지 받는 2년차 추정) */
 official?: { entry: number; bonus: number };
}

const TIER_LABEL: Record<CompanyIndexItem["tier"], string> = {
 conglomerate: "대기업",
 unicorn: "유니콘",
 startup: "스타트업",
 foreign: "외국계",
 public: "공기업",
};

const TIER_BADGE_CLASS: Record<CompanyIndexItem["tier"], string> = {
 conglomerate: "bg-canvas-dark text-electric",
 unicorn: "bg-primary/10 text-primary",
 startup: "bg-canvas-dark text-muted-blue",
 foreign: "bg-canvas-dark text-muted-blue",
 public: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
};

// 카드가 430장이라 아이콘을 카드마다 통째로 그리면 그림만 770KB 가 되어 HTML 이 구글이 읽는 한도(2MB)에 닿는다.
// 그림은 목록 맨 앞에 한 번만 두고, 카드는 <use> 로 가리킨다. 보이는 모양과 자리는 같다.
function CardIconSprite() {
 return (
 <svg aria-hidden="true" width="0" height="0" className="absolute">
 <symbol id="sdb-users" viewBox="0 0 24 24"><Users /></symbol>
 <symbol id="sdb-trend" viewBox="0 0 24 24"><TrendingUp /></symbol>
 <symbol id="sdb-days" viewBox="0 0 24 24"><CalendarDays /></symbol>
 <symbol id="sdb-arrow" viewBox="0 0 24 24"><ArrowRight /></symbol>
 </svg>
 );
}

function CardIcon({ name, className }: { name: "users" | "trend" | "days" | "arrow"; className: string }) {
 return <svg aria-hidden="true" className={className}><use href={`#sdb-${name}`} /></svg>;
}

// 회사 DB 인덱스의 형제 허브 — 회사 검색 후 다른 차원(직업/산업/지역)으로
// 한 번 더 분기해 트래픽 엔진 간 PageRank를 양방향으로 흘려보낸다.
// 아래 글은 360px 휴대폰의 반 폭 칸(65px)에 다 들어가는 길이로 — 종전에는 "공시 평균 TOP 1…"처럼 잘렸다(2026-12-28)
const SIBLING_HUBS: Array<{ href: string; label: string; sub: string; icon: React.ElementType }> = [
 { href: "/salary-db/ranking", label: "대기업 연봉 순위", sub: "평균 1~100위", icon: Trophy },
 // 상장사 공시 lite 허브 (2026-08-23 신설) — DB 미등재 상장사 공시 연봉 진입로
 { href: "/salary-db/listed", label: "공시기업 공시 연봉", sub: "DART 공시", icon: Factory },
 { href: "/public-institutions", label: "공기업·공공기관 연봉", sub: "521곳 초봉", icon: Building2 },
 { href: "/job", label: "직업별 연봉", sub: "평균과 초봉", icon: Briefcase },
 { href: "/industry", label: "산업별 연봉", sub: "업종 순위", icon: Factory },
 { href: "/region", label: "지역별 연봉", sub: "17개 시도", icon: MapPin },
 { href: "/salary-db/compare/naver-vs-kakao", label: "회사 비교", sub: "네이버·카카오", icon: TrendingUp },
 // 유입 #2(회사 검색) → 수익 #3(홈 계산기)로 가는 유일한 상단 동선
 { href: "/", label: "연봉 실수령액 계산기", sub: "세후 월급", icon: Calculator },
];

// 검색 0건 dead-end 방지 — 인기 회사 바로가기 (id는 companyRepository 실존 확인)
const POPULAR_COMPANIES: Array<{ id: string; name: string }> = [
 { id: "samsung-electronics", name: "삼성전자" },
 { id: "sk-hynix", name: "SK하이닉스" },
 { id: "naver", name: "네이버" },
 { id: "kakao", name: "카카오" },
 { id: "hyundai", name: "현대자동차" },
];

/** 상세 쪽이 없는 상장사 — [이름, 종목코드, 공시 평균연봉(만원)]. 찾기 칸에서만 쓴다 */
export type ListedIndexItem = readonly [name: string, stockCode: string, manwon: number];

// CompanyRepository.search 기준(한글명/영문명/업종/별칭·검색 전용 별칭 부분 일치)에
// 한국어 업종 이름("은행"·"반도체")과 띄어쓰기를 무시한 회사명("sk 하이닉스")을 더한다.
// 한 곳도 없으면 낱말로 나눠 다시 찾는다 — 이름 뒤에 붙은 '연봉·초봉·성과급'은 따지지 않는다("삼성전자 연봉", searchMatch.ts).
function findCompanies(companies: CompanyIndexItem[], industryKo: Record<string, string>, searchTerm: string): CompanyIndexItem[] {
 const lowerQuery = searchTerm.toLowerCase().trim();
 const compactQuery = lowerQuery.replace(/\s+/g, "");
 let list = !lowerQuery
 ? companies
 : companies.filter(
 (c) =>
 c.nameKo.toLowerCase().replace(/\s+/g, "").includes(compactQuery) ||
 c.nameEn.toLowerCase().includes(lowerQuery) ||
 c.industry.toLowerCase().includes(lowerQuery) ||
 (industryKo[c.industry]?.toLowerCase().includes(lowerQuery) ?? false) ||
 (c.aliases?.some((a) => a.toLowerCase().includes(lowerQuery)) ?? false) ||
 (c.searchAliases?.some((a) => a.toLowerCase().includes(lowerQuery)) ?? false)
 );
 if (list.length === 0) {
 list = companies.filter((c) =>
 matchesSearch(searchTerm, [c.nameKo, c.nameEn, c.industry, industryKo[c.industry], ...(c.aliases ?? []), ...(c.searchAliases ?? [])], true)
 );
 }
 return list;
}

const manwonText = (won: number) => formatManwonKorean(Math.round(won / 10_000));

/** 찾기 칸 아래에 뜨는 다섯 곳 — 이름(다른 이름)이 그 말과 같은 곳("현대차" → 현대자동차), 그 말로 시작하는 곳, 이름에 있는 곳, 업종으로 맞은 곳 차례.
 *  모자라면 상장사 공시 쪽으로 채운다 */
export function suggestCompanies(found: readonly CompanyIndexItem[], listed: readonly ListedIndexItem[], industryKo: Record<string, string>, searchTerm: string): CompanyHit[] {
 const word = searchTerm.toLowerCase().replace(/\s+/g, "");
 if (!word) return [];
 const compact = (text: string) => text.toLowerCase().replace(/\s+/g, "");
 const near = (name: string) => { const at = compact(name).indexOf(word); return at < 0 ? 3 : at ? 2 : 1; };
 const own = found
 .map((c) => ({ c, near: [c.nameKo, ...(c.aliases ?? [])].some((name) => compact(name) === word) ? 0 : near(c.nameKo) }))
 .sort((a, b) => a.near - b.near)
 .slice(0, 5)
 .map(({ c }): CompanyHit => ({
 href: `/salary-db/${c.id}`,
 name: c.nameKo,
 sub: industryKo[c.industry] ?? c.industry,
 pay: c.official ? `초임 ${formatManwonKorean(c.official.entry)}` : `신입 ${manwonText(c.entryTotal)}`,
 }));
 const more = listed
 .filter(([name]) => near(name) < 3)
 .slice(0, 5 - own.length)
 .map(([name, code, manwon]): CompanyHit => ({ href: `/salary-db/listed/${code}`, name, sub: "공시 평균연봉", pay: formatManwonKorean(manwon) }));
 return [...own, ...more];
}

/** 카드 아래 줄에 그리는 범위 막대의 오른쪽 끝(만원) */
const RANGE_TOP = 20_000;

/** 카드 한 장 — 찾거나 정렬할 때 그대로인 카드는 다시 그리지 않는다(430장) */
const CompanyCard = memo(function CompanyCard({ company, industry }: { company: CompanyIndexItem; industry: string }) {
 const entry = (company.official?.entry ?? company.entryTotal / 10_000) / RANGE_TOP;
 const senior = company.seniorTotal / 10_000 / RANGE_TOP;
 return (
 <Link href={`/salary-db/${company.id}`} data-msy-module="salary-db-hub" className="block h-full">
 <div className="group ms-co-card h-full duotone-card p-6 hover:-translate-y-1 hover:shadow-[0_8px_32px_rgba(0,0,0,0.12)] transition-all duration-200 relative overflow-hidden">
 <div className="flex justify-between items-start mb-4">
 <div className="w-12 h-12 text-4xl flex items-center justify-center bg-secondary rounded-xl group-hover:scale-110 transition-transform">
 {company.logo}
 </div>
 <span className={`px-2 py-1 rounded text-xs font-bold ${TIER_BADGE_CLASS[company.tier]}`}>
 {company.badge ?? TIER_LABEL[company.tier]}
 </span>
 </div>

 <h3 className="text-xl font-bold mb-1 group-hover:text-primary transition-colors">
 {company.nameKo}
 </h3>
 <p className="text-sm text-muted-foreground mb-4 line-clamp-1">
 {industry}
 </p>

 <div className="grid gap-2.5">
 {/* 가장 좁은 휴대폰과 3열이 막 시작되는 폭에서는 "1억 8,000만~2억 8,000만원"이 두 줄로 접혀 아래 광고가 최대 492px 내려갔다 — 그 폭만 글자를 줄인다(전 폭 실측) */}
 <div className="flex justify-between items-center text-sm max-[359px]:text-xs lg:max-xl:text-[13px]">
 <span className="text-muted-foreground flex items-center gap-1">
 <CardIcon name="users" className="w-4 h-4" />{company.official ? " 초임 → 시니어" : " 신입 → 시니어 총액"}
 </span>
 <span className="font-bold text-foreground tabular-nums">
 {formatManwonShortRange(company.official?.entry ?? company.entryTotal / 10000, company.seniorTotal / 10000)}
 </span>
 </div>
 <div className="flex justify-between items-center text-sm">
 <span className="text-muted-foreground flex items-center gap-1">
 <CardIcon name="trend" className="w-4 h-4" />{company.official ? " 성과급 평균" : " 인센티브 목표"}
 </span>
 <span className="font-bold text-electric tabular-nums">
 {company.official ? formatManwonKorean(company.official.bonus) : company.incentiveTarget > 0 ? `${company.incentiveTarget}%` : "현금 중심"}
 </span>
 </div>
 <div className="flex justify-between items-center text-sm">
 <span className="text-muted-foreground flex items-center gap-1">
 <CardIcon name="days" className="w-4 h-4" /> 주 실근무
 </span>
 <span className="font-bold text-foreground tabular-nums">
 {company.weeklyHoursReal}h
 </span>
 </div>
 </div>

 {/* 신입에서 시니어까지의 폭 — 가르는 줄 위에 얹은 막대라 높이는 그대로다. 오른쪽 끝이 2억원 */}
 <div className="relative mt-5 pt-4 border-t border-border flex justify-between items-center text-sm font-bold text-primary group-hover:text-electric transition-colors">
 <i className="ms-range" data-ms-bar="" style={{ "--a": +entry.toFixed(2), "--b": +Math.min(1, senior).toFixed(2) } as CSSProperties} />
 <span className="inline-flex items-center gap-1">
 <span className="hidden sm:inline">직급별 연봉·복지</span>
 <span className="sm:hidden">상세 리포트</span>
 </span>
 <CardIcon name="arrow" className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
 </div>
 </div>
 </Link>
 );
});

export default function SalaryDbClient({
 companies,
 industryKo,
 listed = [],
 related,
}: {
 companies: CompanyIndexItem[];
 /** 업종 원문 → 한국어 라벨 (카드 표시·검색용, 서버에서 생성) */
 industryKo: Record<string, string>;
 /** 상세 쪽이 없는 상장사 */
 listed?: readonly ListedIndexItem[];
 /** 관련 계산기 — 서버에서 그려 넘긴다(목록 자료를 이 스크립트에 싣지 않는다, 2026-12-27) */
 related?: ReactNode;
}) {
 const [searchTerm, setSearchTerm] = useState("");
 const [tierFilter, setTierFilter] = useState<CompanyIndexItem["tier"] | "all">("all");
 const [sortByEntry, setSortByEntry] = useState(false);
 const grid = useRef<HTMLDivElement>(null);
 // 글자는 치는 대로 보이고, 카드 430장은 그다음에 바뀐다
 const deferredTerm = useDeferredValue(searchTerm);

 // 다른 쪽에서 "/salary-db?q=한화" 로 이어 줄 수 있게
 useEffect(() => {
 const asked = new URLSearchParams(window.location.search).get("q");
 if (asked) setSearchTerm(asked.slice(0, 40));
 }, []);

 /** 고르거나 정렬하면 화면에 보이는 카드가 새 자리로 미끄러진다 */
 const glide = (change: () => void) => flip(grid.current, () => flushSync(change));

 const hits = useMemo(() => suggestCompanies(findCompanies(companies, industryKo, searchTerm), listed, industryKo, searchTerm), [companies, industryKo, listed, searchTerm]);

 // 찾기 + tier 필터 + 신입 연봉 정렬. 데이터는 이미 경량 인덱스로 내려와 있어 추가 페이로드 0.
 const filteredCompanies = useMemo(() => {
 let list = findCompanies(companies, industryKo, deferredTerm);
 if (tierFilter !== "all") list = list.filter((c) => c.tier === tierFilter);
 // 정렬 기준: 신입 영끌(entryTotal) — 상세·랭킹 페이지의 기준과 통일.
 // 글로벌 본사 기업(isGlobal)은 국내 기업 뒤로 — 디렉터리 정렬이 사실상 랭킹으로
 // 읽히므로 NVIDIA 등이 최상단을 점유하지 않게 한다 (전국 랭킹 제외 원칙과 일관).
 if (sortByEntry)
 list = [...list].sort(
 (a, b) => Number(a.isGlobal) - Number(b.isGlobal) || b.entryTotal - a.entryTotal
 );
 return list;
 }, [companies, industryKo, deferredTerm, tierFilter, sortByEntry]);

 return (
 <main className="w-full min-h-screen bg-canvas pb-20">
 {/* Hero Section */}
 {/* 찾기 칸의 목록이 이 상자 아래로 내려온다 — 자르는 일은 배경 그림만. overflow-hidden 은 자동 광고가 기억하는 경로라 지우지 않고 뒤의 overflow-visible 이 이긴다 */}
 <section className="relative pt-28 pb-14 overflow-hidden overflow-visible text-center">
 <div className="absolute inset-0 overflow-hidden -z-10">
 <div className="absolute inset-0 bg-gradient-to-br from-canvas via-white firm-indigo-50" />
 <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-primary/15 rounded-full blur-[120px]" />
 </div>

 <div className="relative z-10 max-w-4xl mx-auto px-4">
 {/* 첫 화면 글은 처음부터 보인다 — 투명에서 나타나는 효과(fadeIn)는 가장 큰 글자가 그려지는 때를 0.5초 늦췄다(2026-12-26). 자리만 잡는다 */}
 <div data-ms-enter="">
 <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-electric/20 text-electric font-bold text-sm mb-6">
 <Database className="w-4 h-4" />
 Corporate Salary Database
 </div>
 <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-black tracking-tight mb-5 leading-[1.15] text-navy ">
 회사별 연봉 <span className="text-electric">데이터베이스</span>
 </h1>
 <p className="text-lg sm:text-xl text-faint-blue mb-10 max-w-2xl mx-auto font-medium">
 회사별 신입·시니어 연봉과 복지·근무시간. <br className="sm:hidden" />
 공시와 공개 자료로 정리한 추정치입니다.
 </p>

 {/* Search Bar */}
 <CompanySearch value={searchTerm} onChange={setSearchTerm} hits={hits} total={filteredCompanies.length} />
 </div>
 </div>
 </section>

 <div className="page-width pt-6">
 {/* 형제 허브 진입 — 회사 검색이 의도가 아니면 다른 차원으로 분기.
 모듈 id salary-db-hub: InternalLinkTracker 위임 클릭 계측(속성만). 이 파일의 목록 3곳이 같은 id —
 회사 카드 그리드는 안에 광고가 있어 컨테이너 대신 카드 링크마다 붙인다. 목적지는 dest_tpl 로 갈린다. */}
 <nav
 aria-label="다른 연봉 데이터 보기"
 data-msy-module="salary-db-hub"
 className="max-w-5xl mx-auto mb-8 grid grid-cols-2 md:grid-cols-3 gap-3"
 >
 {SIBLING_HUBS.map((h) => {
 const Icon = h.icon;
 return (
 <Link
 key={h.href}
 href={h.href}
 className="group flex items-center gap-3 p-4 bg-white border border-canvas-200 rounded-2xl hover:border-electric hover:shadow-md transition-all"
 >
 <div className="w-10 h-10 rounded-xl bg-electric-10 flex items-center justify-center shrink-0">
 <Icon className="w-5 h-5 text-electric" />
 </div>
 <div className="min-w-0">
 <p className="font-bold text-navy text-sm group-hover:text-electric transition-colors">
 {h.label}
 </p>
 <p className="text-[11.5px] text-faint-blue truncate">{h.sub}</p>
 </div>
 </Link>
 );
 })}
 </nav>

 {/* 모바일 전용 sticky 검색 — 스크롤해도 재검색 쉽게 */}
 <div className="md:hidden sticky top-16 z-30 -mx-4 px-4 py-2.5 mb-4 firm-canvas-95 backdrop-blur-md border-b border-canvas-200">
 <div className="relative">
 <Search
 className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-faint-blue pointer-events-none"
 aria-hidden
 />
 <input
 type="text"
 value={searchTerm}
 onChange={(e) => setSearchTerm(e.target.value)}
 placeholder={`${companies.length.toLocaleString("ko-KR")}개 기업 검색`}
 // 결과는 치는 대로 바뀐다 — 찾기 단추는 자판을 내린다
 onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }}
 className="w-full pl-9 pr-24 py-2.5 rounded-xl border border-canvas-200 bg-white text-sm font-medium text-navy placeholder:text-faint-blue focus:outline-none focus:border-electric"
 aria-label="기업 검색"
 autoComplete="off"
 enterKeyHint="search"
 />
 {searchTerm && (
 <>
 <span aria-hidden="true" className="pointer-events-none absolute right-11 top-1/2 -translate-y-1/2 text-[13px] font-bold tabular-nums text-electric">{`${filteredCompanies.length.toLocaleString("ko-KR")}곳`}</span>
 <button type="button" onClick={() => setSearchTerm("")} aria-label="검색어 지우기" className="absolute right-0 top-1/2 -mt-[22px] inline-flex h-11 w-11 items-center justify-center text-faint-blue">
 <X className="h-4 w-4" aria-hidden="true" />
 </button>
 </>
 )}
 </div>
 </div>

 {/* 검색바 직하 광고 */}
 <div className="max-w-3xl mx-auto mb-8">
 <HomeTopAd />
 </div>

 {/* Tier 필터 + 신입 연봉 정렬 — 휴대폰에서는 칩이 한 줄로 옆으로 밀리고(종전 세 줄), 그 아래 줄에 남은 회사 수와 정렬이 있다.
 이 묶음의 높이는 어느 폭에서도 종전보다 크지 않다(아래 카드 사이에 광고가 있다, 2026-12-27 실측). */}
 <div id="company-list" className="scroll-mt-36 firm-min-690px-scroll-mt-24 mb-2 min-[690px]:mb-[18px] min-[690px]:flex min-[690px]:items-center min-[690px]:gap-2">
 <div role="group" aria-label="기업 분류로 고르기" className="ms-chip-row min-[690px]:!m-0 firm-min-690px-flex-wrap min-[690px]:!p-0">
 {(
 ["all", "conglomerate", "unicorn", "startup", "foreign", "public"] as const
 ).map((t) => {
 const active = tierFilter === t;
 const count =
 t === "all"
 ? companies.length
 : companies.filter((c) => c.tier === t).length;
 return (
 <button
 key={t}
 type="button"
 // 고른 것을 다시 누르면 전체로 돌아간다
 onClick={() => glide(() => setTierFilter(active ? "all" : t))}
 aria-pressed={active}
 className={`inline-flex min-h-11 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border firm-px-3-5 text-[13px] font-bold transition-colors min-[690px]:min-h-9 min-[690px]:text-xs ${
 active
 ? "border-electric bg-electric text-white"
 : "border-canvas-200 bg-white text-muted-blue hover:border-electric hover:text-electric"
 }`}
 >
 {t === "all" ? "전체" : TIER_LABEL[t]}{" "}
 <span className={active ? "text-white/80" : "text-faint-blue"}>
 {count.toLocaleString("ko-KR")}
 </span>
 {active && t !== "all" && <X className="firm-clear h-3.5 w-3.5" aria-label="지우기" />}
 </button>
 );
 })}
 </div>
 <div className="mt-1 flex items-center justify-between gap-2 min-[690px]:ml-auto min-[690px]:mt-0">
 <span aria-hidden="true" className="whitespace-nowrap text-[13px] font-semibold tabular-nums text-muted-blue min-[690px]:hidden">
 {deferredTerm.trim() || tierFilter !== "all" ? `${filteredCompanies.length.toLocaleString("ko-KR")}곳 찾음` : "회사를 눌러 직급별 연봉 보기"}
 </span>
 <button
 type="button"
 onClick={() => glide(() => setSortByEntry((v) => !v))}
 aria-pressed={sortByEntry}
 className={`inline-flex min-h-11 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border firm-px-3-5 text-[13px] font-bold transition-colors sm:min-h-9 min-[690px]:text-xs ${
 sortByEntry
 ? "border-electric bg-electric text-white"
 : "border-canvas-200 bg-white text-muted-blue hover:border-electric hover:text-electric"
 }`}
 >
 <TrendingUp className="w-3.5 h-3.5" aria-hidden />
 신입 영끌 높은순
 </button>
 </div>
 </div>

 {/* Company Grid */}
 <div ref={grid} className="ms-co-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
   <CardIconSprite />
 {filteredCompanies.map((company, idx) => (
 <Fragment key={company.id}>
 {/* 카드 430장이 처음부터 보인다. 스크롤로 들어올 때의 움직임은 사이트 공통 엔진(src/lib/motion/reveal.ts)이 맡는다 */}
 <div>
 <CompanyCard company={company} industry={industryKo[company.industry] ?? company.industry} />
 </div>
 {/* 6번째 카드 직후 중간 광고 — 회사 비교 스크롤 정점 */}
 {idx === 5 && filteredCompanies.length > 6 && (
 <div className="md:col-span-2 lg:col-span-3 my-2">
 <CalcResultAd />
 </div>
 )}
 {/* 실험 #1 (docs/ad-experiments.md, 운영자 승인 2026-08-17): display-2
     추가 배치 — 18번째 카드 직후(CalcResultAd와 InArticleAd 사이 스크롤 중간).
     env NEXT_PUBLIC_ADSENSE_SLOT_DISPLAY_2 미설정 시 자동 미렌더. */}
 {idx === 17 && filteredCompanies.length > 18 && (
 <div className="md:col-span-2 lg:col-span-3 my-2">
 <Display2Ad />
 </div>
 )}
 </Fragment>
 ))}
 </div>

 {filteredCompanies.length === 0 && (
 <div className="text-center py-20">
 <Building2 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
 {/* 상세 카드는 없어도 공시 평균연봉 쪽이 있는 상장사 */}
 {hits.length > 0 && (
 <div data-msy-module="salary-db-hub" className="mb-6 flex flex-wrap justify-center gap-2">
 {hits.map((hit) => (
 <Link key={hit.href} href={hit.href} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-electric px-5 text-sm font-bold text-white">
 {`${hit.name} ${hit.sub} ${hit.pay}`}
 <ArrowRight className="w-4 h-4" aria-hidden />
 </Link>
 ))}
 </div>
 )}
 <h3 className="text-xl font-bold text-foreground mb-2">{hits.length > 0 ? "상세 자료는 아직 없습니다" : "검색 결과가 없습니다"}</h3>
 <p className="text-muted-foreground mb-6">
 아직 등록되지 않은 기업이거나 검색어를 확인해주세요.<br />
 (현재 {companies.length.toLocaleString("ko-KR")}개 기업 데이터 제공 중)
 </p>
 {/* dead-end 방지 — 인기 회사 바로가기 + 계산기 CTA */}
 <div data-msy-module="salary-db-hub" className="flex flex-wrap justify-center gap-2 mb-4">
 {POPULAR_COMPANIES.map((c) => (
 <Link
 key={c.id}
 href={`/salary-db/${c.id}`}
 className="px-4 py-2 rounded-full bg-white border border-canvas-200 text-sm font-bold text-navy hover:border-electric hover:text-electric transition-colors"
 >
 {c.name} 연봉
 </Link>
 ))}
 </div>
 <Link
 href="/"
 className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-electric text-white text-sm font-bold hover:bg-blue-600 transition-colors"
 >
 <Calculator className="w-4 h-4" aria-hidden />
 연봉만 알면 실수령액 바로 계산
 <ArrowRight className="w-4 h-4" aria-hidden />
 </Link>
 </div>
 )}

 {/* 계산기 크로스링크 — 유입 엔진(#2)에서 수익 #1·#3으로 순환 */}
 <div className="max-w-5xl mx-auto mt-12">
 {related}
 </div>

 {/* 회사 그리드 후 광고 + 쿠팡 */}
 <div className="max-w-3xl mx-auto mt-6">
 <InArticleAd />
 <CoupangBanner
 responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }}
 />
 </div>
 </div>
 </main>
 );
}
