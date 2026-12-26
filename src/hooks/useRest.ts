"use client";

// 화면 밖에 있는 동안 그 안의 드럼·막대·고리를 쉬게 한다 — 값은 바로 바뀌고 움직이지만 않는다 (2026-12-27, 구역 A).
// 한 금액이 여러 곳(제목 옆·고리·결과)에 함께 보이므로, 보이지 않는 것까지 움직이면 한꺼번에 도는 것이 12개를 넘는다.
// 표시는 data-rest 하나뿐이고 리액트를 다시 그리지 않는다. 규칙은 globals.css 의 [data-rest].
import { useEffect, type RefObject } from "react";

export function useRest(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => { el.toggleAttribute("data-rest", !entry.isIntersecting); });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
}
