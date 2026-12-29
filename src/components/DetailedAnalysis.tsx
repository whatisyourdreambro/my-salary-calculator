// src/components/DetailedAnalysis.tsx
"use client";

import { useMemo } from "react";
import Link from "@/components/AppLink";
import AnimatedNumber from "@/components/AnimatedNumber";
import Meter from "@/components/motion/Meter";
import PayRing from "@/components/pay/PayRing";
import type { CalculationResult } from "@/lib/calculator";
import { CURRENT_RATE_LABELS } from "@/config/currentRates";
import { payColor, payParts, type PayKey } from "@/lib/payParts";
import { TrendingDown, AlertTriangle, ShieldCheck, Award } from "lucide-react";
import "./pay/looks.css";

const formatNumber = (num: number) => num.toLocaleString('ko-KR');

interface DetailedAnalysisProps {
 annualSalary: number;
 result: CalculationResult;
 monthlyExpenses: number;
}

export default function DetailedAnalysis({
 annualSalary,
 result,
 monthlyExpenses,
}: DetailedAnalysisProps) {
 const monthlyGross = useMemo(
 () => Math.round(annualSalary / 12),
 [annualSalary]
 );

 const deductionDetails: { name: string; value: number; rate: string; color: PayKey }[] = ([
 { name: "국민연금", value: result.pension, rate: CURRENT_RATE_LABELS.pension, color: "pension" },
 { name: "건강보험", value: result.health, rate: CURRENT_RATE_LABELS.health, color: "health" },
 { name: "장기요양", value: result.longTermCare, rate: `건강보험의 ${CURRENT_RATE_LABELS.ltcRatio}`, color: "health" },
 { name: "고용보험", value: result.employment, rate: CURRENT_RATE_LABELS.employment, color: "work" },
 { name: "소득세", value: result.incomeTax, rate: "소득 구간별", color: "tax" },
 { name: "지방소득세", value: result.localTax, rate: "소득세의 10%", color: "tax" },
 ] as const).filter((item) => item.value > 0);
 const keep = monthlyGross > 0 ? (result.monthlyNet / monthlyGross) * 100 : 0;

 const FinancialHealthSection = () => {
 if (result.monthlyNet <= 0 || monthlyExpenses <= 0) {
 return null;
 }

 const monthlySaving = result.monthlyNet - monthlyExpenses;
 const savingRate = Math.round((monthlySaving / result.monthlyNet) * 100);

 const getHealthStatus = () => {
 if (savingRate < 20) {
 return {
 Icon: AlertTriangle,
 color: "text-destructive",
 bgColor: "pay-destructive-10",
 title: "위험: 재정 상태 점검이 시급합니다.",
 message: `현재 저축률은 ${savingRate}%로, 미래를 위한 재정적 준비가 부족한 상태입니다. 소비 습관을 점검하고 고정 지출을 줄이는 노력이 반드시 필요합니다.`,
 actionLink: "/guides/first-job-financial-setup",
 actionText: "사회초년생 재테크 가이드 보기",
 };
 }
 if (savingRate < 50) {
 return {
 Icon: ShieldCheck,
 color: "text-primary",
 bgColor: "bg-primary/10",
 title: "안정: 잘하고 있지만, 더 발전할 수 있습니다.",
 message: `현재 저축률은 ${savingRate}%로, 안정적인 재무 흐름을 만들고 있습니다. 여기서 만족하지 말고, 투자 파이프라인을 구축하여 자산 증식 속도를 높여보세요.`,
 actionLink: "/guides/etf-portfolio-2026",
 actionText: "투자 파이프라인 구축 가이드 보기",
 };
 }
 return {
 Icon: Award,
 color: "text-primary",
 bgColor: "bg-primary/10",
 title: "우수: 훌륭한 재무 습관을 가지고 있습니다.",
 message: `현재 저축률은 ${savingRate}%로, 매우 훌륭한 저축 습관을 가지고 있습니다. 이제 N잡, 부수입 등을 통해 소득의 파이 자체를 키워 경제적 자유를 앞당기세요.`,
 actionLink: "/guides/side-project-income",
 actionText: "N잡으로 월 100만원 더 벌기",
 };
 };

 const status = getHealthStatus();

 return (
 <div className="mt-12 pt-8 border-t">
 <div className={`p-6 rounded-2xl border ${status.bgColor}`}>
 <div className="flex items-center gap-4">
 <status.Icon className={`w-10 h-10 ${status.color}`} />
 <div>
 <h3 className={`text-2xl font-bold ${status.color}`}>
 금융 건전성: {status.title}
 </h3>
 </div>
 </div>
 <div className="mt-4 pl-14">
 <div className="grid grid-cols-2 gap-4 text-center mb-4">
 <div className="bg-card p-3 rounded-lg">
 <p className="text-sm text-muted-foreground">
 월 저축 가능액
 </p>
 <p className="font-bold text-lg">
 {formatNumber(monthlySaving)}원
 </p>
 </div>
 <div className="bg-card p-3 rounded-lg">
 <p className="text-sm text-muted-foreground">
 예상 저축률
 </p>
 <p className={`font-bold text-lg ${status.color}`}>
 {savingRate}%
 </p>
 </div>
 </div>
 <p className="text-sm text-muted-foreground">
 {status.message}
 </p>
 <Link
 href={status.actionLink}
 className={`mt-3 inline-block text-sm font-bold ${status.color} hover:underline`}
 >
 {status.actionText} →
 </Link>
 </div>
 </div>
 </div>
 );
 };

 return (
 <div className="bg-card p-6 sm:p-8 rounded-2xl shadow-lg border">
 <h2 className="text-2xl font-bold mb-8 text-center">월급 상세 분석</h2>

 <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-center">
 {/* Left: Donut Chart & Composition */}
 <div className="lg:col-span-2 flex flex-col items-center">
 <p className="font-semibold text-muted-foreground">
 월 세전 급여: {formatNumber(monthlyGross)}원
 </p>
 <PayRing parts={payParts(result)} className="my-6 w-44">
 <span className="text-xs font-medium text-muted-foreground">내 손에 남는 몫</span>
 <span className="text-3xl font-black text-foreground"><AnimatedNumber value={keep} format={(value) => `${value.toFixed(1)}%`} /></span>
 </PayRing>
 </div>

 {/* Right: Deduction Details Table */}
 <div className="lg:col-span-3">
 <div className="flex items-center gap-2 mb-3">
 <TrendingDown className="w-6 h-6 text-destructive" />
 <h3 className="text-xl font-bold">상세 공제 내역</h3>
 </div>
 <div className="space-y-2 text-sm">
 {deductionDetails.map((item) => (
 <div
 key={item.name}
 className="relative flex items-center justify-between gap-2 overflow-hidden rounded-lg bg-canvas p-3"
 >
 <div className="flex min-w-0 items-center">
 <span aria-hidden="true" className="w-2.5 h-2.5 shrink-0 rounded-full mr-3" style={{ background: payColor(item.color) }}></span>
 <span className="whitespace-nowrap font-semibold text-navy text-base">{item.name}</span>
 <span className="text-xs text-faint-blue ml-2">({item.rate})</span>
 </div>
 <span className="whitespace-nowrap tabular-nums font-bold text-navy text-base">
 <AnimatedNumber value={item.value} suffix="원" />
 </span>
 <span className="absolute inset-x-0 bottom-0"><Meter value={result.totalDeduction > 0 ? item.value / result.totalDeduction : 0} color={payColor(item.color)} className="h-1 rounded-none bg-transparent" /></span>
 </div>
 ))}
 </div>
 </div>
 </div>

 <FinancialHealthSection />
 </div>
 );
}