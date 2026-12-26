"use client";

// 사라지는 것이 나가는 동안만 조금 더 그려 둔다 — 알림(toast)·메뉴·검색창처럼 조건부로 그리는 것용 (2026-12-26).
//
//   const { shown, leaving } = usePresence(open);
//   {shown && <div className="share-toast" data-leaving={leaving || undefined}>…</div>}
//
// 나가는 모습은 CSS 가 정한다([data-leaving], dialog 는 닫힐 때의 transition). 동작 줄이기 설정이면 바로 사라진다.
import { useEffect, useState } from "react";

export function usePresence(open: boolean, ms = 200) {
  const [held, setHeld] = useState(open);
  useEffect(() => {
    if (open) { setHeld(true); return; }
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(() => setHeld(false), calm ? 0 : ms);
    return () => clearTimeout(timer);
  }, [open, ms]);
  return { shown: open || held, leaving: held && !open };
}
