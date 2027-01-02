// "이 평균은 상위 몇 %" 한 줄(PayRankLine)에 100명의 언덕을 붙인 상자 (2026-12-27, 구역 F) — 직업·업계 쪽의 마지막 광고 아래. 서버 컴포넌트.
//   <PayRankHill manwon={job.salary.overall}><PayRankLine label={…} manwon={…} basis="salary" /></PayRankHill>
// 회사 쪽 1,600여 곳은 PayRankLine 만 쓴다 — 그림의 스타일을 받지 않게 파일을 나눴다.
// word 는 그 금액이 무엇인지 — 재직자 조사로 만든 직업 쪽의 금액은 평균이 아니라 중위라 "중위"를 넘긴다.
import type { CSSProperties, ReactNode } from "react";
import PeopleHill from "@/components/stats/PeopleHill";
import Show from "@/components/stats/Show";
import { salaryTopPercent } from "@/data/officialWageStats";
import { place } from "@/lib/crowd";
import styles from "./stats.module.css";

const TICKS: [manwon: number, text: string][] = [[3_000, "3천만"], [5_000, "5천만"], [7_000, "7천만"], [9_000, "9천만"]];

export default function PayRankHill({ manwon, word = "평균", children }: { manwon: number; word?: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 sm:flex sm:items-center sm:gap-8 sm:p-6">
      <Show className="mx-auto w-full max-w-[21rem] shrink-0 px-4 pt-10 sm:mx-0">
        <PeopleHill manwon={manwon} topPercent={salaryTopPercent(manwon)} tag={word} />
        <span aria-hidden="true" className={styles.ticks}>
          {TICKS.map(([at, text]) => <span key={text} style={{ "--at": place(at) } as CSSProperties}>{text}</span>)}
          <span>1.2억~</span>
        </span>
      </Show>
      <div className="mt-3 sm:mt-0">
        {children}
        <p className="mt-1 text-xs leading-5 text-muted-foreground">그림의 한 사람이 1%입니다. 파란 쪽은 {word === "평균" ? "이 평균" : "이 금액"}보다 적게 받는 사람입니다.</p>
      </div>
    </div>
  );
}
