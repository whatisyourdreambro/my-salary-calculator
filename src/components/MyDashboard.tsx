// src/components/MyDashboard.tsx

"use client";

import type { StoredFinancialData } from "@/app/types";
import { savedSalaryMetadata } from "@/lib/storedFinancialData";
import { savedSalaryRecalculation } from "@/lib/savedSalaryRecalculation";
import { CURRENT_RATES_AS_OF, CURRENT_RATES_YEAR } from "@/config/currentRates";
import {
 calculateHealthScore,
 getFinancialAdvice,
} from "@/lib/dashboardAnalysis";
import AnimatedNumber from "@/components/AnimatedNumber";
import Link from "@/components/AppLink";
import { Sparkles, RefreshCw } from "lucide-react";
import {
 RadialBarChart,
 RadialBar,
 PolarAngleAxis,
 ResponsiveContainer,
 PieChart,
 Pie,
 Cell,
 Tooltip,
 Legend,
} from "recharts";

interface MyDashboardProps {
 data: StoredFinancialData;
 onReset: () => void;
 onRecalculateSalary?: () => void;
}

const formatNumber = (num: number) => num.toLocaleString('ko-KR');

const HealthScoreGauge = ({ score, rating }: { score: number; rating: string; }) => {
 const scoreColorClass =
 score >= 80 ? "text-success"
 : score >= 60 ? "text-primary"
 : score >= 40 ? "text-warning"
 : "text-destructive";

 const scoreFillColor =
 score >= 80 ? "hsl(var(--success))"
 : score >= 60 ? "hsl(var(--primary))"
 : score >= 40 ? "hsl(var(--warning))"
 : "hsl(var(--destructive))";

 return (
 <div className="relative h-48 w-48 mx-auto">
 <ResponsiveContainer width="100%" height="100%">
 <RadialBarChart innerRadius="70%" outerRadius="100%" data={[{ value: score }]} startAngle={180} endAngle={-180} barSize={20}>
 {/* 0~100점 각도 축 — 없으면 recharts 가 [0, 점수] 를 축으로 잡아 어떤 점수든 고리가 꽉 찼다(2026-11-15 감사 components-b04-F03) */}
 <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} tickLine={false} axisLine={false} />
 <RadialBar background dataKey="value" cornerRadius={10} fill={scoreFillColor} />
 </RadialBarChart>
 </ResponsiveContainer>
 <div className={`absolute inset-0 flex flex-col items-center justify-center ${scoreColorClass}`}>
 <p className="text-4xl font-bold">
 {score}
 <span className="text-2xl">점</span>
 </p>
 <p className="font-semibold text-sm">{rating}</p>
 </div>
 </div>
 );
};

const AdviceCard = ({ title, message, link, linkText }: { title: string; message: string; link: string; linkText: string; }) => (
 <div className="bg-background p-6 rounded-xl border border-border flex flex-col">
 <div className="flex items-center gap-2 mb-2">
 <Sparkles className="w-5 h-5 text-primary" />
 <h4 className="font-bold text-lg text-foreground">{title}</h4>
 </div>
 <p className="text-sm text-muted-foreground flex-grow">{message}</p>
 <Link href={link} className="mt-4 text-sm font-semibold text-primary self-start hover:underline">
 {linkText} →
 </Link>
 </div>
);

export default function MyDashboard({ data, onReset, onRecalculateSalary }: MyDashboardProps) {
 const { salary, severance, rank, futureSalary } = data;
 const salaryMetadata = savedSalaryMetadata(salary);
 const canRecalculateSalary = Boolean(savedSalaryRecalculation(salary));
 const { score, rating, missing } = calculateHealthScore(data);
 const advice = getFinancialAdvice(data);

 const netAnnual = salary ? salary.monthlyNet * 12 : 0;
 const totalDeduction = salary ? salary.annualSalary - netAnnual : 0;
 const incomeBreakdownData = [
 { name: "연간 실수령액", value: netAnnual },
 { name: "연간 총 공제액", value: totalDeduction },
 ].filter((item) => item.value > 0);

 const pieChartColors = ["hsl(var(--primary))", "hsl(var(--muted-foreground))"];

 return (
 <div className="w-full space-y-10 animate-fade-in-up">
 <div className="text-center">
 <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground">나의 종합 금융 대시보드</h1>
 <p className="text-muted-foreground">마지막 업데이트: {new Date(data.lastUpdated).toLocaleString('ko-KR')}</p>
 <p className="mt-2 text-sm text-muted-foreground">이 브라우저에 저장한 항목별 최신 결과입니다. 항목의 계산 시점과 가정이 다를 수 있으며 과거 이력이나 실제 계좌 정보를 조회하지 않습니다.</p>
 </div>

 {salary && (
 <section aria-label="저장 급여의 계산 기준" className="rounded-2xl border border-border bg-card p-6 space-y-3">
  <h2 className="text-lg font-bold">저장한 급여, 계산 기준을 확인해 주세요</h2>
  <p className="text-sm text-muted-foreground">급여 저장일: {salaryMetadata.savedAt ? new Date(salaryMetadata.savedAt).toLocaleString("ko-KR") : "확인되지 않음"}</p>
  <p className="text-sm">{salaryMetadata.basis === "current" ? "현재 계산 기준으로 저장한 결과입니다." : salaryMetadata.basis === "changed" ? "저장 이후 계산 기준이 바뀌었습니다. 현재 기준으로 다시 확인할 수 있습니다." : "이전 저장값의 계산 기준은 확인되지 않습니다. 현재 기준과 같다고 가정하지 않습니다."}</p>
  <p className="text-sm text-muted-foreground">현재 홈 계산기는 {CURRENT_RATES_YEAR}년 요율({CURRENT_RATES_AS_OF} 반영)을 사용합니다. 저장 결과는 자동 변경하지 않습니다.</p>
  <p className="text-xs text-muted-foreground">저장 소득 유형: {salaryMetadata.incomeType === "regular" ? "직장인" : salaryMetadata.incomeType === "freelancer" ? "프리랜서" : salaryMetadata.incomeType === "part_time" ? "알바" : "확인되지 않음"} · 입력 출처: {salaryMetadata.inputOrigin === "user" ? "직접 수정한 조건" : salaryMetadata.inputOrigin === "saved_input" ? "이 브라우저의 이전 입력" : salaryMetadata.inputOrigin === "saved_salary" ? "대시보드에서 확인한 조건" : salaryMetadata.inputOrigin === "default" ? "계산기 기본 조건" : "확인되지 않음"}</p>
  {canRecalculateSalary && onRecalculateSalary ? (
   <button type="button" onClick={onRecalculateSalary} className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground">저장 조건 확인하고 다시 계산</button>
  ) : (
   <p className="text-sm text-muted-foreground">저장된 소득 유형·퇴직금 조건 또는 입력 항목을 안전하게 복원할 수 없습니다. <Link href="/" className="font-semibold text-primary underline">계산기에 직접 입력하기</Link></p>
  )}
 </section>
 )}

 <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
 <div className="lg:col-span-1 space-y-6">
 <div className="bg-card p-6 rounded-2xl shadow-lg border border-border">
 <h3 className="text-xl font-bold mb-4 text-center">핵심 지표</h3>
 <div className="space-y-4">
 {salary && (
 <div className="flex justify-between items-baseline p-3 bg-secondary rounded-lg">
 <span className="text-sm font-semibold text-muted-foreground">월 실수령액</span>
 <p className="text-2xl font-bold text-primary"><AnimatedNumber value={salary.monthlyNet} />원</p>
 </div>
 )}
 {rank && (
 <div className="flex justify-between items-baseline p-3 bg-secondary rounded-lg">
  <span className="text-sm font-semibold text-muted-foreground">저장한 참고 순위</span>
 <p className="text-2xl font-bold text-foreground">상위 {rank.rank}%</p>
 </div>
 )}
 {futureSalary && (
 <div className="flex justify-between items-baseline p-3 bg-secondary rounded-lg">
 <span className="text-sm font-semibold text-muted-foreground">{futureSalary.years}년 후 연봉</span>
 <p className="text-2xl font-bold text-foreground"><AnimatedNumber value={futureSalary.finalSalary} />원</p>
 </div>
 )}
 {severance && (
 <div className="flex justify-between items-baseline p-3 bg-secondary rounded-lg">
 <span className="text-sm font-semibold text-muted-foreground">예상 퇴직금</span>
 <p className="text-2xl font-bold text-foreground"><AnimatedNumber value={severance.estimatedSeverancePay} />원</p>
 </div>
 )}
 </div>
 <Link href="/report" className="w-full mt-6 inline-block text-center py-3 bg-primary text-primary-foreground font-bold rounded-lg hover:brightness-95 transition-all">
 상세 리포트 보기
 </Link>
 </div>
 </div>

 <div className="lg:col-span-1 bg-card p-6 rounded-2xl shadow-lg border border-border flex flex-col items-center justify-center">
 <h3 className="text-xl font-bold mb-4">저장값 기준 참고 점수</h3>
 {score === null ? (
 <div className="text-center space-y-3">
 <p className="font-semibold">{rating}</p>
 <p className="text-sm text-muted-foreground">확인할 정보: {missing.join(" · ")}</p>
 </div>
 ) : <HealthScoreGauge score={score} rating={rating} />}
 <p className="mt-4 text-xs text-muted-foreground">정보 미입력은 무부채나 0원으로 간주하지 않습니다. 점수는 저장된 순위·지출·단일 주택대출·미래 연봉 가정을 이용한 자체 규칙이며, 신용점수·대출 심사·금융 건전성 진단이 아닙니다.</p>
 </div>

 <div className="lg:col-span-1 bg-card p-6 rounded-2xl shadow-lg border border-border">
 <h3 className="text-xl font-bold mb-4">연봉 분석</h3>
 {salary ? (
 <div className="text-center">
 <p className="font-semibold text-muted-foreground">세전 연봉 {formatNumber(salary.annualSalary)}원</p>
 <div className="h-48">
 <ResponsiveContainer width="100%" height="100%">
 <PieChart>
 <Pie data={incomeBreakdownData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={40} outerRadius={60} paddingAngle={5}>
 {incomeBreakdownData.map((entry, index) => (
 <Cell key={`cell-${index}`} fill={pieChartColors[index % pieChartColors.length]} />
 ))}
 </Pie>
 <Tooltip formatter={(value: number) => `${formatNumber(value)} 원`} />
 <Legend />
 </PieChart>
 </ResponsiveContainer>
 </div>
 </div>
 ) : (
 <p className="text-center text-muted-foreground">연봉 데이터가 없습니다.</p>
 )}
 </div>
 </div>

 <div className="bg-card p-6 rounded-2xl shadow-lg border border-border">
 <h3 className="text-2xl font-bold mb-3 text-center">저장한 조건에 따른 참고 안내</h3>
 <p className="text-sm text-muted-foreground text-center mb-6">입력된 비율과 순위에 정해진 규칙을 적용합니다. 실제 자산·부채나 투자 성향을 분석한 상담 결과가 아닙니다.</p>
 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
 {advice.length > 0 ? (
 advice.map((adv, index) => <AdviceCard key={index} {...adv} />)
 ) : (
 <p className="md:col-span-2 text-center text-muted-foreground py-8">현재 저장된 정보에 해당하는 참고 안내가 없습니다.</p>
 )}
 </div>
 </div>

 <div className="mt-12 pt-8 border-t border-border flex justify-center items-center">
 <button onClick={onReset} className="py-3 px-6 bg-secondary text-secondary-foreground font-semibold rounded-lg hover:bg-secondary/80 transition-colors flex items-center gap-2">
 <RefreshCw size={16} />
 대시보드 초기화
 </button>
 </div>
 </div>
 );
}
