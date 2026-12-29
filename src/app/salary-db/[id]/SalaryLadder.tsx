"use client";

// 회사 상세(/salary-db/[id])의 "커리어 연봉 로드맵" — 신입부터 임원까지 계단처럼 솟는 막대 다섯 개 (2026-12-27).
// 종전 recharts 영역 그래프는 휴대폰에서 금액이 하나도 보이지 않았고, 다가갈 때마다 스크립트 100KB 를 더 받았다. 같은 300px 상자 안에서 바꿨다.
//
//  - 금액·세후 월급은 서버 HTML 에 들어 있다. 값은 서버(companyBody.ts)가 종전 그래프와 같은 식으로 셈해 넘긴다.
//  - 막대를 누르면 그 직급이 올라오고 나머지는 물러난다. 위 칸의 세후 월급이 구르고, 삼각형이 그 막대로 미끄러진다.
//  - "나와 비교"를 누르고 내 연봉을 넣으면 계단 위에 내 자리가 점선으로 그어진다. 넣은 값은 이 화면에만 있고 어디에도 남기지 않는다.
//  - 임원이 리드보다 훨씬 크면 막대를 잘라 그리고 잘랐다고 적는다 — 그대로 그리면 앞의 네 계단이 납작해진다.
//  - 상자 높이는 부모가 정한 300px 그대로다(아래에 광고가 있다). 움직임은 motion/scene.css 의 data-ms-climb.
import { useRef, useState, type CSSProperties, type FormEvent } from "react";
import { ArrowRight, Pointer, UserRound, X } from "lucide-react";
import AnimatedNumber from "@/components/AnimatedNumber";
import Link from "@/components/AppLink";
import { formatManwonKorean } from "@/lib/manwonFormat";
import "@/components/motion/scene.css";
import "./ladder.css";
import "../looks.css";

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
/** 가장 높은 막대가 쓰는 자리(%) — 나머지는 막대 위 금액의 자리 */
const ROOM = 87;

/** 각 막대의 높이(0~1), 임원 막대를 잘랐는지, 꼭대기의 금액 */
export function ladderHeights(totals: readonly number[]): { heights: number[]; cut: boolean; top: number } {
  const lead = totals[totals.length - 2];
  const last = totals[totals.length - 1];
  const cut = last > lead * CUT_FROM;
  const top = cut ? lead / LEAD_SHARE : Math.max(...totals);
  return { heights: totals.map((total) => (top > 0 ? Math.min(1, total / top) : 0)), cut, top };
}

/** 막대 위의 짧은 금액(만원) — "5,500만"·"1.25억" */
export const ladderLabel = (manwon: number) =>
  manwon >= 10_000 ? `${+(manwon / 10_000).toFixed(2)}억` : `${Math.round(manwon).toLocaleString("ko-KR")}만`;

/** 내 연봉이 이 회사의 어디쯤인지 한마디 — 가장 가까운 아래 계단과 견준다 */
export function ladderPlace(mine: number, names: readonly string[], totals: readonly number[]): string {
  let under = -1;
  totals.forEach((total, i) => { if (total <= mine) under = i; });
  const at = Math.max(under, 0);
  const gap = Math.abs(mine - totals[at]);
  return gap === 0 ? `${names[at]}과 같아요` : `${names[at]}보다 ${formatManwonKorean(gap)} ${under < 0 ? "적어요" : "많아요"}`;
}

/** "5000"·"5,000만원" → 5000. 원 단위로 친 큰 수(50000000)는 만원으로 바꾼다. 셀 수 없으면 null */
export function readManwon(text: string): number | null {
  const digits = Number(text.replace(/[^\d]/g, ""));
  const manwon = digits >= 1_000_000 ? Math.round(digits / 10_000) : digits;
  return manwon >= 100 && manwon <= 500_000 ? manwon : null;
}

export default function SalaryLadder({ steps }: { steps: LadderStep[] }) {
  const [picked, setPicked] = useState(0);
  const [touched, setTouched] = useState(false);
  /** 내 연봉(만원) — 넣기 전에는 null */
  const [mine, setMine] = useState<number | null>(null);
  /** 위 칸이 보이는 것 */
  const [panel, setPanel] = useState<"step" | "ask" | "mine">("step");
  const [wrong, setWrong] = useState(0);
  const field = useRef<HTMLInputElement>(null);
  const step = steps[picked];
  const totals = steps.map(({ base, bonus }) => base + bonus);
  const total = totals[picked];
  const { heights, cut, top } = ladderHeights(totals);
  const isCut = cut && picked === steps.length - 1;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value = readManwon(field.current?.value ?? "");
    if (value === null) {
      setWrong((n) => n + 1);
      field.current?.focus();
      return;
    }
    setWrong(0);
    setMine(value);
    setPanel("mine");
  };

  return (
    <div className="relative flex h-full flex-col">
      {/* 제목 줄의 오른쪽 빈자리에 놓인다 */}
      <button
        type="button"
        aria-pressed={panel !== "step"}
        onClick={() => { setWrong(0); setPanel(panel === "step" ? (mine === null ? "ask" : "mine") : "step"); }}
        className="absolute -right-2 -top-[60px] inline-flex h-11 min-w-11 items-center justify-center gap-1 rounded-full px-2.5 text-[13px] font-semibold text-link aria-pressed:bg-accent"
      >
        <UserRound className="h-4 w-4" aria-hidden="true" />
        <span className="ms-ladder-mine max-[359px]:sr-only">나와 비교</span>
      </button>

      <div className="ms-ladder-panel relative h-[92px] shrink-0 rounded-xl bg-accent px-3 py-2.5">
        {panel === "ask" ? (
          <form onSubmit={submit} noValidate>
            <label htmlFor="ladder-mine" className="block text-[13px] leading-5 text-foreground">
              {wrong ? <span key={wrong} data-ms-enter="shake" role="alert" className="block font-semibold text-destructive">5000처럼 만원 단위로 넣어 주세요</span> : "내 연봉을 넣으면 내 자리가 보여요"}
            </label>
            <div className="mt-1.5 flex items-center gap-2">
              <span className="relative min-w-0 flex-1">
                <input
                  ref={field}
                  id="ladder-mine"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  autoFocus
                  defaultValue={mine ?? ""}
                  placeholder="예: 5000"
                  aria-invalid={wrong > 0}
                  className="ms-field !min-h-11 firm-py-1-5 text-base font-semibold tabular-nums"
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-muted-foreground">만원</span>
              </span>
              <button type="submit" className="min-h-11 shrink-0 rounded-[10px] bg-primary px-4 text-sm font-semibold text-white">보기</button>
            </div>
          </form>
        ) : panel === "mine" && mine !== null ? (
          <div data-ms-enter="new">
            <p className="flex items-center justify-between gap-2 whitespace-nowrap text-[13px] leading-5 text-muted-foreground">
              <span><strong className="mr-1 text-[15px] text-foreground">나</strong>{`연봉 ${formatManwonKorean(mine)}`}</span>
              <button type="button" onClick={() => { setMine(null); setPanel("step"); }} aria-label="내 연봉 지우기" className="-my-3 -mr-2 inline-flex h-11 w-11 items-center justify-center text-muted-foreground"><X className="h-4 w-4" aria-hidden="true" /></button>
            </p>
            <p role="status" className="whitespace-nowrap text-lg font-bold leading-[34px] text-link firm-max-359px-text-base">{ladderPlace(mine, steps.map((s) => s.name), totals)}</p>
            <p className="flex items-center gap-3 text-xs leading-[18px]">
              <button type="button" onClick={() => setPanel("ask")} className="-my-3 py-3 font-semibold text-link">고치기</button>
              <Link href="/" className="-my-3 inline-flex items-center gap-0.5 py-3 font-semibold text-link">내 세후 월급 계산<ArrowRight className="h-3 w-3" aria-hidden="true" /></Link>
            </p>
          </div>
        ) : (
          <>
            <p className="flex items-baseline justify-between gap-2 whitespace-nowrap text-[13px] leading-5 text-muted-foreground">
              <span><strong className="mr-1 text-[15px] text-foreground">{step.name}</strong>{step.years}</span>
              {picked > 0 && <span>{`신입의 ${(total / totals[0]).toFixed(1)}배`}</span>}
            </p>
            <p className="flex items-center justify-between gap-2 whitespace-nowrap">
              <span className="text-[13px] text-foreground">
                세후 월 <AnimatedNumber value={step.net} className="text-[26px] font-bold leading-[34px] text-link" /> <span className="text-base font-bold">만원</span>
              </span>
              {step.href && (
                <Link
                  href={step.href}
                  className="-my-1.5 -mr-1 inline-flex min-h-11 items-center gap-1 rounded-lg px-1 text-[13px] font-semibold text-link"
                >
                  {/* 검색 로봇은 aria-label 이 아니라 링크의 글을 읽는다 — "자세히"만으로는 어디로 가는지 모른다 */}
                  <span className="sr-only">{`${step.name} 연봉 ${formatManwonKorean(total)}의 세후 월급 `}</span>자세히
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              )}
            </p>
            <p className="flex items-center gap-x-3 overflow-hidden whitespace-nowrap text-xs leading-[18px] text-muted-foreground">
              {step.filed ? (
                <span>{`세전 ${formatManwonKorean(total)} · 합계만 공시`}</span>
              ) : (
                <>
                  <span className="inline-flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-primary" />{`기본급 ${ladderLabel(step.base)}`}</span>
                  {step.bonus > 0 && <span className="inline-flex items-center gap-1"><i className="h-2 w-2 rounded-full firm-primary-45" />{`성과급 ${ladderLabel(step.bonus)}`}</span>}
                </>
              )}
              {isCut && <span className="max-[389px]:hidden">막대는 줄여 그림</span>}
            </p>
          </>
        )}
        {/* 고른 막대를 가리키는 삼각형 — 다섯 칸 가운데 제 칸으로 미끄러진다 */}
        {panel === "step" && <span className="ms-ladder-tip" style={{ "--at": picked } as CSSProperties} />}
      </div>

      <div role="group" aria-label="직급별 연봉 — 누르면 세후 월급이 나옵니다" data-ms-scene="" className="ms-ladder relative mt-3 grid min-h-0 flex-1 grid-cols-5">
        {steps.map((item, i) => (
          <button
            key={item.name}
            type="button"
            aria-pressed={i === picked}
            aria-label={`${item.name} ${item.years} 세전 ${formatManwonKorean(totals[i])}, 세후 월 ${item.net.toLocaleString("ko-KR")}만원`}
            onClick={() => { setPicked(i); setTouched(true); setPanel("step"); }}
            className="group flex min-w-0 flex-col px-[3px] sm:px-2"
          >
            <span className="ms-ladder-plot relative block w-full min-h-0 flex-1">
              <span className="absolute inset-x-0 bottom-0 block" style={{ height: `${(heights[i] * ROOM).toFixed(1)}%`, "--ms-i": i } as CSSProperties} data-ms-climb="">
                <span className="ms-ladder-lift absolute inset-0 block">
                  <span className="ms-ladder-tag absolute inset-x-[-8px] bottom-full pb-1 text-center text-xs font-semibold tabular-nums text-muted-foreground group-aria-pressed:font-bold group-aria-pressed:text-link sm:text-sm">
                    {ladderLabel(totals[i])}
                  </span>
                  <span className="ms-ladder-bar absolute inset-x-0 -bottom-8 top-0 mx-auto block max-w-[72px] overflow-hidden firm-rounded-t-10px">
                    <span className="absolute inset-x-0 bottom-0 block bg-primary" style={{ top: `calc((100% - 2rem) * ${(item.bonus / totals[i]).toFixed(3)})` }} />
                    {cut && i === steps.length - 1 && <span className="absolute inset-x-[-4px] top-[34%] block h-[7px] firm-skew-y-12 bg-card" />}
                  </span>
                </span>
              </span>
            </span>
            <span className="ms-ladder-name relative block h-6 w-full truncate border-t border-border bg-card pt-1 text-center text-[13px] leading-5 text-muted-foreground group-aria-pressed:font-bold group-aria-pressed:text-foreground">
              {item.name}
            </span>
          </button>
        ))}
        {/* 내 자리 — 계단 바닥에서 솟아 제 높이에 걸린다 */}
        {mine !== null && (
          <span key={mine} className={`ms-ladder-me${mine / top > 0.85 ? " ms-under" : ""}`} style={{ "--v": (Math.min(1, mine / top) * ROOM / 100).toFixed(4) } as CSSProperties}>
            <i />
            <span>{`나 ${ladderLabel(mine)}`}</span>
          </span>
        )}
        {!touched && mine === null && (
          <span data-ms-late="" aria-hidden="true" style={{ "--ms-i": 9 } as CSSProperties} className="pointer-events-none absolute left-0 top-0 flex w-[38%] items-start gap-1 break-keep text-left text-xs leading-4 text-muted-foreground">
            <Pointer className="mt-px h-3.5 w-3.5 shrink-0" />
            막대를 눌러 보세요
          </span>
        )}
      </div>
    </div>
  );
}
