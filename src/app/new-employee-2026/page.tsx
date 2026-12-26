// src/app/new-employee-2026/page.tsx
//
// '중소기업 초봉'·'중견기업 초봉'·'대기업 초봉'·'대졸 초봉'·'초대졸 초봉'·'고졸 초봉'을 찾는 사람에게 통계로 답하는 쪽 (2026-12-26).
// 종전에는 출처 없는 직군별 초봉 범위와 연봉 협상 안내였다. 협상 안내에서 쓸 만한 것은 마지막 광고 아래(EntryMore.tsx)에 고쳐 두었다.
//  - 숫자는 src/data/payStats2026.ts, 세후 월급은 현행 요율에서 나온다. 표마다 세는 사람과 해가 달라 한 표에 섞지 않는다.
//  - 회사 하나하나의 초봉은 /new-employee-salary-2026 이 맡는다. 여기서는 평균만 다룬다.
//  - 제목의 해는 현행 요율 연도를 따라 1월 1일에 함께 바뀐다. 금액의 해는 글과 표에 적힌 그대로다.
// 광고: 규모별·중견기업 표 → GuideMid → 학력별·20대 후반 표 → InArticle → 카드·질문 → 쿠팡 → HomeTop → 나머지. 광고 위의 높이는 어느 폭에서도 종전보다 커지면 안 된다.

import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { TrendingUp, ArrowRight, Calculator, Building2 } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import ShareSection from "@/components/ShareSection";
import PublishedMeta from "@/components/PublishedMeta";
import { breadcrumbLd, faqLd, articleLd, speakableLd } from "@/lib/structuredData";
import RelatedCalculators from "@/components/RelatedCalculators";
import { InArticleAd, HomeTopAd, GuideMidAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import { COLLEGE_ENTRY_2023, COLLEGE_ENTRY_ALL_2023, COLLEGE_ENTRY_UNDER_300_2023, FIRST_YEAR_PAY_2025, LATE_TWENTIES_PAY_2025, MIDSIZE_ENTRY } from "@/data/payStats2026";
import { NET_BASIS, netMonth, won } from "@/lib/payStatsText";
import EntryMore from "./EntryMore";
import EntryTable, { PayWithNet } from "./EntryTable";

const PATH = "/new-employee-2026";
const PUBLISHED = "2026-02-15";
const UPDATED = "2026-12-26";
const TITLE = `중소기업·중견기업·대기업 초봉 ${CURRENT_RATES_YEAR} — 대졸·초대졸·고졸`;
const [bigEntry, middleEntry, smallEntry, tinyEntry] = COLLEGE_ENTRY_2023.map(([, pay]) => pay);
const [midYear, midCollege, midJunior, midHigh] = MIDSIZE_ENTRY[0];
const DESCRIPTION = `대졸 초봉 평균은 직원 300명 이상 ${won(bigEntry)}, 300명 미만 ${won(COLLEGE_ENTRY_UNDER_300_2023)}입니다(2023년). 중견기업은 ${midYear}년 대졸 ${won(midCollege)}, 전문대졸 ${won(midJunior)}, 고졸 ${won(midHigh)}입니다. 세후 월급도 있습니다.`;

export const metadata: Metadata = buildPageMetadata({
 title: TITLE,
 description: DESCRIPTION,
 path: PATH,
 ogType: "article",
 publishedTime: PUBLISHED,
 modifiedTime: UPDATED,
 keywords: [
 "중소기업 초봉",
 "중견기업 초봉",
 "대기업 초봉",
 "대졸 초봉",
 "초대졸 초봉",
 "고졸 초봉",
 "신입 초봉 평균",
 "신입 연봉 협상",
 ],
});

const FAQ_ITEMS = [
 {
 question: "중소기업 초봉 평균은 얼마인가요?",
 answer:
 `직원 300명 미만 일터의 대졸 정규직 초봉은 2023년 평균 ${won(COLLEGE_ENTRY_UNDER_300_2023)}입니다(경총). 30~299명은 ${won(middleEntry)}, 5~29명은 ${won(smallEntry)}, 5명 미만은 ${won(tinyEntry)}입니다. 상여금은 들어 있고 초과수당은 빠져 있습니다. 300명 미만 평균의 세후 월급은 약 ${netMonth(COLLEGE_ENTRY_UNDER_300_2023)}입니다(${NET_BASIS}).`,
 },
 {
 question: "초대졸·고졸 초봉은 얼마인가요?",
 answer:
 `중견기업의 ${midYear}년 신입 초봉은 전문대졸 ${won(midJunior)}, 고졸 ${won(midHigh)}입니다. 회사 크기를 가리지 않으면, 경력이 1년이 안 된 25~29세의 2025년 월급에 12를 곱해 전문대졸 ${won(FIRST_YEAR_PAY_2025.junior)}, 고졸 ${won(FIRST_YEAR_PAY_2025.high)}입니다. 뒤의 두 금액에는 상여금이 들어 있지 않습니다.`,
 },
 {
 question: "신입도 연봉 협상이 되나요?",
 answer:
 "함께 뽑힌 사람에게 같은 금액을 주는 공개채용에서는 바꾸기 어렵습니다. 한 자리를 따로 뽑는 채용이라면 물어볼 수 있습니다. 금액이 정해져 있으면 입사일, 수습 기간의 급여, 식대 같은 조건을 확인하세요. 말하는 방법은 이 쪽 아래의 '제안을 받았을 때 할 일'에 있습니다.",
 },
];

export default function NewEmployee2026Page() {
 return (
 <main className="min-h-screen bg-canvas pb-20 pt-28">
 <JsonLd
 data={[
 breadcrumbLd([
 { name: "홈", path: "/" },
 { name: "신입 초봉 평균", path: PATH },
 ]),
 faqLd(FAQ_ITEMS),
 articleLd({
 title: TITLE,
 description: DESCRIPTION,
 slug: "new-employee-2026",
 url: PATH,
 publishedDate: PUBLISHED,
 modifiedDate: UPDATED,
 }),
 speakableLd({
 url: PATH,
 cssSelectors: [".faq-answer"],
 }),
 ]}
 />

 <div className="page-width">
 <div className="text-center mb-8">
 <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-electric-10 text-electric font-bold text-sm mb-6">
 <TrendingUp className="w-4 h-4" />
 회사 크기와 학력별 평균
 </p>
 <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-navy mb-4">
 신입 초봉 평균 <span className="text-electric">{CURRENT_RATES_YEAR}</span>
 </h1>
 <PublishedMeta publishedDate={PUBLISHED} updatedDate={UPDATED} className="mb-2" />
 <p className="text-base sm:text-lg text-muted-blue leading-relaxed max-w-2xl mx-auto">
 {/* 한 덩어리 글로 둔다 — 값마다 글 조각이 나뉘면 웹 글꼴이 도착할 때 화면 밀림이 커진다(2026-12-25) */}
 {`대졸 초봉은 평균 ${won(COLLEGE_ENTRY_ALL_2023)}입니다(2023년, 경총). 직원 300명 이상 일터는 ${won(bigEntry)}, 300명 미만은 ${won(COLLEGE_ENTRY_UNDER_300_2023)}이고, 중견기업은 ${midYear}년 대졸 ${won(midCollege)}, 고졸 ${won(midHigh)}입니다.`}
 </p>
 </div>

 {/* 회사 크기별 · 중견기업 학력별 */}
 <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2">
 <EntryTable
 id="entry-size"
 title="대기업·중소기업 대졸 초봉"
 head={["일터의 직원 수", "평균 초봉", "세후 월급"]}
 rows={[["전체", COLLEGE_ENTRY_ALL_2023] as const, COLLEGE_ENTRY_2023[0], ["300명 미만", COLLEGE_ENTRY_UNDER_300_2023] as const, ...COLLEGE_ENTRY_2023.slice(1)].map(([size, pay]) => [size, won(pay), netMonth(pay)])}
 note="경총이 정부 조사로 셈한 2023년 금액입니다. 34세 이하 정규직, 상여금 포함, 초과수당 제외."
 />
 <EntryTable
 id="entry-midsize"
 title="중견기업 초봉"
 head={["학력", "평균 초봉", "세후 월급"]}
 rows={[["대졸", won(midCollege), netMonth(midCollege)], ["전문대졸(초대졸)", won(midJunior), netMonth(midJunior)], ["고졸", won(midHigh), netMonth(midHigh)]]}
 note={`산업통상부가 중견기업 1,800곳에 물은 ${midYear}년 신입 초임입니다. 직원 50명이 안 되는 회사도 37% 들어 있습니다.`}
 />
 </div>

 <GuideMidAd />

 {/* 학력별 첫해 · 20대 후반 */}
 <div className="mt-10 mb-8 grid grid-cols-1 gap-6 md:grid-cols-2">
 <EntryTable
 id="entry-schooling"
 title="대졸·초대졸·고졸 첫해 연봉"
 head={["25~29세", "월급 × 12", "세후 월급"]}
 rows={([["대졸", FIRST_YEAR_PAY_2025.college], ["전문대졸(초대졸)", FIRST_YEAR_PAY_2025.junior], ["고졸", FIRST_YEAR_PAY_2025.high]] as const).map(([schooling, pay]) => [schooling, won(pay), netMonth(pay)])}
 note="경력이 1년이 안 된 상용직의 2025년 6월 월급입니다(고용노동부). 초과수당은 들어 있고 상여금은 빠져 있습니다."
 />
 <EntryTable
 id="entry-late-twenties"
 title="20대 후반이 받는 연봉"
 head={["일터의 직원 수", "대졸", "초대졸", "고졸"]}
 rows={[0, 3, 5].map((i) => LATE_TWENTIES_PAY_2025[i]).map(([size, ...pays]) => [size, ...pays.map((pay) => <PayWithNet key={pay} manwon={pay} />)])}
 note="25~29세 상용직의 2025년 평균 연봉과 세후 월급입니다(고용노동부). 신입만이 아니라 경력자도, 상여금과 초과수당도 들어 있습니다."
 />
 </div>

 <InArticleAd />

 {/* CTAs — mt-8: 위 광고 바깥 여백(24px)과 병합돼 광고 아래 32px(2026-10-05 운영자 승인 #5, 광고 아래만) */}
 <section className="mt-8 mb-12 grid grid-cols-1 md:grid-cols-3 gap-4">
 <Link
 href="/new-employee-salary-2026"
 className="block p-6 bg-electric rounded-3xl text-white hover:bg-blue-600 transition-colors"
 >
 <Building2 className="w-8 h-8 opacity-70 mb-3" />
 <h3 className="text-lg font-black mb-2">회사별 신입 초봉</h3>
 <p className="text-sm opacity-90">대기업과 공공기관 순위</p>
 </Link>
 <Link
 href="/guides/career-change-mid-level"
 className="block p-6 bg-white border border-canvas-200 rounded-3xl text-navy hover:border-electric transition-colors"
 >
 <TrendingUp className="w-8 h-8 text-electric mb-3" />
 <h3 className="text-lg font-black mb-2">직급별 연봉</h3>
 <p className="text-sm text-muted-blue">사원부터 임원까지</p>
 </Link>
 <Link
 href="/"
 className="block p-6 bg-white border border-canvas-200 rounded-3xl text-navy hover:border-electric transition-colors"
 >
 <Calculator className="w-8 h-8 text-electric mb-3" />
 <h3 className="text-lg font-black mb-2">실수령액 계산</h3>
 <p className="text-sm text-muted-blue">제안 받은 연봉의 세후 월급</p>
 </Link>
 </section>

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
 <p className="faq-answer mt-3 text-sm text-muted-blue leading-relaxed">
 {item.answer}
 </p>
 </details>
 ))}
 </div>
 </section>

 <CoupangBanner
 responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }}
 />

 <RelatedCalculators currentPath={PATH} />

 <div className="mt-8">
 <HomeTopAd />
 </div>

 {/* 마지막 광고 아래 — 제안 금액 견주기, 협상, 나머지 표와 출처 */}
 <EntryMore />

 <ShareSection heading="도움이 됐다면 공유해 주세요" contentType="page" className="mt-10" />
 </div>
 </main>
 );
}
