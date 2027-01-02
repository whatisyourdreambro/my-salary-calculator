import Art from "@/components/art/Art";
import { companyArt, industryHubArt } from "@/lib/art/pick";
import { artUrls } from "@/lib/art/urls";
import { Metadata } from "next";
import Link from "@/components/AppLink";
import { permanentRedirect } from "next/navigation";
import { industriesData, getIndustryById } from "@/data/industriesData";
import { jobsData } from "@/data/jobsData";
import { buildPageMetadata } from "@/lib/seo";
import { faqLd, autoBreadcrumbLd, itemListLd } from "@/lib/structuredData";
import { getIndustryAggregate } from "@/lib/salary-data/industryAggregates";
import { formatSalaryKorean } from "@/lib/companyContentBuilder";
import { formatManwonKorean, formatManwonShort, formatManwonShortRange } from "@/lib/manwonFormat";
import { getMonthlyNetEstimateManwon, SALARY_METADATA_ASSUMPTIONS } from "@/lib/salaryMetadataEstimate";
import JsonLd from "@/components/JsonLd";
import { CalcResultAd, InArticleAd, HomeTopAd, GuideMidAd, MultiplexAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import ShareSection from "@/components/ShareSection";
import { INDUSTRY_LISTED_PAIRS, listedRankingLinksForIndustry } from "@/lib/industryCrossLinks";
import { DART_RANKING_YEAR, getIndustryRanking } from "@/lib/salary-data/dartRanking";
import { getDisclosedCompanies } from "@/lib/salary-data/disclosedPay";
import PayRankLine from "@/components/wage/PayRankLine";
import Reels from "@/components/motion/Reels";
import CareerSteps from "@/components/stats/CareerSteps";
import CompanyRace from "@/components/stats/CompanyRace";
import PayRankHill from "@/components/stats/PayRankHill";
import { LinkBar, UNDER } from "@/components/stats/RowBar";
import { jobSalaryHref } from "@/lib/salaryStaticParams";
import "../../../components/stats/looks.css";

export const dynamic = "force-static";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return industriesData.map((ind) => ({ slug: ind.id }));
}

export async function generateMetadata({ params: pendingParams }: Props): Promise<Metadata> {
  const params = await pendingParams;
  const industry = getIndustryById(params.slug);
  if (!industry) return { title: "산업 정보를 찾을 수 없습니다" };

  const aggregate = getIndustryAggregate(industry);
  const companyNote = aggregate
    ? ` DB 등록 ${aggregate.count}개사 회사별 연봉 순위 제공.`
    : "";

  // 연결된 연봉 상세 페이지와 같은 조건의 추정치. 업계 수치는 공식 전수 통계가 아니다.
  const monthlyNetEstimate = getMonthlyNetEstimateManwon(industry.salary.overall);
  const topCompanyHint = aggregate?.topPayer
    ? ` 1위 ${aggregate.topPayer.name.ko}.`
    : "";

  // 금액 표기: 1억 이상은 "1억 3,000만원"(formatManwonKorean), 1억 미만은 종전 문자열과
  // 바이트 단위로 같다 (2026-09-25 B14 META-06 — /job·/salary 제목과 같은 규칙).
  return buildPageMetadata({
    title: `${industry.name} 업계 연봉 2026 — 추정 평균 ${formatManwonKorean(industry.salary.overall)}·회사별 TOP 순위`,
    description: `${industry.name} 업계 추정 평균 연봉 ${formatManwonKorean(industry.salary.overall)}, 월 실수령 추정 ${monthlyNetEstimate}만원(${SALARY_METADATA_ASSUMPTIONS}). 신입 ${formatManwonKorean(industry.salary.entry.avg)}~, 시니어 ${formatManwonKorean(industry.salary.senior.avg)}~.${companyNote}${topCompanyHint}`,
    path: `/industry/${params.slug}`,
    keywords: [
      ...industry.keywords,
      `${industry.name} 연봉`,
      `${industry.name} 평균 연봉`,
      `${industry.name} 업계 연봉`,
      `${industry.name} 회사 연봉`,
    ],
  });
}

const TREND_INFO = {
  rising: { label: "↑ 상승세", color: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300" },
  stable: { label: "→ 보합", color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300" },
  declining: { label: "↓ 하락세", color: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300" },
};

export default async function IndustryPage({ params: pendingParams }: Props) {
  const params = await pendingParams;
  const industry = getIndustryById(params.slug);
  // GSC 404 출혈 차단(7차): 옛 산업 슬러그 → /industry 메인 308
  if (!industry) permanentRedirect("/industry");

  const aggregate = getIndustryAggregate(industry);

  const breadcrumb = autoBreadcrumbLd(`/industry/${industry.id}`, {
    overrides: { industry: "산업별 연봉" },
    leafName: industry.name,
  });

  const faqSchema = faqLd(industry.faqs.map((f) => ({ question: f.q, answer: f.a })));

  const rankSchema =
    aggregate && aggregate.count >= 3
      ? itemListLd({
          name: `${industry.name} 회사별 연봉 순위`,
          items: aggregate.rows.slice(0, 30).map((row) => ({
            name: row.company.name.ko,
            url: `/salary-db/${row.company.id}`,
          })),
        })
      : null;

  const relatedJobs = jobsData.filter((j) => industry.topJobIds.includes(j.id));

  // 연봉이 인접한 산업 5개를 결정적으로 골라 PageRank 분산 방지(SSG 빌드 안정성).
  // 평균 연봉 차이가 작은 순으로 정렬해, 사용자가 같은 연봉대 다른 산업을 비교하기 좋게.
  const relatedIndustries = industriesData
    .filter((i) => i.id !== industry.id)
    .map((i) => ({ industry: i, diff: Math.abs(i.salary.overall - industry.salary.overall) }))
    .sort((a, b) => a.diff - b.diff)
    .slice(0, 5)
    .map((x) => x.industry);

  const trendStyle = TREND_INFO[industry.trend];
  // 같은 업종 상장사 공시 연봉 순위 링크 — 마지막 광고(MultiplexAd) 아래에만 (2026-11-15 SEASONC, app-data-pages ideas[3])
  const listedRankingLinks = listedRankingLinksForIndustry(industry.id);
  // 업종 순위 쪽이 없는 공기업·대기업은 등록 회사 가운데 공시 평균이 확인된 곳을 보여 준다
  const disclosedCompanies =
    aggregate && (industry.id === "public-enterprise" || industry.id === "large-conglomerate")
      ? getDisclosedCompanies(aggregate.rows.map((row) => row.company))
      : null;

  return (
    <>
      <JsonLd data={rankSchema ? [breadcrumb, faqSchema, rankSchema] : [breadcrumb, faqSchema]} />
      {/* pt-header: Header 는 fixed top-0(--header-height 72px)이고 루트 <main> 에는
          상단 패딩이 없다. 이 서브트리의 첫 자식이 상단 광고라 패딩이 없으면
          광고 상단 약 40px 이 헤더 뒤로 들어간다(2026-09-06 실브라우저 실측:
          컨테이너 top=24px vs 헤더 bottom=64px) — 뷰어빌리티 손실 + 라벨 가림.
          사이트의 다른 페이지들이 쓰는 pt-24/pt-28 과 같은 목적의 최소 패딩. */}
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-header">
        <HomeTopAd />

        <div className="max-w-4xl mx-auto px-4 py-8">
          {/* 브레드크럼 */}
          <nav aria-label="현재 위치" className="text-sm text-gray-500 dark:text-gray-400 mb-4 flex items-center gap-1">
            <Link href="/" className="hover:text-blue-600">홈</Link>
            <span aria-hidden="true">/</span>
            <Link href="/industry" className="hover:text-blue-600">산업별 연봉</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page" className="text-gray-800 dark:text-gray-200">{industry.name}</span>
          </nav>

          {/* 헤더 */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  {/* 종전 이모지 줄(36px)의 높이만 차지한다. 광고에서 109px 이라 누르는 그림으로 두지 않는다(120px 넘게 떨어져야 한다) */}
                  <Art name={industryHubArt(industry.id)} big className="-my-2 h-[3.25rem] w-[3.25rem]" />
                  <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${trendStyle.color}`}>
                    {trendStyle.label}
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
                  {industry.name} 업계 연봉 2026
                </h1>
                <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm leading-relaxed max-w-xl">
                  {industry.description}
                </p>
                <p className="mt-2 text-xs text-blue-600 dark:text-blue-400">
                  {industry.trendNote}
                </p>
              </div>
              <div className="sm:text-right flex-shrink-0">
                <div className="text-sm text-gray-500 dark:text-gray-400">업계 추정 평균</div>
                {/* 휴대폰에서는 단추가 금액 옆에 온다 — 단추가 세후 월급을 바로 말한다(직업 쪽과 같은 모양) */}
                <div className="flex items-center justify-between gap-2 sm:block">
                  <div className="whitespace-nowrap text-2xl font-bold leading-9 text-blue-600 wage-min-360px-text-3xl dark:text-blue-400">
                    <Reels text={formatManwonShort(industry.salary.overall)} />
                  </div>
                  <Link
                    href={jobSalaryHref(industry.salary.overall)}
                    className="-my-1 inline-flex min-h-11 items-center whitespace-nowrap rounded-lg bg-blue-600 px-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 min-[360px]:px-3 sm:mb-0 sm:mt-2 sm:min-h-0 wage-py-1-5"
                  >
                    {`세후 월 약 ${getMonthlyNetEstimateManwon(industry.salary.overall).toLocaleString("ko-KR")}만원`}<span className="max-[359px]:hidden">&nbsp;→</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* 경력별 연봉 */}
          <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 px-6 py-5 wage-py-3-5 mb-6 shadow-sm sm:grid sm:grid-cols-[minmax(0,12rem)_1fr] sm:items-center sm:gap-x-8 md:grid-cols-[minmax(0,15rem)_1fr]">
            <div className="ms-big-wrap flex items-baseline justify-between gap-2 sm:block">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">경력별 평균 연봉</h2>
              <p className="whitespace-nowrap text-[13px] text-muted-foreground max-[359px]:hidden sm:mt-1 sm:whitespace-normal sm:text-sm">
                <span className="max-sm:hidden">신입에서 </span>시니어까지 <b className="text-foreground">+{formatManwonShort(industry.salary.senior.avg - industry.salary.entry.avg)}</b>
              </p>
            </div>
            <CareerSteps salary={industry.salary} money={formatManwonShort} range={formatManwonShortRange} href={jobSalaryHref} plot="4.5rem" />
          </section>

          {/* 회사별 연봉 순위 — 실제 등록 회사 데이터 집계 */}
          {aggregate && aggregate.count >= 3 && (
            <section className="relative bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-1 sm:pr-44">
                {industry.name} 회사별 연봉 순위
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 leading-relaxed">
                머니샐러리 DB의 <strong>{industry.name}</strong> 업계{" "}
                <strong className="text-gray-800 dark:text-gray-200">{aggregate.count}개사</strong> 신입 영끌 연봉
                평균은 <strong className="text-blue-600 dark:text-blue-400">{formatSalaryKorean(aggregate.avgEntry)}</strong>,
                중앙값은 {formatSalaryKorean(aggregate.medianEntry)}, 시니어 평균은{" "}
                {formatSalaryKorean(aggregate.avgSenior)} 수준입니다. 추정 주당 근무시간은 약{" "}
                {aggregate.avgWeeklyHours}시간입니다.
              </p>
              {/* 모듈 id industry-list: InternalLinkTracker 위임 클릭 계측(속성만). 이 파일의 목록 3곳(회사·직업·다른 업계)이
                  같은 id 이고 목적지는 dest_tpl(company·job·industry)로 갈린다. 광고는 세 목록 모두의 밖이다. */}
              <div data-msy-module="industry-list">
                <CompanyRace
                  className="mb-3 sm:absolute sm:right-6 sm:top-4 sm:mb-0"
                  pictures={artUrls(aggregate.rows.map(({ company }) => companyArt(company)))}
                  rows={aggregate.rows.map(({ company, entryTotal, seniorTotal }) => ({
                    id: company.id, name: company.name.ko, art: companyArt(company), entry: Math.round(entryTotal / 10_000), senior: Math.round(seniorTotal / 10_000),
                  }))}
                />
              </div>
              <p className="mt-3 text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                ※ 신입 영끌 연봉 = 기본급 + 평균 인센티브. 자체 추정치이며 부서·성과·연도에 따라
                실제 금액과 다를 수 있습니다. 2026년 기준.
              </p>
            </section>
          )}

          <CalcResultAd />

          {/* 주요 직업 */}
          {relatedJobs.length > 0 && (
            <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
                이 업계 주요 직업 연봉
              </h2>
              <div data-msy-module="industry-list" className="space-y-2">
                {relatedJobs.map((job) => (
                  <Link
                    key={job.id}
                    href={`/job/${job.id}`}
                    className={`${UNDER} flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-gray-700/50 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-xl transition-colors group`}
                  >
                    <LinkBar value={job.salary.overall / Math.max(...relatedJobs.map((other) => other.salary.overall))} />
                    <div>
                      <span className="text-sm font-medium text-gray-800 dark:text-gray-200 group-hover:text-blue-700 dark:group-hover:text-blue-300">
                        {job.name}
                      </span>
                      <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">{job.category}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
                        평균 {formatManwonShort(job.salary.overall)}
                      </span>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        신입 {formatManwonShort(job.salary.entry.avg)}~
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <InArticleAd />

          {/* FAQ */}
          {industry.faqs.length > 0 && (
            <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">자주 묻는 질문</h2>
              <div className="space-y-5">
                {industry.faqs.map((faq, i) => (
                  <div key={i} className="border-b border-gray-100 dark:border-gray-700 last:border-0 pb-4 last:pb-0">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-1.5 text-sm sm:text-base">
                      Q. {faq.q}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">{faq.a}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <GuideMidAd />

          {/* 다른 업계 */}
          <section data-msy-module="industry-list" className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">다른 업계 연봉 비교</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {relatedIndustries.map((ind) => (
                <Link
                  key={ind.id}
                  href={`/industry/${ind.id}`}
                  className={`${UNDER} flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-gray-700/50 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-xl transition-colors group`}
                >
                  <LinkBar value={ind.salary.overall / Math.max(industry.salary.overall, ...relatedIndustries.map((other) => other.salary.overall))} />
                  <span className="text-sm font-medium text-gray-800 dark:text-gray-200 group-hover:text-blue-700 dark:group-hover:text-blue-300 flex items-center gap-1.5">
                    <Art name={industryHubArt(ind.id)} lazy className="-my-1 -ml-2.5 -mr-0.5 h-7 w-7" />
                    <span>{ind.name}</span>
                  </span>
                  <span className="text-sm text-blue-600 dark:text-blue-400 font-semibold">
                    {formatManwonShort(ind.salary.overall)}
                  </span>
                </Link>
              ))}
            </div>
            <div className="mt-3 text-center">
              <Link href="/industry" className="text-sm text-blue-600 dark:text-blue-400 hover:underline">
                전체 산업별 연봉 보기 →
              </Link>
            </div>
          </section>

          <CoupangBanner responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }} />

          <ShareSection
            heading="이 업계 연봉, 동료에게도 알려주세요"
            contentType="page"
            className="mt-8"
          />

          {/* 본문 끝 멀티플렉스(관련 콘텐츠형) — 쿠팡·공유 섹션 아래 이탈 지점, 기존 광고 밀림 없음 — 전면 최적화 (운영자 지시 2026-09-02) */}
          <div className="mt-8">
            <MultiplexAd />
          </div>

          {/* 상장사 공시 연봉 순위 교차 링크 — 이 쪽 마지막 광고(MultiplexAd) 아래, 뒤에 광고 없음(광고 위 UI 금지).
              모듈 id 는 이 파일의 다른 업계 목록과 같은 industry-list(목적지 구분은 dest_tpl). 2026-11-15 SEASONC */}
          {listedRankingLinks.length > 0 && (
            <section data-msy-module="industry-list" className="mt-8 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{industry.name} 공시 평균 급여</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-3 leading-relaxed">
                위 추정치와 달리 회사가 {DART_RANKING_YEAR} 사업연도 사업보고서(DART)에 공시한 급여 총액을 직원 수로 나눈 전 직급 평균입니다. 회사
                페이지의 1인 평균 급여와는 조금 다를 수 있습니다.
              </p>
              <ul className="space-y-3">
                {listedRankingLinks.map((link) => {
                  const pair = INDUSTRY_LISTED_PAIRS.find((p) => link.href.endsWith(`/${p.listed}`));
                  const ranking = pair ? getIndustryRanking(pair.listed) : null;
                  return (
                    <li key={link.href} className="rounded-xl border border-gray-200 dark:border-gray-600 p-4">
                      {ranking && (
                        <p className="text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
                          <strong>{link.name}</strong> {ranking.companyCount}곳의 중앙값은 {formatManwonKorean(ranking.medianManwon)},
                          상위 3곳은{" "}
                          {ranking.topRows.slice(0, 3).map((row) => `${row.nameKo} ${formatManwonKorean(row.avgSalaryManwon)}`).join(", ")}입니다.
                        </p>
                      )}
                      <Link
                        href={link.href}
                        className="mt-1 inline-flex min-h-11 items-center text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        {link.name} 공시기업 연봉 순위 →
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {/* 업종 순위 쪽이 없는 공기업·대기업 — 마지막 광고(MultiplexAd) 아래 */}
          {disclosedCompanies && (
            <section data-msy-module="industry-disclosed" className="mt-8 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{industry.name} 공시 평균 급여</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-3 leading-relaxed">
                등록 회사 {aggregate?.count}곳 가운데 {disclosedCompanies.count}곳은 {DART_RANKING_YEAR} 사업연도 직원 평균 급여가 공시로 확인되며,
                중앙값은 {formatManwonKorean(disclosedCompanies.medianManwon)}입니다. 높은 순으로 {disclosedCompanies.rows.length}곳입니다.
              </p>
              <ol className="divide-y wage-divide-gray-100 dark:divide-gray-700 text-sm">
                {disclosedCompanies.rows.map((row) => (
                  <li key={row.id} data-ms-quiet="" className={UNDER}>
                    <LinkBar value={row.avgManwon / disclosedCompanies.rows[0].avgManwon} />
                    <Link href={`/salary-db/${row.id}`} className="flex min-h-11 items-center justify-between gap-4 px-2 hover:underline">
                      <span className="font-medium text-gray-800 dark:text-gray-200">{row.name}</span>
                      <span className="font-bold text-blue-600 dark:text-blue-400 tabular-nums">{formatManwonKorean(row.avgManwon)}</span>
                    </Link>
                  </li>
                ))}
              </ol>
              <p className="mt-3 text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                DART 사업보고서와 알리오 공시(일부는 공시를 인용한 보도) 기준이며, 회사별 출처는 각 회사 페이지에 있습니다.
              </p>
            </section>
          )}

          {/* 이 연봉은 상위 몇 % 인지 한 줄 — 마지막 광고(MultiplexAd) 아래 (2026-12-26) */}
          <div data-msy-module="industry-pay-rank" className="mt-8">
            <PayRankHill manwon={industry.salary.overall}>
              <PayRankLine label={`${industry.name} 추정 평균 연봉`} manwon={industry.salary.overall} basis="salary" />
            </PayRankHill>
          </div>

          {/* MI-13 (2026-11-18 R5 JOBS 재착지, 운영자 질문 2 예): 공기업 연봉 → 공기업·공공기관 연봉 순위 — 마지막 광고(MultiplexAd) 아래 마지막 자식 */}
          {industry.id === "public-enterprise" && (
            <p data-msy-module="industry-after-ads" className="mt-8 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
              공공기관과 지방공기업의 신입 초봉과 평균연봉(ALIO·클린아이 공시)은{" "}
              <Link href="/public-institutions" className="font-bold text-blue-600 dark:text-blue-400 hover:underline">
                공기업·공공기관 연봉 순위
              </Link>
              에서 볼 수 있습니다.
            </p>
          )}
        </div>
      </div>
    </>
  );
}
