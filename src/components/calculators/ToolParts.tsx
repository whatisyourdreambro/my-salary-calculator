// 작은 도구(만 나이·N빵·유류비·단위·퍼센트·LTV·DSR)가 함께 쓰는 카드와 답 판 (2026-12-27, 구역 D).
//  - "계산하기"를 누르던 것을 없앴다: 칸을 채우는 대로 답이 나온다.
//  - 답 판은 처음부터 같은 높이(104px)로 있다 → 답이 나와도 아래 광고가 움직이지 않는다. 종전 단추(58px)와 빈 자리를 합한 것보다 크지 않다.
import { useRef, type ReactNode } from "react";
import Meter from "@/components/motion/Meter";
import Reels from "@/components/motion/Reels";
import { fitFigure } from "@/lib/fitFigure";
import "@/components/calc/answer.css";
import "../pay/looks.css";

export const TOOL_LABEL = "mb-1.5 block text-[13px] font-bold leading-5 text-muted-blue";
export const TOOL_INPUT = "w-full min-w-0 rounded-xl border border-canvas bg-canvas px-4 py-3 text-base leading-7 text-navy tabular-nums outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

export function ToolCard({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="rounded-3xl border border-canvas bg-white p-6 shadow-xl sm:p-8">
      <h2 className="mb-5 flex items-center gap-2 text-2xl font-bold text-navy">{icon} {title}</h2>
      <div className="space-y-5">{children}</div>
    </div>
  );
}

export interface ToolAnswerProps {
  label: string;
  /** 답. null 이면 hint 를 보인다 */
  text: string | null;
  sub?: string;
  /** 화면 읽기 도구가 읽는 문장 — 없으면 "이름 답" */
  say?: string;
  /** 아직 답이 없을 때: 무엇을 넣으면 무엇이 나오는지 */
  hint: string;
  /** 잘못 넣어 답이 없을 때 — hint 를 읽어 준다 */
  wrong?: boolean;
  /** 0~1: 답을 막대로도 */
  share?: number;
}

export default function ToolAnswer({ label, text, sub, say, hint, wrong, share }: ToolAnswerProps) {
  // 처음부터 답이 있던 판은 돌리지 않는다(첫 화면의 글은 언제나 보인다) — 칸을 채워 답이 생길 때만 판이 넘어간다
  const given = useRef(text !== null);
  return (
    <div className="flex h-[6.5rem] flex-col items-center justify-center overflow-hidden rounded-xl bg-electric px-4 text-center text-white">
      {text === null ? (
        <p className="max-w-[18rem] break-keep text-[15px] font-bold leading-6 text-white/90">{hint}</p>
      ) : (
        <div className={given.current ? "w-full" : "ms-turn-in w-full"}>
          <p className="truncate text-[13px] font-bold leading-5 text-white/90">{label}</p>
          <p className={`whitespace-nowrap text-[length:var(--fit)] font-black tracking-tight ${share === undefined ? "leading-[2.75rem]" : "leading-9"}`} style={fitFigure(text, 9, share === undefined ? "2.25rem" : "2rem")}><Reels text={text} /></p>
          {share !== undefined && <Meter value={share} color="#fff" className="pay-my-1 !h-1.5 !bg-white/25" />}
          {sub && <p className="truncate text-[13px] leading-5 text-white/90">{sub}</p>}
        </div>
      )}
      <p role="status" className="sr-only">{text === null ? (wrong ? hint : "") : say ?? `${label} ${text}`}</p>
    </div>
  );
}
