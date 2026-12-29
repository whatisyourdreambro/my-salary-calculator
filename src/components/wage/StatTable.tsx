// 통계 표 한 벌 — 연봉 순위·백분위·연령별·지역·업계 쪽이 같은 모양을 쓴다. 서버·브라우저 어디서나 그린다.
import type { ReactNode } from "react";
import RowBar, { BARS } from "@/components/stats/RowBar";

interface StatTableProps {
  /** 화면에는 보이지 않는 표 이름(낭독기용) */
  caption: string;
  head: readonly string[];
  /** 첫 칸은 줄 이름 */
  rows: readonly (readonly ReactNode[])[];
  /** 아래에서 몇째 줄이 강조되는지 */
  strongRow?: number;
  /** 줄마다 뒤에 옅게 깔리는 막대의 길이(0~1) — 보통 가장 큰 줄이 1. 자리를 차지하지 않는다 */
  bars?: readonly number[];
  /** 줄마다 나이대 열쇠("30", "20 30") — 나이를 고르는 그림(AgeBoard)이 그 줄을 밝힌다. bars 와 함께 쓴다 */
  ages?: readonly (string | undefined)[];
  className?: string;
}

export default function StatTable({ caption, head, rows, strongRow, bars, ages, className = "" }: StatTableProps) {
  return (
    <div className={`overflow-hidden rounded-2xl border border-canvas-200 bg-white ${bars ? BARS : ""} ${className}`}>
      <table className="ms-tight-table w-full text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {head.map((name, i) => <th key={name} scope="col" className={`px-3 py-2 ${i > 0 ? "text-right" : ""}`}>{name}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, ...cells], r) => (
            <tr key={r} data-age={ages?.[r]} data-ms-quiet={bars ? "" : undefined} className={r === strongRow ? "bg-electric-5" : undefined}>
              <th scope="row" className={`bg-transparent px-3 py-2 text-navy ${r === strongRow ? "font-black" : "font-medium"}`}>{bars && <RowBar value={bars[r]} />}{name}</th>
              {cells.map((cell, c) => (
                <td key={c} className={`px-3 py-2 text-right tabular-nums ${c === 0 || r === strongRow ? "font-bold text-navy" : "text-muted-blue"}`}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
