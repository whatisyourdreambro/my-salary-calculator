// 하위 25%·중위·상위 25% 를 "연봉 순서로 선 스무 사람"으로 (2026-12-27, 구역 F). 서버 컴포넌트.
//
//   <Quartiles marks={[["하위 25%", "4,000만원"], ["중위 연봉 (상위 50%)", "4,550만원"], ["상위 25%", "5,500만원"]]} />
//
//  - 다섯째·열째·열다섯째 사람 뒤에 깃발이 선다 — 상자 세 개보다 "가운데 사람이 얼마"가 바로 보인다.
//  - 처음 보일 때 왼쪽부터 한 사람씩 색이 차고, 깃발은 그 자리에 닿을 때 솟는다. 줄은 사람 무늬 하나라 가볍다.
import { useId, type CSSProperties } from "react";
import Show from "@/components/stats/Show";
import { CELL, PERSON } from "@/lib/crowd";
import styles from "./stats.module.css";

const COUNT = 20;

function People({ id, className }: { id: string; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${COUNT * CELL.w} ${CELL.h}`} className={className}>
      <pattern id={id} width={CELL.w} height={CELL.h} patternUnits="userSpaceOnUse"><path d={PERSON} fill="currentColor" /></pattern>
      <path d={`M0 0h${COUNT * CELL.w}v${CELL.h}H0z`} fill={`url(#${id})`} />
    </svg>
  );
}

export default function Quartiles({ marks }: { marks: readonly (readonly [label: string, amount: string])[] }) {
  const id = useId();
  return (
    <Show className={`${styles.quart} mx-auto mb-5 max-w-md`}>
      <dl className="ms-big-three grid grid-cols-3">
        {marks.map(([label, amount], i) => (
          <div key={label} className="flex flex-col items-center justify-end text-center" style={{ "--i": i } as CSSProperties}>
            <dt className="max-w-[5rem] break-keep text-balance text-xs leading-4 text-gray-500 dark:text-gray-400">{label}</dt>
            <dd className={i === 1 ? "whitespace-nowrap text-lg font-bold leading-6 text-emerald-700 min-[360px]:text-xl dark:text-emerald-300" : "whitespace-nowrap text-[15px] font-bold leading-6 text-gray-700 min-[360px]:text-base dark:text-gray-200"}>{amount}</dd>
            <span aria-hidden="true" className={styles.pole} />
          </div>
        ))}
      </dl>
      <div className={styles.queue}><People id={`${id}a`} /><span><People id={`${id}b`} /></span></div>
      <p aria-hidden="true" className="mt-1 flex justify-between px-1 text-[11px] leading-4 text-muted-foreground"><span>적게 받는 사람</span><span>많이 받는 사람</span></p>
    </Show>
  );
}
