"use client";

// 사이트 전체 움직임의 시동 장치 — 루트 layout 에 무렌더로 1개(return null, DOM 노드 0개 → 자동광고 경로·광고 위치와 무관). 2026-12-26
// 엔진(src/lib/motion/runtime.ts, gzip 약 5KB)은 쪽이 다 열리고 한가해진 뒤, 또는 방문자가 처음 만지거나 스크롤할 때 받는다.
// 동작 줄이기·데이터 절약 설정이거나 element.animate 가 없는 브라우저에서는 엔진을 받지 않는다 — 쪽은 종전 그대로다.
// 누른 뒤에 나타나는 것들의 모양(src/app/late.css)은 같은 때에 누구에게나 받는다.

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { markBigText } from "@/lib/bigText";
import "@/lib/lateCssLoader";
import { lateStyles } from "@/lib/lateStyles";
import { whenIdle } from "@/lib/whenIdle";

let asked = false;
let arrive: (() => void) | undefined;

function motionAllowed(): boolean {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  return !(connection && connection.saveData) && "IntersectionObserver" in window && typeof Element.prototype.getAnimations === "function" &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function start() {
  if (!asked) markBigText();
  lateStyles();
  if (asked || !motionAllowed()) return;
  asked = true;
  // import() 는 서버·엣지 묶음에 들어가지 않게 typeof window 의 참 분기에만 둔다(HeaderSearch 와 같은 이유)
  if (typeof window !== "undefined") import("@/lib/motion/runtime").then((module) => { arrive = module.startMotion(); }, () => {});
}

export default function MotionRuntime() {
  const pathname = usePathname();

  // 쪽이 다 열린 뒤 한가할 때, 또는 그 전이라도 처음 만지거나 스크롤할 때. 루트 layout 에 늘 있어 그만둘 일이 없다
  useEffect(() => {
    whenIdle(start, document.readyState === "complete" ? undefined : "load");
  }, []);

  // 사이트 안에서 쪽이 바뀐 뒤(새 본문이 그려진 다음). 처음 열린 쪽에서는 엔진이 아직 없어 아무 일도 없다
  useEffect(() => { if (arrive) arrive(); }, [pathname]);

  return null;
}
