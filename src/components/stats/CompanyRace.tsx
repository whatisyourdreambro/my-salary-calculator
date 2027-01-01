"use client";

// 업계 회사 순위 — 신입 순과 시니어 순을 오가면 줄이 제자리로 미끄러진다 (2026-12-27, 구역 F). /industry/[slug].
//
//  - 처음 모습은 서버가 그린 신입 순이다. 줄 수와 줄 높이가 같아 무엇을 골라도 아래 광고가 움직이지 않는다.
//  - 줄 뒤의 막대는 고른 금액의 크기(그 업계 1위가 끝까지).
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import Link from "@/components/AppLink";
import ArtPicture from "@/components/art/ArtPicture";
import type { ArtName } from "@/lib/art/names";
import type { ArtUrls } from "@/lib/art/urls";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { glide, warmGlide } from "@/lib/motion/glide";
import styles from "./stats.module.css";
import "@/components/motion/rows.css";
import "./looks.css";

/** 금액은 만원 */
export interface RaceRow { id: string; name: string; art: ArtName; entry: number; senior: number }

const KINDS = [["entry", "신입 순"], ["senior", "시니어 순"]] as const;

export default function CompanyRace({ rows, pictures, className = "" }: { rows: RaceRow[]; /** 줄에 나오는 그림의 주소 — 서버가 넘긴다(artUrls) */ pictures: ArtUrls; className?: string }) {
  const [by, setBy] = useState<"entry" | "senior">("entry");
  const list = useRef<HTMLOListElement>(null);
  useEffect(warmGlide, []);
  const most = Math.max(...rows.map((row) => row[by]));
  // 처음 순서는 받은 그대로(서버의 순위) — 금액이 같은 회사의 앞뒤가 바뀌지 않는다
  const sorted = by === "entry" ? rows : [...rows].sort((a, b) => b.senior - a.senior);
  return (
    <>
      <div role="group" aria-label="순서" className={className}>
        <div className="inline-grid grid-cols-2 gap-1 rounded-xl bg-gray-100 p-1 sm:p-0.5 dark:bg-gray-700">
          {KINDS.map(([key, name]) => (
            <button key={key} type="button" aria-pressed={by === key} onClick={() => by !== key && glide(list.current, () => flushSync(() => setBy(key)))}
              className="min-h-10 rounded-lg px-3 text-[13px] font-semibold text-gray-600 transition-colors aria-pressed:bg-white aria-pressed:text-blue-700 aria-pressed:shadow-sm sm:min-h-8 dark:text-gray-300 dark:aria-pressed:bg-gray-900 dark:aria-pressed:text-blue-300">
              {name}
            </button>
          ))}
        </div>
      </div>
      <ol ref={list} className={`${styles.race} overflow-hidden rounded-xl border border-gray-100 dark:border-gray-700`}>
        {sorted.map((row, i) => (
          <li key={row.id} data-ms-quiet="" className={`ms-behind border-b border-gray-100 bg-white last:border-0 dark:border-gray-700 dark:bg-gray-800`}>
            <span className="ms-fill-bar" style={{ "--v": +(row[by] / most).toFixed(3) } as CSSProperties}><i data-ms-bar="" /></span>
            <Link href={`/salary-db/${row.id}`} className="flex items-center gap-2 px-3 py-3 transition-colors min-[360px]:gap-3 wage-blue-50-60 sm:px-4 dark:hover:bg-blue-900/20">
              {/* min-w: 세 자리 순위(대기업 265곳)가 24px 칸에서 두 줄로 꺾여 줄이 높아졌다 */}
              <span className="min-w-6 flex-shrink-0 whitespace-nowrap text-center text-sm font-bold tabular-nums text-gray-500 dark:text-gray-400">{i + 1}</span>
              <ArtPicture name={row.art} {...pictures[row.art]!} lazy className="-my-1 -ml-1.5 -mr-[3px] h-8 w-8 max-[359px]:!hidden" />
              <span className="flex-1 truncate text-sm font-medium text-gray-800 dark:text-gray-200">{row.name}</span>
              <span className="flex-shrink-0 text-right">
                <span className="block text-sm font-bold text-blue-600 dark:text-blue-400">{by === "entry" ? `신입 ${formatManwonKorean(row.entry)}` : `시니어 ${formatManwonKorean(row.senior)}`}</span>
                <span className="block text-xs leading-4 text-gray-500 dark:text-gray-400">{by === "entry" ? `시니어 ${formatManwonKorean(row.senior)}` : `신입 ${formatManwonKorean(row.entry)}`}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </>
  );
}
