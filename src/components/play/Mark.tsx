// 답 오른쪽의 동그라미 — 고르면 표시가 그려진다. 고른 것은 단추의 aria-pressed 로도 읽힌다.
import styles from "./play.module.css";

export default function Mark() {
  return <span aria-hidden="true" className={styles.mark}><svg viewBox="0 0 24 24" width="14" height="14"><path d="M5 12.5 10 17.5 19 7.5" /></svg></span>;
}
