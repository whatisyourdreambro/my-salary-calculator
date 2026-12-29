// 결과 단추를 누르기 전의 오른쪽(휴대폰은 아래) 칸 — 지금 적은 금액이 어디로 가는지 고리로 먼저 보여 준다 (2026-12-27).
//
// 종전에는 감자 그림과 "연봉을 입력하세요"였다(연봉은 이미 적혀 있는데도). 여기 숫자는 만원으로 반올림한 "약"이고,
// 원 단위 금액과 항목별 공제는 "결과 확인하기"를 눌러야 나온다 — 단추와 그 아래 결과·광고는 그대로다.
// 상자의 높이는 종전과 같은 280px 안쪽(휴대폰·태블릿). 이 아래에 광고(Display2Ad)가 있어 늘리면 안 된다.
"use client";

import { useEffect, useRef, useState } from "react";
import { Plus } from "lucide-react";
import Reels from "@/components/motion/Reels";
import AnimatedNumber from "@/components/AnimatedNumber";
import PayRing from "@/components/pay/PayRing";
import { useRest } from "@/hooks/useRest";
import type { HomePay } from "@/lib/homePay";
import { payGroups } from "@/lib/payParts";
import "./looks.css";

interface PayPreviewProps {
  pay: HomePay;
  /** 올릴 금액의 글 — "연봉 100만원" */
  raiseLabel: string;
  /** 그만큼 오르면 한 달에 느는 돈(원) */
  monthlyGain: number;
  onRaise: () => void;
  /** 입력이 잘못됐을 때 그 까닭. 있으면 고리 대신 이 글을 보여 준다 */
  invalidReason?: string;
}

const inManwon = (won: number) => Math.round(won / 10_000).toLocaleString("ko-KR");

export default function PayPreview({ pay, raiseLabel, monthlyGain, onRaise, invalidReason }: PayPreviewProps) {
  const box = useRef<HTMLDivElement>(null);
  // wait: 아직 화면에 안 들어왔다(고리는 비고 드럼은 0) → first: 처음 채우는 중 → "": 그 뒤로는 값이 바뀔 때만 미끄러진다
  const [stage, setStage] = useState<"wait" | "first" | "">("wait");
  useRest(box);
  useEffect(() => {
    if (!box.current || typeof IntersectionObserver === "undefined") { setStage(""); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setStage("first");
    }, { threshold: 0.35 });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={box} data-wait={stage === "wait" ? "" : undefined} data-on={stage === "wait" ? undefined : stage}
      onTransitionEnd={() => { if (stage === "first") setStage(""); }}
      className="bg-white rounded-3xl border border-canvas shadow-sm p-5 flex flex-col items-stretch justify-center min-h-[280px] gap-3 pay-max-343px-px-3 lg:h-full lg:gap-7">
      {invalidReason ? <p className="break-keep text-center text-sm font-semibold leading-6 text-muted-foreground">{invalidReason}</p> : <>
        <div className="flex items-center justify-center gap-4 sm:gap-10 lg:flex-col lg:gap-7">
          <PayRing parts={payGroups(pay)} className="w-[7.25rem] min-[360px]:w-36 lg:w-64">
            <span className="text-xs font-medium text-muted-foreground lg:text-sm">한 달에 약</span>
            <span className="flex items-baseline justify-center text-foreground">
              <Reels text={inManwon(pay.monthlyNet)} className="text-[1.375rem] font-black tracking-tight min-[360px]:text-[1.75rem] lg:text-5xl" />
              <span className="text-xs font-bold min-[360px]:text-sm lg:text-lg">만원</span>
            </span>
          </PayRing>
          <ul className="min-w-0 flex-1 space-y-2.5 sm:max-w-xs lg:w-full lg:max-w-sm lg:flex-none pay-space-y-3-5">
            {payGroups(pay).map((part) => (
              <li key={part.key} className="flex items-center justify-between gap-2 text-sm">
                <span className="flex items-center gap-2 whitespace-nowrap font-medium text-muted-foreground">
                  <i aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: part.color }} />{part.label}
                </span>
                <span className="whitespace-nowrap font-bold tabular-nums text-foreground"><AnimatedNumber value={Math.round(part.value / 10_000)} suffix="만원" /></span>
              </li>
            ))}
          </ul>
        </div>
        <button type="button" onClick={onRaise} className="flex min-h-11 w-full items-center justify-between gap-2 whitespace-nowrap rounded-xl bg-accent px-3 text-left text-[13px] text-accent-foreground min-[360px]:px-4 min-[360px]:text-sm">
          <span className="font-medium">{raiseLabel} 오르면</span>
          <span className="flex items-center gap-1.5 font-bold tabular-nums"><AnimatedNumber value={monthlyGain} prefix="월 +" suffix="원" /><Plus size={16} aria-hidden="true" /></span>
        </button>
        <p className="break-keep text-center text-[13px] leading-5 text-muted-foreground">항목별 공제는 ‘결과 확인하기’에서 볼 수 있어요</p>
      </>}
    </div>
  );
}
