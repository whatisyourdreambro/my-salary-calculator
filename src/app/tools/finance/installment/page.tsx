"use client";
import { useState, useMemo } from "react";
import { CreditCard } from "lucide-react";
import { CalcResultAd } from "@/components/AdPlacement";
import NumberInput from "@/components/NumberInput";
import AnimatedNumber from "@/components/AnimatedNumber";
import { fitFigure } from "@/lib/fitFigure";
const fmt = (n: number) => Math.round(n).toLocaleString("ko-KR");

export default function InstallmentPage() {
 const [principal, setPrincipal] = useState(2_000_000);
 const [months, setMonths] = useState(12);
 const [annualRate, setAnnualRate] = useState(15.9);

 const r = useMemo(() => {
 if (!Number.isFinite(principal) || principal < 0 || !Number.isFinite(annualRate) || annualRate < 0
   || !Number.isInteger(months) || months < 1) return null;
 const r = annualRate / 100 / 12;
 if (r === 0) {
 return { monthly: principal / months, totalPayment: principal, totalInterest: 0 };
 }
 // Keep precision until display so rounded monthly estimates do not alter the principal.
 const monthly = -principal * r / Math.expm1(-months * Math.log1p(r));
 const totalPayment = Math.round(monthly * months);
 if (![monthly, totalPayment].every(Number.isFinite)) return null;
 return { monthly, totalPayment, totalInterest: Math.max(0, totalPayment - principal) };
 }, [principal, months, annualRate]);

 const presets = [
 { label: "신용카드 무이자", months: 3, rate: 0 },
 { label: "카드론", months: 12, rate: 15.9 },
 { label: "신용대출", months: 36, rate: 6.5 },
 { label: "자동차 할부", months: 60, rate: 4.5 },
 ];

 return (
 <main className="min-h-screen bg-white pb-24 pt-28 px-4 font-sans">
 <div className="max-w-3xl mx-auto">
 <div className="text-center mb-12 pb-10 border-b border-canvas">
 <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs font-black px-4 py-2 rounded-sm uppercase tracking-widest mb-6"><CreditCard size={14} /></div>
 <h1 className="text-4xl font-black text-navy tracking-tight mb-3">할부 이자 계산기</h1>
 <p className="text-faint-blue font-medium">월 납부액과 총 이자를 즉시 계산합니다</p>
 </div>

 {/* 페이지 끝 배치는 tools/layout 하단 InArticleAd와 연속 광고가 되어 금지 → 헤더 직후 배치 */}
 <CalcResultAd />

 {/* 프리셋 버튼 — mt-8: 위 광고 바깥 여백(24px)과 병합돼 광고 아래 32px(2026-10-05 운영자 승인 #5, 광고 아래만) */}
 <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-2 mb-8" role="group" aria-label="자주 쓰는 조건">
 {presets.map(p => (
 <button key={p.label} type="button" aria-pressed={months === p.months && annualRate === p.rate} onClick={() => { setMonths(p.months); setAnnualRate(p.rate); }}
 className={`p-3 rounded-xl border text-xs font-bold transition-all ${months === p.months && annualRate === p.rate ? "bg-primary text-white border-primary" : "bg-white border-canvas text-muted-blue hover:border-primary"}`}>
 <p>{p.label}</p>
 <p className="font-normal mt-0.5 opacity-70">{p.months}개월 / {p.rate}%</p>
 </button>
 ))}
 </div>

 <div className="bg-white border border-canvas rounded-2xl p-8 mb-6 shadow-sm space-y-5">
 <div>
 <label htmlFor="installment-principal" className="text-xs font-bold text-faint-blue uppercase tracking-widest block mb-2">할부 원금 (원)</label>
 <NumberInput id="installment-principal" type="number" inputMode="numeric" min={0} value={principal} onChange={e => setPrincipal(Number(e.target.value))}
 className="w-full border border-canvas rounded-xl px-4 py-3.5 text-xl font-black text-navy focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none" />
 </div>
 <div className="grid grid-cols-2 gap-4">
 <div>
 <label htmlFor="installment-months" className="text-xs font-bold text-faint-blue uppercase tracking-widest block mb-2">할부 개월 ({months}개월)</label>
 <input id="installment-months" type="range" min={1} max={84} value={months} onChange={e => setMonths(Number(e.target.value))} className="w-full accent-primary" />
 <div className="flex justify-between text-xs text-faint-blue mt-1"><span>1개월</span><span className="text-primary font-bold">{months}개월</span><span>84개월</span></div>
 </div>
 <div>
 <label htmlFor="installment-rate" className="text-xs font-bold text-faint-blue uppercase tracking-widest block mb-2">연 이자율 ({annualRate}%)</label>
 <NumberInput id="installment-rate" type="number" inputMode="numeric" min={0} step={0.1} value={annualRate} onChange={e => setAnnualRate(Number(e.target.value))}
 className="w-full border border-canvas rounded-xl px-4 py-3 font-black text-navy focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none" />
 </div>
 </div>
 </div>

 {r ? <div className="rounded-2xl overflow-hidden border border-primary shadow-lg mb-8">
 <div className="bg-primary p-8 text-center">
 <p className="text-muted-blue text-xs font-black uppercase tracking-widest mb-2">월 납부액</p>
 <p className="whitespace-nowrap text-[length:var(--fit)] leading-[3rem] sm:text-5xl font-black text-navy tracking-tight" style={fitFigure(fmt(r.monthly), 8)}><AnimatedNumber value={r.monthly} /><span className="text-2xl ml-1">원</span></p>
 <div className="flex justify-center gap-8 mt-5 pt-5 border-t border-white/20">
 <div className="text-center"><p className="text-muted-blue text-xs mb-1">총 납부액</p><p className="text-navy font-black">{fmt(r.totalPayment)}원</p></div>
 <div className="w-px bg-white/20" />
 <div className="text-center"><p className="text-muted-blue text-xs mb-1">총 이자</p><p className="text-navy font-black">{fmt(r.totalInterest)}원</p></div>
 <div className="w-px bg-white/20" />
 <div className="text-center"><p className="text-muted-blue text-xs mb-1">이자 비율</p><p className="text-navy font-black">{r.totalPayment > 0 ? (r.totalInterest / r.totalPayment * 100).toFixed(1) : 0}%</p></div>
 </div>
 </div>
 </div> : <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">원금과 이자율을 0 이상인 유효한 숫자로 입력해 주세요.</p>}

 </div>
 </main>
 );
}
