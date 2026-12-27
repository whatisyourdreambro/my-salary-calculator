// 여럿 가운데 이곳의 자리를 한 줄로 (2026-12-27, 구역 F) — /region/[slug] 의 첫 카드. 서버 컴포넌트.
//
//   <RankStrip name="서울" value={5452} others={[["제주", 3813], …]} />
//
//  - 점 하나가 한 곳이다. 가장 낮은 곳과 가장 높은 곳 사이에 값대로 놓이고, 사람이 왼쪽 끝에서 걸어와 이곳에 선다.
//  - 읽어 주지 않는 그림이다 — 몇 위인지와 양 끝의 금액은 글로 적는다. 높이 62px(바로 아래가 광고라 늘리지 않는다).
import type { CSSProperties } from "react";
import Figure from "@/components/stats/Figure";
import styles from "./stats.module.css";

export default function RankStrip({ name, value, others }: { name: string; value: number; others: readonly (readonly [name: string, value: number])[] }) {
  const sorted = [...others].sort((a, b) => a[1] - b[1]);
  const [low, high] = [sorted[0], sorted[sorted.length - 1]];
  const at = (manwon: number) => +((manwon - low[1]) / (high[1] - low[1])).toFixed(4);
  const end = ([label, manwon]: readonly [string, number]) => `${label} ${manwon.toLocaleString("ko-KR")}`;
  return (
    <div>
      <div aria-hidden="true" className={styles.strip} style={{ "--at": at(value), "--up": 0, "--tall": 0 } as CSSProperties}>
        <span>{sorted.filter(([label]) => label !== name).map(([label, manwon]) => <i key={label} style={{ "--x": at(manwon) } as CSSProperties} />)}</span>
        <span className={styles.me}><span><b>{name}</b><Figure /></span></span>
      </div>
      <p className="flex justify-between text-xs leading-4 text-muted-blue dark:text-canvas-300"><span>{end(low)}</span><span>{end(high)}</span></p>
    </div>
  );
}
