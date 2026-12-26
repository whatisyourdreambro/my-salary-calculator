"use client";

// 순위 거르기 칸(RankFilter)을 깨우는 무렌더 조각 (2026-12-27). 누르거나 칠 때 거르는 코드를 받아 그 일을 넘긴다 — 받는 동안 누른 것도 잃지 않는다.
import { useEffect } from "react";

export default function RankFilterRuntime({ box, target, above }: { box: string; target: string; above: string }) {
  useEffect(() => {
    const el = document.getElementById(box);
    const body = document.getElementById(target);
    if (!el || !body) return;
    el.classList.remove("invisible");
    const run = (event: Event) => {
      // import() 는 서버 묶음에 들어가지 않게 typeof window 의 참 분기에만 둔다(HeaderSearch 와 같은 이유)
      if (typeof window !== "undefined") import("@/lib/rankFilter").then((module) => module.filterRows(el, body, document.getElementById(above), event.target as Element), () => {});
    };
    // 결과는 치는 대로 바뀐다 — 찾기 단추(Enter)는 자판을 내린다
    const enter = (event: KeyboardEvent) => { if (event.key === "Enter" && event.target instanceof HTMLInputElement) event.target.blur(); };
    el.addEventListener("click", run);
    el.addEventListener("input", run);
    el.addEventListener("keydown", enter);
    return () => {
      el.removeEventListener("click", run);
      el.removeEventListener("input", run);
      el.removeEventListener("keydown", enter);
    };
  }, [box, target, above]);
  return null;
}
