"use client";

// 읽는 표를 누르면 그 줄이 밝아지고 복사 단추가 뜬다 (2026-12-27) — 화면에 아무것도 그리지 않는 조각. 표가 있는 읽는 쪽에 둔다(여럿이어도 하나만 일한다).
// 대상은 글 속 표(.prose)와 data-ms-copy 를 단 상자 안의 표다. 실제 일(src/lib/motion/copyRow.ts)은 표를 처음 누를 때 받는다.
// 누를 수 있다는 것은 보이지 않으므로, 표 앞에 처음 멈춘 사람에게 한 번만 알려 준다(다음부터는 말하지 않는다).
import { useEffect } from "react";
import { whenIdle } from "@/lib/whenIdle";

const TABLE = ".prose table,[data-ms-copy] table";
/** 누르면 답하는 표의 줄 */
const ROW = ".prose tbody > tr,[data-ms-copy] tbody > tr";
const TOLD = "msy_table_hint";
/** 이만큼 멈춰 있으면 표를 읽는 중이다 */
const PAUSE = 1100;
let watching = 0;

// import() 는 서버 묶음에 들어가지 않게 typeof window 의 참 분기에만 둔다(HeaderSearch 와 같은 이유)
const withCopy = (run: (module: typeof import("@/lib/motion/copyRow")) => void) => { if (typeof window !== "undefined") import("@/lib/motion/copyRow").then(run, () => {}); };

function onClick(event: MouseEvent) {
  const { target } = event;
  if (event.defaultPrevented || !(target instanceof Element) || target.closest("a,button,input,select,label,summary")) return;
  const row = target.closest(ROW);
  // 줄 이름만 있는 묶음 제목 줄(칸 하나)과 두 줄짜리 표는 뺀다
  if (!row || row.children.length < 2 || row.closest("table")!.rows.length < 3) return;
  // 글을 끌어 고르는 중이면 그대로 둔다
  if (String(window.getSelection())) return;
  tell();
  withCopy((module) => module.tapRow(row, event.clientX));
}

/** 이미 알려 줬거나 써 봤다 */
const told = () => { try { return Boolean(localStorage.getItem(TOLD)); } catch { return true; } };
const tell = () => { try { localStorage.setItem(TOLD, "1"); } catch { /* 저장소가 막힌 화면 */ } };

function watchFirst(): () => void {
  if (!("IntersectionObserver" in window) || told()) return () => {};
  let timer = 0;
  const seen = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting, intersectionRect, boundingClientRect }) => {
      clearTimeout(timer);
      if (!isIntersecting || intersectionRect.height < Math.min(boundingClientRect.height * 0.6, 240) || !(target instanceof HTMLTableElement) || target.rows.length < 4) return;
      const top = scrollY;
      const wait = () => {
        // 지나가는 중이면 멈출 때까지 기다린다
        if (Math.abs(scrollY - top) > innerHeight) return;
        seen.disconnect();
        tell();
        withCopy((module) => module.hintRow(target));
      };
      timer = window.setTimeout(wait, PAUSE);
    });
  }, { threshold: [0, 0.25, 0.5, 0.75, 1] });
  document.querySelectorAll(TABLE).forEach((table) => seen.observe(table));
  return () => {
    clearTimeout(timer);
    seen.disconnect();
  };
}

export default function TableTools() {
  useEffect(() => {
    if (watching++) return () => { watching--; };
    document.addEventListener("click", onClick);
    let stop = () => {};
    const cancel = whenIdle(() => { stop = watchFirst(); });
    return () => {
      watching--;
      cancel();
      stop();
      document.removeEventListener("click", onClick);
    };
  }, []);
  return null;
}
