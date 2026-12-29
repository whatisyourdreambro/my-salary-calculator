"use client";

import { useId, useState } from "react";
import { Percent } from "lucide-react";
import NumberInput from "@/components/NumberInput";
import { SplitBar } from "@/components/motion/Meter";

export default function VatCalculator() {
 const amountId = useId();
 const [amount, setAmount] = useState<number | "">("");
 const [type, setType] = useState<"supply" | "total">("total"); // 공급가액 기준 vs 합계금액 기준

 const rate = 0.1; // 10%

 let supplyValue = 0;
 let vatValue = 0;
 let totalValue = 0;

 if (amount) {
 const val = Number(amount);
 if (type === "supply") {
 // 입력값이 공급가액
 supplyValue = val;
 vatValue = val * rate;
 totalValue = val + vatValue;
 } else {
 // 입력값이 합계금액 (공급대가)
 // Total = Supply * 1.1 => Supply = Total / 1.1
 supplyValue = val / 1.1;
 vatValue = val - supplyValue;
 totalValue = val;
 }
 }

 const formatMoney = (val: number) => {
 return new Intl.NumberFormat("ko-KR", {
 style: "currency",
 currency: "KRW",
 maximumFractionDigits: 0,
 }).format(val);
 };

 return (
 <div className="w-full max-w-2xl mx-auto bg-white border border-canvas rounded-2xl p-6 md:p-8 shadow-xl">
 <h2 className="text-2xl font-bold text-navy mb-6 flex items-center gap-2">
 <Percent className="w-6 h-6 text-navy" />
 부가세(VAT) 계산기
 </h2>

 <div className="space-y-6">
 {/* Type Selector */}
 <div className="flex bg-canvas rounded-lg p-1 border border-canvas">
 <button
 type="button"
 aria-pressed={type === "total"}
 onClick={() => setType("total")}
 className={`flex-1 break-keep py-2 text-sm font-bold rounded-md transition-all ${type === "total"
 ? "bg-primary text-white shadow-sm"
 : "text-faint-blue hover:text-muted-blue"
 }`}
 >
 합계금액 기준 (부가세 포함)
 </button>
 <button
 type="button"
 aria-pressed={type === "supply"}
 onClick={() => setType("supply")}
 className={`flex-1 break-keep py-2 text-sm font-bold rounded-md transition-all ${type === "supply"
 ? "bg-primary text-white shadow-sm"
 : "text-faint-blue hover:text-muted-blue"
 }`}
 >
 공급가액 기준 (부가세 별도)
 </button>
 </div>

 {/* Input */}
 <div>
 <label htmlFor={amountId} className="block text-sm font-medium text-muted-blue mb-2">
 금액 입력
 </label>
 <NumberInput
 id={amountId}
 type="number"
 value={amount}
 onChange={(e) => setAmount(Number(e.target.value))}
 placeholder={type === "total" ? "부가세 포함 금액" : "부가세 별도 금액"}
 className="w-full bg-canvas border border-canvas rounded-xl py-4 px-4 text-xl text-navy font-bold focus:ring-2 focus:ring-primary outline-none transition-all"
 />
 </div>

 {/* Result */}
 <div role="status" className="bg-canvas rounded-xl border border-canvas p-6 space-y-4">
 <div className="flex justify-between items-center">
 <span className="text-muted-blue">공급가액</span>
 <span className="text-xl font-bold text-navy">{formatMoney(supplyValue)}</span>
 </div>
 <div className="flex justify-between items-center">
 <span className="text-muted-blue">부가세 (10%)</span>
 <span className="text-xl font-bold text-navy">+{formatMoney(vatValue)}</span>
 </div>
 {/* 종전 구분선(1px) 자리에 겹쳐 그린다 — 바로 아래가 광고라 높이는 그대로 */}
 <div aria-hidden="true" className="relative h-px">
 <SplitBar pour className="absolute inset-x-0 -top-1 h-2.5" parts={[{ label: "공급가액", value: supplyValue, color: "var(--pay-net)" }, { label: "부가세", value: vatValue, color: "var(--pay-tax)" }]} />
 </div>
 <div className="flex justify-between items-center">
 <span className="text-muted-blue font-medium">합계금액</span>
 <span className="text-2xl font-black text-navy">{formatMoney(totalValue)}</span>
 </div>
 </div>
 </div>
 </div>
 );
}
