"use client";

// 답 하나를 크게 적는 판 (2026-12-27, 구역 D) — "입력 칸 + 색 있는 결과 카드" 꼴 계산기의 머리.
//
//   <AnswerHead id="vp-net" label="연차수당 실수령" text={`${fmt(result.net)}원`} sub="세전 1,531,100원 (10일 × 153,110원/일)" />
//
//  - 처음 보일 때 "얼마일까요?" 판이 넘어가며 답이 나온다(간이 계산기와 같은 움직임, answer.css). 값이 바뀌면 숫자가 돌아간다.
//  - 결과가 화면 아래에 있으면 머리글 밑에 답이 뜬다(LiveAnswer).
//  - 금액은 길이에 맞춰 줄어 언제나 한 줄이다. 종전 판(py-8, 164px)보다 낮다.
//  - 작은 글씨까지 AA 대비가 되는 색만 쓴다(종전 초록·주황 판 위의 흰 글씨는 2.5~2.8:1 이었다).
import { useRef, type ReactNode } from "react";
import LiveAnswer from "@/components/calc/LiveAnswer";
import Reels from "@/components/motion/Reels";
import { useShow } from "@/hooks/useShow";
import { fitFigure } from "@/lib/fitFigure";
import "@/components/calc/answer.css";

const TONES = { clear: "transparent, transparent", blue: "#0145F2, #0D5BFF", green: "#047857, #036B4F", red: "#BE123C, #B23A0A", gray: "#5B6A80, #475569" };

interface AnswerHeadProps {
  id: string;
  label: string;
  /** 떠 있는 답에 적는 짧은 이름 */
  live?: string;
  text: string;
  sub: ReactNode;
  tone?: keyof typeof TONES;
  ask?: string;
  /** 자리만 차지하는 판(보이지 않게 남겨 둔 마지막 답) — 뜨는 답을 두지 않는다 */
  still?: boolean;
  /** 넓은 화면에서 두 단으로 놓인 좁은 판(안쪽 21rem 안팎) — 금액을 판 너비에 맞춘다 */
  narrow?: boolean;
  /** 위아래 여백을 줄인 판 — 아래에 막대와 한 줄이 더 붙어 종전 높이를 넘을 때 */
  dense?: boolean;
  /** 휴대폰 화면 너비에서 금액이 쓸 수 없는 만큼(rem) — 쪽 여백 2 + 판 여백 2.5. 여백 있는 카드 안에 든 판이면 더한다 */
  around?: number;
  children?: ReactNode;
}

export default function AnswerHead({ id, label, live = label, text, sub, tone = "blue", ask = "얼마일까요?", still, narrow, dense, around = 5, children }: AnswerHeadProps) {
  const box = useRef<HTMLDivElement>(null);
  useShow(box, text);
  return (
    <>
      <div ref={box} className={`px-5 text-center text-white ${dense ? "py-4" : "py-6"}`} style={{ background: `linear-gradient(135deg, ${TONES[tone]})` }}>
        <p className="ms-ask mb-1 text-[13px] font-bold leading-5 text-white/90" data-mid="" data-ask={ask}>{label}</p>
        <p id={id} role="status" className={`scroll-mt-44 whitespace-nowrap text-[length:var(--fit)] font-black leading-[3rem] tracking-tight ${narrow ? "sm:text-5xl lg:text-[length:min(3rem,calc(20rem/var(--em)))]" : dense ? "sm:text-5xl sm:leading-[3rem]" : "sm:text-6xl sm:leading-[3.75rem]"}`} style={fitFigure(text, around)}><Reels text={text} /></p>
        <p className="mt-1 text-sm font-bold leading-5 text-white/90">{sub}</p>
        {children}
      </div>
      {/* 판 밖에 둔다: 판이 화면 밖에서 기다리는 동안(data-wait) 그 안의 드럼은 모두 0 에 서 있다 — 안에 두면 뜨는 답이 "0,000,000원"이 된다 */}
      {!still && <LiveAnswer to={id} label={live} text={text} />}
    </>
  );
}
