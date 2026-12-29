"use client";

// 금액 한 칸: 치거나, 아래 테두리의 손잡이를 밀거나, 자주 쓰는 금액을 한 번 누른다 (2026-12-27, 구역 D).
//
//   <AmountField label="월 기본급 (만원)" value={basic} onChange={setBasic} unit="만원" min={100} max={1000} step={10} chips={[200, 250, 300, 350, 400]} chipText={(m) => `${m}만`} />
//
// 성과급 계산기 21곳에 같은 마크업이 되풀이되던 것을 모았다. 단추는 손가락으로 누르기 쉽게 44px, 고른 것은 색으로 보인다.
import type { ReactNode } from "react";
import Slider from "@/components/calc/Slider";
import NumberInput from "@/components/NumberInput";
import { useKept } from "@/hooks/useKept";

interface AmountFieldProps {
  /** 보이는 이름 — 단위까지 적은 종전 글 그대로 */
  label: string;
  value: number;
  onChange: (value: number) => void;
  unit: string;
  /** 막대의 양 끝과 한 눈금. 칸에는 이 밖의 숫자도 칠 수 있다 */
  min: number;
  max: number;
  step: number;
  chips?: readonly number[];
  /** 단추에 적는 글 */
  chipText?: (value: number) => string;
  /** 설명 글의 id */
  describedBy?: string;
  /** 단추 아래 한 줄 */
  note?: ReactNode;
}

const COLUMNS: Record<number, string> = { 3: "grid-cols-3", 4: "grid-cols-4", 5: "grid-cols-5" };

export default function AmountField({ label, value, onChange, unit, min, max, step, chips = [], chipText = String, describedBy, note }: AmountFieldProps) {
  useKept(label, String(value), (kept) => onChange(Number(kept) || 0));
  return <div>
    <div className="relative">
      <label className="block">
        <span className="text-sm font-bold">{label}</span>
        <NumberInput
          allowNegative={false}
          type="number"
          value={value}
          onChange={(e) => onChange(Number(e.target.value) || 0)}
          step={step}
          min="0"
          aria-describedby={describedBy}
          enterKeyHint="done"
          className="w-full mt-2 p-3 rounded-lg border border-canvas-deep text-lg font-bold tabular-nums focus:outline-none focus:border-primary"
        />
      </label>
      <Slider edge label={label.replace(/\s*\([^()]*\)$/, "")} value={value} min={min} max={max} step={step} text={`${value.toLocaleString("ko-KR")}${unit}`} onChange={onChange} />
    </div>
    {chips.length > 0 && <div className={`mt-5 grid gap-2 ${COLUMNS[chips.length] ?? "grid-cols-5"}`}>
      {chips.map((chip) => (
        <button key={chip} type="button" aria-pressed={value === chip} onClick={() => onChange(chip)}
          className={`min-h-11 rounded-lg border text-[13px] font-bold transition-colors ${value === chip ? "border-primary bg-primary text-primary-foreground" : "border-canvas-deep hover:border-primary/40"}`}>
          {chipText(chip)}
        </button>
      ))}
    </div>}
    {note && <p className={`${chips.length > 0 ? "mt-2" : "mt-5"} text-xs text-faint`}>{note}</p>}
  </div>;
}
