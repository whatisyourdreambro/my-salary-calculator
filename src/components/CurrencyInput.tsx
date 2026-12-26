// src/components/CurrencyInput.tsx
"use client";

import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import NumberInput from "@/components/NumberInput";
import { readMoney } from "@/lib/parseMoney";

/** 숫자에 천 단위 콤마를 붙임 (ko-KR) */
const formatNumber = (num: number) => num.toLocaleString("ko-KR");
const parseNumber = (str: string) => Number(str.replace(/,/g, "").replace(/[^0-9]/g, "")) || 0;
/** 100,000,000 → "1억", 5,000,000 → "500만" — "10,000만"은 읽기 어렵다 */
const inShort = (won: number) => (won % 100_000_000 ? `${formatNumber(won / 10_000)}만` : `${formatNumber(won / 100_000_000)}억`);
/** "5천"·"300만" 처럼 적어도 알아듣는다(원화 칸만) */
const readText = (text: string) => { const won = readMoney(text); return won === null ? null : String(won); };

interface Currency {
 id: string;
 name: string;
 flag: string;
 symbol: string;
}

interface CurrencyInputProps {
 label: string;
 value: string;
 onValueChange: (value: string) => void;
 quickAmounts: number[];
 selectedCurrency?: string;
 onCurrencyChange?: (value: string) => void;
 currencies?: Currency[];
 className?: string;
 description?: ReactNode;
 /** 이름 줄 오른쪽 끝의 짧은 말("위와 같게") */
 note?: string;
}

export default function CurrencyInput({
 label,
 value,
 onValueChange,
 quickAmounts,
 selectedCurrency,
 onCurrencyChange,
 currencies,
 className,
 description,
 note,
}: CurrencyInputProps) {
 // 14차 — 접근성(a11y) 보강: label-input·select 명시 연결 (WCAG 2.1 레벨 A)
 const inputId = useId();
 const selectId = useId();
 const descriptionId = description ? `${inputId}-description` : undefined;

 const symbol =
 currencies?.find((c) => c.id === selectedCurrency)?.symbol || "원";

 const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
 const raw = e.target.value.replace(/[^0-9]/g, "");
 if (!raw) { onValueChange("0"); return; }
 onValueChange(formatNumber(Number(raw)));
 };

 const handleAmountChange = (amount: number) => {
 const current = parseNumber(value);
 const next = Math.max(0, current + amount);
 onValueChange(formatNumber(next));
 };

 return (
 <div>
 <label
 htmlFor={inputId}
 className={cn("block text-sm font-semibold text-foreground mb-2", note && "relative pr-16")}
 >
 {label}
 {note && <span aria-hidden="true" className="absolute right-0 top-0 text-xs font-medium leading-5 text-muted-foreground">{note}</span>}
 </label>
 <div className="relative group">
 {currencies && onCurrencyChange && selectedCurrency && (
 <div className="absolute left-0 top-0 bottom-0 flex items-center pl-3 z-10">
 <select
 id={selectId}
 aria-label={`${label} 통화 선택`}
 value={selectedCurrency}
 onChange={(e) => onCurrencyChange(e.target.value)}
 className="min-h-11 rounded-md bg-card font-semibold text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary cursor-pointer appearance-none pr-8"
 >
 {/* 종전에는 자기닫힘 태그라 option 이 하나도 없었다 — 드롭다운이 빈 팝업으로
     열려 통화를 초기값(KRW)에서 바꿀 수 없었다 (2026-09-06 전수검사). */}
 {currencies.map((c) => (
 <option key={c.id} value={c.id}>
 {c.flag} {c.id}
 </option>
 ))}
 </select>
 <span aria-hidden="true" className="pointer-events-none absolute right-2 text-faint-blue">▼</span>
 </div>
 )}

 <NumberInput
 id={inputId}
 type="text"
 inputMode="numeric"
 value={value}
 onChange={handleChange}
 readText={!selectedCurrency || selectedCurrency === "KRW" ? readText : undefined}
 aria-label={label}
 aria-describedby={descriptionId}
 className={cn(
 "ms-field w-full py-4 pr-14 text-2xl sm:text-3xl font-semibold tabular-nums",
 className,
 // 통화를 고르는 칸은 앞이 좁다 — 휴대폰에서 "100,000,000"이 잘리지 않게 글자를 줄인다(줄 높이는 그대로)
 currencies ? "pl-24 pr-8 max-sm:text-lg max-sm:leading-8" : ""
 )}
 placeholder="0"
 />
 <span className="absolute inset-y-0 right-4 flex items-center text-muted-foreground text-base pointer-events-none" aria-hidden="true">
 {symbol}
 </span>
 </div>

 {description && (
 <p id={descriptionId} className="mt-2 text-xs leading-relaxed text-muted-foreground">
 {description}
 </p>
 )}

 <div className="mt-4 flex flex-wrap gap-2">
 {quickAmounts.map((amount) => (
 <button
 key={`add-${amount}`}
 type="button"
 onClick={() => handleAmountChange(amount)}
 aria-label={`${label} ${inShort(amount)}${!selectedCurrency || selectedCurrency === "KRW" ? "원" : ` ${selectedCurrency}`} 추가`}
 className="ms-button ms-button-secondary text-sm"
 >
 +{inShort(amount)}
 </button>
 ))}
 </div>
 </div>
 );
}
