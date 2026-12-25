"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import PageFooterAds from "@/components/PageFooterAds";

// 무거운 recharts 차트는 동적 로드 — LCP/FCP 개선
const MyDashboard = dynamic(() => import("@/components/MyDashboard"), {
 ssr: false,
 loading: () => (
 <div className="w-full h-[400px] bg-canvas-100 dark:bg-canvas-800 rounded-3xl animate-pulse" />
 ),
});
import DashboardFavoritesSection from "@/components/DashboardFavoritesSection";
import type { StoredFinancialData } from "@/app/types";
import { FINANCIAL_DATA_KEY, isStoredDashboardData } from "@/lib/storedFinancialData";
import { requestSavedSalaryRecalculation, savedSalaryRecalculation } from "@/lib/savedSalaryRecalculation";
import Link from "@/components/AppLink";
import { useRouter } from "next/navigation";
import { trackSavedSalaryRecalculate } from "@/lib/analytics";
import {
 Calculator,
 PiggyBank,
 TrendingUp,
 Building2,
 ArrowRight,
 Sparkles,
} from "lucide-react";

const PREVIEW_FEATURES = [
 {
 icon: TrendingUp,
 title: "최근 저장한 연봉 결과",
 description: "이 브라우저에 저장한 최신 실수령액 확인",
 },
 {
 icon: PiggyBank,
 title: "저장값을 바탕으로 보기",
 description: "저장한 순위·예상 퇴직금 등 항목별 결과 확인",
 },
 {
 icon: Building2,
 title: "즐겨찾기 다시 열기",
 description: "따로 저장한 회사·계산기 페이지 바로가기",
 },
];

const QUICK_START = [
 { href: "/", title: "연봉 실수령액", icon: Calculator },
 { href: "/year-end-tax", title: "연말정산", icon: Sparkles },
 { href: "/fire-calculator", title: "FIRE 계산기", icon: TrendingUp },
 { href: "/salary-db", title: "회사별 연봉", icon: Building2 },
];

export default function DashboardPage() {
 const [dashboardData, setDashboardData] =
 useState<StoredFinancialData | null>(null);
 const [isLoading, setIsLoading] = useState(true);
 const [storageError, setStorageError] = useState("");
 const router = useRouter();

 useEffect(() => {
 try {
 const savedData = localStorage.getItem(FINANCIAL_DATA_KEY);
 if (savedData) {
 // 형태가 맞지 않는 값은 '데이터 없음'으로 본다(지우지는 않음 — 다른 계산기가 쓰는 키).
 const parsed: unknown = JSON.parse(savedData);
  if (isStoredDashboardData(parsed)) setDashboardData(parsed);
  else setStorageError("저장된 결과 형식을 확인할 수 없습니다. 기존 값은 삭제하지 않았습니다.");
 }
 } catch {
  setStorageError("저장된 결과를 읽지 못했습니다. 기존 값은 삭제하지 않았으며, 브라우저 저장소 설정을 확인해 주세요.");
 } finally {
 setIsLoading(false);
 }
 }, []);

 const handleRecalculateSalary = () => {
  if (!savedSalaryRecalculation(dashboardData?.salary)) return;
  try {
   if (requestSavedSalaryRecalculation(window.sessionStorage)) {
    trackSavedSalaryRecalculate("request");
    router.push("/");
    return;
   }
  } catch { /* Access to sessionStorage can itself be denied. */ }
  setStorageError("저장 조건을 계산기에 전달하지 못했습니다. 기존 결과는 그대로이며, 브라우저 저장소 설정을 확인하거나 계산기에 직접 입력해 주세요.");
 };

 const handleResetDashboard = () => {
  try { localStorage.removeItem(FINANCIAL_DATA_KEY); } catch {
  setStorageError("초기화하지 못했습니다. 브라우저 저장소 설정을 확인해 주세요.");
  return;
  }
 setDashboardData(null);
 router.push("/");
 };

 if (isLoading) {
 return (
 <main className="flex items-center justify-center min-h-[60vh] bg-canvas">
 <div className="text-center">
 <h1 className="mb-6 text-2xl font-bold text-foreground">나의 재무 대시보드</h1>
 <div className="w-10 h-10 border-4 border-electric-15 border-t-electric rounded-full animate-spin mx-auto mb-4" />
 <p className="text-sm font-semibold text-faint-blue">
 이 브라우저의 저장 결과를 불러오는 중…
 </p>
 </div>
 </main>
 );
 }

 return (
 <main className="w-full min-h-screen bg-canvas pt-28 pb-20">
 <div className="page-width">
  {storageError && <p role="alert" className="mb-6 rounded-xl border border-border bg-background p-4 text-sm">{storageError}</p>}
 {dashboardData ? (
 <div className="space-y-12">
 <MyDashboard data={dashboardData} onReset={handleResetDashboard} onRecalculateSalary={handleRecalculateSalary} />
 <DashboardFavoritesSection />
 {/* 대시보드 본문 끝 광고 — 데이터 있는 상태에서만 노출 */}
 <PageFooterAds maxWidth="5xl" />
 {dashboardData.homeLoan && Number.isFinite(dashboardData.homeLoan.monthlyPayment) && (
 <p className="text-center text-sm text-muted-foreground">저장한 주택담보대출 월 상환액: <strong className="text-foreground">{Math.round(dashboardData.homeLoan.monthlyPayment).toLocaleString("ko-KR")}원</strong> (원금 균등은 첫 달) · <Link href="/home-loan" className="font-semibold text-primary underline">다시 계산하기</Link></p>
 )}
 </div>
 ) : (
 <div className="space-y-12">
 {/* Empty State Hero */}
 <div className="text-center bg-white rounded-3xl p-12 sm:p-16 border border-canvas-200">
 <div className="w-20 h-20 bg-electric-10 rounded-2xl flex items-center justify-center mx-auto mb-6">
 <span className="text-4xl">📊</span>
 </div>
 <h1 className="text-2xl sm:text-3xl font-black text-navy mb-3 tracking-tight">
 내 연봉 대시보드
 </h1>
 <p className="text-base text-muted-blue max-w-md mx-auto mb-8 leading-relaxed">
 연봉 계산 결과를 저장하면 최신 실수령액을 다시 확인할 수 있습니다.<br className="hidden sm:block" />
 항목별 최근 결과와 즐겨찾기는 현재 브라우저에 저장됩니다. 기기 간 동기화나 과거 이력 비교는 제공하지 않습니다.
 </p>
 <Link
 href="/"
 className="inline-flex items-center gap-2 px-8 py-4 bg-electric text-white rounded-xl font-bold text-base hover:bg-blue-600 transition-colors"
 >
 <Calculator className="w-4 h-4" />
 첫 계산 시작하기
 <ArrowRight className="w-4 h-4" />
 </Link>
 </div>

 {/* 현재 브라우저에 저장된 즐겨찾기 */}
 <DashboardFavoritesSection />

 {/* Preview Features */}
 <section>
 <h2 className="text-lg font-black text-navy mb-4 px-2">
 대시보드에서 할 수 있는 것
 </h2>
 <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
 {PREVIEW_FEATURES.map((feature) => {
 const Icon = feature.icon;
 return (
 <div
 key={feature.title}
 className="p-6 bg-white rounded-2xl border border-canvas-200"
 >
 <div className="w-10 h-10 rounded-xl bg-electric-10 flex items-center justify-center mb-4">
 <Icon className="w-5 h-5 text-electric" />
 </div>
 <p className="font-bold text-navy text-sm mb-1">
 {feature.title}
 </p>
 <p className="text-xs text-muted-blue leading-relaxed">
 {feature.description}
 </p>
 </div>
 );
 })}
 </div>
 </section>

 {/* Quick Start */}
 <section>
 <h2 className="text-lg font-black text-navy mb-4 px-2">
 먼저 시도해볼 계산기
 </h2>
 <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
 {QUICK_START.map((item) => {
 const Icon = item.icon;
 return (
 <Link
 key={item.href}
 href={item.href}
 className="group flex flex-col items-center text-center p-5 bg-white rounded-2xl border border-canvas-200 hover:border-electric transition-colors"
 >
 <div className="w-10 h-10 rounded-xl bg-canvas flex items-center justify-center mb-3 group-hover:bg-electric-10 transition-colors">
 <Icon className="w-5 h-5 text-electric" />
 </div>
 <p className="font-bold text-navy text-sm">{item.title}</p>
 </Link>
 );
 })}
 </div>
 </section>
 </div>
 )}
 </div>
 </main>
 );
}
