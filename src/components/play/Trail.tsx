// 몇 번째 질문인지 보이는 칸들 — 답할 때마다 지금 칸이 차오른다. 읽는 글("질문 2 / 4")은 부르는 쪽이 적는다.
import styles from "./play.module.css";

export default function Trail({ step, total, className = "" }: { step: number; total: number; className?: string }) {
  return (
    <span aria-hidden="true" className={`${styles.trail} ${className}`}>
      {Array.from({ length: total }, (_, i) => <i key={i} data-on={i <= step ? "" : undefined}><i /></i>)}
    </span>
  );
}
