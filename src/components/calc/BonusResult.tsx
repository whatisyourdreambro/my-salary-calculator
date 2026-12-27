"use client";

// 회사별 성과급 계산기 21곳이 함께 쓰는 결과 칸 (2026-12-27, 구역 D).
//
//   <BonusResult gross={calc.totalGross} tax={calc.tax} grossLabel="총 성과급 (세전)" grossNote={<>추정 연봉 대비 <strong>42%</strong></>}
//     parts={[{ label: "정률 성과금", value: calc.percentBonusWon, note: "= 월 기본급 500만 × 400%" }, …]} />
//
//  - 돈다발이 세전만큼 쌓이고 → 세금·보험 몫이 옆으로 가고 → 남은 것이 "세후 실수령"이다. 보고 있지 않을 때 답이 바뀌면
//    다음에 보일 때 처음부터 다시 쌓인다(useShow).
//  - 종전 "세전 상자 + 세후 상자"(휴대폰 248px, 640px 위 256px)를 한 상자로 바꾼 것이다. 바로 아래가 결과 직하 광고라 그 높이를 넘기지 않는다.
//  - 무엇이 모여 그 금액이 됐는지(parts)는 종전 작은 상자들 대신 막대가 달린 줄이다(상자 하나에 102px → 줄 하나에 56px).
import { useRef, type ReactNode, type Ref } from "react";
import Chevron from "@/components/calc/Chevron";
import LiveAnswer from "@/components/calc/LiveAnswer";
import MoneyStack from "@/components/calc/MoneyStack";
import Meter from "@/components/motion/Meter";
import Reels from "@/components/motion/Reels";
import { useShow } from "@/hooks/useShow";
import { fmtEok, fmtManwon, type calcBonusNet } from "@/lib/bonusTaxCalc";

export interface BonusPart {
  label: string;
  note: string;
  /** 금액(원) — 막대의 길이도 이것으로 정한다 */
  value?: number;
  /** 금액이 아닌 값("200%")이거나 다르게 적을 때 */
  text?: string;
}

interface BonusResultProps {
  title?: string;
  gross: number;
  tax: ReturnType<typeof calcBonusNet>;
  grossLabel: string;
  grossNote: ReactNode;
  netLabel?: string;
  taxTitle?: string;
  parts?: BonusPart[];
  /** 계측 훅의 결과 자리 */
  resultRef?: Ref<HTMLElement>;
  /** 결과 상자 아래, 세금 내역 위에 덧붙일 것(다른 지급률과 견주기) */
  children?: ReactNode;
  /** 세금 내역을 펼쳤을 때 그 아래 적는 설명 */
  taxNote?: ReactNode;
  /** 결과 칸의 맨 아래 한 줄 */
  foot?: ReactNode;
}

const LABEL = "text-[13px] font-bold leading-5 text-faint";

export default function BonusResult({ title = "내 성과급 계산 결과", gross, tax, grossLabel, grossNote, netLabel = "세후 실수령", taxTitle = "세금 상세 공제 내역", parts = [], resultRef, children, taxNote, foot }: BonusResultProps) {
  const scene = useRef<HTMLDivElement>(null);
  useShow(scene, `${gross}/${tax.net}`);
  const notes = Math.floor(tax.net / 50_000);
  const most = Math.max(...parts.map(({ value = 0 }) => value));
  const cuts = [["소득세", tax.incomeTaxDelta], ["지방소득세", tax.localTaxDelta], ["국민연금", tax.pensionDelta], ["건강·요양보험", tax.healthDelta], ["고용보험", tax.empInsDelta]] as const;

  return (
    <section ref={resultRef} className="rounded-2xl border-2 border-primary bg-gradient-to-br from-primary/5 to-primary/10 p-4 sm:p-8 lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1 lg:-row-end-1 lg:p-6">
      <h2 className="text-xl font-black mb-4">{title}</h2>
      <LiveAnswer to="bonus-net" label={netLabel} text={fmtEok(tax.net)} />

      <div ref={scene} className="rounded-xl border border-primary/30 bg-white px-4 py-3.5 sm:flex sm:items-center sm:gap-6 sm:px-6 sm:py-5 lg:block">
        <div className="sm:w-2/5 lg:w-auto">
          <p className={LABEL}>{grossLabel}</p>
          <p className="flex h-9 items-center whitespace-nowrap text-3xl font-black tabular-nums sm:h-11 sm:text-4xl">{fmtEok(gross)}</p>
          <p className="text-xs text-faint">{grossNote}</p>
        </div>
        <div className="mt-1.5 sm:mt-0 sm:flex-1 lg:mt-1.5">
          <MoneyStack gross={gross} net={tax.net} />
          <div className="mt-1.5 grid grid-cols-2 text-center">
            <div id="bonus-net" className="scroll-mt-80">
              <p className={LABEL}>{netLabel}</p>
              <p className="flex h-8 items-center justify-center whitespace-nowrap text-2xl font-black text-primary sm:text-3xl"><Reels text={fmtEok(tax.net)} /></p>
              <p className="text-xs text-faint">{notes > 0 ? `5만원권 ${notes.toLocaleString("ko-KR")}장` : " "}</p>
            </div>
            <div>
              <p className={LABEL}>세금·보험</p>
              <p className="flex h-8 items-center justify-center whitespace-nowrap text-lg font-bold tabular-nums">{fmtEok(tax.totalDeductions)}</p>
              <p className="text-xs text-faint">공제율 <strong>{tax.effectiveRate}%</strong></p>
            </div>
          </div>
        </div>
      </div>

      {parts.length > 0 && (
        <dl className="mt-3 grid overflow-hidden rounded-xl border border-canvas-deep bg-white px-4 sm:grid-cols-2 sm:gap-x-8 sm:px-6 lg:grid-cols-1">
          {parts.map(({ label, note, value, text }) => (
            <div key={label} className="-mb-px flex min-h-14 items-center justify-between gap-3 border-b border-border py-2">
              <dt className="min-w-0 text-sm font-bold">{label}<span className="block text-xs font-normal leading-4 text-faint">{note}</span></dt>
              <dd className="shrink-0 whitespace-nowrap text-right text-base font-black tabular-nums">{text ?? fmtManwon(value ?? 0)}
                {value !== undefined && most > 0 && <Meter value={value / most} className="mt-1 h-1 w-20" />}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {children}

      <details className="group mt-1 text-sm">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 font-bold text-faint [&::-webkit-details-marker]:hidden">{taxTitle}<Chevron /></summary>
        <dl className="grid gap-x-8 rounded-xl bg-white px-4 sm:grid-cols-2 lg:grid-cols-1">
          {cuts.map(([label, value]) => (
            <div key={label} className="flex min-h-10 items-center justify-between gap-3">
              <dt className="text-faint">{label}</dt>
              <dd className="flex items-center gap-3 font-bold tabular-nums"><Meter value={tax.totalDeductions > 0 ? value / tax.totalDeductions : 0} color="var(--pay-tax)" className="h-1.5 w-16" />{fmtManwon(value)}</dd>
            </div>
          ))}
        </dl>
        {taxNote && <p className="mt-3 text-xs leading-relaxed text-faint">{taxNote}</p>}
      </details>
      {foot}
    </section>
  );
}
