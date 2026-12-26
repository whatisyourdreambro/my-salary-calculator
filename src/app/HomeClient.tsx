"use client";

import dynamic from "next/dynamic";
import type { CSSProperties, ReactNode } from "react";
import { ArrowRight, Calculator, BookOpen } from "lucide-react";
import Link from "@/components/AppLink";
import HeroBadge from "@/components/HeroBadge";
import HeroBrandMotion from "@/components/home/HeroBrandMotion";
import DeferredHomeCalculator from "@/components/home/DeferredHomeCalculator";
import HomeWorkClockSection from "@/components/home/HomeWorkClockSection";
import IslandBoundary, { IslandFallback } from "@/components/IslandBoundary";
import { HomeTopAd, GuideMidAd, Display2Ad, MultiplexAd } from "@/components/AdPlacement";
import { retryChunkImport } from "@/lib/chunkReload";
import SeasonalBanner from "@/components/SeasonalBanner";
import type { SeasonalSeed } from "@/lib/seasonalCalendar";

// Primary inputs load immediately; only the two lower calculators use DeferredSection.
// 청크 로드 실패는 1초 뒤 1회 재시도(A14) — 그래도 실패하면 아래 CalculatorTabs 경계가 이 자리에서만 대체.
const DynamicCalculatorTabs = dynamic(() => retryChunkImport(() => import("@/components/CalculatorTabs")), {
  ssr: false,
  // 자리 높이 = 연봉 계산기 탭의 실제 높이(2026-12-25 실측: 344~430px 1,085 · 431px 부터 1,034~1,069 · lg 769). 종전 560px 는
  // 계산기가 준비되기 전에 그 아래까지 스크롤한 방문자의 화면을 500px 밀었다. 준비된 뒤의 높이·광고 위치는 그대로.
  loading: () => <div className="flex min-h-[1085px] w-full items-start justify-center pt-[17rem] min-[431px]:min-h-[1034px] lg:min-h-[769px]" role="status">
    <span className="text-sm text-muted-foreground">계산기를 준비하고 있습니다.</span>
  </div>,
});

/**
 * 승인 #10 A14(2026-09-25, 감사 CLIENT-01): 계산기 탭 섬(9개 동적 탭 + 결과 직하 ResultAd)의 청크 실패가
 * error.tsx 로 올라가 홈 본문·광고 전체를 지우지 않게 이 섬만 오류 경계로 감싼다.
 *  - 정상일 때는 children 그대로 — DOM·클래스·광고 위치 불변(자동광고 CSS 경로 불변).
 *  - 실패하면 로딩 자리와 같은 min-h 560 자리에 안내 + 사용자 새로고침 버튼(자동 새로고침 없음 — 광고 재요청 방지).
 *  - 본문 JSX 의 <CalculatorTabs /> 줄과 그 아래 Display2Ad 는 그대로 둔다(광고는 경계 밖).
 */
function CalculatorTabs() {
  return (
    <IslandBoundary
      name="home-calculator-tabs"
      fallback={<IslandFallback className="flex min-h-[560px] w-full items-center justify-center text-center text-sm text-muted-foreground" message="계산기를 불러오지 못했습니다." reloadLabel="새로고침" />}
    >
      <DynamicCalculatorTabs />
    </IslandBoundary>
  );
}
const CoupangBanner = dynamic(() => import("@/components/CoupangBanner"), { ssr: false });
// RL-20(10월 D4-③ 재착륙): 시즌 배너는 정적 import — 서버 HTML 에 서버 날짜(seasonalSeed)로 같은 크기의 보이지 않는 자리를 두고,
// 마운트 뒤 지금 시각으로 종전과 같은 배너를 그린다(src/components/SeasonalBanner.tsx). 종전 dynamic(ssr:false)은
// 하이드레이션·청크 로드 뒤 0 -> 배너 높이로 튀어나와 아래 계산기·Display2Ad 를 밀었다. 감싸는 div·위치는 그대로.

export default function HomeClient({ featuredGuides, socialProof, guideCategories, toolsSection, trafficEngines, seasonalSeed = null }: {
  featuredGuides: ReactNode; socialProof: ReactNode; guideCategories: ReactNode; toolsSection: ReactNode; trafficEngines: ReactNode;
  seasonalSeed?: SeasonalSeed | null;
}) {
  return <div className="w-full bg-background text-foreground">
    {/* Title, explanation and anchor are present before client hydration. */}
    <section className="border-b border-border bg-background pb-10 pt-28 sm:pb-14 sm:pt-36" aria-labelledby="home-title">
      <div className="page-width">
        <div className="relative isolate grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-16">
          <div className="min-w-0 max-w-3xl">
            <p className="ms-eyebrow mb-5"><HeroBadge /></p>
            <h1 id="home-title" data-ms-enter="" className="text-[clamp(2.125rem,5.4vw,4rem)] font-bold leading-[1.15] tracking-[-0.045em]">
              2026 연봉 계산기<br /><span className="text-link">세후 월급을 한눈에.</span>
            </h1>
            <p data-ms-enter="" style={{ "--ms-i": 1 } as CSSProperties} className="ms-description mt-5 max-w-xl">연봉과 가족 조건을 입력해 공제액과 예상 실수령액을 확인하세요. 이직과 저축 계획의 출발점을 만들어 보세요.</p>
            <nav aria-label="계산 시작" data-ms-enter="" style={{ "--ms-i": 2 } as CSSProperties} className="mt-7 flex flex-col flex-wrap gap-3 min-[420px]:flex-row">
              <a href="#calculator-section" className="ms-button ms-button-primary justify-center"><Calculator className="h-[18px] w-[18px]" aria-hidden="true" />내 연봉 실수령액 계산</a>
              <Link href="/salary-db" className="ms-button ms-button-secondary justify-center">회사별 연봉 비교<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            </nav>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">실제 급여와 차이가 날 수 있는 참고용 계산입니다. <Link href="/about" className="font-medium text-link underline underline-offset-4">계산·데이터 기준</Link></p>
          </div>
          <ol className="grid gap-4 border-t border-border pt-5 sm:grid-cols-3 lg:grid-cols-1 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0" aria-label="계산 결과 확인 순서">
            {[["01", "조건 입력", "비과세·가족 조건을 함께"], ["02", "공제 확인", "보험료와 세금의 구성"], ["03", "다음 계획", "오퍼·대출·저축 비교"]].map(([number, title, text]) => <li key={number} className="flex items-start gap-3">
              <span className="mt-0.5 text-xs font-semibold tabular-nums text-muted-foreground" aria-hidden="true">{number}</span><div><p className="text-sm font-semibold">{title}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{text}</p></div>
            </li>)}
          </ol>
          {/* 새 로고 장식 — 절대 위치라 이 칸·아래 첫 광고의 높이와 자리를 바꾸지 않는다 */}
          <HeroBrandMotion />
        </div>
      </div>
    </section>

    {/* 첫 광고는 히어로 바로 아래(9/19 이전 자리). 월급 시계 섹션과 히어로의 세 번째 버튼(#home-work-clock 바로가기)은
        9/19 에 이 광고 위로 들어갔던 UI 라 광고 아래로 내렸다(2026-10-05 운영자 승인 #6, A03·ADS-01). 광고 위로 되돌리지 말 것.
        섹션 위 여백(28~36px)이 있어 광고 아래 첫 탭 대상은 32px 보다 멀다. */}
    <div className="page-width"><HomeTopAd /></div>
    <HomeWorkClockSection />
    {socialProof}
    <div className="bg-background py-8"><SeasonalBanner seed={seasonalSeed} /></div>

    <section id="calculator-section" className="page-width ms-section scroll-mt-24">
      <noscript><p className="ms-panel mb-6">계산기를 사용하려면 자바스크립트를 켜 주세요. <a href="/table/2026/annual" className="font-semibold text-link underline">2026 연봉별 실수령액 표</a>는 바로 읽을 수 있습니다.</p></noscript>
      <CalculatorTabs />
      <div className="mx-auto mt-10 max-w-3xl"><Display2Ad /></div>
    </section>

    {toolsSection}
    {trafficEngines}

    <section className="section-sm border-t border-border bg-card">
      <div className="page-width"><CoupangBanner responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }} /></div>
    </section>

    <section className="ms-section border-t border-border bg-background" aria-labelledby="home-finance-heading">
      <div className="page-width">
        <div className="mb-8 max-w-2xl"><p className="ms-eyebrow">매달의 현금 흐름</p><h2 id="home-finance-heading" className="text-2xl font-semibold tracking-tight sm:text-3xl mt-3">대출과 저축, 조건을 바꾸며 비교하세요.</h2><p className="ms-description mt-3">금리와 기간에 따른 상환액·만기 금액을 확인하세요. 실제 상품 조건은 금융기관에서 확인해야 합니다.</p></div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div><h3 className="mb-3 text-base font-semibold">대출 이자 계산기</h3><div className="ms-surface p-3 sm:p-5"><DeferredHomeCalculator kind="loan" /></div></div>
          <div><h3 className="mb-3 text-base font-semibold">적금 이자 계산기</h3><div className="ms-surface p-3 sm:p-5"><DeferredHomeCalculator kind="deposit" /></div></div>
        </div>
      </div>
    </section>

    {featuredGuides}
    {guideCategories}

    <section className="ms-section border-y border-border bg-card" aria-labelledby="home-guide-heading">
      <div className="page-width flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div className="max-w-xl"><p className="ms-eyebrow inline-flex items-center gap-2"><BookOpen className="h-4 w-4" aria-hidden="true" />계산 다음의 이해</p><h2 id="home-guide-heading" className="text-2xl font-semibold tracking-tight sm:text-3xl mt-3">금융 지식 가이드</h2><p className="ms-description mt-3">세금·보험·급여의 기준을 읽고 내 결과를 해석하세요. 각 글의 출처와 확인 날짜를 함께 살펴보세요.</p></div>
        <Link href="/guides" className="ms-button ms-button-secondary shrink-0">가이드 전체 보기<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
      </div>
    </section>

    <section className="section-pad border-t border-border bg-background"><div className="mx-auto max-w-3xl px-6"><GuideMidAd /></div></section>
    <section className="section-pad bg-background"><div className="mx-auto max-w-5xl px-6"><MultiplexAd /></div></section>
  </div>;
}
