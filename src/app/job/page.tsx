import { Metadata } from "next";
import Link from "@/components/AppLink";
import { jobsData, jobsByCategory, JobCategory } from "@/data/jobsData";
import { occupations } from "@/data/occupations";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import { occupationRanking } from "@/lib/occupationRanking";
import { buildPageMetadata } from "@/lib/seo";
import { Fragment } from "react";
import { HomeTopAd, GuideMidAd, InArticleAd, MultiplexAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import ShareSection from "@/components/ShareSection";
import JsonLd from "@/components/JsonLd";
import { autoBreadcrumbLd } from "@/lib/structuredData";
import OccupationRanking from "@/components/OccupationRanking";
import SiblingHubsNav from "@/components/SiblingHubsNav";
import { formatManwonKorean, formatManwonShort } from "@/lib/manwonFormat";

export const dynamic = "force-static";

// 2026-12-26 — 상단을 정부 조사 461개 직업의 순위로 바꿨다. 머리의 높이는 종전(소개 글 + 분야 단추)을 어느 폭에서도 넘지 않는다.
const HEADING = `직업별 연봉 순위 ${CURRENT_RATES_YEAR}`;
const SURVEY = `한국고용정보원 ${occupations[0].surveyYear}년 재직자 조사`;
const TOP_TEN = occupationRanking.slice(0, 10);
/** 좁은 칸에 맞춘 짧은 이름 */
const SHORT_NAMES: Readonly<Record<string, string>> = { K000000990: "대학 총장·학장" };
const shortName = (row: (typeof TOP_TEN)[number]) => SHORT_NAMES[row.occupation.code] ?? row.label;
const TOP_THREE = TOP_TEN.slice(0, 3);

export const metadata: Metadata = buildPageMetadata({
  title: `${HEADING} — ${occupations.length}개 직업 하위·중위·상위`,
  description: `연봉이 가장 높은 직업은 ${TOP_THREE.map((row) => `${shortName(row)} ${formatManwonKorean(row.occupation.pay[1])}`).join(", ")}입니다(${SURVEY} 중위). ${occupations.length}개 직업의 하위·중위·상위 연봉과 문과·전문직 순위를 분야별로 봅니다.`,
  path: "/job",
  keywords: [
    "직업별 연봉 순위",
    "연봉 높은 직업 순위",
    "직업별 연봉",
    "직종별 연봉",
    "문과 직업 연봉 순위",
    "전문직 연봉 순위",
    "직업 연봉 비교",
    `${CURRENT_RATES_YEAR} 직업 연봉`,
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
          {/* 머리 — 상위 10개 직업. ★ 아래에 광고가 있다: 줄 높이와 칸 수는 종전 머리의 높이(320px 폭 320 · 382px 248 · 414px 220 ·
              550px 184 · 1013px 이상 148)를 넘지 않게 맞춘 값이다. 글이나 줄을 더할 때는 320~1442px 를 모두 재고 나서 한다. */}
          <header className="mb-8">
            <div className="flex items-center justify-between gap-2">
              <h1 className="whitespace-nowrap text-[22px] font-bold leading-8 text-gray-900 min-[360px]:text-2xl min-[360px]:leading-8 min-[1013px]:text-3xl min-[1013px]:leading-9 dark:text-white">{HEADING}</h1>
              <a href="#ranking" className="shrink-0 text-[13px] font-semibold leading-8 text-blue-600 underline underline-offset-4 dark:text-blue-400"><span className="hidden min-[360px]:inline">{occupations.length}개 </span>전체 보기</a>
            </div>
            <p className="mt-1 text-[13px] leading-[19px] text-gray-600 min-[1013px]:text-sm min-[1013px]:leading-5 dark:text-gray-300">
              {`중위 연봉은 ${TOP_THREE.map((row) => `${shortName(row)} ${formatManwonShort(row.occupation.pay[1])}`).join(", ")} 순으로 높습니다(${SURVEY}). 아래 카드의 평균은 참고값입니다.`}
            </p>
            {/* 두 칸(360px 미만은 금액을 이름 아래로) → 550px 부터 세 칸 → 1013px 부터 다섯 칸. 줄을 격자로 놓아도 표로 읽히게 role 을 적는다 */}
            <table role="table" data-msy-module="job-hub" className="mt-2 block text-[13px] leading-[18px] [&_:is(td,th)]:border-0 [&_:is(td,th)]:bg-transparent [&_:is(td,th)]:p-0 [&_:is(td,th)]:text-[13px]">
              <caption className="sr-only">{`중위 연봉이 높은 직업 10개(${SURVEY}, 중위가 같으면 상위 25%가 높은 순)`}</caption>
              <thead className="sr-only">
                <tr>
                  <th scope="col">순위</th>
                  <th scope="col">직업</th>
                  <th scope="col">중위 연봉</th>
                </tr>
              </thead>
              <tbody role="rowgroup" className="grid grid-flow-col grid-cols-2 grid-rows-5 gap-x-3 min-[550px]:grid-cols-3 min-[550px]:grid-rows-4 min-[550px]:gap-x-4 min-[1013px]:grid-flow-row min-[1013px]:grid-cols-5 min-[1013px]:grid-rows-2">
                {TOP_TEN.map((row, index) => (
                  <tr key={row.occupation.code} role="row" className="grid h-10 grid-cols-[1.125rem_minmax(0,1fr)] content-center items-center gap-x-1 border-b border-gray-200 min-[360px]:h-9 min-[360px]:grid-cols-[1.125rem_minmax(0,1fr)_auto] min-[382px]:h-7 min-[414px]:h-[23px] min-[550px]:h-[25px] min-[1013px]:h-9 dark:border-gray-700">
                    <td role="cell" className="tabular-nums text-gray-500 dark:text-gray-400">{index + 1}</td>
                    <th role="rowheader" scope="row" className="truncate font-semibold text-gray-900 dark:text-white">
                      {row.href ? <Link href={row.href} className="underline decoration-gray-300 underline-offset-4 hover:text-blue-600 dark:decoration-gray-600">{shortName(row)}</Link> : shortName(row)}
                    </th>
                    <td role="cell" className="col-start-2 font-bold tabular-nums text-blue-600 min-[360px]:col-start-3 dark:text-blue-400">{formatManwonShort(row.occupation.pay[1])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </header>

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
              위 <strong className="text-blue-600 dark:text-blue-400">{jobsData.length}개 직업</strong>의
              평균은 참고값입니다. 각 직업 페이지에서 신입~경력별 연봉과
              실수령액을 계산해보세요.
            </p>
          </div>

          {/* 목록 하단 멀티플렉스 — env 미설정 시 렌더 안 함 (기존 광고와 요약 섹션 간격 확보) */}
          <div className="mt-8">
            <MultiplexAd />
          </div>

          {/* 461개 전체 순위와 짧은 순위 셋 — 마지막 광고(MultiplexAd) 아래에만 */}
          <OccupationRanking />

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
