"use client";

// 사이트 전체 움직임의 시동 장치 — 루트 layout 에 무렌더로 1개(return null, DOM 노드 0개 → 자동광고 경로·광고 위치와 무관). 2026-12-26
// 엔진(src/lib/motion/runtime.ts, gzip 약 4KB)은 쪽이 다 열리고 한가해진 뒤, 또는 방문자가 처음 만지거나 스크롤할 때 받는다.
// 동작 줄이기·데이터 절약 설정이거나 element.animate 가 없는 브라우저에서는 아예 받지 않는다 — 쪽은 종전 그대로다.

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import type { MotionRuntime as Runtime } from "@/lib/motion/runtime";

const FIRST = ["pointerdown", "scroll", "keydown"] as const;

function motionAllowed(): boolean {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  return !connection?.saveData && "IntersectionObserver" in window && typeof Element.prototype.animate === "function" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function MotionRuntime() {
  const pathname = usePathname();
  const runtime = useRef<Runtime | null>(null);

  useEffect(() => {
    if (!motionAllowed()) return;
    let gone = false;
    let idle: number | undefined;
    const later = "requestIdleCallback" in window;
    const off = () => {
      for (const type of FIRST) window.removeEventListener(type, start);
      window.removeEventListener("load", rest);
      if (idle !== undefined) (later ? window.cancelIdleCallback : window.clearTimeout)(idle);
    };
    function start() {
      off();
      // import() 는 서버·엣지 묶음에 들어가지 않게 삼항식의 참 분기에만 둔다(HeaderSearch 와 같은 이유)
      const load = typeof window !== "undefined" ? import("@/lib/motion/runtime") : Promise.reject(new Error("client-only"));
      load.then((module) => { if (!gone) runtime.current = module.startMotion(); }, () => {});
    }
    function rest() {
      idle = later ? window.requestIdleCallback(start, { timeout: 2500 }) : window.setTimeout(start, 600);
    }
    for (const type of FIRST) window.addEventListener(type, start, { passive: true });
    if (document.readyState === "complete") rest();
    else window.addEventListener("load", rest, { once: true });
    return () => {
      gone = true;
      off();
      runtime.current?.stop();
      runtime.current = null;
    };
  }, []);

  // 사이트 안에서 쪽이 바뀐 뒤(새 본문이 그려진 다음)
  useEffect(() => { runtime.current?.arrive(); }, [pathname]);

  return null;
}
