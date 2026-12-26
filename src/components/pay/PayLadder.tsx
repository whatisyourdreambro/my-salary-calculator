// "다른 연봉이면 한 달에 얼마?" — 둘레 연봉의 월 실수령을 막대로 견준다 (/salary/N, 마지막 본문 광고 아래. 2026-12-27).
// 서버에서만 그린다. 막대는 이 묶음에서 가장 큰 금액이 끝까지 찬 것이고, 처음 보일 때 차례로 자란다(data-ms-bar).
import Link from "@/components/AppLink";
import Meter from "@/components/motion/Meter";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { payColor } from "@/lib/payParts";

export interface PayStep {
  href: string;
  label: string;
  /** 월 실수령(원) */
  net: number;
}

const manwon = (won: number) => Math.round(won / 10_000);

export default function PayLadder({ steps, here }: { steps: PayStep[]; here: PayStep }) {
  const rows = [...steps, here].sort((a, b) => a.net - b.net);
  const most = rows[rows.length - 1].net;
  return (
    <ol className="space-y-1.5">
      {rows.map((row) => {
        const gap = manwon(row.net) - manwon(here.net);
        const body = <>
          <span className="whitespace-nowrap text-sm font-bold text-navy">{row.label}</span>
          <span className="flex items-baseline gap-2 whitespace-nowrap tabular-nums">
            <span className={`text-xs font-semibold ${gap > 0 ? "text-link" : "text-muted-foreground"}`}>{row === here ? "지금 보는 연봉" : `${gap > 0 ? "+" : "−"}${formatManwonKorean(Math.abs(gap))}`}</span>
            <span className="text-[15px] font-bold text-navy">{`월 ${formatManwonKorean(manwon(row.net))}`}</span>
          </span>
          <span className="absolute inset-x-3 bottom-1.5"><Meter value={row.net / most} color={row === here ? payColor("net") : "hsl(var(--link) / 0.4)"} className="h-1" /></span>
        </>;
        const shape = "relative flex min-h-[3.25rem] items-center justify-between gap-3 rounded-xl border px-3 pb-2";
        return (
          <li key={row.href}>
            {row === here
              ? <div aria-current="page" className={`${shape} border-primary/30 bg-accent`}>{body}</div>
              : <Link href={row.href} className={`${shape} border-canvas bg-white no-underline transition-colors hover:border-primary`}>{body}</Link>}
          </li>
        );
      })}
    </ol>
  );
}
