"use client";

// 목록 쪽(가이드·질문·용어)의 찾기 칸 (2026-12-27). 회사 찾기 칸(app/salary-db/CompanySearch.tsx)과 같은 쓰임새다.
//
//  - 치는 대로 바로 아래에 가까운 것 다섯이 뜬다. 종전에는 결과가 화면 아래 목록에만 나타나 휴대폰 자판에 가려졌다.
//    목록은 겹쳐 뜬다(absolute) → 아래 것들은 움직이지 않는다. 아래에 광고가 가까우면 닿지 않을 만큼만 보인다(motion/room.ts).
//  - ↑↓ 로 고르고 Enter 로 연다. Esc 로 닫는다. × 로 한 번에 지운다. 찾은 개수는 칸 안에 보이고 화면 읽기 도구에도 한 번 알린다.
//  - 자바스크립트가 오기 전에 누른 찾기 단추는 주소의 ?q= 로 이어진다(action 을 준 쪽만).
import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import Link from "@/components/AppLink";
import type { ListTools } from "@/hooks/useListTools";

export interface ListHit {
  href: string;
  name: string;
  sub: string;
}

interface Props {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  tools: ListTools | null;
  /** 찾은 개수를 알리는 말 — "12편". 거르지 않은 때는 빈 글 */
  count: string;
  /** 화면 읽기 도구에만 읽어 주는 문장 — 개수를 다른 곳에서 알리면 비운다 */
  spoken?: string;
  /** 가까운 차례로, 다섯까지 */
  hits: readonly ListHit[];
  /** 아래 목록으로 가는 단추의 글 — "12편 모두 보기" */
  all: string;
  action?: string;
  className?: string;
  inputClassName: string;
}

/** 친 말과 맞는 글자를 칠한다. 도구가 아직 없으면 글 그대로 */
export function Marked({ text, query, tools }: { text: string; query: string; tools: ListTools | null }): ReactNode {
  if (!tools || !query.trim()) return text;
  return tools.markSegments(text, query).map(([part, hit], i) => (hit ? <mark key={i} className="ms-mark">{part}</mark> : part));
}

const MOST = 5;
/** 한 줄의 높이와 '모두 보기' 줄, 광고와의 사이(px) */
const LINE = 53;
const FOOT = 44;
const CLEAR = 20;

export default function ListSearch({ id, label, placeholder, value, onChange, tools, count, spoken, hits, all, action, className = "", inputClassName }: Props) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  /** 광고에 닿지 않고 보일 수 있는 줄 수 / 그 아래에 '모두 보기'까지 들어가는가. 재기 전에는 아무것도 띄우지 않는다 */
  const [{ room, foot }, setRoom] = useState({ room: 0, foot: false });
  const box = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const word = value.trim();
  const lines = hits.slice(0, room);
  const shown = open && word !== "" && lines.length > 0;

  // 거른 목록이 짧아지면 아래 광고가 가까워진다 → 글자를 칠 때마다, 바뀐 화면을 그리기 전에 다시 잰다
  useLayoutEffect(() => {
    if (!open || !tools || !box.current) return;
    const free = tools.roomBelow(box.current) - CLEAR;
    const withFoot = free >= LINE * 2 + FOOT;
    const lines = Math.max(0, Math.min(MOST, Math.floor((free - (withFoot ? FOOT : 0)) / LINE)));
    setRoom((now) => (now.room === lines && now.foot === withFoot ? now : { room: lines, foot: withFoot }));
  }, [open, tools, hits]);

  const show = () => setOpen(true);
  const close = () => { setOpen(false); setActive(-1); };

  return (
    <form
      ref={box}
      role="search"
      action={action}
      className={`relative text-left ${className}`}
      onFocus={show}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) close(); }}
      onSubmit={(event) => {
        event.preventDefault();
        // 고른 줄이 있으면 그 글을 열고, 아니면 자판을 내려 아래 목록을 보인다
        if (shown && active >= 0) list.current?.querySelectorAll("a")[active]?.click();
        else { input.current?.blur(); close(); }
      }}
    >
      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"><Search className="h-5 w-5" aria-hidden="true" /></span>
      <input
        ref={input}
        id={id}
        name="q"
        type="text"
        value={value}
        onChange={(event) => { onChange(event.target.value); setActive(-1); show(); }}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing || !word) return;
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            show();
            setActive((now) => (event.key === "ArrowDown" ? Math.min(now + 1, lines.length - 1) : Math.max(now - 1, -1)));
          } else if (event.key === "Escape") close();
        }}
        placeholder={placeholder}
        aria-label={label}
        aria-controls={shown ? `${id}-near` : undefined}
        autoComplete="off"
        enterKeyHint="search"
        className={`ms-quick-font ${inputClassName} ${word ? "!pr-24" : ""}`}
      />
      {word && (
        <span data-ms-enter="pop" className="absolute right-1 top-1/2 -mt-[22px] flex h-11 items-center">
          <span aria-hidden="true" className="text-[13px] font-semibold tabular-nums text-link">{count}</span>
          <button type="button" onClick={() => { onChange(""); input.current?.focus(); }} aria-label="검색어 지우기" className="inline-flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:text-foreground">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </span>
      )}
      {spoken !== undefined && <span role="status" className="sr-only">{spoken}</span>}
      {shown && (
        <div id={`${id}-near`} data-lit={value.length % 2} className="ms-suggest absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-border bg-card shadow-[0_18px_44px_-18px_rgb(15_30_60/0.35)]">
          <ul ref={list}>
            {lines.map((hit, i) => (
              <li key={hit.href} style={{ "--ms-i": i } as CSSProperties} className="border-b border-border/60 last:border-0">
                <Link href={hit.href} className={`ms-focus-inset flex min-h-[52px] items-center gap-3 px-4 py-1.5 hover:bg-accent ${i === active ? "bg-accent" : ""}`}>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-bold leading-5 text-foreground"><Marked text={hit.name} query={word} tools={tools} /></span>
                    <span className="block truncate text-xs leading-4 text-muted-foreground">{hit.sub}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-link" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
          {foot && (
            <button type="button" onClick={() => { input.current?.blur(); close(); }} className="ms-focus-inset flex min-h-11 w-full items-center justify-center bg-secondary/60 text-sm font-semibold text-link">
              {all}
            </button>
          )}
        </div>
      )}
    </form>
  );
}
