"use client";

import { useId, useState } from "react";
import { Users, Fuel, Ruler } from "lucide-react";
import WonField from "@/components/calc/WonField";
import NumberInput from "@/components/NumberInput";
import ToolAnswer, { TOOL_INPUT, TOOL_LABEL, ToolCard } from "@/components/calculators/ToolParts";
import { digits } from "@/lib/moneyWords";

const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
const STEP = "h-[3.375rem] w-12 shrink-0 rounded-xl border border-canvas bg-white text-xl font-black text-electric transition-transform active:scale-90 disabled:opacity-40";

// --- Dutch Pay Calculator ---
export function DutchPayCalculator() {
  const inputId = useId();
  const [amount, setAmount] = useState("");
  const [people, setPeople] = useState("4");
  const total = digits(amount), count = Number(people) || 0;
  // 10원 단위 올림 — 금액·인원이 비었거나 0이면 답이 없다
  const each = total > 0 && count > 0 ? Math.ceil(total / count / 10) * 10 : null;
  const extra = each === null ? 0 : each * count - total;
  return (
    <ToolCard icon={<Users className="text-primary" />} title="N빵 (더치페이) 계산기">
      <div>
        <label htmlFor={`${inputId}-amount`} className={TOOL_LABEL}>총 금액 (원)</label>
        <NumberInput id={`${inputId}-amount`} type="text" inputMode="numeric" value={amount} placeholder="88,000" onChange={(e) => setAmount(e.target.value)} className={TOOL_INPUT} />
      </div>
      <div>
        <label htmlFor={`${inputId}-people`} className={TOOL_LABEL}>인원 수 (명)</label>
        <div className="flex gap-2">
          <button type="button" aria-label="한 명 줄이기" disabled={count <= 1} onClick={() => setPeople(String(Math.max(1, count - 1)))} className={STEP}>−</button>
          <NumberInput id={`${inputId}-people`} type="number" allowDecimal={false} allowNegative={false} value={people} placeholder="4" onChange={(e) => setPeople(e.target.value)} className={`${TOOL_INPUT} text-center`} />
          <button type="button" aria-label="한 명 늘리기" onClick={() => setPeople(String(count + 1))} className={STEP}>+</button>
        </div>
      </div>
      <ToolAnswer label="1인당 부담금 (10원 단위 올림)" text={each === null ? null : won(each)} say={each === null ? undefined : `1인당 부담금 ${won(each)}`}
        sub={extra > 0 ? `${count}명이 내면 ${won(extra)}이 남습니다` : `${count}명이 내면 딱 맞습니다`} hint="총 금액과 인원을 넣으면 한 사람 몫이 나옵니다" />
    </ToolCard>
  );
}

// --- Fuel Cost Calculator ---
export function FuelCostCalculator() {
  const inputId = useId();
  const [distance, setDistance] = useState("300");
  const [efficiency, setEfficiency] = useState("12");
  const [price, setPrice] = useState("1,700");
  const d = digits(distance), e = digits(efficiency), p = digits(price);
  const cost = d > 0 && e > 0 && p > 0 ? Math.round((d / e) * p) : null;
  return (
    <ToolCard icon={<Fuel className="text-primary" />} title="유류비 계산기">
      <div className="space-y-6">
        <WonField id={`${inputId}-distance`} label="이동 거리 (km)" unit="km" plain value={distance} onChange={setDistance} max={1000} step={5} strong />
        <WonField id={`${inputId}-efficiency`} label="연비 (km/L)" unit="km/L" plain value={efficiency} onChange={setEfficiency} max={30} step={0.1} />
        <WonField id={`${inputId}-price`} label="리터당 가격 (원)" value={price} onChange={setPrice} max={3000} step={10} />
      </div>
      <div className="pt-1.5">
        <ToolAnswer label="예상 유류비" text={cost === null ? null : won(cost)} sub={cost === null ? undefined : `기름 ${(d / e).toFixed(1)}L · 1km에 ${won(Math.round(p / e))}`} hint="거리·연비·기름값을 넣으면 예상 유류비가 나옵니다" />
      </div>
    </ToolCard>
  );
}

// --- Unit Converter ---
export function UnitConverter() {
  const inputId = useId();
  const [value, setValue] = useState("");
  const [type, setType] = useState<"length" | "weight">("length");
  const n = value.trim() === "" ? NaN : Number(value.replace(/,/g, ""));
  const ready = Number.isFinite(n);
  const main = type === "length" ? `${(n * 0.393701).toFixed(2)} inch` : `${(n * 2.20462).toFixed(2)} lb`;
  const feet = `${(n * 0.0328084).toFixed(2)} feet`;
  return (
    <ToolCard icon={<Ruler className="text-primary" />} title="단위 변환기">
      <div className="flex gap-1 rounded-xl border border-canvas bg-canvas p-1">
        {([["length", "길이 (cm)"], ["weight", "무게 (kg)"]] as const).map(([key, name]) => (
          <button key={key} type="button" aria-pressed={type === key} onClick={() => setType(key)}
            className={`min-h-11 flex-1 rounded-lg font-bold transition-colors ${type === key ? "bg-primary text-white" : "text-muted-blue hover:text-navy"}`}>{name}</button>
        ))}
      </div>
      <div>
        <label htmlFor={inputId} className={TOOL_LABEL}>{type === "length" ? "센티미터 (cm)" : "킬로그램 (kg)"}</label>
        <NumberInput id={inputId} type="number" value={value} placeholder={type === "length" ? "170" : "65"} onChange={(e) => setValue(e.target.value)} className={TOOL_INPUT} />
      </div>
      <ToolAnswer label="변환 결과" text={ready ? main : null} sub={type === "length" ? `= ${feet}` : undefined}
        say={ready ? `변환 결과 ${main}${type === "length" ? ` / ${feet}` : ""}` : undefined}
        hint={type === "length" ? "센티미터를 넣으면 인치와 피트로 바꿉니다" : "킬로그램을 넣으면 파운드로 바꿉니다"} />
    </ToolCard>
  );
}
