"use client";

// 회사 상세(/salary-db/[id])의 "커리어 연봉 로드맵" — 신입부터 임원까지 계단처럼 솟는 막대 다섯 개 (2026-12-27).
// 종전 recharts 영역 그래프는 휴대폰에서 금액이 하나도 보이지 않았고, 다가갈 때마다 스크립트 100KB 를 더 받았다. 같은 300px 상자 안에서 바꿨다.
//
//  - 금액·세후 월급은 서버 HTML 에 들어 있다. 값은 부르는 쪽(CompanyDetailClient)이 종전 그래프와 같은 식으로 넘긴다.
//  - 막대를 누르면 그 직급이 올라오고 나머지는 물러난다. 위 칸의 세후 월급이 구르고, 삼각형이 그 막대로 미끄러진다.
//  - 임원이 리드보다 훨씬 크면 막대를 잘라 그리고 잘랐다고 적는다 — 그대로 그리면 앞의 네 계단이 납작해진다.
//  - 상자 높이는 부모가 정한 300px 그대로다(아래에 광고가 있다). 움직임은 globals.css 의 data-ms-climb.
import { useState, type CSSProperties } from "react";
import { ArrowRight, Pointer } from "lucide-react";
import AnimatedNumber from "@/components/AnimatedNumber";
import Link from "@/components/AppLink";
import { formatManwonKorean } from "@/lib/manwonFormat";

export interface LadderStep {
  name: string;
  /** "6~10년차" */
  years: string;
  /** 만원 — 기본급, 성과급 평균, 세후 월급 */
  base: number;
  bonus: number;
  net: number;
  /** 같은 금액의 세후 쪽 — 없으면 링크 없이 */
  href: string | null;
  /** 합계만 공시된 임원 */
  filed?: boolean;
}

/** 리드의 이 배수를 넘는 임원은 막대를 자른다 */
const CUT_FROM = 1.7;
/** 자를 때 리드가 차지하는 높이 */
const LEAD_SHARE = 0.68;

/** 각 막대의 높이(0~1)와 임원 막대를 잘랐는지 */
export function ladderHeights(totals: readonly number[]): { heights: number[]; cut: boolean } {
  const lead = totals[totals.length - 2];
  const last = totals[totals.length - 1];
  const cut = last > lead * CUT_FROM;
  const top = cut ? lead / LEAD_SHARE : Math.max(...totals);
  return { heights: totals.map((total) => (top > 0 ? Math.min(1, total / top) : 0)), cut };
}

/** 막대 위의 짧은 금액(만원) — "5,500만"·"1.25억" */
export const ladderLabel = (manwon: number) =>
  manwon >= 10_000 ? `${+(manwon / 10_000).toFixed(2)}억` : `${Math.round(manwon).toLocaleString("ko-KR")}만`;

export default function SalaryLadder({ steps }: { steps: LadderStep[] }) {
  const [picked, setPicked] = useState(0);
  const [touched, setTouched] = useState(false);
  const step = steps[picked];
  const totals = steps.map(({ base, bonus }) => base + bonus);
  const total = totals[picked];
  const { heights, cut } = ladderHeights(totals);
  const isCut = cut && picked === steps.length - 1;

  return (
    <div className="flex h-full flex-col">
      <div className="relative rounded-xl bg-accent px-3 py-2.5">
        <p className="flex items-baseline justify-between gap-2 whitespace-nowrap text-[13px] leading-5 text-muted-foreground">
          <span><strong className="mr-1 text-[15px] text-foreground">{step.name}</strong>{step.years}</span>
          {picked > 0 && <span>{`신입의 ${(total / totals[0]).toFixed(1)}배${isCut ? " · 막대는 줄여 그림" : ""}`}</span>}
        </p>
        <p className="flex items-center justify-between gap-2 whitespace-nowrap">
          <span className="text-[13px] text-foreground">
            세후 월 <AnimatedNumber value={step.net} className="text-[26px] font-bold leading-[34px] text-link" /> <span className="text-base font-bold">만원</span>
          </span>
          {step.href && (
            <Link
              href={step.href}
              aria-label={`${step.name} 연봉 ${formatManwonKorean(total)}의 세후 월급 자세히 보기`}
              className="-my-1.5 -mr-1 inline-flex min-h-11 items-center gap-1 rounded-lg px-1 text-[13px] font-semibold text-link"
            >
              자세히
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}
        </p>
        <p className="flex items-center gap-x-3 overflow-hidden whitespace-nowrap text-xs leading-[18px] text-muted-foreground">
          {step.filed ? (
            <span>{`세전 ${formatManwonKorean(total)} (회사가 합계만 공시)`}</span>
          ) : (
            <>
              <span className="inline-flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-primary" />{`기본급 ${ladderLabel(step.base)}`}</span>
              {step.bonus > 0 && <span className="inline-flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-primary/45" />{`성과급 ${ladderLabel(step.bonus)}`}</span>}
            </>
          )}
        </p>
        {/* 고른 막대를 가리키는 삼각형 — 다섯 칸 가운데 제 칸으로 미끄러진다 */}
        <span className="ms-ladder-tip" style={{ "--at": picked } as CSSProperties} />
      </div>

      <div role="group" aria-label="직급별 연봉 — 누르면 세후 월급이 나옵니다" data-ms-scene="" className="ms-ladder relative mt-3 grid min-h-0 flex-1 grid-cols-5">
        {steps.map((item, i) => (
          <button
            key={item.name}
            type="button"
            aria-pressed={i === picked}
            aria-label={`${item.name} ${item.years} 세전 ${formatManwonKorean(totals[i])}, 세후 월 ${item.net.toLocaleString("ko-KR")}만원`}
            onClick={() => { setPicked(i); setTouched(true); }}
            className="group flex min-w-0 flex-col px-[3px] sm:px-2"
          >
            <span className="ms-ladder-plot relative block w-full min-h-0 flex-1">
              <span className="absolute inset-x-0 bottom-0 block" style={{ height: `${(heights[i] * 87).toFixed(1)}%`, "--ms-i": i } as CSSProperties} data-ms-climb="">
                <span className="ms-ladder-lift absolute inset-0 block">
                  <span className="absolute inset-x-[-8px] bottom-full pb-1 text-center text-xs font-semibold tabular-nums text-muted-foreground group-aria-pressed:font-bold group-aria-pressed:text-link sm:text-sm">
                    {ladderLabel(totals[i])}
                  </span>
                  <span className="ms-ladder-bar absolute inset-x-0 -bottom-8 top-0 mx-auto block max-w-[72px] overflow-hidden rounded-t-[10px] bg-primary/45">
                    <span className="absolute inset-x-0 bottom-0 block bg-primary" style={{ top: `calc((100% - 2rem) * ${(item.bonus / totals[i]).toFixed(3)})` }} />
                    {cut && i === steps.length - 1 && <span className="absolute inset-x-[-4px] top-[34%] block h-[7px] -skew-y-12 bg-card" />}
                  </span>
                </span>
              </span>
            </span>
            <span className="relative block h-6 w-full truncate border-t border-border bg-card pt-1 text-center text-[13px] leading-5 text-muted-foreground group-aria-pressed:font-bold group-aria-pressed:text-foreground">
              {item.name}
            </span>
          </button>
        ))}
        {!touched && (
          <span data-ms-late="" aria-hidden="true" style={{ "--ms-i": 9 } as CSSProperties} className="pointer-events-none absolute left-0 top-0 flex w-[38%] items-start gap-1 break-keep text-left text-xs leading-4 text-muted-foreground">
            <Pointer className="mt-px h-3.5 w-3.5 shrink-0" />
            막대를 눌러 보세요
          </span>
        )}
      </div>
    </div>
  );
}
