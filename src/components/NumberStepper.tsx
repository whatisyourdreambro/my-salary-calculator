"use client";

import { useId } from "react";
import Reels from "@/components/motion/Reels";

interface NumberStepperProps {
 label: string;
 value: number;
 onValueChange: (value: number) => void;
 min?: number;
 max?: number;
 unit: string;
}

export default function NumberStepper({
 label,
 value,
 onValueChange,
 min = 0,
 max,
 unit,
}: NumberStepperProps) {
 const labelId = useId();
 const handleDecrement = () => {
 const newValue = value - 1;
 if (newValue >= min) {
 onValueChange(newValue);
 }
 };

 const handleIncrement = () => {
 const newValue = value + 1;
 if (max === undefined || newValue <= max) {
 onValueChange(newValue);
 }
 };

 return (
 <div role="group" aria-labelledby={labelId}>
 <span id={labelId} className="break-keep text-sm font-medium text-muted-foreground">{label}</span>
 {/* 단추는 44px, 상자 높이는 종전과 같은 48px */}
 <div className="flex items-center justify-between p-0.5 mt-2 bg-secondary/50 rounded-lg">
 <button
 type="button"
 aria-label={`${label} 줄이기`}
 onClick={handleDecrement}
 disabled={value <= min}
 className="h-11 w-11 text-xl font-bold rounded-full hover:bg-secondary disabled:opacity-50 disabled:cursor-not-allowed"
 >
 −
 </button>
 <span aria-live="polite" className="flex items-baseline gap-1 font-bold text-lg tabular-nums">
 <Reels text={String(value)} /> {unit}
 </span>
 <button
 type="button"
 aria-label={`${label} 늘리기`}
 onClick={handleIncrement}
 disabled={max !== undefined && value >= max}
 className="h-11 w-11 text-xl font-bold rounded-full hover:bg-secondary disabled:opacity-50 disabled:cursor-not-allowed"
 >
 +
 </button>
 </div>
 </div>
 );
}
