// 신입에서 시니어까지를 한 줄로, 평균 자리에 점 (2026-12-27, 구역 F) — /industry 의 카드. 서버 컴포넌트.
//   <PayRange entry={5000} avg={8000} senior={13000} max={18000} />      max: 모든 카드가 함께 쓰는 줄의 끝(만원)
// 줄의 왼쪽 끝은 0원이라 카드끼리 길이로 견줄 수 있다. 읽어 주지 않는 그림이다 — 금액은 카드에 글로 적는다. 높이 14px.
import type { CSSProperties } from "react";
import styles from "./stats.module.css";

export default function PayRange({ entry, avg, senior, max }: { entry: number; avg: number; senior: number; max: number }) {
  const at = (manwon: number) => +(manwon / max).toFixed(4);
  return (
    <span aria-hidden="true" className={styles.range} style={{ "--a": at(entry), "--b": at(senior), "--c": at(avg) } as CSSProperties}>
      <b data-ms-bar="" /><i />
    </span>
  );
}
