"use client";

// 회사 찾기 칸 — 치는 대로 바로 아래에 가장 가까운 회사 다섯 곳이 뜬다 (2026-12-27).
// 종전에는 결과가 1,300px 아래의 카드 목록에만 나타나, 휴대폰에서는 글자를 쳐도 화면이 그대로였다.
//
//  - 목록은 칸 아래에 겹쳐 뜬다(absolute). 아래 것들은 1px 도 움직이지 않고, 첫 광고(500px 넘게 아래)에는 닿지 않는다 — 다섯 줄까지만.
//  - ↑↓ 로 고르고 Enter(휴대폰 자판의 찾기)로 연다. Esc 로 닫는다. 결과 수는 화면 읽기 도구에도 한 번 알린다.
//    Enter 는 form 이 받는다 — 한글을 조합하는 중에 누른 찾기 단추도 놓치지 않고, 스크립트가 오기 전에 누르면 /salary-db?q= 로 이어진다.
//  - 상세 쪽이 없는 상장사는 공시 평균연봉 쪽으로 잇는다 — "검색 결과가 없습니다"로 끝나던 회사 200여 곳.
import { useRef, useState, type CSSProperties } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import Link from "@/components/AppLink";
import { matchParts } from "@/lib/matchParts";
import "@/components/list.css";

export interface CompanyHit {
  href: string;
  name: string;
  /** 업종 */
  sub: string;
  /** "신입 5,500만원" · "공시 평균 9,700만원" */
  pay: string;
}

interface Props {
  value: string;
  onChange: (value: string) => void;
  /** 가까운 차례로, 다섯 곳까지 */
  hits: readonly CompanyHit[];
  /** 아래 카드 목록에 남은 회사 수 */
  total: number;
}

function Marked({ text, query }: { text: string; query: string }) {
  const parts = matchParts(text, query);
  if (!parts) return <>{text}</>;
  return <>{parts[0]}<mark className="ms-mark">{parts[1]}</mark>{parts[2]}</>;
}

export default function CompanySearch({ value, onChange, hits, total }: Props) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const word = value.trim();
  const shown = open && word !== "";

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.nativeEvent.isComposing || !word) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActive((now) => (event.key === "ArrowDown" ? Math.min(now + 1, hits.length - 1) : Math.max(now - 1, -1)));
    } else if (event.key === "Escape") setOpen(false);
  };

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    // 목록의 링크를 누른 것과 같다 — 클릭 계측과 진행 줄이 그대로 따라온다
    if (shown) list.current?.querySelectorAll("a")[Math.max(0, active)]?.click();
    else setOpen(true);
  };

  return (
    <div
      className="relative max-w-xl mx-auto text-left"
      onFocus={() => setOpen(true)}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}
    >
      <span className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-link"><Search className="h-5 w-5" aria-hidden="true" /></span>
      <form role="search" action="/salary-db" onSubmit={onSubmit} className="contents">
        <input
          ref={input}
          type="text"
          name="q"
          value={value}
          onChange={(event) => { onChange(event.target.value); setActive(-1); setOpen(true); }}
          onKeyDown={onKeyDown}
          placeholder="기업명, 산업군 검색 (예: 삼성전자, IT)"
          aria-label="기업명·산업군 검색"
          aria-controls={shown ? "company-suggest" : undefined}
          autoComplete="off"
          enterKeyHint="search"
          className="toss-input !pl-14 !pr-14"
        />
      </form>
      {word && (
        <button
          type="button"
          onClick={() => { onChange(""); input.current?.focus(); }}
          aria-label="검색어 지우기"
          data-ms-enter="pop"
          className="absolute right-1 top-1/2 -mt-[22px] inline-flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      )}
      {/* 검색 결과 수 낭독 — 화면에는 보이지 않고 자리도 차지하지 않는다 */}
      <p className="sr-only" role="status">
        {word ? `검색 결과 ${total.toLocaleString("ko-KR")}곳` : ""}
      </p>
      {shown && (
        <div id="company-suggest" className="ms-suggest absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-border bg-card shadow-[0_18px_44px_-18px_rgb(15_30_60/0.35)]">
          {hits.length > 0 ? (
            <ul ref={list}>
              {hits.map((hit, i) => (
                <li key={hit.href} style={{ "--ms-i": i } as CSSProperties} className="border-b border-border/60 last:border-0">
                  <Link href={hit.href} data-msy-module="salary-db-search" className={`ms-focus-inset flex min-h-12 items-center gap-3 px-4 py-1.5 hover:bg-accent ${i === active ? "bg-accent" : ""}`}>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-bold leading-5 text-foreground"><Marked text={hit.name} query={word} /></span>
                      <span className="block truncate text-xs leading-4 text-muted-foreground">{hit.sub}</span>
                    </span>
                    <span className="shrink-0 whitespace-nowrap text-[13px] font-semibold tabular-nums text-link">{hit.pay}{hit.pay.startsWith("신입 ") && <span className="sr-only"> (추정)</span>}</span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-link" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-3.5 text-sm text-muted-foreground">아직 없는 회사입니다. 이름을 줄이거나 업종으로 찾아보세요.</p>
          )}
          {hits.some((hit) => hit.pay.startsWith("신입 ")) && <p className="border-t border-border/60 px-4 py-1.5 text-xs leading-4 text-muted-foreground">신입 금액은 추정이에요. 초임과 공시 평균은 공시한 값이에요.</p>}
          {total > hits.length && hits.length > 0 && (
            <a href="#company-list" onClick={() => setOpen(false)} className="ms-focus-inset flex min-h-11 items-center justify-center gap-1 bg-secondary/60 text-sm font-semibold text-link">
              {`${total.toLocaleString("ko-KR")}곳 모두 보기`}
            </a>
          )}
        </div>
      )}
    </div>
  );
}
