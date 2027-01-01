import Art from "@/components/art/Art";
import { industryHubArt } from "@/lib/art/pick";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import { Metadata } from "next";
import Link from "@/components/AppLink";
import { industriesData } from "@/data/industriesData";
import { buildPageMetadata } from "@/lib/seo";
import { industryCountGae } from "@/config/site";
import { Fragment } from "react";
import { HomeTopAd, GuideMidAd, MultiplexAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import ShareSection from "@/components/ShareSection";
import JsonLd from "@/components/JsonLd";
import { autoBreadcrumbLd } from "@/lib/structuredData";
import SiblingHubsNav from "@/components/SiblingHubsNav";
import BusinessPayTable from "@/components/wage/BusinessPayTable";
import PayRange from "@/components/stats/PayRange";
import { BUSINESS_2025 } from "@/data/officialWageGroups.generated";
import { OFFICIAL_WAGE_STATS } from "@/data/officialWageStats";
import { formatManwonKorean, formatManwonShort } from "@/lib/manwonFormat";
import "../../components/stats/looks.css";

export const dynamic = "force-static";

/** 평균이 가장 높은 업태(국세청) */
const [topBusiness] = BUSINESS_2025;

export const metadata: Metadata = buildPageMetadata({
  title: `산업별·업종별 평균 연봉 ${CURRENT_RATES_YEAR} — IT·금융·의료 비교`,
  description: `${topBusiness[0]} 평균 연봉은 ${formatManwonKorean(topBusiness[2])}으로 업종 가운데 가장 높습니다(국세청 ${OFFICIAL_WAGE_STATS.year}년 귀속). IT·반도체·금융·의료 등 ${industryCountGae} 업계의 추정 평균과 신입~경력 연봉, 실수령액을 견줬습니다.`,
  path: "/industry",
  keywords: [
    "산업별 연봉",
    "업계별 연봉",
    "업종별 연봉",
    "IT 업계 연봉",
    "금융권 연봉",
    "의료 업계 연봉",
    "반도체 업계 연봉",
    `산업별 평균 연봉 ${CURRENT_RATES_YEAR}`,
  ],
});

const TREND_COLOR = {
  rising: "text-green-700 dark:text-green-400",
  stable: "text-yellow-700 dark:text-yellow-400",
  declining: "text-red-500 dark:text-red-400",
};
const TREND_LABEL = { rising: "↑ 상승", stable: "→ 보합", declining: "↓ 하락" };

export default function IndustryIndexPage() {
  const breadcrumb = autoBreadcrumbLd("/industry", {
    overrides: { industry: "산업별 연봉" },
  });

  const sorted = [...industriesData].sort((a, b) => b.salary.overall - a.salary.overall);
  const longest = Math.max(...industriesData.map((industry) => industry.salary.senior.avg));

  return (
    <>
      <JsonLd data={[breadcrumb]} />
      {/* pt-header: Header 는 fixed top-0(--header-height 72px)이고 루트 <main> 에는
          상단 패딩이 없다. 이 서브트리의 첫 자식이 상단 광고라 패딩이 없으면
          광고 상단 약 40px 이 헤더 뒤로 들어간다(2026-09-06 실브라우저 실측:
          컨테이너 top=24px vs 헤더 bottom=64px) — 뷰어빌리티 손실 + 라벨 가림.
          사이트의 다른 페이지들이 쓰는 pt-24/pt-28 과 같은 목적의 최소 패딩. */}
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-header">
        <HomeTopAd />
        <div className="max-w-5xl mx-auto px-4 py-8">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
              {`산업별 평균 연봉 ${CURRENT_RATES_YEAR}`}
            </h1>
            <p className="text-gray-600 dark:text-gray-300 text-lg max-w-2xl mx-auto">
              {`${OFFICIAL_WAGE_STATS.year}년 평균은 ${topBusiness[0]}이 ${formatManwonKorean(topBusiness[2])}으로 가장 높습니다(국세청).`}
            </p>
          </div>

          {/* 형제 허브 — 회사·직업·지역 차원으로 분기 */}
          <SiblingHubsNav currentPath="/industry" />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {sorted.map((industry, idx) => (
              <Fragment key={industry.id}>
              <Link
                href={`/industry/${industry.id}`}
                className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 px-5 py-4 hover:shadow-md wage-blue-300 dark:hover:border-blue-600 transition-all group"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {/* 40px 그림이 이모지가 쓰던 자리(28×32px)만 차지한다 — 넘치는 만큼은 왼쪽 여백에 기댄다 */}
                    <Art name={industryHubArt(industry.id)} lazy className="-my-1 -ml-2.5 -mr-0.5 h-10 w-10" />
                    <h2 className="font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {industry.name}
                    </h2>
                  </div>
                  <span className={`text-xs font-medium ${TREND_COLOR[industry.trend]}`}>
                    {TREND_LABEL[industry.trend]}
                  </span>
                </div>
                {/* 평균은 크게, 신입에서 시니어까지는 한 줄로 — 줄의 끝은 모든 업계가 같아 길이로 견줄 수 있다. 종전 세 줄(72px)과 같은 높이 */}
                <p className="flex items-baseline justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">추정 평균</span>
                  <span className="text-2xl font-bold leading-8 text-blue-600 dark:text-blue-400">{formatManwonShort(industry.salary.overall)}</span>
                </p>
                <div className="mb-1 mt-1"><PayRange entry={industry.salary.entry.avg} avg={industry.salary.overall} senior={industry.salary.senior.avg} max={longest} /></div>
                <p className="flex justify-between text-xs leading-4 text-gray-600 dark:text-gray-300">
                  <span>신입 {formatManwonShort(industry.salary.entry.avg)}~</span>
                  <span>시니어 {formatManwonShort(industry.salary.senior.avg)}~</span>
                </p>
                <p className="mt-3 text-xs text-gray-600 dark:text-gray-400 line-clamp-2">
                  {industry.trendNote}
                </p>
              </Link>
              {/* 6번째 카드 뒤 목록 중간 광고(그리드 전폭 — 6은 1·2·3열 공배수라 모든 브레이크포인트에서 행 경계에 정확히 걸림) — GUIDE_MID 는 이 페이지 미사용 슬롯(layout 없음) — 전면 최적화 (운영자 지시 2026-09-02) */}
              {idx === 5 && (
                <div className="sm:col-span-2 lg:col-span-3">
                  <GuideMidAd />
                </div>
              )}
              </Fragment>
            ))}
          </div>

          {/* 목록 그리드 하단 멀티플렉스 — env 미설정 시 렌더 안 함 */}
          <div className="mt-8">
            <MultiplexAd />
          </div>

          <CoupangBanner responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }} />

          {/* 업태별 공식 평균 — 마지막 광고 아래 */}
          <BusinessPayTable />

          <ShareSection contentType="page" className="mt-8" />

          {/* 2026-12-26: 마지막 광고 아래 한 줄 — 다른 나라와 비교하려는 사람에게 */}
          <p className="mt-8 text-center text-sm text-gray-600 dark:text-gray-300">
            다른 나라 월급이 궁금하다면 <Link href="/global" className="font-semibold text-blue-600 underline underline-offset-4 dark:text-blue-400">나라별 평균 연봉 순위</Link>를 보세요.
          </p>
        </div>
      </div>
    </>
  );
}
