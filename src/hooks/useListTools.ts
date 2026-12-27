"use client";

// 목록 쪽의 찾기 도구(src/lib/listTools.ts)를 방문자가 칸이나 칩에 손을 댈 때 받는다 (2026-12-27).
//
//   const { tools, load, glide } = useListTools(listRef, "article");
//   <div onPointerDown={load} onFocus={load}> …                    손이 닿는 순간 받기 시작한다
//   glide(() => setCategory(id));                                  남은 카드는 제자리로 미끄러지고 새 카드는 떠오른다
//
// 아직 못 받았거나 동작 줄이기면 움직임 없이 그대로 바뀐다.
import { useCallback, useRef, useState, type RefObject } from "react";
import { flushSync } from "react-dom";

export type ListTools = typeof import("@/lib/listTools");

/** ground: 바탕이 비치는 것들이 스칠 때 글이 겹쳐 보이지 않게 움직이는 동안만 까는 색(flip.ts). 이 색을 주면 화면 밖으로 밀려나는 것도 끝까지 따라간다 */
export function useListTools(list: RefObject<HTMLElement | null>, items: string, ground?: string) {
  const [tools, setTools] = useState<ListTools | null>(null);
  const asked = useRef(false);
  const load = useCallback(() => {
    if (asked.current) return;
    asked.current = true;
    // import() 는 서버 묶음에 들어가지 않게 typeof window 의 참 분기에만 둔다(HeaderSearch 와 같은 이유)
    if (typeof window !== "undefined") import("@/lib/listTools").then((module) => setTools(module), () => { asked.current = false; });
  }, []);
  /** settle: 화면이 바뀐 바로 뒤, 새 자리를 재기 전에 할 일 — 쪽을 밀어 누른 것을 손가락 밑에 두는 것(Q&A) */
  const glide = useCallback((change: () => void, settle?: () => void) => {
    const run = () => {
      flushSync(change);
      if (settle) settle();
    };
    if (tools) tools.flip(list.current, run, items, ground, 45, ground !== undefined);
    else run();
  }, [tools, list, items, ground]);
  return { tools, load, glide };
}
