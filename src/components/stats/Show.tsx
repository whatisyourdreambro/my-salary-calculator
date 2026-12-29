"use client";

// 서버가 그린 그림을 감싸, 화면 아래에 있던 것이 처음 보일 때 한 번 움직이게 하는 상자 (2026-12-27, 구역 F).
//   <Show className={styles.steps}>…</Show>        기다리는 동안 data-wait, 보이기 시작하면 2.6초 동안 data-show (useShow.ts)
// 쪽을 열 때 이미 보이는 그림에는 아무 표시도 달지 않는다 — 그런 그림은 CSS 가 첫 그리기부터 한 번 움직인다.
import { useRef, type HTMLAttributes } from "react";
import { useShow } from "@/hooks/useShow";

export default function Show(props: HTMLAttributes<HTMLDivElement>) {
  const box = useRef<HTMLDivElement>(null);
  useShow(box, "");
  return <div ref={box} {...props} />;
}
