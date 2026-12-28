"use client";

// 찾기 칸 아래에 뜨는 가까운 것 다섯 (2026-12-27). 찾기 도구와 함께 늦게 받는다(src/lib/listTools.ts → components/ListSearch.tsx).
// 겹쳐 뜬다(absolute) → 아래 것들은 움직이지 않는다. 아래에 광고가 가까우면 닿지 않을 만큼만 보이고, 자리가 없으면 뜨지 않는다(motion/room.ts).
import { useLayoutEffect, useState, type CSSProperties, type RefObject } from "react";
import { ArrowRight } from "lucide-react";
import Link from "@/components/AppLink";
import { Marked, type ListHit } from "@/components/ListSearch";
import type { ListTools } from "@/hooks/useListTools";
import { roomBelow } from "@/lib/motion/room";
import "@/components/list.css";

const MOST = 5;
/** 한 줄의 높이와 '모두 보기' 줄, 광고와의 사이(px) */
const LINE = 53;
const FOOT = 44;
const CLEAR = 20;

interface Props {
  id: string;
  box: RefObject<HTMLElement | null>;
  hits: readonly ListHit[];
  active: number;
  /** 떠 있는 줄 수를 찾기 칸에 알린다 — ↓ 가 어디서 멈출지 */
  tell: (lines: number) => void;
  query: string;
  /** 글자를 칠 때마다 0·1 로 번갈아 — 맞은 글자가 다시 빛난다 */
  beat: number;
  all: string;
  onAll: () => void;
  tools: ListTools;
}

export default function ListHits({ id, box, hits, active, tell, query, beat, all, onAll, tools }: Props) {
  /** 광고에 닿지 않고 보일 수 있는 줄 수 / 그 아래에 '모두 보기'까지 들어가는가. 재기 전에는 아무것도 띄우지 않는다 */
  const [{ room, foot }, setRoom] = useState({ room: 0, foot: false });
  // 거른 목록이 짧아지면 아래 광고가 가까워진다 → 글자를 칠 때마다, 바뀐 화면을 그리기 전에 다시 잰다
  useLayoutEffect(() => {
    if (!box.current) return;
    const free = roomBelow(box.current) - CLEAR;
    const withFoot = free >= LINE * 2 + FOOT;
    const fits = Math.max(0, Math.min(MOST, Math.floor((free - (withFoot ? FOOT : 0)) / LINE)));
    setRoom((now) => (now.room === fits && now.foot === withFoot ? now : { room: fits, foot: withFoot }));
  }, [box, hits]);
  const lines = hits.slice(0, room);
  const count = lines.length;
  useLayoutEffect(() => tell(count), [tell, count]);
  if (!count) return null;
  return (
    <div id={id} data-lit={beat} className="ms-suggest absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-border bg-card shadow-[0_18px_44px_-18px_rgb(15_30_60/0.35)]">
      <ul>
        {lines.map((hit, i) => (
          <li key={hit.href} style={{ "--ms-i": i } as CSSProperties} className="border-b border-border/60 last:border-0">
            <Link href={hit.href} className={`ms-focus-inset flex min-h-[52px] items-center gap-3 px-4 py-1.5 hover:bg-accent ${i === active ? "bg-accent" : ""}`}>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-bold leading-5 text-foreground"><Marked text={hit.name} query={query} tools={tools} /></span>
                <span className="block truncate text-xs leading-4 text-muted-foreground">{hit.sub}</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-link" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      {foot && (
        <button type="button" onClick={onAll} className="ms-focus-inset flex min-h-11 w-full items-center justify-center bg-secondary/60 text-sm font-semibold text-link">
          {all}
        </button>
      )}
    </div>
  );
}
