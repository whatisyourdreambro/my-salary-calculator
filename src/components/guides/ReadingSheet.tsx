"use client";

// 따라오는 목차를 누르면 펼쳐지는 창 (2026-12-27): 목차, 남은 시간, 이 글에 나온 말. 줄에 손이 닿을 때 받는다(ReadingBar.tsx).
import { useEffect, useRef, type CSSProperties, type RefObject } from "react";
import { flushSync } from "react-dom";
import { X } from "lucide-react";
import Link from "@/components/AppLink";
import { useModalDialog } from "@/hooks/useModalDialog";
import type { GuideHeading } from "@/lib/guideHeadings";
import { markStops } from "@/lib/motion/reading";
import type { Term } from "@/lib/motion/terms";
import TableOfContents from "./TableOfContents";
import "./reading.css";

interface Props {
  open: boolean;
  close: () => void;
  /** 닫으면 초점이 돌아갈 단추 */
  opener: RefObject<HTMLButtonElement | null>;
  style: CSSProperties;
  headings: readonly GuideHeading[];
  /** 지금 읽는 구역 */
  at: number;
  /** "약 3분 남음" — 없으면 빈 글 */
  left: string;
  terms: readonly Term[];
}

export default function ReadingSheet({ open, close, opener, style, headings, at, left, terms }: Props) {
  const sheet = useRef<HTMLDialogElement>(null);
  useModalDialog(open, sheet, opener);

  // 노선을 지금 자리까지 채운다(접혀 있을 때는 잴 수 없다)
  useEffect(() => {
    const list = open && sheet.current?.querySelector<HTMLElement>("[data-toc]");
    if (list) markStops(list, at);
  }, [open, at]);

  return (
    <dialog
      ref={sheet}
      data-ms-dialog=""
      data-ms-unroll=""
      className="ms-toc-sheet"
      style={style}
      aria-labelledby="reading-toc-title"
      onCancel={(event) => { event.preventDefault(); close(); }}
      onClick={(event) => {
        const link = event.target instanceof Element && event.target.closest("a");
        // 제목을 골랐으면 창을 먼저 닫는다 — 그다음 브라우저가 그 자리로 간다
        if (link) flushSync(close);
        else if (event.target === sheet.current) close();
      }}
    >
      {open && (
        <div data-toc-scroll="">
          <div className="flex items-center justify-between gap-3 pb-1">
            <p id="reading-toc-title" className="text-base font-bold text-foreground">이 글의 목차</p>
            <span className="ml-auto text-sm tabular-nums text-muted-foreground">{left}</span>
            <button type="button" onClick={close} aria-label="목차 닫기" className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground">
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
  );
}
