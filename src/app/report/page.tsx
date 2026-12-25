// src/app/report/page.tsx

"use client";

import { useEffect, useState, useRef, Suspense } from "react";
import dynamic from "next/dynamic";
import PageFooterAds from "@/components/PageFooterAds";
import { GuideMidAd } from "@/components/AdPlacement";
import type { StoredFinancialData } from "@/app/types";
import { calculateRank } from "@/lib/salaryData";
import { isStoredReportData } from "@/lib/reportStoredData";
import Link from "@/components/AppLink";
import CountUp from "react-countup";
import { Info, BarChart2, TrendingUp } from "lucide-react";

// 리포트 차트(recharts)는 지연 로드 — recharts가 무거워 First Load 에서 제외.
const chartLoading = () => (
 <div className="h-full w-full animate-pulse rounded-xl bg-canvas-100" />
);
const AnnualCompositionPieChart = dynamic(
 () => import("@/components/charts/ReportCharts").then((m) => m.AnnualCompositionPieChart),
 { ssr: false, loading: chartLoading }
);
const FutureProjectionBarChart = dynamic(
 () => import("@/components/charts/ReportCharts").then((m) => m.FutureProjectionBarChart),
 { ssr: false, loading: chartLoading }
);

const formatNumber = (num: number) => num.toLocaleString('ko-KR');

const Report = () => {
 const [data, setData] = useState<StoredFinancialData | null>(null);
 const [rank, setRank] = useState<number | null>(null);
 const [loadError, setLoadError] = useState("");
 const reportRef = useRef<HTMLDivElement>(null);

 useEffect(() => {
 try {
 const savedData = localStorage.getItem("moneysalary-financial-data");
 if (savedData) {
 const parsedData: unknown = JSON.parse(savedData);
 if (!isStoredReportData(parsedData)) {
 setLoadError("저장된 결과 형식을 확인할 수 없습니다. 기존 값은 삭제하지 않았습니다. 홈 계산기에서 다시 계산해 저장해 주세요.");
 return;
 }
 setData(parsedData);
 if (parsedData.salary) {
 const { rank: calculatedRank } = calculateRank(
 parsedData.salary.annualSalary,
 "all-all-all-all"
 );
 setRank(calculatedRank);
 }
 }
 } catch (e) {
 console.error("Failed to load data from localStorage", e);
 setLoadError("저장된 결과를 읽지 못했습니다. 기존 값은 삭제하지 않았으며, 브라우저 저장소 설정을 확인한 뒤 다시 계산해 주세요.");
 }
 }, []);

 const handleDownload = async () => {
 if (!reportRef.current) return;
 try {
 const { default: html2canvas } = await import("@/lib/captureElement");
 const canvas = await html2canvas(reportRef.current, {
 backgroundColor: null,
 scale: 2,
 });
 const link = document.createElement("a");
 link.download = "Moneysalary_종합금융리포트.png";
 link.href = canvas.toDataURL("image/png");
 link.click();
 } catch (e) {
 console.error("Failed to save the report image", e);
 window.alert("이미지를 만들지 못했습니다. 잠시 뒤 다시 눌러 주세요.");
 }
 };

 if (!data) {
 // 저장 리포트가 없는 빈 화면 — 콘텐츠 없는 화면이라 자동광고 요청을 보류한다(NotFoundAdPause 가 data-page-state 를 읽는다, IVT-10 후속·OF4 A3).
 // 리포트 화면의 main 요소에는 표시를 달지 않는다 — 리포트가 빈 화면을 대체하면 표시가 사라져 요청이 다시 열린다.
 return (
 <main data-page-state="error" className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12 sm:pb-16 text-center">
 <h1 className="text-3xl font-bold">저장된 리포트가 없습니다</h1>
 {loadError && <p role="alert" className="mb-4 text-sm text-muted-blue">{loadError}</p>}
 <p className="mt-4 text-muted-blue">
 홈 계산기에서 연봉을 계산하고 결과를 저장하면
 <br className="hidden sm:block" />
 나만의 종합 금융 리포트가 자동으로 만들어집니다.
 </p>
 <Link
 href="/"
 className="inline-block mt-8 py-3 px-8 bg-primary text-white font-bold rounded-lg hover:bg-primary-hover transition"
 >
 홈에서 연봉 계산하러 가기 →
 </Link>
 </main>
 );
 }

 const { salary, severance, homeLoan, futureSalary } = data;
 const netAnnual = salary ? salary.monthlyNet * 12 : 0;
 const totalDeduction = salary ? salary.annualSalary - netAnnual : 0;

 const financialRatios = {
 netToGrossRatio:
 salary && salary.annualSalary > 0
 ? ((netAnnual / salary.annualSalary) * 100).toFixed(1)
 : 0,
 debtToIncomeRatio:
 homeLoan && salary && salary.annualSalary > 0
 ? (
 ((homeLoan.monthlyPayment * 12) / salary.annualSalary) *
 100
 ).toFixed(1)
 : 0,
 };

 const annualCompositionData = [
 { name: "실수령액", value: netAnnual },
 { name: "세금/보험료", value: totalDeduction },
 ].filter((item) => item.value > 0);

 const futureProjectionData =
 futureSalary && salary && futureSalary.years > 0
 ? Array.from({ length: futureSalary.years + 1 }, (_, i) => {
 const year = new Date().getFullYear() + i;
 const baseSalary = salary.annualSalary;
 const finalSalary = futureSalary.finalSalary;
 const estimatedSalary =
 baseSalary + ((finalSalary - baseSalary) / futureSalary.years) * i;
 return { year, "내 연봉": Math.round(estimatedSalary) };
 })
 : [];

 return (
 <>
 <main className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
 <div
 ref={reportRef}
 className="bg-light-card p-8 rounded-2xl shadow-lg border"
 >
 <div className="text-center border-b pb-4 mb-6">
 <h1 className="text-4xl font-bold text-primary">종합 금융 리포트</h1>
 <p className="text-sm text-faint-blue">
 Moneysalary | 최종 업데이트:{" "}
 {new Date(data.lastUpdated).toLocaleString('ko-KR')}
 </p>
 </div>

 {/* Section 1: Key Metrics */}
 <section className="mb-8">
 <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
 <Info className="text-primary" />
 핵심 지표 요약
 </h2>
 <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
 {salary && (
 <div className="p-3 bg-canvas/50 rounded-xl">
 <p className="text-sm font-semibold text-muted-blue ">
 월 실수령액
 </p>
 <p className="text-2xl font-bold text-primary">
 <CountUp end={salary.monthlyNet} separator="," />원
 </p>
 </div>
 )}
 {rank !== null && (
 <div className="p-3 bg-canvas/50 rounded-xl">
 <p className="text-sm font-semibold text-muted-blue ">
 연봉 참고표
 </p>
 <p className="text-2xl font-bold">참고표 상위 {rank}%</p>
 </div>
 )}
 {severance && (
 <div className="p-3 bg-canvas/50 rounded-xl">
 <p className="text-sm font-semibold text-muted-blue ">
 예상 퇴직금
 </p>
 <p className="text-2xl font-bold">
 <CountUp
 end={severance.estimatedSeverancePay}
 separator=","
 />
 원
 </p>
 </div>
 )}
 {homeLoan && (
 <div className="p-3 bg-canvas/50 rounded-xl">
 <p className="text-sm font-semibold text-muted-blue ">
 월 상환액
 </p>
 <p className="text-2xl font-bold text-danger">
 <CountUp end={homeLoan.monthlyPayment} separator="," />원
 </p>
 </div>
 )}
 </div>
 </section>

 {/* Section 2: Annual Income Breakdown */}
 {salary && (
 <section className="mb-8">
 <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
 <BarChart2 className="text-primary" />
 연간 소득 분석 (세전 {formatNumber(salary.annualSalary)}원)
 </h2>
 <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
 <div className="h-56">
 <AnnualCompositionPieChart data={annualCompositionData} />
 </div>
 <div className="text-sm space-y-2">
 <div className="flex justify-between p-2 bg-canvas/50 rounded">
 <span>실수령액 비중:</span>
 <strong className="text-primary">
 {financialRatios.netToGrossRatio}%
 </strong>
 </div>
 {homeLoan && (
 <div className="flex justify-between p-2 bg-canvas/50 rounded">
 <span>연간 상환액 / 세전 연봉:</span>
 <strong className="text-danger">
 {financialRatios.debtToIncomeRatio}%
 </strong>
 </div>
 )}
 {homeLoan && (
 <p className="text-xs text-faint-blue p-2">
 저장한 월 상환액 × 12를 세전 연봉으로 나눈 참고 비율입니다.
 다른 부채·인정 소득을 심사하는 DTI·DSR이나 대출 승인 한도를 계산하지 않습니다.
 </p>
 )}
 </div>
 </div>
 </section>
 )}

 {/* Section 3: Future Projection */}
 {futureSalary && futureProjectionData.length > 0 && (
 <section>
 <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
 <TrendingUp className="text-primary" />
 {futureSalary.years}년 목표 연봉 선형 시나리오
 </h2>
 <div className="h-64">
 <FutureProjectionBarChart data={futureProjectionData} />
 </div>
 </section>
 )}
 </div>

 {/* 본문 중간 광고 — 리포트 카드(이미지 저장 캡처 영역 밖)와 버튼 섹션 사이 */}
 <div className="mt-8">
 <GuideMidAd />
 </div>

 <div className="mt-8 flex flex-col sm:flex-row gap-4">
 <button
 onClick={handleDownload}
 className="w-full py-3 bg-primary text-white font-bold rounded-lg hover:bg-primary-hover transition"
 >
 리포트 이미지로 저장하기
 </button>
 <Link
 href="/dashboard"
 className="w-full text-center py-3 bg-canvas-deeper font-semibold rounded-lg hover:bg-gray-300 transition"
 >
 대시보드로 돌아가기
 </Link>
 </div>
 </main>
 {/* 페이지 끝 광고 — 저장 리포트가 있을 때만. 리포트 없는 빈 화면에는 광고를 두지 않는다 (IVT-10, 2026-11-01 운영자 승인) */}
 <PageFooterAds maxWidth="4xl" />
 </>
 );
};

export default function ReportPage() {
 return (
 <Suspense fallback={<div>리포트를 불러오는 중입니다.</div>}>
 <Report />
 </Suspense>
 );
}
