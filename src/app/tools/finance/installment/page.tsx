"use client";
import { useState, useMemo } from "react";
import { CreditCard } from "lucide-react";
import { CalcResultAd } from "@/components/AdPlacement";
import AnswerHead from "@/components/calc/AnswerHead";
import Slider from "@/components/calc/Slider";
import WonField from "@/components/calc/WonField";
import { SplitBar } from "@/components/motion/Meter";
import { digits, grouped } from "@/lib/moneyWords";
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
 className={`min-h-14 p-2 rounded-xl border text-[13px] font-bold transition-all ${months === p.months && annualRate === p.rate ? "bg-primary text-white border-primary" : "bg-white border-canvas text-muted-blue hover:border-primary"}`}>
 <p>{p.label}</p>
 <p className="mt-0.5 text-xs font-normal opacity-90">{p.months}개월 / {p.rate}%</p>
 </button>
 ))}
 </div>

 <div className="bg-white border border-canvas rounded-2xl p-6 sm:p-8 mb-6 shadow-sm space-y-5">
 <div>
 <WonField id="installment-principal" label="할부 원금 (원)" value={grouped(principal)} onChange={(v) => setPrincipal(digits(v))} max={50_000_000} step={100_000} />
 </div>
 <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
 <div>
 <p className="flex items-baseline justify-between text-[13px] font-bold text-muted-blue">할부 개월<b className="text-lg font-black tabular-nums text-navy">{months}개월</b></p>
 <Slider label="할부 개월" value={months} min={1} max={84} step={1} text={`${months}개월`} onChange={setMonths} />
 </div>
 <div>
 <WonField id="installment-rate" label="연 이자율" value={grouped(annualRate)} onChange={(v) => setAnnualRate(digits(v))} max={20} step={0.1} unit="%" plain />
 </div>
 </div>
 </div>

 {r ? <div className="rounded-2xl overflow-hidden border border-primary shadow-lg mb-8">
 <AnswerHead id="inst-monthly" label="월 납부액" text={`${fmt(r.monthly)}원`} sub={`${months}개월 동안 모두 ${fmt(r.totalPayment)}원`}>
 <SplitBar pour className="mt-4 h-4" parts={[{ label: "원금", value: principal, color: "#fff" }, { label: "이자", value: r.totalInterest, color: "rgb(255 255 255 / 0.42)" }]} />
 <p aria-hidden="true" className="mt-2 flex flex-wrap justify-between gap-x-3 text-[13px] font-bold"><span>원금 {fmt(principal)}원</span><span className="text-white/90">이자 {fmt(r.totalInterest)}원 · {r.totalPayment > 0 ? (r.totalInterest / r.totalPayment * 100).toFixed(1) : 0}%</span></p>
 </AnswerHead>
 </div> : <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">원금과 이자율을 0 이상인 유효한 숫자로 입력해 주세요.</p>}

 </div>
 </main>
 );
}
