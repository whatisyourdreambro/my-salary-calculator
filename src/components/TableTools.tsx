"use client";

// 읽는 표를 누르면 그 줄이 밝아지고 복사 단추가 뜬다 (2026-12-27) — 화면에 아무것도 그리지 않는 조각. 표가 있는 읽는 쪽에 한 번 둔다.
// 대상은 글 속 표(.prose)와 data-ms-copy 를 단 상자 안의 표다. 실제 일(src/lib/motion/copyRow.ts)은 표를 처음 누를 때 받는다.
import { useEffect } from "react";

/** 누르면 답하는 표의 줄 */
const ROW = ".prose tbody > tr,[data-ms-copy] tbody > tr";
let watching = 0;

function onClick(event: MouseEvent) {
  const { target } = event;
  if (event.defaultPrevented || !(target instanceof Element) || target.closest("a,button,input,select,label,summary")) return;
  const row = target.closest(ROW);
  // 줄 이름만 있는 묶음 제목 줄(칸 하나)과 두 줄짜리 표는 뺀다
  if (!row || row.children.length < 2 || row.closest("table")!.rows.length < 3) return;
  // 글을 끌어 고르는 중이면 그대로 둔다
  if (String(window.getSelection())) return;
  // import() 는 서버 묶음에 들어가지 않게 typeof window 의 참 분기에만 둔다(HeaderSearch 와 같은 이유)
  if (typeof window !== "undefined") import("@/lib/motion/copyRow").then((module) => module.tapRow(row, event.clientX), () => {});
}

export default function TableTools() {
  useEffect(() => {
    if (!watching++) document.addEventListener("click", onClick);
    return () => { if (!--watching) document.removeEventListener("click", onClick); };
  }, []);
  return null;
}
