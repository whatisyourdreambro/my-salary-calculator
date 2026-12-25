// src/app/career-stages-2026/page.tsx
// 직장인 커리어 단계별 평균 연봉·자산 가이드

import type { Metadata } from "next";
import { Fragment } from "react";
import Link from "@/components/AppLink";
import { TrendingUp, ArrowRight, Calculator } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import ShareSection from "@/components/ShareSection";
import PublishedMeta from "@/components/PublishedMeta";
import { breadcrumbLd, faqLd } from "@/lib/structuredData";
import RelatedCalculators from "@/components/RelatedCalculators";
import { GuideMidAd, CalcResultAd } from "@/components/AdPlacement";
import PageFooterAds from "@/components/PageFooterAds";

export const metadata: Metadata = buildPageMetadata({
 title: "직장인 커리어 단계별 평균 연봉·자산 (20대~50대)",
 description:
 "20대 신입부터 50대 임원까지 직장인 커리어 단계별 평균 연봉·평균 자산·필수 재테크 체크리스트를 한눈에. 본인 위치를 즉시 점검하고 다음 5년 로드맵을 세워보세요 (평균 연봉은 2024년 통계 기준).",
 path: "/career-stages-2026",
 ogType: "article",
 publishedTime: "2026-02-15",
 modifiedTime: "2026-12-25",
 keywords: [
 "20대 평균 연봉",
 "30대 평균 자산",
 "40대 연봉",
 "직장인 커리어",
 "연령별 연봉",
 ],
});

// 2026-12-25 평균 연봉·순자산을 공식 통계로 교체. 종전 카드 값(40대 7,000만~1.2억 등)과 FAQ 값은 출처가 없고 통계보다 높았다.
// - 연령대별 평균: 국가데이터처 '2024년 임금근로일자리 소득(보수) 결과'(2026-02-23 발표, 2024년 12월 세전 월평균)
//   20대 271만·30대 397만·40대 469만·50대 445만·전체 375만원 → ×12. https://www.newsis.com/view/NISX20260223_0003523081
// - 40·50대 가구 순자산: 2026년 가계금융복지조사(2026년 3월 말). https://www.segye.com/newsView/20261222501001
const FAQ_ITEMS = [
 {
 question: "30대 평균 연봉은 얼마인가요?",
 answer:
 "국가데이터처 '2024년 임금근로일자리 소득' 결과에서 30대의 월평균 소득은 세전 397만원으로, 12개월로 환산하면 약 4,764만원입니다. 20대는 월 271만원(연 3,252만원), 40대는 469만원(연 5,628만원), 50대는 445만원(연 5,340만원)이고 전체 평균은 375만원입니다. 2024년 12월 기준이며, 이 페이지의 단계별 평균 연봉도 같은 자료의 연령대 전체 평균을 썼습니다. 회사 규모와 직군에 따라 차이가 큽니다.",
 },
 {
 question: "40대 평균 자산은 얼마인가요?",
 answer:
 "2026년 가계금융복지조사(2026년 3월 말 기준)에서 가구주가 40대인 가구의 순자산은 평균 5억 2,020만원, 중앙값 2억 9,686만원입니다. 50대 가구는 평균 5억 8,848만원, 중앙값 3억 2,320만원입니다. 자산이 많은 일부 가구가 평균을 끌어올리므로 내 위치를 볼 때는 중앙값을 함께 보는 편이 정확합니다. 개인이 아니라 가구 기준이고, 부동산을 포함한 자산에서 빚을 뺀 금액입니다.",
 },
 {
 question: "단계별로 우선순위가 뭔가요?",
 answer:
 "20대: 신용·비상금·청약. 30대 초: 종잣돈 1억. 30대 중: 자가 매수. 40대: 자녀 교육 + 노후 자금. 50대: 노후 자산 안정화 + 인출 전략. 단계별로 무게중심이 다름.",
 },
];

// avgSalary 는 10년 단위 연령대 전체 평균이다(5세 단위 값은 보도에 없음). 그래서 카드에 어느 연령대 값인지 적는다.
const STAGES = [
 {
 stage: "20대 사회초년생 (만 24~29세)",
 emoji: "🌱",
 ageBand: "20대",
 avgSalary: "3,252만",
 priorities: [
 "비상금 6개월치 (1,500만)",
 "청약통장 매월 10만",
 "ETF 적립 시작 (월 30~50만)",
 "신용점수 850+",
 "체크카드 위주 (지출 통제)",
 ],
 milestone: "5년차에 자산 5,000만 목표",
 },
 {
 stage: "30대 초 (만 30~34세)",
 emoji: "🚀",
 ageBand: "30대",
 avgSalary: "4,764만",
 priorities: [
 "종잣돈 1억 만들기",
 "ISA + 연금저축 풀 활용",
 "결혼·자녀 계획 시 자산 분산",
 "이직 골든타임",
 "회사 RSU/스톡옵션 적극 협상",
 ],
 milestone: "5년차 시니어 점프 + 자산 1.5억",
 },
 {
 stage: "30대 중후반 (만 35~39세)",
 emoji: "🏠",
 ageBand: "30대",
 avgSalary: "4,764만",
 priorities: [
 "자가 매수 검토 (대출 50% 이내)",
 "연봉 1억 도전",
 "리더십 트랙 결정 (PM vs IC)",
 "자녀 교육비 사전 증여",
 "보험 점검 (실손 + 정기)",
 ],
 milestone: "자가 + 자산 3~5억",
 },
 {
 stage: "40대 (만 40~49세)",
 emoji: "⚖️",
 ageBand: "40대",
 avgSalary: "5,628만",
 priorities: [
 "자녀 교육 + 노후 자금 동시",
 "포트폴리오 분산 (주식 60 + 채권 30 + 현금 10)",
 "임원급 진입 또는 전문가 트랙",
 "부동산 1주택 외 추가 투자 검토",
 "건강 + 보험 강화",
 ],
 milestone: "자산 7~10억",
 },
 {
 stage: "50대 (만 50~59세)",
 emoji: "🏔️",
 ageBand: "50대",
 avgSalary: "5,340만",
 priorities: [
 "노후 자산 안정화 (주식 30 + 채권 50 + 현금 20)",
 "인출 전략 결정 (3% 룰)",
 "건강보험 정산 + 의료비 대비",
 "임금피크 대응",
 "은퇴 후 부수입 채널 준비",
 ],
 milestone: "자산 12~15억 + 인출 계획",
 },
];

export default function CareerStages2026Page() {
 return (
 <main className="min-h-screen bg-canvas pb-20 pt-28">
 <JsonLd
 data={[
 breadcrumbLd([
 { name: "홈", path: "/" },
 { name: "직장인 커리어 단계별 가이드", path: "/career-stages-2026" },
 ]),
 faqLd(FAQ_ITEMS),
 ]}
 />

 <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
 <div className="text-center mb-12">
 <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-electric-10 text-electric font-bold text-sm mb-6">
 <TrendingUp className="w-4 h-4" />
 커리어 로드맵
 </p>
 <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-navy mb-4">
 단계별 <span className="text-electric">커리어·자산</span> 가이드
 </h1>
 <PublishedMeta publishedDate="2026-02-15" updatedDate="2026-12-25" className="mb-2" />
 <p className="text-base sm:text-lg text-muted-blue leading-relaxed max-w-2xl mx-auto">
 20대부터 50대까지 2024년 통계로 본 평균 연봉과 재테크 로드맵.
 </p>
 </div>

 {/* 단계별 카드 */}
 <div className="space-y-6 mb-12">
 {STAGES.map((stage, idx) => (
 <Fragment key={stage.stage}>
 <section
 className="p-6 bg-white rounded-2xl border border-canvas-200"
 >
 <div className="flex items-start gap-4 mb-4">
 <span className="text-3xl" aria-hidden>{stage.emoji}</span>
 <div className="flex-1">
 <h2 className="text-lg font-black text-navy mb-1">{stage.stage}</h2>
 <p className="text-sm text-faint-blue">
 {stage.ageBand} 연봉: <strong className="text-electric">{stage.avgSalary}</strong>
 </p>
 </div>
 <div className="px-3 py-1 rounded-full bg-electric-10 text-electric text-xs font-black">
 STAGE {idx + 1}
 </div>
 </div>

 <div className="mb-3">
 <p className="text-xs font-bold text-faint-blue uppercase tracking-wider mb-2">
 우선순위 5가지
 </p>
 <ul className="space-y-1.5">
 {stage.priorities.map((p) => (
 <li key={p} className="text-sm text-muted-blue leading-relaxed">
 · {p}
 </li>
 ))}
 </ul>
 </div>

 <div className="p-3 bg-canvas rounded-xl">
 <p className="text-xs font-bold text-navy">
 🎯 마일스톤: <span className="text-electric">{stage.milestone}</span>
 </p>
 </div>
 </section>
 {/* 단계 카드 중간 광고 — 3번째 카드 뒤 1회 */}
 {idx === 2 && <GuideMidAd />}
 </Fragment>
 ))}
 </div>

 {/* CTA */}
 <Link
 href="/"
 className="block mb-12 p-6 sm:p-8 bg-electric rounded-3xl text-white hover:bg-blue-600 transition-colors group"
 >
 <div className="flex items-center justify-between gap-4">
 <div>
 <p className="text-sm font-bold opacity-90 mb-2">본인 위치 점검</p>
 <h3 className="text-xl sm:text-2xl font-black mb-2">
 내 연봉 티어·실수령액 확인
 </h3>
 <p className="text-sm opacity-90">
 평균 대비 위치 + 실수령액 즉시 계산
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
 <ShareSection heading="도움이 됐다면 공유해 주세요" contentType="page" />
 </div>
 </main>
 );
}
