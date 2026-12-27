// 직장인 100명이 연봉대로 서 있는 언덕 (2026-12-27, 구역 F). 왼쪽이 낮은 연봉, 한 사람이 1% 다.
//
//   <PeopleHill manwon={4_000} topPercent={45.6} />                      나보다 적게 받는 사람을 파랗게(왼쪽부터 54명)
//   <PeopleHill manwon={9_500} topPercent={10} side="right" />           상위 10명을 파랗게(오른쪽부터)
//
//  - 훅이 없어 서버에서도 그린다. 그림은 읽어 주지 않는다 — 같은 뜻의 글을 곁에 둘 것(색만으로 말하지 않는다).
//  - 언덕의 모양은 국세청 통계에서 셈한 값이다(src/lib/crowd.ts). 길이는 사람 무늬 하나로 채운 길 하나라 가볍다.
import { useId, type CSSProperties, type ReactNode } from "react";
import Figure from "@/components/stats/Figure";
import { BINS, CELL, CROWD_HEIGHT, CROWD_PATH, heightAt, litFromLeft, litFromRight, PERSON, place, rankOf100, TALLEST } from "@/lib/crowd";
import styles from "./stats.module.css";

interface PeopleHillProps {
  /** 연봉(만원, 비과세 식대 포함) */
  manwon: number;
  topPercent: number;
  /** left: 나보다 적게 받는 사람을, right: 나와 나보다 많이 받는 사람을 칠한다 */
  side?: "left" | "right";
  /** 사람 위의 글 */
  tag?: ReactNode;
  /** 바뀔 때마다 한 번 폴짝 뛴다 */
  hop?: number;
}

function Layer({ id, color }: { id: string; color: string }) {
  return (
    <svg viewBox={`0 0 ${BINS * CELL.w} ${CROWD_HEIGHT}`} aria-hidden="true">
      <pattern id={id} width={CELL.w} height={CELL.h} patternUnits="userSpaceOnUse"><path d={PERSON} fill={color} /></pattern>
      <path d={CROWD_PATH} fill={`url(#${id})`} />
    </svg>
  );
}

export default function PeopleHill({ manwon, topPercent, side = "left", tag = "나", hop = 0 }: PeopleHillProps) {
  const id = useId();
  const rank = rankOf100(topPercent);
  const lit = side === "left" ? litFromLeft(100 - rank) : litFromRight(rank);
  const vars = {
    "--x0": lit.left, "--x1": lit.right, "--y": +(1 - lit.rows / TALLEST).toFixed(4),
    "--tall": +(CROWD_HEIGHT / (BINS * CELL.w)).toFixed(4), "--at": +place(manwon).toFixed(4), "--up": +(heightAt(manwon) / TALLEST).toFixed(4),
  } as CSSProperties;
  return (
    <span aria-hidden="true" className={styles.hill} style={vars}>
      <Layer id={`${id}a`} color="hsl(var(--muted-foreground) / 0.32)" />
      <span className={`${styles.lit} ${side === "right" ? styles.right : ""}`}><Layer id={`${id}b`} color="hsl(var(--link))" /></span>
      <span className={styles.me}><span key={hop} className={hop ? styles.hop : undefined}><b>{tag}</b><Figure /></span></span>
    </span>
  );
}
