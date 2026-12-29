"use client";

// "세금 계산 가정 조정" — 회사별 성과급 계산기가 함께 쓰는 접힌 칸 (2026-12-27, 구역 D). 종전에는 21곳에 같은 마크업이 있었다.
// 열고 닫는 값은 쓰는 쪽이 갖는다. 계측(inputProps)은 안쪽에만 걸어 여닫는 단추를 "계산 시작"으로 치지 않는다.
import type { ReactNode } from "react";
import Chevron from "@/components/calc/Chevron";
import Slider from "@/components/calc/Slider";

interface TaxAssumptionsProps {
  open: boolean;
  onToggle: () => void;
  creditRate: number;
  onCreditRate: (value: number) => void;
  applyInsurance: boolean;
  onApplyInsurance: (value: boolean) => void;
  creditNote?: string;
  insuranceNote?: string;
  inputProps?: object;
  /** 이 회사에만 있는 칸이나 설명 */
  children?: ReactNode;
}

export default function TaxAssumptions({ open, onToggle, creditRate, onCreditRate, applyInsurance, onApplyInsurance, creditNote, insuranceNote, inputProps, children }: TaxAssumptionsProps) {
  return (
    <section className="rounded-2xl border border-canvas-deep bg-white p-3 sm:p-5">
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-3 text-left text-base font-bold">
        세금 계산 가정 조정<Chevron open={open} />
      </button>
      {open && (
        <div {...inputProps} data-ms-enter="new" className="space-y-2 px-3 pb-3 pt-1">
          <div>
            <p className="text-sm font-bold">추가 세액공제: <span className="text-primary">{creditRate}%</span>{creditNote && <span className="ml-2 text-xs font-normal text-faint">{creditNote}</span>}</p>
            <Slider label="추가 세액공제" value={creditRate} min={0} max={50} step={5} text={`${creditRate}%`} onChange={onCreditRate} />
          </div>
          <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" checked={applyInsurance} onChange={(e) => onApplyInsurance(e.target.checked)} className="h-5 w-5 shrink-0 accent-primary" />
            <span><span className="font-bold">4대보험 추가 부과 적용</span>{insuranceNote && <span className="ml-1 text-xs text-faint">{insuranceNote}</span>}</span>
          </label>
          {children}
        </div>
      )}
    </section>
  );
}
