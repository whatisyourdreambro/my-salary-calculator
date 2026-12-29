// 한 달 급여가 어디로 가는지 보여 주는 고리 (2026-12-27, 구역 A). 값이 바뀌면 각 몫의 끝이 미끄러진다.
//
// 몫마다 12시에서 제 끝까지 호를 그리고, 긴 호를 먼저(아래에) 그린다 → 움직이는 것은 선의 끝(stroke-dashoffset)뿐이고 이웃한 몫이 늘 맞닿는다.
// 몫 사이의 틈은 바탕색 호를 조금 더 길게 깔아 만든다. 감싼 요소에 data-wait 를 달면 비어 있다가, 떼는 순간 처음부터 돌아 채워진다.
import { Fragment, type CSSProperties, type ReactNode } from "react";
import type { PayPart } from "@/lib/payParts";
import "@/components/pay/pay.css";

const GAP = 0.009;

/** 화면 읽기 도구에 읽어 줄 글 — "실수령 86%, 4대보험 9%, 세금 5%" */
export const shareText = (parts: PayPart[]) => {
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  return parts.map((part) => `${part.label} ${total > 0 ? Math.round((part.value / total) * 100) : 0}%`).join(", ");
};

const arc = (to: number, stroke: string) => ({ stroke, "--to": Math.min(1, to).toFixed(4) }) as CSSProperties;

export default function PayRing({ parts, className = "", children }: { parts: PayPart[]; className?: string; children?: ReactNode }) {
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  let at = 0;
  const cuts = parts.map((part) => ({ ...part, to: (at += total > 0 ? part.value / total : 0) }));
  return (
    <div className={`relative shrink-0 ${className}`}>
      <svg viewBox="0 0 120 120" className="ms-ring" role="img" aria-label={shareText(parts)}>
        {[...cuts].reverse().map((cut, i) => (
          <Fragment key={cut.key}>
            {i > 0 && <circle cx="60" cy="60" r="52" strokeWidth="14" pathLength="100" style={arc(cut.to > 0 ? cut.to + GAP : 0, "hsl(var(--card))")} />}
            <circle cx="60" cy="60" r="52" strokeWidth="13" pathLength="100" style={arc(cut.to, cut.color)} />
          </Fragment>
        ))}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  );
}
