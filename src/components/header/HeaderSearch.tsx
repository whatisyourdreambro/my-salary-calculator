// src/components/header/HeaderSearch.tsx
//
// 헤더 통합 검색 — 단추와, 누르는 즉시 뜨는 창(찾는 칸)까지만 여기 있다. 창의 내용(SearchBody.tsx)과 검색 목록은 처음 누를 때 받는다.
// 키보드 단축키 (Cmd/Ctrl+K) 로도 열림.
//
// 2026-12-27: 종전에는 첫 글자를 친 뒤에야 계산기 수식까지 든 목록(gzip 547KB)을 받아 느린 휴대폰은 몇 초 동안 "검색 중…"이었다.
// 이제 단추에 손이 닿는 순간 가벼운 목록(85KB)을 받고, 모든 쪽에 실리는 이 파일에는 창을 여닫는 일만 남겼다.

"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { Search, X } from "lucide-react";
import { useModalDialog } from "@/hooks/useModalDialog";
import { usePresence } from "@/hooks/usePresence";
import { hasOtherOpenModal } from "@/lib/modalFocus";
import { SEASON_KEY } from "@/config/seasonKey.generated";
import { openFrom, SEARCH_EVENT, type SearchRequest } from "./openFrom";
import type { SearchControl } from "./SearchBody";

// ★ import() 는 반드시 아래 삼항식의 참 분기 안에 둔다 (2026-09-25 B1, CF Workers 1102 대응).
// edge 서버 컴파일은 비동기 청크를 분리하지 않아, 서버에서 한 번도 실행되지 않는 이 import 가
// 검색 목록을 glossary·qna·share·company edge 함수의 공유 청크에 인라인했고,
// 콜드 isolate 마다 파싱 비용이 CPU 10ms 한도를 잡아먹었다. SWC 가 서버·edge 컴파일에서
// `typeof window` 를 "undefined" 로 치환 → webpack ConstPlugin 이 죽은 분기를 순회하지 않아
// 의존성 자체가 등록되지 않는다. 클라이언트 번들은 그대로다.
// `if (typeof window === "undefined") throw ...` 뒤에 import 를 두는 조기 반환 방식은 효과가 없다.
// 회귀 감시: 빌드 후 node scripts/verify-edge-bundle.mjs (edge 소스맵에 검색 목록이 있으면 exit 1).
type BodyModule = typeof import("./SearchBody");
let bodyPromise: Promise<BodyModule> | null = null;
function loadBody(): Promise<BodyModule> {
  bodyPromise ??= typeof window !== "undefined" ? import("./SearchBody") : Promise.reject(new Error("search is client-only"));
  bodyPromise.catch(() => { bodyPromise = null; });
  return bodyPromise;
}

// 시즌 검색 칩(ko) — 교체 단위. 활성 세트는 빌드 시점 키 SEASON_KEY 가 고른다 (S1-1 2026-09-11):
// ~9/25 SEP → 9/26 OCT → 12/1 DEC 자동(KST), JAN 은 src/lib/seasonKey.ts SEASON_KEY_OVERRIDE 로 수동.
// 클라이언트 컴포넌트라 new Date() 대신 빌드 상수를 써야 서버·클라 칩이 일치한다(hydration).
const KO_CHIP_SETS = {
  // 9월 추석 세트 — 전면 최적화 (운영자 지시 2026-09-02)
  SEP: ["추석 상여금", "연말정산", "성과급", "퇴직금", "삼성전자", "DSR", "IRP"],
  // 10월 연말정산 예열 세트 (2026-09-05 사전 제작) — 검색 인덱스에 /year-end-tax-preview 존재
  OCT: ["연말정산 미리보기", "연말정산", "성과급", "퇴직금", "삼성전자", "DSR", "IRP"],
  // 12월 연말정산 마감·TAI 세트 (2026-09-05 사전 제작) — 칩 전부 검색 인덱스 매치 확인
  // ("TAI" 는 삼성 성과급 계산기 description 매치). 지급률 수치 칩 금지.
  DEC: ["연말정산", "TAI", "신용카드", "의료비", "성과급", "삼성전자", "IRP"],
  // 1월 간소화·OPI 세트 (2026-09-05 사전 제작) — "연말정산 간소화" 는 인덱스 0건이라 "연말정산"
  // 으로 대체, "2027 연봉" → /table/2027/annual, "13월의 월급" → /calc/january-bonus 매치 확인.
  JAN: ["연말정산", "OPI", "신용카드", "2027 연봉", "13월의 월급", "삼성전자", "IRP"],
} as const;
// 네 키 전부 정의돼 있어야 KO_CHIP_SETS[SEASON_KEY] 가 타입 검사를 통과한다 — 키 추가 시 함께 추가.

// /en 페이지 UI 문구 분기 — 푸터의 /en 분기와 동일 패턴
const SEARCH_STRINGS = {
  ko: {
    trigger: "검색",
    ariaOpen: "검색 열기",
    ariaSearch: "사이트 검색",
    ariaClose: "닫기",
    ariaClear: "검색어 지우기",
    placeholder: "회사·계산기·가이드 검색",
    loading: "불러오는 중…",
    loadError: "검색을 불러오지 못했습니다.",
    retry: "다시 시도",
    // 빌드 시점 시즌 키로 자동 선택 (S1-1) — 수동 교체 금지
    chips: KO_CHIP_SETS[SEASON_KEY],
  },
  en: {
    trigger: "Search",
    ariaOpen: "Open search",
    ariaSearch: "Site search",
    ariaClose: "Close",
    ariaClear: "Clear search",
    placeholder: "Search calculators & guides",
    loading: "Loading…",
    loadError: "Search could not load.",
    retry: "Try again",
    chips: ["Salary", "Flat tax", "Currency", "Insurance", "Help"],
  },
} as const;

export default function HeaderSearch() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [Body, setBody] = useState<BodyModule["default"] | null>(null);
  const [failed, setFailed] = useState(false);
  const [shortcut, setShortcut] = useState("⌘K");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  /** 창이 펼쳐져 나올 자리 / 닫은 뒤 초점이 돌아갈 곳(단축키로 열었으면 열기 전 자리) */
  const fromRef = useRef<Element | null>(null);
  const backRef = useRef<HTMLElement | null>(null);
  /** 내용이 채워 넣는 손잡이 — 화살표·Enter 를 넘긴다 */
  const control = useRef<SearchControl | null>(null);
  /** 결과가 오기 전에 누른 Enter — 결과가 오면 첫 항목으로 이동한다(글을 더 치면 취소) */
  const waiting = useRef(false);
  useLayoutEffect(() => { if (isOpen) openFrom(dialogRef.current, fromRef.current); }, [isOpen]);
  useModalDialog(isOpen, dialogRef, backRef);
  // 닫힌 뒤 나가는 동안(0.24초)만 그려 둔다 — 그동안 앞서 찾은 결과도 그대로 보인다
  const { shown } = usePresence(isOpen, 260);
  const pathname = usePathname();
  const isEn = pathname === "/en" || pathname?.startsWith("/en/");
  const S = isEn ? SEARCH_STRINGS.en : SEARCH_STRINGS.ko;

  const load = useCallback(() => {
    setFailed(false);
    loadBody().then((module) => setBody(() => module.default), () => setFailed(true));
  }, []);
  const open = useCallback((from: Element | null, back: HTMLElement | null, text = "") => {
    fromRef.current = from;
    backRef.current = back;
    load();
    if (text) setQuery(text);
    setIsOpen(true);
  }, [load]);
  const close = useCallback(() => setIsOpen(false), []);

  /** 창을 마지막으로 쓴 때 — 고르면 창이 먼저 닫히고 쪽은 그다음에 바뀐다 */
  const usedAt = useRef(-Infinity);
  useEffect(() => {
    if (!isOpen) return;
    return () => { usedAt.current = performance.now(); };
  }, [isOpen]);
  useEffect(() => {
    setIsOpen(false);
    // 검색에서 골라 온 쪽이면 초점을 새 본문의 머리에 둔다 — 그대로 두면 머리글(찾기 단추나 <body>)에 남아, 자판만 쓰는 사람은 메뉴를 다시 지나야 했다(2026-12-28)
    if (performance.now() - usedAt.current > 5000) return;
    const timer = setTimeout(() => {
      const main = document.getElementById("main-content");
      if (!main || (document.activeElement !== document.body && document.activeElement !== triggerRef.current)) return;
      main.tabIndex = -1;
      main.addEventListener("blur", () => main.removeAttribute("tabindex"), { once: true });
      main.focus({ preventScroll: true });
    }, 60);
    return () => clearTimeout(timer);
  }, [pathname]);
  useEffect(() => {
    if (shown) return;
    setQuery("");
    waiting.current = false;
  }, [shown]);

  useEffect(() => {
    // 자판에 ⌘ 이 없는 기기에는 Ctrl 로 적는다(칸 너비는 같다)
    if (!/Mac|iP(?:hone|ad|od)/.test(navigator.platform)) setShortcut("Ctrl K");
    // Cmd/Ctrl+K opens search only when another modal is not active.
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        if (hasOtherOpenModal(dialogRef.current)) return;
        e.preventDefault();
        open(triggerRef.current, null);
      }
    };
    const handleRequest = (event: Event) => {
      const { from, query: text } = (event as CustomEvent<SearchRequest>).detail ?? {};
      open(from ?? triggerRef.current, triggerRef.current, text);
    };
    window.addEventListener("keydown", handleKey);
    window.addEventListener(SEARCH_EVENT, handleRequest);
    return () => {
      window.removeEventListener("keydown", handleKey);
      window.removeEventListener(SEARCH_EVENT, handleRequest);
    };
  }, [open]);

  return (
    <>
      {/* One labelled trigger stays visible at every width; only the shortcut hint is optional. */}
      <button
        ref={triggerRef}
        type="button"
        onPointerDown={load}
        onClick={() => { if (!hasOtherOpenModal(dialogRef.current)) open(triggerRef.current, triggerRef.current); }}
        aria-label={S.ariaOpen}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-keyshortcuts="Control+K Meta+K"
        className="ms-interactive hover:!translate-y-0 hover:!shadow-none inline-flex shrink-0 min-h-11 items-center justify-center gap-2 whitespace-nowrap px-2.5 sm:px-3 py-2 text-[13px] font-semibold text-link bg-accent border border-primary/30 rounded-xl hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-link"
      >
        <Search size={18} aria-hidden="true" />
        <span>{S.trigger}</span>
        <kbd aria-hidden="true" className="hidden xl:inline-block w-11 text-center ml-0.5 py-0.5 text-[10px] font-bold bg-card text-muted-foreground rounded">
          {shortcut}
        </kbd>
      </button>

      {/* 검색 모달 — createPortal(document.body): 헤더의 backdrop-filter·슬라이드
          transform 이 fixed 자손의 containing block 이 되어 inset-0 이 헤더 박스로
          축소되는 문제를 원천 차단 (2026-08-26 framer 제거 리뷰에서 발견).
          isOpen 은 사용자 상호작용 이후에만 true — SSR 에서 document 미참조. */}
      {shown &&
        createPortal(
          /* 모바일(< sm): 화면 전체. sm 이상: 가운데 떠 있는 창.
             둘 다 누른 단추에서 동그랗게 펼쳐지고 그리로 접힌다(late.css 의 [data-ms-unfold]). */
          <dialog
            ref={dialogRef}
            data-ms-dialog="screen"
            data-ms-unfold=""
            onCancel={(event) => { event.preventDefault(); close(); }}
            onClick={(event) => {
              if (event.target !== event.currentTarget) return;
              const bounds = event.currentTarget.getBoundingClientRect();
              if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) close();
            }}
            aria-label={S.ariaSearch}
            className="ms-quick-font fixed inset-0 m-0 h-dvh w-screen max-h-none max-w-none flex-col overflow-hidden border-0 border-border bg-card p-0 text-foreground shadow-xl backdrop:bg-black/40 open:flex sm:bottom-auto sm:top-[8vh] sm:mx-auto sm:h-auto sm:max-h-[84vh] sm:w-[min(92vw,680px)] sm:rounded-2xl sm:border"
            style={{ paddingTop: "env(safe-area-inset-top, 0)", paddingBottom: "env(safe-area-inset-bottom, 0)" }}
          >
            {/* 찾는 칸은 form — 한글을 조합하는 중에 누른 휴대폰의 찾기 단추도 받는다(조합 중의 keydown 은 Enter 로 오지 않는다) */}
            <form
              role="search"
              onSubmit={(event) => {
                event.preventDefault();
                if (query.trim() && !control.current?.enter()) waiting.current = true;
              }}
              className="flex min-w-0 items-center gap-1 border-b border-border py-3 pl-4 pr-2 sm:py-4 sm:pl-5 sm:pr-3"
            >
              <div className="relative min-w-0 flex-1">
                <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -mt-[9px] text-link" />
                <input
                  ref={inputRef}
                  autoFocus
                  aria-label={S.placeholder}
                  aria-controls="site-search-results"
                  type="text"
                  autoComplete="off"
                  enterKeyHint="search"
                  value={query}
                  onChange={(event) => {
                    waiting.current = false;
                    setQuery(event.target.value);
                  }}
                  onKeyDown={(event) => {
                    if (event.nativeEvent.isComposing || (event.key !== "ArrowDown" && event.key !== "ArrowUp")) return;
                    event.preventDefault();
                    control.current?.move(event.key === "ArrowDown" ? 1 : -1);
                  }}
                  placeholder={S.placeholder}
                  className="ms-field min-h-12 !pl-10 !pr-11 !transition-none text-base font-medium placeholder:text-muted-foreground"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => { setQuery(""); inputRef.current?.focus(); }}
                    aria-label={S.ariaClear}
                    data-ms-enter="pop"
                    className="absolute right-0.5 top-1/2 -mt-[22px] flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
                  >
                    <X size={17} aria-hidden="true" />
                  </button>
                )}
              </div>
              <button type="button" onClick={close} className="min-h-11 shrink-0 rounded-lg px-3 text-sm font-semibold text-muted-foreground hover:bg-secondary hover:text-foreground">
                {S.ariaClose}
              </button>
            </form>

            {Body ? (
              <Body query={query} setQuery={setQuery} close={close} control={control} waiting={waiting} input={inputRef} en={Boolean(isEn)} chips={S.chips} />
            ) : (
              <div className="flex-1 p-5 text-sm text-muted-foreground">
                {failed ? (
                  <p role="alert">
                    {S.loadError}{" "}
                    <button type="button" onClick={load} className="min-h-11 px-2 font-semibold text-link underline">{S.retry}</button>
                  </p>
                ) : <p role="status">{S.loading}</p>}
              </div>
            )}
          </dialog>,
          document.body,
        )}
    </>
  );
}
