// src/app/new-employee-2026/EntryTable.tsx
//
// 초봉 쪽의 표 한 장 — 제목, 표, 아래 설명. 광고 위의 네 표와 마지막 광고 아래의 표가 같은 모양을 쓴다. 서버 컴포넌트.
// ms-tight-table 은 휴대폰에서 금액과 낱말이 갈라지지 않게 한다. 640px 부터는 break-keep 이 그 일을 하고, 두 표가 나란한 768px 에서는 칸 여백을 줄인다.
// 줄 높이는 한 줄 칸 37px, 세후가 아래에 붙는 칸 53px 이다.
import type { ReactNode } from "react";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { netMonth } from "@/lib/payStatsText";

interface EntryTableProps {
  id: string;
  title: string;
  head: readonly string[];
  /** 첫 칸은 줄 이름 */
  rows: readonly (readonly ReactNode[])[];
  /** 표 아래 설명 — 누구를, 어느 해에 셌는지 */
  note: ReactNode;
}

/** 금액과 그 세후 월급 — 휴대폰에서는 두 줄, 640px 부터 한 줄 */
export function PayWithNet({ manwon }: { manwon: number }) {
  return (
    <>
      <strong className="whitespace-nowrap font-bold text-navy">{formatManwonKorean(manwon)}</strong>{" "}
      <br className="sm:hidden" />
      <span className="whitespace-nowrap text-xs font-normal text-muted-blue">{`세후 ${netMonth(manwon).replace(/원$/, "")}`}</span>
    </>
  );
}

export default function EntryTable({ id, title, head, rows, note }: EntryTableProps) {
  const pad = head.length > 3 ? "px-3 py-2 md:px-2 lg:px-3" : "px-3 py-2";
  return (
    <section aria-labelledby={id} className="min-w-0">
      <h2 id={id} className="mb-3 text-lg font-black text-navy">{title}</h2>
      <div className="overflow-hidden rounded-2xl border border-canvas-200 bg-white">
        <table className="ms-tight-table w-full break-keep text-sm">
          <thead>
            <tr>
              {head.map((cell, i) => (
                <th key={cell} scope="col" className={`md:whitespace-nowrap ${pad} ${i > 0 ? "text-right" : ""}`}>{cell}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([name, ...cells], r) => (
              <tr key={r} className="border-t border-canvas-200">
                <th scope="row" className={`bg-transparent text-left font-medium text-navy md:whitespace-nowrap ${pad}`}>{name}</th>
                {cells.map((cell, c) => (
                  <td key={c} className={`text-right tabular-nums ${pad} ${c === 0 ? "font-bold text-navy" : "text-muted-blue"}`}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs leading-5 text-muted-blue">{note}</p>
    </section>
  );
}
