// 지급률마다 얼마인지 막대로 견준다 — HD현대중공업·LG에너지솔루션·포스코 성과급 계산기 (2026-12-27, 구역 D).
// 종전 세 곳에 같은 마크업이 있던 것을 모았다. 고른 지급률의 막대는 진하게, 나머지는 옅게 그리고, 가장 큰 값이 막대 전체다.
import Meter from "@/components/motion/Meter";
import { fmtManwon } from "@/lib/bonusTaxCalc";

interface ScenarioRaceProps {
  title: string;
  rows: { label: string; gross: number }[];
  /** 지금 고른 줄의 이름 */
  picked?: string;
}

export default function ScenarioRace({ title, rows, picked }: ScenarioRaceProps) {
  const top = Math.max(...rows.map((row) => row.gross));
  return (
    <div className="mt-3 rounded-xl border border-canvas-deep bg-white px-4 py-3 sm:px-6">
      <p className="text-xs font-bold leading-4 text-faint">{title}</p>
      <ul>
        {rows.map(({ label, gross }) => (
          <li key={label} className="mt-1.5">
            <span className="flex items-baseline justify-between gap-3 text-sm">
              <span className={`text-[13px] font-bold ${label === picked ? "text-primary" : ""}`}>{label}</span>
              <span className="whitespace-nowrap font-bold tabular-nums">{fmtManwon(gross)}</span>
            </span>
            <Meter value={top > 0 ? gross / top : 0} color={label === picked ? "hsl(var(--primary))" : "hsl(var(--link) / 0.4)"} className="h-1.5" />
          </li>
        ))}
      </ul>
    </div>
  );
}
