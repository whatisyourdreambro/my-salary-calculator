// 연봉 배틀의 방사 그래프 — 두 회사를 연봉·워라밸·문화·복지 네 갈래로 겹쳐 본다.
// 2026-12-27: 네 점짜리 그림 하나에 recharts(약 100KB)를 받던 것을 SVG 로 바꿨다. 색은 줄다리기 막대와 같다(왼쪽 파랑, 오른쪽 주황).
import type { CSSProperties } from "react";
import styles from "@/components/play/play.module.css";

interface RadarDatum { subject: string; A: number; B: number }

const CX = 100, CY = 66, R = 50;

export default function SalaryBattleRadar({ data, nameA, nameB }: { data: RadarDatum[]; nameA: string; nameB: string }) {
  const at = (i: number, share: number) => {
    const angle = (i / data.length) * Math.PI * 2 - Math.PI / 2;
    return [CX + Math.cos(angle) * R * share, CY + Math.sin(angle) * R * share];
  };
  const shape = (share: (datum: RadarDatum) => number) => data.map((datum, i) => at(i, share(datum)).map((n) => n.toFixed(1)).join(",")).join(" ");
  // "문화 (Culture)" 에서 우리말만 적는다
  const label = (subject: string) => subject.replace(/\s*\(.*\)$/, "");
  const words = (key: "A" | "B") => data.map((datum) => `${label(datum.subject)} ${Math.round(datum[key])}`).join(", ");
  return (
    <svg viewBox="0 0 200 134" role="img" aria-label={`100점 만점. ${nameA} ${words("A")}. ${nameB} ${words("B")}`} className="h-full w-full">
      {[0.25, 0.5, 0.75, 1].map((ring) => <polygon key={ring} points={shape(() => ring)} fill="none" stroke="hsl(var(--border))" strokeWidth="0.75" />)}
      {data.map((datum, i) => {
        const [x, y] = at(i, 1);
        const [tx, ty] = at(i, 1.12);
        return (
          <g key={datum.subject}>
            <path d={`M${CX} ${CY}L${x.toFixed(1)} ${y.toFixed(1)}`} stroke="hsl(var(--border))" strokeWidth="0.75" />
            <text x={tx} y={ty + 3} textAnchor={Math.abs(tx - CX) < 5 ? "middle" : tx < CX ? "end" : "start"} fontSize="8.5" fontWeight="700" fill="hsl(var(--foreground))">{label(datum.subject)}</text>
          </g>
        );
      })}
      {([["A", "#1a66d6"], ["B", "#e8590c"]] as const).map(([key, color], i) => (
        <polygon key={key} points={shape((datum) => datum[key] / 100)} fill={color} fillOpacity="0.24" stroke={color} strokeWidth="2" strokeLinejoin="round" className={styles.bloom} style={{ "--i": i } as CSSProperties} />
      ))}
    </svg>
  );
}
