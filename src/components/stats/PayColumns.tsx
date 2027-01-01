// 순서가 있는 금액 몇 개를 기둥으로 — 호봉마다의 세후 월급, 병 네 계급 (2027-01-01). 서버 컴포넌트.
//
//   <PayColumns rows={[{ label: "1호봉", value: 226.3 }, …]} at={0} />        at: 사람이 서 있는 기둥
//
//  - 기둥의 높이는 금액 그대로다(0원부터) → 조금 오르는 계급은 조금 오른 모습으로 보인다. 모습과 움직임은 경력 계단(CareerSteps)과 같다.
//  - 금액과 이름은 기둥 아래에 글로 있고, 기둥과 사람은 읽어 주지 않는다. 일곱 개까지(360px 에서 한 칸 38px).
//  - 그보다 좁은 휴대폰에서는 사람이 선 기둥만 "20호봉"으로 적고 나머지는 "25"처럼 숫자만 보인다(읽어 주는 이름은 그대로).
import type { CSSProperties } from "react";
import Figure from "@/components/stats/Figure";
import Show from "@/components/stats/Show";
import styles from "./stats.module.css";

export interface PayColumn {
  label: string;
  /** 만원 */
  value: number;
}

export default function PayColumns({ rows, at, unit = "만원", className = "" }: { rows: readonly PayColumn[]; at: number; unit?: string; className?: string }) {
  const top = Math.max(...rows.map((row) => row.value));
  const tall = (row: PayColumn) => +(row.value / top).toFixed(4);
  return (
    <Show className={`ms-big-steps ${styles.steps} ${styles.columns} ${className}`} style={{ "--n": rows.length, "--at": at, "--up": tall(rows[at]) } as CSSProperties}>
      {rows.map((row, i) => (
        <div key={row.label} className="min-w-0 text-center" style={{ "--i": i * 0.6, "--v": tall(row), "--deep": +(0.38 + (0.62 * i) / Math.max(1, rows.length - 1)).toFixed(2) } as CSSProperties}>
          <span aria-hidden="true" className={styles.block}><i /></span>
          <span className="mt-1 block whitespace-nowrap text-[15px] font-bold leading-5 tabular-nums text-link">{Math.round(row.value).toLocaleString("ko-KR")}<span className="sr-only">{unit}</span></span>
          <span className={`block whitespace-nowrap text-xs leading-4 ${i === at ? "font-bold text-foreground" : "text-muted-foreground"}`}>{i !== at && rows.length > 5 && /^\d+호봉$/.test(row.label) ? <>{parseInt(row.label, 10)}<span className="max-[359px]:sr-only">호봉</span></> : row.label}</span>
        </div>
      ))}
      <span aria-hidden="true" className={styles.walker}><span><Figure /></span></span>
    </Show>
  );
}
