// 표의 줄 전체에 옅게 깔리는 막대 (2026-12-27, 구역 F). 자리를 차지하지 않아 줄 높이도 아래 광고도 그대로다. 서버·브라우저 공용.
//
//   <div className={BARS}>                                   막대 길이의 기준이 되는 상자
//     <table><tbody><tr data-ms-quiet="">                    줄은 가만히 있고 막대만 자란다(한꺼번에 12개까지)
//       <th scope="row"><RowBar value={pay / most} />서울</th> …      막대는 줄의 첫 칸 안에 둔다
//
// 막대는 글이 없는 그림이라 화면 읽기 도구에 잡히지 않는다. 숫자는 칸에 글로 적혀 있다.
import type { CSSProperties } from "react";
import styles from "./stats.module.css";

export const BARS = styles.bars;

/** 목록의 한 칸(링크·상자) 뒤에 깔리는 막대 — 칸에 UNDER 를 달고 그 안에 <LinkBar /> 를 둔다 */
export const UNDER = styles.under;
export function LinkBar({ value }: { value: number }) {
  const v = Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
  return <span className={styles.fillbar} style={{ "--v": +v.toFixed(3) } as CSSProperties}><i data-ms-bar="" /></span>;
}

export default function RowBar({ value }: { value: number }) {
  const v = Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
  return <span className={styles.bar} style={{ "--v": +v.toFixed(3) } as CSSProperties}><i data-ms-bar="" /></span>;
}
