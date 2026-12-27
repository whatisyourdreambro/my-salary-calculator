// src/app/calc/page.tsx
// Calculator directory: the registry is the source of counts and crawlable links.

import type { Metadata } from "next";
import { Calculator } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import { bonusCalcCountKo } from "@/config/site";
import JsonLd from "@/components/JsonLd";
import { breadcrumbLd } from "@/lib/structuredData";
import { allCalculators } from "@/lib/simpleCalculators";
import { getDedicatedCalculatorEntries } from "@/lib/searchIndex";
import { MultiplexAd } from "@/components/AdPlacement";
import CalcIndexClient from "./CalcIndexClient";

export const metadata: Metadata = buildPageMetadata({
 title: `금융·생활 계산기 ${allCalculators.length}종 — 연봉·대출·저축·사업`,
 description:
 `연봉·세금·대출·저축·부동산·사업·가족 생활에 필요한 계산기 ${allCalculators.length}종과 전용 계산기를 한곳에서 찾으세요. 대환대출 손익분기점, 이직 비용, 생활비 분담 등 상황별로 계산하고 계산식과 주의사항을 함께 확인할 수 있습니다.`,
 path: "/calc",
 keywords: ["연봉 계산기", "계산기 모음", "금융 계산기 모음", "생활 계산기", "세금 계산기", "사업 계산기"],
});

const CATEGORY_ORDER = [
 { id: "tax", label: "세금" },
 { id: "salary", label: "연봉·근로" },
 { id: "loan", label: "대출" },
 { id: "investment", label: "투자·저축" },
 { id: "real-estate", label: "부동산" },
 { id: "insurance", label: "보험" },
 { id: "business", label: "사업자" },
 { id: "life", label: "생활·일상" },
 { id: "currency", label: "환율" },
 { id: "health", label: "건강" },
 { id: "family", label: "결혼·육아" },
 { id: "career", label: "이직·커리어" },
];

// 8차 점검 — 정적 라우트로 신설된 시즌 핵심 계산기들을 인덱스 최상위에 노출.
// /calc/[slug] 동적 라우트와 별도 페이지라 allCalculators 배열에 없으므로 명시.
const FEATURED_CALCS: Array<{ href: string; title: string; description: string; season: string }> = [
 // 성과급 허브 — 회사별 계산기 전체 목록·시즌 캘린더 (2026-08-23 신설)
 {
   href: "/calc/bonus-calculators",
   title: `성과급 계산기 ${bonusCalcCountKo} 모음`,
   description: "삼성전자·SK하이닉스·현대차 등 회사별 지급률 기준 반영 — 시즌 캘린더·FAQ까지",
   season: "연중 · 1~2월 지급",
 },
 // 사이트 #1 유입·수익 페이지 — 계산기 인덱스에서 그동안 0회 노출이던 것을 최상단 배치
 {
   href: "/calc/samsung-bonus",
   title: "삼성전자 성과급 계산기 (OPI·TAI)",
   description: "사업부별 1인당·세후 실수령·RSU 매도까지 — 2026 하반기 TAI 반영",
   season: "1~2월 OPI·7/12월 TAI",
 },
 {
   href: "/calc/sk-hynix-bonus",
   title: "SK하이닉스 성과급 계산기 (PS·PI)",
   description: "2026 임단협 9/16 가결(현금 50%+자사주 50%) 반영 — 신구 체계 비교·세후 즉시 계산",
   season: "2월 PS·반기 PI",
 },
 {
   href: "/calc/celltrion-bonus",
   title: "셀트리온 성과급 계산기",
   description: "연봉의 최대 50%(2025년분)~53%(2024년분) — 1월 선지급 + 3월 잔여 확정 구조 반영",
   season: "1월 지급 시즌",
 },
 {
   href: "/calc/hyundai-rotem-bonus",
   title: "현대로템 성과급 계산기",
   description: "2025 임단협 타결안 기본급 450% + 1,620만원 — 세전·세후 실수령 즉시 계산",
   season: "하반기 임단협 시즌",
 },
 // 2026-08-31 — 8/30 성장 배포 신설 3종 인덱스 등재 (배포 점검 후속: 미등재로 인덱스·검색 발견 불가하던 결함 수리)
 {
   href: "/calc/ordinary-wage",
   title: "통상임금 계산기",
   description: "2024 대법원 전원합의체 판결 반영 — 시간급 통상임금·연장/야간/휴일수당 파급액 즉시 계산",
   season: "연중 · 임금협상",
 },
 {
   href: "/calc/annual-leave-days",
   title: "연차 개수 계산기",
   description: "입사일·기준일로 연차 발생 가정 비교 — 출근 등 개인 적용 조건은 별도 확인",
   season: "연중 · 연초 확인",
 },
 {
   href: "/calc/pension-hike-2027",
   title: "국민연금 인상 계산기 (2027)",
   description: "요율 9.5→10% 인상 — 내 월급에서 매달 얼마나 더 빠지는지 즉시 계산",
   season: "2027년 1월 시행",
 },
 // 2026-08-31 R2 신규 7종 — 연말정산 시즌 패키지 + 뉴스 트리거 + 이직
 {
   href: "/calc/dual-income-year-end",
   title: "맞벌이 연말정산 몰아주기",
   description: "자녀 기본공제·의료비·교육비·기부금을 누구에게 몰아야 부부 합산 세금이 최소인지 시나리오 비교",
   season: "12~2월 연말정산",
 },
 {
   href: "/donation-tax-credit-2026",
   title: "기부금 세액공제 계산기",
   description: "15%·30% 공제율, 정치자금·고향사랑 세액공제, 유형별 한도·이월까지 자동 계산",
   season: "12~2월 연말정산",
 },
 {
   href: "/calc/dependent-check",
   title: "부양가족 인적공제 판정기",
   description: "관계·나이·소득 몇 문항으로 기본공제 150만원 가능/불가 + 추가공제 간이 판정",
   season: "1~2월 연말정산",
 },
 {
   href: "/health-insurance-dependent",
   title: "건강보험 피부양자 자격 판정기",
   description: "소득·재산 문항으로 피부양자 유지/탈락 간이 판정 — 11월 재산정 대비",
   season: "11월 재산정",
 },
 {
   href: "/calc/voluntary-retirement",
   title: "희망퇴직 위로금 실수령 계산기",
   description: "위로금(월급×N개월)+법정퇴직금 합산 퇴직소득세 — 위로금만의 추가 세부담까지",
   season: "11~1월 구조조정 시즌",
 },
 {
   href: "/calc/smb-income-tax-break",
   title: "중소기업 취업자 소득세 감면 계산기",
   description: "청년 90%, 연 한도 200만원 — 세액공제 연동 축소까지 반영한 절감액",
   season: "2029년 말까지",
 },
 {
   href: "/calc/offer-compare",
   title: "이직 오퍼 실수령 비교",
   // 2026-11-18 N2-calc-17 calc-03-F14: 비교 기준은 BEST 가 아니라 첫 번째로 입력한 오퍼(SalaryComparator) — 더 좁은 문구
   description: "오퍼 최대 10개 총보상을 동일 조건 세후 환산 — 월 실수령 순위·첫 오퍼와 차액",
   season: "1~3월 이직 시즌",
 },
 {
   href: "/credit-card-deduction-2026",
   title: "신용카드 소득공제 계산기",
   description: "총급여 25% 문턱부터 결제수단별 공제율·자녀 수별 한도까지 자동 계산",
   season: "12~2월 연말정산",
 },
 {
   href: "/rent-tax-credit-2026",
   title: "월세 세액공제 계산기",
   description: "2026년 낸 월세 1,000만원 한도, 15~17% — 최대 170만원 공제",
   season: "12~2월 연말정산",
 },
 {
   href: "/medical-tax-credit-2026",
   title: "의료비 세액공제 계산기",
   description: "총급여 3% 문턱·난임 30%·실손보험금 차감까지 반영한 세액공제액",
   season: "12~2월 연말정산",
 },
 {
   href: "/income-tax-2026",
   title: "2026 종합소득세 계산기",
   description: "8단계 누진세율(6~45%) + 누진공제 + 지방소득세 10% 자동 산출",
   season: "5월 시즌",
 },
 {
   href: "/auto-tax-2026",
   title: "2026 자동차세 계산기",
   description: "배기량·차령·연납 5% 공제. 6·12월 분납 금액까지 비교",
   season: "6·12월 시즌",
 },
 {
   href: "/property-holding-tax-2026",
   title: "2026 부동산 보유세 계산기",
   description: "재산세(7·9월) + 종합부동산세(12월) 통합 자동 산출",
   season: "7·9·12월 시즌",
 },
 {
   href: "/health-insurance-fee-2026",
   title: "2026 건강보험료 계산기",
   description: "직장/지역 가입자별 본인 부담 + 장기요양보험료까지",
   season: "연중",
 },
 {
   href: "/national-pension-estimate-2026",
   title: "2026 국민연금 예상수령액",
   description: "가입기간·평균소득으로 노령연금 추정 — 만 65세 수령 가정과 개인 수령 조건을 구분",
   season: "노후 준비",
 },
 {
   href: "/weekly-holiday-allowance-2026",
   title: "2026 주휴수당 계산기",
   description: "최저시급 10,320원 주 40시간 → 82,560원. 근로기준법 제55조",
   season: "알바·파트타임",
 },
 {
   href: "/savings-interest-2026",
   title: "2026 적금·예금 이자 계산기",
   description: "정기적금/예금, 단리/복리, 세후 만기 원리금 + 비과세 옵션",
   season: "금융상품 비교",
 },
 // 2026-08-30 고아 해소(운영자 결정) — 중기 청년 소득세 감면 반영 실수령 비교 시뮬
 {
   href: "/company/simulator",
   title: "중소 vs 대기업 실수령액 비교 시뮬레이터",
   description: "중소기업 청년 소득세 감면(90%) 반영 — 연봉 차이의 실제 세후 격차 비교",
   season: "이직·연봉 협상",
 },
];

export default function CalcIndexPage() {
 const grouped = CATEGORY_ORDER.map((cat) => ({
 ...cat,
 items: allCalculators
 .filter((c) => c.category === cat.id)
 .map((c) => ({
 slug: c.slug,
 title: c.title,
 description: c.description,
 category: c.category,
 publishedAt: c.publishedAt,
 // 이름을 새로 지은 계산기는 다른 이름으로 걸러도 나온다 — "시간외수당"·"일급"·"원천징수" (화면에는 그리지 않는다)
 ...(c.seo ? { words: c.keywords.join(" ") } : {}),
 })),
 })).filter((g) => g.items.length > 0);

 return (
 <div className="min-h-screen bg-background text-foreground pb-20 pt-28">
 <JsonLd
 data={breadcrumbLd([
 { name: "홈", path: "/" },
 { name: "계산기 모음", path: "/calc" },
 ])}
 />
 <JsonLd data={{
   "@context": "https://schema.org",
   "@type": "CollectionPage",
   name: `금융·생활 계산기 ${allCalculators.length}종`,
   url: "https://www.moneysalary.com/calc",
   mainEntity: {
     "@type": "ItemList",
     numberOfItems: allCalculators.length,
     itemListElement: allCalculators.map((calc, index) => ({
       "@type": "ListItem", position: index + 1,
       name: calc.title, url: `https://www.moneysalary.com/calc/${calc.slug}`,
     })),
   },
 }} />

 <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
 <div className="text-center mb-8">
 <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-electric-10 text-electric font-bold text-sm mb-6">
 <Calculator className="w-4 h-4" />
 금융·생활 계산기 {allCalculators.length}종
 </p>
 <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-navy mb-4">
 한 페이지로 끝내는 <span className="text-electric">계산기 모음</span>
 </h1>
 <p className="text-base sm:text-lg text-muted-blue leading-relaxed max-w-2xl mx-auto">
 세금·연봉·대출·투자·부동산·보험·사업자·일상까지
 상황에 맞는 계산기를 찾고, 입력값을 바꾸며 결과를 비교해 보세요.
 </p>
 </div>

 <CalcIndexClient grouped={[...grouped, {
   id: "dedicated", label: "더 많은 전용 계산기",
   items: getDedicatedCalculatorEntries().map(entry => ({
     slug: entry.href, href: entry.href, title: entry.title,
     description: entry.description ?? "상세 조건을 입력하고 내 상황에 따른 계산 결과를 확인하세요.",
     category: "dedicated",
   })),
 }]} featured={FEATURED_CALCS} />

 {/* 목록 그리드 하단 멀티플렉스 — env 미설정 시 렌더 안 함.
    HOME_TOP 은 calc/layout.tsx 하단에서 이미 제공 (page 중복 시 슬롯 dedup 충돌) */}
 <div className="mt-8">
 <MultiplexAd />
 </div>
 </div>
 </div>
 );
}
