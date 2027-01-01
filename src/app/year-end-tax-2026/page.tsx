// src/app/year-end-tax-2026/page.tsx
// 5월 종합소득세 시즌 페이지 — 프리랜서·N잡러 대상

import Art from "@/components/art/Art";
import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { Calendar, AlertCircle, CheckCircle2, FileText, Calculator, ArrowRight } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import ShareSection from "@/components/ShareSection";
import PublishedMeta from "@/components/PublishedMeta";
import YearEndTaxCluster from "@/components/YearEndTaxCluster";
import { breadcrumbLd, faqLd, articleLd, speakableLd } from "@/lib/structuredData";
import RelatedCalculators from "@/components/RelatedCalculators";
import { InArticleAd, HomeTopAd, CalcResultAd, GuideMidAd, MultiplexAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";

export const metadata: Metadata = buildPageMetadata({
 title: "2026 종합소득세 신고 — 5월 1일~6월 1일, 프리랜서·N잡 환급금 가이드",
 description:
 "프리랜서·N잡러의 종합소득세 신고 준비, 필요 서류 5가지, 기납부세액과 결정세액에 따른 환급·추가 납부, 분납 안내를 확인하세요.",
 path: "/year-end-tax-2026",
 ogType: "article",
 publishedTime: "2026-04-15",
 modifiedTime: "2026-12-25",
 keywords: [
 "2026 종합소득세",
 "5월 종소세",
 "종합소득세 신고",
 "종합소득세 마감일",
 "프리랜서 종소세",
 "N잡 종소세",
 "종소세 환급",
 "종합소득세 환급금",
 "사업소득세",
 "종소세 분납",
 ],
});

const SCHEDULE = [
 { date: "5월 1일", event: "종합소득세 신고·납부 시작", note: "홈택스 신고 가능" },
 { date: "6월 1일", event: "신고·납부 마감일", note: "5월 31일이 일요일" },
 { date: "7월 1일", event: "환급 시작 (예상)", note: "신고 후 약 30일 내 입금" },
 { date: "8월 3일", event: "분납 2차분 납부 기한", note: "납부세액 1,000만원 초과 시 5월 신고와 함께 분납 신청" },
];

const TARGETS = [
 { type: "프리랜서·N잡러", desc: "근로소득 외 사업소득(3.3%) 발생자" },
 { type: "1인 사업자", desc: "개인사업자 등록자, 부가세 신고 별도" },
 { type: "임대소득자", desc: "주택임대 총수입금액 2,000만원 이하 시 분리과세 선택 가능" },
 { type: "금융소득 종합과세 대상", desc: "이자·배당 합계 2,000만원 초과" },
];

const REQUIRED_DOCS = [
 "사업자등록증 (사업자만)",
 "수입금액 증빙 (계산서, 세금계산서, 현금영수증)",
 "필요경비 영수증 (사업 관련 지출)",
 "소득공제 증빙 (인적공제·연금저축·기부금 등)",
 "원천징수영수증 (3.3% 공제분)",
];

const FAQ_ITEMS = [
 {
 question: "프리랜서인데 종합소득세를 꼭 신고해야 하나요?",
 answer:
 "네, 사업소득 3.3%로 원천징수된 금액이 있다면(2027년 1월 1일 지급분부터는 2.2%입니다. 보험모집·방문판매·음료품 배달·의료보건 용역은 3.3% 그대로입니다) 5월에 종합소득세 신고를 해야 환급받을 수 있습니다. 신고하지 않으면 원천징수된 세금을 그대로 부담하게 됩니다.",
 },
 {
 question: "신고하지 않으면 어떻게 되나요?",
 answer:
 "신고기한(2026년은 5월 31일이 일요일이라 6월 1일)을 넘기면 무신고 가산세 20%, 납부지연 가산세(일 0.022%, 연 약 8.0%)가 부과됩니다. 환급 대상이라도 신고하지 않으면 환급금이 나오지 않습니다. 기한후신고는 세무서가 결정·통지하기 전까지 가능하고, 기한 경과 후 1개월 이내 신고하면 무신고가산세의 50%(3개월 이내 30%, 6개월 이내 20%)가 감면됩니다(국세기본법 제48조).",
 },
 {
 question: "필요경비는 어디까지 인정되나요?",
 answer:
 "사업과 직접 관련된 지출만 인정됩니다. 예: 사무실 임대료, 통신비(업무 비율), 출장비, 업무용 도서·교육비, 사업용 자산 감가상각. 영수증·계산서를 5년간 보관해야 합니다.",
 },
 {
 question: "단순경비율과 기준경비율의 차이는?",
 answer:
 "단순경비율(소규모 사업자)은 수입의 일정 비율을 자동으로 경비로 인정. 기준경비율(일정 규모 이상)은 주요 경비만 실제 증빙 필요. 본인의 업종·규모에 따라 자동 적용되며 홈택스에서 조회 가능합니다.",
 },
 {
 question: "환급금은 언제 입금되나요?",
 answer:
 "신고 후 약 30일 내(6월 말~7월 초) 신고 시 입력한 계좌로 자동 입금됩니다. 신고가 늦거나 검증이 필요한 경우 더 늦어질 수 있습니다.",
 },
 {
 question: "N잡러는 본업 회사가 종합소득세 신고를 대신해주나요?",
 answer:
 "아니요, 본업 회사는 근로소득만 연말정산해주며 부업·프리랜서 소득(3.3% 원천징수분)은 본인이 5월에 직접 신고해야 합니다. 본업 근로소득 + 부업 사업소득을 합산해 종합소득세 신고 시 부업 원천세 일부가 환급되는 경우가 많습니다.",
 },
 {
 question: "프리랜서 종소세 신고 시 가장 흔한 실수는?",
 answer:
 "① 부업 소득 누락(블로그 광고·강의료·인세 등 미신고), ② 경비 영수증 누락(카드내역에 의존), ③ 단순경비율 자동 적용 후 추가 공제 미신청, ④ 인적공제·연금저축 같은 공제 누락. 모두 환급액을 크게 줄이는 원인이라 신고 전 홈택스 '예상세액 계산' 기능으로 검토 권장.",
 },
 {
 question: "분리과세와 종합과세 중 어느 게 유리한가요?",
 answer:
 "둘 중 고를 수 있는 것은 주택임대 총수입금액이 2,000만원 이하인 경우입니다. 다른 소득의 과세표준이 5,000만원을 넘어 세율이 24% 이상이면 보통 분리과세(14%, 지방소득세 포함 15.4%)가 유리하고, 1,400만원 이하(세율 6%)면 종합과세가 유리한 경우가 많습니다. 이자·배당은 고르는 방식이 아닙니다. 합계가 연 2,000만원 이하면 원천징수로 끝나고, 넘으면 다른 소득과 합산해 신고합니다. 홈택스 모의계산으로 비교해 보세요.",
 },
 {
 question: "사업자 등록 안 한 프리랜서도 신고 가능한가요?",
 answer:
 "네, 가능합니다. 인적용역(3.3% 원천징수) 소득은 사업자 등록 없이도 종합소득세 신고가 가능합니다. 단, 사업자 등록을 하면 부가가치세 환급·필요경비 폭넓은 인정·세금계산서 발행 등이 가능합니다. 사무실이나 직원을 두고 계속 일하거나 거래처가 세금계산서를 요구한다면 등록 대상인지 세무서에 확인하세요.",
 },
 {
 question: "기부금·연금저축 공제는 종소세에서도 적용되나요?",
 answer:
 "네. 인적공제(본인·배우자·부양가족 1인당 150만원)는 소득에서 빼는 소득공제이고, 연금저축(연 600만원 한도 13.2~16.5%, 지방소득세 포함)은 세금에서 빼는 세액공제입니다. 기부금은 사업소득만 있으면 보통 세액공제가 아니라 필요경비로 처리합니다. 의료비·신용카드 공제는 근로소득이 있어야 받을 수 있습니다. 홈택스에 채워진 내역이 맞는지 확인하고, 빠진 기부금영수증과 연금저축 납입확인서는 직접 준비하세요.",
 },
 {
 question: "5월 신고 후 잘못 신고한 게 발견되면 어떻게 하나요?",
 answer:
 "신고기한이 지난 뒤 세금을 적게 신고한 것을 알았다면 수정신고로 추가 납부하고, 많이 납부했다면 경정청구로 환급받습니다. 경정청구는 법정신고기한(5월 31일)부터 5년 이내 가능하고 가산세가 없습니다. 수정신고의 과소신고가산세는 신고기한 경과 후 1개월 이내 90%, 3개월 이내 75%, 6개월 이내 50%, 1년 이내 30%, 1년 6개월 이내 20%, 2년 이내 10% 감면됩니다(국세기본법 제48조). 빨리 정정할수록 유리합니다.",
 },
 {
 question: "홈택스 vs 손택스(모바일) — 어떤 게 더 쉽나요?",
 answer:
 "단순 신고(인적용역만 있고 경비 단순경비율 적용)는 손택스(모바일)가 5분 안에 가능합니다. 복잡한 신고(필요경비 별도 입력·사업자·임대소득 등)는 홈택스 PC가 입력 편하고 화면이 넓어 유리합니다. 신고 후 환급 계좌·납부 확인은 손택스가 빠릅니다.",
 },
];

export default function YearEndTax2026Page() {
 return (
 <main className="min-h-screen bg-canvas pb-20 pt-28">
 <JsonLd
 data={[
 breadcrumbLd([
 { name: "홈", path: "/" },
 { name: "2026 종합소득세 신고", path: "/year-end-tax-2026" },
 ]),
 faqLd(FAQ_ITEMS),
 articleLd({
 title: "2026 종합소득세 신고 가이드",
 description:
 "5월 종소세 신고 일정, 필요 서류, 환급금 계산, 절세 팁",
 slug: "year-end-tax-2026",
 url: "/year-end-tax-2026",
 publishedDate: "2026-04-15",
 modifiedDate: "2026-12-25",
 }),
 speakableLd({
 url: "/year-end-tax-2026",
 cssSelectors: [".faq-answer", ".speakable-summary"],
 }),
 ]}
 />

 <div className="page-width">
 {/* Hero */}
 <div className="relative text-center mb-12">
 <Art name="receipt" big auto tap className="ms-art-badge" />
 <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-electric-10 text-electric font-bold text-sm mb-6">
 <Calendar className="w-4 h-4" />
 5월 1일 ~ 6월 1일 신고
 </p>
 <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-navy mb-4">
 2026 종합소득세 <span className="text-electric">신고 가이드</span>
 </h1>
 <PublishedMeta publishedDate="2026-04-15" updatedDate="2026-12-25" className="mb-2" />
 <YearEndTaxCluster />
 <p className="speakable-summary text-base sm:text-lg text-muted-blue leading-relaxed max-w-2xl mx-auto">
 프리랜서·N잡러·사업소득자라면 5월 종합소득세를 꼭 신고해야 합니다.
 일정·서류·환급금·절세 전략을 한 페이지에서 확인하세요.
 </p>
 <p className="mt-6 inline-block text-xs text-canvas-700 px-4 py-2 bg-canvas-100 rounded-xl border border-canvas-200">
 📚 공식 출처:{" "}
 <a
 href="https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=2274&cntntsId=7713"
 target="_blank"
 rel="noopener noreferrer"
 className="text-electric font-bold hover:underline"
 >
 국세청 종합소득세 안내
 </a>
 </p>
 </div>

 {/* Schedule Calendar */}
 <section className="mb-12 p-6 sm:p-8 bg-white rounded-3xl border border-canvas-200">
 <h2 className="text-xl font-black text-navy mb-6 flex items-center gap-2">
 <Calendar className="w-5 h-5 text-electric" />
 2026년 5월 종합소득세 일정
 </h2>
 <div className="space-y-3">
 {SCHEDULE.map((item) => (
 <div
 key={item.date}
 className="flex items-start gap-4 p-4 bg-canvas rounded-xl"
 >
 <div className="flex-shrink-0 w-20 text-center">
 <p className="text-xs font-bold text-electric">{item.date}</p>
 </div>
 <div className="flex-1">
 <p className="font-bold text-navy text-sm">{item.event}</p>
 <p className="text-xs text-muted-blue mt-0.5">{item.note}</p>
 </div>
 </div>
 ))}
 </div>
 </section>

 <div className="mb-12">
 <CalcResultAd />
 </div>

 {/* Who needs to file */}
 <section className="mb-12">
 <h2 className="text-xl font-black text-navy mb-6 flex items-center gap-2">
 <AlertCircle className="w-5 h-5 text-electric" />
 신고 대상자
 </h2>
 <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
 {TARGETS.map((target) => (
 <div
 key={target.type}
 className="p-5 bg-white rounded-2xl border border-canvas-200"
 >
 <p className="font-bold text-navy text-sm mb-1">{target.type}</p>
 <p className="text-xs text-muted-blue leading-relaxed">{target.desc}</p>
 </div>
 ))}
 </div>
 </section>

 {/* Mid InArticleAd — 가장 viewability 높음 */}
 <div className="mb-12">
 <InArticleAd />
 </div>

 {/* Required Documents */}
 <section className="mb-12 p-6 sm:p-8 bg-white rounded-3xl border border-canvas-200">
 <h2 className="text-xl font-black text-navy mb-6 flex items-center gap-2">
 <FileText className="w-5 h-5 text-electric" />
 필요 서류 체크리스트
 </h2>
 <ul className="space-y-3">
 {REQUIRED_DOCS.map((doc) => (
 <li key={doc} className="flex items-start gap-3 text-sm text-muted-blue">
 <CheckCircle2 className="w-4 h-4 text-electric flex-shrink-0 mt-0.5" />
 <span>{doc}</span>
 </li>
 ))}
 </ul>
 </section>

 {/* CTA: Calculator */}
 <section className="mb-12">
 <Link
 href="/tools/finance/freelance-tax"
 className="block p-6 sm:p-8 bg-electric rounded-3xl text-white hover:bg-blue-600 transition-colors group"
 >
 <div className="flex items-center justify-between gap-4">
 <div>
 <p className="text-sm font-bold opacity-90 mb-2">계산기 바로가기</p>
 <h3 className="text-xl sm:text-2xl font-black mb-2">
 프리랜서 종합소득세 계산기
 </h3>
 <p className="text-sm opacity-90">
 사업소득에서 필요경비 차감 후 누진세율을 자동 적용합니다.
 </p>
 </div>
 <Calculator className="w-12 h-12 opacity-50 group-hover:opacity-80 transition-opacity flex-shrink-0" />
 </div>
 </Link>
 <p className="mt-3 text-sm text-muted-blue text-center">
 세율 구간별 산출세액이 궁금하다면{" "}
 <Link href="/income-tax-2026" className="text-electric font-bold hover:underline">
 2026 종합소득세 계산기
 </Link>
 에서 누진세율·지방소득세까지 즉시 확인하세요.
 </p>
 </section>

 <div className="mb-12">
 <GuideMidAd />
 </div>

 {/* FAQ */}
 <section className="mb-12">
 <h2 className="text-xl font-black text-navy mb-6">
 자주 묻는 질문
 </h2>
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

 {/* 쿠팡 파트너스 배너 */}
 <CoupangBanner
 responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }}
 />

 <RelatedCalculators currentPath="/year-end-tax-2026" />

 <div className="mt-8">
 <HomeTopAd />
 </div>

 <ShareSection heading="도움이 됐다면 공유해 주세요" contentType="page" className="mt-10" />
 {/* 본문 끝 멀티플렉스(관련 콘텐츠형) — 전면 최적화 (운영자 지시 2026-09-02) */}
 <div className="mt-10">
 <MultiplexAd />
 </div>
 </div>
 </main>
 );
}
