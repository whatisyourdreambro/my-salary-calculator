// 신입 → 주니어 → 시니어 평균 연봉을 계단으로 (2026-12-27, 구역 F) — 직업·업계·지역 쪽이 함께 쓴다. 서버 컴포넌트.
//
//   <CareerSteps levels={careerLevels(job.salary)} money={formatManwonShort} range={formatManwonShortRange} href={jobSalaryHref} />
//
//  - 기둥의 높이는 평균 연봉 그대로다(0원부터). 하나씩 땅에서 올라오고, 사람이 그 위를 딛고 오른다.
//  - 기둥마다 그 연봉의 세후 월급을 함께 적는다(본인 1명, 비과세 월 20만원) — 종전에는 눌러서 다른 쪽으로 가야 보였다.
//  - 높이: 그림 112px + 글 네 줄 70px. 바로 아래가 광고인 쪽이 많다 → 줄을 더할 때는 광고 자리를 다시 잴 것.
import type { CSSProperties } from "react";
import Link from "@/components/AppLink";
import Figure from "@/components/stats/Figure";
import Show from "@/components/stats/Show";
import { getMonthlyNetEstimateManwon } from "@/lib/salaryMetadataEstimate";
import styles from "./stats.module.css";
import "./looks.css";

export interface CareerPay { min: number; max: number; avg: number }

const LEVELS = [["신입", "0~2년", "entry"], ["주니어", "3~5년", "junior"], ["시니어", "10년+", "senior"]] as const;
/** 옅은 색에서 진한 색으로 — 순서가 있는 셋 */
const DEEP = [0.38, 0.66, 1];

interface CareerStepsProps {
  salary: { entry: CareerPay; junior: CareerPay; senior: CareerPay };
  /** 평균을 적는 법 — "4,200만원" */
  money: (manwon: number) => string;
  /** 범위를 적는 법 — "3,200~4,200만원". 화면에는 끝의 단위를 빼고 적는다 */
  range: (min: number, max: number) => string;
  /** 그 연봉의 세후 월급 쪽 */
  href: (manwon: number) => string;
  /** 가장 높은 기둥의 높이 — 안 적으면 5rem, 640px 부터 6rem */
  plot?: string;
  className?: string;
}

export default function CareerSteps({ salary, money, range, href, plot, className = "" }: CareerStepsProps) {
  const top = Math.max(...LEVELS.map(([, , key]) => salary[key].avg));
  const tall = LEVELS.map(([, , key]) => +(salary[key].avg / top).toFixed(4));
  return (
    <Show className={`ms-big-steps ${styles.steps} ${className}`} style={{ "--a": 1 / 6, "--b": 3 / 6, "--c": 5 / 6, "--h1": tall[0], "--h2": tall[1], "--h3": tall[2], ...(plot && { "--plot": plot }) } as CSSProperties}>
      {LEVELS.map(([name, years, key], i) => {
        const { min, max, avg } = salary[key];
        const [, span, unit] = /^(.*?)(만?원)$/.exec(range(min, max)) ?? ["", range(min, max), ""];
        return (
          <Link key={key} href={href(avg)} className="text-foreground" style={{ "--i": i, "--v": tall[i], "--deep": DEEP[i] } as CSSProperties}>
            <span aria-hidden="true" className={styles.block}><i /></span>
            <span className="mt-1 block whitespace-nowrap text-[15px] font-bold leading-5 text-link"><span className="sr-only">평균 </span>{money(avg)}</span>
            <span className="block whitespace-nowrap text-[13px] font-semibold leading-[1.125rem] max-[359px]:text-xs wage-max-359px-leading-1-12">{`${name} ${years}`}</span>
            <span className="block whitespace-nowrap text-xs leading-4 text-muted-foreground">{`세후 월 ${getMonthlyNetEstimateManwon(avg).toLocaleString("ko-KR")}만`}<span className="sr-only">원</span></span>
            <span className="block whitespace-nowrap text-xs leading-4 text-muted-foreground"><span className="sr-only">범위 </span>{span}<span className="sr-only">{unit}</span></span>
          </Link>
        );
      })}
      <span aria-hidden="true" className={styles.climb}><Figure /></span>
    </Show>
  );
}
