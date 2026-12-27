"use client";

// 장면(data-ms-scene, src/lib/motion/scene.ts)을 지켜보는 무렌더 조각 (2026-12-27). 장면이 있는 묶음의 layout 에 한 번만 둔다.
// 화면에 아무것도 그리지 않는다(return null, DOM 노드 0개 → 자동광고 경로·광고 위치와 무관).
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { watchScenes } from "@/lib/motion/scene";

export default function Scenes() {
  const pathname = usePathname();
  useEffect(() => watchScenes(document.getElementById("main-content") || document), [pathname]);
  return null;
}
