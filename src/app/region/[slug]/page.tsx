// src/app/region/[slug]/page.tsx
// 지역별 연봉 상세 페이지 — "{지역} 평균 연봉" 롱테일 검색어 커버

import Art from "@/components/art/Art";
import { regionArt } from "@/lib/art/pick";
import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { permanentRedirect } from "next/navigation";
import { regionsData, getRegionById } from "@/data/regionsData";
import { industriesData } from "@/data/industriesData";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { buildPageMetadata } from "@/lib/seo";
import { formatManwonKorean, formatManwonShort, formatManwonShortRange } from "@/lib/manwonFormat";
import { getMonthlyNetEstimateManwon, SALARY_METADATA_ASSUMPTIONS } from "@/lib/salaryMetadataEstimate";
import { faqLd, autoBreadcrumbLd, itemListLd } from "@/lib/structuredData";
import { CalcResultAd, InArticleAd, HomeTopAd, GuideMidAd, MultiplexAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import ShareSection from "@/components/ShareSection";
import JsonLd from "@/components/JsonLd";
import { comparisonNeighbors } from "@/lib/salaryComparisonNeighbors";
import { getRegionDisclosedPay } from "@/lib/salary-data/disclosedPay";
import { DART_RANKING_YEAR } from "@/lib/salary-data/dartRanking";
import { REGION_HQ_DATE } from "@/data/dart/regionHeadquarters";
import RegionDistrictPay from "@/components/wage/RegionDistrictPay";
import { OFFICIAL_WAGE_STATS } from "@/data/officialWageStats";
import { regionAverage, regionDistricts, sortByAverage } from "@/lib/regionAverage";
import { jobSalaryHref, nearestSitemapGridAmount } from "@/lib/salaryStaticParams";
import Reels from "@/components/motion/Reels";
import CareerSteps from "@/components/stats/CareerSteps";
import PaySlide from "@/components/stats/PaySlide";
import RankStrip from "@/components/stats/RankStrip";
import RowBar, { BARS, BaseBar, LinkBar, UNDER } from "@/components/stats/RowBar";
import "../../../components/stats/looks.css";

// 지역의 topIndustries(한국어 표시명) → /industry/[id] 매칭.
// 정확 일치 우선, 그 다음 부분 포함(예: "IT·소프트웨어" → "IT").
function findIndustryByName(name: string) {
  const direct = industriesData.find((i) => i.name === name);
  if (direct) return direct;
  const norm = name.replace(/[·\s/\-]/g, "");
  return industriesData.find((i) => {
    const a = i.name.replace(/[·\s/\-]/g, "");
    return a.includes(norm) || norm.includes(a);
  });
}

export const dynamic = "force-static";

export function generateStaticParams() {
  return regionsData.map((region) => ({ slug: region.id }));
}

export async function generateMetadata({
  params: pendingParams,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const params = await pendingParams;
  const region = getRegionById(params.slug);
  if (!region) return { title: "Not Found" };

  // 시·도 17곳의 평균은 국세청 통계, 판교·여의도는 자체 추정이다. 세후는 연결된 연봉 상세 페이지와 같은 조건으로 셈한다.
  const average = regionAverage(region);
  const monthlyNetEstimate = getMonthlyNetEstimateManwon(average.manwon);
  const { rows: districts, units } = regionDistricts(region);
  const levels = `신입 ${formatManwonKorean(region.salary.entry.avg)}~, 시니어 ${formatManwonKorean(region.salary.senior.avg)}~`;

  // 금액 표기: 1억 이상은 "1억 2,000만원"(formatManwonKorean), 1억 미만은 종전 문자열과
  // 바이트 단위로 같다 (2026-09-25 B14 META-06 — /job·/industry 와 같은 규칙).
  return buildPageMetadata({
    ...(average.official ? {
      title: `${region.nameShort} 평균 연봉 ${formatManwonKorean(average.manwon)} — ${OFFICIAL_WAGE_STATS.year}년 ${districts.length ? `${units}별 순위` : "국세청 통계"}`,
      description: `${region.nameShort}에 사는 근로자의 ${OFFICIAL_WAGE_STATS.year}년 평균 연봉은 ${formatManwonKorean(average.manwon)}(국세청), 월 실수령 추정 ${monthlyNetEstimate}만원입니다(${SALARY_METADATA_ASSUMPTIONS}). ${districts.length ? `${districts.slice(0, 2).map(([name]) => name).join("·")} 등 ${units}별 평균과 ` : ""}1억 넘는 비율 ${average.over100mPercent}%.`,
    } : {
      title: `${region.nameShort} 평균 연봉 추정 ${formatManwonKorean(average.manwon)} — 세후 월 ${monthlyNetEstimate}만원`,
      description: `${region.name} 추정 평균 연봉 ${formatManwonKorean(average.manwon)}, 월 실수령 추정 ${monthlyNetEstimate}만원(${SALARY_METADATA_ASSUMPTIONS}). ${levels}.`,
    }),
    path: `/region/${region.id}`,
    keywords: [
      ...region.keywords,
      `${region.nameShort} 연봉`,
      `${region.nameShort} 평균 연봉`,
      `${region.nameShort} 월급`,
      `${region.name} 연봉`,
    ],
  });
}

// 지역 대표 기업명을 회사 DB와 매칭 (정확 일치 또는 별칭).
function resolveCompany(name: string) {
  const norm = (s: string) => s.replace(/\s+/g, "");
  const target = norm(name);
  return companyRepository
    .getAll()
    .find(
      (c) =>
        norm(c.name.ko) === target ||
        (c.aliases?.some((a) => norm(a) === target) ?? false)
    );
}

function OtherRegions({ currentId }: { currentId: string }) {
  const sorted = [...regionsData].sort((a, b) => regionAverage(b).manwon - regionAverage(a).manwon || a.id.localeCompare(b.id));
  const picks = comparisonNeighbors(sorted, currentId, 5);
  const most = Math.max(...picks.map((r) => regionAverage(r).manwon));

  return (
    <section className="mt-10">
      <h2 className="text-xl font-black text-navy dark:text-canvas-50 mb-4">
        비슷한 연봉 구간의 지역 비교
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {picks.map((r) => (
          <Link
            key={r.id}
            href={`/region/${r.id}`}
            className={`${UNDER} group flex min-h-14 items-center gap-3 rounded-2xl border border-canvas-200 bg-white px-4 py-2 transition-colors hover:border-electric lg:flex-col lg:gap-1 lg:p-4 dark:border-canvas-700 dark:bg-canvas-900 dark:hover:border-electric`}
          >
            <BaseBar value={regionAverage(r).manwon / most} />
            <Art name={regionArt(r.id)} lazy className="-my-1 -ml-2 -mr-1 h-10 w-10 lg:mx-0 lg:h-11 lg:w-11" />
            <p className="text-sm font-bold text-navy transition-colors group-hover:text-electric dark:text-canvas-50">
              {r.nameShort}{regionAverage(r).official ? "" : " (추정)"}
            </p>
            <p className="ml-auto text-lg font-black text-electric lg:ml-0">
              {formatManwonShort(regionAverage(r).manwon)}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}

/** 본사가 이 지역에 있는 회사의 공시 평균 급여 — 지역마다 값이 다른 유일한 공식 자료. 마지막 광고 아래에서만 렌더한다. */
function RegionDisclosedPaySection({ regionId, nameShort }: { regionId: string; nameShort: string }) {
  const pay = getRegionDisclosedPay(regionId);
  if (!pay) return null;
  const [year, month, day] = REGION_HQ_DATE.split("-").map(Number);
  const mostPaid = Math.max(...pay.largestEmployers.map((row) => row.avgManwon));
  return (
    <section
      aria-labelledby="region-disclosed-heading"
      data-msy-module="region-disclosed"
      className="mt-10 bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-700 rounded-2xl p-6"
    >
      <h2 id="region-disclosed-heading" className="text-xl font-black text-navy dark:text-canvas-50 mb-3">
        {nameShort}에 본사를 둔 회사의 공시 평균 급여
      </h2>
      <p className="text-sm leading-7 text-muted-blue dark:text-canvas-300">
        본사가 {nameShort}에 있고 {DART_RANKING_YEAR} 사업연도 사업보고서를 낸 회사 가운데 평균 급여를 비교할 수 있는{" "}
        {pay.companyCount.toLocaleString("ko-KR")}곳의 중앙값은{" "}
        <strong className="text-electric">{formatManwonKorean(pay.medianManwon)}</strong>입니다. 이 가운데 직원이 많은{" "}
        {pay.largestEmployers.length}곳은 아래와 같습니다.
      </p>
      <div className={BARS}>
      <table className="ms-tight-table mt-4 w-full text-sm">
        <caption className="sr-only">{nameShort} 본사 회사의 공시 평균 급여와 직원 수</caption>
        <thead>
          <tr>
            <th scope="col">회사</th>
            <th scope="col" className="text-right">평균 급여</th>
            <th scope="col" className="text-right">직원 수</th>
          </tr>
        </thead>
        <tbody>
          {pay.largestEmployers.map((row) => (
            <tr key={row.key} data-ms-quiet="">
              <th scope="row" className="bg-transparent font-bold text-navy dark:text-canvas-100">
                <RowBar value={row.avgManwon / mostPaid} />
                {row.href ? (
                  <Link href={row.href} className="text-electric underline underline-offset-4">
                    {row.name}
                  </Link>
                ) : (
                  row.name
                )}
              </th>
              <td className="text-right tabular-nums">{formatManwonKorean(row.avgManwon)}</td>
              <td className="text-right tabular-nums">{row.employeeCount.toLocaleString("ko-KR")}명</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      <p className="mt-3 text-xs leading-6 text-muted-blue dark:text-canvas-400">
        다른 지역 사업장까지 합친 회사 전체 평균이라 {nameShort} 근무자만의 급여가 아닙니다. 중앙값은 공시된 급여 총액을 직원 수로 나눈
        회사별 평균으로 구했고, 이 값이 회사가 공시한 1인 평균과 10% 넘게 다른 곳 등은 뺐습니다. 출처: 금융감독원 전자공시(DART)
        사업보고서·기업개황, 일부 공공기관은 알리오. 본사 주소는 {year}년 {month}월 {day}일 기준입니다.
        {regionId === "pangyo" && " 판교는 판교테크노밸리와 그 주변 도로명 주소로 골랐습니다."}
      </p>
    </section>
  );
}

export default async function RegionDetailPage({
  params: pendingParams,
}: {
  params: Promise<{ slug: string }>;
}) {
  const params = await pendingParams;
  const region = getRegionById(params.slug);
  // GSC 404 출혈 차단(7차): 옛 지역 슬러그 → /region 메인 308
  if (!region) permanentRedirect("/region");

  const breadcrumbSchema = autoBreadcrumbLd(`/region/${region.id}`, {
    overrides: { region: "지역별 연봉" },
    leafName: region.nameShort,
  });
  const faqSchema = faqLd(region.faqs.map((f) => ({ question: f.q, answer: f.a })));

  // ItemList 스키마 — 지역별 연봉 순위로 SERP 캐러셀 리치결과 노출 기회 확보.
  const rankSchema = itemListLd({
    name: "지역별 평균 연봉 순위",
    items: sortByAverage(regionsData)
      .map((r) => ({ name: `${r.nameShort} 평균 연봉`, url: `/region/${r.id}` })),
  });

  // 실수령액 계산기 링크용 원 단위 변환
  const average = regionAverage(region);
  const overallWon = nearestSitemapGridAmount(average.manwon * 10000); // 있는 /salary 쪽 가운데 가장 가까운 금액
  const provinces = sortByAverage(regionsData).filter((r) => regionAverage(r).official);
  const matchedPay = region.topIndustries.map((industry) => findIndustryByName(industry)?.salary.overall ?? 0);

  return (
    <main className="w-full min-h-screen bg-canvas pb-20">
      <JsonLd data={[breadcrumbSchema, faqSchema, rankSchema]} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-24">
        {/* 브레드크럼 */}
        <nav aria-label="현재 위치" className="flex items-center gap-2 text-sm text-muted-blue dark:text-canvas-400 mb-6 flex-wrap">
          <Link href="/" className="hover:text-electric transition-colors">
            홈
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/region" className="hover:text-electric transition-colors">
            지역별 연봉
          </Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="text-navy dark:text-canvas-50 font-bold">{region.nameShort}</span>
        </nav>

        {/* 헤더 */}
        <header className="mb-10">
          <div className="flex items-center gap-4 mb-4">
            <Art name={regionArt(region.id)} big auto tap className="-my-0.5 h-[3.25rem] w-[3.25rem]" />
            <div>
              <p className="text-sm font-bold text-muted-blue dark:text-canvas-400 uppercase tracking-wider mb-1">
                {region.name}
              </p>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-navy dark:text-canvas-50">
                {region.nameShort} 평균 연봉
              </h1>
            </div>
          </div>

          {/* 시·도는 국세청 평균(사는 곳 기준), 판교·여의도는 자체 추정 + 실수령액 링크 — 첫 광고 위라 종전보다 길어지면 안 된다 */}
          <div className={`rounded-2xl border border-electric/20 bg-gradient-to-r wage-electric-10 p-5 dark:from-electric/20 dark:to-primary/20 ${average.official ? "ms-big-one grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-3 gap-y-1.5 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center sm:gap-x-7" : "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"}`}>
            <div>
              <p className="text-sm leading-5 text-muted-blue dark:text-canvas-300">{average.official ? `${OFFICIAL_WAGE_STATS.year}년 평균 연봉 (국세청)` : "2026년 추정 평균 연봉"}</p>
              <p className="whitespace-nowrap text-[2.5rem] font-black leading-[3rem] text-electric wage-min-360px-text-5xl">
                <Reels text={average.manwon.toLocaleString("ko-KR")} />
                <span className="ml-1 text-xl font-bold text-muted-blue min-[360px]:text-2xl dark:text-canvas-300">만원</span>
              </p>
              {!average.official && <p className="text-xs text-muted-blue dark:text-canvas-400 mt-2">{region.trendNote}</p>}
            </div>
            {/* 단추가 답을 먼저 말한다 — 누르면 같은 금액의 공제 내역으로 간다 */}
            <Link
              href={`/salary/${overallWon}`}
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-electric px-3 text-[13px] font-bold leading-[1.125rem] text-white transition-colors hover:bg-electric/90 min-[360px]:px-4 sm:col-start-3 sm:row-start-1 sm:min-h-12 sm:text-sm"
            >
              <span className="text-center">세후 월 약<br className={average.official ? "" : "hidden"} /> {getMonthlyNetEstimateManwon(average.manwon).toLocaleString("ko-KR")}만원 →</span>
            </Link>
            {average.official && (
              <>
                <div className="col-span-full sm:col-span-1 sm:col-start-2 sm:row-start-1">
                  <RankStrip name={region.nameShort} value={average.manwon} others={provinces.map((r) => [r.nameShort, regionAverage(r).manwon] as const)} />
                </div>
                <p className="col-span-full text-xs leading-4 text-muted-blue dark:text-canvas-400">
                  {`시·도 ${provinces.length}곳 중 ${provinces.findIndex((r) => r.id === region.id) + 1}위, 1억 넘는 사람 ${average.over100mPercent}% (사는 곳 기준 총급여 평균)`}
                </p>
              </>
            )}
          </div>
        </header>

        {/* 상단 광고 */}
        <HomeTopAd />

        {/* 경력별 연봉 3열 카드 */}
        <section className="mt-10">
          <h2 className="text-xl font-black text-navy dark:text-canvas-50 mb-4">
            경력별 추정 연봉
          </h2>
          {/* 640px 부터는 종전 카드 셋(228px)의 자리에 둘을 나란히 — 아래 광고 때문에 더 높이지 않는다 */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-canvas-200 bg-white px-5 pb-4 pt-3 dark:border-canvas-700 dark:bg-canvas-900">
              <CareerSteps salary={region.salary} money={formatManwonShort} range={formatManwonShortRange} href={jobSalaryHref} plot="5rem" />
            </div>
            <PaySlide
              title="내 연봉은 한 달에 얼마로 들어올까"
              heading={false}
              name={region.nameShort}
              from={region.salary.entry.min}
              to={region.salary.senior.max}
              start={region.salary.junior.avg}
              marks={[["신입", region.salary.entry.avg], ["3~5년", region.salary.junior.avg], ["10년+", region.salary.senior.avg]]}
              money={formatManwonShort}
              href={jobSalaryHref}
              stacked
            />
          </div>
          <p className="mt-2 text-xs leading-4 text-muted-blue dark:text-canvas-400">자체 추정값입니다. 세후 월급은 본인 1명, 비과세 월 20만원으로 셈했습니다.</p>
        </section>

        {/* 지역 설명 */}
        <section className="mt-10 bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-700 rounded-2xl p-6">
          <h2 className="text-xl font-black text-navy dark:text-canvas-50 mb-3">
            {region.nameShort} 연봉 특징
          </h2>
          <p className="text-base leading-7 text-muted-blue dark:text-canvas-300">
            {region.description}
          </p>
        </section>

        {/* 주요 산업 — 매칭되는 /industry/[id]로 cross-link해 PageRank 양방향 흐름 */}
        <section className="mt-8">
          <h2 className="text-xl font-black text-navy dark:text-canvas-50 mb-4">
            {region.nameShort} 주요 산업
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {region.topIndustries.map((industry, idx) => {
              const matched = findIndustryByName(industry);
              const body = (
                <>
                  <span className="text-xl font-black text-electric opacity-75">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="font-bold text-navy dark:text-canvas-100 flex-1">{industry}</span>
                  {matched && (
                    <span className="text-electric text-sm font-bold">
                      추정 {formatManwonShort(matched.salary.overall)} →
                    </span>
                  )}
                </>
              );
              return matched ? (
                <Link
                  key={industry}
                  href={`/industry/${matched.id}`}
                  className={`${UNDER} group flex items-center gap-3 p-4 bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-700 rounded-xl hover:border-electric transition-colors`}
                >
                  <LinkBar value={matched.salary.overall / Math.max(...matchedPay)} />
                  {body}
                </Link>
              ) : (
                <div
                  key={industry}
                  className="flex items-center gap-3 p-4 bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-700 rounded-xl"
                >
                  {body}
                </div>
              );
            })}
          </div>
        </section>

        {/* 대표 기업 */}
        <section className="mt-8">
          <h2 className="text-xl font-black text-navy dark:text-canvas-50 mb-4">
            {region.nameShort} 대표 기업
          </h2>
          <div className="flex flex-wrap gap-3">
            {region.majorCompanies.map((company) => {
              const matched = resolveCompany(company);
              return matched ? (
                <Link
                  key={company}
                  href={`/salary-db/${matched.id}`}
                  className="inline-flex min-h-11 items-center gap-[3px] px-4 sm:min-h-[2.375rem] bg-white dark:bg-canvas-900 border border-electric/30 hover:border-electric rounded-full text-sm font-bold text-navy dark:text-canvas-200 hover:text-electric transition-colors"
                >
                  {company} <span className="text-electric">연봉 →</span>
                </Link>
              ) : (
                <span
                  key={company}
                  className="inline-flex min-h-11 items-center px-4 sm:min-h-[2.375rem] bg-canvas-50 dark:bg-canvas-800 border border-canvas-200 dark:border-canvas-700 rounded-full text-sm font-bold text-navy dark:text-canvas-200"
                >
                  {company}
                </span>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-muted-blue dark:text-canvas-400">
            <Link href="/salary-db" className="text-electric font-bold hover:underline">
              전체 회사 DB 검색하기 →
            </Link>
          </p>
        </section>

        {/* 본문 중간 광고 */}
        <div className="mt-10">
          <GuideMidAd />
        </div>

        {/* 직업 허브 분기 — region이 dead-end 되지 않도록 직업/회사 차원으로 분기 */}
        <section className="mt-8 bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-700 rounded-2xl p-6">
          <h2 className="text-lg font-black text-navy dark:text-canvas-50 mb-3">
            {region.nameShort} 연봉 비교
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <Link
              href="/job"
              className="flex items-center gap-2 p-3 bg-canvas-50 dark:bg-canvas-800 border border-canvas-200 dark:border-canvas-700 rounded-xl hover:border-electric transition-colors"
            >
              <span className="text-electric font-black">→</span>
              <span className="text-sm font-bold text-navy dark:text-canvas-100">직업별 연봉</span>
            </Link>
            <Link
              href="/industry"
              className="flex items-center gap-2 p-3 bg-canvas-50 dark:bg-canvas-800 border border-canvas-200 dark:border-canvas-700 rounded-xl hover:border-electric transition-colors"
            >
              <span className="text-electric font-black">→</span>
              <span className="text-sm font-bold text-navy dark:text-canvas-100">산업별 연봉</span>
            </Link>
            <Link
              href="/salary-db"
              className="flex items-center gap-2 p-3 bg-canvas-50 dark:bg-canvas-800 border border-canvas-200 dark:border-canvas-700 rounded-xl hover:border-electric transition-colors"
            >
              <span className="text-electric font-black">→</span>
              <span className="text-sm font-bold text-navy dark:text-canvas-100">회사별 연봉</span>
            </Link>
          </div>
        </section>

        {/* 중간 광고 */}
        <div className="mt-10">
          <CalcResultAd />
        </div>

        {/* FAQ 섹션 */}
        <section className="mt-10">
          <h2 className="text-xl font-black text-navy dark:text-canvas-50 mb-6">
            자주 묻는 질문 — {region.nameShort} 연봉
          </h2>
          <div className="space-y-4">
            {region.faqs.map((faq, idx) => (
              <details
                key={idx}
                className="group bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-700 rounded-2xl overflow-hidden"
              >
                <summary className="flex items-center justify-between p-6 cursor-pointer font-bold text-navy dark:text-canvas-50 list-none hover:text-electric transition-colors">
                  <span className="flex items-start gap-3">
                    <span className="text-electric font-black shrink-0">Q.</span>
                    {faq.q}
                  </span>
                  <span className="text-muted-blue dark:text-canvas-400 group-open:rotate-180 transition-transform ml-4 shrink-0">
                    ▼
                  </span>
                </summary>
                <div className="px-6 pb-6 pt-2 border-t border-canvas-100 dark:border-canvas-700">
                  <div className="flex items-start gap-3 text-muted-blue dark:text-canvas-300 leading-7">
                    <span className="text-electric font-black shrink-0">A.</span>
                    <p>{faq.a}</p>
                  </div>
                </div>
              </details>
            ))}
          </div>
        </section>

        {/* 인아티클 광고 */}
        <div className="mt-10">
          <InArticleAd />
        </div>

        {/* 다른 지역 비교 */}
        <OtherRegions currentId={region.id} />

        {/* 쿠팡 배너 */}
        <div className="mt-10">
          <CoupangBanner
            responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }}
          />
        </div>

        {/* 다음 단계 */}
        <section className="mt-10 bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-700 rounded-2xl p-6">
          <h2 className="text-lg font-black text-navy dark:text-canvas-50 mb-4">
            다음 단계 — 직접 계산해보기
          </h2>
          <ul className="space-y-2 text-sm">
            <li>
              <Link
                href={`/salary/${overallWon}`}
                className="text-electric hover:underline font-bold"
              >
                → {region.nameShort} 평균 연봉 {formatManwonKorean(average.manwon)} 실수령액 계산
              </Link>
            </li>
            <li>
              <Link href="/region" className="text-electric hover:underline font-bold">
                → 전국 지역별 연봉 비교 리스트
              </Link>
            </li>
            <li>
              <Link href="/salary-db" className="text-electric hover:underline font-bold">
                → 회사별 연봉 DB 검색
              </Link>
            </li>
            <li>
              <Link href="/calc" className="text-electric hover:underline font-bold">
                → 전체 금융 계산기 둘러보기
              </Link>
            </li>
          </ul>
        </section>

        {/* 본문 끝 멀티플렉스(관련 콘텐츠형) — 쿠팡·다음 단계 섹션 전부 아래, 기존 광고 밀림 없음 — 전면 최적화 (운영자 지시 2026-09-02) */}
        <div className="mt-10">
          <MultiplexAd />
        </div>

        {/* 시·군·구 평균과 지역별 공시 자료 — 마지막 광고(MultiplexAd) 아래, 뒤에 광고 없음 */}
        <RegionDistrictPay region={region} />
        <RegionDisclosedPaySection regionId={region.id} nameShort={region.nameShort} />

        {/* 공유 버튼 — 마지막 광고 아래(하이드레이션 뒤에 나타나도 광고가 밀리지 않게, OF4 A1). 광고 위로 되돌리지 말 것. */}
        <ShareSection
          heading="우리 지역 연봉, 친구에게도 알려주세요"
          contentType="page"
          className="mt-10"
        />
      </div>
    </main>
  );
}
