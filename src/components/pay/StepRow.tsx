// "이름 ······ (−) 1 (+)" 한 줄 — 부양가족·자녀 수처럼 하나씩 바꾸는 값 (2026-12-27, 구역 A). 단추는 44px 이라 손가락으로 누르기 쉽다.
"use client";

import { useId } from "react";
import Reels from "@/components/motion/Reels";

interface StepRowProps {
  /** 보이는 이름 */
  label: string;
  /** 단추의 이름에 쓰는 말 — "부양가족 수" → "부양가족 수 줄이기" */
  name: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}

const BUTTON = "flex h-11 w-11 shrink-0 items-center justify-center text-xl font-bold disabled:opacity-40";
const FACE = "flex h-8 w-8 items-center justify-center rounded-full border transition-colors";

export default function StepRow({ label, name, value, min, max, onChange }: StepRowProps) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="flex min-h-11 items-center justify-between">
      <span id={id} className="min-w-0 break-keep text-sm font-semibold leading-5 text-foreground [text-wrap:balance]">{label}</span>
      <span className="flex items-center">
        <button type="button" aria-label={`${name} 줄이기`} disabled={value <= min} onClick={() => onChange(value - 1)} className={BUTTON}>
          <span className={`${FACE} border-border bg-card text-muted-foreground`}>−</span>
        </button>
        <span aria-live="polite" className="w-6 text-center text-lg font-bold text-foreground"><Reels text={String(value)} /></span>
        <button type="button" aria-label={`${name} 늘리기`} disabled={value >= max} onClick={() => onChange(value + 1)} className={BUTTON}>
          <span className={`${FACE} border-primary bg-primary text-primary-foreground`}>+</span>
        </button>
      </span>
    </div>
  );
}
