// src/app/insights/bonus-payout-history-2026/page.tsx
//
// 회사별 성과급 한 표 — 2026-12-26 에 '지급률 기록 세 표'(데이터 리포트 3호, 2026-08-23)를 바꾼 쪽.
//  - 위: 회사마다 가장 최근에 준 비율·날짜·세후와 2027년 발표(src/data/bonusSeason2027.ts), 공공기관 경영평가 성과급.
//  - 마지막 광고 아래(insights/@below): 종전 세 표(PayoutHistoryTables, src/data/bonusData.ts — scripts/verify-bonus-data.mjs 로 원본 대조).
// ★비율끼리 순위를 매기지 않는다 — 곱하는 기준이 회사마다 다르다.
// 발표가 보도되면 bonusSeason2027.ts 와 reportsRegistry updatedDate(사이트맵)를 같은 날 고친다.

import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { BarChart3, ArrowRight, ShieldCheck, Calculator } from "lucide-react";
import { BONUS_PROFILES } from "@/data/bonusData";
import { BONUS_SEASON_ROWS } from "@/data/bonusSeason2027";
import { getReportBySlug } from "@/data/reportsRegistry";
import { buildPageMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import { breadcrumbLd, datasetLd, articleLd, faqLd } from "@/lib/structuredData";
import PublishedMeta from "@/components/PublishedMeta";
import ReadingProgressBar from "@/components/guides/ReadingProgressBar";
import CitationCopyButton from "@/components/CitationCopyButton";
import { InArticleAd, GuideMidAd, HomeTopAd, MultiplexAd } from "@/components/AdPlacement";
import {
  CITATION_POLICY_URL,
  DART_CITATION,
  reportDataUrls,
  temporalCoverageOfYears,
} from "../_lib/reportDatasetMeta";
import BonusSeasonTable, { BONUS_CONVERT, PublicBonusTable } from "./BonusSeasonTable";
import { allRows, baseRows } from "./PayoutHistoryTables";

export const dynamic = "force-static";

const SLUG = "bonus-payout-history-2026";
const PATH = `/insights/${SLUG}`;
const report = getReportBySlug(SLUG)!;

const calculatorCount = new Set(BONUS_PROFILES.map((p) => p.calcSlug)).size;
const companyCount = new Set(BONUS_SEASON_ROWS.flatMap((row) => row.companies.map(([id]) => id))).size;

// 인용문 — 데이터에서 파생한 확정 사실만 (잠정합의·전망은 인용문에 쓰지 않는다)
const samsungTai2026 = baseRows.find(
  (r) => r.calcSlug === "samsung-bonus" && r.year === 2026 && r.scheme === "TAI" && r.division === "메모리"
);
const heroQuote =
  "2027년 초 성과급은 회사마다 나오는 날도, '몇 %'의 기준도 다르다. 2026년에는 삼성전자 OPI가 1월 30일, SK하이닉스 PS가 2월 5일, LG전자가 2월 10일에 나왔다(언론 보도 기준, 머니샐러리 집계).";
const statQuote = samsungTai2026
  ? // 하반기 TAI 메모리 100%·생활가전 12.5% (2026-12-22 보도, https://zdnet.co.kr/view?no=20261222150706)
    `집계에 따르면 2026년 하반기 삼성전자 TAI(목표달성장려금)는 메모리사업부 기준 월 기본급의 ${samsungTai2026.percentOfBase}%였다. 같은 제도 안에서도 사업부별 지급률은 최대 8배까지 갈렸다.`
  : heroQuote;

const faqs = [
  {
    question: "기본급의 300%와 연봉의 15%는 같은 돈인가요?",
    answer:
      "월 기본급이 연봉의 20분의 1인 회사라면 같습니다. SK하이닉스 PS·PI, 삼성 계열 TAI, LG전자 성과급이 이렇게 셈합니다. 월 기본급이 연봉의 12분의 1이라면 기본급의 300%는 연봉의 25%가 됩니다. 비율 숫자만 놓고 회사끼리 순위를 매기면 틀리기 쉬운 이유입니다.",
  },
  {
    question: "표의 값은 어디서 가져왔나요?",
    answer:
      "회사 이름과 비율이 함께 적힌 언론 보도와 공시에서 옮겼고, '받은 날' 칸의 링크가 그 기사입니다. 공공기관 금액은 알리오의 직원 평균보수 공시, 등급은 재정경제부의 2025년도 경영평가 결과(2026년 6월 19일)입니다.",
  },
  {
    question: "2027년 성과급은 언제 나오나요?",
    answer:
      "2026년에는 1월 말에 삼성 계열과 SK하이닉스 PI, 2월 초·중순에 SK하이닉스 PS와 LG·한화 계열, 2월 말~4월에 메리츠화재·대한항공·KB손해보험, 여름 뒤에 자동차와 철강 순이었습니다. 2027년에는 삼성전자와 삼성SDS의 OPI가 1월 말, 삼성SDI가 1월 29일에 나올 예정이라고 보도됐습니다. 2026년 실적 몫은 HD현대중공업(12/31, 기준임금 763%), 신한은행(12/30, 기본급 150%), 농협(12/30 예정, 기본급 200%+500만원) 등이 먼저 정했습니다. KT는 1~9월 실적으로 정한 1차분 841만원을 2026년 11월에 먼저 줬습니다.",
  },
  {
    question: "성과급에서 세금을 얼마나 떼나요?",
    answer:
      "성과급에만 붙는 세율은 없고 연봉에 더해 셈합니다. 2027년 요율로 본인 1명 기준이면 연봉 6,000만원에서 300만원을 받을 때 약 24%, 3,000만원을 받을 때 약 28%, 연봉 1억원에서 1억4,820만원을 받을 때 약 41%가 빠집니다. 세금과 국민연금·건강보험·고용보험을 모두 넣은 비율입니다.",
  },
  {
    question: "이 리포트를 기사나 블로그에 인용해도 되나요?",
    answer:
      "네. '머니샐러리' 출처 표기(온라인은 링크 포함 권장)만 해주시면 자유롭게 인용하실 수 있습니다. 본문의 '인용문 복사' 버튼을 누르면 출처가 포함된 문장이 복사됩니다.",
  },
];

// 검색 제목은 seoTitle(검색어 복원, code51-01) — 화면 H1·/insights 카드는 10/4 문구 그대로
const SEO_TITLE = report.seoTitle ?? report.title;

export const metadata: Metadata = buildPageMetadata({
  title: SEO_TITLE,
  description: report.description,
  path: PATH,
  keywords: report.keywords,
  ogType: "article",
  publishedTime: report.publishedDate,
  modifiedTime: report.updatedDate,
});

/** 따라오는 목차(ReadingBar) — id 와 제목은 아래(와 BonusSeasonTable)의 h2 와 같다 */
const STOPS = [
  { id: "basis-heading", text: "몇 %인지보다 무엇의 %인지가 먼저입니다" },
  { id: "season-heading", text: "회사별 성과급 — 가장 최근에 받은 비율과 날짜", table: true },
  { id: "public-heading", text: "공공기관은 6월 평가가 성과급을 정합니다", table: true },
  { id: "method-heading", text: "이 표를 만든 방법" },
  { id: "next-heading", text: "함께 보면 좋은 데이터" },
  { id: "faq-heading", text: "자주 묻는 질문" },
];

export default function BonusPayoutHistoryReport() {
  return (
    <main data-reading="" className="w-full bg-canvas min-h-screen pb-20">
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "홈", path: "/" },
            { name: "데이터 리포트", path: "/insights" },
            { name: "2027 성과급 지급일·지급률", path: PATH },
          ]),
          datasetLd({
            // 내려받는 자료는 마지막 광고 아래의 지급률 기록 세 표(회사별 한 표는 자료 파일에 없다)
            name: report.datasetTitle ?? SEO_TITLE,
            description: report.datasetDescription ?? report.description,
            url: PATH,
            datePublished: report.publishedDate,
            dateModified: report.updatedDate,
            keywords: report.keywords,
            // 원본 데이터 재사용 통로 — /data.csv·/data.json (2026-09-05). 지급 연도 범위 = 전 행 min/max
            distribution: [
              { encodingFormat: "text/csv", contentUrl: reportDataUrls(SLUG).csv },
              { encodingFormat: "application/json", contentUrl: reportDataUrls(SLUG).json },
            ],
            license: CITATION_POLICY_URL,
            temporalCoverage: temporalCoverageOfYears(allRows.map((r) => r.year)),
            citation: DART_CITATION,
          }),
          articleLd({
            title: SEO_TITLE,
            description: report.description,
            slug: SLUG,
            publishedDate: report.publishedDate,
            modifiedDate: report.updatedDate,
            url: PATH,
          }),
          faqLd(faqs),
        ]}
      />

      {/* Hero */}
      <section className="relative pt-28 pb-10 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-white to-primary/10 -z-10" />
        <div data-ms-enter="each" className="max-w-3xl mx-auto px-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-electric/20 text-electric font-bold text-sm mb-6">
            <BarChart3 className="w-4 h-4" />
            <span>머니샐러리 데이터 리포트 — 성과급 지급률 전수</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-navy mb-4 leading-[1.18]">
            2027 대기업 성과급 지급일
            <span className="block text-xl sm:text-2xl mt-2 text-electric">
              회사 {companyCount}곳 지급률과 세후 금액
            </span>
          </h1>
          <PublishedMeta
            publishedDate={report.publishedDate}
            updatedDate={report.updatedDate}
            className="mb-6"
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
            <div className="rounded-2xl border border-canvas-200 bg-white p-4">
              <p className="text-xs font-bold text-faint-blue mb-1">표에 실은 회사</p>
              <p className="text-lg font-black text-navy">{companyCount}곳</p>
              <p className="text-sm font-bold text-electric">보도와 공시</p>
            </div>
            <div className="rounded-2xl border border-canvas-200 bg-white p-4">
              <p className="text-xs font-bold text-faint-blue mb-1">삼성 OPI·SK하이닉스 PI</p>
              <p className="text-lg font-black text-navy">1월 30일</p>
              <p className="text-sm font-bold text-electric">2026년 지급일</p>
            </div>
            <div className="rounded-2xl border border-canvas-200 bg-white p-4">
              <p className="text-xs font-bold text-faint-blue mb-1">세후 보기</p>
              <p className="text-lg font-black text-navy">연봉 6,000만원</p>
              <p className="text-sm font-bold text-electric">2027년 요율</p>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-3xl mx-auto px-4">
        {/* 핵심 인용문 */}
        <CitationCopyButton quote={heroQuote} quoteId="bonus-hero" path={PATH} />

        <InArticleAd />

        {/* 기준 분리 안내 */}
        <section className="mt-8 rounded-2xl border border-canvas-200 bg-white p-6" aria-labelledby="basis-heading">
          <h2 id="basis-heading" className="text-xl font-black text-navy mb-3 inline-flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-electric" />
            몇 %인지보다 무엇의 %인지가 먼저입니다
          </h2>
          <p className="text-sm leading-7 text-muted-blue">
            삼성 OPI는 연봉에, SK하이닉스 PS는 연봉을 20으로 나눈 기본급에 곱합니다. 같은 50%라도 연봉 6,000만원이면 앞은
            3,000만원, 뒤는 150만원입니다. 그래서 이 표는 비율끼리 순위를 매기지 않습니다.
          </p>
          <p id="bonus-convert" className="mt-3 scroll-mt-24 text-sm leading-7 text-muted-blue">
            <strong className="text-navy">기본급 환산표</strong> — 월 기본급이 300만원, 연봉이 6,000만원이면 세후로{" "}
            {BONUS_CONVERT.map(({ percent, net }) => `${percent.toLocaleString("ko-KR")}%는 ${net}`).join(", ")}입니다(2027년 요율).
          </p>
        </section>

        <BonusSeasonTable />

        <div className="mt-8">
          <GuideMidAd />
        </div>

        <PublicBonusTable />

        <div className="mt-6">
          <CitationCopyButton quote={statQuote} quoteId="bonus-stats" path={PATH} />
        </div>

        {/* 방법론 */}
        <section className="mt-10 rounded-2xl border border-canvas-200 bg-white p-6" aria-labelledby="method-heading">
          <h2 id="method-heading" className="text-xl font-black text-navy mb-3">
            이 표를 만든 방법
          </h2>
          <ul className="space-y-2 text-sm leading-7 text-muted-blue">
            <li>· 매체 이름이 있는 보도와 공시만 썼습니다. 노조가 밝힌 값, 직원들의 전망, 증권사 추산은 비율 칸에 넣지 않았습니다.</li>
            <li>· 사업부마다 다르면 가장 높은 값과 낮은 값을 한 줄에 적었습니다.</li>
            <li>
              · &lsquo;기본급&rsquo;의 뜻은 회사마다 다릅니다. 연봉에서 바로 셈할 수 있는 곳만 세후를 적고, 나머지는 회사별 계산기나 위
              환산표로 이었습니다.
            </li>
          </ul>
        </section>

        {/* 크로스링크 */}
        <section className="mt-10" aria-labelledby="next-heading">
          <h2 id="next-heading" className="text-xl font-black text-navy mb-4">
            함께 보면 좋은 데이터
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              href="/calc/bonus-calculators"
              className="flex items-center justify-between rounded-2xl border border-canvas-200 bg-white p-5 hover:border-electric transition-colors"
            >
              <span className="font-bold text-navy inline-flex items-center gap-2">
                <Calculator className="w-4 h-4 text-electric" />
                회사별 성과급 계산기 {calculatorCount}종
              </span>
              <ArrowRight className="w-4 h-4 text-electric" />
            </Link>
            <Link
              href="/insights/listed-avg-salary-top100-2026"
              className="flex items-center justify-between rounded-2xl border border-canvas-200 bg-white p-5 hover:border-electric transition-colors"
            >
              <span className="font-bold text-navy inline-flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-electric" />
                공시 평균연봉 TOP 100 리포트
              </span>
              <ArrowRight className="w-4 h-4 text-electric" />
            </Link>
          </div>
        </section>

        {/* 관련 링크 직후 멀티플렉스(관련 콘텐츠형) — MULTIPLEX 슬롯은 이 페이지·insights layout(PageFooterAds) 체인 미사용이라 순증, 표 3개 분할 아님 — 전면 최적화 (운영자 지시 2026-09-02) */}
        <div className="mt-8">
          <MultiplexAd />
        </div>

        {/* FAQ */}
        <section data-reading-end="" className="mt-10" aria-labelledby="faq-heading">
          <h2 id="faq-heading" className="text-xl font-black text-navy mb-4">
            자주 묻는 질문
          </h2>
          <div className="space-y-3">
            {faqs.map((f) => (
              <details key={f.question} className="group rounded-xl border border-canvas-200 bg-white p-5">
                <summary className="cursor-pointer text-sm font-bold text-navy">{f.question}</summary>
                <p className="faq-answer mt-3 text-sm leading-7 text-muted-blue">{f.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <div className="mt-10">
          <HomeTopAd />
        </div>
      </div>
      <ReadingProgressBar headings={STOPS} />
    </main>
  );
}
