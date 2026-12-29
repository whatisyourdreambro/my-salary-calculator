// 밈코인 하루의 평가액 선 — 점 여섯 개짜리 그림에 recharts(약 100KB)를 받던 것을 SVG 로 바꿨다 (2026-12-27).
// 선이 아침부터 저녁까지 그어지고 마지막 점이 찍힌다. 점선은 넣은 돈. 결과 카드는 이미지로 저장되므로 색을 직접 적는다(늘 어두운 바탕).
import styles from "@/components/play/play.module.css";

const W = 320, H = 150, TOP = 14, BOTTOM = 126;
const short = (won: number) => (won >= 100_000_000 ? `${(won / 100_000_000).toFixed(1)}억` : `${Math.round(won / 10_000).toLocaleString("ko-KR")}만`);

export default function MemeCoinChart({ data, totalInvested, isProfit }: { data: { time: string; value: number }[]; totalInvested: number; isProfit: boolean }) {
  const most = Math.max(totalInvested, ...data.map((point) => point.value)) * 1.05 || 1;
  const x = (i: number) => 8 + (i / (data.length - 1)) * (W - 56);
  const y = (value: number) => BOTTOM - (value / most) * (BOTTOM - TOP);
  const line = data.map((point, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(point.value).toFixed(1)}`).join("");
  const color = isProfit ? "#22c55e" : "#f87171";
  const last = data[data.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`하루 평가액. ${data.map((point) => `${point.time} ${short(point.value)}원`).join(", ")}`} className="h-full w-full">
      <path d={`${line}L${x(data.length - 1).toFixed(1)} ${BOTTOM}L${x(0)} ${BOTTOM}Z`} fill={color} fillOpacity="0.12" className={styles.wash} />
      <path d={`M8 ${y(totalInvested).toFixed(1)}H${W - 8}`} stroke="#8b949e" strokeWidth="1" strokeDasharray="4 4" />
      <text x={W - 8} y={y(totalInvested) - 4} textAnchor="end" fontSize="10" fill="#b1bac4">넣은 돈 {short(totalInvested)}</text>
      <path d={line} pathLength="100" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={styles.day} />
      <circle cx={x(data.length - 1)} cy={y(last.value)} r="5" fill={color} stroke="#161b22" strokeWidth="2" className={styles.dot} />
      <text x={x(data.length - 1) + 8} y={y(last.value) + 4} fontSize="11" fontWeight="700" fill={color} className={styles.dot}>{short(last.value)}</text>
      {data.map((point, i) => (i % 2 === 0 || i === data.length - 1) && <text key={point.time} x={x(i)} y={H - 8} textAnchor={i === 0 ? "start" : "middle"} fontSize="10" fill="#b1bac4">{point.time}</text>)}
    </svg>
  );
}
