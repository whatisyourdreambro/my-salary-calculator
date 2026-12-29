// 네 줄 관람석에 앉은 100명 (2026-12-27, 구역 F) — 연봉 순위 결과 카드에 쓴다. 스무 명씩 다섯 줄이면 결과 바로 밑의 광고가 내려간다.
//
//   <Stand rank={46} />        100명 가운데 앞에서 46번째: 아래에서부터 54명이 차고, 그다음 자리가 "나"
//   <Stand rank={10} top />    앞의 10명을 금색으로
//
//  - 아래 왼쪽이 100번째, 위 오른쪽이 첫 번째다. 처음 그려질 때 아랫줄부터 한 사람씩 불이 들어오고 마지막에 내가 앉는다(onSeated).
//  - 결과 카드는 이미지로 저장한다(html2canvas) → 색은 스타일시트가 아니라 그림 속성으로 적고, 다 그려진 모습에는 자르기를 남기지 않는다.
//  - 그림은 읽어 주지 않는다. "근로자 100명 가운데 46명쯤이 더 많이 받습니다" 라는 글이 바로 밑에 있다.
import { useId, type CSSProperties } from "react";
import { CELL, PERSON } from "@/lib/crowd";
import styles from "./stats.module.css";

/** 판이 넘어가며 나타나는 글 — 결과의 큰 숫자에 쓴다 */
export const FLIP = styles.flip;

const COLUMNS = 25;
const ROWS = 4;

/** 한 줄 — 왼쪽(또는 오른쪽)부터 count 명 */
function Row({ id, count, color, opacity = 1, right }: { id: string; count: number; color: string; opacity?: number; right?: boolean }) {
  const wide = count * CELL.w;
  return (
    <svg viewBox={`0 0 ${COLUMNS * CELL.w} ${CELL.h}`}>
      <pattern id={id} width={CELL.w} height={CELL.h} patternUnits="userSpaceOnUse"><path d={PERSON} fill={color} fillOpacity={opacity} /></pattern>
      <path d={`M${right ? COLUMNS * CELL.w - wide : 0} 0h${wide}v${CELL.h}h-${wide}z`} fill={`url(#${id})`} />
    </svg>
  );
}

interface StandProps {
  /** 100명 가운데 앞에서 몇 번째 */
  rank: number;
  /** 나 하나가 아니라 앞의 rank 명을 모두 칠한다("상위 10%에 드는 사람") — 윗줄 오른쪽 끝부터 */
  top?: boolean;
  onSeated?: (me: Element) => void;
  className?: string;
}

export default function Stand({ rank, top, onSeated, className = "" }: StandProps) {
  const id = useId();
  const behind = 100 - rank;
  const row = Math.floor(behind / COLUMNS);
  return (
    <div aria-hidden="true" className={`${styles.stand} ${className}`}>
      {[3, 2, 1, 0].map((line) => {
        const filled = Math.min(COLUMNS, Math.max(0, top ? rank - (ROWS - 1 - line) * COLUMNS : behind - line * COLUMNS));
        return (
          <div key={line}>
            <Row id={`${id}${line}`} count={COLUMNS} color="#ffffff" opacity={0.26} />
            {filled > 0 && <span className={top ? styles.fromRight : undefined} style={{ "--i": top ? ROWS - 1 - line : line } as CSSProperties}><Row id={`${id}${line}f`} count={filled} color={top ? "#ffc53d" : "#ffffff"} right={top} /></span>}
          </div>
        );
      })}
      {!top && <b onAnimationEnd={(event) => onSeated?.(event.currentTarget)} style={{ "--at": (behind % COLUMNS) / COLUMNS, "--up": row / ROWS, "--i": row + 1 } as CSSProperties}>
        <svg viewBox={`0 0 ${CELL.w} ${CELL.h}`}><path d={PERSON} fill="#ffc53d" stroke="#0145f2" strokeWidth="1.1" paintOrder="stroke" /></svg>
      </b>}
    </div>
  );
}
