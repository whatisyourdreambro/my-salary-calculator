// 줄 뒤에 깔리는 막대와 1~3위 메달 (2026-12-27). 자리를 차지하지 않는다 — 줄 높이도, 아래 광고도 그대로다. 서버·클라이언트 공용.
//
//   <div className="ms-bars …">                                  막대 길이의 기준이 되는 상자(옆으로 미는 표면 보이는 너비가 기준)
//     <table data-ms-still="">                                   줄은 가만히 있고 막대만 움직인다
//       <tr data-ms-scene=""><td className="relative …"><RowBar value={pay / top} /><Medal rank={1} /></td> …
//
// 색과 움직임은 rows.css, 언제 움직일지는 src/lib/motion/scene.ts 가 정한다. 막대는 글이 없는 그림이라 화면 읽기 도구에 잡히지 않는다.
import type { CSSProperties } from "react";
import "@/components/motion/rows.css";
import "@/components/motion/scene.css";

/** 0~1 로 자른 몫 — 셀 수 없는 값은 빈 막대 */
export const share = (value: number) => (Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0);

/** CSS 변수 --v(몫)와 --ms-i(차례) */
export const vars = (value: number, turn?: number) =>
  ({ "--v": +share(value).toFixed(3), ...(turn === undefined ? {} : { "--ms-i": turn }) }) as CSSProperties;

/** 줄 전체에 옅게 깔리는 막대. 줄의 첫 칸(position: relative) 안에 둔다. quiet 는 회색 */
export function RowBar({ value, quiet }: { value: number; quiet?: boolean }) {
  return (
    <span className={quiet ? "ms-row-bar ms-quiet" : "ms-row-bar"} style={vars(value)}>
      <i data-ms-run="" />
    </span>
  );
}

/** 1~3위는 메달, 4위부터는 숫자 그대로. 원은 숫자 한 글자의 자리만 차지한다(넓어지면 이름이 일찍 꺾여 아래 광고가 내려간다) */
export function Medal({ rank }: { rank: number }) {
  return rank > 3 ? <>{rank}</> : <span className={`ms-medal ms-medal-${rank}`} data-ms-late="">{rank}</span>;
}

/** 두 값이 가운데에서 바깥으로 달리는 가는 막대. 큰 쪽이 파랗다. 카드의 아래 여백(16px)에 놓여 높이가 늘지 않는다 — 카드는 relative */
export function Duel({ left, right }: { left: number; right: number }) {
  const top = Math.max(left, right);
  return (
    <span className="ms-duel">
      <span className={left < right ? "ms-quiet" : undefined} style={vars(left / top)}><i data-ms-run="left" /></span>
      <span className={right < left ? "ms-quiet" : undefined} style={vars(right / top)}><i data-ms-run="" /></span>
    </span>
  );
}

/** 전체 가운데 어디쯤인지 — 오른쪽 끝이 1위. 점이 왼쪽 끝에서 제자리까지 달려간다 */
export function RankTrack({ rank, total }: { rank: number; total: number }) {
  return (
    <span className="ms-track" style={vars(total > 1 ? 1 - (rank - 1) / (total - 1) : 1)}>
      <span><i data-ms-run="" /></span>
      <b data-ms-run="" />
    </span>
  );
}

/** 이 회사(파란 줄)와 평균(회색 줄)을 나란히 — 카드의 아래 여백(20px)에 놓는다 */
export function PairLines({ own, average, className = "" }: { own: number; average: number; className?: string }) {
  const top = Math.max(own, average);
  return (
    <span className={`ms-pair ${className}`}>
      <span style={vars(own / top)}><i data-ms-run="" /></span>
      <span className="ms-quiet" style={vars(average / top, 1)}><i data-ms-run="" /></span>
    </span>
  );
}
