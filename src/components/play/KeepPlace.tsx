"use client";

// 누른 단추가 사라지면 키보드 초점이 쪽 맨 위로 돌아간다 — 새로 나온 질문이나 결과의 제목으로 옮겨 이어서 고를 수 있게 한다 (2026-12-28).
//   <div key={step}><KeepPlace on={step > 0} /><h2>질문</h2>…</div>
//  - 새로 놓일 때 한 번, 같은 상자의 첫 제목으로. 처음 열 때는 on 을 주지 않는다.
//  - 초점이 다른 곳(검색 칸 등)에 있으면 건드리지 않고, 화면도 움직이지 않는다.
import { useEffect, useRef } from "react";

export default function KeepPlace({ on }: { on: boolean }) {
  const here = useRef<HTMLSpanElement>(null);
  const start = useRef(on);
  useEffect(() => {
    if (!start.current || (document.activeElement && document.activeElement !== document.body)) return;
    const title = here.current?.parentElement?.querySelector<HTMLElement>("h2, h3");
    if (!title) return;
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
  }, []);
  return <span ref={here} hidden />;
}
