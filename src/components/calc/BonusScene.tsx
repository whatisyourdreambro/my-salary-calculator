"use client";

// 성과급 한 장면: 세전만큼 쌓인 돈다발에서 세금·보험 몫이 옆으로 가고, 남은 더미 바로 밑에 내가 받는 금액이 크게 적힌다 (2026-12-27, 구역 D).
// 회사별 계산기 22곳(BonusResult)과 삼성전자 계산기가 같이 쓴다. 테두리와 바깥 여백은 쓰는 쪽이 정한다.
//  - 금액 줄은 높이가 정해진 한 줄이고 넓은 쪽(세후)이 온 너비를 쓴다 → "12억 3,456만원"도 줄이 늘지 않는다.
//  - 제 너비가 512px 을 넘으면(태블릿, 삼성전자의 넓은 상자) 세전을 왼쪽에, 더미를 오른쪽에 둔다(money-stack.css 의 .ms-scene).
//  - 보고 있지 않을 때 답이 바뀌면 다음에 보일 때 처음부터 다시 쌓인다(useShow). 서버 HTML 은 다 쌓인 모습이다.
import { useRef, type ReactNode } from "react";
import MoneyStack from "@/components/calc/MoneyStack";
import Reels from "@/components/motion/Reels";
import { useShow } from "@/hooks/useShow";
import "./money-stack.css";

interface BonusSceneProps {
  /** 뜨는 답(LiveAnswer)이 데려올 자리 */
  id: string;
  /** 원 */
  gross: number;
  net: number;
  grossLabel: string;
  grossText: string;
  grossNote: ReactNode;
  netLabel: string;
  netText: string;
  taxText: string;
  /** 공제율(%) */
  rate: number;
  className?: string;
}

const LABEL = "text-[13px] font-bold leading-5 text-faint";

export default function BonusScene({ id, gross, net, grossLabel, grossText, grossNote, netLabel, netText, taxText, rate, className = "" }: BonusSceneProps) {
  const box = useRef<HTMLDivElement>(null);
  useShow(box, `${gross}/${net}`);
  const notes = Math.floor(net / 50_000);
  return (
    <div ref={box} className={`ms-scene ${className}`}><div>
      <div>
        <p className={LABEL}>{grossLabel}</p>
        <p className="flex h-9 items-center whitespace-nowrap text-[1.75rem] font-black tabular-nums sm:text-3xl ms-big-free">{grossText}</p>
        <p className="text-xs text-faint">{grossNote}</p>
      </div>
      <div className="mt-1.5">
        <div className="relative">
          <p className="ms-cash-note absolute right-0 top-0 whitespace-nowrap text-right text-[13px] leading-[1.125rem] text-faint max-[359px]:-top-1.5 max-[359px]:text-xs max-[359px]:leading-4">
            세금·보험 <b className="font-bold text-foreground">{`−${taxText}`}</b><br />{`공제율 ${rate}%`}
          </p>
          <MoneyStack gross={gross} net={net} />
        </div>
        <p id={id} className={`${LABEL} ms-big-wrap ms-big-lines mt-1.5 flex scroll-mt-72 items-baseline justify-between gap-3 whitespace-nowrap`}>
          {netLabel}{notes > 0 && <span className="text-xs font-normal">{`5만원권 ${notes.toLocaleString("ko-KR")}장`}</span>}
        </p>
        <p className="flex h-10 items-center whitespace-nowrap text-[1.875rem] font-black text-primary sm:text-4xl ms-big-free"><Reels text={netText} /></p>
      </div>
    </div></div>
  );
}
