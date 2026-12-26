"use client";

import { useState, type CSSProperties } from "react";
import { ArrowLeft, Calculator, Info } from "lucide-react";
import Link from "@/components/AppLink";
import { calculateSalary2026 } from "@/lib/TaxLogic";
import { CalcResultAd } from "@/components/AdPlacement";
import AnimatedNumber from "@/components/AnimatedNumber";
import { fill } from "@/components/motion/Meter";

export default function SimulatorPage() {
 const [smeSalary, setSmeSalary] = useState(35000000);
 const [largeSalary, setLargeSalary] = useState(45000000);
 const [isYouth, setIsYouth] = useState(true); // SME Youth Tax Exemption (90% reduction up to 2M)

 // 메인 계산기와 동일한 2026 정식 세법 로직(TaxLogic) 재사용 —
 // 근로소득공제·근로소득세액공제 포함, 비과세 식대 20만원·본인 1인 공제 기준.
 // 중소기업 청년 소득세 감면(90%, 연 한도 200만원)은 산출 소득세 위에 적용.
 const calculateNetPay = (gross: number, isSmeYouth: boolean) => {
 const tax = calculateSalary2026(gross, 200000, 1, 0);
 if (!isSmeYouth) return tax.netPay; // Monthly Net

 // 감면은 월 소득세 기준 적용 (연 한도 200만원 → 월 약 16.6만원)
 const reduction = Math.min(tax.incomeTax * 0.9, Math.floor(2000000 / 12));
 const reducedIncomeTax = Math.max(0, tax.incomeTax - reduction);
 const reducedLocalTax = Math.floor((reducedIncomeTax * 0.1) / 10) * 10;
 return (
 tax.netPay +
 (tax.incomeTax - reducedIncomeTax) +
 (tax.localIncomeTax - reducedLocalTax)
 );
 };

 const smeNet = calculateNetPay(smeSalary, isYouth);
 const largeNet = calculateNetPay(largeSalary, false);

 const formatCurrency = (val: number) => Math.round(val / 10000).toLocaleString('ko-KR');
 const top = Math.max(smeNet, largeNet);
 /** 슬라이더의 찬 부분(0~100%) */
 const at = (val: number, min: number, max: number) => ({ "--at": `${((val - min) / (max - min)) * 100}%` }) as CSSProperties;

 return (
 <div className="min-h-screen pt-[76px] pb-12">
 <div className="page-width">
 <Link href="/salary-db" className="inline-flex items-center text-muted-foreground hover:text-primary mb-0 transition-colors">
 <ArrowLeft className="w-4 h-4 mr-2" />
 기업 데이터베이스로
 </Link>

 <div className="text-center mb-12">
 <h1 className="text-3xl md:text-5xl font-black mb-2 bg-clip-text text-transparent bg-gradient-to-r from-primary to-blue-600">
 중소기업 vs 대기업 실수령액 비교
 </h1>
 <p className="text-sm font-bold text-faint-blue tracking-wide mb-4">
 David vs. Goliath
 </p>
 <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
 &quot;연봉이 전부가 아닙니다.&quot;<br />
 중소기업 청년 소득세 감면 혜택을 적용하면 실수령액은 어떻게 달라질까요?
 </p>
 </div>

 <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
 {/* Controls */}
 <div className="lg:col-span-4 space-y-6">
 <div className="bg-white border border-canvas-200 rounded-3xl p-6">
 <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
 <Calculator className="w-5 h-5 text-primary" />
 시뮬레이션 설정
 </h2>

 <div className="space-y-6">
 <div>
 <label htmlFor="ms-simulator-field-0" className="block text-sm font-medium text-muted-foreground -mb-1.5">
 중소기업 연봉 (David)
 </label>
 <div className="flex items-center gap-2">
 <input id="ms-simulator-field-0"
 type="range"
 min="24000000"
 max="60000000"
 step="1000000"
 value={smeSalary}
 onChange={(e) => setSmeSalary(Number(e.target.value))}
 aria-valuetext={`${formatCurrency(smeSalary)}만원`}
 style={at(smeSalary, 24000000, 60000000)}
 className="ms-slide"
 />
 </div>
 <div className="pointer-events-none -mt-3.5 text-right font-bold text-primary text-lg tabular-nums">
 {formatCurrency(smeSalary)}만원
 </div>
 </div>

 <div>
 <label htmlFor="ms-simulator-field-1" className="block text-sm font-medium text-muted-foreground -mb-1.5">
 대기업 연봉 (Goliath)
 </label>
 <div className="flex items-center gap-2">
 <input id="ms-simulator-field-1"
 type="range"
 min="30000000"
 max="80000000"
 step="1000000"
 value={largeSalary}
 onChange={(e) => setLargeSalary(Number(e.target.value))}
 aria-valuetext={`${formatCurrency(largeSalary)}만원`}
 style={at(largeSalary, 30000000, 80000000)}
 className="ms-slide"
 />
 </div>
 <div className="pointer-events-none -mt-3.5 text-right font-bold text-electric text-lg tabular-nums">
 {formatCurrency(largeSalary)}만원
 </div>
 </div>

 <div className="pt-4 border-t border-canvas-200">
 <div className="flex items-center justify-between">
 <label htmlFor="ms-simulator-field-2" className="text-sm font-medium text-foreground flex items-center gap-2">
 청년 소득세 감면 (90%)
 <div className="group relative">
 <Info className="w-4 h-4 text-muted-foreground cursor-help" />
 <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-card text-xs text-card-foreground ring-1 ring-border rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
 감면 대상·기간·신청 조건을 별도로 확인한 경우의 비교입니다. 소득세 90% 감면·연 200만원 한도를 월균등 적용하고, 비과세 월 20만원·본인 1인·자녀 0명으로 계산합니다.
 </div>
 </div>
 </label>
 <input id="ms-simulator-field-2"
 type="checkbox"
 checked={isYouth}
 onChange={(e) => setIsYouth(e.target.checked)}
 className="w-5 h-5 rounded border-canvas text-primary focus:ring-primary"
 />
 </div>
 </div>
 </div>
 </div>

 </div>

 {/* Results */}
 <div className="lg:col-span-8 space-y-6">
 <div className="bg-white border border-canvas-200 rounded-3xl p-5 sm:p-8 min-h-[500px] flex flex-col">
 <h3 className="text-xl font-bold mb-8 text-center">월 실수령액 비교</h3>

 {/* 빈 칸만 둔다: 막대 차트(recharts)는 아래 광고 자리 때문에 높이가 늘 0 이라 보인 적 없이 내려받기만 했다
 (2026-12-25 확인). 여기에 높이를 주면 바로 아래 CalcResultAd 가 밀리므로 차트를 되살리지 않는다. */}
 <div className="flex-1 w-full" aria-hidden="true" />

 {/* 금액은 어느 폭에서도 한 줄(종전에는 '원'만 다음 줄로 떨어졌다). 칸 아래 막대는 두 금액을 견준 길이이고, 슬라이더를 밀면 함께 미끄러진다 */}
 <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4">
 <div className="relative overflow-hidden p-3 sm:p-4 bg-primary/10 border border-primary/20 rounded-2xl text-center">
 <span className="ms-fill absolute inset-x-0 bottom-0 block h-1.5 bg-primary" style={fill(smeNet / top)} />
 <div className="text-sm text-primary font-bold mb-1">David (중소기업)</div>
 <div className="whitespace-nowrap text-[length:min(1.5rem,calc((50vw-66px)/6.3))] font-black leading-8 text-foreground">
 <AnimatedNumber value={smeNet} suffix="원" />
 </div>
 {isYouth && <div className="text-xs text-primary mt-1">✨ 세금 감면 적용됨</div>}
 </div>
 <div className="relative overflow-hidden p-3 sm:p-4 bg-primary/10 border border-electric/20 rounded-2xl text-center">
 <span className="ms-fill absolute inset-x-0 bottom-0 block h-1.5 bg-primary" style={fill(largeNet / top)} />
 <div className="text-sm text-electric font-bold mb-1">Goliath (대기업)</div>
 <div className="whitespace-nowrap text-[length:min(1.5rem,calc((50vw-66px)/6.3))] font-black leading-8 text-foreground">
 <AnimatedNumber value={largeNet} suffix="원" />
 </div>
 </div>
 </div>

 {/* 결과 직하 광고 — company/layout 의 PageFooterAds 와는 아래 차이 요약 섹션으로 간격 확보 */}
 <div className="mt-6">
 <CalcResultAd />
 </div>

 <div className="mt-6 text-center">
 <p className="text-lg">
 실수령액 차이: <AnimatedNumber value={Math.abs(largeNet - smeNet)} suffix="원" className="font-bold text-electric" />
 </p>
 {Math.abs(largeNet - smeNet) < 300000 && (
 <div className="mt-2 text-sm text-muted-foreground bg-secondary/50 inline-block px-4 py-2 rounded-full">
 💡 차이가 크지 않네요! 워라밸이나 성장성을 고려해보세요.
 </div>
 )}
 </div>
 </div>
 </div>
 </div>
 </div>
 </div>
 );
}
