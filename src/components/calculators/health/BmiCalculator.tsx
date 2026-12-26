"use client";

import { useId, useState } from "react";
import { Scale } from "lucide-react";
import NumberInput from "@/components/NumberInput";

/** 판정 막대의 칸 — 15 에서 40 까지, 아래 판정 단계와 같은 경계 */
const ZONES = [
 { to: 18.5, color: "var(--pay-pension)", opacity: 0.55 },
 { to: 23, color: "var(--pay-health)", opacity: 1 },
 { to: 25, color: "var(--pay-tax)", opacity: 0.35 },
 { to: 30, color: "var(--pay-tax)", opacity: 0.55 },
 { to: 35, color: "var(--pay-tax)", opacity: 0.78 },
 { to: 40, color: "var(--pay-tax)", opacity: 1 },
];
const onScale = (bmi: number) => Math.min(1, Math.max(0, (bmi - 15) / 25));

export default function BmiCalculator() {
 const inputId = useId();
 const [height, setHeight] = useState<number | "">(""); // cm
 const [weight, setWeight] = useState<number | "">(""); // kg

 let bmi = 0;
 let status = "";
 let color = "text-muted-blue";

 if (Number(height) > 0 && Number(weight) > 0) {
 const hM = Number(height) / 100;
 bmi = Number(weight) / (hM * hM);

 if (bmi < 18.5) {
 status = "저체중";
 color = "text-sky-600 dark:text-sky-400";
 } else if (bmi < 23) {
 status = "정상";
 color = "text-navy";
 } else if (bmi < 25) {
 status = "과체중";
 color = "text-primary";
 } else if (bmi < 30) {
 status = "1단계 비만";
 color = "text-primary";
 } else if (bmi < 35) {
 status = "2단계 비만";
 color = "text-primary";
 } else {
 status = "고도비만";
 color = "text-primary";
 }
 }

 return (
 <div className="w-full max-w-2xl mx-auto bg-white border border-canvas rounded-2xl p-6 md:p-8 shadow-xl">
 <h2 className="text-2xl font-bold text-navy mb-6 flex items-center gap-2">
 <Scale className="w-6 h-6 text-primary" />
 BMI (비만도) 계산기
 </h2>

 <div className="space-y-4">
 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
 <div>
 <label htmlFor={`${inputId}-height`} className="block text-sm font-medium text-muted-blue mb-2">신장 (cm)</label>
 <NumberInput
 id={`${inputId}-height`}
 type="number"
 value={height}
 placeholder="170"
 onChange={(e) => setHeight(Number(e.target.value))}
 className="w-full bg-canvas border border-canvas rounded-xl py-3 px-4 text-navy focus:ring-2 focus:ring-primary outline-none"
 />
 </div>
 <div>
 <label htmlFor={`${inputId}-weight`} className="block text-sm font-medium text-muted-blue mb-2">체중 (kg)</label>
 <NumberInput
 id={`${inputId}-weight`}
 type="number"
 value={weight}
 placeholder="65"
 onChange={(e) => setWeight(Number(e.target.value))}
 className="w-full bg-canvas border border-canvas rounded-xl py-3 px-4 text-navy focus:ring-2 focus:ring-primary outline-none"
 />
 </div>
 </div>

 {/* 상자 높이는 종전(162px) 이하 — 바로 아래가 광고다. 막대 자리는 안쪽 여백에서 냈다 */}
 <div role="status" className="mt-6 overflow-hidden p-4 bg-canvas rounded-xl border border-canvas text-center">
 <div className="text-muted-blue mb-1">나의 BMI 지수</div>
 <div className="text-4xl font-black text-navy mb-1">
 {bmi ? bmi.toFixed(1) : "0.0"}
 </div>
 <div className={`text-2xl font-bold ${color}`}>
 {status || "-"}
 </div>
 <div aria-hidden="true" className="relative mx-auto mt-2 h-3 max-w-md">
 <span className="flex h-full gap-0.5 overflow-hidden rounded-full">
 {ZONES.map((zone, i) => <i key={zone.to} style={{ width: `${(onScale(zone.to) - (i ? onScale(ZONES[i - 1].to) : 0)) * 100}%`, background: zone.color, opacity: zone.opacity }} />)}
 </span>
 {bmi > 0 && (
 <span className="absolute inset-0 transition-[translate] duration-500 ease-out" style={{ translate: `${onScale(bmi) * 100}% 0` }}>
 <i data-ms-enter="pop" className="absolute -left-2.5 -top-1 h-5 w-5 rounded-full border-4 border-card bg-foreground shadow" />
 </span>
 )}
 </div>
 </div>
 </div>
 </div>
 );
}
