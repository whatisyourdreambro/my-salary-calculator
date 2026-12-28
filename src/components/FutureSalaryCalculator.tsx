// src/components/FutureSalaryCalculator.tsx

"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
 calculateFutureSalary,
 calculatePathToGoal,
 SalaryEvent,
} from "@/lib/futureCalculator";
import { salaryStatIn } from "@/lib/salaryData";
import AnimatedNumber from "@/components/AnimatedNumber";
import { formatManwonKorean } from "@/lib/manwonFormat";
import CurrencyInput from "./CurrencyInput";
import {
 LineChart,
 Line,
 XAxis,
 YAxis,
 Tooltip,
 ResponsiveContainer,
 CartesianGrid,
} from "recharts";
import type { StoredFinancialData, StoredFutureSalaryData } from "@/app/types";
import NumberStepper from "./NumberStepper";
import { X } from "lucide-react";
import NumberInput from "@/components/NumberInput";
import "./pay/looks.css";

const formatNumber = (num: number) => num.toLocaleString('ko-KR');

// 직군·경력별 자료는 없어 국세청 전체 근로자 통계 하나만 비교선으로 쓴다. 통계의 해부터 입력한 상승률로 똑같이 올린 값이라 이름에 밝힌다.

type CalculatorMode = "predict" | "goal";

/** 선 색 — 가운데 연봉과 헷갈리지 않게 내 선만 굵은 파랑, 견줄 선은 점선 */
const MINE = "var(--pay-net)";
const AVERAGE = "hsl(var(--muted-foreground))";
const TOP = "var(--pay-tax)";
const inManwon = (value: number) => formatManwonKorean(Math.round(value));

export default function FutureSalaryCalculator() {
 const [mode, setMode] = useState<CalculatorMode>("predict");
 const router = useRouter();

 const [currentSalary, setCurrentSalary] = useState("50,000,000");
 const [years, setYears] = useState(10);

 const [baseRate, setBaseRate] = useState(5);
 const [events, setEvents] = useState<SalaryEvent[]>([]);

 const [targetSalary, setTargetSalary] = useState("100,000,000");

 const futureSalaries = useMemo(() => {
 if (mode === "predict") {
 const salary = Number(currentSalary.replace(/,/g, ""));
 return calculateFutureSalary(salary, years, baseRate, events, salaryStatIn(new Date().getFullYear(), baseRate));
 }
 return [];
 }, [mode, currentSalary, years, baseRate, events]);

 const careerPaths = useMemo(() => {
 if (mode === "goal") {
 const current = Number(currentSalary.replace(/,/g, ""));
 const target = Number(targetSalary.replace(/,/g, ""));
 return calculatePathToGoal(current, target, years);
 }
 return [];
 }, [mode, currentSalary, targetSalary, years]);

 const last = futureSalaries[futureSalaries.length - 1];

 const handleYearsChange = (newYearValue: number) => {
 const newYears = Math.max(1, Math.min(30, newYearValue));
 setYears(newYears);
 setEvents(events.filter((e) => e.yearIndex < newYears));
 };

 const handleSaveData = () => {
 if (mode !== "predict" || futureSalaries.length === 0) {
 alert("먼저 미래 연봉을 예측해주세요.");
 return;
 }

 const lastYearData = futureSalaries[futureSalaries.length - 1];
 const initialSalary = Number(currentSalary.replace(/,/g, ""));

 try {
 const existingDataJSON = localStorage.getItem("moneysalary-financial-data");
 const existingData: StoredFinancialData = existingDataJSON ? JSON.parse(existingDataJSON) : { lastUpdated: new Date().toISOString() };

 const futureDataToStore: StoredFutureSalaryData = {
 years: years,
 finalSalary: lastYearData.salary,
 totalIncrease: lastYearData.salary - initialSalary,
 };

 const updatedData: StoredFinancialData = { ...existingData, futureSalary: futureDataToStore, lastUpdated: new Date().toISOString() };

 localStorage.setItem("moneysalary-financial-data", JSON.stringify(updatedData));
 alert("미래 연봉 예측 정보가 대시보드에 저장되었습니다!");
 router.push("/dashboard");
 } catch (error) {
 console.error("Failed to save data to localStorage:", error);
 alert("데이터 저장에 실패했습니다.");
 }
 };

 const addEvent = () => {
 const existingYears = new Set(events.map((e) => e.yearIndex));
 if (events.length >= years) {
 alert("예상 기간보다 많은 이벤트를 추가할 수 없습니다.");
 return;
 }

 let newYearIndex = 0;
 while (existingYears.has(newYearIndex)) {
 newYearIndex++;
 if (newYearIndex >= years) {
 alert("더 이상 이벤트를 추가할 연차가 없습니다.");
 return;
 }
 }

 setEvents([...events, { yearIndex: newYearIndex, type: "promotion", value: 10 }]);
 };

 const updateEvent = (index: number, field: keyof SalaryEvent, value: string | number) => {
 const newEvents = [...events];
 const targetEvent = { ...newEvents[index] };

 if (field === "yearIndex") {
 const newYearIndex = Number(value);
 const isYearTaken = events.some((event, i) => i !== index && event.yearIndex === newYearIndex);
 if (isYearTaken) {
 alert("이미 해당 연차에 이벤트가 존재합니다.");
 return;
 }
 targetEvent.yearIndex = newYearIndex;
 } else if (field === "type") {
 const nextType = value as "promotion" | "job_change";
 // 유형이 바뀌면 값의 단위도 바뀐다(승진 % ↔ 이직 원). 종전에는 승진 10(%)이 이직 10원으로 남아 그해 연봉이
 // 10원이 되고 이후 해가 전부 무너졌다(2026-10-05 감사 code24-04) — 승진은 10%, 이직은 현재 연봉으로 초기화.
 if (nextType !== targetEvent.type) {
 targetEvent.value = nextType === "promotion" ? 10 : Number(currentSalary.replace(/,/g, "")) || 0;
 }
 targetEvent.type = nextType;
 } else if (field === "value") {
 targetEvent.value = Number(value);
 }

 newEvents[index] = targetEvent;
 setEvents(newEvents);
 };

 const removeEvent = (index: number) => {
 setEvents(events.filter((_, i) => i !== index));
 };

 const inputStyle = "w-full p-3 mt-1 bg-secondary/50 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition disabled:opacity-50";

 return (
 <div className="bg-card p-6 rounded-2xl shadow-lg border border-border">
 <div className="flex justify-center mb-8">
 <div className="flex bg-secondary rounded-lg p-1">
 <button
 type="button"
 aria-pressed={mode === "predict"}
 onClick={() => setMode("predict")}
 className={`flex-1 px-4 py-2 rounded-md text-sm font-semibold transition-all ${
 mode === "predict" ? "bg-background shadow-sm text-primary" : "text-muted-foreground pay-secondary-60"
 }`}
 >
 미래 연봉 예측
 </button>
 <button
 type="button"
 aria-pressed={mode === "goal"}
 onClick={() => setMode("goal")}
 className={`flex-1 px-4 py-2 rounded-md text-sm font-semibold transition-all ${
 mode === "goal" ? "bg-background shadow-sm text-primary" : "text-muted-foreground pay-secondary-60"
 }`}
 >
 목표 달성 경로
 </button>
 </div>
 </div>

 <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
 <div className="lg:col-span-2 space-y-6">
 <div className="p-4 border border-border rounded-lg">
 <h2 className="text-lg font-bold mb-4">공통 정보</h2>
 <div className="space-y-4">
 <CurrencyInput label="현재 연봉" value={currentSalary} onValueChange={setCurrentSalary} quickAmounts={[10000000, 1000000]} />
 <NumberStepper label="기간 (년)" value={years} onValueChange={handleYearsChange} min={1} max={30} unit="년" />
 </div>
 </div>

 {mode === "predict" && (
 <div className="p-4 border border-border rounded-lg">
 <h3 className="text-lg font-bold mb-4">예측 조건</h3>
 <div>
 <label htmlFor="future-rate" className="text-sm font-medium text-muted-foreground">기본 연봉 상승률 (%)</label>
 <NumberInput id="future-rate" type="number" inputMode="numeric" value={baseRate} onChange={(e) => setBaseRate(Number(e.target.value))} className={inputStyle} />
 </div>
 <h3 className="text-lg font-bold mt-4 mb-2">커리어 이벤트</h3>
 <div className="space-y-3 max-h-40 overflow-y-auto pr-2">
 {events.map((event, index) => (
 <div key={index} className="p-3 bg-secondary/50 rounded-lg space-y-2">
 <div className="flex justify-between items-center">
 <select aria-label={`이벤트 ${index + 1} 연차`} value={event.yearIndex} onChange={(e) => updateEvent(index, "yearIndex", Number(e.target.value))} className={`${inputStyle} !mt-0 !p-2`}>
 {Array.from({ length: years }, (_, i) => <option key={i} value={i}>{i + 1}년차</option>)}
 </select>
 <button type="button" aria-label={`이벤트 ${index + 1} 삭제`} onClick={() => removeEvent(index)} className="text-muted-foreground hover:text-destructive p-1">
 <X size={16} aria-hidden="true" />
 </button>
 </div>
 <div className="flex gap-2">
 <select aria-label={`이벤트 ${index + 1} 유형`} value={event.type} onChange={(e) => updateEvent(index, "type", e.target.value)} className={`${inputStyle} !mt-0 !p-2 w-1/2`}>
 <option value="promotion">승진</option>
 <option value="job_change">이직</option>
 </select>
 <div className="w-1/2 relative">
 <NumberInput aria-label={`이벤트 ${index + 1} ${event.type === "promotion" ? "인상률(%)" : "이직 연봉(원)"}`} type="number" inputMode="numeric" value={event.value} onChange={(e) => updateEvent(index, "value", e.target.value)} className={`${inputStyle} !mt-0 !p-2 h-full pr-8`} />
 <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">{event.type === "promotion" ? "%" : "원"}</span>
 </div>
 </div>
 </div>
 ))}
 </div>
 <button onClick={addEvent} className="w-full mt-4 p-2 bg-primary/10 text-primary font-semibold rounded-lg hover:bg-primary/20 transition">
 + 이벤트 추가
 </button>
 </div>
 )}

 {mode === "goal" && (
 <div className="p-4 border border-border rounded-lg">
 <h2 className="text-lg font-bold mb-4">목표 정보</h2>
 <CurrencyInput label="목표 연봉" value={targetSalary} onValueChange={setTargetSalary} quickAmounts={[100000000, 50000000]} />
 </div>
 )}
 </div>

 <div className="lg:col-span-3">
 <h2 className="text-2xl font-bold mb-4">
 {mode === "predict" ? "커리어 로드맵 시뮬레이션" : `연봉 ${formatNumber(Number(targetSalary.replace(/,/g, "")))}원 달성 경로`}
 </h2>

 {mode === "predict" && (
 <>
 {/* 답을 먼저 — 종전에는 표의 맨 아랫줄까지 내려야 보였다. 차트 안에 세 줄로 쌓이던 이름표를 밖으로 빼 그 높이를 쓴다 */}
 {last && (
 <p className="flex h-10 items-baseline gap-2 whitespace-nowrap">
 <span className="text-sm font-semibold text-muted-foreground"><AnimatedNumber value={years} />년 뒤</span>
 <b className="text-2xl font-black tracking-tight text-link"><AnimatedNumber value={last.salary / 10_000} format={inManwon} /></b>
 <span className="truncate text-sm font-semibold text-muted-foreground"><AnimatedNumber value={(last.salary - Number(currentSalary.replace(/,/g, ""))) / 10_000} format={(value) => `${value < 0 ? "−" : "+"}${inManwon(Math.abs(value))}`} /></span>
 </p>
 )}
 <p aria-hidden="true" className="mb-1 flex flex-wrap gap-x-4 gap-y-0.5 text-xs leading-5 text-muted-foreground">
 {[["나의 예상 연봉", MINE, "3px solid"], ["국세청 평균", AVERAGE, "2px dashed"], ["국세청 상위 10%", TOP, "2px dashed"]].map(([name, color, line]) => (
 <span key={name} className="flex items-center gap-1.5 whitespace-nowrap"><i className="w-5" style={{ borderTop: `${line} ${color}` }} />{name}</span>
 ))}
 </p>
 <ResponsiveContainer width="100%" height={212}>
 <LineChart data={futureSalaries} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
 <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
 <XAxis dataKey="year" />
 <YAxis tickFormatter={(value) => `${(value / 10000).toLocaleString('ko-KR')}만`} />
 <Tooltip formatter={(value: number, name: string) => [`${formatNumber(value)} 원`, name]} />
 <Line type="monotone" dataKey="salary" name="나의 예상 연봉" stroke={MINE} strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8 }} />
 <Line type="monotone" dataKey="marketAverage" name="국세청 평균(같은 상승률)" stroke={AVERAGE} strokeWidth={2} strokeDasharray="5 5" dot={false} />
 <Line type="monotone" dataKey="marketTop10" name="국세청 상위 10%(같은 상승률)" stroke={TOP} strokeWidth={2} strokeDasharray="5 5" dot={false} />
 </LineChart>
 </ResponsiveContainer>
 <div className="max-h-[25vh] overflow-y-auto mt-6">
 <table className="min-w-full text-sm">
 <thead className="sticky top-0 bg-card">
 <tr className="border-b border-border">
 <th className="p-2 text-left font-semibold">연도</th>
 <th className="p-2 text-right font-semibold">나의 예상 연봉</th>
 <th className="p-2 text-right font-semibold">상승액</th>
 </tr>
 </thead>
 <tbody>
 {futureSalaries.map((item) => (
 <tr key={item.year} className="border-t border-border">
 <td className="p-2 font-semibold">{item.year}년</td>
 <td className="p-2 text-right text-primary font-bold">{formatNumber(item.salary)} 원</td>
 <td className="p-2 text-right text-primary/80">{item.increaseAmount < 0 ? "- " : "+ "}{formatNumber(Math.abs(item.increaseAmount))} 원</td>
 </tr>
 ))}
 </tbody>
 </table>
 </div>
 <div className="mt-6">
 <button onClick={handleSaveData} className="w-full py-3 bg-primary text-primary-foreground font-bold rounded-lg hover:brightness-95 transition-all">
 대시보드에 저장
 </button>
 </div>
 </>
 )}

 {mode === "goal" && (
 <div className="space-y-6">
 {careerPaths.length > 0 ? (
 careerPaths.map((path) => (
 <div key={path.scenario} className="p-6 bg-secondary/50 rounded-lg border border-border">
 <h3 className="text-xl font-bold text-primary">{path.scenario}</h3>
 <p className="mt-2 text-muted-foreground">{path.description}</p>
 <div className="mt-4 space-y-2">
 {path.events.map((event) => (
 <div key={event.yearIndex} className="p-3 bg-card rounded-md border border-border">
 <p className="font-semibold">{event.yearIndex + 1}년차: {event.type === "promotion" ? "승진" : "이직"}</p>
 <p className="text-sm text-muted-foreground">
 {event.type === "promotion" ? `연봉 ${event.value}% 추가 상승` : `연봉 ${formatNumber(event.value)}원으로 점프`}
 </p>
 </div>
 ))}
 <div className="p-3 bg-card rounded-md border border-border">
 <p className="font-semibold">{path.scenario === "안정 성장형" ? "전체 기간 기본 인상률" : "이직 이후 기간"}</p>
 <p className="text-sm text-muted-foreground">연 평균 <span className="font-bold text-primary">{path.avgIncreaseRate}%</span>의 연봉 상승 필요</p>
 </div>
 </div>
 <div className="mt-4 p-4 bg-primary/10 rounded-lg">
 <h4 className="font-bold">⭐ 역량 제안</h4>
 <p className="text-sm mt-1 text-primary/90">
 {path.scenario === "안정 성장형" ? "성공적인 승진을 위해 프로젝트 관리, 팀 리더십 역량을 키워보세요." : "성공적인 이직을 위해 최신 기술 스택(AI, 클라우드)을 학습하고 포트폴리오를 준비하세요."}
 </p>
 </div>
 </div>
 ))
 ) : (
 <p className="text-center text-muted-foreground py-10">현실적인 경로를 찾을 수 없습니다. 목표를 재설정해주세요.</p>
 )}
 </div>
 )}
 </div>
 </div>
 </div>
 );
}
