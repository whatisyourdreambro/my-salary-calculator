// 첫 화면의 답 — 큰 금액 하나, 그 옆의 곁 답, 여럿 가운데 이곳의 자리 (2027-01-01). 기관별 연봉 쪽과 계급별 월급 쪽이 함께 쓴다. 서버 컴포넌트.
//
//   <PayHero label="신입 초봉 (세전 1년)" amount="5,190만원" aside={…} place={{ name: "여기", value: 5190, others }} note="공기업 31곳 가운데 3위" />
//
//  - 모습은 지역 쪽(/region/[slug])의 첫 카드와 같다. 줄 위의 점 하나가 한 곳이고, 사람이 걸어와 이곳에 선다(RankStrip).
//  - 좁은 휴대폰에서 금액과 곁 답이 한 줄에 들지 못하면 곁 답이 아래로 내려온다(겹치지 않는다).
//  - 줄은 읽어 주지 않는 그림이다 → 몇 위인지는 note 에 글로 적는다.
import type { ReactNode } from "react";
import Reels from "@/components/motion/Reels";
import RankStrip from "@/components/stats/RankStrip";
import "./looks.css";

export const ASIDE = "inline-flex min-h-11 items-center justify-center rounded-xl px-3 text-center text-[13px] font-bold leading-[1.125rem] sm:col-start-3 sm:row-start-1 sm:min-h-12 sm:px-4 sm:text-sm";

interface PayHeroProps {
  label: string;
  /** "5,190만원"·"226.3만원"·"1억 200만원" — 끝의 만원은 작게 적는다 */
  amount: string;
  /** 오른쪽의 곁 답 — ASIDE 를 단 링크나 상자 */
  aside: ReactNode;
  place?: { name: string; value: number; others: readonly (readonly [name: string, value: number])[] };
  note?: ReactNode;
}

export default function PayHero({ label, amount, aside, place, note }: PayHeroProps) {
  const [, figure, unit] = /^(.*?)(만?원)$/.exec(amount)!;
  return (
    // 넘치는 것을 자른다 — 줄 위의 사람(RankStrip)은 줄만큼 넓은 칸째 옆으로 옮겨져, 자르지 않으면 쪽이 화면보다 넓게 잡힌다
    <div className="ms-big-one overflow-hidden flex flex-wrap items-end justify-between gap-x-2 gap-y-2 rounded-2xl border border-electric/20 bg-gradient-to-r wage-electric-10 p-4 min-[375px]:p-5 sm:grid sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center sm:gap-x-7 dark:from-electric/20 dark:to-primary/20">
      <div className="max-w-full">
        <p className="break-keep text-sm leading-5 text-muted-blue dark:text-canvas-300">{label}</p>
        <p className="whitespace-nowrap text-[2.5rem] font-black leading-[3rem] text-electric min-[375px]:text-5xl min-[375px]:leading-[3rem]">
          <Reels text={figure} />
          <span className="ml-1 text-xl font-bold text-muted-blue min-[360px]:text-2xl dark:text-canvas-300">{unit}</span>
        </p>
      </div>
      {aside}
      {place && (
        <div className="basis-full sm:col-span-1 sm:col-start-2 sm:row-start-1">
          <RankStrip {...place} />
        </div>
      )}
      {note && <p className="basis-full break-keep sm:col-span-full text-xs leading-5 text-muted-blue dark:text-canvas-300">{note}</p>}
    </div>
  );
}
