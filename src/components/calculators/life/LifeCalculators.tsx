"use client";

import { useId, useState } from "react";
import { Users, Fuel, Ruler } from "lucide-react";
import NumberInput from "@/components/NumberInput";
// --- Dutch Pay Calculator ---
export function DutchPayCalculator() {
 const inputId = useId();
 const [amount, setAmount] = useState("");
 const [people, setPeople] = useState("");
 const [result, setResult] = useState<number | null>(null);

 const calculate = () => {
 const total = Number(amount);
 const count = Number(people);
 // 금액·인원이 비었거나 0이면 앞서 계산한 결과를 남기지 않는다
 setResult(total > 0 && count > 0 ? Math.ceil(total / count / 10) * 10 : null); // 10원 단위 올림
 };

 return (
 <div className="bg-white rounded-3xl p-8 border border-canvas shadow-xl">
 <h2 className="text-2xl font-bold text-navy mb-6 flex items-center gap-2">
 <Users className="text-primary" /> N빵 (더치페이) 계산기
 </h2>
 <div className="space-y-6">
 <div>
 <label htmlFor={`${inputId}-amount`} className="block text-sm font-bold text-muted-blue mb-2">총 금액 (원)</label>
 <NumberInput
 id={`${inputId}-amount`}
 type="text"
 inputMode="numeric"
 value={amount}
 onChange={(e) => setAmount(e.target.value)}
 className="w-full p-4 bg-canvas border border-canvas rounded-xl text-navy focus:border-primary outline-none"
 placeholder="88,000"
 />
 </div>
 <div>
 <label htmlFor={`${inputId}-people`} className="block text-sm font-bold text-muted-blue mb-2">인원 수 (명)</label>
 <NumberInput
 id={`${inputId}-people`}
 type="number"
 allowDecimal={false}
 allowNegative={false}
 value={people}
 onChange={(e) => setPeople(e.target.value)}
 className="w-full p-4 bg-canvas border border-canvas rounded-xl text-navy focus:border-primary outline-none"
 placeholder="4"
 />
 </div>
 <button
 onClick={calculate}
 className="w-full py-4 bg-primary text-white font-bold rounded-xl hover:bg-primary/100 transition-colors"
 >
 계산하기
 </button>
 {result !== null && (
 <div className="mt-6 p-6 bg-electric rounded-xl border border-canvas text-center">
 <p className="text-muted-blue mb-2">1인당 부담금 (10원 단위 올림)</p>
 <p className="text-5xl font-black text-white">{result.toLocaleString('ko-KR')}원</p>
 </div>
 )}
 </div>
 <div className="mt-8">
 <p role="status" className="sr-only">{result !== null ? `1인당 부담금 ${result.toLocaleString("ko-KR")}원` : ""}</p>
 </div>
 </div>
 );
}

// --- Fuel Cost Calculator ---
export function FuelCostCalculator() {
 const inputId = useId();
 const [distance, setDistance] = useState("");
 const [efficiency, setEfficiency] = useState("");
 const [price, setPrice] = useState("");
 const [result, setResult] = useState<number | null>(null);

 const calculate = () => {
 const d = Number(distance);
 const e = Number(efficiency);
 const p = Number(price);
 setResult(d > 0 && e > 0 && p > 0 ? Math.round((d / e) * p) : null);
 };

 return (
 <div className="bg-white rounded-3xl p-8 border border-canvas shadow-xl">
 <h2 className="text-2xl font-bold text-navy mb-6 flex items-center gap-2">
 <Fuel className="text-primary" /> 유류비 계산기
 </h2>
 <div className="space-y-6">
 <div>
 <label htmlFor={`${inputId}-distance`} className="block text-sm font-bold text-muted-blue mb-2">이동 거리 (km)</label>
 <NumberInput
 id={`${inputId}-distance`}
 type="number"
 value={distance}
 placeholder="300"
 onChange={(e) => setDistance(e.target.value)}
 className="w-full p-4 bg-canvas border border-canvas rounded-xl text-navy focus:border-primary outline-none"
 />
 </div>
 <div>
 <label htmlFor={`${inputId}-efficiency`} className="block text-sm font-bold text-muted-blue mb-2">연비 (km/L)</label>
 <NumberInput
 id={`${inputId}-efficiency`}
 type="number"
 value={efficiency}
 placeholder="12"
 onChange={(e) => setEfficiency(e.target.value)}
 className="w-full p-4 bg-canvas border border-canvas rounded-xl text-navy focus:border-primary outline-none"
 />
 </div>
 <div>
 <label htmlFor={`${inputId}-price`} className="block text-sm font-bold text-muted-blue mb-2">리터당 가격 (원)</label>
 <NumberInput
 id={`${inputId}-price`}
 type="number"
 value={price}
 placeholder="1,700"
 onChange={(e) => setPrice(e.target.value)}
 className="w-full p-4 bg-canvas border border-canvas rounded-xl text-navy focus:border-primary outline-none"
 />
 </div>
 <button
 onClick={calculate}
 className="w-full py-4 bg-primary text-white font-bold rounded-xl hover:bg-primary/50 transition-colors"
 >
 계산하기
 </button>
 {result !== null && (
 <div className="mt-6 p-6 bg-electric rounded-xl border border-canvas text-center">
 <p className="text-muted-blue mb-2">예상 유류비</p>
 <p className="text-5xl font-black text-white">{result.toLocaleString('ko-KR')}원</p>
 </div>
 )}
 </div>
 <div className="mt-8">
 <p role="status" className="sr-only">{result !== null ? `예상 유류비 ${result.toLocaleString("ko-KR")}원` : ""}</p>
 </div>
 </div>
 );
}

// --- Unit Converter ---
export function UnitConverter() {
 const inputId = useId();
 const [value, setValue] = useState("");
 const [type, setType] = useState<"length" | "weight">("length");
 const [result, setResult] = useState<string | null>(null);

 const calculate = () => {
 const val = Number(value);
 if (value.trim() === "" || !Number.isFinite(val)) {
 setResult(null);
 return;
 }

 if (type === "length") {
 // cm -> inch, feet
 const inch = val * 0.393701;
 const feet = val * 0.0328084;
 setResult(`${inch.toFixed(2)} inch / ${feet.toFixed(2)} feet`);
 } else {
 // kg -> lb
 const lb = val * 2.20462;
 setResult(`${lb.toFixed(2)} lb`);
 }
 };

 return (
 <div className="bg-white rounded-3xl p-8 border border-canvas shadow-xl">
 <h2 className="text-2xl font-bold text-navy mb-6 flex items-center gap-2">
 <Ruler className="text-primary" /> 단위 변환기
 </h2>
 <div className="space-y-6">
 <div className="flex gap-4 p-1 bg-canvas rounded-xl border border-canvas">
 <button
 type="button"
 aria-pressed={type === "length"}
 onClick={() => { setType("length"); setResult(null); }}
 className={`flex-1 py-2 rounded-lg font-bold transition-colors ${type === "length" ? "bg-primary text-white" : "text-faint-blue hover:text-navy"}`}
 >
 길이 (cm)
 </button>
 <button
 type="button"
 aria-pressed={type === "weight"}
 onClick={() => { setType("weight"); setResult(null); }}
 className={`flex-1 py-2 rounded-lg font-bold transition-colors ${type === "weight" ? "bg-primary text-white" : "text-faint-blue hover:text-navy"}`}
 >
 무게 (kg)
 </button>
 </div>
 <div>
 <label htmlFor={inputId} className="block text-sm font-bold text-muted-blue mb-2">
 {type === "length" ? "센티미터 (cm)" : "킬로그램 (kg)"}
 </label>
 <NumberInput
 id={inputId}
 type="number"
 value={value}
 onChange={(e) => setValue(e.target.value)}
 className="w-full p-4 bg-canvas border border-canvas rounded-xl text-navy focus:border-primary outline-none"
 />
 </div>
 <button
 onClick={calculate}
 className="w-full py-4 bg-primary text-white font-bold rounded-xl hover:bg-primary/50 transition-colors"
 >
 변환하기
 </button>
 {result && (
 <div className="mt-6 p-6 bg-electric rounded-xl border border-canvas text-center">
 <p className="text-muted-blue mb-2">변환 결과</p>
 <p className="text-3xl font-black text-white">{result}</p>
 </div>
 )}
 </div>
 <div className="mt-8">
 <p role="status" className="sr-only">{result ? `변환 결과 ${result}` : ""}</p>
 </div>
 </div>
 );
}
