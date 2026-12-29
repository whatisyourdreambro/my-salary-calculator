"use client";

import { useId, useState } from "react";
import { Ruler } from "lucide-react";
import NumberInput from "@/components/NumberInput";
import ToolAnswer, { TOOL_INPUT, TOOL_LABEL, ToolCard } from "@/components/calculators/ToolParts";

export default function UnitConverter() {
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
