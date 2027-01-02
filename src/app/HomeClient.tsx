// 홈 본문 — 2026-12-27 부터 서버가 그린다(이름은 다른 파일·점검 도구가 찾으므로 그대로 둔다). 움직이는 것은 섬 몇 개뿐이라
// 글과 마크업을 스크립트로 다시 보내지 않는다. 계산기 탭·쿠팡의 동적 로드는 src/components/home/HomeIslands.tsx.
import type { ReactNode } from "react";
import { ArrowRight, Calculator, BookOpen } from "lucide-react";
import Link from "@/components/AppLink";
import HeroBadge from "@/components/HeroBadge";
import HeroBrandMotion from "@/components/home/HeroBrandMotion";
import DeferredHomeCalculator from "@/components/home/DeferredHomeCalculator";
import HomeWorkClockSection from "@/components/home/HomeWorkClockSection";
import Art from "@/components/art/Art";
import clockStyles from "@/components/home/home-work-clock.module.css";
import { CalculatorTabs, CoupangBanner } from "@/components/home/HomeIslands";
import PayQuick from "@/components/pay/PayQuick";
import { HomeTopAd, GuideMidAd, Display2Ad, MultiplexAd } from "@/components/AdPlacement";
import SeasonalBanner from "@/components/SeasonalBanner";
import type { SeasonalSeed } from "@/lib/seasonalCalendar";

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
          <div data-ms-enter="each" className="min-w-0 max-w-3xl">
            <p className="ms-eyebrow mb-5"><HeroBadge /></p>
            <h1 id="home-title" className="text-[clamp(2.125rem,5.4vw,4rem)] font-bold leading-[1.15] tracking-[-0.045em]">
              2027 연봉 계산기<br /><span className="text-link">세후 월급을 한눈에.</span>
            </h1>
            <p className="ms-description mt-5 max-w-xl">연봉과 가족 조건을 입력해 공제액과 예상 실수령액을 확인하세요. 이직과 저축 계획의 출발점을 만들어 보세요.</p>
            <nav aria-label="계산 시작" className="mt-7 flex flex-col flex-wrap gap-3 min-[420px]:flex-row">
              <a href="#calculator-section" className="ms-button ms-button-primary justify-center"><Calculator className="h-[18px] w-[18px]" aria-hidden="true" />내 연봉 실수령액 계산</a>
              <Link href="/salary-db" className="ms-button ms-button-secondary justify-center">회사별 연봉 찾기<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            </nav>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">실제 급여와 차이가 날 수 있는 참고용 계산입니다. <Link href="/about" className="whitespace-nowrap font-medium text-link underline underline-offset-4">계산·데이터 기준</Link></p>
          </div>
          {/* 막대를 밀면 바로 답한다. 종전의 글 세 줄(01~03)과 같은 높이 — 바로 아래가 첫 광고다 */}
          <PayQuick />
          {/* 새 로고 장식 — 절대 위치라 이 칸·아래 첫 광고의 높이와 자리를 바꾸지 않는다 */}
          <HeroBrandMotion />
        </div>
      </div>
    </section>

    {/* 첫 광고는 히어로 바로 아래(9/19 이전 자리). 월급 시계 섹션과 히어로의 세 번째 버튼(#home-work-clock 바로가기)은
        9/19 에 이 광고 위로 들어갔던 UI 라 광고 아래로 내렸다(2026-10-05 운영자 승인 #6, A03·ADS-01). 광고 위로 되돌리지 말 것.
        섹션 위 여백(28~36px)이 있어 광고 아래 첫 탭 대상은 32px 보다 멀다. */}
    <div className="page-width"><HomeTopAd /></div>
    <HomeWorkClockSection art={<Art name="stopwatch" big lazy tap className={`ms-art-float ${clockStyles.art}`} />} />
    {socialProof}
    <div className="bg-background py-8"><SeasonalBanner seed={seasonalSeed} /></div>

    {/* 바로가기로 오면 계산기 탭이 머리글 바로 아래에 — 이 구역의 위 여백이 머리글 자리를 대신한다. 종전(scroll-mt-24)에는 위의 시즌 배너가 먼저 보였다 */}
    <section id="calculator-section" className="page-width ms-section -scroll-mt-9 lg:-scroll-mt-14">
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
