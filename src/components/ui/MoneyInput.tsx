// 금액 입력 칸 — 연봉·월급·비과세액 (홈 연봉 계산기, 2026-12-27 다시 만듦).
//
//  - 적은 금액을 오른쪽 위에 말로 되읽어 준다("6,000만원") → 0 의 개수를 세지 않아도 된다.
//  - "5천", "5000만", "1억2천" 처럼 적어도 알아듣는다. 연봉 칸에 "5000" 이라고만 치고 멈춰도 5,000만원으로 읽고(NumberInput 의 manwonTo),
//    그 뜻을 오른쪽 위에 말로 되읽는다. 종전에는 되묻는 단추를 눌러야 했고, 놓치면 "5,000원으로 적혀 있습니다"로 막혔다(2026-12-28).
//    전에 저장해 둔 값처럼 이미 "5,000"원으로 들어온 금액에만 되묻는다.
//  - 더하고 빼는 단추는 한 줄이다. 누른 금액이 입력 칸으로 날아가고(.ms-fly), 칸은 움직임 엔진이 톡 튀게 한다.
//  - scale 을 주면 막대가 붙는다. 막대의 이름은 "○○ 막대" — 입력 칸의 이름과 같으면 화면 읽기 도구와 자동 점검이 둘을 구별하지 못한다.
// 높이: 이름 20 + 8 + 입력 칸 + 8 + 단추 44 (+ 4 + 막대 44). 홈에서는 이 아래에 광고가 있어 늘리면 안 된다.
"use client";

import React, { useId, useRef, useState } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import NumberInput from "@/components/NumberInput";
import MoneySlider from "@/components/pay/MoneySlider";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { readBack } from "@/lib/moneyWords";
import { likelyManwon, readWon } from "@/lib/parseMoney";
import { useRest } from "@/hooks/useRest";
import { nearestIndex, type PayScale } from "@/lib/payScale";
import "@/components/pay/pay.css";
import "../pay/looks.css";

interface MoneyInputProps {
 label: string;
 value: string;
 onValueChange: (value: string) => void;
 className?: string;
 /** 더하고 빼는 단추(만원) — 음수는 뺀다 */
 steps?: number[];
 /** 한 번에 넣는 단추 — 비과세액처럼 정해진 금액이 많은 칸 */
 presets?: { manwon: number; label: string }[];
 /** 막대의 눈금. 없으면 막대를 그리지 않는다 */
 scale?: PayScale;
 /** 막대를 읽어 줄 때 금액 뒤에 붙는 말 — "한 달에 약 357만원" */
 sliderHint?: string;
 /** 되읽는 금액 앞의 짧은 말 — "지난번 입력" */
 note?: string;
 /** 이 금액(원)보다 작으면 "만원" 단위로 적은 것인지 묻는다. 없으면 묻지 않는다 */
 leastLikely?: number;
 /** 키보드의 완료(Enter) */
 onEnter?: () => void;
 "aria-invalid"?: React.AriaAttributes["aria-invalid"];
 "aria-describedby"?: string;
}

const formatNumber = (num: number) => num.toLocaleString("ko-KR");
const parseNumber = (str: string) => Number(str.replace(/,/g, "")) || 0;

/** 원 → "6,000만원" · "약 417만원" · "5,000원" */
const inWords = (won: number) => (won <= 0 ? "" : won < 10_000 ? `${formatNumber(won)}원` : readBack(won, "원"));

/** 100 → "100만", 1000 → "1천만" */
const stepText = (manwon: number) => (manwon % 1000 ? `${manwon}만` : `${manwon / 1000}천만`);

const CHIP = "ms-button ms-button-secondary relative min-w-0 whitespace-nowrap px-0 text-[13px]";

export default function MoneyInput({
 label,
 value,
 onValueChange,
 className,
 steps = [-100, 100, 500, 1000],
 presets,
 scale,
 sliderHint,
 note,
 leastLikely,
 onEnter,
 "aria-invalid": ariaInvalid,
 "aria-describedby": ariaDescribedBy,
}: MoneyInputProps) {
 const inputId = useId();
 const field = useRef<HTMLInputElement>(null);
 const box = useRef<HTMLDivElement>(null);
 useRest(box);
 const enter = useRef(onEnter);
 enter.current = onEnter;
 // 누른 단추 위로 날아가는 글 — 누를 때마다 새로 그린다
 const [fly, setFly] = useState<{ step: number; run: number } | null>(null);
 const won = parseNumber(value);
 const guess = leastLikely === undefined ? null : likelyManwon(won, leastLikely);
 const words = inWords(won);
 const index = scale ? nearestIndex(scale, won / 10_000) : 0;

 const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
 const inputValue = e.target.value.replace(/[^0-9]/g, "");
 if (!inputValue) {
 onValueChange("0");
 return;
 }
 onValueChange(formatNumber(Number(inputValue)));
 };

 return (
 <div ref={box} className={cn("w-full", className)}>
 <div className="flex h-5 items-center justify-between gap-2 whitespace-nowrap">
 <label htmlFor={inputId} className="text-sm font-semibold text-foreground">
 {label}
 </label>
 {guess ? (
 // 글자를 치는 동안에는 뜨지 않게 조금 늦게 나타난다
 <button key={guess} type="button" data-ms-enter="new" onClick={() => onValueChange(formatNumber(guess))}
 className="-my-3 flex min-h-11 items-center rounded-lg px-1 text-[13px] font-bold text-link underline underline-offset-4 [animation-delay:450ms]">
 {formatManwonKorean(guess / 10_000)}으로 바꾸기
 </button>
 ) : words && (
 <span className="text-sm font-bold tabular-nums text-link">
 {note && <span className="mr-1.5 text-xs font-medium text-muted-foreground max-[359px]:hidden">{note}</span>}{words}
 </span>
 )}
 </div>

 <div className="relative mt-2">
 <NumberInput
 ref={field}
 id={inputId}
 type="text"
 value={value}
 onChange={handleChange}
 readText={readWon}
 manwonTo={leastLikely && leastLikely * 100}
 className="ms-field w-full pr-12 text-[clamp(1.75rem,6vw,3.25rem)] font-bold tabular-nums pay-max-343px-text-2xl"
 placeholder="0"
 inputMode="numeric"
 enterKeyHint="done"
 aria-label={label}
 aria-invalid={ariaInvalid}
 aria-describedby={ariaDescribedBy}
 // 칸을 떠나며 새로 읽은 금액이 화면에 반영된 다음에 계산한다
 onKeyDown={(event) => { if (event.key === "Enter" && !event.nativeEvent.isComposing && onEnter) { field.current?.blur(); setTimeout(() => enter.current?.()); } }}
 />
 {won > 0 && (
 <button type="button" aria-label="금액 지우기" onClick={() => { onValueChange("0"); field.current?.focus(); }}
 className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-muted-foreground">
 <X size={20} aria-hidden="true" />
 </button>
 )}
 </div>

 <div className="ms-big-two mt-2 grid auto-cols-fr grid-flow-col gap-1.5">
 {presets ? presets.map((preset) => (
 <button key={preset.manwon} type="button" aria-pressed={won === preset.manwon * 10_000}
 onClick={() => onValueChange(formatNumber(preset.manwon * 10_000))}
 className={cn(CHIP, "aria-pressed:border-primary aria-pressed:bg-primary pay-text-primary-foregroun")}>
 {preset.label}
 </button>
 )) : steps.map((step) => (
 <button key={step} type="button" disabled={step < 0 && won <= 0}
 onClick={() => { onValueChange(formatNumber(Math.max(0, won + step * 10_000))); setFly((last) => ({ step, run: (last?.run ?? 0) + 1 })); }}
 className={CHIP}
 aria-label={`${Math.abs(step)}만원 ${step < 0 ? "빼기" : "추가"}`}
 >
 {step < 0 ? "−" : "+"}{stepText(Math.abs(step))}
 {fly?.step === step && <span key={fly.run} aria-hidden="true" className="ms-fly motion-reduce:hidden" onAnimationEnd={() => setFly(null)}>{step < 0 ? "−" : "+"}{stepText(Math.abs(step))}</span>}
 </button>
 ))}
 </div>

 {scale && (
 <MoneySlider className="mt-1" scale={scale} index={index} label={`${label} 막대`} tip={words || "0원"}
 valueText={`${label} ${words || "0원"}${sliderHint ? `, ${sliderHint}` : ""}`}
 onIndex={(next) => onValueChange(formatNumber(scale.amounts[next] * 10_000))} />
 )}
 </div>
 );
}
