"use client";

import { useId, useState } from "react";
import { TrendingUp } from "lucide-react";
import NumberInput from "@/components/NumberInput";
import { readWon } from "@/lib/parseMoney";

export default function CagrCalculator() {
 const fieldId = useId();
 const [startValue, setStartValue] = useState<number | "">("");
 const [endValue, setEndValue] = useState<number | "">("");
 const [years, setYears] = useState<number | "">("");

 let cagr: number | null = null;
 const validInputs = startValue !== "" && endValue !== "" && years !== ""
   && Number.isFinite(startValue) && Number.isFinite(endValue) && Number.isFinite(years)
   && Number(startValue) > 0 && Number(endValue) >= 0 && Number(years) > 0;
 if (validInputs) {
 // CAGR = (End / Start)^(1/n) - 1
 cagr = (Math.pow(Number(endValue) / Number(startValue), 1 / Number(years)) - 1) * 100;
 if (!Number.isFinite(cagr)) cagr = null;
 }

 return (
 <div className="w-full max-w-2xl mx-auto bg-white border border-canvas rounded-2xl p-6 md:p-8 shadow-xl">
 <h2 className="text-2xl font-bold text-navy mb-6 flex items-center gap-2">
 <TrendingUp className="w-6 h-6 text-primary" />
 CAGR (연평균 성장률) 계산기
 </h2>

 <div className="space-y-4">
 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
 <div>
 <label htmlFor={`${fieldId}-start`} className="block text-sm font-medium text-muted-blue mb-2">시작 금액</label>
 <NumberInput
 readText={readWon}
 id={`${fieldId}-start`}
 type="number"
 value={startValue}
 placeholder="10,000,000"
 onChange={(e) => setStartValue(e.target.value === "" ? "" : Number(e.target.value))}
 className="w-full bg-canvas border border-canvas rounded-xl py-3 px-4 text-navy focus:ring-2 focus:ring-primary outline-none"
 />
 </div>
 <div>
 <label htmlFor={`${fieldId}-end`} className="block text-sm font-medium text-muted-blue mb-2">종료 금액</label>
 <NumberInput
 readText={readWon}
 id={`${fieldId}-end`}
 type="number"
 value={endValue}
 placeholder="15,000,000"
 onChange={(e) => setEndValue(e.target.value === "" ? "" : Number(e.target.value))}
 className="w-full bg-canvas border border-canvas rounded-xl py-3 px-4 text-navy focus:ring-2 focus:ring-primary outline-none"
 />
 </div>
 </div>
 <div>
 <label htmlFor={`${fieldId}-years`} className="block text-sm font-medium text-muted-blue mb-2">기간 (년)</label>
 <NumberInput
 id={`${fieldId}-years`}
 type="number"
 value={years}
 placeholder="5"
 onChange={(e) => setYears(e.target.value === "" ? "" : Number(e.target.value))}
 className="w-full bg-canvas border border-canvas rounded-xl py-3 px-4 text-navy focus:ring-2 focus:ring-primary outline-none"
 />
 </div>

 <div role="status" className="mt-6 p-6 bg-canvas rounded-xl border border-canvas text-center">
 <div className="text-muted-blue mb-2">연평균 성장률 (CAGR)</div>
 <div className="text-4xl font-black text-primary">
 {cagr === null ? "—" : `${cagr.toFixed(2)}%`}
 </div>
 </div>
 </div>
 </div>
 );
}
