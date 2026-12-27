"use client";

// 결과가 화면 아래에 있는 동안 머리글 바로 밑에 뜨는 답 (2026-12-27, 구역 D).
//
//   <LiveAnswer to="bonus-net" label="세후 실수령" text="1,103만원" />       to: 결과 금액 요소의 id
//
// 값을 한 번이라도 바꾼 뒤에만 뜨므로, 뜨는 부분(LivePill)은 그때 받는다 — 읽기만 하는 방문에는 실리지 않는다.
import { useEffect, useRef, useState, type ComponentType } from "react";

interface LiveAnswerProps { to: string; label: string; text: string }

export default function LiveAnswer(props: LiveAnswerProps) {
  const first = useRef(props.text);
  const [Pill, setPill] = useState<ComponentType<LiveAnswerProps> | null>(null);
  useEffect(() => {
    if (Pill || props.text === first.current) return;
    let here = true;
    import("@/components/calc/LivePill").then((m) => { if (here) setPill(() => m.default); }, () => { /* 받지 못하면 뜨지 않을 뿐이다 */ });
    return () => { here = false; };
  }, [props.text, Pill]);
  return Pill && <Pill {...props} />;
}
