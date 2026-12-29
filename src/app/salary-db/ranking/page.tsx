// /salary-db/ranking — 대기업 연봉 순위 (서버 컴포넌트).
//
// 목적: "대기업 연봉 순위"·"대기업 초봉 순위"를 찾는 사람에게 회사가 공시한 평균연봉 순위로 답한다.
// 2026-12-26: 종전 표는 회사 자료의 시니어 총보상 추정이라 1~3위가 외국계 컨설팅 회사였다. 이제 직원 1,000명 이상 공시기업의 평균연봉
//   100위이고(본 쪽 30곳, 31~100위는 마지막 광고 아래), 신입 칸은 확인된 초봉이거나 '약'을 붙인 추정이다. 순위와 금액은
//   src/lib/salary-data/bigCompanyRanking.ts 한 곳에서 나온다 — 표·첫 문장·검색 설명·구조화 데이터가 같은 순위를 쓴다.
//   셈법·확인한 자료·종전 시니어 추정 순위(접힘)는 마지막 광고 아래 BigCompanyRankingMore.tsx 에 있다.
// 광고: HomeTop → 표 → InArticle → 성과급 링크 → CalcResult → 다음 링크 → GuideMid. 광고 위의 높이는 종전보다 커지면 안 된다.
import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { ArrowRight, Trophy } from "lucide-react";
import BigCompanyTable, { BIG_TOP_ROWS_ID } from "@/components/BigCompanyTable";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { BIG_MIN_EMPLOYEES, BIG_OPEN_ROWS, BIG_RANK_ROWS, bigCompanyCount, bigCompanyRows } from "@/lib/salary-data/bigCompanyRanking";
import { DART_RANKING_YEAR } from "@/lib/salary-data/dartRanking";
import { buildPageMetadata } from "@/lib/seo";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import JsonLd from "@/components/JsonLd";
import { breadcrumbLd, itemListLd } from "@/lib/structuredData";
import { HomeTopAd, InArticleAd, GuideMidAd, CalcResultAd } from "@/components/AdPlacement";
import { formatManwonKorean } from "@/lib/manwonFormat";

const TITLE = `대기업 연봉 순위 ${CURRENT_RATES_YEAR} — 평균연봉 공시 TOP ${BIG_RANK_ROWS}과 신입 초봉`;
const minEmployees = BIG_MIN_EMPLOYEES.toLocaleString("ko-KR");
const topThree = bigCompanyRows.slice(0, 3);

export const metadata: Metadata = buildPageMetadata({
  title: TITLE,
  // 검색어 '상장사'는 검색 설명 전용 — 화면 글은 '공시기업'과 상장 여부 단서를 쓴다 (591d437de/SEO-04)
  description: `${DART_RANKING_YEAR}년 대기업 평균연봉은 ${topThree
    .map((row) => `${row.name} ${formatManwonKorean(row.avgSalaryManwon)}`)
    .join(", ")} 순입니다. 직원 ${minEmployees}명 이상 상장사의 사업보고서 평균연봉 ${BIG_RANK_ROWS}위까지와 신입 초봉, 평균 근속, 세후 월급을 한 표로 견줬습니다.`,
  path: "/salary-db/ranking",
  keywords: [
    "대기업 연봉 순위",
    `대기업 연봉 순위 ${CURRENT_RATES_YEAR}`,
    "대기업 평균연봉 순위",
    "대기업 초봉 순위",
    "대기업 신입 초봉",
    "연봉 높은 회사",
    "SK하이닉스 연봉",
  ],
});

// 확인된 초봉도 자료의 금액 그대로가 아니다(성과급이 빠져 있으면 더했다) — '그대로 적었다'고 쓰지 않는다
const NOTICE = "평균연봉은 사업보고서의 급여총액을 직원 수로 나눈 값입니다. 신입은 확인된 초봉에 성과급을 더한 값이고, '약'이 붙은 값은 어림입니다. 회사가 발표한 순위가 아니며 실제 급여를 보장하지 않습니다. 틀린 곳은 사이트 문의로 알려주세요.";

const EXPLANATION = "평균연봉은 신입부터 부장까지 모든 직원의 평균이고 성과급이 들어 있습니다(등기임원 제외). 그래서 성과급을 많이 준 해에는 순위가 오릅니다. 신입은 성과급을 더한 첫해 금액입니다. ";

export default function CompanyRankingPage() {
  // 100위까지 모두 이 쪽에 있다(31위부터는 마지막 광고 아래). 자체 페이지가 있는 회사만 — 자기 자신을 가리키는 항목 금지(RT-09)
  const listLd = itemListLd({
    name: `대기업 평균연봉 순위 TOP ${BIG_RANK_ROWS} (${DART_RANKING_YEAR}년 사업보고서)`,
    items: bigCompanyRows.flatMap((row) => (row.href ? [{ name: row.name, url: row.href, position: row.rank }] : [])),
  });

  return (
    <main className="w-full bg-canvas min-h-screen pb-20">
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "홈", path: "/" },
            { name: "회사 연봉 DB", path: "/salary-db" },
            { name: "연봉 순위", path: "/salary-db/ranking" },
          ]),
          listLd,
        ]}
      />

      {/* Hero */}
      <section className="relative pt-28 pb-12 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-white to-primary/10 -z-10" />
        <div data-ms-enter="each" className="max-w-3xl mx-auto px-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-electric/20 text-electric font-bold text-sm mb-6">
            <Trophy className="w-4 h-4" />
            <span>{`${DART_RANKING_YEAR}년 사업보고서 기준`}</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-navy mb-5 leading-[1.15]">
            대기업 연봉 순위 <span className="text-electric">{CURRENT_RATES_YEAR}</span>
          </h1>
          <p className="text-base leading-relaxed sm:text-lg sm:leading-relaxed text-faint-blue font-medium">
            {/* 한 덩어리 글로 둔다 — 값마다 글 조각이 나뉘면 웹 글꼴이 도착할 때 화면 밀림(CLS)이 커진다(2026-12-25) */}
            {`${DART_RANKING_YEAR}년 평균연봉 1위는 ${topThree[0].name}(${formatManwonKorean(topThree[0].avgSalaryManwon)}), 2위 ${topThree[1].name}(${formatManwonKorean(topThree[1].avgSalaryManwon)}), 3위 ${topThree[2].name}(${formatManwonKorean(topThree[2].avgSalaryManwon)})입니다. 직원 ${minEmployees}명 이상 ${bigCompanyCount}곳 기준입니다.`}
          </p>
        </div>
      </section>

      <div className="page-width max-w-3xl">
        {/* 값의 성격 — 평균연봉은 공시, 신입은 확인된 초봉이거나 추정이라는 것을 표보다 먼저 밝힌다 */}
        <div className="mb-8 break-keep rounded-2xl border border-amber-200 bg-amber-50 p-4 text-[13px] leading-relaxed text-amber-900">
          {/* 굵은 글씨는 '안내' 하나만 — 웹 글꼴이 도착할 때 낱말이 줄 사이를 건너뛰어 화면 밀림(CLS)이 커진다(2026-12-25) */}
          <strong className="font-bold">⚠️ 안내</strong>{` · ${NOTICE}`}
        </div>

        <div className="mb-8">
          <HomeTopAd />
        </div>

        {/* 설명 본문 — 랭킹 기준 명시 (E-E-A-T) */}
        <article className="mb-10">
          <p className="text-[15px] leading-[1.8] text-muted-blue font-medium">
            {EXPLANATION}
            {/* 업종·이름으로 고르는 표로 바로 간다(마지막 광고 아래). 글자는 종전 그대로다 — 굵게 하면 396·525px 에서 한 줄이 는다 */}
            <a href="#big-rest" className="text-electric underline underline-offset-4">{`${BIG_OPEN_ROWS + 1}~${BIG_RANK_ROWS}위`}</a>
            {"와 셈한 방법, 초봉을 확인한 자료는 아래에 있습니다."}
          </p>
        </article>

        {/* 순위표 — 모듈 id ranking-list: InternalLinkTracker 위임 클릭 계측(속성만) */}
        <div data-msy-module="ranking-list" className="ms-bars overflow-hidden rounded-3xl border border-canvas-200 bg-white shadow-sm">
          <BigCompanyTable rows={bigCompanyRows.slice(0, BIG_OPEN_ROWS)} top={bigCompanyRows[0].avgSalaryManwon} bodyId={BIG_TOP_ROWS_ID} caption={`대기업 평균연봉 순위 1위부터 ${BIG_OPEN_ROWS}위`} />
        </div>

        <div className="mt-10">
          <InArticleAd />
        </div>

        {/* 성과급·상여금 시즌 크로스셀 — 회사 연봉 순위 방문자를 성과급 클러스터로 라우팅
            (2026-07-16 신설, 2026-08-17 시즌 문구 갱신 — 7월 만료 표기 제거) */}
        <div className="mt-12">
          <h2 className="text-xl font-black text-navy mb-4">
            성과급·상여금 시즌 — 내 성과급 세후 얼마?
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link
              href="/calc/samsung-bonus"
              className="flex items-center justify-between p-5 rounded-2xl border border-canvas-200 bg-white hover:border-electric transition-colors"
            >
              <span className="font-bold text-navy">
                삼성전자 성과급 계산기
                <span className="block text-xs font-medium text-faint-blue">
                  OPI·TAI 세후 실수령액 시뮬레이션
                </span>
              </span>
              <ArrowRight className="w-5 h-5 text-electric" />
            </Link>
            <Link
              href="/calc/sk-hynix-bonus"
              className="flex items-center justify-between p-5 rounded-2xl border border-canvas-200 bg-white hover:border-electric transition-colors"
            >
              <span className="font-bold text-navy">
                SK하이닉스 성과급 계산기
                <span className="block text-xs font-medium text-faint-blue">
                  2026 합의 현금 50%·자사주 50% 비교
                </span>
              </span>
              <ArrowRight className="w-5 h-5 text-electric" />
            </Link>
            <Link
              href="/tools/finance/bonus"
              className="flex items-center justify-between p-5 rounded-2xl border border-canvas-200 bg-white hover:border-electric transition-colors"
            >
              <span className="font-bold text-navy">
                성과급 세금 계산기
                <span className="block text-xs font-medium text-faint-blue">
                  회사 무관 일반 성과급 세후 계산
                </span>
              </span>
              <ArrowRight className="w-5 h-5 text-electric" />
            </Link>
            <Link
              href="/tools/finance/irp"
              className="flex items-center justify-between p-5 rounded-2xl border border-canvas-200 bg-white hover:border-electric transition-colors"
            >
              <span className="font-bold text-navy">
                IRP·연금저축 절세 계산기
                <span className="block text-xs font-medium text-faint-blue">
                  성과급 받은 달, 세액공제 환급 극대화
                </span>
              </span>
              <ArrowRight className="w-5 h-5 text-electric" />
            </Link>
          </div>
        </div>

        {/* 성과급 크로스셀·다음 액션 그리드 경계 — 전면 최적화 (운영자 지시 2026-09-02) */}
        <div className="mt-10">
          <CalcResultAd />
        </div>

        {/* 다음 액션 — 연봉 순위 검색 클러스터 상호 순환 (2026-07-06 감사 보강) */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            href="/new-employee-salary-2026"
            className="flex items-center justify-between p-5 rounded-2xl border border-canvas-200 bg-white hover:border-electric transition-colors"
          >
            <span className="font-bold text-navy">
              신입 초봉 순위
              <span className="block text-xs font-medium text-faint-blue">
                회사가 직접 밝힌 금액
              </span>
            </span>
            <ArrowRight className="w-5 h-5 text-electric" />
          </Link>
          <Link
            href="/insights/entry-salary-by-industry-2026"
            className="flex items-center justify-between p-5 rounded-2xl border border-canvas-200 bg-white hover:border-electric transition-colors"
          >
            <span className="font-bold text-navy">
              업종별 신입 초봉 순위
              <span className="block text-xs font-medium text-faint-blue">
                데이터 리포트 — 업종별 평균·중앙값 집계
              </span>
            </span>
            <ArrowRight className="w-5 h-5 text-electric" />
          </Link>
          {/* R2 W6 (2026-08-31) — 동일 인텐트("연봉 순위") 상장사 공시 랭킹 도선 */}
          <Link
            href="/salary-db/listed/top-raise"
            className="flex items-center justify-between p-5 rounded-2xl border border-canvas-200 bg-white hover:border-electric transition-colors"
          >
            <span className="font-bold text-navy">
              연봉 인상률 TOP 100
              <span className="block text-xs font-medium text-faint-blue">
                DART 공시 기준 — 급여총액÷인원 산정
              </span>
            </span>
            <ArrowRight className="w-5 h-5 text-electric" />
          </Link>
          <Link
            href="/salary-db/listed"
            className="flex items-center justify-between p-5 rounded-2xl border border-canvas-200 bg-white hover:border-electric transition-colors"
          >
            <span className="font-bold text-navy">
              업종별 공시 연봉 순위
              <span className="block text-xs font-medium text-faint-blue">
                공시기업 업종 28종 공시 평균연봉 순위
              </span>
            </span>
            <ArrowRight className="w-5 h-5 text-electric" />
          </Link>
          <Link
            href="/industry/large-conglomerate"
            className="flex items-center justify-between p-5 rounded-2xl border border-canvas-200 bg-white hover:border-electric transition-colors"
          >
            <span className="font-bold text-navy">
              4대 그룹 연봉 비교
              <span className="block text-xs font-medium text-faint-blue">
                주요 대기업의 직급별 추정 연봉
              </span>
            </span>
            <ArrowRight className="w-5 h-5 text-electric" />
          </Link>
          <Link
            href="/industry/public-enterprise"
            className="flex items-center justify-between p-5 rounded-2xl border border-canvas-200 bg-white hover:border-electric transition-colors"
          >
            <span className="font-bold text-navy">
              공기업 연봉 순위
              <span className="block text-xs font-medium text-faint-blue">
                공공기관·공기업 연봉 비교
              </span>
            </span>
            <ArrowRight className="w-5 h-5 text-electric" />
          </Link>
          <Link
            href="/industry/foreign-company"
            className="flex items-center justify-between p-5 rounded-2xl border border-canvas-200 bg-white hover:border-electric transition-colors"
          >
            <span className="font-bold text-navy">
              외국계 연봉 순위
              <span className="block text-xs font-medium text-faint-blue">
                외국계 기업 연봉 비교
              </span>
            </span>
            <ArrowRight className="w-5 h-5 text-electric" />
          </Link>
          <Link
            href="/salary-db"
            className="flex items-center justify-between p-5 rounded-2xl border border-canvas-200 bg-white hover:border-electric transition-colors"
          >
            <span className="font-bold text-navy">
              회사 연봉 DB 전체 보기
              <span className="block text-xs font-medium text-faint-blue">
                {companyRepository.getAll().length}개사 검색·비교
              </span>
            </span>
            <ArrowRight className="w-5 h-5 text-electric" />
          </Link>
          <Link
            href="/"
            className="flex items-center justify-between p-5 rounded-2xl border border-canvas-200 bg-white hover:border-electric transition-colors"
          >
            <span className="font-bold text-navy">
              내 연봉 실수령액 계산
              <span className="block text-xs font-medium text-faint-blue">
                {CURRENT_RATES_YEAR} 세법 기준 5초 계산
              </span>
            </span>
            <ArrowRight className="w-5 h-5 text-electric" />
          </Link>
        </div>

        {/* 페이지 끝 슬롯 보강 — 다음 액션 탐색 후 이탈 직전 (운영자 승인 2026-07-13) */}
        <div className="mt-10">
          <GuideMidAd />
        </div>
      </div>
    </main>
  );
}
