"use client";

// 읽는 쪽의 장면(형광펜·막대·메달 — src/lib/motion/scene.ts)을 지켜보는 무렌더 조각 (2026-12-27).
// Scenes 와 하는 일은 같고, 코드를 쪽이 한가해지거나 방문자가 처음 만질 때 받는다 — 첫 화면에 장면이 걸치지 않는 읽는 쪽용.
// 스타일은 장면을 그리는 조각이 부른다(Scenes.tsx 머리말과 같은 이유). 그 전에는, 또 받지 못해도, 화면은 다 그어진 모습 그대로다. DOM 노드 0개 → 자동광고 경로·광고 위치와 무관하다.
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { whenIdle } from "@/lib/whenIdle";

export default function LateScenes() {
  const pathname = usePathname();
  useEffect(() => {
    let left = false;
    let stop: (() => void) | undefined;
    const cancel = whenIdle(() => {
      // import() 는 서버 묶음에 들어가지 않게 typeof window 의 참 분기에만 둔다(HeaderSearch 와 같은 이유)
      if (typeof window !== "undefined") import("@/lib/motion/scene").then(({ watchScenes }) => { if (!left) stop = watchScenes(document.getElementById("main-content") || document); }, () => {});
    });
    return () => {
      left = true;
      cancel();
      if (stop) stop();
    };
  }, [pathname]);
  return null;
}
