// /salary/N·/monthly/N 의 결과 카드 안에서 가족 수를 바꿔 본다 (2026-12-27).
//
// 이 쪽들은 "본인 1명"으로 계산해 둔 값이라, 가족이 있는 사람은 홈 계산기로 가서 처음부터 다시 넣어야 했다.
// 단추를 누르면 그때 계산기를 받아(src/lib/payAdjust.ts) 위의 숫자와 막대가 그 자리에서 새 값으로 미끄러진다.
// 총액은 광고 위에 있어 휴대폰에서는 화면 밖이다 → 같은 금액을 이 칸의 오른쪽 위에도 보여 준다.
"use client";

import { useRef, useState } from "react";
import AnimatedNumber from "@/components/AnimatedNumber";
import StepRow from "@/components/pay/StepRow";

export default function PayAdjust({ annual, net }: { annual: number; net: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [[dependents, children], setFamily] = useState([1, 0]);
  const [now, setNow] = useState(net);
  const gain = now - net;

  const change = (nextDependents: number, nextChildren: number) => {
    setFamily([nextDependents, nextChildren]);
    // import() 는 서버 묶음에 들어가지 않게 typeof window 의 참 분기에만 둔다(MotionRuntime 과 같은 이유)
    if (typeof window !== "undefined") {
      import("@/lib/payAdjust").then(({ repaint }) => {
        const card = box.current?.closest("[data-pay-card]");
        if (card) setNow(repaint(card, annual, nextDependents, nextChildren));
      }, () => {});
    }
  };

  return (
    <div ref={box} className="mt-3 rounded-xl bg-secondary/60 px-4">
      <p className="ms-big-free ms-big-wrap ms-big-lines flex h-9 items-center justify-between gap-2 whitespace-nowrap border-b border-border text-[13px]">
        <span className="font-medium text-muted-foreground">{gain ? "혼자일 때보다" : "가족이 더 있나요?"}{gain !== 0 && <b className="ml-1 text-link">{gain > 0 ? "+" : "−"}{Math.abs(gain).toLocaleString("ko-KR")}원</b>}</span>
        <span aria-hidden="true" className="font-bold tabular-nums text-foreground"><AnimatedNumber value={now} prefix="월 " suffix="원" /></span>
      </p>
      <StepRow label="부양가족 수 (본인 포함)" name="부양가족 수" value={dependents} min={1} max={10} onChange={(next) => change(next, Math.min(children, next - 1))} />
      <StepRow label="8세~20세 자녀" name="8세~20세 자녀 수" value={children} min={0} max={9} onChange={(next) => change(Math.max(dependents, next + 1), next)} />
      <span role="status" className="sr-only">{gain ? `한 달 예상 실수령액 ${now.toLocaleString("ko-KR")}원` : ""}</span>
    </div>
  );
}
