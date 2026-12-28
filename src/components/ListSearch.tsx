"use client";

// 목록 쪽(가이드·질문·용어)의 찾기 칸 (2026-12-27). 회사 찾기 칸(app/salary-db/CompanySearch.tsx)과 같은 쓰임새다.
//
//  - 치는 대로 바로 아래에 가까운 것 다섯이 뜬다(ListHits.tsx — 찾기 도구와 함께 늦게 받는다). 종전에는 결과가 화면 아래 목록에만 나타나 휴대폰 자판에 가려졌다.
//  - ↑↓ 로 고르고 Enter 로 연다. Esc 로 닫는다. × 로 한 번에 지운다. 찾은 개수는 칸 안에 보이고 화면 읽기 도구에도 한 번 알린다.
//  - 자바스크립트가 오기 전에 누른 찾기 단추는 주소의 ?q= 로 이어진다(action 을 준 쪽만).
import { useCallback, useRef, useState, type ReactNode } from "react";
import { Search, X } from "lucide-react";
import type { ListTools } from "@/hooks/useListTools";
import "@/components/list.css";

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

export default function ListSearch({ id, label, placeholder, value, onChange, tools, count, spoken, hits, all, action, className = "", inputClassName }: Props) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const box = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);
  /** 지금 떠 있는 줄 수 — 뜨는 목록이 알려 준다 */
  const lines = useRef(0);
  const tell = useCallback((count: number) => { lines.current = count; }, []);
  const word = value.trim();
  const Hits = open && word && hits.length ? tools?.ListHits : undefined;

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
        const picked = Hits && active >= 0 && event.currentTarget.querySelectorAll<HTMLElement>(".ms-suggest a")[active];
        if (picked) picked.click();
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
            setActive((now) => (event.key === "ArrowDown" ? Math.min(now + 1, lines.current - 1) : Math.max(now - 1, -1)));
          } else if (event.key === "Escape") close();
        }}
        placeholder={placeholder}
        aria-label={label}
        aria-controls={Hits ? `${id}-near` : undefined}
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
      {Hits && <Hits id={`${id}-near`} box={box} hits={hits} active={active} tell={tell} query={word} beat={value.length % 2} all={all} onAll={() => { input.current?.blur(); close(); }} tools={tools!} />}
    </form>
  );
}
