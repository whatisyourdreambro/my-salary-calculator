"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import AnimatedNumber from "@/components/AnimatedNumber";
import StepRow from "@/components/pay/StepRow";
import CurrencyInput from "./CurrencyInput";
import { calculateNetSalary } from "@/lib/calculator";
import type { CalculationResult } from "@/lib/calculator";
import { CURRENT_RATE_LABELS, CURRENT_RATES_YEAR, type RateYear } from "@/config/currentRates";
import { Download, HelpCircle, Info, Maximize2, Minimize2 } from "lucide-react";
import "@/components/pay/pay.css";

const parseNumber = (str: string) => Number(str.replace(/,/g, ""));

// 예시 명세서의 귀속월·지급일 — 계산에 쓰는 요율 연도와 같은 해로 둔다(저장되는 이미지에도 그대로 들어간다).
const SAMPLE_PAY_MONTH: Record<RateYear, { month: string; payDate: string }> = {
 2026: { month: "2026년 11월분", payDate: "2026.11.25" },
 2027: { month: "2027년 1월분", payDate: "2027.01.25" },
};

const PAPER_WIDTH = 600;

const DeductionItem = ({ label, amount, tooltip }: { label: string; amount: number; tooltip: string }) => (
 <div className="flex justify-between items-center py-2 border-b border-dashed border-canvas last:border-0 group relative">
 <div className="flex items-center gap-1">
 <span className="text-muted-blue">{label}</span>
 <div className="relative">
 <HelpCircle className="w-3 h-3 text-faint-blue cursor-help opacity-0 group-hover:opacity-100 transition-opacity" />
 <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 w-48 p-2 bg-electric text-white text-xs rounded shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none z-50 transition-opacity">
 {tooltip}
 </div>
 </div>
 </div>
 <span className="font-medium"><AnimatedNumber value={amount} /></span>
 </div>
);

export default function PayStubGenerator() {
 const [salaryInput, setSalaryInput] = useState("50,000,000");
 const [nonTaxableInput, setNonTaxableInput] = useState("200,000");
 const [dependents, setDependents] = useState(1);
 const payStubRef = useRef<HTMLDivElement>(null);
 const [large, setLarge] = useState(false);
 const deskRef = useRef<HTMLDivElement>(null);
 const paperRef = useRef<HTMLDivElement>(null);

 // 명세서는 600px 종이다. 좁은 화면에서는 가운데만 보여 옆으로 밀어야 했다 → 칸 폭에 맞춰 종이째 줄인다(저장할 때는 원래 크기)
 useEffect(() => {
 const desk = deskRef.current;
 const paper = paperRef.current;
 if (!desk || !paper || typeof ResizeObserver === "undefined") return;
 const observer = new ResizeObserver(([entry]) => { paper.style.setProperty("zoom", String(large ? 1 : Math.min(1, entry.contentRect.width / PAPER_WIDTH))); });
 observer.observe(desk);
 return () => observer.disconnect();
 }, [large]);

 const result: CalculationResult = useMemo(() => {
 const annualSalary = parseNumber(salaryInput);
 const nonTaxable = parseNumber(nonTaxableInput) * 12; // Monthly input to annual

 return calculateNetSalary(annualSalary, nonTaxable, dependents, 0, {
 isSmeYouth: false,
 disabledDependents: 0,
 seniorDependents: 0,
 });
 }, [salaryInput, nonTaxableInput, dependents]);

 const monthlyGross = Math.round(parseNumber(salaryInput) / 12);
 // 비과세액이 월급보다 크면 월급까지만 — 기본급이 음수로 찍히지 않게 한다(계산 엔진과 같은 기준).
 const monthlyNonTaxable = Math.min(monthlyGross, parseNumber(nonTaxableInput));
 const monthlyTaxable = monthlyGross - monthlyNonTaxable;

 const handleDownload = async () => {
 const element = payStubRef.current;
 const paper = paperRef.current;
 if (!element || !paper) return;
 const zoom = paper.style.getPropertyValue("zoom");
 paper.style.setProperty("zoom", "1");

 const { default: html2canvas } = await import("@/lib/captureElement");
 html2canvas(element, {
 backgroundColor: null,
 scale: 2,
 useCORS: true,
 logging: false,
 }).then((canvas) => {
 const link = document.createElement("a");
 link.download = `급여명세서_${salaryInput}원_Moneysalary.png`;
 link.href = canvas.toDataURL("image/png");
 link.click();
 }).finally(() => { paper.style.setProperty("zoom", zoom); });
 };

 return (
 <div className="w-full max-w-6xl mx-auto space-y-8">
 <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
 {/* Input Section */}
 <div className="lg:col-span-4 space-y-6">
 <div className="bg-card p-6 rounded-2xl border border-border shadow-sm">
 <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
 <Info className="w-5 h-5 text-primary" />
 급여 정보 입력
 </h2>
 <div className="space-y-6">
 <CurrencyInput
 label="세전 연봉"
 value={salaryInput}
 onValueChange={setSalaryInput}
 quickAmounts={[10000000, 5000000, 1000000]}
 />
 <CurrencyInput
 label="월 비과세액 (식대 등)"
 value={nonTaxableInput}
 onValueChange={setNonTaxableInput}
 quickAmounts={[100000, 200000]}
 />
 <StepRow label="부양가족 수 (본인 포함)" name="부양가족 수" value={dependents} min={1} max={11} onChange={setDependents} />

 <button
 type="button"
 onClick={handleDownload}
 className="w-full py-4 bg-primary text-primary-foreground font-bold rounded-xl hover:bg-primary/90 transition-all shadow-lg shadow-primary/25 flex items-center justify-center gap-2"
 >
 <Download className="w-5 h-5" />
 명세서 이미지 저장
 </button>
 </div>
 </div>

 <div className="bg-canvas p-4 rounded-xl text-sm text-electric leading-relaxed">
 💡 <strong>Tip:</strong> 비과세액이 높을수록 세금이 줄어들어 실수령액이 늘어납니다. 식대(월 20만원), 자가운전보조금(월 20만원) 등이 대표적입니다.
 </div>
 </div>

 {/* Pay Stub Preview Section */}
 <div className="lg:col-span-8 bg-secondary/50 p-4 sm:p-8 rounded-3xl border border-border">
 <div ref={deskRef} className={large ? "overflow-x-auto" : "flex justify-center overflow-hidden"}>
 <div ref={paperRef}>
 <div
 ref={payStubRef}
 className="w-[600px] min-w-[600px] bg-white text-navy p-8 shadow-2xl relative overflow-hidden"
 style={{ fontFamily: "var(--font-pretendard)" }}
 >
 {/* Watermark */}
 <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none select-none">
 <span className="text-9xl font-black rotate-[-30deg]">MONEYSALARY</span>
 </div>

 {/* Header */}
 <div className="border-b-2 border-canvas pb-4 mb-6 flex justify-between items-end">
 <div>
 <h2 className="text-3xl font-black tracking-widest text-navy">급여명세서</h2>
 <p className="text-xs text-faint-blue mt-1">예시 양식 (PAY STUB SAMPLE)</p>
 </div>
 <div className="text-right">
 {/* 귀속월과 지급일의 연도가 어긋나 있었다(2026년 11월분 vs 2025.11.25).
     지금은 SAMPLE_PAY_MONTH 한 곳에서 둘 다 정한다. 이 DOM 이 html2canvas 로 캡처돼 다운로드 이미지에도 그대로 들어간다. */}
 <p className="font-bold text-lg">{SAMPLE_PAY_MONTH[CURRENT_RATES_YEAR].month}</p>
 <p className="text-sm text-muted-blue">지급일: {SAMPLE_PAY_MONTH[CURRENT_RATES_YEAR].payDate}</p>
 </div>
 </div>

 {/* User Info Grid */}
 <div className="grid grid-cols-2 gap-x-8 gap-y-2 mb-6 text-sm border border-canvas bg-canvas p-4 rounded-lg">
 <div className="flex justify-between">
 <span className="text-faint-blue">사원번호</span>
 <span className="font-bold">2025001</span>
 </div>
 <div className="flex justify-between">
 <span className="text-faint-blue">성명</span>
 <span className="font-bold">김머니</span>
 </div>
 <div className="flex justify-between">
 <span className="text-faint-blue">부서</span>
 <span className="font-bold">재무기획팀</span>
 </div>
 <div className="flex justify-between">
 <span className="text-faint-blue">직위</span>
 <span className="font-bold">책임</span>
 </div>
 </div>

 {/* Main Content Grid */}
 <div className="grid grid-cols-2 gap-8 mb-6">
 {/* Income Section */}
 <div>
 <h3 className="font-bold border-b-2 border-canvas pb-2 mb-3 flex justify-between items-center">
 지급 내역 <span className="text-xs font-normal text-faint-blue">(Income)</span>
 </h3>
 <div className="space-y-1 text-sm">
 <div className="flex justify-between py-2 border-b border-dashed border-canvas">
 <span className="text-muted-blue">기본급</span>
 <span className="font-medium"><AnimatedNumber value={monthlyTaxable} /></span>
 </div>
 <div className="flex justify-between py-2 border-b border-dashed border-canvas">
 <span className="text-muted-blue">비과세 수당</span>
 <span className="font-medium"><AnimatedNumber value={monthlyNonTaxable} /></span>
 </div>
 <div className="flex justify-between py-2 border-b border-dashed border-canvas">
 <span className="text-muted-blue">직책수당</span>
 <span className="font-medium">0</span>
 </div>
 <div className="flex justify-between py-2 border-b border-dashed border-canvas">
 <span className="text-muted-blue">식대</span>
 <span className="font-medium">0</span>
 </div>
 </div>
 <div className="mt-4 pt-2 border-t border-canvas flex justify-between font-bold text-electric">
 <span>지급 총액</span>
 <span><AnimatedNumber value={monthlyGross} /></span>
 </div>
 </div>

 {/* Deduction Section */}
 <div>
 <h3 className="font-bold border-b-2 border-canvas pb-2 mb-3 flex justify-between items-center">
 공제 내역 <span className="text-xs font-normal text-faint-blue">(Deduction)</span>
 </h3>
 <div className="space-y-1 text-sm">
 <DeductionItem label="국민연금" amount={result.pension} tooltip={`월 소득의 ${CURRENT_RATE_LABELS.pension} (상한액 적용)`} />
 <DeductionItem label="건강보험" amount={result.health} tooltip={`월 소득의 ${CURRENT_RATE_LABELS.health}`} />
 <DeductionItem label="장기요양" amount={result.longTermCare} tooltip={`건강보험료의 ${CURRENT_RATE_LABELS.ltcRatio}`} />
 <DeductionItem label="고용보험" amount={result.employment} tooltip={`월 소득의 ${CURRENT_RATE_LABELS.employment}`} />
 <DeductionItem label="소득세" amount={result.incomeTax} tooltip="간이세액표 기준" />
 <DeductionItem label="지방소득세" amount={result.localTax} tooltip="소득세의 10%" />
 </div>
 <div className="mt-4 pt-2 border-t border-canvas flex justify-between font-bold text-electric">
 <span>공제 총액</span>
 <span><AnimatedNumber value={result.totalDeduction} /></span>
 </div>
 </div>
 </div>

 {/* Net Pay Section */}
 {/* 파란 바탕 위에 밝은 띠를 덮어 두어 왼쪽 글이 흰색으로 묻혀 있었다(2026-12-27) — 밝은 띠만 남긴다 */}
 <div className="bg-canvas p-6 rounded-xl flex justify-between items-center">
 <div>
 <p className="text-muted-blue font-semibold text-sm mb-1">실 수령액 (Net Pay)</p>
 <p className="text-xs text-faint-blue">귀하의 노고에 감사드립니다.</p>
 </div>
 <div className="text-right">
 <span className="text-3xl font-black tracking-tight text-primary">
 <AnimatedNumber value={result.monthlyNet} ms={760} />
 </span>
 <span className="text-lg font-medium ml-1 text-faint-blue">원</span>
 </div>
 </div>

 {/* Footer & Stamp */}
 <div className="mt-8 flex justify-between items-end relative">
 <div className="text-xs text-faint-blue">
 <p>moneysalary.com에서 만든 예시</p>
 <p>본 명세서는 참고용이며 법적 효력이 없습니다.</p>
 </div>
 <div className="flex flex-col items-center relative">
 <span className="font-sans font-bold text-lg text-navy mb-2 z-10">머니샐러리 (예시)</span>
 <div className="relative">
 <div data-ms-enter="stamp" className="w-16 h-16 border-4 border-canvas rounded-full flex items-center justify-center opacity-80 rotate-[-15deg]">
 <span className="text-electric font-sans font-black text-sm">머니<br />샐러리<br />인</span>
 </div>
 </div>
 </div>
 </div>
 </div>
 </div>
 </div>
 {/* 600px 종이가 그대로 들어가는 폭에서는 필요 없다 */}
 <button type="button" aria-pressed={large} onClick={() => setLarge(!large)} className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-card text-sm font-bold text-foreground min-[712px]:hidden">
 {large ? <Minimize2 size={16} aria-hidden="true" /> : <Maximize2 size={16} aria-hidden="true" />}
 {large ? "한눈에 보기" : "크게 보기"}
 </button>
 </div>
 </div>
 </div>
 );
}