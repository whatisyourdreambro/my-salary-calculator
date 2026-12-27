"use client";
import { useState, useMemo } from "react";
import { TrendingUp } from "lucide-react";
import { CalcResultAd } from "@/components/AdPlacement";
import AnswerHead from "@/components/calc/AnswerHead";
import Slider from "@/components/calc/Slider";
import WonField from "@/components/calc/WonField";
import { SplitBar } from "@/components/motion/Meter";
import { digits, grouped } from "@/lib/moneyWords";
import { compoundDisplayRatios } from "@/lib/compoundDisplay";
import { fill } from "@/components/motion/Meter";
const fmt = (n: number) => Math.round(n).toLocaleString("ko-KR");

export default function CompoundCalculatorPage() {
 const [principal, setPrincipal] = useState(10_000_000);
 const [monthly, setMonthly] = useState(500_000);
 const [rate, setRate] = useState(7);
 const [years, setYears] = useState(20);

 const r = useMemo(() => {
 const monthlyRate = rate / 100 / 12;
 const months = years * 12;
 let balance = principal;
 const data: {year: number; balance: number; principal: number; interest: number}[] = [];
 let totalPrincipal = principal;
 for (let m = 1; m <= months; m++) {
 balance = balance * (1 + monthlyRate) + monthly;
 totalPrincipal += monthly;
 if (m % 12 === 0) {
 data.push({ year: m / 12, balance: Math.round(balance), principal: Math.round(totalPrincipal), interest: Math.round(balance - totalPrincipal) });
 }
 }
 return { finalBalance: Math.round(balance), totalPrincipal: Math.round(totalPrincipal), totalInterest: Math.round(balance - totalPrincipal), data };
 }, [principal, monthly, rate, years]);

 const barMax = Math.max(1, r.data.length > 0 ? r.data[r.data.length - 1].balance : 0);
 const ratios = compoundDisplayRatios(r.finalBalance, r.totalPrincipal, r.totalInterest);

 return (
 <main className="min-h-screen bg-white pb-24 pt-28 px-4 font-sans">
 <div className="max-w-3xl mx-auto">
 <div className="text-center mb-12 pb-10 border-b border-canvas">
 <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs font-black px-4 py-2 rounded-sm uppercase tracking-widest mb-6"><TrendingUp size={14} /> 복리 시뮬레이션</div>
 <h1 className="text-4xl font-black text-navy tracking-tight mb-3">복리 계산기</h1>
 <p className="text-faint-blue font-medium">원금 + 월 적립 + 복리 수익률로 미래 자산을 계산합니다</p>
 </div>

 <div className="bg-white border border-canvas rounded-2xl p-6 sm:p-8 mb-6 shadow-sm space-y-5">
 <div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
 <div>
 <WonField id="compound-principal" label="초기 투자금 (원)" value={grouped(principal)} onChange={(v) => setPrincipal(digits(v))} max={500_000_000} step={5_000_000} />
 </div>
 <div>
 <WonField id="compound-monthly" label="월 적립금 (원)" value={grouped(monthly)} onChange={(v) => setMonthly(digits(v))} max={5_000_000} step={50_000} />
 </div>
 </div>
 <div className="grid grid-cols-2 gap-4">
 <div>
 <p className="flex items-baseline justify-between text-[13px] font-bold text-muted-blue">연 수익률<b className="text-lg font-black tabular-nums text-navy">{rate}%</b></p>
 <Slider label="연 수익률" value={rate} min={1} max={20} step={0.5} text={`${rate}%`} onChange={setRate} />
 </div>
 <div>
 <p className="flex items-baseline justify-between text-[13px] font-bold text-muted-blue">투자 기간<b className="text-lg font-black tabular-nums text-navy">{years}년</b></p>
 <Slider label="투자 기간" value={years} min={1} max={40} step={1} text={`${years}년`} onChange={setYears} />
 </div>
 </div>
 </div>

 <div className="rounded-2xl overflow-hidden border border-primary shadow-lg mb-6">
 <AnswerHead id="compound-final" label={`${years}년 후 최종 자산`} live={`${years}년 후`} text={`${fmt(r.finalBalance)}원`} sub={ratios.multiplier === null ? "투자금을 넣어 보세요" : `넣은 돈의 ${ratios.multiplier.toFixed(2)}배`} />
 <div className="bg-white p-5 sm:p-6">
 <SplitBar pour className="mb-3 h-4" parts={[{ label: "총 납입원금", value: r.totalPrincipal, color: "var(--pay-pension)" }, { label: "이자·수익", value: r.totalInterest, color: "var(--pay-net)" }]} />
 <dl className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-[13px]">
 {([["총 납입원금", r.totalPrincipal, ratios.principalPercent, "var(--pay-pension)"], ["이자·수익", r.totalInterest, ratios.interestPercent, "var(--pay-net)"]] as const).map(([label, value, percent, color]) => (
 <div key={label}><dt className="flex items-center gap-1.5 text-muted-blue"><i aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: color }} />{label} {percent.toFixed(1)}%</dt><dd className="font-black tabular-nums text-navy">{fmt(value)}원</dd></div>
 ))}
 </dl>
 {r.totalPrincipal === 0 && <p className="mt-3 text-sm text-faint-blue">투자금이 0원이므로 수익 배율은 계산하지 않습니다. 초기 투자금이나 월 적립금을 입력해보세요.</p>}
 </div>
 </div>

 {/* 결과 직후 광고 */}
 <CalcResultAd />

 {/* Year Table */}
 <div className="border border-canvas rounded-2xl overflow-hidden mb-8">
 <div className="bg-canvas px-6 py-4 border-b border-canvas flex justify-between">
 <h3 className="font-black text-navy text-sm">연도별 자산 시뮬레이션</h3>
 </div>
 <div className="divide-y divide-canvas max-h-64 overflow-y-auto">
 {r.data.map(d => (
 <div key={d.year} className="flex items-center gap-4 px-6 py-3">
 <span className="text-xs font-bold text-faint-blue w-12">{d.year}년</span>
 <div className="flex-1">
 <div className="h-2 bg-canvas-dark rounded-full overflow-hidden">
 <div className="ms-fill h-full bg-primary rounded-full" data-ms-bar="" style={fill(d.balance / barMax)} />
 </div>
 </div>
 <span className="text-xs font-black text-navy w-28 text-right">{fmt(d.balance)}원</span>
 </div>
 ))}
 </div>
 </div>
 </div>
 </main>
 );
}
