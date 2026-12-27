"use client";

// 결과가 화면 아래에 있는 동안 머리글 바로 밑에 뜨는 답 (2026-12-27, 구역 D).
//
//   <LiveAnswer to="bonus-net" label="세후 실수령" text="1,103만원" />       to: 결과 금액 요소의 id
//
//  - 휴대폰에서는 고르는 칸과 결과가 한두 화면 떨어져 있어, 무엇을 눌러도 화면에 아무 일이 없었다.
//    값을 한 번이라도 바꾼 뒤부터, 결과가 아직 화면 아래에 있거나 자판에 가려 있을 때만 보인다. 누르면 결과로 간다.
//  - 머리글 밑에만 뜨고, 광고(우리 자리·제휴·자동광고)가 40px 안으로 오면 스스로 비킨다 — 광고를 덮지 않는다.
//  - 켜고 끄기는 hidden 하나로 한다. 리액트는 글이 바뀔 때만 다시 그린다.
import { useEffect, useRef } from "react";
import Reels from "@/components/motion/Reels";

const AD = ".ad-container,ins.adsbygoogle,.google-auto-placed,[data-affiliate-offer],iframe";

export default function LiveAnswer({ to, label, text }: { to: string; label: string; text: string }) {
  const pill = useRef<HTMLAnchorElement>(null);
  /** 처음 답 — 바뀌고 나면 비운다. 비기 전에는 아무것도 보여 주지 않는다 */
  const first = useRef(text);

  useEffect(() => {
    if (text !== first.current) first.current = "";
    const look = () => {
      const el = pill.current, goal = document.getElementById(to);
      if (!el || !goal || first.current) return;
      const view = window.visualViewport;
      el.hidden = goal.getBoundingClientRect().bottom < (view ? view.offsetTop + view.height : innerHeight);
      if (el.hidden) return;
      const box = el.getBoundingClientRect();
      el.hidden = Array.from(document.querySelectorAll(AD), (ad) => ad.getBoundingClientRect())
        .some((ad) => ad.height > 0 && ad.top < box.bottom + 40 && ad.bottom > box.top - 40);
    };
    look();
    const view = window.visualViewport;
    addEventListener("scroll", look, { passive: true });
    view?.addEventListener("resize", look);
    return () => { removeEventListener("scroll", look); view?.removeEventListener("resize", look); };
  }, [to, text]);

  return (
    <a ref={pill} hidden href={`#${to}`} data-html2canvas-ignore="" aria-label={`${label} ${text}, 결과로 가기`}
      className="ms-answer fixed left-1/2 z-40 inline-flex h-11 -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full pl-4 pr-3 text-sm no-underline shadow-lg [&[hidden]]:hidden">
      <span aria-hidden="true">{label}</span>
      <span aria-hidden="true"><Reels text={text} className="text-base font-extrabold" /></span>
      <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3v10M4 9l4 4 4-4" /></svg>
    </a>
  );
}
