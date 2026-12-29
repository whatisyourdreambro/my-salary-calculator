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
// 2026-12-26: 제목·h1 을 사람들이 치는 말('증권사 연봉 순위')로, 표에 신입 어림 칸을 넣고 휴대폰 폭에 맞췄다(직원 수·근속은 640px 부터).
//   말은 industryWords.ts, 문구는 industryRankingText.ts, 어림은 careerEstimate.ts(상장사 쪽과 같은 식). 초봉 표·셈법·질문답은 마지막 광고 아래
//   IndustryRankingMore.tsx 에 있다. 광고 위의 높이는 종전보다 커지면 안 된다 — 표 아래 한 줄은 표의 줄을 2px 씩 낮춰 만든 자리다.

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/AppLink";
import JsonLd from "@/components/JsonLd";
import Breadcrumbs from "@/components/Breadcrumbs";
import SoftBreak from "@/components/SoftBreak";
import { buildPageMetadata } from "@/lib/seo";
import { breadcrumbLd, faqLd, itemListLd, datasetLd } from "@/lib/structuredData";
import {
  industryButtons,
  industryRankings,
  getIndustryRanking,
  DART_RANKING_YEAR,
  DART_RANKING_DATE,
  DART_INDUSTRY_PAGE_MODIFIED,
  LISTED_TOTAL,
  rankingItemListItems,
  type RankingRow,
} from "@/lib/salary-data/dartRanking";
import { ENTRY_FIT } from "@/lib/salary-data/careerEstimate";
import { entryEstimate, rowName } from "@/lib/salary-data/entryPay";
import {
  firstPlace,
  industryDescription,
  industryFaq,
  industryLead,
  industryTitle,
  industryView,
  listName,
} from "@/lib/salary-data/industryRankingText";
import { INDUSTRY_WORDS } from "@/lib/salary-data/industryWords";
import { averageTenure, getStaffPayByCorp } from "@/lib/salary-data/staffPay";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import { ShieldCheck, TrendingUp } from "lucide-react";
import { GuideMidAd, CalcResultAd } from "@/components/AdPlacement";
import CitationCopyButton from "@/components/CitationCopyButton";
import { Medal, RowBar } from "@/components/motion/RowBar";
import { formatManwonKorean } from "@/lib/manwonFormat";
import "../../../looks.css";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams(): { industryId: string }[] {
  return industryRankings.map((r) => ({ industryId: r.industryId }));
}

type Props = { params: Promise<{ industryId: string }> };

/**
 * 휴대폰에서는 네 칸이 한 화면에 들어간다. 줄 높이는 35px — 이름이 길어 두 줄이 되어도 같다(15px 두 줄 + 위아래 2px).
 * 글자 크기는 칸마다 적는다: globals.css 의 td 기본값(15px)이 table 에 적은 크기를 덮는다.
 * 줄 뒤의 막대는 이 업종 1위(top, 적지 않으면 첫 줄)가 가득이고, 1~3위는 메달이다 — 메달은 줄 높이(35px) 안의 20px 원이다(2026-12-27).
 */
function IndustryRankTable({ rows, top = rows[0].avgSalaryManwon, caption = "평균연봉 순위와 신입 연봉 어림" }: { rows: RankingRow[]; top?: number; caption?: string }) {
  const text = "text-xs leading-5 min-[360px]:text-[13px] firm-min-390px-text-sm";
  const name = "flex min-h-[34px] items-center px-1.5 py-0.5 leading-[15px] sm:px-3";
  return (
    <div className="ms-bars overflow-hidden rounded-2xl border border-canvas-200 bg-white">
      <table data-ms-still="" className="w-full">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="whitespace-nowrap border-b border-canvas-200 text-left text-xs text-faint-blue">
            <th scope="col" className="py-2 pl-2.5 pr-1 text-xs font-bold sm:px-3">순위</th>
            <th scope="col" className="px-1.5 py-2 text-xs font-bold sm:px-3">회사</th>
            <th scope="col" className="px-1.5 py-2 text-right text-xs font-bold sm:px-3">평균연봉</th>
            <th scope="col" className="py-2 pl-1.5 pr-2.5 text-right text-xs font-bold sm:px-3">신입(어림)</th>
            <th scope="col" className="hidden px-3 py-2 text-right text-xs font-bold sm:table-cell">직원 수</th>
            <th scope="col" className="hidden px-3 py-2 text-right text-xs font-bold sm:table-cell">평균 근속</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const entry = entryEstimate(row);
            const tenure = averageTenure(row, getStaffPayByCorp(row.corpCode));
            return (
              <tr key={row.stockCode} data-ms-scene="" className="border-b border-canvas-200/60 last:border-0">
                <td className={`${text} relative py-[7px] pl-2.5 pr-1 font-bold tabular-nums text-faint-blue sm:px-3`}>
                  <RowBar value={row.avgSalaryManwon / top} />
                  <Medal rank={row.rank} />
                </td>
                <td className={`${text} w-full p-0 font-bold text-navy sm:w-auto`}>
                  {row.href ? (
                    <Link href={row.href} className={`${name} hover:text-electric hover:underline`}>
                      <SoftBreak>{rowName(row)}</SoftBreak>
                    </Link>
                  ) : (
                    <span className={name}><SoftBreak>{rowName(row)}</SoftBreak></span>
                  )}
                </td>
                <td className={`${text} whitespace-nowrap px-1.5 py-[7px] text-right font-black tabular-nums text-electric sm:px-3`}>
                  {formatManwonKorean(row.avgSalaryManwon)}
                </td>
                <td className={`${text} whitespace-nowrap py-[7px] pl-1.5 pr-2.5 text-right font-bold tabular-nums text-navy sm:px-3`}>
                  {entry === null ? "—" : formatManwonKorean(entry)}
                </td>
                <td className={`${text} hidden whitespace-nowrap px-3 py-[7px] text-right tabular-nums text-muted-blue sm:table-cell`}>
                  {row.employeeCount.toLocaleString("ko-KR")}명
                </td>
                <td className={`${text} hidden whitespace-nowrap px-3 py-[7px] text-right tabular-nums text-muted-blue sm:table-cell`}>
                  {tenure != null ? `${tenure}년` : "—"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export async function generateMetadata({ params: pendingParams }: Props): Promise<Metadata> {
  const params = await pendingParams;
  const r = getIndustryRanking(params.industryId);
  if (!r) return { title: "페이지를 찾을 수 없습니다", robots: { index: false, follow: false } };
  const view = industryView(r);
  const { word } = view.info;
  return buildPageMetadata({
    title: industryTitle(view),
    description: industryDescription(view),
    path: view.path,
    keywords: [`${word} 연봉 순위`, `${word} 초봉`, `${word} 신입 연봉`, `${word} 평균연봉`, "상장사 연봉 순위"],
  });
}

export default async function IndustryRankingPage({ params: pendingParams }: Props) {
  const params = await pendingParams;
  const r = getIndustryRanking(params.industryId);
  if (!r) notFound();

  const view = industryView(r);
  const { path } = view;
  const { word, subject = word } = view.info;
  const capped = r.companyCount > r.topRows.length;
  // 앞 표에 '—'가 여럿이면 까닭을 덧붙인다(한 곳뿐인 업종은 표가 짧아 광고 위에 자리가 없다)
  const blanks = r.topRows.slice(0, 20).filter((row) => entryEstimate(row) === null).length > 1;
  const listItems = rankingItemListItems(r.topRows.slice(0, 50), (row) => `${rowName(row)} 평균연봉`);

  const crumbs = [
    { name: "홈", path: "/" },
    { name: "회사 연봉 DB", path: "/salary-db" },
    { name: "공시기업 공시 연봉", path: "/salary-db/listed" },
    { name: `${word} 연봉 순위`, path },
  ];

  const otherIndustries = industryButtons.filter((o) => o.industryId !== r.industryId);

  return (
    <main className="min-h-screen bg-transparent pb-10">
      <JsonLd
        data={[
          breadcrumbLd(crumbs),
          // 자체 페이지 있는 행만 (RT-09 — 랭킹 페이지 자기참조 ListItem 금지). 0건이면 블록 생략
          ...(listItems.length ? [itemListLd({ name: `${word} 평균연봉 순위`, items: listItems })] : []),
          datasetLd({
            name: `${word} 평균연봉 순위 (${DART_RANKING_YEAR}년 사업보고서)`,
            // META-11 — Google Dataset description 50자 이상: 사업연도·가중 평균까지 업종 고유 값으로
            description: `DART 사업보고서 ${DART_RANKING_YEAR} 사업연도 기준 ${subject} 공시기업 ${r.companyCount}곳의 평균연봉·직원 수·근속연수 순위 데이터 (직원 수 가중 평균 ${formatManwonKorean(r.weightedAvgManwon)})`,
            url: path,
            // 페이지 수정일(글과 표를 바꾼 날) — 보이는 '데이터 기준일'은 DART_RANKING_DATE 그대로
            dateModified: DART_INDUSTRY_PAGE_MODIFIED,
            keywords: [`${word} 연봉 순위`, "공시기업 평균연봉", "DART 공시"],
          }),
          // 화면의 질문답은 마지막 광고 아래(IndustryRankingMore) — 구조화 데이터와 같은 함수에서 나온다
          faqLd(industryFaq(view)),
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
            {`${DART_RANKING_YEAR}년 사업보고서 공시 기준`}
          </p>
          <h1 className="text-2xl sm:text-4xl font-black text-navy leading-tight mb-3">
            {`${word} 연봉 순위 ${CURRENT_RATES_YEAR}`}
          </h1>
          <p className="speakable-summary text-sm sm:text-[15px] leading-7 text-muted-blue max-w-3xl">
            {/* 값·굵은 글씨로 글 조각을 나누지 않는다 — 웹 글꼴이 도착할 때 조각이 줄 사이를 건너뛰면 화면 밀림(CLS)이 몇 배로 계산된다(2026-12-25) */}
            {industryLead(view)}
          </p>
        </section>

        {/* 스탯 카드 */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8" aria-label="업종 핵심 지표">
          {[
            { label: "직원 1인 평균연봉", value: formatManwonKorean(r.weightedAvgManwon) },
            { label: "신입 중간값(어림)", value: `약 ${formatManwonKorean(view.entryMedian)}` },
            { label: "공시기업 수", value: `${r.companyCount}곳` },
            { label: "직원 합계", value: `${r.totalEmployees.toLocaleString("ko-KR")}명` },
          ].map((card) => (
            <div key={card.label} className="rounded-2xl border border-canvas-200 bg-white p-4">
              <p className="text-xs text-faint-blue mb-1">{card.label}</p>
              <p className="whitespace-nowrap font-black text-navy text-lg leading-tight">{card.value}</p>
            </div>
          ))}
        </section>

        {/* 업종 핵심 지표 카드 직하 — 전면 최적화 (운영자 지시 2026-09-02) */}
        <CalcResultAd />

        {/* 순위표 */}
        <section className="mb-8" aria-labelledby="rank-table-heading">
          <h2 id="rank-table-heading" className="text-lg sm:text-xl font-black text-navy mb-2 inline-flex items-center gap-2">
            <TrendingUp size={18} className="text-electric" aria-hidden="true" />
            {`${word} 연봉표${capped ? ` TOP ${r.topRows.length}` : ""}`}
          </h2>
          {capped && (
            <p className="text-xs text-muted-blue mb-3">
              전체 {r.companyCount}곳 중 상위 {r.topRows.length}곳을 표시합니다.
            </p>
          )}
          <IndustryRankTable rows={r.topRows.slice(0, 20)} />
          {/* 20위 경계(20곳 이하 업종은 표 직후) 본문 광고 — R2 A1 (운영자 승인 2026-08-31) */}
          <GuideMidAd />
          {/* 신입 칸 설명 — 광고 바로 위에는 새 글을 넣지 않는다(2026-08-16 규칙). 셈법은 마지막 광고 아래에 있다 */}
          <p className="mt-1.5 text-xs leading-4 text-muted-blue">
            {`신입은 공시 평균으로 어림한 값입니다(평균 오차 ${ENTRY_FIT.meanErrorPct}%).${blanks ? " '—'는 작은 회사와 지주회사, 외국 회사입니다." : ""}`}
          </p>
          {r.topRows.length > 20 && (
            <>
              <h3 className="text-base font-black text-navy mt-2 mb-3">
                21위 ~ {r.topRows.length}위
              </h3>
              <IndustryRankTable rows={r.topRows.slice(20)} top={r.topRows[0].avgSalaryManwon} caption={`${word} 평균연봉 순위 21위부터`} />
            </>
          )}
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
                {INDUSTRY_WORDS[o.industryId].word} ({o.companyCount})
              </Link>
            ))}
          </div>
        </section>

        {/* 지표 랭킹·허브 링크 */}
        <section className="mb-8 rounded-2xl border border-canvas-200 bg-white p-5" aria-labelledby="more-heading">
          <h2 id="more-heading" className="text-sm font-black text-navy mb-3">더 보기</h2>
          <div className="flex flex-wrap gap-2 text-sm">
            <Link href="/salary-db/ranking" className="font-bold text-electric hover:underline">
              대기업 연봉 순위 TOP 100 →
            </Link>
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
            평균연봉은 금융감독원 전자공시시스템(DART) {DART_RANKING_YEAR} 사업연도 사업보고서 「직원 등의
            현황」의 연간 급여총액 ÷ 직원 수입니다(등기임원 제외). 공시기업 순위 모수는{" "}
            {LISTED_TOTAL.toLocaleString("ko-KR")}곳이며, 업종 분류는 표준산업분류(KSIC) 기반
            자체 매핑입니다. <strong className="text-navy">신입 초봉이 아니며</strong>, 성과급
            지급 시점에 따라 해마다 다를 수 있습니다. 종목코드가 기록된 상장사 기준이며, 현재 상장 여부를 보증하지 않습니다. 데이터 기준일: {DART_RANKING_DATE}.
          </p>
          {/* 인용 복사 — R2 B4 (운영자 승인 2026-08-31): 데이터 변수 기반 빌드타임 생성 */}
          <CitationCopyButton
            quote={`${DART_RANKING_YEAR} 사업연도 DART 공시 ${listName(view)}의 평균연봉은 직원 수 가중 ${formatManwonKorean(r.weightedAvgManwon)}, 중위 ${formatManwonKorean(r.medianManwon)}이고 1위는 ${firstPlace(view)}다.`}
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
