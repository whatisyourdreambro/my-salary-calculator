"use client";

// 서버에서 그린 막대(MoneySlider)에도 손가락을 달아 주는 상자 (2026-12-28) — 닿기만 해서는 값이 바뀌지 않는다(slideHand.ts).
// 첫 아이는 range 칸, 마지막 아이의 첫 아이는 그린 손잡이여야 한다.
import type { HTMLAttributes } from "react";
import { slideHand } from "./slideHand";

export default function SlideGrip(props: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} {...slideHand} />;
}
