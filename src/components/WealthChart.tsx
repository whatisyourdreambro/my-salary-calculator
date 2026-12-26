// src/components/WealthChart.tsx

"use client";

import React, { useState, useMemo, useId } from "react";
import {
 AreaChart,
 Area,
 XAxis,
 YAxis,
 CartesianGrid,
 Tooltip,
 ResponsiveContainer,
 ReferenceLine,
} from "recharts";
import { calculateWealthProjection } from "@/lib/wealthCalculator";
import AnimatedNumber from "@/components/AnimatedNumber";
import MoneySlider from "@/components/pay/MoneySlider";
import type { PayScale } from "@/lib/payScale";
import { TrendingUp, Target } from "lucide-react";

const steps = (from: number, to: number, step: number): PayScale => ({ amounts: Array.from({ length: (to - from) / step + 1 }, (_, i) => from + i * step), ticks: [] });
const SAVINGS = steps(0, 100, 5);
const RETURNS = steps(1, 20, 1);
const COLORS = { growth: "var(--pay-net)", simple: "hsl(var(--muted-foreground))" };

/** 이름과 값 한 줄 + 44px 막대. 종전 막대는 높이가 8px 이라 손가락으로 잡기 어려웠다 */
function Slide({ label, unit, scale, value, onChange }: { label: string; unit: string; scale: PayScale; value: number; onChange: (value: number) => void }) {
 return (
 <div>
 <div className="flex justify-between">
 <span className="text-sm font-bold text-muted-blue">{label}</span>
 <span className="text-sm font-bold tabular-nums text-link">{value}{unit}</span>
 </div>
 <MoneySlider scale={scale} index={Math.max(0, scale.amounts.indexOf(value))} label={`${label} 막대`} tip={`${value}${unit}`} valueText={`${label} ${value}${unit}`} onIndex={(index) => onChange(scale.amounts[index])} />
 </div>
 );
}

interface WealthChartProps {
 monthlyNetSalary: number;
}

// 1억 미만은 만원 단위 정수로 — 종전 (value / 10000).toLocaleString() 은 소수 셋째 자리까지 남겨
// '월 19.322만원씩'·'2,142.928만' 처럼 읽혔다 (2026-11-15 N2-components-03, components-b05-F01).
// 문턱은 반올림한 만원 값으로 본다 — 99,995,000~99,999,999원이 '10,000만' 이 아니라 '1.0억' 이 되게.
export const formatKRW = (value: number) => {
 const man = Math.round(value / 10000);
 if (man >= 10000) return `${(value / 100000000).toFixed(1)}억`;
 return `${man.toLocaleString('ko-KR')}만`;
};

interface MungGoalMarkerProps {
 viewBox: { x: number; y: number };
}

// Custom Mung Marker for the Goal
const MungGoalMarker = (props: MungGoalMarkerProps) => {
 const { viewBox } = props;
 return (
 <svg
 x={viewBox.x - 20}
 y={viewBox.y - 45}
 width="40"
 height="40"
 viewBox="0 0 100 100"
 >
 <circle cx="50" cy="50" r="45" fill="#FFD700" stroke="#b57642" strokeWidth="2" />
 <text x="50" y="65" fontSize="40" textAnchor="middle">🏆</text>
 </svg>
 );
};

export default function WealthChart({ monthlyNetSalary }: WealthChartProps) {
 const fieldId = useId();
 const [savingsRate, setSavingsRate] = useState(50); // %
 const [annualReturn, setAnnualReturn] = useState(8); // %
 const [fireGoal, setFireGoal] = useState(1000000000); // Default 10억 (1 Billion KRW)

 const monthlySavings = (monthlyNetSalary * savingsRate) / 100;
 
 const data = useMemo(() => {
 return calculateWealthProjection(monthlySavings, annualReturn / 100, 30, 30);
 }, [monthlySavings, annualReturn]);

 // Find the year we hit the FIRE goal
 const fireYear = data.find((d) => d.compoundGrowth >= fireGoal);

 return (
 <div className="bg-white p-6 rounded-2xl border border-canvas shadow-xl space-y-8">
 <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
 <div>
 {/* md:whitespace-nowrap (n2 수리) — 부제가 만원 정수로 짧아지자 md 이상 가로 줄에서 왼쪽 묶음이 덜 넓어져 제목이 두 줄로 접혔다
     (홈 1010~1033px·/calc/2026-year 1013px 이상 결과 화면, 아래 광고 +32px, n2 스윕 B). 제목을 한 줄로 두면 왼쪽 묶음의 최소 폭이
     제목 폭이 되어 줄어든 몫은 목표 배지가 맡는다. md 미만(세로 쌓기)은 그대로 */}
 <h2 className="text-2xl font-bold text-foreground flex items-center gap-2 md:whitespace-nowrap">
 <TrendingUp /> 자산 성장 시뮬레이션
 </h2>
 <p className="text-faint-blue text-sm">월 <AnimatedNumber value={monthlySavings} format={formatKRW} suffix="원씩" /> 투자하면 미래의 내 자산은?</p>
 </div>
 <div className="flex items-center gap-2 bg-canvas px-4 py-2 rounded-xl border border-electric">
 <Target className="text-electric" size={20} />
 <span className="text-sm font-semibold text-link">목표: <AnimatedNumber value={fireGoal} format={formatKRW} suffix="원" /></span>
 </div>
 </div>

 {/* Sliders Area */}
 <div data-ms-live="" className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-2">
 <Slide label="저축률" unit="%" scale={SAVINGS} value={savingsRate} onChange={setSavingsRate} />
 <Slide label="기대 수익률 (연)" unit="%" scale={RETURNS} value={annualReturn} onChange={setAnnualReturn} />

 <div className="space-y-3">
 <div className="flex justify-between">
 <label htmlFor={`${fieldId}-goal`} className="text-sm font-bold text-muted-blue">은퇴 목표액</label>
 <span className="text-sm font-bold text-link bg-secondary px-2 rounded">{formatKRW(fireGoal)}</span>
 </div>
 <select id={`${fieldId}-goal`}
 className="w-full p-2 bg-canvas border border-canvas rounded-lg text-sm font-semibold"
 value={fireGoal}
 onChange={(e) => setFireGoal(Number(e.target.value))}
 >
 <option value={500000000}>5억 (반파이어)</option>
 <option value={1000000000}>10억 (국민 목표)</option>
 <option value={2000000000}>20억 (여유로운 삶)</option>
 <option value={5000000000}>50억 (부자의 상징)</option>
 <option value={10000000000}>100억 (꿈의 목표)</option>
 </select>
 </div>
 </div>

 {/* Chart — 막대가 커진 만큼 그래프를 낮췄다(합친 높이는 종전 이하) */}
 <div className="relative h-[310px] w-full">
 {/* 답을 글로도 — 트로피가 왼쪽에 서는 해에는 오른쪽 위로 비킨다 */}
 <p className={`pointer-events-none absolute top-0 z-10 leading-tight ${fireYear && fireYear.year < 16 ? "right-2 text-right" : "left-2"}`}>
 <span className="block text-xs font-semibold text-muted-foreground">30년 뒤</span>
 <b className="whitespace-nowrap text-2xl font-black tracking-tight text-link"><AnimatedNumber value={data[data.length - 1].compoundGrowth} format={formatKRW} suffix="원" /></b>
 </p>
 <ResponsiveContainer width="100%" height="100%">
 <AreaChart data={data} margin={{ top: 56, right: 30, left: 0, bottom: 14 }}>
 <defs>
 <linearGradient id="colorGrowth" x1="0" y1="0" x2="0" y2="1">
 <stop offset="5%" stopColor={COLORS.growth} stopOpacity={0.28} />
 <stop offset="95%" stopColor={COLORS.growth} stopOpacity={0} />
 </linearGradient>
 <linearGradient id="colorSimple" x1="0" y1="0" x2="0" y2="1">
 <stop offset="5%" stopColor={COLORS.simple} stopOpacity={0.2} />
 <stop offset="95%" stopColor={COLORS.simple} stopOpacity={0} />
 </linearGradient>
 </defs>
 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
 <XAxis 
 dataKey="year" 
 axisLine={false} 
 tickLine={false} 
 tick={{ fontSize: 12, fill: '#7A9AB5' }}
 label={{ value: '경과 연수', position: 'insideBottom', offset: -5, fontSize: 12 }}
 />
 <YAxis 
 axisLine={false} 
 tickLine={false} 
 tick={{ fontSize: 12, fill: '#7A9AB5' }}
 tickFormatter={formatKRW}
 />
 <Tooltip 
 content={({ active, payload, label }) => {
 if (active && payload && payload.length) {
 return (
 <div className="bg-white p-4 border border-canvas shadow-xl rounded-xl">
 <p className="font-bold text-navy mb-2">{label}년 후</p>
 <div className="space-y-1">
 <p className="text-sm text-electric flex justify-between gap-4">
 <span>단순 저축:</span> 
 <span className="font-bold">{formatKRW(payload[0].value as number)}원</span>
 </p>
 <p className="text-sm text-primary flex justify-between gap-4">
 <span>복리 성장:</span> 
 <span className="font-bold">{formatKRW(payload[1].value as number)}원</span>
 </p>
 </div>
 </div>
 );
 }
 return null;
 }}
 />
 <Area
 type="monotone"
 dataKey="simpleSavings"
 stroke={COLORS.simple}
 strokeWidth={2}
 fillOpacity={1}
 fill="url(#colorSimple)"
 name="단순 저축"
 animationDuration={600}
 />
 <Area
 type="monotone"
 dataKey="compoundGrowth"
 stroke={COLORS.growth}
 strokeWidth={4}
 fillOpacity={1}
 fill="url(#colorGrowth)"
 name="복리 성장"
 animationDuration={600}
 />
 
 {/* Fire Goal Reference Line */}
 {fireYear && (
 <ReferenceLine 
 x={fireYear.year} 
 stroke="#FFD700" 
 strokeDasharray="5 5"
 label={({ viewBox }) => (
 <g>
 <MungGoalMarker viewBox={viewBox} />
 {/* 늦게 닿는 해에는 글을 선 왼쪽에 — 오른쪽은 가파른 곡선이 지나가 겹친다 */}
 <text 
 x={viewBox.x + (fireYear.year < 12 ? 6 : -6)} 
 y={viewBox.y + 20} 
 textAnchor={fireYear.year < 12 ? "start" : "end"}
 fill="#b57642" 
 fontSize="12" 
 fontWeight="bold"
 >
 {fireYear.year}년 뒤 달성!
 </text>
 </g>
 )}
 />
 )}
 </AreaChart>
 </ResponsiveContainer>
 </div>

 <div className="bg-primary/5 rounded-xl p-4 flex gap-3 items-start border border-primary">
 <div className="text-2xl">💡</div>
 <div>
 <h4 className="font-bold text-primary text-sm">자산 성장 팁</h4>
 {/* 나이는 묻지 않으므로(계산은 30세 출발 가정) '{n}세에' 대신 차트 기준선과 같은 '{n}년 뒤' — 낱말마다 종전 이하
 ('{나이}세에'→'{n}년', '목표액'→'뒤', '거대해집니다!'→'커집니다!'; 낱말 수가 같아 keep-all 줄바꿈에서도 줄이 늘 수 없다.
 목표액은 위 '목표: …원' 배지가 말한다; 2026-11-15 N2-components-03, components-b05-M01) */}
 <p className="text-primary text-xs mt-1 leading-relaxed">
 {fireYear
 ? `현재 저축과 수익률을 유지하면 ${fireYear.year}년 뒤 ${formatKRW(fireGoal)}원을 달성합니다. 복리의 힘은 시간이 지날수록 커집니다!`
 : `목표액에 도달하기 위해 저축률을 높이거나 투자 수익률을 개선해보세요. 일찍 시작할수록 유리합니다.`}
 </p>
 </div>
 </div>
 </div>
 );
}
