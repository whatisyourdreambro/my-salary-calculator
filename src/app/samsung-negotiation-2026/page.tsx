// src/app/samsung-negotiation-2026/page.tsx
// 삼성전자 2026 임금협상(2025-12-11 상견례·12-16 1차 본교섭 → 5월 20일 잠정합의 → 5월 27일 가결·조인식) 시즌 랜딩.
// 반도체 가이드 7개로 깊은 회유, 회사 페이지 2개로 추가 트래픽 분산.
//
// 2026-09-27 타결 결과 반영 (협상 전 시점 문구 정정):
//  - 투표·조인식: 삼성전자 뉴스룸 2026-05-27 '삼성전자 노사, 2026년 임금협약 체결' — 5월 20일 밤 잠정합의,
//    5월 22일 14시~27일 10시 조합원 찬반투표 투표 95.5%·찬성 73.7% 가결, 5월 27일 조인식.
//  - 인상률 6.2%(기본 4.1% + 성과 평균 2.1%)·3월 급여부터 소급·셀러리캡·DS부문 특별경영성과급·DX 자사주는
//    회사·노조 발표를 인용한 보도 기준(주간경향 2026-05-21, 오피니언뉴스 2026-05-20, MTN 2026-05-20) —
//    src/data/seedCompanies.ts 삼성전자 설명과 같은 값.
//  - 광고 위 문구(히어로 날짜 배지·쟁점 1 카드 끝 문장)는 줄 수 불변 폭 맞춤. 쟁점 카드 끝 구절은 문단 끝이라
//    끝 구절 전체 폭만 맞추면 된다(-0.30px, 320~1440px 1px 간격 + 1536·1920 전 폭 높이 불변 확인).
//    결과 요약은 마지막 광고(HomeTopAd) 아래에만 둔다.
//  - 메타 제목·설명 교체는 R6-06 규칙의 이 URL 35일 1회 교정으로 기록한다(T0 = 배포일, 다음 메타 변경은
//    T0+35 판독 뒤). og:title 은 buildPageMetadata 가 title 에서 만든다(따로 두지 않음).
//
// 2026-09-30 후속 정정 (R8-B 후속, dedupe 12 — 접힌 FAQ 와 마지막 광고 아래 요약만, 광고 위 무접촉):
//  - 협상 시작: 5월 12일은 본교섭 시작이 아니다 — 2025-12-11 상견례, 12-16 1차 본교섭, 2-19 결렬, 3-3 중노위 조정 중지,
//    5/11~12 1차 사후조정(13일 새벽 결렬), 5/18~20 2차 사후조정 결렬, 5/20 고용노동부 장관 중재 잠정합의
//    (파이낸셜뉴스 2026-05-27 일지 보도 https://www.fnnews.com/news/202605271052313943, 투표 결과 https://www.fnnews.com/news/202605271038399688,
//    투표·조인식은 삼성전자 뉴스룸).
//  - 특별경영성과급: 재원은 DS부문 영업이익의 10.5%(상한 없음 — 2026-10-23 표현 통일, 한국경제 2026-10-07
//    https://www.hankyung.com/article/2026100792131 '올해 DS부문 영업이익의 10.5%'), 지급 조건 DS부문 연간 영업이익
//    2026~2028년 200조원·2029~2035년 100조원(파이낸셜뉴스 2026-09-27 보도) — 정본 FIXED_RERATE·getThreshold 와 테스트로 대조.
//  - SK하이닉스 PS: 2024년 실적분 1,500%(= PS 1,000% + 특별성과급 500%, 뉴스핌 2025-02-07
//    https://www.newspim.com/news/view/20250207000985 — 2026-10-23 FAQ 를 구성 그대로 정정), 2025년 실적분 2,964%(2026-02-05 지급,
//    뉴시스 https://www.newsis.com/view/NISX20260204_0003502924) — 정본 psData PS_HISTORY 와 테스트로 대조.
//  - 인상폭 표 아래 주석(광고 위)의 1월 1일자 소급은 2026-12-25 에 더 짧은 문장(실제 6.2%·3월 급여부터 소급)으로 고쳤다.
//    같은 날 히어로 첫 줄의 협상 전 추정(매출 300조·영업이익 50조원대)을 타결 인상률로, 회사 카드 평균 연봉을 2025년 사업보고서 값
//    (삼성전자 1억 5,800만원·SK하이닉스 1억 8,500만원, seedCompanies disclosed — 뉴시스 2026-03-18)으로 바꿨다. 모두 옛 줄보다 좁다.
//
// 2026-12-25 (2) 쟁점 카드 5개를 협상 전 전망에서 타결 결과로, 인상 가정표(5·6·7%)를 타결 인상률(기본 4.1%·평균 6.2%) 표로 바꾸고,
//    마지막 광고 아래에 2027년 임금교섭 진행 상황을 새로 넣었다(지디넷코리아 2026-12-01, 한국경제 2026-12-15). 광고 위는 모든 측정
//    폭에서 내려가지 않는 문장만 골랐다(tools/try-text.mjs).
//
// 2026-12-25 (3) 검토에서 고친 것 — 근거 보도를 직접 읽고 대조:
//  - 쟁점 3 'TAI 통합 논의': 노조가 TAI 와 OPI 를 합치자고 했다는 보도가 없다. 노조는 TAI 상한을 100%에서 150%로 올리자고 했고(지디넷코리아
//    2025-09-02 https://zdnet.co.kr/view/?no=20250902180747), 2026년 요구는 OPI 투명화·상한 폐지·7% 인상이었다(전자신문 2026-03-04
//    https://www.etnews.com/20260304000389). 끝까지 다툰 배분 문제로 바꿨다(부문 40%·사업부 60%, 적자 사업부 차등은 2027년분부터 — 지디넷코리아
//    2026-05-21 https://zdnet.co.kr/view/?no=20260521004535, 전자신문 https://www.etnews.com/20260521000001). 접힌 FAQ 의 같은 말도 고쳤다.
//  - 쟁점 4: 자녀 학자금·사내 병원을 요구했다는 보도가 없다. 합의된 복지는 무주택 조합원 주택대부와 출산경조금(첫째 100만·둘째 200만·셋째 이상
//    500만원)이다(아주경제 2026-05-21 https://www.ajunews.com/view/20260521081655279).
//  - 직급별 표의 수석 예시 1.4억원은 CL4 연봉 상한 1억 3,000만원(같은 아주경제 보도, 아래 요약의 셀러리캡)을 넘어 인상률을 그대로 곱할 수
//    없다(상한에 닿으면 인상분은 일시금 — 전자신문 2022-05-10 https://www.etnews.com/20220510000272). 1.2억원으로 바꿨다.
//  - 2027년 교섭: 전삼노의 가처분 방침과 본교섭 시기는 경향신문 2026-12-06 https://www.khan.co.kr/article/202612061404001 ·
//    이투데이 https://www.etoday.co.kr/news/view/2657295 . 특별경영성과급은 3월 주총 승인이 전제(한국경제 2026-10-07).

import type { Metadata } from "next";
import ShareSection from "@/components/ShareSection";
import Link from "@/components/AppLink";
import {
 TrendingUp,
 ArrowRight,
 Calculator,
 Building2,
 BookOpen,
 BarChart3,
} from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import PublishedMeta from "@/components/PublishedMeta";
import { breadcrumbLd, faqLd, articleLd, speakableLd } from "@/lib/structuredData";
import RelatedCalculators from "@/components/RelatedCalculators";
import { InArticleAd, HomeTopAd, GuideMidAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import { formatManwonKorean } from "@/lib/manwonFormat";

export const metadata: Metadata = buildPageMetadata({
 title: "삼성전자 2026 임금협상 타결 - 평균 6.2% 인상, 2027년 교섭 상황",
 description:
 "삼성전자 2026년 임금협약: 5월 20일 잠정합의, 5월 27일 조합원 투표 찬성 73.7%로 가결. 평균 6.2%(기본 4.1%+성과 2.1%) 인상·3월 급여부터 소급, DS부문 특별경영성과급 신설. 직급별 인상액과 2027년 임금교섭·특별성과급 소송 진행 상황까지.",
 path: "/samsung-negotiation-2026",
 keywords: [
 "삼성전자 임금협상 2026",
 "삼성전자 임단협",
 "삼성전자 노사협상",
 "OPI 성과급",
 "TAI 성과급",
 "삼성전자 인상률",
 "SK하이닉스 PS 비교",
 ],
 ogType: "article",
 publishedTime: "2026-05-12",
 modifiedTime: "2026-12-25",
});

const KEY_ISSUES = [
 {
 title: "쟁점 1. 기본급 인상률",
 body:
 "노조는 7%, 회사는 6.2%를 냈고 평균 6.2%로 타결됐습니다. 기본 4.1%, 평가분 평균 2.1%입니다.",
 },
 {
 title: "쟁점 2. OPI 산정 기준",
 body:
 "노조는 연봉 50% 상한을 없애자고 했지만 상한은 남았습니다. 대신 DS부문에 상한 없는 특별성과급이 생겼습니다.",
 },
 {
 title: "쟁점 3. 사업부별 배분",
 body:
 "특별성과급은 부문 40%, 사업부 60%로 나눕니다. 적자 사업부 감액은 2027년분부터입니다.",
 },
 {
 title: "쟁점 4. 주택대출·출산지원",
 body:
 "무주택자 주택대출이 생기고, 출산 지원금이 100만~500만원으로 올랐습니다.",
 },
 {
 title: "쟁점 5. 단협 적용 범위",
 body:
 "같은 일을 하는 직원의 반수 이상이 협약을 적용받으면 비조합원에게도 적용됩니다.",
 },
];

/** 타결 인상률 — 기본 4.1%, 평균 6.2%(성과 인상 평균 2.1% 포함). 예시 연봉(만원)에 곱해 표를 만든다 */
const BASE_RAISE = 41; // 천분율 — 곱셈이 정확히 떨어지게(7,500만원 × 1.041 = 7,808만원)
const AVERAGE_RAISE = 62;
const SALARY_INCREASE_TABLE = [
 { rank: "사원 (5,500만원)", salary: 5_500 },
 { rank: "대리 (7,500만원)", salary: 7_500 },
 { rank: "책임 (1억원)", salary: 10_000 },
 { rank: "수석 (1.2억원)", salary: 12_000 }, // CL4 연봉 상한 1억 3,000만원 아래의 예시
].map(({ rank, salary }) => ({
 rank,
 base: formatManwonKorean(Math.round((salary * (1000 + BASE_RAISE)) / 1000)),
 average: formatManwonKorean(Math.round((salary * (1000 + AVERAGE_RAISE)) / 1000)),
 monthly: `${Math.round((salary * AVERAGE_RAISE) / 12_000)}만원`,
}));

const RELATED_GUIDES = [
 {
 slug: "samsung-wage-negotiation-2026",
 title: "삼성전자 2026 임금협상 심층 분석",
 description: "핵심 결과, 연봉별 인상폭, 소급분 준비.",
 emoji: "📊",
 },
 {
 slug: "sk-hynix-wage-2026",
 title: "SK하이닉스 2026 PS·임금 분석",
 description: "임단협 결과와 받고 나면 할 3가지.",
 emoji: "💰",
 },
 {
 slug: "samsung-hynix-2026-deepdive",
 title: "삼성 vs SK하이닉스 종합 보상 비교",
 description: "호황기·다운사이클까지 양대 반도체 보상 구조 종합.",
 emoji: "⚖️",
 },
 {
 slug: "semiconductor-performance-bonus-tax",
 title: "반도체 성과급 세금 완벽 가이드",
 description: "OPI·PS·PI 누진세율과 IRP·ISA 4가지 절세 전략.",
 emoji: "🧾",
 },
 {
 slug: "hbm-supercycle-worker-2026",
 title: "HBM 슈퍼사이클과 직장인 성과급",
<<<<<<< HEAD
 description: "HBM 일정과 5년 동안의 실제 성과급 기록.",
=======
 description: "호황·둔화·적자였던 해의 성과급과 준비법.",
>>>>>>> claude/y27-l1
 emoji: "🚀",
 },
 {
 slug: "semiconductor-entry-salary-2026",
 title: "반도체 신입 학사 초봉",
 description: "두 회사 초봉 보도값과 성과급 차이.",
 emoji: "🎓",
 },
 {
 slug: "chip-rsu-stock-tax-2026",
 title: "우리사주·RSU·자사주 절세 통합 가이드",
 description: "매수·매도 시점별 세금과 4가지 절세 원칙.",
 emoji: "💼",
 },
];

const FAQ_ITEMS = [
 {
 question: "삼성전자 2026 임금협상은 언제 시작했나요?",
 answer:
 "2026년 임금교섭은 2025년 12월 11일 상견례와 12월 16일 1차 본교섭으로 시작됐습니다. 2026년 2월 19일 교섭 결렬, 3월 3일 중앙노동위원회 조정 중지 뒤 5월 11~12일 1차 사후조정(13일 새벽 결렬)과 5월 18~20일 2차 사후조정이 결렬됐고, 5월 20일 고용노동부 장관 중재 교섭에서 잠정합의안이 나왔습니다. 5월 22일부터 27일까지 진행된 조합원 찬반투표에서 투표율 95.5%, 찬성 73.7%로 가결돼 5월 27일 임금협약 조인식을 마쳤습니다(삼성전자 뉴스룸 2026년 5월 27일, 일정은 파이낸셜뉴스 2026-05-27 일지 보도 기준).",
 },
 {
 question: "2026년 인상률은 얼마로 정해졌나요?",
 answer:
 "5월 27일 가결된 2026년 임금협약의 평균 인상률은 6.2%(기본인상률 4.1% + 성과인상률 평균 2.1%)입니다(보도 기준). 개인별 인상률은 성과인상률이 평가에 따라 달라 사람마다 다릅니다.",
 },
 {
 question: "OPI와 TAI는 무엇이 다른가요?",
 answer:
 "OPI는 연 1회, 연봉 대비 %(상한 50%)로 지급되고, TAI는 월 기본급 대비 %로 반기마다 지급됩니다. 2026년 협상에서 노조가 요구한 것은 OPI 상한 폐지와 산정 기준 공개였고, 타결 뒤에도 두 제도는 그대로 따로 지급됩니다(보도 기준).",
 },
 {
 question: "소급분은 언제, 얼마나 들어오나요?",
 answer:
 "2026년 임금 인상과 셀러리캡 상향은 2026년 3월 급여부터 소급 적용됩니다(보도 기준). 3월부터 협약 반영 전까지의 인상 차액이 한꺼번에 정산되는 구조이며, 실제 지급일과 금액은 회사 공지와 급여명세서로 확인하세요. 대략적인 크기는 '월 기본급 × 인상률 × 소급 개월 수'로 가늠할 수 있습니다.",
 },
 {
 question: "SK하이닉스 PS와 비교하면 어떤가요?",
 answer:
 "SK하이닉스 PS는 영업이익 기반으로 연 1회 지급되며 2024년 실적분은 PS 1,000%와 특별성과급 500%(합계 기본급의 1,500%), 2025년 실적분은 PS 2,964%(2026년 2월 5일 지급)였습니다(보도 기준). 삼성전자 OPI는 2025년 실적분 기준 연봉의 47%(DS), 50%(MX), 12%(VD·생활가전)였습니다(보도 기준). SK하이닉스는 기본급, 삼성전자는 연봉이 기준이라 단순 비교는 어렵습니다. 자세한 비교는 '삼성 vs SK하이닉스 종합 보상 비교' 가이드를 참고하세요.",
 },
];

export default function SamsungNegotiation2026Page() {
 return (
 <main className="min-h-screen bg-canvas pb-20 pt-28">
 <JsonLd
 data={[
 breadcrumbLd([
 { name: "홈", path: "/" },
 { name: "삼성전자 2026 임금협상", path: "/samsung-negotiation-2026" },
 ]),
 faqLd(FAQ_ITEMS),
 articleLd({
 title: "삼성전자 2026 임금협상 타결 - 평균 6.2% 인상, 5월 27일 가결",
 description: "5월 20일 잠정합의·5월 27일 가결 결과, 쟁점별 결과, 직급별 인상액, 2027년 임금교섭 진행 상황까지",
 slug: "samsung-negotiation-2026",
 url: "/samsung-negotiation-2026",
 publishedDate: "2026-05-12",
 modifiedDate: "2026-12-25",
 }),
 speakableLd({
 url: "/samsung-negotiation-2026",
 cssSelectors: [".faq-answer", ".guide-tldr"],
 }),
 ]}
 />

 <div className="page-width">
 {/* Hero */}
 <div className="text-center mb-12">
 <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-electric-10 text-electric font-bold text-sm mb-6">
 <TrendingUp className="w-4 h-4" />
 <time dateTime="2026-05-27">2026년 5월 27일 임금협약 가결</time>
 </p>
 <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-navy mb-4">
 삼성전자 2026 <span className="text-electric">임금협상</span> 가이드
 </h1>
 <PublishedMeta publishedDate="2026-05-12" updatedDate="2026-12-25" className="mb-2" />
 <p className="guide-tldr text-base sm:text-lg text-muted-blue leading-relaxed max-w-2xl mx-auto">
 평균 6.2% 인상(기본 4.1%+성과 2.1%)으로 타결. <br />
 쟁점별 결과, 직급별 인상액, 2027년 교섭 소식까지 한눈에.
 </p>
 </div>

 {/* Key Issues */}
 <section className="mb-12">
 <h2 className="text-xl font-black text-navy mb-6 flex items-center gap-2">
 <BarChart3 className="w-5 h-5 text-electric" />
 노사 핵심 쟁점 5가지
 </h2>
 <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
 {KEY_ISSUES.map((issue, idx) => (
 <div
 key={issue.title}
 className="p-5 bg-white rounded-2xl border border-canvas-200"
 >
 <div className="flex items-start gap-3">
 <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-electric-10 flex items-center justify-center font-black text-electric text-sm">
 {idx + 1}
 </div>
 <div>
 <p className="font-bold text-navy text-sm mb-2">{issue.title}</p>
 <p className="text-xs text-muted-blue leading-relaxed">{issue.body}</p>
 </div>
 </div>
 </div>
 ))}
 </div>
 </section>

 {/* 쟁점·인상표 섹션 경계 광고 — 전면 최적화 (운영자 지시 2026-09-02) */}
 <GuideMidAd />

 {/* Salary Increase Table */}
 <section className="mb-12">
 <h2 className="text-xl font-black text-navy mb-6">직급별 인상액 예시</h2>
 <div className="overflow-x-auto rounded-2xl border border-canvas-200">
 <table className="ms-tight-table w-full text-sm bg-white">
 <thead className="bg-canvas">
 <tr>
 <th className="p-4 text-left font-bold text-navy">직급(예시 연봉)</th>
 <th className="p-4 text-left font-bold text-navy">기본 4.1%</th>
 <th className="p-4 text-left font-bold text-navy">평균 6.2%</th>
 <th className="p-4 text-left font-bold text-electric">월 증가</th>
 </tr>
 </thead>
 <tbody>
 {SALARY_INCREASE_TABLE.map((row) => (
 <tr key={row.rank} className="border-t border-canvas-200">
 <td className="p-4 font-semibold text-navy">{row.rank}</td>
 <td className="p-4 text-muted-blue">{row.base}</td>
 <td className="p-4 text-muted-blue">{row.average}</td>
 <td className="p-4 font-bold text-electric">{row.monthly}</td>
 </tr>
 ))}
 </tbody>
 </table>
 </div>
 <p className="text-xs text-muted-blue mt-3">
 ※ 성과급 제외. 월 증가는 평균 6.2% 기준이며 3월 급여부터 소급.
 </p>
 </section>

 <InArticleAd />

 {/* Related Guides Grid */}
 <section className="mb-12">
 <h2 className="text-xl font-black text-navy mb-6 flex items-center gap-2">
 <BookOpen className="w-5 h-5 text-electric" />
 반도체 직장인 심층 가이드 7편
 </h2>
 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
 {RELATED_GUIDES.map((g) => (
 <Link
 key={g.slug}
 href={`/guides/${g.slug}`}
 className="group flex flex-col p-5 bg-white rounded-2xl border border-canvas-200 hover:border-electric hover:shadow-md transition-all"
 >
 <span aria-hidden="true" className="text-2xl mb-3">{g.emoji}</span>
 <h3 className="font-bold text-navy text-sm mb-2 leading-tight group-hover:text-electric transition-colors">
 {g.title}
 </h3>
 <p className="text-xs text-muted-blue leading-relaxed mb-4 flex-1">
 {g.description}
 </p>
 <div className="flex items-center gap-1 text-xs font-bold text-electric mt-auto">
 자세히 읽기
 <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
 </div>
 </Link>
 ))}
 </div>
 </section>

 {/* Company Profile CTAs */}
 <section className="mb-12 grid grid-cols-1 md:grid-cols-2 gap-4">
 <Link
 href="/salary-db/samsung-electronics"
 className="block p-6 bg-electric rounded-3xl text-white hover:bg-blue-600 transition-colors"
 >
 <Building2 className="w-8 h-8 opacity-70 mb-3" />
 <h3 className="text-lg font-black mb-2">삼성전자 회사 프로필</h3>
 <p className="text-sm opacity-90">
 평균 연봉 1.58억(2025년), 직급별 성장표, OPI·TAI
 </p>
 </Link>
 <Link
 href="/salary-db/sk-hynix"
 className="block p-6 bg-navy rounded-3xl text-white hover:bg-navy/90 transition-colors"
 >
 <Building2 className="w-8 h-8 opacity-70 mb-3" />
 <h3 className="text-lg font-black mb-2">SK하이닉스 회사 프로필</h3>
 <p className="text-sm opacity-90">
 평균 연봉 1.85억, PS 2,964% 지급(2025년분)
 </p>
 </Link>
 </section>

 <CoupangBanner
 responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }}
 />

 {/* Calculator CTA */}
 <section className="mb-12 grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
 <Link
 href="/"
 className="block p-6 bg-white border border-canvas-200 rounded-3xl text-navy hover:border-electric transition-colors"
 >
 <Calculator className="w-8 h-8 text-electric mb-3" />
 <h3 className="text-lg font-black mb-2">실수령액 계산</h3>
 <p className="text-sm text-muted-blue">
 인상된 연봉의 세후 월급 즉시 확인
 </p>
 </Link>
 <Link
 href="/calc/samsung-bonus"
 className="block p-6 bg-white border border-canvas-200 rounded-3xl text-navy hover:border-electric transition-colors"
 >
 <Calculator className="w-8 h-8 text-electric mb-3" />
 <h3 className="text-lg font-black mb-2">삼성 OPI·TAI 계산기</h3>
 <p className="text-sm text-muted-blue">
 사업부·평가등급별 세후 실수령
 </p>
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

 <RelatedCalculators currentPath="/samsung-negotiation-2026" />

 <div className="mt-8">
 <HomeTopAd />
 </div>
 {/* 공유 버튼 — 마지막 광고 아래(하이드레이션 뒤에 나타나도 광고가 밀리지 않게, OF4 A1). 광고 위로 되돌리지 말 것. */}
 <ShareSection contentType="guide" className="mt-8" />

 {/* 2027년 임금교섭 진행 상황 — 마지막 광고 아래에만(2026-12-25). 출처는 문단 끝 세 보도. 교섭 대표 확정·상견례·가처분·
 지급률 공지·주주총회 때 고친다. 회사 안의 자료는 쓰지 않는다(publicSourceWording.test.ts). */}
 <section className="mt-10 max-w-3xl mx-auto p-6 bg-white rounded-2xl border border-canvas-200">
 <h2 className="text-lg font-black text-navy mb-1">2027년 임금교섭, 어디까지 왔나</h2>
 <p className="text-xs text-muted-blue mb-3">2026년 12월 25일까지 나온 보도 기준</p>
 <ul className="text-sm text-muted-blue leading-relaxed space-y-2 list-disc pl-5">
 <li>
 <strong>12월 1일</strong>: 초기업노조, 동행노조, 유니온샵 노조가 회사에 2027년 임금·단체협약 교섭을 요구했습니다.
 노조가 여러 곳이라 교섭 대표를 먼저 정합니다. 노조끼리 정하지 못하면 전체 조합원의 절반이 넘게 가입한 노조가
 대표가 됩니다. 회사와 하는 교섭은 이르면 2027년 1월 초에 시작될 것으로 보도됐습니다.
 </li>
 <li>
 <strong>12월 3~7일</strong>: 전국삼성전자노동조합이 DS부문 특별경영성과급 조항을 인정하지 않겠다며 다시 협상하자고
 했고, 회사는 유효한 합의라며 받아들이지 않았습니다. 이 노조는 지급을 막아 달라고 법원에 신청(가처분)할
 방침입니다.
 </li>
 <li>
 <strong>12월 14일</strong>: 주주단체인 대한민국주주운동본부의 대표가 수원지방법원에 소송을 냈습니다.
 특별경영성과급은 주주총회에서 정할 일이라 단체협약으로 볼 수 없다는 주장입니다. 기본급 인상은 소송 대상이
 아닙니다.
 </li>
 </ul>
 <h3 className="text-sm font-black text-navy mt-5 mb-2">내 급여와 성과급에는</h3>
 <ul className="text-sm text-muted-blue leading-relaxed space-y-2 list-disc pl-5">
 <li>2026년에 오른 기본급과 2027년 1월 말에 나올 OPI는 이 소송에서 다투는 내용이 아닙니다.</li>
 <li>
 DS부문 특별경영성과급은 2027년 3월 정기 주주총회에서 지급 안건이 승인되면 3월 말~4월 초에 자사주로 지급된다고
 보도됐습니다. 주주총회와 법원 결정에 따라 지급 여부나 시기가 달라질 수 있으니, 받기 전에는 대출이나 큰 지출
 계획에 넣지 않는 편이 안전합니다.
 </li>
 <li>
 2027년 인상률은 아직 정해지지 않았습니다. 2026년 협상은 2025년 12월 상견례부터 이듬해 5월 타결까지 다섯 달
 넘게 걸렸고, 오른 급여는 3월분부터 소급됐습니다.
 </li>
 </ul>
 <p className="mt-4 text-xs text-muted-blue leading-relaxed">
 출처:{" "}
 <a href="https://zdnet.co.kr/view/?no=20261201101348" target="_blank" rel="noopener noreferrer" className="underline">
 지디넷코리아 2026-12-01
 </a>
 ,{" "}
 <a href="https://www.khan.co.kr/article/202612061404001" target="_blank" rel="noopener noreferrer" className="underline">
 경향신문 2026-12-06
 </a>
 ,{" "}
 <a href="https://www.hankyung.com/article/202612150506g" target="_blank" rel="noopener noreferrer" className="underline">
 한국경제 2026-12-15
 </a>
 . DS부문 특별경영성과급의 조건과 세금은{" "}
 <Link href="/guides/samsung-ds-special-bonus-details-oct-2026" className="text-electric font-bold hover:underline">
 세부안 정리
 </Link>
 에 있습니다.
 </p>
 </section>

 {/* 2026 임금협약 타결 결과 요약 — 마지막 광고(HomeTopAd) 아래에만 추가(2026-09-27). 광고 위 높이 불변.
 출처·검증 메모는 파일 머리 주석. 회사 발표(뉴스룸)와 보도 기준 항목을 구분해 적는다. */}
 <section className="mt-10 max-w-3xl mx-auto p-6 bg-white rounded-2xl border border-canvas-200">
 <h2 className="text-lg font-black text-navy mb-3">
 2026 임금협약 타결 결과 (5월 27일 가결)
 </h2>
 <ul className="text-sm text-muted-blue leading-relaxed space-y-2 list-disc pl-5">
 <li>
 <strong>일정</strong>: 2025년 12월 11일 상견례·12월 16일 1차 본교섭 → 2월 19일 결렬·3월 3일 중노위
 조정 중지 → 5월 11~12일·18~20일 사후조정 결렬 → 5월 20일 밤 고용노동부 장관 중재로 잠정합의 → 5월 22~27일
 조합원 찬반투표에서 투표율 95.5%, 찬성 73.7%로 가결 → 5월 27일 임금협약 조인식(투표·조인식은 삼성전자 뉴스룸,
 앞 일정은 파이낸셜뉴스 일지 보도 기준).
 </li>
 <li>
 <strong>임금 인상률</strong>: 평균 6.2%(기본인상률 4.1% + 성과인상률 평균 2.1%), 2026년
 3월 급여부터 소급 적용(보도 기준).
 </li>
 <li>
 <strong>셀러리캡 상향</strong>: CL2 8,000만원, CL3 1억 1,000만원, CL4 1억 3,000만원(개발·비개발
 통합)(보도 기준).
 </li>
 <li>
 <strong>DS부문 특별경영성과급 신설</strong>: 재원은 DS부문 영업이익의 10.5%(상한 없음)이고,
 2026~2028년 DS부문 연간 영업이익 200조원·2029~2035년 100조원 이상일 때만 지급됩니다. 세후 전액 자사주로
 지급하고 3분의 1은 바로, 나머지는 1년·2년 뒤 매각할 수 있습니다. 재원의 40%는 부문, 60%는 사업부별로
 나누며, 적자 사업부에는 2027년분부터 공통 지급률의 60%를 적용합니다. DX부문·CSS사업팀은 600만원 상당
 자사주(보도 기준).
 </li>
 <li>
 <strong>복지</strong>: 무주택 조합원을 위한 사내 주택대부 제도 시행, 출산경조금은 첫째 100만원·둘째 200만원·셋째
 이상 500만원(아주경제 2026-05-21 보도 기준).
 </li>
 <li>
 개인별 인상률은 평가에 따라 평균 6.2%와 다를 수 있습니다. 위 직급별 표는 예시 연봉에 타결 인상률을 곱한 값입니다.
 </li>
 </ul>
 <p className="mt-4 text-xs text-muted-blue leading-relaxed">
 출처: 삼성전자 뉴스룸 「삼성전자 노사, 2026년 임금협약 체결」(2026-05-27, 투표 결과·조인식). 인상률·소급·셀러리캡·성과급
 세부는 회사·노조 발표를 인용한 2026년 5월 20~21일 보도 기준입니다(소급은 오피니언뉴스 2026-05-20). 협상 일정은
 파이낸셜뉴스 2026-05-27 일지, 특별경영성과급 지급 조건은 파이낸셜뉴스 2026-09-27, 재원은 2026-10-07 보도(한국경제·이투데이) 기준입니다. 성과급 세후 금액은{" "}
 <Link href="/calc/samsung-bonus" className="text-electric font-bold hover:underline">
 삼성 OPI·TAI 계산기
 </Link>
 에서 계산할 수 있습니다.
 </p>
 </section>
 </div>
 </main>
 );
}
