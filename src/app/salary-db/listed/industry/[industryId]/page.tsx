// src/app/salary-db/listed/industry/[industryId]/page.tsx
//
// 업종별 상장사 공시 연봉 순위 — "{업종} 연봉 순위" 검색 축 (2026-08-30 승인 배치).
// 코호트·집계는 src/lib/salary-data/dartRanking.ts 단일 소스 (상장사 5곳 이상 업종만,
// dynamicParams=false 로 밖은 404 — compare 413 색인 거부 교훈의 고정 코호트 원칙).
// /industry/[slug](추정 기반 업계 소개)와는 "상장사 공시 순위" 타이틀로 검색 의도 분리.
// 광고: layout 상속(PageFooterAds) + 핵심 지표 직하 CalcResult 1개(전면 최적화 2026-09-02)
// + 본문 20위 경계 GuideMid 1개 (R2 A1 — 운영자 승인
// 2026-08-31. CalcResult·GuideMid는 이 라우트 미사용 슬롯이었음(순증) — InArticle/HomeTop page 삽입은
// layout 슬롯을 죽이는 "이동 함정" 금지, Display2는 실험 #1 오염 금지).
// 서버 컴포넌트 전용 — dartRanking(dartDisclosed 1.3MB)은 클라 번들 오염 금지.

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/AppLink";
import JsonLd from "@/components/JsonLd";
import Breadcrumbs from "@/components/Breadcrumbs";
import { buildPageMetadata } from "@/lib/seo";
import { breadcrumbLd, faqLd, itemListLd, datasetLd } from "@/lib/structuredData";
import { josa } from "@/lib/josa";
import {
  industryButtons,
  industryRankings,
  getIndustryRanking,
  DART_RANKING_YEAR,
  DART_RANKING_DATE,
  DART_RANKING_PAGE_MODIFIED,
  LISTED_TOTAL,
  rankingItemListItems,
} from "@/lib/salary-data/dartRanking";
import {
  RANKING_DIVERGENCE_MAX_PCT,
  RANKING_METHOD_REVISED_DATE,
} from "@/lib/salary-data/dartRankingGuards";
import { ShieldCheck, TrendingUp } from "lucide-react";
import { GuideMidAd, CalcResultAd } from "@/components/AdPlacement";
import CitationCopyButton from "@/components/CitationCopyButton";
import type { RankingRow } from "@/lib/salary-data/dartRanking";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams(): { industryId: string }[] {
  return industryRankings.map((r) => ({ industryId: r.industryId }));
}

type Props = { params: Promise<{ industryId: string }> };

function IndustryRankTable({ rows }: { rows: RankingRow[] }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-canvas-200 bg-white">
      <table className="w-full text-sm min-w-[560px]">
        <thead>
          <tr className="border-b border-canvas-200 text-left text-xs text-faint-blue">
            <th className="py-2.5 px-3 font-bold">순위</th>
            <th className="py-2.5 px-3 font-bold">회사</th>
            <th className="py-2.5 px-3 font-bold">평균연봉</th>
            <th className="py-2.5 px-3 font-bold">직원 수</th>
            <th className="py-2.5 px-3 font-bold">평균 근속</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.stockCode || row.nameKo} className="border-b border-canvas-200/60">
              <td className="py-2 px-3 font-bold text-faint-blue tabular-nums">{row.rank}</td>
              <td className="py-2 px-3 font-bold text-navy">
                {row.href ? (
                  <Link href={row.href} className="hover:text-electric hover:underline">
                    {row.nameKo}
                  </Link>
                ) : (
                  row.nameKo
                )}
              </td>
              <td className="py-2 px-3 tabular-nums font-black text-electric">
                {fmtManwon(row.avgSalaryManwon)}
              </td>
              <td className="py-2 px-3 tabular-nums text-muted-blue">
                {row.employeeCount.toLocaleString("ko-KR")}명
              </td>
              <td className="py-2 px-3 tabular-nums text-muted-blue">
                {row.avgTenureYears != null ? `${Math.round(row.avgTenureYears * 10) / 10}년` : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function fmtManwon(manwon: number): string {
  const eok = Math.floor(manwon / 10000);
  const rest = manwon % 10000;
  if (eok > 0 && rest > 0) return `${eok}억 ${rest.toLocaleString("ko-KR")}만원`;
  if (eok > 0) return `${eok}억원`;
  return `${rest.toLocaleString("ko-KR")}만원`;
}

export async function generateMetadata({ params: pendingParams }: Props): Promise<Metadata> {
  const params = await pendingParams;
  const r = getIndustryRanking(params.industryId);
  if (!r) return { title: "페이지를 찾을 수 없습니다", robots: { index: false, follow: false } };
  return buildPageMetadata({
    // 검색어 '상장사'는 head 메타 전용 — 본문은 공시기업+상장 여부 단서 유지 (591d437de/SEO-04)
    title: `${r.industryKo} 상장사 연봉 순위 — 공시 평균연봉 ${r.companyCount}곳 (${DART_RANKING_YEAR})`,
    description: `${r.industryKo} 상장사 ${r.companyCount}곳의 DART 사업보고서 공시 평균연봉 순위입니다. 업종 가중 평균 ${fmtManwon(
      r.weightedAvgManwon
    )}·중위 ${fmtManwon(r.medianManwon)} — 추정이 아닌 공시 원값 전수 순위표.`,
    path: `/salary-db/listed/industry/${r.industryId}`,
    keywords: [
      `${r.industryKo} 연봉 순위`,
      `${r.industryKo} 평균연봉`,
      `${r.industryKo} 연봉`,
      "상장사 연봉 순위",
    ],
  });
}

export default async function IndustryRankingPage({ params: pendingParams }: Props) {
  const params = await pendingParams;
  const r = getIndustryRanking(params.industryId);
  if (!r) notFound();

  const path = `/salary-db/listed/industry/${r.industryId}`;
  const capped = r.companyCount > r.topRows.length;
  const top1 = r.topRows[0];
  const listItems = rankingItemListItems(r.topRows.slice(0, 50), (row) => `${row.nameKo} 평균연봉`);

  const crumbs = [
    { name: "홈", path: "/" },
    { name: "회사 연봉 DB", path: "/salary-db" },
    { name: "공시기업 공시 연봉", path: "/salary-db/listed" },
    { name: `${r.industryKo} 순위`, path },
  ];

  const faqItems = [
    {
      question: `${r.industryKo} 공시기업 평균연봉은 얼마인가요?`,
      answer: `${DART_RANKING_YEAR} 사업연도 공시 기준 ${r.industryKo} 공시기업 ${r.companyCount}곳의 직원 수 가중 평균연봉은 ${fmtManwon(
        r.weightedAvgManwon
      )}, 중위값은 ${fmtManwon(r.medianManwon)}입니다 (직원 합계 ${r.totalEmployees.toLocaleString(
        "ko-KR"
      )}명).`,
    },
    {
      question: `${r.industryKo}에서 평균연봉이 가장 높은 공시기업은 어디인가요?`,
      // 조사는 회사명 받침으로 (2026-11-15 app-data-pages-b03-F08 — 종전 '한국씨티은행로'·'SK텔레콤로'·'HMM로')
      answer: `${josa(top1.nameKo, "으로/로")}, ${DART_RANKING_YEAR} 공시 평균연봉 ${fmtManwon(
        top1.avgSalaryManwon
      )}(직원 ${top1.employeeCount.toLocaleString("ko-KR")}명)입니다.`,
    },
    {
      question: "이 순위는 어떻게 산정되나요?",
      answer: `금융감독원 전자공시(DART) ${DART_RANKING_YEAR} 사업연도 사업보고서 「직원 등의 현황」의 연간 급여총액을 직원 수로 나눈 값(등기임원 제외)입니다. DART 원자료로 계산한 값이라 회사가 공시한 1인평균급여액과 다를 수 있으며, 신입 초봉이 아니라 전 직급·전 연차 평균입니다. [${RANKING_METHOD_REVISED_DATE} 정정] 이 값과 회사 공시 1인평균급여액(인원 가중)의 차이가 ${RANKING_DIVERGENCE_MAX_PCT}%를 넘는 회사는 순위에서 제외합니다(종전 30%).`,
    },
  ];

  const otherIndustries = industryButtons.filter((o) => o.industryId !== r.industryId);

  return (
    <main className="min-h-screen bg-transparent pb-10">
      <JsonLd
        data={[
          breadcrumbLd(crumbs),
          // 자체 페이지 있는 행만 (RT-09 — 랭킹 페이지 자기참조 ListItem 금지). 0건이면 블록 생략
          ...(listItems.length
            ? [itemListLd({ name: `${r.industryKo} 공시기업 공시 평균연봉 순위`, items: listItems })]
            : []),
          datasetLd({
            name: `${r.industryKo} 공시기업 공시 평균연봉 순위 (${DART_RANKING_YEAR})`,
            // META-11 — Google Dataset description 50자 이상: 사업연도·가중 평균까지 업종 고유 값으로
            description: `DART 사업보고서 ${DART_RANKING_YEAR} 사업연도 기준 ${r.industryKo} 공시기업 ${r.companyCount}곳의 평균연봉·직원 수·근속연수 순위 데이터 (직원 수 가중 평균 ${fmtManwon(r.weightedAvgManwon)})`,
            url: path,
            // 페이지 수정일(순위 기준 변경) — 보이는 '데이터 기준일'은 DART_RANKING_DATE 그대로
            dateModified: DART_RANKING_PAGE_MODIFIED,
            keywords: [`${r.industryKo} 연봉 순위`, "공시기업 평균연봉", "DART 공시"],
          }),
          faqLd(faqItems),
        ]}
      />

      <div className="page-width pt-24 pb-3">
        {/* items 모드 — /salary-db/listed/industry 중간 세그먼트는 실재 페이지가 아니라 404 링크 방지 */}
        <Breadcrumbs items={crumbs} />
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 히어로 */}
        <section className="mb-8">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-electric/10 px-3 py-1 text-xs font-bold text-electric mb-3">
            <ShieldCheck size={13} aria-hidden="true" />
            DART 사업보고서 공시 기준
          </p>
          <h1 className="text-2xl sm:text-4xl font-black text-navy leading-tight mb-3">
            {r.industryKo} 공시기업 연봉 순위{" "}
            <span className="text-primary">{r.companyCount}곳</span>
          </h1>
          <p className="speakable-summary text-sm sm:text-[15px] leading-7 text-muted-blue max-w-3xl">
            {DART_RANKING_YEAR} 사업연도 사업보고서 공시 기준 {r.industryKo} 공시기업{" "}
            {r.companyCount}곳의 평균연봉 순위입니다. 업종 가중 평균은{" "}
            <strong className="text-navy">{fmtManwon(r.weightedAvgManwon)}</strong>, 중위값은{" "}
            <strong className="text-navy">{fmtManwon(r.medianManwon)}</strong>이며, 1위는{" "}
            <strong className="text-navy">{top1.nameKo}</strong>(
            {fmtManwon(top1.avgSalaryManwon)})입니다. 급여총액 ÷ 직원 수 산정치로, 신입
            초봉이 아닙니다.
          </p>
        </section>

        {/* 스탯 카드 */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8" aria-label="업종 핵심 지표">
          <div className="rounded-2xl border border-canvas-200 bg-white p-4">
            <p className="text-xs text-faint-blue mb-1">가중 평균연봉</p>
            <p className="font-black text-navy text-lg leading-tight">{fmtManwon(r.weightedAvgManwon)}</p>
          </div>
          <div className="rounded-2xl border border-canvas-200 bg-white p-4">
            <p className="text-xs text-faint-blue mb-1">중위 연봉</p>
            <p className="font-black text-navy text-lg leading-tight">{fmtManwon(r.medianManwon)}</p>
          </div>
          <div className="rounded-2xl border border-canvas-200 bg-white p-4">
            <p className="text-xs text-faint-blue mb-1">공시기업 수</p>
            <p className="font-black text-navy text-lg leading-tight">{r.companyCount}곳</p>
          </div>
          <div className="rounded-2xl border border-canvas-200 bg-white p-4">
            <p className="text-xs text-faint-blue mb-1">직원 합계</p>
            <p className="font-black text-navy text-lg leading-tight">
              {r.totalEmployees.toLocaleString("ko-KR")}명
            </p>
          </div>
        </section>

        {/* 업종 핵심 지표 카드 직하 — 전면 최적화 (운영자 지시 2026-09-02) */}
        <CalcResultAd />

        {/* 순위표 */}
        <section className="mb-8" aria-labelledby="rank-table-heading">
          <h2 id="rank-table-heading" className="text-lg sm:text-xl font-black text-navy mb-3 inline-flex items-center gap-2">
            <TrendingUp size={18} className="text-electric" aria-hidden="true" />
            {r.industryKo} 공시 평균연봉 순위{capped ? ` TOP ${r.topRows.length}` : ""}
          </h2>
          {capped && (
            <p className="text-xs text-muted-blue mb-3">
              전체 {r.companyCount}곳 중 상위 {r.topRows.length}곳을 표시합니다.
            </p>
          )}
          <IndustryRankTable rows={r.topRows.slice(0, 20)} />
          {/* 20위 경계(20곳 이하 업종은 표 직후) 본문 광고 — R2 A1 (운영자 승인 2026-08-31) */}
          <GuideMidAd />
          {r.topRows.length > 20 && (
            <>
              <h3 className="text-base font-black text-navy mt-2 mb-3">
                21위 ~ {r.topRows.length}위
              </h3>
              <IndustryRankTable rows={r.topRows.slice(20)} />
            </>
          )}
        </section>

        {/* FAQ */}
        <section className="mb-8" aria-labelledby="faq-heading">
          <h2 id="faq-heading" className="text-lg font-black text-navy mb-4">자주 묻는 질문</h2>
          <div className="space-y-3">
            {faqItems.map((item) => (
              <details key={item.question} className="group rounded-xl border border-canvas-200 bg-white p-5">
                <summary className="cursor-pointer text-sm font-bold text-navy">{item.question}</summary>
                <p className="faq-answer mt-3 text-sm leading-7 text-muted-blue">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        {/* 다른 업종 순위 */}
        <section className="mb-8" aria-labelledby="other-heading">
          <h2 id="other-heading" className="text-lg font-black text-navy mb-4">다른 업종 연봉 순위</h2>
          <div className="flex flex-wrap gap-2">
            {otherIndustries.map((o) => (
              <Link
                key={o.industryId}
                href={`/salary-db/listed/industry/${o.industryId}`}
                className="rounded-full border border-canvas-200 bg-white px-4 py-2 text-sm font-bold text-navy hover:border-primary transition"
              >
                {o.industryKo} ({o.companyCount})
              </Link>
            ))}
          </div>
        </section>

        {/* 지표 랭킹·허브 링크 */}
        <section className="mb-8 rounded-2xl border border-canvas-200 bg-white p-5" aria-labelledby="more-heading">
          <h2 id="more-heading" className="text-sm font-black text-navy mb-3">더 보기</h2>
          <div className="flex flex-wrap gap-2 text-sm">
            <Link href="/salary-db/listed/top-raise" className="font-bold text-electric hover:underline">
              연봉 인상률 TOP 100 →
            </Link>
            <Link href="/salary-db/listed/top-tenure" className="font-bold text-electric hover:underline">
              평균 근속 TOP 100 →
            </Link>
            <Link href="/salary-db/listed/top-employees" className="font-bold text-electric hover:underline">
              직원 수 TOP 100 →
            </Link>
            <Link href="/insights/listed-avg-salary-top100-2026" className="font-bold text-electric hover:underline">
              전체 평균연봉 TOP 100 리포트 →
            </Link>
            <Link href="/salary-db/listed" className="font-bold text-electric hover:underline">
              공시기업 공시 연봉 전체 보기 →
            </Link>
          </div>
        </section>

        {/* 방법론·출처 */}
        <section className="mb-4 rounded-2xl border border-canvas-200 bg-canvas-50 p-5" aria-labelledby="method-heading">
          <h2 id="method-heading" className="text-sm font-black text-navy mb-2">데이터 출처·산정 기준</h2>
          <p className="text-xs leading-6 text-muted-blue">
            금융감독원 전자공시시스템(DART) {DART_RANKING_YEAR} 사업연도 사업보고서 「직원 등의
            현황」 기준 — 연간 급여총액 ÷ 직원 수(등기임원 제외). 공시기업 순위 모수는{" "}
            {LISTED_TOTAL.toLocaleString("ko-KR")}곳이며, 업종 분류는 표준산업분류(KSIC) 기반
            자체 매핑입니다. <strong className="text-navy">신입 초봉이 아니며</strong>, 성과급
            지급 시점에 따라 연도별 변동이 있을 수 있습니다. 종목코드가 기록된 상장사 기준이며, 현재 상장 여부를 보증하지 않습니다. 데이터 기준일: {DART_RANKING_DATE}.
          </p>
          {/* 인용 복사 — R2 B4 (운영자 승인 2026-08-31): 데이터 변수 기반 빌드타임 생성 */}
          <CitationCopyButton
            quote={`${DART_RANKING_YEAR} 사업연도 DART 공시 기준 ${r.industryKo} 공시기업 ${r.companyCount}곳의 평균연봉은 직원 수 가중 평균 ${fmtManwon(r.weightedAvgManwon)}, 중위 ${fmtManwon(r.medianManwon)}이며, 1위는 ${top1.nameKo}(${fmtManwon(top1.avgSalaryManwon)})다.`}
            path={path}
            quoteId={`industry-${r.industryId}`}
            sourceLabel="공시기업 공시 연봉 DB"
            className="mt-4"
          />
        </section>
      </div>
    </main>
  );
}
