"use client";

// 두 회사 고르기 (2026-12-28 다시 만듦) — 회사 연봉 DB 430곳 가운데 아무 두 곳이나 고르면 그 자리에서 직급마다 견준다.
// 종전에는 여섯 회사만 들어 있는 선택 상자 두 개였다: 오퍼 두 개를 든 사람은 대부분 자기 회사를 찾지 못했다.
//
//  - 단추를 누르면 찾는 창이 뜬다. 첫 회사를 고르면 창이 그대로 둘째 회사로 넘어가고, 둘을 고르면 닫히며 막대가 달린다.
//  - 카드의 높이는 고르기 전과 뒤가 같다(picker.css). 아래 광고가 움직이지 않는다.
//  - 고른 두 곳은 주소 뒤 #조각에만 남는다 — 뒤로 가기와 새로고침에 그대로 있고, 검색에 걸리는 새 주소는 생기지 않는다.
//  - 금액은 서버(page.tsx)가 회사 쪽과 같은 식으로 셈해 넘긴다.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import { ArrowLeftRight, ArrowRight, Crown, Plus, Search, X } from "lucide-react";
import AnimatedNumber from "@/components/AnimatedNumber";
import Link from "@/components/AppLink";
import { vars } from "@/components/motion/RowBar";
import { useModalDialog } from "@/hooks/useModalDialog";
import { usePresence } from "@/hooks/usePresence";
import { findCompanies, leadingSide, pairSlug, PICK_LEVELS, pickHash, readPickHash, rivalsOf, type PickCompany } from "@/lib/companyPick";
import { josa } from "@/lib/josa";
import { lateStyles } from "@/lib/lateStyles";
import { formatManwonKorean, formatManwonShort } from "@/lib/manwonFormat";
import { flip } from "@/lib/motion/flip";
import { OFFER_NAMES_KEY } from "@/lib/offerNames";
import { markSegments } from "@/lib/searchMark";
import "@/components/list.css";
import "../../salary-db/looks.css";
import "./picker.css";

const SLOT = ["첫 번째 회사", "두 번째 회사"] as const;
type Side = 0 | 1;
type Pair = readonly [PickCompany | null, PickCompany | null];

/** 첫 글자 배지와 이름 — 누르면 찾는 창이 뜬다 */
function Slot({ company, side, best, onClick }: { company: PickCompany | null; side: Side; best: boolean; onClick: (from: HTMLElement) => void }) {
  return (
    <button type="button" onClick={(event) => onClick(event.currentTarget)} aria-haspopup="dialog"
      aria-label={company ? `${SLOT[side]} ${company[1]}, 바꾸기` : `${SLOT[side]} 고르기`}
      className={`ms-pick-slot ${company ? "border-border bg-card" : "border-dashed firm-border-input bg-secondary/50"}`}>
      <span key={company?.[0] ?? "none"} data-ms-enter="pop" aria-hidden="true" className={`ms-pick-face ${company ? "bg-primary text-white" : "bg-card text-link"}`}>
        {company ? company[1].replace(/^\(주\)/, "")[0] : <Plus className="h-6 w-6" />}
        {best && <span data-ms-late="" style={{ "--ms-late": "700ms" } as CSSProperties} className="absolute -right-3 -top-3 text-amber-500"><Crown className="h-6 w-6 rotate-12" fill="currentColor" strokeWidth={1.5} /></span>}
      </span>
      <span className="ms-pick-who">
        <span className="ms-pick-name font-bold text-foreground">{company ? company[1] : "회사 고르기"}</span>
        {/* 이름이 두 줄이 되는 좁은 화면에서는 업종 줄을 뺀다 — 칸의 높이가 늘 같다 */}
        <span className={`block truncate text-xs leading-4 text-muted-foreground${company && company[1].length > 5 ? " max-[479px]:hidden" : ""}`}>{company ? company[2] : SLOT[side]}</span>
      </span>
    </button>
  );
}

/** 직급마다 한 줄 — 두 회사의 막대가 가운데에서 바깥으로 달리고, 누른 직급의 세후 월급을 아래에서 견준다 */
function Race({ a, b, slugs, scene }: { a: PickCompany; b: PickCompany; slugs: readonly string[]; scene: "wait" | "load" }) {
  const [level, setLevel] = useState(0);
  const gap = a[4][level] - b[4][level];
  const more = gap > 0 ? a : b;
  const slug = pairSlug(slugs, a[0], b[0]);
  const name = PICK_LEVELS[level].name;
  const said = gap ? `${josa(more[1], "이/가")} 한 달에 ${formatManwonKorean(Math.abs(gap))} 더 받아요` : "두 곳의 한 달 실수령이 같아요";
  return (
    <div key={`${a[0]}${b[0]}`} data-ms-scene={scene} className="ms-pick-race">
      <div role="group" aria-label="직급별 비교" className="ms-pick-right grid content-center">
        {PICK_LEVELS.map(({ name: label, years }, i) => {
          const top = Math.max(a[3][i], b[3][i]);
          return (
            <button key={label} type="button" aria-pressed={i === level} onClick={() => setLevel(i)} className="ms-pick-row"
              aria-label={`${label} ${years}: ${a[1]} ${formatManwonKorean(a[3][i])}, ${b[1]} ${formatManwonKorean(b[3][i])}`}>
              {[a, b].map((company, side) => (
                <span key={side} style={{ order: side * 2, "--ms-i": i } as CSSProperties} className={company[3][i] === top ? "text-link" : "text-muted-foreground"}>
                  <span className={`ms-race ${side ? "left-0" : "right-0"}${company[3][i] === top ? "" : " ms-quiet"}`} style={vars(company[3][i] / top)}><i data-ms-run={side ? "" : "left"} /></span>
                  {formatManwonShort(company[3][i])}
                </span>
              ))}
              <span className="ms-pick-level">{label}<small>{years}</small></span>
            </button>
          );
        })}
      </div>
      <div className="ms-pick-left grid content-start gap-2.5">
        <div className="ms-pick-answer rounded-2xl bg-accent px-4 py-2">
          <p className="text-xs leading-4 text-muted-foreground">{`${name} 세후 월급 · `}<b className="font-semibold tabular-nums">{`${a[4][level].toLocaleString("ko-KR")}만 / ${b[4][level].toLocaleString("ko-KR")}만원`}</b> <span className="whitespace-nowrap">(추정)</span></p>
          {/* 언제나 한 줄이다 — 이름이 길면 이름만 줄인다(아래에 광고가 있다) */}
          <p aria-hidden="true" className="ms-pick-say flex justify-between gap-2 whitespace-nowrap font-bold leading-6 text-foreground">
            {gap ? <><span className="truncate">{more[1]}</span><AnimatedNumber value={Math.abs(gap)} prefix="월 +" format={formatManwonKorean} className="text-link tabular-nums" /></> : said}
          </p>
          <p role="status" className="sr-only">{`${name}: ${said}. 추정 금액입니다.`}</p>
        </div>
        <div className="ms-chip-row ms-pick-links firm-mx-0">
          {slug && <Link href={`/salary-db/compare/${slug}`} className="ms-pick-chip border-primary bg-primary text-primary-foreground">자세히 비교<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>}
          {[a, b].map((company) => <Link key={company[0]} href={`/salary-db/${company[0]}`} className="ms-pick-chip border-border text-link firm-border-link">{`${company[1]} 연봉`}</Link>)}
          {/* 이름 둘만 이 탭에 남겨 이직 오퍼 비교의 칸에 채운다(주소에는 넣지 않는다) */}
          <Link href="/calc/offer-compare" onClick={() => { try { sessionStorage.setItem(OFFER_NAMES_KEY, JSON.stringify([a, b].map((company) => company[1].replace(/\s*\(.*\)$/, "")))); } catch { /* 이름 없이 열린다 */ } }} className="ms-pick-chip border-border text-link firm-border-link">받은 금액으로 비교</Link>
        </div>
      </div>
    </div>
  );
}

export default function CompareSelectionPage({ companies, pairs, slugs }: {
  companies: readonly PickCompany[];
  /** 한 번에 견주는 짝 — 주소 둘씩 */
  pairs: readonly (readonly [string, string])[];
  /** 자세한 비교 쪽이 있는 짝 */
  slugs: readonly string[];
}) {
  const [picked, setPicked] = useState<Pair>([null, null]);
  /** 창이 고르고 있는 칸. 닫히면 null */
  const [asking, setAsking] = useState<Side | null>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const field = useRef<HTMLInputElement>(null);
  const middle = useRef<HTMLDivElement>(null);
  const found = useRef<HTMLUListElement>(null);
  const [a, b] = picked;
  const { shown } = usePresence(asking !== null, 200);
  useModalDialog(asking !== null, dialog, opener);
  // 창을 열 때도, 둘째 회사로 넘어갈 때도 바로 칠 수 있게 — 창을 여는 일(위의 훅) 다음에 와야 한다
  // 닫힌 뒤에는 방금 고른 칸으로 — 칸은 회사가 바뀌면 새로 그려져, 창이 돌려줄 단추가 이미 없다
  const lastSide = useRef<Side | null>(null);
  useEffect(() => {
    if (asking !== null) {
      lastSide.current = asking;
      field.current?.focus();
    } else if (lastSide.current !== null && document.activeElement === document.body) {
      middle.current?.querySelectorAll<HTMLElement>("[data-slot] button")[lastSide.current]?.focus({ preventScroll: true });
    }
  }, [asking]);

  const byId = useMemo(() => new Map(companies.map((company) => [company[0], company])), [companies]);
  const hits = useMemo(() => findCompanies(companies.filter((company) => company !== picked[asking === 1 ? 0 : 1]), query), [companies, picked, asking, query]);

  /** 고른 것을 화면과 주소에 함께 */
  const put = useCallback((next: Pair) => {
    setPicked(next);
    window.history.replaceState(null, "", `${window.location.pathname}${pickHash(...next)}`);
  }, []);
  // 그리기 전에 읽는다 — 링크로 넘어올 때 빈 칸이 한 번 비쳤다 사라지지 않게
  useLayoutEffect(() => {
    const read = () => { if (window.location.hash) setPicked(readPickHash(window.location.hash, companies)); };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [companies]);
  useEffect(() => { found.current?.children[active]?.scrollIntoView({ block: "nearest" }); }, [active]);

  const ask = (side: Side, from: HTMLElement) => {
    lateStyles();
    opener.current = from;
    setQuery("");
    setActive(0);
    setAsking(side);
  };
  const choose = (company: PickCompany | undefined) => {
    if (!company || asking === null) return;
    const next: Pair = asking ? [a, company] : [company, b];
    put(next);
    setQuery("");
    setActive(0);
    // 하나가 남았으면 창을 닫지 않고 바로 그 칸으로
    if (next[0] && next[1]) setAsking(null);
    else setAsking(asking ? 0 : 1);
  };
  const swap = () => flip(middle.current, () => flushSync(() => put([b, a])), "[data-slot]");
  const best = a && b ? leadingSide(a, b) : null;
  /** 막대는 창이 다 닫힌 뒤에 달린다 — 창 뒤에서 절반쯤 달려 버리지 않고, 한꺼번에 움직이는 것도 열둘을 넘지 않는다 */
  const scene = shown ? "wait" : "load";
  const one = a ?? b;

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-6 md:mb-4">
          <h1 className="text-4xl md:text-5xl font-black mb-3 text-foreground">
            회사 연봉 비교
          </h1>
          <p className="text-lg text-muted-foreground sm:text-xl">
            {`${companies.length}곳 가운데 두 곳을 골라 보세요.`}
          </p>
        </div>

        <div className="ms-pick bg-card border border-border rounded-3xl p-5 sm:p-8 shadow-card">
          <div ref={middle} className="ms-pick-slots" data-ms-scene={a && b ? scene : undefined} key={a && b ? `${a[0]}${b[0]}` : "open"}>
            <span data-slot="" key={a?.[0] ?? "a"}><Slot company={a} side={0} best={best === 0} onClick={(from) => ask(0, from)} /></span>
            <button type="button" onClick={swap} disabled={!a || !b} aria-label="두 회사 자리 바꾸기"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary text-link transition-colors hover:bg-accent firm-text-muted-foreground">
              <ArrowLeftRight className="h-5 w-5" aria-hidden="true" />
            </button>
            <span data-slot="" key={b?.[0] ?? "b"}><Slot company={b} side={1} best={best === 1} onClick={(from) => ask(1, from)} /></span>
          </div>

          <div className="ms-pick-body">
            {a && b ? <Race a={a} b={b} slugs={slugs} scene={scene} /> : (
              <div className="ms-pick-open">
                <div data-ms-enter={one ? "new" : undefined} key={one?.[0] ?? "none"} className="ms-pick-right">
                <h2 className="mb-2.5 text-center text-sm font-bold text-muted-foreground md:mb-2">{one ? `${one[1]}, 어디와 비교할까요?` : "많이 비교하는 회사"}</h2>
                <div className="grid grid-cols-2 gap-2">
                  {one ? rivalsOf(companies, one).map((company) => (
                    <button key={company[0]} type="button" onClick={() => put(a ? [a, company] : [company, b])} className="ms-pick-tile">
                      <b>{company[1]}</b><span>{`신입 ${formatManwonShort(company[3][0])}`}</span>
                    </button>
                  )) : pairs.map(([x, y]) => {
                    const [left, right] = [byId.get(x), byId.get(y)];
                    return left && right && (
                      <button key={x} type="button" onClick={() => put([left, right])} className="ms-pick-tile">
                        <b>{left[1]}</b><span>{right[1]}</span>
                      </button>
                    );
                  })}
                </div>
                </div>
                <button type="button" onClick={(event) => ask(a ? 1 : 0, event.currentTarget)} className="ms-pick-left ms-button ms-button-primary mt-3 w-full md:my-auto"><Search className="h-4 w-4" aria-hidden="true" />{one ? "다른 회사 찾기" : "회사 이름으로 찾기"}</button>
              </div>
            )}
          </div>
        </div>
      </div>

      {shown && (
        <dialog ref={dialog} data-ms-dialog="screen" aria-label={`${SLOT[asking ?? 0]} 고르기`}
          onCancel={(event) => { event.preventDefault(); setAsking(null); }}
          onClick={(event) => { if (event.target === event.currentTarget) setAsking(null); }}
          className="ms-quick-font fixed inset-0 m-0 h-dvh w-screen max-h-none max-w-none flex-col overflow-hidden border-0 border-border bg-card p-0 text-foreground shadow-xl backdrop:bg-black/40 open:flex sm:bottom-auto sm:top-[8vh] sm:mx-auto sm:h-auto sm:max-h-[84vh] sm:w-[min(92vw,680px)] sm:rounded-2xl sm:border">
          <form role="search" onSubmit={(event) => { event.preventDefault(); choose(hits[active]); }} className="shrink-0 border-b border-border px-4 pb-3 pt-2 sm:px-5">
            <div className="flex items-center justify-between">
              {/* 어느 칸을 고르는 중인지 — 고른 회사는 이름으로 바뀐다 */}
              <p className="flex min-w-0 items-center gap-1.5 text-sm font-bold">
                {[a, b].map((company, side) => (
                  <span key={`${side}${company?.[0] ?? ""}`} data-ms-enter={company ? "pop" : undefined} className={`ms-pick-step truncate rounded-full px-3 py-1 ${side === asking ? "bg-primary text-primary-foreground" : company ? "bg-accent text-link" : "bg-secondary text-muted-foreground"}`}>
                    {side === asking ? SLOT[side] : company ? company[1] : SLOT[side]}
                  </span>
                ))}
              </p>
              <button type="button" onClick={() => setAsking(null)} className="-mr-2 min-h-11 shrink-0 rounded-lg px-2 text-sm font-semibold text-muted-foreground hover:text-foreground">닫기</button>
            </div>
            <div className="relative mt-1">
              <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -mt-[9px] text-link" />
              <input ref={field} type="text" value={query} autoComplete="off" enterKeyHint="search" placeholder="회사 이름 (첫소리만 쳐도 돼요)"
                role="combobox" aria-label={`${SLOT[asking ?? 0]} 이름`} aria-expanded aria-controls="company-pick-list" aria-activedescendant={hits.length ? `company-pick-${active}` : undefined}
                onChange={(event) => { setQuery(event.target.value); setActive(0); }}
                onKeyDown={(event) => {
                  if (event.nativeEvent.isComposing || (event.key !== "ArrowDown" && event.key !== "ArrowUp")) return;
                  event.preventDefault();
                  setActive((now) => (event.key === "ArrowDown" ? Math.min(now + 1, hits.length - 1) : Math.max(now - 1, 0)));
                }}
                className="ms-field min-h-12 !pl-10 !pr-11 !transition-none text-base font-medium placeholder:text-muted-foreground" />
              {query && <button type="button" onClick={() => { setQuery(""); setActive(0); field.current?.focus(); }} aria-label="검색어 지우기" data-ms-enter="pop" className="absolute right-0.5 top-1/2 -mt-[22px] flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"><X size={17} aria-hidden="true" /></button>}
            </div>
          </form>
          <p role="status" className="sr-only">{query.trim() ? `${hits.length}곳` : ""}</p>
          <div className="ms-pick-list">
            <p className="px-4 pb-1 pt-3 text-[13px] text-muted-foreground sm:px-5">{hits.length ? `${query.trim() ? "" : "많이 찾는 회사 · "}신입 금액은 추정` : "찾는 회사가 아직 없어요. 이름을 줄여 보세요."}</p>
            <ul ref={found} id="company-pick-list" role="listbox" aria-label="찾은 회사" data-lit={query.length % 2}>
              {hits.map((company, i) => (
                <li key={company[0]} id={`company-pick-${i}`} role="option" aria-selected={i === active} onClick={() => choose(company)} onMouseMove={i === active ? undefined : () => setActive(i)}
                  className={`mx-2 flex min-h-14 cursor-pointer items-center gap-3 rounded-xl px-2 sm:mx-3 ${i === active ? "bg-secondary" : ""}`}>
                  <span aria-hidden="true" className="ms-pick-letter">{company[1][0]}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-bold leading-5">{query.trim() ? markSegments(company[1], query).map(([text, hit], at) => (hit ? <mark key={at} className="ms-mark">{text}</mark> : text)) : company[1]}</span>
                    <span className="block truncate text-xs leading-4 text-muted-foreground">{company[2]}</span>
                  </span>
                  <span className="shrink-0 whitespace-nowrap text-[13px] font-semibold tabular-nums text-link">{`신입 ${formatManwonShort(company[3][0])}`}</span>
                </li>
              ))}
            </ul>
          </div>
        </dialog>
      )}
    </div>
  );
}
