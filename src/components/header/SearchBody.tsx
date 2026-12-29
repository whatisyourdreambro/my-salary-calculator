// src/components/header/SearchBody.tsx
//
// 머리글 검색 창의 내용 — 처음 누를 때 받는다(HeaderSearch.tsx). 2026-12-27
//
//  - 치기 전: 최근에 찾은 것, 바로 갈 수 있는 네 곳, 많이 찾는 말. 빈 화면에서 무엇을 칠지 고민하지 않게.
//  - 치는 동안: 첫 글자부터(덜 친 한글·첫소리도) 결과가 바로 나온다. 남아 있는 줄은 제자리로 미끄러지고, 맞은 글자는 한 번 밝아진다.
//  - 금액을 치면("5000", "월급 300") 세후 월급이 맨 위에서 바로 답한다. 계산은 그 금액 쪽(/salary/N)과 같은 식·같은 조건이다.
//  - 못 찾으면: 잘못 친 글자와 한/영 자판을 고쳐 가장 가까운 것, 회사 목록, 많이 찾는 말로 잇는다.
"use client";

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import { useRouter } from "next/navigation";
import { ArrowRight, Building2, CornerDownLeft, GitCompare, History, Trophy, X } from "lucide-react";
import Link from "@/components/AppLink";
import AnimatedNumber from "@/components/AnimatedNumber";
import { SplitBar } from "@/components/motion/Meter";
import { calculateSalary2026 } from "@/lib/TaxLogic";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { flip } from "@/lib/motion/flip";
import { readRecent, withRecent, writeRecent, type RecentSearch } from "@/lib/recentSearch";
import type { NearestResult, SearchAmountAnswer, SearchCategory, SearchEntry } from "@/lib/searchEngine";
import { markSegments } from "@/lib/searchMark";
import SearchTile from "./SearchTile";
import "@/components/list.css";

/** 찾는 칸(HeaderSearch)이 넘기는 화살표와 Enter */
export interface SearchControl {
  move: (step: number) => void;
  /** 고른 것(없으면 첫 번째)을 연다. 아직 찾는 중이면 false */
  enter: () => boolean;
}

interface Finder {
  searchEntries: (query: string, limit?: number) => SearchEntry[];
  nearestEntries?: (query: string, limit?: number) => NearestResult;
  amountAnswer?: (query: string) => SearchAmountAnswer | null;
}

// 창이 열리기 전, 이 파일을 받는 동안 목록도 함께 받는다. 삼항식은 HeaderSearch 머리말의 규칙(서버·엣지 묶음에 넣지 않기) 그대로다
let koPromise: Promise<Finder> | null = null;
let enPromise: Promise<Finder> | null = null;
function loadFinder(en: boolean): Promise<Finder> {
  if (en) {
    enPromise ??= typeof window !== "undefined" ? import("@/lib/searchIndexEn").then((m) => ({ searchEntries: m.searchEnglishEntries })) : Promise.reject(new Error("client-only"));
    enPromise.catch(() => { enPromise = null; });
    return enPromise;
  }
  koPromise ??= typeof window !== "undefined" ? import("@/lib/searchLight") : Promise.reject(new Error("client-only"));
  koPromise.catch(() => { koPromise = null; });
  return koPromise;
}

/** 결과가 여섯 건을 넘으면 갈래마다 붙이는 작은 제목 */
const KIND: Record<SearchCategory, readonly [ko: string, en: string]> = {
  회사: ["회사", "Companies"],
  계산기: ["계산기", "Calculators"],
  가이드: ["가이드", "Guides"],
  용어: ["용어", "Glossary"],
  "Q&A": ["Q&A", "Q&A"],
  시즌: ["올해 기준과 일정", "Seasonal"],
  도구: ["도구", "Tools"],
  연봉: ["연봉 통계", "Pay"],
};

const TEXT = {
  ko: {
    recent: "최근에 찾은 것", clear: "모두 지우기", remove: (title: string) => `${title} 지우기`,
    quick: "바로 보기", popular: "많이 찾는 것", tip: "숫자만 쳐도 세후 월급이 나오고, ‘ㅅㅅㅈㅈ’처럼 첫소리만 쳐도 찾아요.",
    noResults: "검색 결과가 없습니다. 다른 키워드로 검색해 보세요.", near: "똑같은 것은 없어요. 이걸 찾으셨나요?", asked: (word: string) => `‘${word}’ 검색 결과예요.`,
    company: "회사 목록에서 찾기", more: (n: number) => `회사 목록에서 ${n}곳 더 보기`, count: (n: number) => `${n}건`,
    picked: (title: string) => ` 선택: ${title}. Enter로 이동할 수 있습니다.`, loading: "불러오는 중…", error: "검색 목록을 불러오지 못했습니다.", retry: "다시 시도",
    guess: "신입 금액은 추정", guessed: " (추정)",
    browse: "고르기", open: "열기", close: "닫기",
  },
  en: {
    recent: "Recently found", clear: "Clear all", remove: (title: string) => `Remove ${title}`,
    quick: "Go straight to", popular: "Popular searches", tip: "Results appear from the first letter.",
    noResults: "No results. Try a different keyword.", near: "No exact match. Did you mean one of these?", asked: (word: string) => `Results for “${word}”.`,
    company: "", more: () => "", count: (n: number) => `${n} ${n === 1 ? "result" : "results"}`,
    picked: (title: string) => ` Highlighted: ${title}. Press Enter to open.`, loading: "Loading…", error: "The search list could not load.", retry: "Try again",
    guess: "", guessed: "",
    browse: "Browse", open: "Open", close: "Close",
  },
} as const;

/** 처음 온 사람이 가장 많이 찾는 네 곳. 연봉 5,000만원의 답은 그 쪽과 같은 식으로 셈한다 */
const netOf = (kind: SearchAmountAnswer["kind"], manwon: number) => calculateSalary2026(manwon * (kind === "annual" ? 10_000 : 120_000), 200_000, 1, 0);
type Quick = RecentSearch & { note: string };
const quickLinks = (en: boolean): readonly Quick[] => en
  ? [
      { title: "Korea take-home salary", href: "/en", note: "Monthly pay after deductions", category: "계산기" },
      { title: "Compare job offers", href: "/en/tools/offer-compare", note: "Same assumptions, side by side", category: "연봉" },
      { title: "Bonus calculator", href: "/en/tools/bonus", note: "Fixed or percentage bonus", category: "시즌" },
      { title: "All English guides", href: "/en/guides", note: "Salary, tax and insurance", category: "가이드" },
    ]
  : [
      { title: "삼성전자 연봉", href: "/salary-db/samsung-electronics", note: "직급별 연봉과 세후 월급", category: "회사" },
      { title: "연봉 5,000만원 실수령액", href: "/salary/50000000", note: `세후 월 약 ${Math.round(netOf("annual", 5_000).netPay / 10_000).toLocaleString("ko-KR")}만원`, category: "연봉" },
      { title: "삼성전자 성과급 계산기", href: "/calc/samsung-bonus", note: "OPI·TAI 세후 금액", category: "계산기" },
      { title: "대기업 연봉 순위", href: "/salary-db/ranking", note: "공시 평균 TOP 100", category: "시즌" },
    ];

type Group = { kind: SearchCategory | null; entries: SearchEntry[] };
interface Look {
  query: string;
  amount: SearchAmountAnswer | null;
  groups: Group[];
  /** 화면에 보이는 차례 그대로 — 화살표와 Enter 가 쓴다 */
  rows: SearchEntry[];
  near: boolean;
  asked?: string;
  /** 회사 목록에 더 있는 곳 수 */
  more: number;
}

const SHOWN = 10;

export function lookUp(query: string, finder: Finder): Look {
  const amount = finder.amountAnswer?.(query) ?? null;
  const all = finder.searchEntries(query, 60).filter((entry) => entry.href !== amount?.entry.href);
  let entries = all.slice(0, amount ? 4 : SHOWN);
  let nearest: NearestResult | null = null;
  if (!entries.length && !amount && finder.nearestEntries) {
    nearest = finder.nearestEntries(query);
    entries = nearest.entries;
  }
  // 갈래가 섞인 여섯 건 이상이면 묶는다. 가장 잘 맞은 것이 든 갈래가 맨 위다
  const kinds = new Map<SearchCategory, SearchEntry[]>();
  for (const entry of entries) kinds.set(entry.category, [...(kinds.get(entry.category) ?? []), entry]);
  const groups: Group[] = entries.length > 5 && kinds.size > 1 ? [...kinds].map(([kind, list]) => ({ kind, entries: list })) : [{ kind: null, entries }];
  const companies = (list: SearchEntry[]) => list.filter((entry) => entry.category === "회사").length;
  return {
    query,
    amount,
    groups,
    rows: [...(amount ? [amount.entry] : []), ...groups.flatMap((group) => group.entries)],
    near: Boolean(nearest?.entries.length) && !nearest?.asked,
    asked: nearest?.asked,
    more: amount ? 0 : companies(all) - companies(entries),
  };
}

function Marked({ text, query }: { text: string; query: string }) {
  return <>{markSegments(text, query).map(([part, hit], i) => (hit ? <mark key={i} className="ms-mark">{part}</mark> : part))}</>;
}

/** 회사 줄의 "신입 …만원"은 사이트의 추정이다. 공공기관의 "초임"과 상장사의 "공시 평균"은 공시한 값이다 */
const isGuess = (entry: SearchEntry) => entry.pay?.startsWith("신입 ") === true;

const manwonOf = (won: number) => `${Math.round(won / 10_000).toLocaleString("ko-KR")}만원`;

/** 금액의 답 — 숫자를 더 치면 월급이 그 자리에서 구른다 */
function AmountCard({ answer, onPick }: { answer: SearchAmountAnswer; onPick: () => void }) {
  const { kind, manwon, entry } = answer;
  const pay = netOf(kind, manwon);
  const tax = pay.incomeTax + pay.localIncomeTax;
  const amount = formatManwonKorean(manwon);
  return (
    <Link href={entry.href} onClick={onPick} data-msy-module="header-search" className="ms-focus-inset block rounded-2xl bg-primary p-4 text-primary-foreground no-underline sm:p-5">
      <span className="block text-sm font-semibold">{kind === "annual" ? `연봉 ${amount}이면 한 달에` : `월급 ${amount}이면 세후`}</span>
      <span className="mt-0.5 flex items-center justify-between gap-3">
        <AnimatedNumber value={pay.netPay} suffix="원" className="whitespace-nowrap text-[28px] font-bold leading-10 tracking-tight" />
        <ArrowRight size={22} aria-hidden="true" className="shrink-0" />
      </span>
      <SplitBar
        className="mt-2 h-2.5 !bg-transparent"
        parts={[
          { label: "실수령", value: pay.netPay, color: "#fff" },
          { label: "4대보험", value: pay.totalDeductions - tax, color: "#86aaff" },
          { label: "세금", value: tax, color: "#ffc53d" },
        ]}
      />
      <span className="mt-2 block text-[13px] leading-5">{`4대보험 ${manwonOf(pay.totalDeductions - tax)}, 세금 ${manwonOf(tax)}을 뺀 금액이에요.`}</span>
      <span className="block text-xs leading-5 text-white/90">부양가족 1명, 비과세 월 20만원 기준</span>
    </Link>
  );
}

interface SearchBodyProps {
  query: string;
  setQuery: (query: string) => void;
  close: () => void;
  control: RefObject<SearchControl | null>;
  waiting: RefObject<boolean>;
  input: RefObject<HTMLInputElement | null>;
  en: boolean;
  chips: readonly string[];
}

/** 고른 쪽이 열리면 초점을 새 본문의 머리에 둔다 — 그대로 두면 머리글(찾기 단추나 <body>)에 남아, 자판만 쓰는 사람은 메뉴를 다시 지나야 했다(2026-12-28).
 *  이 창은 쪽이 바뀌기 전에 닫혀 사라지므로 주소가 바뀌기를 밖에서 기다린다(길어야 6초) */
function startAtMain() {
  const from = location.pathname;
  let left = 60;
  const timer = setInterval(() => {
    if (location.pathname === from && --left) return;
    clearInterval(timer);
    // 창이 초점을 돌려준 다음에
    if (left) setTimeout(() => {
      const main = document.getElementById("main-content"), now = document.activeElement;
      if (!main || (now !== document.body && !now?.matches("header button"))) return;
      main.tabIndex = -1;
      main.addEventListener("blur", () => main.removeAttribute("tabindex"), { once: true });
      main.focus({ preventScroll: true });
    }, 80);
  }, 100);
}

export default function SearchBody({ query, setQuery, close, control, waiting, input, en, chips }: SearchBodyProps) {
  const T = TEXT[en ? "en" : "ko"];
  const router = useRouter();
  const [finder, setFinder] = useState<Finder | null>(null);
  const [failed, setFailed] = useState(false);
  const [look, setLook] = useState<Look | null>(null);
  const [active, setActive] = useState(0);
  /** 맞은 글자가 한 번 밝아진다 — 새로 찾을 때마다 다시 돌리려고 0 과 1 을 오가고, 끝나면 표시를 뗀다 */
  const [lit, setLit] = useState<0 | 1 | null>(null);
  const [recent, setRecent] = useState<RecentSearch[]>([]);
  const list = useRef<HTMLDivElement>(null);
  const recentList = useRef<HTMLUListElement>(null);
  const word = query.trim();

  const fetchFinder = () => {
    setFailed(false);
    loadFinder(en).then((found) => setFinder(found), () => setFailed(true));
  };
  useEffect(fetchFinder, [en]);
  useEffect(() => { setRecent(readRecent().filter((item) => /^\/en(?:\/|$)/.test(item.href) === en)); }, [en]);

  const pick = (entry: RecentSearch) => {
    writeRecent(withRecent(readRecent(), entry));
    startAtMain();
    close();
  };
  const go = (entry: SearchEntry) => {
    pick(entry);
    router.push(entry.href);
  };

  // 친 글이 먼저 그려진 뒤에 찾는다(자판이 밀리지 않게). 남은 줄은 제자리로 미끄러지고 새 줄은 차례로 떠오른다.
  // 스쳐 지나가는 줄끼리 글이 겹쳐 비치지 않게 움직이는 동안만 창의 바탕색을 깔아 준다
  useEffect(() => {
    if (!word) { setLook(null); return; }
    if (!finder) return;
    const timer = setTimeout(() => {
      const next = lookUp(word, finder);
      if (waiting.current && next.rows[0]) {
        waiting.current = false;
        go(next.rows[0]);
        return;
      }
      flip(list.current, () => flushSync(() => {
        setLook(next);
        setActive(0);
        setLit((now) => (now === 0 ? 1 : 0));
      }), "[data-hit]", "hsl(var(--card))", 34);
      list.current?.scrollTo?.({ top: 0 });
    }, 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 친 글과 목록이 바뀔 때만 다시 찾는다
  }, [word, finder]);

  useLayoutEffect(() => {
    control.current = {
      move: (step) => {
        if (!look?.rows.length) return;
        const next = Math.min(look.rows.length - 1, Math.max(0, active + step));
        setActive(next);
        list.current?.querySelectorAll("[data-hit]")[next]?.scrollIntoView({ block: "nearest" });
      },
      enter: () => {
        if (!finder) return false;
        // 글자를 치자마자 누른 Enter — 화면의 결과가 앞 글자 것이면 지금 친 글로 다시 찾는다
        const now = input.current?.value.trim() ?? word;
        // 화면에 있는 줄이면 그 링크를 누른 것과 같다 — 클릭 계측과 맨 위 진행 줄이 그대로 따라온다
        if (look && look.query === now) list.current?.querySelectorAll<HTMLAnchorElement>("[data-hit] a")[active]?.click();
        else {
          const entry = lookUp(now, finder).rows[0];
          if (entry) go(entry);
        }
        return true;
      },
    };
    return () => { control.current = null; };
  });

  const type = (text: string) => {
    setQuery(text);
    input.current?.focus();
  };
  const forget = (href?: string) => {
    const next = href ? readRecent().filter((item) => item.href !== href) : readRecent().filter((item) => /^\/en(?:\/|$)/.test(item.href) !== en);
    writeRecent(next);
    flip(recentList.current, () => flushSync(() => setRecent(next.filter((item) => /^\/en(?:\/|$)/.test(item.href) === en))));
    input.current?.focus();
  };

  const popular = (
    <section>
      <h3 className="mb-2 text-[13px] font-semibold text-muted-foreground">{T.popular}</h3>
      <div className="flex flex-wrap gap-2">
        {chips.map((chip) => (
          <button key={chip} type="button" onClick={() => type(chip)} className="min-h-11 rounded-full border border-border bg-background px-4 text-sm font-semibold text-foreground hover:border-primary/50 hover:text-link">
            {chip}
          </button>
        ))}
      </div>
    </section>
  );

  const empty = look !== null && look.rows.length === 0;
  const picked = look?.rows[active];
  const said = look?.asked ?? look?.query ?? "";
  // 한 글자나 첫소리는 설명의 아무 데나 걸린다 → 제목에서만 짚는다
  const deep = said.length > 1 && !/^[ㄱ-ㅎ]+$/.test(said);
  let index = look?.amount ? 0 : -1;
  /** 회사 한 곳만 찾았을 때 그 회사 */
  const lone = look?.rows.find((entry) => /^\/salary-db\/[^/]+$/.test(entry.href) && entry.category === "회사");

  return (
    <>
      <div ref={list} className="min-w-0 flex-1 overflow-y-auto overscroll-contain">
        {!word && (
          <div className="grid grid-cols-1 gap-6 px-4 pb-8 pt-5 sm:px-5">
            {recent.length > 0 && (
              <section>
                <div className="flex items-center justify-between">
                  <h3 className="text-[13px] font-semibold text-muted-foreground">{T.recent}</h3>
                  <button type="button" onClick={() => forget()} className="-mr-2 min-h-11 px-2 text-[13px] font-medium text-muted-foreground hover:text-foreground">{T.clear}</button>
                </div>
                <ul ref={recentList} data-ms-cascade="">
                  {recent.map((item) => (
                    <li key={item.href} className="flex items-center border-b border-border/70 last:border-b-0">
                      <Link href={item.href} onClick={() => pick(item)} data-msy-module="header-search" className="ms-focus-inset flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded-lg text-[15px] font-semibold text-foreground no-underline hover:text-link">
                        <History size={17} aria-hidden="true" className="shrink-0 text-muted-foreground" />
                        <span className="truncate">{item.title}</span>
                      </Link>
                      <button type="button" onClick={() => forget(item.href)} aria-label={T.remove(item.title)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground">
                        <X size={16} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <section>
              <h3 className="mb-2 text-[13px] font-semibold text-muted-foreground">{T.quick}</h3>
              <ul data-ms-cascade="" className="grid grid-cols-2 gap-2.5">
                {quickLinks(en).map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} onClick={() => pick(item)} data-msy-module="header-search" className="ms-focus-inset flex h-full flex-col gap-2 rounded-2xl border border-border bg-background p-3.5 no-underline hover:border-primary/50">
                      <SearchTile category={item.category} Icon={item.href.endsWith("/ranking") ? Trophy : undefined} />
                      <span>
                        <span className="block text-[15px] font-bold leading-5 text-foreground">{item.title}</span>
                        <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">{item.note}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
            {popular}
            <p className="text-xs leading-5 text-muted-foreground">{T.tip}</p>
          </div>
        )}

        {word && !look && (failed
          ? <p role="alert" className="p-5 text-sm">{T.error} <button type="button" onClick={fetchFinder} className="min-h-11 px-2 font-semibold text-link underline">{T.retry}</button></p>
          : <p className="p-5 text-sm text-muted-foreground">{T.loading}</p>)}

        {word && look && (
          <div id="site-search-results" data-lit={lit ?? undefined} onAnimationEnd={(event) => { if (event.animationName.startsWith("ms-lit")) setLit(null); }} className="pb-5 pt-2">
            {look.asked && <p className="px-4 py-2 text-sm text-foreground sm:px-5">{T.asked(look.asked)}</p>}
            {look.near && <p className="px-4 py-2 text-sm font-semibold text-foreground sm:px-5">{T.near}</p>}
            {look.amount && (
              <div data-hit="" className="px-3 pb-2 pt-1 sm:px-4">
                <AmountCard answer={look.amount} onPick={() => pick(look.amount!.entry)} />
              </div>
            )}
            {look.groups.map((group) => (
              <section key={group.kind ?? "all"}>
                {(group.kind || group.entries.some(isGuess)) && (
                  <h3 className="px-4 pb-1 pt-3 text-[13px] font-semibold text-muted-foreground sm:px-5">
                    {group.kind ? KIND[group.kind][en ? 1 : 0] : null}
                    {group.entries.some(isGuess) && <span className="font-normal">{group.kind ? ` · ${T.guess}` : T.guess}</span>}
                  </h3>
                )}
                <ul>
                  {group.entries.map((entry) => {
                    const at = ++index;
                    const on = at === active;
                    return (
                      <li key={entry.href} data-hit="" className="px-2 sm:px-3">
                        <Link
                          id={`site-search-result-${at}`}
                          href={entry.href}
                          data-msy-module="header-search"
                          onClick={() => pick(entry)}
                          onMouseMove={on ? undefined : () => setActive(at)}
                          className={`ms-focus-inset flex min-h-14 min-w-0 items-center gap-3 rounded-xl px-2 py-2 no-underline transition-colors ${on ? "bg-secondary" : ""}`}
                        >
                          <SearchTile category={entry.category} />
                          <span className="min-w-0 flex-1">
                            <span className="line-clamp-2 break-words text-[15px] font-bold leading-5 text-foreground"><Marked text={entry.title} query={said} /></span>
                            {entry.description && <span className={`mt-0.5 line-clamp-1 text-xs leading-5 text-muted-foreground ${en ? "" : "break-all"}`}>{deep ? <Marked text={entry.description} query={said} /> : entry.description}</span>}
                          </span>
                          {entry.pay
                            ? <span className="shrink-0 whitespace-nowrap text-[13px] font-semibold tabular-nums text-link">{entry.pay}{isGuess(entry) && <span className="sr-only">{T.guessed}</span>}</span>
                            : <ArrowRight size={16} aria-hidden="true" className={`shrink-0 transition-transform ${on ? "translate-x-0.5 text-link" : "text-muted-foreground"}`} />}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
            {!en && look.more > 0 && (
              <Link href={`/salary-db?q=${encodeURIComponent(look.query)}`} onClick={close} className="ms-focus-inset mx-4 mt-2 flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-secondary text-sm font-semibold text-link no-underline sm:mx-5">
                {T.more(look.more)}
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            )}
            {/* 한두 곳만 나왔을 때 — 빈 화면 대신 다음에 찾을 말을 놓는다 */}
            {!empty && !look.near && look.rows.length < 3 && (
              <div className="grid grid-cols-1 gap-6 px-4 pt-4 sm:px-5">
                {!en && lone && (
                  <Link href={`/company/compare#${lone.href.slice("/salary-db/".length)}`} onClick={close} className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border bg-background text-sm font-semibold text-link no-underline hover:border-primary/50">
                    <GitCompare size={17} aria-hidden="true" />
                    {`${lone.title}, 다른 회사와 비교`}
                  </Link>
                )}
                {popular}
              </div>
            )}
            {(empty || look.near) && (
              <div className="grid grid-cols-1 gap-6 px-4 pt-6 sm:px-5">
                {empty && <p className="text-center text-sm text-foreground">{T.noResults}</p>}
                {!en && (
                  <Link href={`/salary-db?q=${encodeURIComponent(look.query)}`} onClick={close} className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border bg-background text-sm font-semibold text-link no-underline hover:border-primary/50">
                    <Building2 size={17} aria-hidden="true" />
                    {T.company}
                  </Link>
                )}
                {popular}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 하단 안내 — 자판이 있는 넓은 화면에만. 휴대폰에서는 결과 수를 화면 읽기 도구에만 알린다 */}
      <div className="flex shrink-0 items-center justify-between border-border text-[11px] font-medium text-muted-foreground sm:border-t sm:bg-secondary sm:px-5 sm:py-2.5">
        <div className="hidden items-center gap-3 sm:flex">
          {([["↑↓", T.browse], ["↵", T.open], ["ESC", T.close]] as const).map(([key, does]) => (
            <span key={key} className="flex items-center gap-1">
              <kbd className="rounded border border-border bg-card px-1.5 py-0.5 text-[10px]">{key === "↵" ? <CornerDownLeft size={10} aria-hidden="true" /> : key}</kbd>
              {does}
            </span>
          ))}
        </div>
        <span role="status" aria-live="polite" className="max-sm:sr-only">
          {word && look ? T.count(look.rows.length) : ""}
          {word && picked && <span className="sr-only">{T.picked(picked.title)}</span>}
        </span>
      </div>
    </>
  );
}
