// src/app/career-stages-2026/page.tsx
// 연령별 평균 연봉 — 나이를 먼저, 그다음 남녀·회사 크기·근속.
// 2026-12-26: '커리어 단계별 카드'(출처 없는 목표 금액)를 없애고 공식 통계로 답한다. 두 통계는 세는 사람과 급여의 뜻이 달라 한 표에 섞지 않는다:
//   국세청 2025년 귀속(한 해 총급여, 10세 단위)과 국가데이터처 2024년 12월(한 달 보수, 5세 단위). 숫자는 src/data/officialWageGroups.generated.ts.
// 세후 월급은 사이트 계산 엔진의 현행 요율(CURRENT_RATES_YEAR)로 셈하므로 1월 1일 빌드부터 저절로 바뀐다.
// 광고: 나이 그림과 표 → GuideMid → 5세 표 → CalcResult → FAQ → PageFooterAds → 나머지 표. 광고 위의 높이는 종전보다 커지면 안 된다
//   (2026-12-27: 첫 그림이 남자·여자를 바로 보여 주므로 남녀 표는 마지막 광고 아래로 옮겨 그 자리를 냈다).

import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { ArrowRight, Calculator } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import ShareSection from "@/components/ShareSection";
import PublishedMeta from "@/components/PublishedMeta";
import { breadcrumbLd, datasetLd, faqLd } from "@/lib/structuredData";
import RelatedCalculators from "@/components/RelatedCalculators";
import { GuideMidAd, CalcResultAd } from "@/components/AdPlacement";
import PageFooterAds from "@/components/PageFooterAds";
import AgePayDetails from "@/components/wage/AgePayDetails";
import AgeBoard from "@/components/stats/AgeBoard";
import StatTable from "@/components/wage/StatTable";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import { AGES_2025, MONTHLY_AGES_2024, MONTHLY_SIZE_AGES_2024, SEX_MEANS_2025 } from "@/data/officialWageGroups.generated";
import { OFFICIAL_WAGE_STATS } from "@/data/officialWageStats";
import { GROUP_PAY_2024, WAGE_FILERS_2024 } from "@/data/officialWageTable.generated";
import { formatManwonKorean as won } from "@/lib/manwonFormat";
import { getMonthlyNetEstimateManwon } from "@/lib/salaryMetadataEstimate";

const PATH = "/career-stages-2026";
const UPDATED = "2026-12-27";
const { year, filersManPeople, meanManwon, medianManwon } = OFFICIAL_WAGE_STATS;
const age = new Map(AGES_2025.map((row) => [row[0], row]));
const monthly = new Map(MONTHLY_AGES_2024.map((row) => [row[0], row]));
const mean = (label: string) => won(age.get(label)![2]);
const net = (annualManwon: number) => `약 ${won(getMonthlyNetEstimateManwon(annualManwon))}`;

export const metadata: Metadata = buildPageMetadata({
 title: `연령별 평균 연봉 ${CURRENT_RATES_YEAR} — 20대~60대 평균·중위·세후`,
 description: `30대 평균 연봉은 ${mean("30대")}, 40대 ${mean("40대")}, 50대 ${mean("50대")}입니다(국세청 ${year}년 귀속). 20대 초반부터 5세 단위 평균·중위 월급과 남녀, 대기업·중소기업, 근속별 차이, 세후 월급을 실었습니다.`,
 path: PATH,
 ogType: "article",
 publishedTime: "2026-02-15",
 modifiedTime: UPDATED,
 keywords: [
 "연령별 평균 연봉",
 "나이별 평균 연봉",
 "직장인 평균 연봉",
 "20대 평균 연봉",
 "30대 평균 연봉",
 "40대 평균 연봉",
 "50대 평균 연봉",
 "30대 초반 평균 연봉",
 "중위 연봉",
 ],
});

const thirties = age.get("30대")!;
const forties = MONTHLY_SIZE_AGES_2024.find(([label]) => label === "40대")!;
const monthOf = (label: string, column: 1 | 2) => `월 ${won(monthly.get(label)![column])}`;

/** 2024년 귀속 평균 — 1% 자료의 급여 합계(억원)를 사람 수로 나눈 값 */
const mean2024 = Math.round((GROUP_PAY_2024.reduce((sum, pay) => sum + pay, 0) * 10_000) / WAGE_FILERS_2024);
const taxNote = `비과세 식대 월 20만원 포함, 부양가족 본인 1명, ${CURRENT_RATES_YEAR}년 요율`;

const FAQ_ITEMS = [
 {
 question: "직장인 평균 연봉은 얼마인가요?",
 answer: `국세청 ${year}년 귀속 통계로 ${won(meanManwon)}입니다. 연말정산을 신고한 ${filersManPeople.toLocaleString("ko-KR")}만 명의 총급여 평균이고, 2024년 귀속 ${won(mean2024)}보다 ${((meanManwon / mean2024 - 1) * 100).toFixed(1)}% 많습니다. 세후로는 한 달 ${net(meanManwon)}입니다(${taxNote}). 급여가 아주 많은 사람이 평균을 끌어올려서, 한가운데인 중위는 약 ${won(medianManwon)}으로 더 낮습니다(셈한 값).`,
 },
 {
 question: "30대 평균 연봉은 얼마인가요?",
 answer: `국세청 ${year}년 귀속 통계로 ${won(thirties[2])}입니다. 남자는 ${won(thirties[3])}, 여자는 ${won(thirties[4])}입니다. 세후로는 한 달 ${net(thirties[2])}입니다(${taxNote}). 한 달 보수로 낸 국가데이터처 통계에서는 2024년 12월에 30~34세 평균이 ${monthOf("30~34세", 1)}, 35~39세가 ${monthOf("35~39세", 1)}이었습니다.`,
 },
 {
 question: "20대 평균 연봉은 얼마인가요?",
 answer: `국세청 ${year}년 귀속 통계에서 30세 미만의 평균은 ${mean("20대 이하")}입니다. 그해 몇 달만 일한 사람도 들어 있어 낮게 나옵니다. 국가데이터처의 한 달 보수로는 2024년 12월에 20~24세 평균이 ${monthOf("20~24세", 1)}, 25~29세가 ${monthOf("25~29세", 1)}이었습니다.`,
 },
 {
 question: "나이별 중위 연봉은 얼마인가요?",
 answer: `국가데이터처가 발표한 중위(한가운데) 보수는 2024년 12월에 20대 ${monthOf("20대", 2)}, 30대 ${monthOf("30대", 2)}, 40대 ${monthOf("40대", 2)}, 50대 ${monthOf("50대", 2)}, 60대 ${monthOf("60대", 2)}입니다. 전체는 ${monthOf("전체", 2)}입니다. 보수가 많은 사람이 평균을 끌어올려서 중위는 평균보다 낮습니다.`,
 },
 {
 question: "대기업 40대 평균 연봉은 얼마인가요?",
 answer: `국가데이터처의 2024년 12월 자료에서 대기업 40대의 평균은 월 ${won(forties[1])}(열두 달이면 ${won(forties[1] * 12)}), 중소기업 40대는 월 ${won(forties[3])}(${won(forties[3] * 12)})입니다. 중견기업은 따로 나누지 않고 중소기업 기준을 넘으면 대기업에 넣은 통계입니다.`,
 },
 {
 question: "통계마다 평균이 왜 다른가요?",
 answer: `세는 것이 다릅니다. 국세청 값은 ${year}년 한 해에 받은 총급여를 연말정산을 신고한 사람 수로 나눈 것이고, 국가데이터처 값은 2024년 12월 한 달의 보수를 일자리 수로 나눈 것입니다. 두 회사에서 일한 사람은 국가데이터처 통계에 두 번 들어갑니다.`,
 },
 {
 question: "40대 평균 자산은 얼마인가요?",
 answer:
 "2026년 가계금융복지조사(2026년 3월 말 기준)에서 가구주가 40대인 가구의 순자산은 평균 5억 2,020만원, 중앙값 2억 9,686만원입니다. 50대 가구는 평균 5억 8,848만원, 중앙값 3억 2,320만원입니다. 자산이 많은 일부 가구가 평균을 끌어올리므로 내 위치를 볼 때는 중앙값을 함께 보는 편이 정확합니다. 개인이 아니라 가구 기준이고, 부동산을 포함한 자산에서 빚을 뺀 금액입니다.",
 },
];

/** "30~34세" → "30대 초반 (30~34세)" */
const decadeHalf = (label: string) => (label.includes("~") ? `${label[0]}0대 ${label[1] === "0" ? "초반" : "후반"} (${label})` : label);
/** "30~34세"·"30대"·"70세 이상" → "30"·"30"·"70" — 고른 나이의 줄을 밝힐 때 쓴다 */
const decade = (label: string) => `${label[0]}0`;
const halves = MONTHLY_AGES_2024.filter(([label]) => label.includes("~") || label === "70세 이상");
const forties25 = Math.max(...AGES_2025.map((row) => row[2]));
const h2 = "text-xl font-black text-navy";
const lead = "mt-2 text-sm leading-7 text-muted-blue";

export default function CareerStages2026Page() {
 return (
 <main className="min-h-screen bg-canvas pb-20 pt-28">
 <JsonLd
 data={[
 breadcrumbLd([
 { name: "홈", path: "/" },
 { name: "연령별 평균 연봉", path: PATH },
 ]),
 datasetLd({
 name: `연령별 평균 연봉(국세청 ${year}년 귀속, 국가데이터처 2024년 12월)`,
 description: "나이·성별 평균 총급여와 5세 단위 평균·중위 월 보수, 회사 크기와 근속 기간별 월 보수",
 url: PATH,
 datePublished: "2026-02-15",
 dateModified: UPDATED,
 temporalCoverage: "2024-12/2025",
 citation: { name: OFFICIAL_WAGE_STATS.source, url: OFFICIAL_WAGE_STATS.sourceHref },
 variableMeasured: ["평균 총급여", "평균 월 보수", "중위 월 보수", "세후 월급"],
 }),
 faqLd(FAQ_ITEMS),
 ]}
 />

 <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
 <div className="text-center mb-8">
 <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-navy mb-3">
 연령별 <span className="text-electric">평균 연봉</span>{` ${CURRENT_RATES_YEAR}`}
 </h1>
 <PublishedMeta publishedDate="2026-02-15" updatedDate={UPDATED} className="mb-2" />
 <p className="text-base sm:text-lg text-muted-blue leading-relaxed max-w-2xl mx-auto">
 {`30대 평균 연봉은 ${mean("30대")}입니다. 20대 이하 ${mean("20대 이하")}, 40대 ${mean("40대")}, 50대 ${mean("50대")}, 60대 ${mean("60대")}입니다(국세청 ${year}년 귀속).`}
 </p>
 </div>

 <section aria-labelledby="age-mean" className="mb-8">
 <h2 id="age-mean" className={h2}>나이별 평균 연봉과 세후 월급</h2>
 <StatTable
 className="mt-3"
 caption={`나이별 평균 총급여(국세청 ${year}년 귀속)와 세후 월급`}
 head={["나이", "평균 연봉", "세후 월급"]}
 rows={[...AGES_2025.map(([label, , annual]) => [label, won(annual), net(annual)]), ["전체", won(meanManwon), net(meanManwon)]]}
 strongRow={AGES_2025.length}
 bars={[...AGES_2025.map((row) => row[2] / forties25), meanManwon / forties25]}
 ages={AGES_2025.map(([label]) => decade(label))}
 />
 <p className="mt-3 text-xs leading-6 text-muted-blue">
 {`평균 연봉은 국세청 ${year}년 귀속 총급여(비과세를 뺀 한 해 급여)의 평균입니다. 세후 월급은 연봉이 그 금액일 때의 실수령액입니다(${taxNote}).`}
 </p>
 </section>
 <GuideMidAd />

 {/* 나이를 고르는 기둥 — 첫 광고 아래, 종전의 남자·여자 표가 있던 자리다. 그 표보다 높아지면 다음 광고가 내려간다 */}
 <section aria-label="내 나이의 평균 연봉">
 <AgeBoard
 rows={AGES_2025.map(([label, , ...pay]) => ({ key: decade(label), label, pay, net: pay.map(getMonthlyNetEstimateManwon) }))}
 means={[meanManwon, SEX_MEANS_2025.men, SEX_MEANS_2025.women]}
 />
 </section>

 <section aria-labelledby="age-five" className="mt-10 mb-6">
 <h2 id="age-five" className={h2}>5세 단위 평균·중위 월급 (2024년 12월)</h2>
 <p className={lead}>국가데이터처가 일자리마다 한 달 보수를 모은 통계입니다. 위 표와 세는 법이 달라 금액을 그대로 견주면 안 됩니다. 오른쪽 칸은 평균에 12를 곱한 값입니다.</p>
 <StatTable
 className="mt-3"
 caption="5세 단위 평균·중위 월 보수(국가데이터처 2024년 12월)"
 head={["나이", "평균", "중위", "평균 × 12"]}
 rows={halves.map(([label, average, median]) => [decadeHalf(label), won(average), won(median), won(average * 12)])}
 bars={halves.map(([, average]) => average / Math.max(...halves.map((row) => row[1])))}
 ages={halves.map(([label]) => decade(label))}
 />
 </section>

 {/* CTA — 아래 광고와는 종전만큼(48px) 떨어뜨린다. 가까우면 광고를 잘못 누른다(2026-12-29) */}
 <Link
 href="/fun/salary-rank"
 className="block mb-12 p-4 sm:p-6 bg-electric rounded-3xl text-white hover:bg-blue-600 transition-colors group"
 >
 <div className="flex items-center justify-between gap-4">
 <div>
 <p className="text-sm font-bold opacity-90 mb-2">연봉 순위 계산기</p>
 <h3 className="text-xl sm:text-2xl font-black mb-2">
 내 연봉은 상위 몇 %일까?
 </h3>
 <p className="text-sm opacity-90">
 전체 근로자와 또래 안에서 내 위치 보기
 </p>
 </div>
 <Calculator className="w-12 h-12 opacity-50 group-hover:opacity-80 transition-opacity flex-shrink-0" />
 </div>
 </Link>

 {/* CTA·FAQ 섹션 경계 광고 — 전면 최적화 (운영자 지시 2026-09-02) */}
 <CalcResultAd />

 {/* FAQ */}
 <section className="mb-12">
 <h2 className="text-xl font-black text-navy mb-6">자주 묻는 질문</h2>
 <div className="space-y-3">
 {FAQ_ITEMS.map((item) => (
 <details
 key={item.question}
 className="group p-5 bg-white rounded-2xl border border-canvas-200"
 >
 <summary className="flex items-center justify-between cursor-pointer text-sm font-bold text-navy">
 {item.question}
 <ArrowRight className="w-4 h-4 text-electric transition-transform group-open:rotate-90" />
 </summary>
 <p className="mt-3 text-sm text-muted-blue leading-relaxed">{item.answer}</p>
 </details>
 ))}
 </div>
 </section>

 <RelatedCalculators currentPath="/career-stages-2026" />
 </div>

 <PageFooterAds maxWidth="4xl" />

 <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
 {/* 회사 크기·근속·자산 표와 출처 — 마지막 광고 아래 */}
 <AgePayDetails />
 <ShareSection heading="도움이 됐다면 공유해 주세요" contentType="page" className="mt-12" />
 </div>
 </main>
 );
}
