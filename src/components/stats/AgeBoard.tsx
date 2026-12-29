"use client";

// 나이를 누르면 답이 바뀌는 기둥 여섯 (2026-12-27, 구역 F) — /career-stages-2026 의 첫 광고 아래.
//
//  - 사람이 고른 나이의 기둥 위로 뛰어 옮기고, 평균 연봉과 세후 월급이 그 나이의 값으로 구른다. 전체·남자·여자를 바꾸면 기둥이 자란다.
//  - 한 번 고르면 이 쪽의 모든 표에서 그 나이의 줄이 밝아진다(StatTable 의 ages → tr[data-age] 에 data-mine 을 단다).
//  - 값은 첫 표와 같다. 높이는 늘 같아 무엇을 눌러도 아래 광고가 움직이지 않는다.
import { useState, type CSSProperties } from "react";
import Reels from "@/components/motion/Reels";
import Figure from "@/components/stats/Figure";
import { formatManwonKorean } from "@/lib/manwonFormat";
import styles from "./stats.module.css";

export interface AgeRow {
  /** 표의 줄과 맞추는 열쇠 — "30" */
  key: string;
  label: string;
  /** 전체·남자·여자의 평균 총급여(만원)와 세후 월급(만원) */
  pay: readonly number[];
  net: readonly number[];
}

const WHO = ["전체", "남자", "여자"];
const manwon = (n: number) => n.toLocaleString("ko-KR");

export default function AgeBoard({ rows, means }: { rows: readonly AgeRow[]; means: readonly number[] }) {
  const [at, setAt] = useState(1);
  const [who, setWho] = useState(0);
  const [hops, setHops] = useState(0);
  const most = Math.max(...rows.flatMap((row) => row.pay));
  const row = rows[at];
  const gap = row.pay[who] - means[who];
  const group = who ? `${WHO[who]} ` : "";
  const pick = (i: number) => {
    if (i !== at) { setAt(i); setHops(hops + 1); }
    for (const tr of document.querySelectorAll<HTMLElement>("tr[data-age]")) tr.toggleAttribute("data-mine", tr.dataset.age!.split(" ").includes(rows[i].key));
  };
  return (
    <div className="rounded-2xl border border-canvas-200 bg-white p-4 sm:p-6 dark:border-canvas-700 dark:bg-canvas-900">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <p role="status" className="min-w-0">
          <span className="block text-sm font-bold leading-5 text-navy dark:text-canvas-50">{`${row.label} ${group}평균 연봉`}</span>
          <Reels text={`${manwon(row.pay[who])}만원`} className="block whitespace-nowrap text-[1.75rem] font-black leading-10 text-electric min-[375px]:text-[2rem] sm:text-4xl sm:leading-[3rem]" />
          <span className="block break-keep text-[13px] leading-5 text-muted-blue dark:text-canvas-300">
            {"세후 월 약 "}<b className="text-navy dark:text-canvas-50">{manwon(row.net[who])}만원</b>{`, ${group || "전체 "}평균보다 ${formatManwonKorean(Math.abs(gap))} ${gap < 0 ? "적음" : "많음"}`}
          </span>
        </p>
        <div role="group" aria-label="누구의 평균" className="grid shrink-0 grid-cols-3 gap-0.5 rounded-xl bg-canvas-100 p-0.5 dark:bg-canvas-800">
          {WHO.map((name, i) => (
            <button key={name} type="button" aria-pressed={who === i} onClick={() => setWho(i)}
              className="min-h-11 rounded-[0.625rem] px-4 text-sm font-bold text-muted-blue transition-colors aria-pressed:bg-white aria-pressed:text-electric aria-pressed:shadow-sm dark:text-canvas-300 dark:aria-pressed:bg-canvas-950">
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className={`ms-big-ages ${styles.ages}`} style={{ "--n": rows.length, "--at": at, "--up": +(row.pay[who] / most).toFixed(4), "--m": +(means[who] / most).toFixed(4) } as CSSProperties}>
        {rows.map(({ key, label, pay }, i) => (
          <button key={key} type="button" aria-pressed={i === at} onClick={() => pick(i)} style={{ "--v": +(pay[who] / most).toFixed(4), "--i": i } as CSSProperties}>
            <span className={styles.age}><i /><b><span className="sr-only">평균 </span>{manwon(pay[who])}<span className="sr-only">만원</span></b></span>
            <span className="block whitespace-nowrap text-[11px] leading-6 min-[360px]:text-xs min-[360px]:leading-6 min-[390px]:text-[13px]">{label}</span>
          </button>
        ))}
        <span aria-hidden="true" className={styles.level}><b>{`${group || "전체 "}평균 ${manwon(means[who])}`}</b></span>
        <span aria-hidden="true" className={styles.walker}><span key={hops} className={hops ? styles.hop : undefined}><Figure /></span></span>
      </div>
      <p className="mt-2 text-xs leading-4 text-muted-blue dark:text-canvas-300">{hops ? `아래 표에서도 ${row.label} 줄을 밝혀 두었습니다.` : "기둥을 눌러 내 나이를 골라 보세요."}</p>
    </div>
  );
}
