// src/app/salary-db/listed/[stockCode]/page.tsx
//
// DART 공시 전용 경량 회사 페이지 — "{회사명} 연봉" 롱테일 확장 (Phase 1, 2026-08-23).
// 코호트·게이팅은 src/lib/salary-data/dartLite.ts 단일 소스 (직원 500+ 상위 약 200곳,
// 기존 /salary-db/[id] 보유사 제외 — 카니발 방지). dynamicParams=false 로 코호트 밖
// URL 은 404 — 크롤 예산 자체를 쓰지 않는다 (compare 413 색인 거부 교훈).
// 광고: salary-db/layout.tsx 상속(PageFooterAds) + 실수령 환산 직하 CalcResult·순위/이력↔이웃 경계 GuideMid
// (전면 최적화 — 운영자 지시 2026-09-02). 공유는 layout 상속.
// 서버 컴포넌트 전용 — dartLite(dartDisclosed 1.3MB)는 클라 번들 오염 금지.
// 2026-12-26: 제목·첫 문단·첫 표를 신입·연차별 연봉과 세후 월급으로 바꿨다(어림한 값에는 '약'·'어림'). 이 쪽은 검색 수요가 많든 적든
//   방문이 한 달 네 명으로 같았고, 같은 수요의 자세한 회사 쪽은 그 열 배였다. 문구는 listedCompanyText.ts, 셈법은 careerEstimate.ts,
//   공제 내역·질문답·실적은 마지막 광고 아래 ListedCompanyMore.tsx 에 있다. 첫 광고 위의 높이는 종전보다 커지면 안 된다.

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/AppLink";
import JsonLd from "@/components/JsonLd";
import Breadcrumbs from "@/components/Breadcrumbs";
import { buildPageMetadata } from "@/lib/seo";
import { breadcrumbLd, faqLd, datasetLd } from "@/lib/structuredData";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import {
  listedCohort,
  getListedByStockCode,
  getSalaryNeighbors,
  getSameIndustryExisting,
  listedDatasetDescription,
  DART_LITE_DATE,
  DART_LITE_PAGE_MODIFIED,
} from "@/lib/salary-data/dartLite";
import { ShieldCheck, ExternalLink, TrendingUp } from "lucide-react";
import { CalcResultAd, GuideMidAd } from "@/components/AdPlacement";
import CareerPayTable from "@/components/CareerPayTable";
import StaffPayTable from "@/components/StaffPayTable";
import { RankTrack, RowBar } from "@/components/motion/RowBar";
import {
  listedDescription,
  listedFaq,
  listedLead,
  listedTitle,
  listedView,
  netMonthlyManwon,
} from "@/lib/salary-data/listedCompanyText";
import { formatManwonKorean, formatManwonShort } from "@/lib/manwonFormat";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams(): { stockCode: string }[] {
  return listedCohort.map((c) => ({ stockCode: c.stockCode }));
}

type Props = { params: Promise<{ stockCode: string }> };

export async function generateMetadata({ params: pendingParams }: Props): Promise<Metadata> {
  const params = await pendingParams;
  const c = getListedByStockCode(params.stockCode);
  if (!c) return { title: "페이지를 찾을 수 없습니다", robots: { index: false, follow: false } };
  const view = listedView(c);
  return buildPageMetadata({
    title: listedTitle(view),
    description: listedDescription(view),
    path: `/salary-db/listed/${c.stockCode}`,
    keywords: [`${c.nameKo} 연봉`, `${c.nameKo} 신입 연봉`, `${c.nameKo} 평균연봉`, `${c.nameKo} 초봉`, `${c.industryKo} 연봉`],
  });
}

export default async function ListedCompanyPage({ params: pendingParams }: Props) {
  const params = await pendingParams;
  const c = getListedByStockCode(params.stockCode);
  if (!c) notFound();

  const view = listedView(c);
  const { staff, estimate, tenureYears, avgNet } = view;
  const neighbors = getSalaryNeighbors(c);
  const existing = getSameIndustryExisting(c);
  const vsIndustry =
    c.industryWeightedAvgManwon != null
      ? Math.round(((c.avgSalaryManwon - c.industryWeightedAvgManwon) / c.industryWeightedAvgManwon) * 100)
      : null;

  const path = `/salary-db/listed/${c.stockCode}`;
  const crumbs = [
    { name: "홈", path: "/" },
    { name: "회사 연봉 DB", path: "/salary-db" },
    { name: "공시기업 공시 연봉", path: "/salary-db/listed" },
    { name: c.nameKo, path },
  ];

  // 화면의 질문답은 마지막 광고 아래(ListedCompanyMore) — 구조화 데이터와 같은 함수에서 나온다
  const faqItems = listedFaq(view);

  const dartUrl = `https://dart.fss.or.kr/dsaf001/main.do?rcpNo=${c.rceptNo}`;
  return (
    <main className="min-h-screen bg-transparent pb-10">
      {/* datasetLd 추가 (2026-08-30 증강 팩 ①) — 공시 데이터 리치결과 신호 */}
      <JsonLd
        data={[
          breadcrumbLd(crumbs),
          faqLd(faqItems),
          datasetLd({
            name: `${c.nameKo} 공시 평균연봉 (${c.fiscalYear} 사업보고서)`,
            // META-11: 회사 고유 수치로 80자+ (Google Dataset 설명 50자 최소 충족)
            description: listedDatasetDescription(c),
            url: path,
            // 페이지 수정일(월 실수령 재계산 등) — 보이는 '데이터 기준일'은 DART_LITE_DATE 그대로
            dateModified: DART_LITE_PAGE_MODIFIED,
            keywords: [`${c.nameKo} 연봉`, "공시 평균연봉", "DART"],
            // 근거 원문 — 화면 '데이터 출처·산정 기준'의 'DART 원문 공시 보기' 링크와 같은 URL (CL-07, 2026-09-29).
            // 출처명은 회사 페이지 disclosedCitation 과 같게. license 는 넣지 않는다(DART 원자료 파생, datasetMetaQuality).
            citation: { name: "금융감독원 DART 사업보고서", url: dartUrl },
            isBasedOn: dartUrl,
          }),
        ]}
      />

      <div className="page-width pt-24 pb-3">
        <Breadcrumbs path={path} leafName={c.nameKo} overrides={{ listed: "공시기업 공시 연봉" }} />
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 히어로 */}
        <section className="mb-8">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-electric/10 px-3 py-1 text-xs font-bold text-electric mb-3">
            <ShieldCheck size={13} aria-hidden="true" />
            {/* 헤드라인이 급여총액÷인원 산정치라 '공식 수치' 라벨 제거 — 같은 길이 이하 (A19, 2026-09-25) */}
            금융감독원 전자공시(DART) 사업보고서 — 급여총액÷인원 산정치
          </p>
          <h1 className="text-2xl sm:text-4xl font-black text-navy leading-tight mb-3">
            {`${c.nameKo} 연봉 ${CURRENT_RATES_YEAR}`} <span className="inline-block text-primary">평균 {formatManwonKorean(c.avgSalaryManwon)}</span>
          </h1>
          <p className="speakable-summary text-sm sm:text-[15px] leading-7 text-muted-blue max-w-3xl">
            {/* 한 덩어리 글(템플릿 문자열)로 둔다 — 값마다 글 조각이 나뉘면 웹 글꼴이 도착할 때 조각이 줄 사이를 건너뛰어
                화면 밀림(CLS)이 6배로 계산된다(실측 0.04 → 0.21, 2026-12-25). 문장·줄바꿈은 같다. */}
            {listedLead(view)}
          </p>
        </section>

        {/* 스탯 카드 */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8" aria-label="핵심 지표">
          {[
            { label: "공시 평균연봉", value: formatManwonKorean(c.avgSalaryManwon) },
            estimate
              ? { label: "신입 연봉(어림)", value: `약 ${formatManwonShort(estimate.entry)}` }
              : { label: "평균의 세후 월급", value: `${avgNet.toLocaleString("ko-KR")}만원` },
            { label: "평균 근속", value: tenureYears != null ? `${tenureYears}년` : "미공시" },
            { label: "직원 수", value: `${c.employeeCount.toLocaleString("ko-KR")}명` },
          ].map((card) => (
            <div key={card.label} className="rounded-2xl border border-canvas-200 bg-white p-4">
              <p className="text-xs text-faint-blue mb-1">{card.label}</p>
              <p className="font-black text-navy text-lg leading-tight">{card.value}</p>
            </div>
          ))}
        </section>

        {/* 연차별 연봉 어림과 세후 월급, 공시 평균 — 어림할 수 없는 회사는 공시 평균의 세후만 */}
        {estimate ? (
          <CareerPayTable
            estimate={estimate}
            avgSalaryManwon={c.avgSalaryManwon}
            fiscalYear={c.fiscalYear}
            netMonthly={netMonthlyManwon}
            ratesYear={CURRENT_RATES_YEAR}
          />
        ) : (
          <section className="mb-8 rounded-2xl border border-canvas-200 bg-white p-5 sm:p-6" aria-labelledby="net-heading">
            <h2 id="net-heading" className="text-lg sm:text-xl font-black text-navy mb-4">
              평균연봉 {formatManwonKorean(c.avgSalaryManwon)}의 세후 월급
            </h2>
            <p className="text-3xl font-black text-primary tabular-nums">월 {avgNet.toLocaleString("ko-KR")}만원</p>
            <p className="mt-3 text-xs leading-6 text-muted-blue">
              {`${CURRENT_RATES_YEAR}년 요율, 본인 1명, 비과세 식대 월 20만원으로 셈했습니다. 부양가족과 비과세 항목에 따라 달라집니다.`}
            </p>
          </section>
        )}

        {/* 첫 표 직하 — 전면 최적화 (운영자 지시 2026-09-02) */}
        <CalcResultAd />

        {/* 순위 컨텍스트 */}
        <section data-ms-scene="" className="relative mb-8 rounded-2xl border border-canvas-200 bg-white p-5 sm:p-6" aria-labelledby="rank-heading">
          {/* 아래 여백(20px)에 놓인 자리 표시 — 공시기업 전체에서 어디쯤인지. 오른쪽 끝이 1위 */}
          <span className="absolute inset-x-5 bottom-[7px] sm:inset-x-6"><RankTrack rank={c.listedRank} total={c.listedTotal} /></span>
          <h2 id="rank-heading" className="text-lg sm:text-xl font-black text-navy mb-3 inline-flex items-center gap-2">
            <TrendingUp size={18} className="text-electric" aria-hidden="true" />
            공시기업 전체·업종 내 위치
          </h2>
          <ul className="space-y-2 text-sm leading-7 text-muted-blue">
            <li>
              · {c.fiscalYear} 공시 기준 공시기업 <strong className="text-navy">{c.listedTotal.toLocaleString("ko-KR")}곳</strong>{" "}
              중 평균연봉 <strong className="text-primary">{c.listedRank.toLocaleString("ko-KR")}위</strong>
            </li>
            {c.industryTotal >= 5 && (
              <li>
                ·{" "}
                {c.industryId !== "etc" ? (
                  <Link
                    href={`/salary-db/listed/industry/${c.industryId}`}
                    className="font-bold text-electric hover:underline"
                  >
                    {c.industryKo} 업종
                  </Link>
                ) : (
                  <>{c.industryKo} 업종</>
                )}{" "}
                공시기업 <strong className="text-navy">{c.industryTotal}곳</strong> 중{" "}
                <strong className="text-primary">{c.industryRank}위</strong>
                {vsIndustry != null && (
                  <> · 업종 가중 평균({formatManwonKorean(c.industryWeightedAvgManwon!)}) 대비{" "}
                    <strong className={vsIndustry >= 0 ? "text-primary" : "text-navy"}>
                      {vsIndustry >= 0 ? `+${vsIndustry}` : vsIndustry}%
                    </strong>
                  </>
                )}
              </li>
            )}
          </ul>
          <p className="mt-3 text-xs text-muted-blue">
            전체 순위표는{" "}
            <Link href="/insights/listed-avg-salary-top100-2026" className="font-bold text-electric hover:underline">
              공시 평균연봉 TOP 100 리포트
            </Link>
            에서 확인할 수 있습니다.
          </p>
        </section>

        {/* 3개년 연봉 추이 — fetch-hist 수집 연도가 있는 회사만 렌더 (추정 0) */}
        {c.history && c.history.length > 0 && (
          <section className="mb-8 rounded-2xl border border-canvas-200 bg-white p-5 sm:p-6" aria-labelledby="history-heading">
            <h2 id="history-heading" className="text-lg sm:text-xl font-black text-navy mb-4">
              공시 평균연봉 추이
            </h2>
            <div className="ms-bars overflow-x-auto">
              <table data-ms-still="" className="ms-tight-table w-full whitespace-nowrap text-sm sm:min-w-[420px]">
                <thead>
                  <tr className="border-b border-canvas-200 text-left text-xs text-faint-blue">
                    <th className="py-2 px-3 font-bold">사업연도</th>
                    <th className="py-2 px-3 font-bold">평균연봉</th>
                    <th className="py-2 px-3 font-bold">직원 수</th>
                    <th className="py-2 px-3 font-bold">전년 대비</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { fiscalYear: c.fiscalYear, avgSalaryManwonRaw: c.avgSalaryManwon, employeeCount: c.employeeCount },
                    ...c.history,
                  ].map((row, i, arr) => {
                    const prev = arr[i + 1];
                    const top = Math.max(...arr.map((item) => item.avgSalaryManwonRaw));
                    const delta =
                      prev != null
                        ? Math.round(((row.avgSalaryManwonRaw - prev.avgSalaryManwonRaw) / prev.avgSalaryManwonRaw) * 100)
                        : null;
                    return (
                      <tr key={row.fiscalYear} data-ms-scene="" className="border-b border-canvas-200/60">
                        <td className="relative py-2 px-3 font-bold text-navy">
                          <RowBar value={row.avgSalaryManwonRaw / top} quiet={i > 0} />
                          {row.fiscalYear}
                          {i === 0 && <span className="ml-1 text-[10px] font-normal text-faint-blue">최신</span>}
                        </td>
                        <td className="py-2 px-3 tabular-nums font-black text-electric">
                          {formatManwonKorean(row.avgSalaryManwonRaw)}
                        </td>
                        <td className="py-2 px-3 tabular-nums text-muted-blue">
                          {row.employeeCount.toLocaleString("ko-KR")}명
                        </td>
                        <td className="py-2 px-3 tabular-nums font-bold">
                          {delta == null ? (
                            <span className="text-faint-blue">—</span>
                          ) : (
                            <span className={delta >= 0 ? "text-primary" : "text-navy"}>
                              {delta >= 0 ? `+${delta}` : delta}%
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-muted-blue">
              각 연도 사업보고서 공시 원값 기준. 성과급 지급 시점에 따라 연도별 변동이 클 수 있습니다.
            </p>
          </section>
        )}

        {/* 순위·이력 섹션과 이웃 회사 섹션 경계 — 전면 최적화 (운영자 지시 2026-09-02) */}
        <GuideMidAd />

        {/* 남녀·부문별 1인 평균 급여 — 사업보고서 값 그대로 (2026-12-25) */}
        {staff && (
          <section className="mb-6 rounded-2xl border border-canvas-200 bg-white p-5 sm:p-6" aria-labelledby="staff-heading">
            <h2 id="staff-heading" className="text-lg sm:text-xl font-black text-navy mb-2">
              {/* 이름이 긴 회사(8자 이상)는 좁은 화면에서 제목이 두 줄이 되어 이름을 뺀다 */}
              {c.nameKo.length >= 8 ? "" : `${c.nameKo} `}남녀·부문별 평균 급여
            </h2>
            {/* 표는 접어 둔다 — 펴 두면 아래 광고가 내려간다(2026-12-25 실측) */}
            <div className="space-y-2 text-sm leading-7 text-muted-blue">
              <StaffPayTable
                companyName={c.nameKo}
                staff={staff}
                openRows={0}
                footnote="회사가 적은 값이라 위 산정치와 조금 다를 수 있습니다."
              />
            </div>
          </section>
        )}

        {/* 유사 연봉 상장사 — lite 상호 메쉬 */}
        {neighbors.length > 0 && (
          <section className="mb-8" aria-labelledby="neighbors-heading">
            <h2 id="neighbors-heading" className="text-lg font-black text-navy mb-4">
              평균연봉이 비슷한 공시기업
            </h2>
            <div className="flex flex-wrap gap-2">
              {neighbors.map((n) => (
                <Link
                  key={n.stockCode}
                  href={`/salary-db/listed/${n.stockCode}`}
                  className="rounded-full border border-canvas-200 bg-white px-4 py-2 text-sm font-bold text-navy hover:border-primary transition"
                >
                  {n.nameKo} <span className="font-normal text-muted-blue">{formatManwonKorean(n.avgSalaryManwon)}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* 같은 업종 상세 프로필 보유 회사 — 기존 DB 환류 */}
        {existing.length > 0 && (
          <section className="mb-8" aria-labelledby="existing-heading">
            <h2 id="existing-heading" className="text-lg font-black text-navy mb-4">
              {c.industryKo} 업종 상세 연봉 프로필
            </h2>
            <div className="flex flex-wrap gap-2">
              {existing.map((e) => (
                <Link
                  key={e.id}
                  href={`/salary-db/${e.id}`}
                  className="rounded-full border border-canvas-200 bg-white px-4 py-2 text-sm font-bold text-navy hover:border-primary transition"
                >
                  {e.nameKo} 연봉 →
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* 방법론·출처 */}
        <section className="mb-4 rounded-2xl border border-canvas-200 bg-canvas-50 p-5" aria-labelledby="method-heading">
          <h2 id="method-heading" className="text-sm font-black text-navy mb-2">데이터 출처·산정 기준</h2>
          <p className="text-xs leading-6 text-muted-blue">
            DART {c.fiscalYear} 사업보고서의 「직원 등의 현황」에서 연간 급여총액을 직원 수로 나눴습니다(등기임원 제외,
            기간제 포함 범위는 회사 공시 기준). <strong className="text-navy">신입 초봉이 아니며</strong> 현재 상장
            여부는 보증하지 않습니다. 데이터 기준일: {DART_LITE_DATE}.{" "}
            <a
              href={dartUrl}
              target="_blank"
              rel="nofollow noopener noreferrer"
              className="inline-flex items-center gap-1 font-bold text-electric hover:underline"
            >
              DART 원문 공시 보기
              <ExternalLink size={11} aria-hidden="true" />
            </a>
          </p>
        </section>
      </div>
    </main>
  );
}
