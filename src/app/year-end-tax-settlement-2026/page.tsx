// src/app/year-end-tax-settlement-2026/page.tsx
// 근로자 연말정산 + 성과급 시즌 페이지
// 2026-12-25: 공포된 세법(2026-12-22)·간소화 1월 15일(국세청 2026-12-16)으로 문구 교체 — 광고 위 문장은 모두 종전보다 좁거나 같다.

import TopicNextSteps from '@/components/TopicNextSteps';
import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { Calendar, Gift, ArrowRight, Calculator } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import { YEAR_END_ATTRIBUTION_LABEL, yearEndLeadTitle } from "@/lib/yearEndSeason";
import JsonLd from "@/components/JsonLd";
import ShareSection from "@/components/ShareSection";
import PublishedMeta from "@/components/PublishedMeta";
import YearEndTaxCluster from "@/components/YearEndTaxCluster";
import { breadcrumbLd, faqLd, articleLd, speakableLd } from "@/lib/structuredData";
import RelatedCalculators from "@/components/RelatedCalculators";
import { InArticleAd, HomeTopAd, CalcResultAd, GuideMidAd, MultiplexAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";

/** "2027 연말정산 성과급 절세 가이드(2026년 귀속) — 12월 전략" (SEASON-06) — <title>·Article headline 공용 */
const SETTLEMENT_TITLE = yearEndLeadTitle("성과급 절세 가이드", "12월 전략");

export const metadata: Metadata = buildPageMetadata({
 // 의도: 근로자 12월 시즌 가이드 (전략·읽는 콘텐츠). 체크리스트는 별도 페이지(/year-end-tax-checklist), 계산기는 /year-end-tax.
 // SEASON-06 (2026-09-26): 종전 '2026 근로자 연말정산 + 성과급 절세 가이드 — 12월 IRP 만기 납입까지'
 title: SETTLEMENT_TITLE,
 description:
 `성과급 1천만원 받으면 한계세율 35%→38%로 점프할 수 있음. 12월까지 IRP·연금저축 합산 900만원 세액공제 대상 한도와 공제율 확인. ${YEAR_END_ATTRIBUTION_LABEL} 근로자 연말정산 + 성과급 절세 6가지 핵심 전략.`,
 path: "/year-end-tax-settlement-2026",
 ogType: "article",
 publishedTime: "2026-01-15",
 modifiedTime: "2026-11-15T00:00:00+09:00",
 keywords: [
 "근로자 연말정산 2026",
 "2026 연말정산",
 "2026 연말정산 달라지는 점",
 "연말정산 미리보기",
 "연말정산 절세",
 "성과급 세금 절세",
 "성과급 IRP 절세",
 "12월 연말정산 가이드",
 "성과급 한계세율",
 "연봉인상 후 절세",
 "연금저축 환급",
 ],
});

const TIPS = [
 { icon: "💳", title: "신용카드 사용액 점검", body: "총급여의 25% 초과분부터 공제. 신용카드 15%, 체크카드 30%." },
 { icon: "💰", title: "연금저축 추가 납입", body: "12/31까지 입금하면 그해 공제 가능. 최대 600만원." },
 { icon: "🏥", title: "의료비 영수증 정리", body: "총급여 3% 초과분만. 안경·렌즈·치료용 한약 포함." },
 { icon: "🎁", title: "기부금 영수증 확보", body: "일반기부금 15% 세액공제. 종교단체도 가능." },
 { icon: "🏠", title: "월세 공제 신청", body: "총급여 8천만 이하 무주택자, 한도 1,000만원의 15~17%." },
 { icon: "📚", title: "교육비 점검", body: "유아·초1~2 예체능, 교복비도 공제 가능." },
];

/**
 * 할 일 날짜표 (2026-11-15 SEASONB, app-pages ideas[4]) — 마지막 광고(MultiplexAd) 아래, TopicNextSteps 앞에만 렌더.
 * 2026-12-25: 끝난 미리보기 줄을 빼고 2027년 1~4월 일정을 넣었다. 날짜는 국세청 보도자료 2026-12-16(nttSn=1356780)
 * '연말정산 주요 일정'(명단 1.14·개통 1.15·의료비 신고센터 1.15~17·동의 1.19·회사 제공 1.20·지급명세서 3.10·환급금 지급 법정 기한 4.9)과
 * 소득세법 제59조의3(연금계좌 600·900만원)·제140조 제1항(2월분 급여 받기 전 제출)·제137조 제1항(2월분 지급 때 정산).
 * 2026-12-31 목요일, 2027-01-15 금요일, 2027-01-19 화요일, 2027-04-09 금요일.
 */
const SEASON_TODO: { when: string; what: string; href?: string; link?: string }[] = [
 {
 when: "2026년 12월 31일(목)까지",
 what: "연금저축·IRP 납입분까지 2026년 귀속 세액공제 대상 — 연금저축 600만원, IRP 합산 900만원 한도(소득세법 제59조의3). 금융회사마다 연말 입금 마감 시각이 다르니 미리 확인",
 href: "/tools/finance/irp",
 link: "IRP·연금저축 세액공제 계산",
 },
 {
 when: "2026년 12월 31일(목)까지",
 what: "신용카드 사용액·의료비·기부금도 이날까지 쓰고 낸 금액이 2026년 귀속분",
 },
 {
 when: "2027년 1월 15일(금)",
 what: "연말정산 간소화 서비스 개통. 조회되지 않는 의료비는 1월 15~17일 신고센터에 신고",
 href: "/year-end-tax-checklist",
 link: "제출 서류 체크리스트",
 },
 {
 when: "2027년 1월 19일(화)까지",
 what: "회사가 일괄제공 서비스를 쓰면 홈택스에서 자료 제공에 동의 — 동의한 자료는 1월 20일에 회사로 제공",
 href: "/year-end-tax-2027",
 link: "연말정산 전체 일정",
 },
 {
 when: "2027년 2월분 급여 전",
 what: "회사에 공제신고서와 증빙 제출, 환급·추가 납부는 2월분 급여에서 정산(소득세법 제137조·제140조) — 회사 마감일은 회사 공지",
 href: "/year-end-tax",
 link: "환급액 계산기",
 },
 {
 when: "2027년 4월 9일(금)",
 what: "회사가 연말정산 환급금을 지급해야 하는 법정 기한. 이날까지 못 받았다면 회사 급여 담당자에게 먼저 확인",
 },
];

const FAQ_ITEMS = [
 {
 question: "성과급 받으면 세금 폭탄이라는데 사실인가요?",
 answer:
 "성과급은 연봉합산 방식이라 누진세율 구간이 올라갈 수 있어 한 달 부담이 커 보입니다. 하지만 연말정산에서 일부 환급되므로 실효세율은 비슷합니다. 미리 IRP·연금저축으로 절세 가능.",
 },
 {
 question: "연말정산에서 가장 많이 놓치는 공제는?",
 answer:
 "월세 공제(무주택자), 안경·렌즈비(의료비), 교복비(교육비), 산후조리원비, 본인/배우자 노부모 부양 공제 등이 자주 누락됩니다. 홈택스 '예상세액 계산하기'로 사전 점검 권장.",
 },
 {
 question: "IRP 만원이라도 가입하면 절세 효과가 있나요?",
 answer:
 "IRP는 연금저축과 합산해 연 900만원까지 세액공제 대상입니다. 연금저축에 600만원을 납입했다면 추가 대상 한도는 300만원입니다. 실제 세액공제는 공제율과 산출세액에 따라 달라집니다.",
 },
 {
 question: "2026년 귀속 연말정산에서 달라지는 점은 무엇인가요?",
 answer:
 "2026년 소득분에는 신용카드 소득공제 자녀 추가 한도(1명 +50만원, 2명 이상 +100만원), 보육수당 비과세 자녀 1인당 월 20만원, 교육비 세액공제 확대(자녀 소득요건 폐지, 9세 미만 또는 초등 2학년 이하 예체능 학원비 포함), 월세 세액공제 주말부부 각자 신청 등이 적용됩니다. 인적공제 소득요건 300만원, 월세 한도 1,400만원 등은 2026년 12월 22일 공포된 개정법에 따라 2027년 귀속분부터 적용되고, 2026년 귀속 연말정산(2027년 1~2월)은 종전 기준입니다. 자녀세액공제는 2026년 4월 법 개정(법률 제21548호)으로 2026년 귀속 9세 이상(2017년생 제외), 즉 2016년 이전 출생 자녀만 대상이고, 혼인세액공제(1명 50만원)는 2026년 12월 31일 혼인신고분까지 적용됩니다. 고향사랑기부금 10만원 초과 20만원 이하 구간 공제율은 2026년부터 40%입니다.",
 },
];

export default function YearEndTaxSettlement2026Page() {
 return (
 <main className="min-h-screen bg-canvas pb-20 pt-28">
 <JsonLd
 data={[
 breadcrumbLd([
 { name: "홈", path: "/" },
 { name: "2026 연말정산 + 성과급 가이드", path: "/year-end-tax-settlement-2026" },
 ]),
 faqLd(FAQ_ITEMS),
 articleLd({
 title: SETTLEMENT_TITLE,
 description: "12월 연말정산 공제 항목 + 성과급 세금 전략",
 slug: "year-end-tax-settlement-2026",
 url: "/year-end-tax-settlement-2026",
 publishedDate: "2026-01-15",
 modifiedDate: "2026-11-15T00:00:00+09:00",
 }),
 speakableLd({
 url: "/year-end-tax-settlement-2026",
 cssSelectors: [".faq-answer"],
 }),
 ]}
 />

 <div className="page-width">
 <div className="text-center mb-12">
 <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-electric-10 text-electric font-bold text-sm mb-6">
 <Gift className="w-4 h-4" />
 2026년 귀속
 </p>
 <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-navy mb-4">
 13월의 월급, <span className="text-electric">제대로 받기</span>
 </h1>
 <PublishedMeta publishedDate="2026-01-15" updatedDate="2026-11-15" className="mb-2" />
 <YearEndTaxCluster />
 <p className="text-base sm:text-lg text-muted-blue leading-relaxed max-w-2xl mx-auto">
 성과급 세금과 6대 공제를 점검하고, 1월 15일(금) 열리는
 간소화 자료로 환급금을 확인하세요.
 </p>
 </div>

 {/* 6 Tips Grid */}
 <section className="mb-12">
 <h2 className="text-xl font-black text-navy mb-6 flex items-center gap-2">
 <Calendar className="w-5 h-5 text-electric" />
 연말정산 6대 점검
 </h2>
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
 {TIPS.map((tip) => (
 <div
 key={tip.title}
 className="p-5 bg-white rounded-2xl border border-canvas-200"
 >
 <div className="text-2xl mb-2">{tip.icon}</div>
 <p className="font-bold text-navy text-sm mb-1">{tip.title}</p>
 <p className="text-xs text-muted-blue leading-relaxed">{tip.body}</p>
 </div>
 ))}
 </div>
 </section>

 <InArticleAd />

 {/* 2026년 귀속 확정 변경사항 — 시즌 검색 의도("2026 연말정산 달라지는 점") 대응 */}
 <section className="mb-12">
 <h2 className="text-xl font-black text-navy mb-2">
 2026 연말정산 달라지는 점 — 확정 적용 항목
 </h2>
 <p className="text-sm text-muted-blue leading-relaxed mb-4">
 2026년 소득분 연말정산에는 2025년 개정으로 확정된 아래 항목이
 적용됩니다. 빠뜨리기 쉬운 신설·확대 공제부터 챙기세요.
 </p>
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
 {[
 {
 title: "신용카드 공제 자녀 추가 한도",
 body: "자녀 1명 +50만원, 2명 이상 +100만원 한도 추가 (총급여 7천만원 초과자는 절반).",
 },
 {
 title: "보육수당 비과세 월 20만원",
 body: "자녀 1인당 월 20만원까지 비과세. 급여명세서에서 적용 여부 확인.",
 },
 {
 title: "교육비 세액공제 확대",
 body: "자녀 소득요건 폐지, 9세 미만 자녀의 예체능 학원비도 공제 대상 포함.",
 },
 {
 title: "월세 세액공제 — 주말부부 각자 신청",
 body: "주말부부는 각자 신청 가능 (부부합산 한도 연 1,000만원).",
 },
 ].map((item) => (
 <div
 key={item.title}
 className="p-5 bg-white rounded-2xl border border-canvas-200"
 >
 <p className="font-bold text-navy text-sm mb-1">{item.title}</p>
 <p className="text-xs text-muted-blue leading-relaxed">{item.body}</p>
 </div>
 ))}
 </div>
 <div className="mt-4 p-5 bg-canvas-100 rounded-2xl border border-canvas-200">
 <p className="text-sm text-muted-blue leading-relaxed">
 ⚠️ 2026년 12월 22일 공포된 개정 세법(부양가족 소득요건 300만원,
 월세 세액공제 한도 1,400만원 등)은 <strong>2027년 귀속분부터</strong>{" "}
 적용됩니다. 2026년 귀속 연말정산은 종전 기준입니다. 개정 내용은{" "}
 <Link
 href="/tax-reform-2026"
 className="text-electric font-bold hover:underline"
 >
 2026 세법개정 총정리
 </Link>
 에서, 2026년 시행분 전체 목록은{" "}
 <Link
 href="/tax-changes-2026"
 className="text-electric font-bold hover:underline"
 >
 2026 세법 변경사항
 </Link>
 에서 확인하세요.
 </p>
 <p className="text-xs text-faint-blue leading-relaxed mt-3">
 💡 홈택스 &lsquo;연말정산 미리보기&rsquo;는 12월 18일에 끝났습니다.
 아래 계산기로 예상 환급금을 확인해 보세요.
 </p>
 </div>
 </section>

 <CalcResultAd />

 {/* CTAs — mt-8: 위 광고 바깥 여백(24px)과 병합돼 광고 아래 32px(2026-10-05 운영자 승인 #5, 광고 아래만) */}
 <section className="mt-8 mb-12 grid grid-cols-1 md:grid-cols-2 gap-4">
 <Link
 href="/year-end-tax"
 className="block p-6 bg-electric rounded-3xl text-white hover:bg-blue-600 transition-colors group"
 >
 <Calculator className="w-8 h-8 opacity-70 mb-3" />
 <h3 className="text-lg font-black mb-2">연말정산 계산기</h3>
 <p className="text-sm opacity-90">
 항목별 입력하면 환급금/추가 납부 즉시 계산
 </p>
 </Link>
 <Link
 href="/tools/finance/bonus"
 className="block p-6 bg-white border border-canvas-200 rounded-3xl text-navy hover:border-electric transition-colors group"
 >
 <Gift className="w-8 h-8 text-electric mb-3" />
 <h3 className="text-lg font-black mb-2">성과급 세금 계산기</h3>
 <p className="text-sm text-muted-blue">
 연봉합산 방식 2026 세율 자동 적용
 </p>
 </Link>
 </section>

 {/* 공제 항목별 정밀 계산기 — 연말정산 클러스터 내부링크 */}
 <section className="mb-12">
 <h2 className="text-xl font-black text-navy mb-2">공제 항목별 정밀 계산기</h2>
 <p className="text-sm text-muted-blue leading-relaxed mb-4">
 6대 점검 중 신용카드·의료비·월세는 전용 계산기로 예상 공제액을 미리
 계산할 수 있습니다.
 </p>
 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
 <Link
 href="/credit-card-deduction-2026"
 className="block p-6 bg-white border border-canvas-200 rounded-3xl text-navy hover:border-electric transition-colors"
 >
 <div className="text-2xl mb-3">💳</div>
 <h3 className="text-base font-black mb-2">신용카드 소득공제 계산기</h3>
 <p className="text-sm text-muted-blue">
 25% 문턱·자녀 수별 한도 반영 공제액 계산
 </p>
 </Link>
 <Link
 href="/medical-tax-credit-2026"
 className="block p-6 bg-white border border-canvas-200 rounded-3xl text-navy hover:border-electric transition-colors"
 >
 <div className="text-2xl mb-3">🏥</div>
 <h3 className="text-base font-black mb-2">의료비 세액공제 계산기</h3>
 <p className="text-sm text-muted-blue">
 실손 차감·총급여 3% 문턱·난임 30%까지 반영 계산
 </p>
 </Link>
 <Link
 href="/rent-tax-credit-2026"
 className="block p-6 bg-white border border-canvas-200 rounded-3xl text-navy hover:border-electric transition-colors"
 >
 <div className="text-2xl mb-3">🏠</div>
 <h3 className="text-base font-black mb-2">월세 세액공제 계산기</h3>
 <p className="text-sm text-muted-blue">
 15%·17% 자동 판정, 연 1,000만원 한도 최대 170만원
 </p>
 </Link>
 </div>
 </section>

 <GuideMidAd />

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

 <RelatedCalculators currentPath="/year-end-tax-settlement-2026" />

 <div className="mt-8">
 <HomeTopAd />
 </div>

 <ShareSection heading="도움이 됐다면 공유해 주세요" contentType="page" className="mt-10" />
 {/* 본문 끝 멀티플렉스(관련 콘텐츠형) — 전면 최적화 (운영자 지시 2026-09-02) */}
 <div className="mt-10">
 <MultiplexAd />
 </div>

 {/* 날짜순 할 일 표 — 마지막 광고(MultiplexAd) 아래(운영자 결정 2번, 2026-11-15 SEASONB ideas[4]) */}
 <section className="mt-10" aria-labelledby="season-todo">
 <h2 id="season-todo" className="text-xl font-black text-navy mb-2">
 연말정산 할 일 — 날짜순
 </h2>
 <p className="text-xs text-faint-blue leading-relaxed mb-4">
 <time dateTime="2026-12-25">2026년 12월 25일</time> 기준. 날짜는{" "}
 <a
 href="https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1356780"
 target="_blank"
 rel="noopener noreferrer"
 className="text-electric hover:underline"
 >
 국세청 2026년 12월 16일 안내
 </a>
 와 소득세법 조문으로 확인했습니다.
 </p>
 <ol className="space-y-3">
 {SEASON_TODO.map((item) => (
 <li
 key={item.what}
 className="p-4 bg-white rounded-2xl border border-canvas-200"
 >
 <p className="text-xs font-bold text-electric mb-1">{item.when}</p>
 <p className="text-sm text-muted-blue leading-relaxed">{item.what}</p>
 {item.href ? (
 <Link
 href={item.href}
 className="inline-block mt-2 text-xs font-bold text-electric hover:underline"
 >
 {item.link} →
 </Link>
 ) : null}
 </li>
 ))}
 </ol>
 </section>
 </div>
   <TopicNextSteps path="/year-end-tax-settlement-2026" />
 </main>
 );
}
