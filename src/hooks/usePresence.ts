"use client";

// 사라지는 것이 나가는 동안만 조금 더 그려 둔다 — 알림(toast)·메뉴·검색창처럼 조건부로 그리는 것용 (2026-12-26).
//
//   const { shown, leaving } = usePresence(toast);                       // toast: string | null, boolean 도 된다
//   {shown && <div className="share-toast" data-leaving={leaving ? "" : undefined}>{shown}</div>}
//
// shown 은 지금 값이거나, 값이 막 사라졌으면 방금까지 있던 값이다. 나가는 모습은 CSS 가 정한다([data-leaving], dialog 는 닫힐 때의 transition).
// 동작 줄이기 설정이면 바로 사라진다. 언제나 3초 뒤에 지우는 알림이면 이 훅 없이 share-toast 에 data-ms-stay 만 달면 된다(즐겨찾기).
import { useEffect, useState } from "react";

export function usePresence<T>(value: T, ms = 200): { shown: T; leaving: boolean } {
  const [held, setHeld] = useState(value);
  useEffect(() => {
    if (value) { setHeld(value); return; }
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(() => setHeld(value), calm ? 0 : ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return { shown: value || held, leaving: !value && Boolean(held) };
}
