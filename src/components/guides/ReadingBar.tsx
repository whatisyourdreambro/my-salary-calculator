"use client";

// 읽는 동안 따라오는 목차 (2026-12-27). 글이 다 뜨고 한가해진 뒤 받는다(ReadingProgressBar.tsx).
//
//  - 첫 제목을 지나면 머리글 바로 아래에 한 줄이 내려온다: 몇 번째 구역인지, 그 구역의 제목, 얼마나 읽었는지(동그라미가 찬다).
//  - 누르면 목차가 펼쳐진다. 고른 제목으로 미끄러져 가고, 닿은 제목에 밑줄이 한 번 그어진다(globals.css .prose h2:target).
//  - 광고가 그 줄에 다가오면 위로 비켜 있다가 지나가면 돌아온다 — 광고를 덮지 않는다(src/lib/motion/reading.ts).
//  - 본문 밖(body 끝)에 그린다 → 자동광고가 기억하는 자리(CSS 경로)도, 글의 높이도 그대로다.
//  - 글 속의 어려운 말에는 점선이 있고, 누르면 뜻이 뜬다(motion/terms.ts). 펼친 목차 아래에 '이 글에 나온 말'로도 모여 있다.
//  - 끝까지 읽으면 동그라미가 ✓ 가 되고 작은 불꽃이 한 번 튄다(광고 가까이에서는 튀지 않는다 — burst.ts).
//  - 1280px 부터는 왼쪽에 늘 보이는 목차가 있어 이 줄은 나오지 않는다. 그 목차의 노선은 여기서 채운다.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal, flushSync } from "react-dom";
import { Check, ChevronDown, X } from "lucide-react";
import Link from "@/components/AppLink";
import { useModalDialog } from "@/hooks/useModalDialog";
import type { GuideHeading } from "@/lib/guideHeadings";
import { burst } from "@/lib/motion/burst";
import { followReading, markStops, type Reading } from "@/lib/motion/reading";
import { watchTerms, type Term } from "@/lib/motion/terms";
import TableOfContents from "./TableOfContents";

/** 구역이 이보다 적으면 줄을 띄우지 않는다 — 한두 번 밀면 끝나는 글이다. 넓은 화면 왼쪽 목차의 노선은 그래도 채운다 */
export const FEWEST = 3;

/** 남은 시간 — 글을 연 사람이 끝까지 갈지 정할 때 보는 것 */
export const minutesLeft = (minutes: number, share: number) => {
  const left = Math.ceil(minutes * (1 - share));
  return share > 0.94 ? "거의 다 읽었어요" : `약 ${Math.max(1, left)}분 남음`;
};

/** minutes 가 0 이면 남은 시간을 말하지 않는다(글보다 표가 긴 리포트) */
export default function ReadingBar({ headings, minutes, terms }: { headings: readonly GuideHeading[]; minutes: number; terms: readonly Term[] }) {
  // from: 바로 앞에 읽던 구역 — 제목이 바뀔 때 밀려 나가는 글
  const [now, setNow] = useState<Reading & { from: number }>({ at: -1, bar: "out", top: 69, done: false, left: 0, width: 0, from: -1 });
  const [open, setOpen] = useState(false);
  const [left, setLeft] = useState("");
  const share = useRef(0);
  const cheered = useRef(false);
  const ring = useRef<SVGCircleElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  useModalDialog(open, sheet, button);

  useEffect(() => {
    const stops = headings.map((heading) => document.getElementById(heading.id)).filter((el) => el !== null);
    const end = document.querySelector("[data-reading-end]");
    if (!stops.length || !end) return;
    return followReading(stops, end, (next) => setNow((was) => ({ ...next, from: next.at === was.at ? was.from : was.at })), (value) => {
      share.current = value;
      ring.current?.style.setProperty("--p", value.toFixed(3));
    });
  }, [headings]);

  useEffect(() => {
    if (!now.done || now.bar !== "in" || cheered.current) return;
    cheered.current = true;
    burst(ring.current);
  }, [now.done, now.bar]);

  useEffect(() => watchTerms(terms), [terms]);

  // 목차에서 고른 제목으로 초점을 옮긴다 — 자판과 화면 읽기 도구가 그 자리에서 이어 읽는다
  useEffect(() => {
    const go = (event: MouseEvent) => {
      const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>("[data-toc] a");
      const goal = link && document.getElementById(decodeURIComponent(link.hash.slice(1)));
      if (!goal) return;
      goal.tabIndex = -1;
      goal.focus({ preventScroll: true });
    };
    document.addEventListener("click", go);
    return () => document.removeEventListener("click", go);
  }, []);

  const unfold = () => {
    setLeft(minutes ? minutesLeft(minutes, share.current) : "");
    setOpen(true);
  };
  // 펼친 목차의 노선을 지금 자리까지 채운다(접혀 있을 때는 잴 수 없다)
  useEffect(() => {
    const list = open && sheet.current?.querySelector<HTMLElement>("[data-toc]");
    if (list) markStops(list, now.at);
  }, [open, now.at]);

  if (headings.length < FEWEST) return null;
  const heading = headings[Math.max(0, now.at)];
  const old = now.done ? heading : headings[now.from];
  const line = { "--header-line": `${now.top}px`, ...(now.width ? { "--side": `${now.left}px`, "--wide": `${now.width}px` } : null) } as CSSProperties;
  return createPortal(
    <>
      <div className="ms-reading" data-bar={now.bar} style={line} inert={now.bar !== "in"}>
        <button ref={button} type="button" onClick={unfold} aria-haspopup="dialog" aria-expanded={open} aria-label={`목차 펼치기. 지금 ${now.at + 1}번째 ${heading.text}`}>
          <svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true">
            <circle cx="14" cy="14" r="12" />
            <circle ref={ring} cx="14" cy="14" r="12" pathLength="1" />
          </svg>
          <b aria-hidden="true">{now.done ? <Check data-ms-enter="pop" size={16} strokeWidth={3} /> : Math.max(0, now.at) + 1}</b>
          <span className="ms-reading-name" aria-hidden="true">
            {/* 새 제목이 올라오며 앞 제목을 밀어 낸다. 위로 되돌아가면 반대로 */}
            <span key={now.done ? "end" : now.at} data-roll={old && (now.done || now.from < now.at ? "up" : "down")}>
              {old && <i>{old.text}</i>}
              {now.done ? "끝까지 읽었어요" : heading.text}
            </span>
          </span>
          <ChevronDown className="h-5 w-5 shrink-0" aria-hidden="true" />
        </button>
      </div>
      <dialog
        ref={sheet}
        data-ms-dialog=""
        data-ms-unroll=""
        className="ms-toc-sheet"
        style={line}
        aria-labelledby="reading-toc-title"
        onCancel={(event) => { event.preventDefault(); setOpen(false); }}
        onClick={(event) => {
          const link = event.target instanceof Element && event.target.closest("a");
          // 제목을 골랐으면 창을 먼저 닫는다 — 그다음 브라우저가 그 자리로 간다
          if (link) flushSync(() => setOpen(false));
          else if (event.target === sheet.current) setOpen(false);
        }}
      >
        {open && (
          <div data-toc-scroll="">
            <div className="flex items-center justify-between gap-3 pb-1">
              <p id="reading-toc-title" className="text-base font-bold text-foreground">이 글의 목차</p>
              <span className="ml-auto text-sm tabular-nums text-muted-foreground">{left}</span>
              <button type="button" onClick={() => setOpen(false)} aria-label="목차 닫기" className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <TableOfContents headings={headings} cascade />
            {terms.length > 0 && (
              <div className="mt-3 border-t border-border pt-3">
                <p className="mb-1 text-sm font-bold text-foreground">이 글에 나온 말</p>
                <ul className="text-sm leading-6">
                  {terms.map((term) => (
                    <li key={term.word}>
                      <Link href={`/glossary/${term.slug}`} className="flex min-h-11 items-center gap-2 text-muted-foreground hover:text-foreground">
                        <b className="shrink-0 font-semibold text-link">{term.word}</b>
                        <span className="min-w-0 truncate">{term.meaning}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </dialog>
    </>,
    document.body,
  );
}
