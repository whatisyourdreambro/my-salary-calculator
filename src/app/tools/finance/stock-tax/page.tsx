"use client";
import { useState, useMemo } from "react";
import { TrendingUp, Info } from "lucide-react";
import { CalcResultAd } from "@/components/AdPlacement";
import AnswerHead from "@/components/calc/AnswerHead";
import WonField from "@/components/calc/WonField";
import { SplitBar } from "@/components/motion/Meter";
import { digits, grouped } from "@/lib/moneyWords";
const fmt = (n: number) => Math.round(n).toLocaleString("ko-KR");

// 2026 주식 양도소득세 (국내 대주주 & 해외주식)
function calcStockTax(profit: number, holdPeriod: "short" | "long", isOverseas: boolean): {
 basicDeduction: number; taxableProfit: number; tax: number; localTax: number; total: number; effectiveRate: number;
} {
 // 양도소득 기본공제 250만원은 국내·해외 모두 적용된다(소득세법 §103).
 // 2026-09-06 전수검사 정정: 종전에는 해외주식에만 적용했다.
 const basicDeduction = 2_500_000;
 const taxableProfit = Math.max(0, profit - basicDeduction);

 // 해외주식: 20% 단일세율
 // 국내 대주주: 1년 미만 보유 30% / 그 외 과세표준 3억 이하 20%·3억 초과 25%
 //   (소득세법 §104①11 — 종전에는 3억 초과 구간을 빠뜨리고 전 구간 20% 였다)
 let tax: number;
 if (isOverseas) {
 tax = Math.round(taxableProfit * 0.2);
 } else if (holdPeriod === "short") {
 tax = Math.round(taxableProfit * 0.3);
 } else {
 const over = Math.max(0, taxableProfit - 300_000_000);
 tax = Math.round((taxableProfit - over) * 0.2 + over * 0.25);
 }
 // 지방소득세는 소득세의 10% — 국내·해외 모두 부과된다
 // (종전에는 해외에만, 그것도 과세표준 × 2% 로 별도 계산했다).
 const localTax = Math.round(tax * 0.1);
 const total = tax + localTax;
 const effectiveRate = profit > 0 ? (total / profit) * 100 : 0;

 return { basicDeduction, taxableProfit, tax, localTax, total, effectiveRate };
}

export default function StockTaxPage() {
 const [profit, setProfit] = useState(10_000_000);
 const [holdPeriod, setHoldPeriod] = useState<"short" | "long">("long");
 const [isOverseas, setIsOverseas] = useState(true);
 const [loss, setLoss] = useState(0);

 const netProfit = Math.max(0, profit - loss);
 const r = useMemo(() => calcStockTax(netProfit, holdPeriod, isOverseas), [netProfit, holdPeriod, isOverseas]);

 return (
 <main className="min-h-screen bg-white pb-24 pt-28 px-4 font-sans">
 <div className="max-w-3xl mx-auto">
 <div className="text-center mb-12 pb-10 border-b border-canvas">
 <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs font-black px-4 py-2 rounded-sm uppercase tracking-widest mb-6"><TrendingUp size={14} /> 2026 세법 기준</div>
 <h1 className="text-4xl font-black text-navy tracking-tight mb-3">주식 양도소득세 계산기</h1>
 <p className="text-faint-blue font-medium">해외주식 및 국내 대주주의 2026년 주식 양도소득세를 계산합니다</p>
 </div>

 <div className="bg-white border border-canvas rounded-2xl p-6 sm:p-8 mb-6 shadow-sm space-y-6">
 <div className="grid grid-cols-2 gap-3 mb-2" role="group" aria-label="과세 대상 주식">
 <button type="button" aria-pressed={isOverseas} onClick={() => setIsOverseas(true)} className={`py-3 rounded-xl text-sm font-black border transition-all ${isOverseas ? "bg-primary text-white border-primary" : "border-canvas text-muted-blue hover:border-primary"}`}>해외주식</button>
 <button type="button" aria-pressed={!isOverseas} onClick={() => setIsOverseas(false)} className={`py-3 rounded-xl text-sm font-black border transition-all ${!isOverseas ? "bg-primary text-white border-primary" : "border-canvas text-muted-blue hover:border-primary"}`}>국내 대주주</button>
 </div>
 <div className="grid grid-cols-2 gap-4">
 <div>
 <WonField id="stock-tax-profit" label="매매 차익 (원)" value={grouped(profit)} onChange={(v) => setProfit(digits(v))} max={200_000_000} step={1_000_000} shortTo={100_000_000} tight />
 </div>
 <div>
 <WonField id="stock-tax-loss" label="손실 차감 (결손 통산)" value={grouped(loss)} onChange={(v) => setLoss(digits(v))} max={100_000_000} step={1_000_000} shortTo={100_000_000} tight />
 </div>
 </div>
 {!isOverseas && (
 <div>
 <label id="stock-tax-hold-label" className="mb-2 block text-[13px] font-bold text-muted-blue">보유 기간</label>
 <div className="grid grid-cols-2 gap-3" role="group" aria-labelledby="stock-tax-hold-label">
 <button type="button" aria-pressed={holdPeriod === "short"} onClick={() => setHoldPeriod("short")} className={`py-3 rounded-xl text-sm font-bold border transition-all ${holdPeriod === "short" ? "bg-primary text-white border-primary" : "border-canvas text-muted-blue"}`}>1년 미만 (30%)</button>
 <button type="button" aria-pressed={holdPeriod === "long"} onClick={() => setHoldPeriod("long")} className={`py-3 rounded-xl text-sm font-bold border transition-all ${holdPeriod === "long" ? "bg-primary text-white border-primary" : "border-canvas text-muted-blue"}`}>1년 이상 (20~25%)</button>
 </div>
 </div>
 )}
 </div>

 <div className="rounded-2xl overflow-hidden border border-primary shadow-lg mb-6">
 <AnswerHead dense id="stock-tax-total" label="납부 세금 합계" live="낼 세금" text={`${fmt(r.total)}원`} sub={`순수익 ${fmt(profit - loss - r.total)}원`}>
 <SplitBar pour className="mt-4 h-4" parts={[{ label: "순수익", value: Math.max(0, profit - loss - r.total), color: "#fff" }, { label: "세금", value: r.total, color: "rgb(255 255 255 / 0.42)" }]} />
 <p aria-hidden="true" className="mt-2 flex flex-wrap justify-between gap-x-3 text-[13px] font-bold"><span>내 몫 {(100 - r.effectiveRate).toFixed(1)}%</span><span className="text-white/90">세금 {r.effectiveRate.toFixed(1)}%</span></p>
 </AnswerHead>
 <div className="bg-white px-6 py-5 space-y-2">
 {[
 { label: "기본 공제 (250만원)", value: -r.basicDeduction },
 { label: "과세 대상 양도차익", value: r.taxableProfit },
 { label: "양도소득세", value: r.tax },
 // 지방소득세는 국내·해외 모두 부과된다. 종전에는 해외에서만 행을 노출해
 // 국내 탭에서 항목 합과 '세금 합계'가 어긋났다.
 { label: "지방소득세 (양도소득세×10%)", value: r.localTax },
 { label: "세금 합계", value: r.total, main: true },
 ].map(item => (
 <div key={item.label} className={`flex justify-between items-center py-2 ${item.main ? "border-t-2 border-primary pt-4" : "border-b border-canvas"}`}>
 <span className={`text-sm font-medium ${item.main ? "font-black text-navy" : "text-faint-blue"}`}>{item.label}</span>
 <span className={`font-black tabular-nums ${item.main ? "text-primary text-xl" : item.value < 0 ? "text-faint-blue" : "text-navy"}`}>{item.value < 0 ? "-" : ""}{fmt(Math.abs(item.value))}원</span>
 </div>
 ))}
 </div>
 </div>

 {/* 결과 직하 광고 */}
 <CalcResultAd />
 <div className="p-5 bg-canvas border border-canvas rounded-xl flex gap-3 mb-8">
 <Info size={16} className="text-primary flex-shrink-0 mt-0.5" />
 <p className="text-xs text-muted-blue leading-relaxed">
 <strong>해외주식</strong>: 연간 이익 250만원 초과분에 22%(소득세 20%+지방소득세 2%) 적용. 매년 5월 양도소득세 신고 필요.{" "}
 <strong>국내주식</strong>: 소액주주 장내 매도는 비과세, 대주주(종목당 50억원 이상 등)는 과세.
 </p>
 </div>
 </div>
 </main>
 );
}
