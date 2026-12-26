// src/app/region/page.tsx
// 지역별 평균 연봉 허브 페이지 — "서울 평균 연봉", "부산 연봉" 등 지역 검색어 커버

import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import Link from "@/components/AppLink";
import type { Metadata } from "next";
import { regionsData } from "@/data/regionsData";
import { buildPageMetadata } from "@/lib/seo";
import { REGION_COUNT } from "@/config/site";
import { autoBreadcrumbLd } from "@/lib/structuredData";
import { Fragment } from "react";
import { HomeTopAd, GuideMidAd, MultiplexAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import ShareSection from "@/components/ShareSection";
import JsonLd from "@/components/JsonLd";
import SiblingHubsNav from "@/components/SiblingHubsNav";
import RegionRankTables from "@/components/wage/RegionRankTables";
import { OFFICIAL_WAGE_STATS } from "@/data/officialWageStats";
import { formatManwonKorean, formatManwonShort } from "@/lib/manwonFormat";
import { regionAverage, sortByAverage } from "@/lib/regionAverage";
import { nearestSitemapGridAmount } from "@/lib/salaryStaticParams";

export const dynamic = "force-static";

/** 지역의 평균 연봉 — 시·도는 국세청 통계, 판교·여의도는 자체 추정(src/lib/regionAverage.ts) */
function averageOf(id: string): string {
  return formatManwonKorean(regionAverage(regionsData.find((region) => region.id === id)!).manwon);
}

export const metadata: Metadata = buildPageMetadata({
  title: `지역별 평균 연봉 ${CURRENT_RATES_YEAR} — 시·도와 시·군·구 순위`,
  description: `서울에 사는 근로자의 평균 연봉은 ${averageOf("seoul")}으로 가장 높고 세종 ${averageOf("sejong")}, 울산 ${averageOf("ulsan")} 순입니다(국세청 ${OFFICIAL_WAGE_STATS.year}년 귀속). 17개 시·도와 평균이 높은 시·군·구 20곳을 실었습니다.`,
  path: "/region",
  keywords: [
    "지역별 평균 연봉",
    "서울 평균 연봉",
    "부산 연봉",
    "판교 연봉",
    "지역 연봉 비교",
    "시군구 평균 연봉",
  ],
});

const COST_LABEL: Record<string, string> = {
  "very-high": "생활비 매우 높음",
  high: "생활비 높음",
  medium: "생활비 보통",
  low: "생활비 저렴",
};

const COST_COLOR: Record<string, string> = {
  "very-high": "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
  high: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300",
  medium: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300",
  low: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
};

export default function RegionIndexPage() {
  const breadcrumbLd = autoBreadcrumbLd("/region", {
    overrides: { region: "지역별 연봉" },
  });

  // 국세청 평균이 높은 시·도부터, 공식 통계가 없는 판교·여의도는 맨 뒤에
  const sorted = sortByAverage(regionsData);
  const provinces = sorted.filter((region) => regionAverage(region).official);
  const [highest, lowest] = [provinces[0], provinces[provinces.length - 1]].map((region) => ({ name: region.nameShort, manwon: regionAverage(region).manwon }));
  const salaryHref = (id: string) => `/salary/${nearestSitemapGridAmount(regionAverage(regionsData.find((region) => region.id === id)!).manwon * 10_000)}`;

  return (
    <main className="w-full min-h-screen bg-canvas pb-20">
      <JsonLd data={breadcrumbLd} />

      {/* Hero */}
      <section className="relative pt-28 pb-14 overflow-hidden text-center">
        <div className="absolute inset-0 bg-gradient-to-br from-canvas via-white to-blue-50 dark:from-canvas dark:via-canvas-900 dark:to-blue-950 -z-10" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-primary/10 rounded-full blur-[120px] -z-10" />

        <div className="relative z-10 max-w-4xl mx-auto px-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary font-bold text-sm mb-6">
            📍 지역별 연봉 리포트
          </div>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight mb-5 leading-[1.15] text-navy dark:text-canvas-50">
            전국 지역별{" "}
            <span className="text-electric">평균 연봉 비교</span>
          </h1>
          <p className="text-lg sm:text-xl text-muted-blue dark:text-canvas-300 mb-6 max-w-2xl mx-auto font-medium">
            서울부터 제주까지 17개 시·도의
            <br className="sm:hidden" /> 국세청 {OFFICIAL_WAGE_STATS.year}년 평균 연봉을 비교하세요.
          </p>

          {/* 요약 통계 */}
          <div className="flex flex-wrap justify-center gap-6 text-sm font-bold text-muted-blue dark:text-canvas-400">
            <div>
              <span className="text-electric text-2xl font-black">{REGION_COUNT}</span>
              <span className="ml-1">개 지역</span>
            </div>
            <div>
              <span className="text-electric text-2xl font-black">{highest.manwon.toLocaleString("ko-KR")}</span>
              <span className="ml-1">만원 최고 ({highest.name})</span>
            </div>
            <div>
              <span className="text-electric text-2xl font-black">{lowest.manwon.toLocaleString("ko-KR")}</span>
              <span className="ml-1">만원 최저 ({lowest.name})</span>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 상단 광고 */}
        <div className="mb-10">
          <HomeTopAd />
        </div>

        {/* 형제 허브 — 회사·직업·산업 차원으로 분기 */}
        <SiblingHubsNav currentPath="/region" />

        {/* 지역 카드 그리드 */}
        <section>
          <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mb-6">
            지역별 평균 연봉 현황
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {sorted.map((region, idx) => (
              <Fragment key={region.id}>
              <Link
                href={`/region/${region.id}`}
                className="group block"
              >
                <div className="h-full bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-700 rounded-2xl p-6 hover:border-electric dark:hover:border-electric hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5">
                  {/* 헤더 */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <span aria-hidden="true" className="text-3xl">{region.emoji}</span>
                      <div>
                        <p className="font-black text-navy dark:text-canvas-50 text-lg leading-tight group-hover:text-electric transition-colors">
                          {region.nameShort}
                        </p>
                        <p className="text-xs text-muted-blue dark:text-canvas-400 mt-0.5">
                          {region.name}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-bold px-2 py-1 rounded-full ${COST_COLOR[region.costOfLiving]}`}
                    >
                      {COST_LABEL[region.costOfLiving]}
                    </span>
                  </div>

                  {/* 평균 연봉 */}
                  <div className="bg-canvas-50 dark:bg-canvas-800 rounded-xl p-4 mb-4">
                    <p className="text-xs text-muted-blue dark:text-canvas-400 mb-1">
                      {regionAverage(region).official ? `${OFFICIAL_WAGE_STATS.year}년 평균 연봉` : "추정 평균 연봉"}
                    </p>
                    <p className="text-3xl font-black text-electric">
                      {regionAverage(region).manwon.toLocaleString("ko-KR")}
                      <span className="text-base font-bold text-muted-blue dark:text-canvas-400 ml-1">
                        만원
                      </span>
                    </p>
                  </div>

                  {/* 경력별 연봉 */}
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-blue dark:text-canvas-400">신입 추정</span>
                      <span className="font-bold text-foreground dark:text-canvas-200">
                        {formatManwonShort(region.salary.entry.avg)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-blue dark:text-canvas-400">3~5년 추정</span>
                      <span className="font-bold text-foreground dark:text-canvas-200">
                        {formatManwonShort(region.salary.junior.avg)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-blue dark:text-canvas-400">10년+ 추정</span>
                      <span className="font-bold text-foreground dark:text-canvas-200">
                        {formatManwonShort(region.salary.senior.avg)}
                      </span>
                    </div>
                  </div>

                  {/* 주요 산업 태그 */}
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {region.topIndustries.slice(0, 3).map((ind) => (
                      <span
                        key={ind}
                        className="text-xs px-2 py-0.5 rounded-full bg-canvas-100 dark:bg-canvas-700 text-muted-blue dark:text-canvas-300"
                      >
                        {ind}
                      </span>
                    ))}
                  </div>

                  {/* 더보기 화살표 */}
                  <div className="mt-4 pt-4 border-t border-canvas-100 dark:border-canvas-700 flex justify-between items-center text-xs font-bold text-primary">
                    <span>상세 분석 보기</span>
                    <span aria-hidden="true">→</span>
                  </div>
                </div>
              </Link>
              {/* 6번째 카드 뒤 목록 중간 광고(그리드 전폭) — GUIDE_MID 는 이 페이지 미사용 슬롯(layout 없음) — 전면 최적화 (운영자 지시 2026-09-02) */}
              {idx === 5 && (
                <div className="sm:col-span-2 lg:col-span-3">
                  <GuideMidAd />
                </div>
              )}
              </Fragment>
            ))}
          </div>
        </section>

        {/* 중간 광고 + 쿠팡 */}
        <div className="mt-14 mb-10 max-w-3xl mx-auto">
          <CoupangBanner
            responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }}
          />
        </div>

        {/* 연봉 비교 인사이트 */}
        <section className="mt-10 bg-white dark:bg-canvas-900 rounded-2xl border border-canvas-200 dark:border-canvas-700 p-8">
          <h2 className="text-xl font-black text-navy dark:text-canvas-50 mb-4">
            지역별 연봉, 어디서 얼마나 차이 날까?
          </h2>
          <div className="prose prose-slate dark:prose-invert max-w-none text-sm leading-7 text-muted-blue dark:text-canvas-300">
            <p>
              {`국세청 ${OFFICIAL_WAGE_STATS.year}년 귀속 통계에서 ${highest.name}(${formatManwonKorean(highest.manwon)})의 평균은 ${lowest.name}(${formatManwonKorean(lowest.manwon)})의 ${(highest.manwon / lowest.manwon).toFixed(1)}배입니다. 세종(${averageOf("sejong")})과 울산(${averageOf("ulsan")})이 서울 다음으로 높고, 경기(${averageOf("gyeonggi")})가 뒤를 잇습니다.`}
            </p>
            <p>
              사는 곳으로 나눈 통계이고, 판교·여의도와 경력별 금액은 자체 추정입니다. 실제 제안 연봉으로 실수령액을 비교해보세요.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={salaryHref("seoul")}
              className="inline-flex items-center gap-1 text-sm font-bold text-electric hover:underline"
            >
              서울 평균({averageOf("seoul")}) 실수령액 계산 →
            </Link>
            <Link
              href={salaryHref("sejong")}
              className="inline-flex items-center gap-1 text-sm font-bold text-electric hover:underline"
            >
              세종 평균({averageOf("sejong")}) 실수령액 계산 →
            </Link>
          </div>
        </section>

        {/* 목록 하단 멀티플렉스 — env 미설정 시 렌더 안 함 (쿠팡 배너와 인사이트 섹션 간격 확보) */}
        <div className="mt-10 max-w-3xl mx-auto">
          <MultiplexAd />
        </div>

        {/* 시·도 순위와 평균이 높은 시·군·구 — 마지막 광고(MultiplexAd) 아래 */}
        <RegionRankTables />

        <ShareSection contentType="page" className="mt-10" />
      </div>
    </main>
  );
}
