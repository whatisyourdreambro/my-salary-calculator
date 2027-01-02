import Art from "@/components/art/Art";
import CornerArt from "@/components/art/CornerArt";
import { companyArt, jobArt } from "@/lib/art/pick";
import { Metadata } from "next";
import Link from "@/components/AppLink";
import { comparisonNeighbors } from "@/lib/salaryComparisonNeighbors";
import { permanentRedirect } from "next/navigation";
import { jobsData, getJobById } from "@/data/jobsData";
import { publicEntryWon } from "@/data/publicPay";
import { buildPageMetadata } from "@/lib/seo";
import { faqLd, autoBreadcrumbLd, itemListLd, occupationLd } from "@/lib/structuredData";
import JsonLd from "@/components/JsonLd";
import JobOfficialStats from "@/components/JobOfficialStats";
import JobPayGuide from "@/components/JobPayGuide";
import JobNearbyOccupations from "@/components/JobNearbyOccupations";
import Reels from "@/components/motion/Reels";
import CareerSteps from "@/components/stats/CareerSteps";
import PayRankHill from "@/components/stats/PayRankHill";
import PaySlide from "@/components/stats/PaySlide";
import { LinkBar, UNDER } from "@/components/stats/RowBar";
import JobStepPay from "@/components/JobStepPay";
import { CalcResultAd, InArticleAd, HomeTopAd, GuideMidAd, MultiplexAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import ShareSection from "@/components/ShareSection";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { formatSalaryKorean } from "@/lib/companyContentBuilder";
import { formatManwonKorean, formatManwonShort, formatManwonShortRange } from "@/lib/manwonFormat";
import { resolveJobMeta } from "@/lib/jobSeoOverrides";
import { getMonthlyNetEstimateManwon } from "@/lib/salaryMetadataEstimate";
import { jobSalaryHref } from "@/lib/salaryStaticParams";
import PayRankLine from "@/components/wage/PayRankLine";
import { getOccupationPage, occupationPages } from "@/data/occupations";
import OccupationPage, { occupationMetadata } from "./OccupationPage";
import "../../../components/stats/looks.css";

export const dynamic = "force-static";

// R2 W2 (2026-08-31) — 직업 → 공식 봉급표 페이지 매핑 (실재 라우트만).
// 봉급표 버티컬 4종+공무원 봉급표의 역링크 — "{직업} 월급" 인텐트 정합.
const JOB_PAY_TABLE_LINKS: Record<string, { href: string; label: string }> = {
  soldier: { href: "/military-pay-2026", label: "2026 군인 월급 — 병사·간부 봉급표" },
  "police-officer": { href: "/police-pay-2026", label: "2026 경찰 봉급표 — 순경~경감 호봉표" },
  firefighter: { href: "/firefighter-pay-2026", label: "2026 소방관 봉급표 — 소방사~소방경 호봉표" },
  "elementary-teacher": { href: "/teacher-pay-2026", label: "2026 교사 호봉표 — 유·초·중등 교원" },
  "secondary-teacher": { href: "/teacher-pay-2026", label: "2026 교사 호봉표 — 유·초·중등 교원" },
  "kindergarten-teacher": { href: "/teacher-pay-2026", label: "2026 교사 호봉표 — 유·초·중등 교원" },
  "civil-servant-9": { href: "/civil-servant-pay-2026", label: "2026 공무원 봉급표 — 9급~고위직" },
  "civil-servant-7": { href: "/civil-servant-pay-2026", label: "2026 공무원 봉급표 — 9급~고위직" },
  "civil-servant-5": { href: "/civil-servant-pay-2026", label: "2026 공무원 봉급표 — 9급~고위직" },
};

// MI-12 (2026-09-29, 2026-11-18 R5 JOBS 재착지) — 직업 → 공무원 월급 실수령액 계산기 직종 프리셋 해시
// (calc/civil-servant-net-pay/Client.tsx KIND_HASHES 에 실재). 군무원은 일반직과 같은 봉급표라 #general.
// 직업군인(soldier, 계산기는 병 봉급만)·교수·의사는 대상 아님. 마지막 광고(MultiplexAd) 뒤에만 렌더.
const CIVIL_NET_PAY_ANCHORS: Record<string, string> = {
  "civil-servant-9": "#general",
  "civil-servant-7": "#general",
  "civil-servant-5": "#general",
  "military-civilian": "#general",
  "elementary-teacher": "#teacher",
  "secondary-teacher": "#teacher",
  "kindergarten-teacher": "#teacher",
  "police-officer": "#police",
  firefighter: "#fire",
};

// 2026-12-25 INDEXING-07 — 직업 → 같은 직업의 급여 가이드 한 줄. 마지막 광고(MultiplexAd) 뒤에만 렌더.
const JOB_GUIDE_LINKS: Record<string, { href: string; label: string }> = {
  nurse: { href: "/guides/nurse-salary", label: "간호사 신규·5년차·수간호사 월급 실수령액 표" },
  cpa: { href: "/guides/cpa-salary-table-2026", label: "회계사 빅4·수습·파트너 연봉 정리" },
  banker: { href: "/guides/banker-starting-salary-2026", label: "5대 시중은행 신입 연봉 비교" },
};

interface Props {
  params: Promise<{ slug: string }>;
}

// 2026-12-26 — 주소가 정부 조사로 만든 직업(src/data/occupations 의 111개)이면 화면과 제목을 OccupationPage.tsx 가 맡는다.
export async function generateStaticParams() {
  return [...jobsData.map((job) => ({ slug: job.id })), ...occupationPages.map((page) => ({ slug: page.slug }))];
}

export async function generateMetadata({ params: pendingParams }: Props): Promise<Metadata> {
  const params = await pendingParams;
  const occupation = getOccupationPage(params.slug);
  if (occupation) return occupationMetadata(occupation);
  const job = getJobById(params.slug);
  if (!job) return { title: "직업 정보를 찾을 수 없습니다" };

  // 금액 표기: 1억 이상은 "1억 8,000만원"(formatManwonKorean) — "18,000만원"은 SERP 가독성이
  // 나빠 CTR 을 깎는다. 1억 미만 문자열은 종전과 바이트 단위로 같다 (2026-09-25 B14 META-06).
  // R6-06 (2026-09-27): 직업별 교체 맵(jobSeoOverrides) 경유 — 맵이 비어 있으면 템플릿 그대로.
  const { title, description } = resolveJobMeta(job.id, {
    title: `${job.name} 연봉 2026 — 평균 ${formatManwonKorean(job.salary.overall)}·경력별 급여 비교`,
    description: `${job.name} 연봉 참고 자료: 평균 ${formatManwonKorean(job.salary.overall)}, 신입 ${formatManwonKorean(job.salary.entry.avg)}, 3~5년 ${formatManwonKorean(job.salary.junior.avg)}, 10년 이상 ${formatManwonKorean(job.salary.senior.avg)}. 자료 기준과 경력별 차이를 확인하고 개인 조건으로 실수령액을 계산하세요.`,
  });
  return buildPageMetadata({
    title,
    description,
    path: `/job/${params.slug}`,
    keywords: [
      ...job.keywords,
      `${job.name} 연봉`,
      `${job.name} 월급`,
      `${job.name} 초봉`,
      `${job.name} 신입 연봉`,
      `${job.name} 실수령액`,
    ],
  });
}

// 관련 계산기 버튼 라벨 — 영문 슬러그 → 한글 계산기명 (simpleCalculators 의 title 과 일치)
const CALC_SLUG_LABELS: Record<string, string> = {
  "severance-pay-quick": "퇴직금 계산기",
  "overtime-pay-quick": "야근수당 계산기",
  "night-shift-pay-quick": "야간수당 계산기",
  "earned-income-tax-quick": "근로소득세 계산기",
  "income-tax-bracket-sim": "소득세 누진세율 시뮬레이터",
  "corporate-tax-quick": "법인세 간편 계산",
  "annual-leave-pay-quick": "연차수당 계산",
  "stock-capital-gains-quick": "주식 양도세 간편 계산",
  "dividend-tax-quick": "배당소득세 계산",
  "dividend-yield-quick": "배당 수익률 계산",
  "vat-quick": "부가가치세(VAT) 계산",
  "loan-monthly-payment": "대출 월 상환액 계산",
  "loan-total-interest": "대출 총 이자 계산",
  "registration-tax-quick": "등록면허세 계산",
  "real-estate-capital-gains-quick": "부동산 양도세 간편 계산",
  "real-estate-flip-cost": "단기 매매 부대비용",
  "acquisition-tax-quick": "취득세 계산",
};

// 매핑에 없는 슬러그는 기존 변환(영문 노출) fallback
function calcSlugLabel(slug: string): string {
  return CALC_SLUG_LABELS[slug] ?? slug.replace(/-quick$/, "").replace(/-/g, " ");
}

export default async function JobPage({ params: pendingParams }: Props) {
  const params = await pendingParams;
  const occupation = getOccupationPage(params.slug);
  if (occupation) return <OccupationPage page={occupation} />;
  const job = getJobById(params.slug);
  // GSC 404 출혈 차단(7차): 옛 직업 슬러그 → /job 메인 308
  if (!job) permanentRedirect("/job");

  // 경력별 연봉 표·실수령액 버튼 금액 표기 — compactManwon 직업만 쉼표 없이(값은 그대로, jobsData 주석 참조)
  // 1억 이상은 짧은 억으로 적는다(1.3억원 — "1억 3,000만원"은 광고 위 줄을 늘린다). 1억 미만은 종전 글자 그대로(좁은 카드용 compactManwon 은 쉼표 없이).
  const manwon = (n: number) => (job.compactManwon && n < 10_000 ? `${n}만원` : formatManwonShort(n));
  const manwonRange = (min: number, max: number) =>
    job.compactManwon && max < 10_000 ? `${min}~${max}만원` : formatManwonShortRange(min, max);

  const breadcrumb = autoBreadcrumbLd(`/job/${job.id}`, {
    overrides: { job: "직업별 연봉" },
    leafName: job.name,
  });

  const faqSchema = faqLd(
    job.faqs.map((f) => ({ question: f.q, answer: f.a }))
  );

  // related jobs in same category
  const relatedJobs = comparisonNeighbors(jobsData.filter(j => j.category === job.category), job.id, 6);

  // R2 W2 (2026-08-31) — 봉급표 버티컬 역링크 (봉급표→job 일방통행 해소).
  // 공무원보수규정 별표 원문 봉급표 페이지가 실재하는 직업만 매핑.
  const payTableLink = JOB_PAY_TABLE_LINKS[job.id];
  const guideLink = JOB_GUIDE_LINKS[job.id];

  // ItemList 스키마 — 같은 카테고리 직무 목록으로 SERP 캐러셀 리치결과 노출 기회 확보.
  const rankSchema =
    relatedJobs.length >= 3
      ? itemListLd({
          name: `${job.category} 직무별 연봉`,
          items: relatedJobs.map((j) => ({
            name: `${j.name} 연봉`,
            url: `/job/${j.id}`,
          })),
        })
      : null;

  // 이 직무를 채용하는 등록 기업 (해석 가능한 id만)
  const relatedCompanies = job.relatedCompanyIds.flatMap((id) => {
    const c = companyRepository.getById(id);
    return c ? [c] : [];
  });
  const entryWon = (c: (typeof relatedCompanies)[number]) => publicEntryWon(c.id) ?? c.salary.entry.base + (c.salary.entry.incentive.avgAmount || 0);
  const topOverall = Math.max(job.salary.overall, ...relatedJobs.map((j) => j.salary.overall));

  // Occupation 스키마 (구글 연봉 리치결과) — 정부 공식 통계(officialStats)가 있는
  // 직업만 주입. 임의 수치 금지 원칙: 공식 조사값(중위·사분위, 만원→원 환산)만 사용.
  // 초임 보수·전체 평균은 중위값이 아니므로 넣지 않는다.
  const occupationSchema = job.officialStats && (job.officialStats.statisticKind ?? "median") === "median"
    ? occupationLd({
        name: job.name,
        description: job.description,
        url: `/job/${job.id}`,
        estimatedSalary: {
          median: job.officialStats.medianAnnualManwon * 10000,
          ...(job.officialStats.lowerQuartileManwon !== undefined
            ? { percentile25: job.officialStats.lowerQuartileManwon * 10000 }
            : {}),
          ...(job.officialStats.upperQuartileManwon !== undefined
            ? { percentile75: job.officialStats.upperQuartileManwon * 10000 }
            : {}),
        },
        ...(job.officialStats.classification
          ? { alternateName: job.officialStats.classification }
          : {}),
      })
    : null;

  return (
    <>
      <JsonLd data={[breadcrumb, faqSchema, ...(rankSchema ? [rankSchema] : []), ...(occupationSchema ? [occupationSchema] : [])]} />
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
            <span aria-hidden>/</span>
            <Link href="/job" className="hover:text-blue-600">직업별 연봉</Link>
            <span aria-hidden>/</span>
            <span aria-current="page" className="text-gray-800 dark:text-gray-200">{job.name}</span>
          </nav>

          {/* 헤더 카드 */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 relative p-6 mb-6 shadow-sm">
            <CornerArt art={jobArt(job.id, job.category)} title={job.name} />
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div>
                <span className="inline-block text-xs font-medium px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 mb-2">
                  {job.category}
                </span>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
                  {job.name} 연봉 2026
                </h1>
                <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm leading-relaxed max-w-xl">
                  {job.description}
                </p>
              </div>
              <div className="sm:text-right flex-shrink-0">
                <div className="text-sm text-gray-500 dark:text-gray-400">전체 평균</div>
                {/* 휴대폰에서는 단추가 금액 옆에 온다 — 줄어든 만큼 아래 경력 계단이 높아졌다. 단추가 세후 월급을 바로 말한다 */}
                <div className="flex items-center justify-between gap-2 sm:block">
                  <div className="whitespace-nowrap text-2xl font-bold leading-9 text-blue-600 wage-min-360px-text-3xl dark:text-blue-400">
                    <Reels text={formatManwonShort(job.salary.overall)} />
                  </div>
                  <Link
                    href={jobSalaryHref(job.salary.overall)}
                    className="-my-1 inline-flex min-h-11 items-center whitespace-nowrap rounded-lg bg-blue-600 px-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 min-[360px]:px-3 sm:mb-0 sm:mt-2 sm:min-h-0 wage-py-1-5"
                  >
                    {`세후 월 약 ${getMonthlyNetEstimateManwon(job.salary.overall).toLocaleString("ko-KR")}만원`}<span className="max-[359px]:hidden">&nbsp;→</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* 경력별 연봉 — 태블릿 폭에서는 위 카드의 설명이 한 줄 늘어난 만큼 위아래 여백을 줄인다(아래가 광고다) */}
          <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 wage-py-4 mb-6 shadow-sm sm:grid sm:grid-cols-[minmax(0,12rem)_1fr] sm:grid-rows-[1fr_auto] sm:gap-x-8 md:grid-cols-[minmax(0,15rem)_1fr]">
            <div className="ms-big-wrap flex items-baseline justify-between gap-2 sm:block sm:self-center">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                경력별 평균 연봉
              </h2>
              <p className="whitespace-nowrap text-[13px] text-muted-foreground max-[359px]:hidden sm:mt-1 sm:whitespace-normal sm:text-sm">
                <span className="max-sm:hidden">신입에서 </span>시니어까지 <b className="text-foreground">+{manwon(job.salary.senior.avg - job.salary.entry.avg)}</b>
              </p>
            </div>
            <CareerSteps salary={job.salary} money={manwon} range={manwonRange} href={jobSalaryHref} className="sm:col-start-2 sm:row-span-2 sm:row-start-1" />
            <p className="mt-2 text-xs text-muted-foreground sm:mt-0">
              * 2026년 기준 자체 참고값.
            </p>
          </section>

          <CalcResultAd />

          {/* 정부 공식 통계 (officialStats 가 있는 직업만 렌더 — officialStatsAfterAds 직업은 마지막 광고 아래에서) */}
          {job.officialStats && !job.officialStatsAfterAds && (
            <JobOfficialStats
              jobName={job.name}
              dbOverallManwon={job.salary.overall}
              stats={job.officialStats}
            />
          )}

          {/* 실수령액 바로 계산 — 신입 하한부터 시니어 상한까지 막대로 */}
          <PaySlide
            title="세후 실수령액 바로 계산"
            name={job.name}
            from={job.salary.entry.min}
            to={job.salary.senior.max}
            start={job.salary.overall}
            marks={[["신입", job.salary.entry.avg], ["주니어", job.salary.junior.avg], ["시니어", job.salary.senior.avg]]}
            money={manwon}
            href={jobSalaryHref}
          />

          {/* 자격 요건 */}
          {job.requirements.length > 0 && (
            <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
                주요 자격 요건
              </h2>
              <ul className="space-y-2">
                {job.requirements.map((req, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                    <span className="mt-0.5 text-link flex-shrink-0" aria-hidden>✓</span>
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <InArticleAd />

          {/* FAQ */}
          {job.faqs.length > 0 && (
            <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                자주 묻는 질문
              </h2>
              <div className="space-y-5">
                {job.faqs.map((faq, i) => (
                  <div key={i} className="border-b border-gray-100 dark:border-gray-700 last:border-0 pb-4 last:pb-0">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-1.5 text-sm sm:text-base">
                      Q. {faq.q}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                      {faq.a}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <GuideMidAd />

          {/* 관련 계산기 */}
          {job.relatedCalcSlugs.length > 0 && (
            <section data-msy-module="job-related-calc" className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
                관련 계산기
              </h2>
              <div className="flex flex-wrap gap-2">
                {job.relatedCalcSlugs.map((slug) => (
                  <Link
                    key={slug}
                    href={`/calc/${slug}`}
                    className="px-3 py-1.5 bg-gray-100 dark:bg-gray-700 hover:bg-blue-100 dark:hover:bg-blue-900/40 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
                  >
                    {calcSlugLabel(slug)}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* 이 직무 채용 기업 연봉 */}
          {relatedCompanies.length > 0 && (
            <section data-msy-module="job-companies" className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
                {job.name} 채용 기업 연봉
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {relatedCompanies.map((c) => (
                  <Link
                    key={c.id}
                    href={`/salary-db/${c.id}`}
                    className={`${UNDER} flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-gray-700/50 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-xl transition-colors group`}
                  >
                    <LinkBar value={entryWon(c) / Math.max(...relatedCompanies.map(entryWon))} />
                    <span className="text-sm font-medium text-gray-800 dark:text-gray-200 group-hover:text-blue-700 dark:group-hover:text-blue-300 flex items-center gap-2">
                      <Art name={companyArt(c)} lazy className="-my-1 -ml-2.5 -mr-0.5 h-7 w-7" />
                      <span>{c.name.ko}</span>
                    </span>
                    <span className="text-sm text-blue-600 dark:text-blue-400 font-semibold">
                      {publicEntryWon(c.id) ? "초임 " : "신입 "}{formatSalaryKorean(entryWon(c))}
                    </span>
                  </Link>
                ))}
              </div>
              {/* 상자의 아래 여백(24px) 안에 적어 아래 블록과 광고가 그대로 있다 */}
              {relatedCompanies.some((c) => !publicEntryWon(c.id)) && <p className="-mb-5 mt-1 text-xs leading-4 text-gray-500 dark:text-gray-400">신입 금액은 추정이에요.</p>}
            </section>
          )}

          {/* 공식 봉급표 역링크 — R2 W2 (2026-08-31) */}
          {payTableLink && (
            <section data-msy-module="job-pay-table" className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
                공식 봉급표로 정확히 보기
              </h2>
              <Link
                href={payTableLink.href}
                className="inline-flex items-center px-4 py-2.5 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/40 rounded-xl text-sm font-bold text-blue-700 dark:text-blue-300 transition-colors"
              >
                {payTableLink.label} →
              </Link>
              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                공무원보수규정 별표 원문 수치 — 호봉·계급별 월 봉급과 수당 구조까지 확인할 수 있습니다.
              </p>
            </section>
          )}

          {/* 같은 카테고리 직업 */}
          {relatedJobs.length > 0 && (
            <section data-msy-module="job-siblings" className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
                {job.category} 다른 직업 연봉
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {relatedJobs.map((j) => (
                  <Link
                    key={j.id}
                    href={`/job/${j.id}`}
                    className={`${UNDER} flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-gray-700/50 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-xl transition-colors group`}
                  >
                    <LinkBar value={j.salary.overall / topOverall} />
                    <span className="text-sm font-medium text-gray-800 dark:text-gray-200 group-hover:text-blue-700 dark:group-hover:text-blue-300">
                      {j.name}
                    </span>
                    <span className="text-sm text-blue-600 dark:text-blue-400 font-semibold">
                      평균 {formatManwonShort(j.salary.overall)}
                    </span>
                  </Link>
                ))}
              </div>
              <div className="mt-3 text-center">
                <Link
                  href="/job"
                  className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                >
                  전체 직업 연봉 보기 →
                </Link>
              </div>
            </section>
          )}

          <CoupangBanner responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }} />

          <ShareSection
            heading="이 직업 연봉, 친구에게도 알려주세요"
            contentType="page"
            className="mt-8"
          />

          {/* 본문 끝 멀티플렉스(관련 콘텐츠형) — 쿠팡·공유 섹션 아래 이탈 지점, 기존 광고 밀림 없음 — 전면 최적화 (운영자 지시 2026-09-02) */}
          <div className="mt-8">
            <MultiplexAd />
          </div>

          {/* 9급·7급·5급 공무원 — 호봉별 봉급과 세후 표. 마지막 광고(MultiplexAd) 아래에만 (2026-12-26) */}
          <JobStepPay jobId={job.id} />

          {/* 2026-12-25 에 공식 통계가 새로 생긴 직업 — 광고 위에 새 상자를 두지 않고 마지막 광고(MultiplexAd) 아래에만 그린다 */}
          {job.officialStats && job.officialStatsAfterAds && (
            <div className="mt-8">
              <JobOfficialStats
                jobName={job.name}
                dbOverallManwon={job.salary.overall}
                stats={job.officialStats}
              />
            </div>
          )}

          {/* 직업별 급여 안내 — 마지막 광고(MultiplexAd) 아래. 자료가 있는 직업만 (2026-12-25) */}
          <JobPayGuide jobId={job.id} jobName={job.name} />

          {/* MI-12 (2026-11-18 R5 JOBS 재착지, 운영자 질문 2 예): 공무원 월급 실수령액 계산기 한 줄 — 마지막 광고(MultiplexAd) 아래 마지막 자식 */}
          {CIVIL_NET_PAY_ANCHORS[job.id] && (
            <p data-msy-module="job-after-ads" className="mt-8 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
              {job.name}
              {job.id === "kindergarten-teacher" ? "(국공립 기준)" : ""} 호봉별 세후 월급은{" "}
              <Link
                href={`/calc/civil-servant-net-pay${CIVIL_NET_PAY_ANCHORS[job.id]}`}
                className="font-bold text-blue-600 dark:text-blue-400 hover:underline"
              >
                공무원 월급 실수령액 계산기
              </Link>
              에서 공무원연금 기여금·건강보험료·소득세를 뺀 금액으로 확인할 수 있습니다.
            </p>
          )}

          {/* 이 연봉은 상위 몇 % 인지 한 줄 — 마지막 광고(MultiplexAd) 아래 (2026-12-26) */}
          <div data-msy-module="job-pay-rank" className="mt-8">
            <PayRankHill manwon={job.salary.overall}>
              <PayRankLine label={`${job.name} 평균 연봉(자체 참고값)`} manwon={job.salary.overall} basis="salary" />
            </PayRankHill>
          </div>
          {/* INDEXING-07: 같은 직업의 급여 가이드 한 줄 — 마지막 광고(MultiplexAd) 아래 */}
          {guideLink && (
            <p data-msy-module="job-guide" className="mt-8 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
              함께 볼 가이드:{" "}
              <Link href={guideLink.href} className="font-bold text-blue-600 dark:text-blue-400 hover:underline">
                {guideLink.label}
              </Link>
            </p>
          )}

          {/* 정부 조사로 만든 새 직업 쪽으로 가는 링크 — 마지막 광고(MultiplexAd) 아래 (2026-12-26) */}
          <JobNearbyOccupations jobId={job.id} />
        </div>
      </div>
    </>
  );
}
