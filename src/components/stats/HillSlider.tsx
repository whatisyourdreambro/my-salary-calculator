// 100명의 언덕과 그 밑의 막대 (2026-12-27, 구역 F). 언덕 어디든 옆으로 밀면 "나"가 따라 걷는다.
//
//  - 손가락과 마우스는 계산기 막대와 같은 slideHand 가 받는다: 톡 누르면 그 자리로, 옆으로 밀면 따라오고, 위아래로 밀면 쪽이 넘어간다.
//    첫 아이가 range 칸, 마지막 아이의 첫 아이가 손잡이라는 약속도 같다(slideHand.ts).
//  - 키보드와 화면 읽기 도구는 진짜 range 칸을 쓴다. 값은 연봉(만원)이다.
import type { CSSProperties, ReactNode } from "react";
import { slideHand } from "@/components/calc/slideHand";
import { BIN, CROWD_END, place } from "@/lib/crowd";
import styles from "./stats.module.css";

/** 막대의 왼쪽 끝(만원) — 언덕의 왼쪽 끝과 같아야 손잡이가 사람 바로 밑에 온다 */
const TICKS: [manwon: number, text: string][] = [[3_000, "3천만"], [5_000, "5천만"], [7_000, "7천만"], [9_000, "9천만"], [CROWD_END, "1.2억~"]];

interface HillSliderProps {
  label: string;
  /** 연봉(만원) */
  value: number;
  step?: number;
  /** 화면 읽기 도구가 읽는 값 */
  text: string;
  onChange: (manwon: number) => void;
  /** 언덕 그림(PeopleHill) */
  children: ReactNode;
}

export default function HillSlider({ label, value, step = 100, text, onChange, children }: HillSliderProps) {
  return (
    <span {...slideHand} className={styles.slide} style={{ "--at": place(value).toFixed(4) } as CSSProperties}>
      {/* autoComplete off: 뒤로 왔을 때 브라우저가 막대 값만 되살려 칸의 숫자와 어긋나지 않게 */}
      <input type="range" autoComplete="off" aria-label={label} aria-valuetext={text} min={0} max={CROWD_END} step={step} value={Math.min(CROWD_END, Math.max(0, value))} onChange={(event) => onChange(Math.max(step, Number(event.target.value)))} />
      <i aria-hidden="true" className={styles.hand} />
      {children}
      <span aria-hidden="true" className={styles.ticks}>{TICKS.map(([manwon, name]) => <span key={name} style={{ "--at": place(manwon) } as CSSProperties}>{name}</span>)}</span>
      <span aria-hidden="true" className={styles.line}><i /></span>
      <span aria-hidden="true" className={styles.run}><i /></span>
    </span>
  );
}

/** 막대의 한 칸(만원) — 언덕의 한 칸보다 곱다 */
export const HILL_STEP = BIN / 5;
