"use client";

import { useId, useState, type CSSProperties } from "react";
import { Calculator, Dices } from "lucide-react";
import NumberInput from "@/components/NumberInput";
import ToolAnswer, { TOOL_INPUT, TOOL_LABEL, ToolCard } from "@/components/calculators/ToolParts";
import { sampleUniqueIntegers } from "@/lib/randomIntegers";
import "@/components/calc/answer.css";

function NumberField({ id, label, value, placeholder, onChange }: { id: string; label: string; value: string; placeholder?: string; onChange: (value: string) => void }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={TOOL_LABEL}>{label}</label>
      <NumberInput id={id} type="number" inputMode="numeric" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={TOOL_INPUT} />
    </div>
  );
}

// --- Percent Calculator ---
export function PercentCalculator() {
  const inputId = useId();
  const [val1, setVal1] = useState("");
  const [val2, setVal2] = useState("");
  const [mode, setMode] = useState<"of" | "is">("of"); // of: Y의 X%, is: X는 Y의 몇 %
  const v1 = val1.trim() === "" ? NaN : Number(val1), v2 = val2.trim() === "" ? NaN : Number(val2);
  const ready = Number.isFinite(v1) && Number.isFinite(v2) && !(mode === "is" && v2 === 0);
  // 표시용 반올림 — 부동소수점 원본은 "3000의 7%는 210.00000000000003" 이 된다
  const text = mode === "of"
    ? (Math.round(v2 * (v1 / 100) * 100) / 100).toLocaleString("ko-KR", { maximumFractionDigits: 2 })
    : `${((v1 / v2) * 100).toFixed(2)}%`;
  const label = mode === "of" ? `${v2.toLocaleString("ko-KR")}의 ${v1}%는` : `${v1.toLocaleString("ko-KR")}은(는) ${v2.toLocaleString("ko-KR")}의`;
  const part = <NumberField key="part" id={`${inputId}-part`} label={mode === "of" ? "비율 (X%)" : "일부값 (X)"} placeholder={mode === "of" ? "20" : "30"} value={val1} onChange={setVal1} />;
  const whole = <NumberField key="whole" id={`${inputId}-whole`} label="전체값 (Y)" placeholder={mode === "of" ? "50,000" : "200"} value={val2} onChange={setVal2} />;
  return (
    <ToolCard icon={<Calculator className="text-electric" />} title="퍼센트 계산기">
      <div className="flex gap-1 rounded-xl border border-canvas bg-canvas p-1">
        {([["of", "비율 계산", "(Y의 X%)"], ["is", "비중 계산", "(X는 Y의 ?%)"]] as const).map(([key, name, how]) => (
          <button key={key} type="button" aria-pressed={mode === key} onClick={() => setMode(key)}
            className={`min-h-12 flex-1 rounded-lg px-1 font-bold leading-5 transition-colors ${mode === key ? "bg-primary text-white" : "text-muted-blue hover:text-navy"}`}>
            {name} <span className="text-[13px] font-medium max-sm:block">{how}</span>
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">{mode === "of" ? [whole, part] : [part, whole]}</div>
      <ToolAnswer label={label} text={ready ? text : null} say={ready ? `${label} ${text}입니다.` : undefined}
        hint={mode === "of" ? "예: 50,000의 20%는 10,000입니다" : "예: 30은 200의 15%입니다"} />
    </ToolCard>
  );
}

/** 한꺼번에 굴러 나오는 공의 수 — 그 뒤는 제자리에 바로 있다 */
const ROLLING = 12;

// --- Number Generator ---
export function NumberGenerator() {
  const inputId = useId();
  const [min, setMin] = useState("1");
  const [max, setMax] = useState("45");
  const [count, setCount] = useState("6");
  const [result, setResult] = useState<number[]>([]);
  const [wrong, setWrong] = useState("");
  const [turn, setTurn] = useState(0);

  const generate = () => {
    try {
      if ([min, max, count].some((value) => value.trim() === "")) throw new RangeError("모든 항목에 정수를 입력해 주세요.");
      setResult(sampleUniqueIntegers(Number(min), Number(max), Number(count)));
      setTurn((n) => n + 1);
      setWrong("");
    } catch (error) {
      setResult([]);
      setWrong(error instanceof Error ? error.message : "입력값을 확인해 주세요.");
    }
  };

  return (
    <ToolCard icon={<Dices className="text-primary" />} title="랜덤 숫자 생성기">
      <div className="grid grid-cols-3 gap-3">
        <NumberField id={`${inputId}-min`} label="최소값" value={min} onChange={setMin} />
        <NumberField id={`${inputId}-max`} label="최대값" value={max} onChange={setMax} />
        <NumberField id={`${inputId}-count`} label="개수" value={count} onChange={setCount} />
      </div>
      <button type="button" onClick={generate} className="w-full rounded-xl bg-primary py-4 font-bold text-white transition-transform active:scale-[0.98]">
        {result.length > 0 ? "다시 뽑기" : "생성하기"}
      </button>
      {wrong && <p className="rounded-xl bg-red-50 px-4 py-3 text-center text-sm font-bold text-red-700 dark:bg-red-950 dark:text-red-200">{wrong}</p>}
      {result.length > 0 && (
        <div key={turn} className="flex flex-wrap justify-center gap-2.5 rounded-xl bg-electric p-5">
          {result.map((n, i) => (
            <span key={n} aria-hidden="true" className={`${i < ROLLING ? "ms-ball " : ""}flex h-12 min-w-12 items-center justify-center rounded-full bg-white px-2 font-black tabular-nums text-[#0145F2] shadow-lg`} style={{ "--i": i } as CSSProperties}>
              {n}
            </span>
          ))}
        </div>
      )}
      <p role="status" className="sr-only">{wrong || (result.length > 0 ? `뽑은 숫자 ${result.join(", ")}` : "")}</p>
    </ToolCard>
  );
}
