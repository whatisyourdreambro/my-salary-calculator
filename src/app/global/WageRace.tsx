"use client";

// 나라별 평균 연봉 33줄 — 원화 순과 물가 반영 순을 오가면 나라들이 새 자리로 미끄러진다 (2026-12-27, 구역 F).
//
//  - 처음 모습은 서버가 그린 원화 순이고, 줄 수와 줄 높이가 늘 같아 무엇을 골라도 바로 아래 광고가 움직이지 않는다.
//  - 줄 뒤의 막대는 고른 순서의 크기다: 원화는 원화 금액, 물가 반영은 물가를 맞춘 달러. 1위가 끝까지.
//  - ★ 첫 광고 위다. 단추 줄(50px)의 자리는 표의 줄을 1px 씩 좁혀 마련했다 — 고칠 때는 320~1442px 를 모두 잴 것.
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import RowBar, { BARS } from "@/components/stats/RowBar";
import { flip } from "@/lib/motion/flip";

export interface WageRow {
  code: string;
  name: string;
  /** 자세한 설명이 아래에 있으면 그 자리 */
  href?: string;
  year: string;
  month: string;
  rankWon: number;
  rankPpp: number;
  won: number;
  ppp: number;
}

const KINDS = [["won", "원화 금액 순"], ["ppp", "물가 반영 순"]] as const;
type Kind = (typeof KINDS)[number][0];

const TABLE =
  "[&_a]:text-inherit [&_a]:underline [&_a]:decoration-muted-foreground/40 [&_a]:underline-offset-2 [&_a:hover]:text-electric " +
  "w-full table-fixed text-left [&_td]:p-0 [&_td]:py-[2px] [&_td]:text-[13px] [&_td]:leading-5 [&_td]:text-right [&_td:first-child]:text-left " +
  "[&_thead_th]:border-0 [&_thead_th]:bg-transparent [&_thead_th]:p-0 [&_thead_th]:pb-0.5 [&_thead_th]:align-bottom [&_thead_th]:text-[11px] [&_thead_th]:leading-[14px] [&_thead_th]:text-muted-foreground " +
  "[&_tbody_th]:truncate [&_tbody_th]:bg-transparent [&_tbody_th]:p-0 [&_tbody_th]:py-[2px] [&_tbody_th]:text-[13px] [&_tbody_th]:font-bold [&_tbody_th]:leading-5 [&_tbody_th]:text-foreground " +
  "[&_tbody_tr:last-child>*]:border-b-0 min-[600px]:[&_td]:py-[3px] min-[600px]:[&_tbody_th]:py-[3px] lg:[&_td]:py-[5px] lg:[&_td]:text-sm lg:[&_tbody_th]:py-[5px] lg:[&_tbody_th]:text-sm";

export default function WageRace({ rows }: { rows: WageRow[] }) {
  const [by, setBy] = useState<Kind>("won");
  const box = useRef<HTMLDivElement>(null);
  const rank = (row: WageRow) => (by === "won" ? row.rankWon : row.rankPpp);
  const sorted = [...rows].sort((a, b) => rank(a) - rank(b));
  const half = Math.ceil(rows.length / 2);
  const most = Math.max(...rows.map((row) => row[by]));
  const part = (list: WageRow[], second: boolean) => (
    <table className={TABLE + (second ? " border-t border-border min-[600px]:border-t-0" : "")}>
      <caption className="sr-only">{`나라별 평균 연봉 ${by === "won" ? "" : "물가 반영 순 "}${rank(list[0])}위부터 ${rank(list[list.length - 1])}위까지`}</caption>
      <colgroup>
        <col className="w-6 lg:w-7" />
        <col />
        <col className="w-[4.75rem] lg:w-[5.75rem]" />
        <col className="w-[3.5rem] lg:w-[4.25rem]" />
        <col className="w-12 lg:w-[3.25rem]" />
      </colgroup>
      {/* 좁은 화면에서는 두 표가 한 줄로 이어져, 둘째 표의 머리글은 읽어 주는 프로그램에만 남긴다 */}
      <thead className={second ? "max-[599px]:sr-only" : undefined}>
        <tr>
          <th scope="col">순위</th>
          <th scope="col">나라</th>
          <th scope="col" className="text-right">1년</th>
          <th scope="col" className="text-right">한 달</th>
          <th scope="col" className="text-right">{by === "won" ? "물가 반영" : "원화"}</th>
        </tr>
      </thead>
      <tbody>
        {list.map((row) => (
          <tr key={row.code} data-ms-quiet="" className={row.code === "KOR" ? "bg-[#e8590c]/15 dark:bg-[#ff8a3d]/20" : undefined}>
            <td className="font-black text-electric"><RowBar value={row[by] / most} />{rank(row)}</td>
            <th scope="row">{row.href ? <a href={row.href}>{row.name}</a> : row.name}</th>
            <td className="font-bold">{row.year}</td>
            <td>{row.month}</td>
            <td className="text-muted-foreground">{by === "won" ? row.rankPpp : row.rankWon}위</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
  return (
    <>
      <div role="group" aria-label="순서" className="mb-1 mt-0.5 grid grid-cols-2 gap-0.5 rounded-xl bg-secondary p-0.5 min-[600px]:mt-0 min-[600px]:max-w-xs">
        {KINDS.map(([key, name]) => (
          <button key={key} type="button" aria-pressed={by === key} onClick={() => by !== key && flip(box.current, () => flushSync(() => setBy(key)), "tbody > tr")}
            className="min-h-10 rounded-[0.625rem] text-sm font-bold text-muted-foreground transition-colors aria-pressed:bg-card aria-pressed:text-electric aria-pressed:shadow-sm">
            {name}
          </button>
        ))}
      </div>
      <div ref={box} className="grid items-start min-[600px]:grid-cols-2 min-[600px]:gap-x-6">
        <div className={BARS}>{part(sorted.slice(0, half), false)}</div>
        <div className={BARS}>{part(sorted.slice(half), true)}</div>
      </div>
    </>
  );
}
