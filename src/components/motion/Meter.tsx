// 막대 두 가지 — 값이 바뀌면 끝이 미끄러지고, 스크롤로 처음 보일 때 한 번 자란다(data-ms-bar, src/lib/motion/reveal.ts). 2026-12-26
// 너비가 아니라 clip-path 로 자른다 → 값이 바뀌어도 자리 계산이 없고 양 끝이 늘 둥글다. 서버에서 그려도 처음부터 다 찬 모습이다.
//
//   <Meter value={0.42} />                                          한 줄 막대(0~1)
//   <div className="h-full ms-fill bg-primary" data-ms-bar="" style={fill(0.42)} />     이미 있는 막대의 찬 부분에 그대로 붙일 때
//   <SplitBar parts={[{ label: "실수령", value: 3571546, color: "hsl(var(--chart-1))" }, …]} />   한 금액이 어디로 가는지 나눈 막대
//
// 이미지로 저장하는 카드(html2canvas) 안에서는 쓰지 않는다 — clip-path 를 그리지 못해 막대가 다 찬 것으로 나온다. 거기서는 width 를 쓴다.
import type { CSSProperties } from "react";
import "@/components/motion/figures.css";

const unit = (value: number) => (Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0);

/** 찬 만큼(0~1)을 CSS 변수로 — className="ms-fill" 과 함께 쓴다 */
export const fill = (value: number, style?: CSSProperties) => ({ ...style, "--v": unit(value).toFixed(4) }) as CSSProperties;

export default function Meter({ value, color, className = "" }: { value: number; color?: string; className?: string }) {
  return (
    <span aria-hidden="true" className={`ms-meter ${className}`}>
      <span className="ms-fill" data-ms-bar="" style={fill(value, color ? { background: color } : undefined)} />
    </span>
  );
}

export interface SplitPart {
  label: string;
  value: number;
  color: string;
}

/**
 * 몫의 합이 1 이 되게 나눈 막대. 화면 읽기 도구에는 "실수령 86%, 세금 6%" 처럼 한 번에 읽어 준다.
 * pour: 처음 그려질 때 첫 몫이 흘러 들어오고 나머지가 하나씩 따라온다(몫 사이는 2px 띄운다). 값이 바뀌면 똑같이 미끄러진다.
 */
export function SplitBar({ parts, className = "", pour }: { parts: SplitPart[]; className?: string; pour?: boolean }) {
  const total = parts.reduce((sum, part) => sum + Math.max(0, part.value), 0) || 1;
  let at = 0;
  // 읽어 줄 글과 막대를 한 번에 만든다 — [["실수령 86%", <span/>], …]
  const cuts = parts.map(({ label, value, color }, i) => {
    const from = at, share = Math.max(0, value) / total;
    at += share;
    return [`${label} ${Math.round(share * 100)}%`,
      <span key={label} style={{ background: color, "--from": from.toFixed(4), "--v": at.toFixed(4), "--ms-i": pour && i } as CSSProperties} />] as const;
  });
  return (
    <span role="img" aria-label={cuts.map((cut) => cut[0]).join(", ")} className={`ms-meter ms-split ${className}`} data-ms-bar="" data-ms-pour={pour ? "" : undefined}>
      {cuts.map((cut) => cut[1])}
    </span>
  );
}
