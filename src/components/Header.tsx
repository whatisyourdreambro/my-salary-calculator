// src/components/Header.tsx
//
// 메인 헤더 — 데스크톱 nav + 모바일 메뉴 통합.
// 동적 분기(isScrolled, pathname) 인라인 style은 hover handler와 결합돼 유지.
// Dropdown·MobileDropdown·navConfig는 별도 파일로 분리되어 있음.

"use client";

import Link from "@/components/AppLink";
import { usePathname } from "next/navigation";
import { useState, useEffect, useLayoutEffect, useRef, type CSSProperties, type MouseEvent } from "react";
import { createPortal, flushSync } from "react-dom";
import { useModalDialog } from "@/hooks/useModalDialog";
import { subscribeMediaQuery } from "@/lib/mediaQueryListener";
import Logo from "./Logo";
import { Building2, Calculator, CircleCheck, Clock3, LayoutDashboard, Search } from "lucide-react";
import { companyCountKo } from "@/config/site";
import { navConfig, type NavItem } from "./header/navConfig";
import { navConfigEn } from "./header/navConfigEn";
import DesktopDropdown from "./header/DesktopDropdown";
import MobileDropdown from "./header/MobileDropdown";
import ThemeToggle from "./header/ThemeToggle";
import LocaleSwitcher from "./header/LocaleSwitcher";
import HeaderSearch from "./header/HeaderSearch";
import FavoritesBadge, { FavoritesCount } from "./header/FavoritesBadge";
import SavedInMenu from "./header/SavedInMenu";
import { CATEGORY_LOOKS } from "./header/categoryLook";
import { openFrom, openSearch } from "./header/openFrom";
import { useFavorites } from "./header/useFavorites";
import { isEdgeRenderedPath } from "@/lib/edgeRenderedPaths";

/** 세 줄 ↔ ✕ — 메뉴가 열리면 줄이 돌아 ✕ 가 된다(globals.css .ms-burger) */
const Burger = ({ crossed = false }: { crossed?: boolean }) => (
 <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className={crossed ? "ms-burger ms-crossed" : "ms-burger"}>
 <path d="M4 6h16" /><path d="M4 12h16" /><path d="M4 18h16" />
 </svg>
);

/** 휴대폰 메뉴 맨 위의 두 단추 — 가장 많이 쓰는 두 가지 */
const topTools = (en: boolean) => en
 ? [
 { name: "Take-home salary", note: "After tax and insurance", href: "/en", Icon: Calculator, tone: "--chart-3" },
 { name: "Compare job offers", note: "Side by side", href: "/en/tools/offer-compare", Icon: Building2, tone: "--chart-1" },
 ]
 : [
 { name: "연봉 계산기", note: "세후 월급 바로 보기", href: "/", Icon: Calculator, tone: "--chart-3" },
 { name: "회사 연봉 찾기", note: `${companyCountKo} 직급별 연봉`, href: "/salary-db", Icon: Building2, tone: "--chart-1" },
 ];

const categoryOf = (items: readonly NavItem[], pathname: string) =>
 items.find((item) => item.type === "dropdown" && item.items.some((link) => link.href === pathname))?.name ?? null;

export default function Header() {
 const pathname = usePathname();
 // 2026-09-23 CPU 한도(1102) 대응: 요청마다 Worker 에서 SSR 되는 경로(공유·용어집·QnA 상세)는
 // 메가메뉴 패널(데스크톱 7개 + 모바일 dialog 7개, ~330KB·SVG 350개)을 매 요청 React 로 그려
 // 무료 플랜 CPU 10ms 를 넘겼다. 그 경로에서만 패널 내용을 하이드레이션 뒤 렌더한다 —
 // 상단 바·드롭다운 트리거·dialog 골격은 SSR 그대로라 화면·접근성 트리는 동일하고,
 // 서버와 클라이언트 첫 렌더가 모두 "패널 비움"이라 하이드레이션 불일치도 없다.
 // 프리렌더 페이지는 데스크톱 패널 전체를 SSR 해 모든 내비 링크의 크롤 경로를 유지한다.
 // 같은 링크를 반복하는 모바일 dialog의 패널 내용은 메뉴를 열 때 렌더한다.
 // 닫힌 메뉴의 큰 HTML·DOM을 첫 화면에 만들지 않으며 서버/클라이언트 초기 상태는 동일하다.
 const [isHydrated, setIsHydrated] = useState(false);
 // 2026-11-15 N2-perf-01: Pages 정적 빌드는 아래 deferPanels 가 상수 false 라 isHydrated 를 읽지 않는다 —
 // 그 빌드에서는 플립을 건너뛰어 하이드레이션 직후 헤더·메가메뉴 전체를 한 번 더 그리지 않는다(DOM 변화 없음).
 useEffect(() => { if (process.env.NEXT_PUBLIC_PAGES_STATIC_EXPORT !== "1") setIsHydrated(true); }, []);
 // Pages serves the /share shell and static 404 at other URLs. Their first
 // client render must retain the same full panels as the exported document.
 // Keep the historical request-time SSR optimization in ordinary Next builds.
 const deferPanels = process.env.NEXT_PUBLIC_PAGES_STATIC_EXPORT !== "1" && isEdgeRenderedPath(pathname) && !isHydrated;
 // /en 트리는 영어 메뉴 — 영어판이 있는 페이지만 링크 (navConfigEn 주석 참고)
 const isEn = pathname === "/en" || pathname.startsWith("/en/");
 const activeNavConfig = isEn ? navConfigEn : navConfig;
 const categories = activeNavConfig.filter((item) => item.type === "dropdown");
 const dashboardLabel = isEn ? "Dashboard" : "대시보드";
 const mobileMenuAriaLabel = isEn ? "Open menu" : "메뉴 열기";
 const dashboardHref = isEn ? "/en/dashboard" : "/dashboard";
 const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
 const [hasOpenedMobileMenu, setHasOpenedMobileMenu] = useState(false);
 const [isScrolled, setIsScrolled] = useState(false);
 const mobileDialog = useRef<HTMLDialogElement>(null);
 const menuButton = useRef<HTMLButtonElement>(null);
 /** 휴대폰 메뉴에서 열린 묶음 하나와, 한 번이라도 연 묶음들(그 묶음의 링크만 그린다 — 처음 열 때 링크 110개를 한꺼번에 그리지 않게) */
 const [openCategory, setOpenCategory] = useState(() => categoryOf(activeNavConfig, pathname));
 const [drawn, setDrawn] = useState<ReadonlySet<string>>(() => new Set());
 const { items: saved, ticks } = useFavorites(isEn);
 const closeMenu = () => setIsMobileMenuOpen(false);
 useLayoutEffect(() => { if (isMobileMenuOpen) openFrom(mobileDialog.current, menuButton.current); }, [isMobileMenuOpen]);
 useModalDialog(isMobileMenuOpen, mobileDialog, menuButton);

 // 메뉴의 움직임(묶음이 미끄러지기, 옆으로 밀어 닫기)은 메뉴를 처음 열 때 받는다. 받기 전에는 움직임 없이 그대로 바뀐다
 const motion = useRef<typeof import("@/lib/motion/swipe") | null>(null);
 useEffect(() => {
 if (!isMobileMenuOpen) return;
 let stop: (() => void) | undefined;
 let left = false;
 if (typeof window !== "undefined") import("@/lib/motion/swipe").then((module) => {
 motion.current = module;
 if (!left && mobileDialog.current) stop = module.swipeAway(mobileDialog.current, () => setIsMobileMenuOpen(false));
 }, () => {});
 return () => { left = true; stop?.(); };
 }, [isMobileMenuOpen]);

 /** 묶음은 한 번에 하나만 — 위의 묶음이 닫혀도 누른 제목은 손가락 밑에 그대로 있고, 나머지가 제자리로 미끄러진다.
 * open 이면 열어 둔 채 줄인 목록만 마저 편다("모두 보기") */
 const toggleCategory = (name: string, button: HTMLElement, open = false) => {
 const dialog = mobileDialog.current;
 const top = button.getBoundingClientRect().top;
 const change = () => {
 flushSync(() => {
 setOpenCategory((now) => (now === name && !open ? null : name));
 setDrawn((now) => new Set(now).add(name));
 });
 if (dialog && button.isConnected) dialog.scrollTop += button.getBoundingClientRect().top - top;
 };
 if (motion.current) motion.current.flip(button.closest("nav"), change, ":scope > *", "hsl(var(--background))");
 else change();
 };

 useEffect(() => {
 const wide = window.matchMedia("(min-width: 1280px)");
 const closeOnDesktop = () => { if (wide.matches) setIsMobileMenuOpen(false); };
 // Safari 13 이하엔 MediaQueryList.addEventListener 가 없다 → addListener 폴백(루트 레이아웃 throw 방지).
 return subscribeMediaQuery(wide, closeOnDesktop);
 }, []);

 // 2026-08-26 Phase 4 배포 2: framer useScroll → 순수 passive 리스너.
 // 루트 Header 의 framer import 는 전 페이지 First Load JS 에 실리므로 제거.
 // (동일 상태로의 setState 는 React 가 리렌더를 생략 — 스크롤당 비용 없음)
 useEffect(() => {
 const onScroll = () => setIsScrolled(window.scrollY > 20);
 onScroll(); // 앵커 진입 등 초기 스크롤 위치 반영
 window.addEventListener("scroll", onScroll, { passive: true });
 return () => window.removeEventListener("scroll", onScroll);
 }, []);

 useEffect(() => {
 setIsMobileMenuOpen(false);
 setOpenCategory(categoryOf(activeNavConfig, pathname));
 }, [activeNavConfig, pathname]);

 // 없는 쪽(404)이면 비슷한 쪽을 찾아 주는 조각을 받아 그 자리에 그린다(MissingPageHelp.tsx 머리말)
 const [missing, setMissing] = useState<{ box: HTMLElement; Help: typeof import("./header/MissingPageHelp").default } | null>(null);
 useEffect(() => {
 const box = document.querySelector<HTMLElement>("[data-missing-page]");
 if (!box) { setMissing(null); return; }
 if (typeof window !== "undefined") import("./header/MissingPageHelp").then((module) => setMissing({ box, Help: module.default }), () => {});
 }, [pathname]);

 // 넓은 화면의 메뉴: 마우스가 지나는 항목 뒤로 바탕이 미끄러진다. 자리는 CSS 변수로만 바꾼다(다시 그리지 않는다, globals.css .ms-nav-strip)
 const strip = useRef<HTMLSpanElement>(null);
 const followPointer = (event: MouseEvent<HTMLElement>) => {
 const bar = strip.current;
 if (!bar || !(event.target instanceof Element)) return;
 let item: Element | null = event.target;
 while (item && item.parentElement !== event.currentTarget) item = item.parentElement;
 if (!(item instanceof HTMLElement) || item === bar) return;
 bar.toggleAttribute("data-first", !bar.hasAttribute("data-on"));
 bar.style.setProperty("--l", `${item.offsetLeft}px`);
 bar.style.setProperty("--r", `${item.offsetLeft + item.offsetWidth}px`);
 bar.setAttribute("data-on", "");
 };

 // 2026-08-24 점검: 배경·보더를 인라인 hex → Tailwind 클래스로 이전.
 // 인라인 스타일은 .dark 오버라이드가 닿지 않아 다크모드에서 헤더만 밝게 남던
 // 전 페이지 결함의 원인이었다 (클래스 방식은 FOUC 없이 테마 전환에 반응).
 const headerSurface = isScrolled || isMobileMenuOpen
 ? "bg-card border-border"
 : "bg-background border-border";

 return (
 <>
 <header
 lang={isEn ? "en" : "ko"}
 className={`fixed top-0 left-0 right-0 z-50 border-b transition-colors duration-150 motion-reduce:transition-none ${headerSurface}`}
 style={{
 boxShadow: isScrolled ? "0 4px 16px -12px rgb(15 23 42 / 0.25)" : "none",
 // CLS 방어: padding 고정 (스크롤 상태와 무관)
 padding: "12px 0",
 minHeight: 64,
 }}
 >
 <nav className="page-width max-w-[96rem]" aria-label={isEn ? "Main menu" : "주 메뉴"}>
 <div className="flex items-center justify-between gap-2">
 {/* Logo */}
 <div className="flex-shrink-0 z-50">
 <Link href={isEn ? "/en" : "/"} aria-label={isEn ? "Money Salary home" : "Money Salary — 머니샐러리 홈"} className="ms-interactive hover:!translate-y-0 hover:!shadow-none flex min-h-11 items-center gap-2 rounded-lg no-underline">
 <Logo className="h-8 w-8 min-[480px]:hidden text-electric" />
 <Logo
 className="hidden min-[480px]:block h-8 sm:h-9 w-auto text-electric"
 showText={true}
 />
 </Link>
 </div>

 {/* Desktop navigation and the money checklist shortcut.
 모듈 id header-nav: InternalLinkTracker 위임 클릭 계측(속성만). 안쪽 header-work-clock·header-money-check 는 closest() 로 우선한다. */}
 <div data-msy-module="header-nav" onMouseOver={followPointer} onMouseLeave={() => strip.current?.removeAttribute("data-on")} className="ms-nav relative isolate hidden xl:flex items-center gap-0 2xl:gap-0.5 flex-1 justify-center min-w-0">
 <span ref={strip} aria-hidden="true" className="ms-nav-strip" />
 {activeNavConfig.map((item) =>
 item.type === "dropdown" ? (
 <DesktopDropdown
 key={item.name}
 item={item}
 pathname={pathname}
 locale={isEn ? "en" : "ko"}
 deferPanel={deferPanels}
 />
 ) : (
 <Link
 key={item.name}
 href={item.href}
 data-msy-module={item.href === "/work-clock" ? "header-work-clock" : item.featured ? "header-money-check" : undefined}
 aria-current={pathname === item.href ? "page" : undefined}
 className={`ms-interactive hover:!translate-y-0 hover:!shadow-none inline-flex min-h-11 items-center gap-1.5 px-2 2xl:px-3 py-2 text-sm font-medium rounded-lg whitespace-nowrap no-underline hover:text-link ${
 item.featured || pathname === item.href
 ? "text-link bg-accent font-semibold"
 : "text-muted-foreground"
 }`}
 >
 {item.featured && <CircleCheck size={15} aria-hidden="true" />}
 {item.href === "/work-clock" && <Clock3 size={15} aria-hidden="true" />}
 {item.name}
 </Link>
 )
 )}
 </div>

 {/* Right Actions */}
 <div className="flex items-center gap-1 sm:gap-2 z-50 flex-shrink-0">
 {!isEn && <Link
 href="/work-clock"
 aria-label="월급 시계"
 data-msy-module="header-work-clock"
 aria-current={pathname === "/work-clock" ? "page" : undefined}
 className="ms-interactive hover:!translate-y-0 hover:!shadow-none inline-flex xl:hidden min-h-11 items-center justify-center gap-1 rounded-xl border border-border bg-accent px-2 text-xs font-semibold text-link no-underline whitespace-nowrap"
 >
 <Clock3 size={15} aria-hidden="true" /><span className="hidden min-[360px]:inline">월급 시계</span>
 </Link>}
 <HeaderSearch />
 {/* Compact headers keep language and saved pages accessible from the menu. */}
 <div className="hidden lg:block"><LocaleSwitcher /></div>
 <ThemeToggle />
 {/* 즐겨찾기 배지 — 저장 0개면 미렌더 (재방문 루프 진입점) */}
 <div className="hidden 2xl:block"><FavoritesBadge /></div>
 {/* Dashboard CTA — compact phones use the menu; wide desktops add the label. */}
 <Link
 href={dashboardHref}
 aria-label={dashboardLabel}
 data-favorites-home=""
 className="ms-interactive hover:!translate-y-0 hover:!shadow-none relative hidden md:inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium text-foreground bg-secondary border border-border rounded-xl no-underline whitespace-nowrap hover:bg-accent"
 >
 <LayoutDashboard size={14} aria-hidden="true" />
 <span className="hidden 2xl:inline">{dashboardLabel}</span>
 <FavoritesCount count={saved.length} ticks={ticks} className="2xl:hidden" />
 </Link>

 {/* Mobile Menu Toggle — xl(1280px) 미만에서 노출 */}
 <div className="xl:hidden">
 <button
 ref={menuButton}
 type="button"
 data-favorites-home=""
 onClick={() => { setHasOpenedMobileMenu(true); setIsMobileMenuOpen(!isMobileMenuOpen); }}
 className={`ms-interactive hover:!translate-y-0 hover:!shadow-none relative flex min-w-11 min-h-11 items-center justify-center cursor-pointer p-2 rounded-xl border-none text-foreground transition-colors hover:bg-secondary ${
 isMobileMenuOpen ? "bg-secondary" : "bg-transparent"
 }`}
 aria-label={mobileMenuAriaLabel}
 aria-expanded={isMobileMenuOpen}
 aria-controls="mobile-nav-menu"
 >
 <Burger />
 <FavoritesCount count={saved.length} ticks={ticks} className="md:hidden" />
 </button>
 </div>
 </div>
 </div>
 </nav>
 </header>

 {/* Desktop panels preserve every navigation destination in server HTML.
     Keep the mobile dialog and controls mounted; render its duplicate panel content on open. */}
 <dialog
 ref={mobileDialog}
 id="mobile-nav-menu"
 data-ms-dialog="full"
 data-ms-unfold=""
 lang={isEn ? "en" : "ko"}
 onClick={(event) => {
 // A current-language link keeps the pathname, so the route-change effect cannot close it.
 // Preserve the anchor's default navigation and all modified/new-window clicks.
 if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
 !(event.target instanceof Element)) return;
 const anchor = event.target.closest("a[href]");
 if (!(anchor instanceof HTMLAnchorElement) || !event.currentTarget.contains(anchor) ||
 anchor.hasAttribute("download") || (anchor.target && anchor.target.toLowerCase() !== "_self")) return;
 const destination = new URL(anchor.href, window.location.href);
 if (destination.origin === window.location.origin && destination.pathname === pathname) {
 setIsMobileMenuOpen(false);
 }
 }}
 onCancel={(event) => { event.preventDefault(); setIsMobileMenuOpen(false); }}
 aria-label={isEn ? "Mobile menu" : "모바일 메뉴"}
 className="fixed inset-0 m-0 h-dvh w-screen max-h-none max-w-none overflow-y-auto overscroll-contain border-0 bg-card text-foreground touch-pan-y backdrop:bg-black/40"
 style={{
 paddingTop: "env(safe-area-inset-top, 0)",
 paddingBottom: "env(safe-area-inset-bottom, 0)",
 }}
 >
 <div className="flex items-center justify-between gap-4 border-b border-border py-2.5 pl-5 pr-3 sm:pr-5">
 <p className="font-bold">{isEn ? "Explore Moneysalary" : "머니샐러리 메뉴"}</p>
 <button type="button" autoFocus onClick={closeMenu} aria-label={isEn ? "Close menu" : "메뉴 닫기"} className="ms-button ms-button-ghost min-h-11 min-w-11 !p-2 !text-foreground">
 <Burger crossed />
 </button>
 </div>
 <div className="mx-auto grid w-full max-w-2xl grid-cols-1 gap-3 px-4 pt-4 pb-20 sm:px-5">
 {/* 찾기 칸처럼 생긴 단추 — 누르면 메뉴가 닫히며 검색 창이 이 자리에서 펼쳐진다 */}
 <button type="button" onClick={(event) => { openSearch({ from: event.currentTarget }); closeMenu(); }} className="flex min-h-12 w-full items-center gap-3 rounded-xl border border-[hsl(var(--input))] bg-card px-4 text-left text-[15px] font-medium text-muted-foreground hover:border-primary">
 <Search size={18} aria-hidden="true" className="text-link" />
 {isEn ? "Search calculators & guides" : "회사·계산기·가이드 검색"}
 </button>
 <div className="grid grid-cols-2 gap-3">
 {topTools(isEn).map(({ name, note, href, Icon, tone }) => (
 <Link key={href} href={href} onClick={closeMenu} aria-current={pathname === href ? "page" : undefined} className="flex flex-col gap-2 rounded-2xl border border-border bg-background p-3.5 no-underline hover:border-primary/50">
 <span aria-hidden="true" className="ms-tile" style={{ "--c": `var(${tone})` } as CSSProperties}><Icon size={20} /></span>
 <span>
 <span className="block text-base font-bold leading-6 text-foreground">{name}</span>
 <span className="block text-xs leading-5 text-muted-foreground">{note}</span>
 </span>
 </Link>
 ))}
 </div>
 {hasOpenedMobileMenu && <SavedInMenu items={saved} english={isEn} dashboard={dashboardHref} onClose={closeMenu} />}

 {/* Nav items — 모듈 id header-nav: 데스크톱 메뉴와 같은 위임 클릭 계측(속성만) */}
 <nav
 aria-label={isEn ? "Main menu" : "주 메뉴"}
 data-msy-module="header-nav"
 data-ms-cascade="4"
 className="overflow-hidden rounded-2xl border border-border bg-background"
 >
 {activeNavConfig.map((item) =>
 item.type === "link" ? (
 <Link
 key={item.href}
 href={item.href}
 data-msy-module={item.href === "/work-clock" ? "header-work-clock" : item.featured ? "header-money-check" : undefined}
 aria-current={pathname === item.href ? "page" : undefined}
 onClick={closeMenu}
 className={`ms-interactive hover:!translate-y-0 hover:!shadow-none flex min-h-14 items-center gap-3 border-b border-border px-4 text-base font-semibold no-underline last:border-b-0 ${
 pathname === item.href ? "bg-accent text-link" : "text-foreground hover:bg-secondary"
 }`}
 >
 <span aria-hidden="true" className="flex w-10 justify-center text-link">{item.featured ? <CircleCheck size={21} /> : <Clock3 size={21} />}</span>
 {item.name}
 {item.badge === "NEW" && <span className="rounded-md bg-primary px-1.5 py-0.5 text-[11px] font-semibold text-primary-foreground">NEW</span>}
 </Link>
 ) : (
 <MobileDropdown
 key={item.name}
 item={item}
 pathname={pathname}
 onClose={closeMenu}
 locale={isEn ? "en" : "ko"}
 deferPanel={deferPanels || !hasOpenedMobileMenu || (openCategory !== item.name && !drawn.has(item.name))}
 look={CATEGORY_LOOKS[categories.indexOf(item)]}
 open={openCategory === item.name}
 onToggle={toggleCategory}
 cascade={drawn.size > 0}
 brief={!drawn.has(item.name)}
 />
 )
 )}
 </nav>
 {/* Locale Switcher (mobile)와 대시보드 — 자주 쓰지 않는 둘은 맨 아래 */}
 <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
 <LocaleSwitcher variant="mobile" />
 <Link href={dashboardHref} onClick={closeMenu} className="ms-button ms-button-secondary no-underline">
 <LayoutDashboard size={18} aria-hidden="true" />
 {isEn ? "Open my dashboard" : "내 대시보드 열기"}
 </Link>
 </div>
 </div>
 </dialog>
 {missing && createPortal(<missing.Help box={missing.box} path={pathname} />, missing.box)}
 </>
 );
}
