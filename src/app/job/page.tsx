import { Metadata } from "next";
import Link from "@/components/AppLink";
import { jobsData, jobsByCategory, JobCategory } from "@/data/jobsData";
import { jobCountGae } from "@/config/site";
import { buildPageMetadata } from "@/lib/seo";
import { Fragment } from "react";
import { HomeTopAd, GuideMidAd, InArticleAd, MultiplexAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import ShareSection from "@/components/ShareSection";
import JsonLd from "@/components/JsonLd";
import { autoBreadcrumbLd } from "@/lib/structuredData";
import SiblingHubsNav from "@/components/SiblingHubsNav";
import { formatManwonShort } from "@/lib/manwonFormat";

export const dynamic = "force-static";

export const metadata: Metadata = buildPageMetadata({
  title: `직업별 연봉 완전 가이드 2026 — ${jobCountGae} 핵심 직종 평균 연봉·실수령액`,
  description:
    `간호사·의사·공무원·교사·개발자·변호사 등 ${jobCountGae} 핵심 직업의 평균 연봉(자체 참고값)과 신입~경력별 실수령액을 한눈에 확인하세요. 직종별 연봉 비교 및 2026년 실수령액 계산기 제공.`,
  path: "/job",
  keywords: [
    "직업별 연봉",
    "직종별 연봉",
    "직업 연봉 비교",
    "간호사 연봉",
    "공무원 연봉",
    "개발자 연봉",
    "의사 연봉",
    "교사 연봉",
    "변호사 연봉",
    "2026 직업 연봉",
  ],
});

const CATEGORY_ORDER: JobCategory[] = [
  "IT/개발",
  "의료",
  "공무원/공공",
  "금융",
  "법률",
  "교육",
  "공학/제조",
  "경영/서비스",
  "미디어/창작",
  "바이오/연구",
];

const CATEGORY_EMOJI: Record<JobCategory, string> = {
  "IT/개발": "💻",
  "의료": "🏥",
  "공무원/공공": "🏛️",
  "금융": "💰",
  "법률": "⚖️",
  "교육": "📚",
  "공학/제조": "⚙️",
  "경영/서비스": "🏢",
  "미디어/창작": "🎬",
  "바이오/연구": "🔬",
};

export default function JobIndexPage() {
  const breadcrumb = autoBreadcrumbLd("/job", {
    overrides: { job: "직업별 연봉" },
  });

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
          {/* 헤더 */}
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
              직업별 연봉 완전 가이드 2026
            </h1>
            <p className="text-gray-600 dark:text-gray-300 text-lg max-w-2xl mx-auto">
              {jobCountGae} 핵심 직종의 신입~경력별 평균 연봉과 실수령액을 한눈에 비교하세요.
              연봉은 자체 참고값입니다.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2 text-sm">
              {CATEGORY_ORDER.map((cat) => (
                <a
                  key={cat}
                  href={`#${cat}`}
                  className="px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 hover:bg-blue-200 transition-colors"
                >
                  <span aria-hidden>{CATEGORY_EMOJI[cat]}</span> {cat}
                </a>
              ))}
            </div>
          </div>

          {/* 형제 허브 — 회사·산업·지역 차원으로 분기 */}
          <SiblingHubsNav currentPath="/job" />

          {/* 카테고리별 직업 목록 */}
          {CATEGORY_ORDER.filter((cat) => jobsByCategory[cat]?.length > 0).map((category, idx) => (
            <Fragment key={category}>
            <section id={category} className="mb-10 scroll-mt-20">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                <span aria-hidden>{CATEGORY_EMOJI[category]}</span>
                <span>{category}</span>
                <span className="text-sm font-normal text-gray-500">
                  ({jobsByCategory[category].length}개 직업)
                </span>
              </h2>
              {/* 모듈 id job-hub: InternalLinkTracker 위임 클릭 계측(속성만). 카테고리 사이 광고는 이 목록 밖(Fragment 형제) */}
              <div data-msy-module="job-hub" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {jobsByCategory[category].map((job) => (
                  <Link
                    key={job.id}
                    href={`/job/${job.id}`}
                    className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 hover:shadow-md hover:border-blue-300 dark:hover:border-blue-600 transition-all group"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {job.name}
                        </h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-1">
                          {job.description.slice(0, 40)}…
                        </p>
                      </div>
                      <div className="text-right ml-2 flex-shrink-0">
                        <div className="text-sm font-bold text-blue-600 dark:text-blue-400">
                          평균 {formatManwonShort(job.salary.overall)}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                          신입 {formatManwonShort(job.salary.entry.avg)}~
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
            {/* 3번째 카테고리(공무원/공공) 뒤 섹션 경계 중간 광고 — GUIDE_MID 는 이 페이지 미사용 슬롯(layout 없음) — 전면 최적화 (운영자 지시 2026-09-02) */}
            {idx === 2 && (
              <div className="mb-10">
                <GuideMidAd />
              </div>
            )}
            </Fragment>
          ))}

          <InArticleAd />
          <CoupangBanner responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }} />

          {/* 총 요약 */}
          <div className="mt-8 bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6 text-center">
            <p className="text-gray-600 dark:text-gray-300 text-sm">
              총 <strong className="text-blue-600 dark:text-blue-400">{jobsData.length}개 직업</strong>의
              연봉 데이터를 제공하고 있습니다. 각 직업 페이지에서 신입~경력별 상세 연봉과
              실수령액을 계산해보세요.
            </p>
          </div>

          {/* 목록 하단 멀티플렉스 — env 미설정 시 렌더 안 함 (기존 광고와 요약 섹션 간격 확보) */}
          <div className="mt-8">
            <MultiplexAd />
          </div>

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
