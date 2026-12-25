// src/app/social-insurance-rates-2027/page.tsx
// 2027 4대보험 요율 선발행 (2026-08-31 신설, 임무 P6 — 광고 구성은 2026판 표준 배치 복제, 운영자 승인 2026-08-31)
//
// 확정값 (기준일 2026-10-30):
// - 국민연금: 2027-01-01부터 총 10.0%·근로자 5.0% — 2025 연금개혁법 법정 스케줄
//   (정본: src/lib/generateData2027.ts NET_SALARY_RATES_2027.pension = 0.05,
//    src/app/calc/pension-hike-2027/Client.tsx RATE_2027 = 0.05 과 정합 확인)
// - 최저임금: 시급 10,700원·월 2,236,300원 — 고용노동부 고시 제2026-60호 (2026-08-05 확정)
//   (정본: src/lib/generateData2027.ts MIN_WAGE_2027 / MIN_WAGE_2027_MONTHLY)
// - 건강보험: 2027 동결 — 총 7.19%·근로자 3.595% (2026과 동일), 건정심 2026-09-08 의결
//   (보건복지부 보도자료 2026-09-08 보험정책과. 정본: generateData2027.ts
//    NET_SALARY_RATES_2027.health = INSURANCE_RATES_2026.HEALTH_INSURANCE 참조 유지)
// - 장기요양: 2027 건강보험료의 13.90%(소득 대비 0.9994%, 근로자 0.4997%) — 2026년 제5차
//   장기요양위원회 2026-10-30 의결 (보건복지부 보도자료 2026-10-30. 정본: src/lib/taxConstants2027.ts)
// 미확정 (2026 기준 준용, 페이지 내 고지 배너 필수 유지):
// - 산재(12월 고용노동부 고시)
// - 고용보험 실업급여: 총 1.8%(근로자 0.9%, 2022-07-01 이후). 2027년 2.0%(근로자·회사 각
//   0.9%→1.0%) 인상안 — 고용노동부 보도자료 2026-09-01(고용보험위원회 「고용보험 제도개편 방안」 심의,
//   moel.go.kr news_seq=19866), 시행령 개정안 입법예고 2026-09-22(고용노동부공고 제2026-450호).
//   2026-12-25 law.go.kr 연혁 확인: 최신본은 대통령령 제35935호(2025-12-23) → 공포 전이라 계산은 0.9% 유지.
//
// ★갱신 슬롯 (완료 2026-09-25): 건보 2027 동결 확정 반영 (카드·배너·FAQ·generateData2027.ts 주석 동기화)
// ★갱신 슬롯 (완료 2026-11-01): 장기요양 2027 확정 반영 (카드·배너·FAQ·taxConstants2027.ts 동기화)
// ★갱신 슬롯: 2026년 12월 — 산재(12월 고시)·고용보험(법령 개정 공포 시)
//   2027 요율 확정 시 해당 카드·FAQ·배너 갱신. 고용보험 확정 시 taxConstants2027.ts 도 함께.

import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { Shield, ArrowRight, Calculator } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import ShareSection from "@/components/ShareSection";
import PublishedMeta from "@/components/PublishedMeta";
import { breadcrumbLd, faqLd, speakableLd } from "@/lib/structuredData";
import RelatedCalculators from "@/components/RelatedCalculators";
import { InArticleAd, HomeTopAd, GuideMidAd, CalcResultAd, MultiplexAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import EditorialTrustNote from "@/components/EditorialTrustNote";
import {
  MIN_WAGE_2027,
  MIN_WAGE_2027_MONTHLY,
} from "@/lib/generateData2027";
import { MINIMUM_WAGE_2026, MINIMUM_WAGE_2027, type MinimumWageYear } from "@/config/minimumWage";
import { calculateInsuranceRateExample } from "@/lib/insuranceRateExample";

export const metadata: Metadata = buildPageMetadata({
  title: "2027 4대보험 요율표 — 국민연금 10.0% 확정·건강보험 7.19% 동결 확정",
  description:
    "2027년 4대보험 요율 총정리. 국민연금 총 10.0%(근로자 5.0%) 1월 시행, 건강보험료율 7.19%(근로자 3.595%) 동결 확정(9월 8일 건정심), 최저임금 시급 10,700원 확정. 장기요양 13.90% 확정(10월 30일), 산재는 고시 전까지 2026 요율 준용 — 연봉별 월 보험료까지 한 페이지에서.",
  path: "/social-insurance-rates-2027",
  ogType: "article",
  publishedTime: "2026-08-31",
  modifiedTime: "2026-12-25",
  keywords: [
    "2027 4대보험",
    "2027 국민연금 요율",
    "국민연금 10%",
    "2027 건강보험료율",
    "2027 고용보험 요율",
    "2027 보험료 계산",
  ],
});

const FAQ_ITEMS = [
  {
    question: "2027년에 확정된 4대보험 변화는 무엇인가요?",
    answer:
      "2026년 10월 30일 기준 확정된 것은 네 가지입니다. 첫째, 국민연금 보험료율이 2027년 1월 1일부터 총 10.0%(근로자 5.0%·회사 5.0%)로 오릅니다 — 2025년 통과된 국민연금법 개정(연금개혁)에 법정 스케줄로 명시된 인상입니다. 둘째, 2027년 최저임금이 시급 10,700원(주휴 포함 월 2,236,300원)으로 확정 고시됐습니다(고용노동부 고시 제2026-60호, 2026-08-05). 셋째, 건강보험료율은 2026년 9월 8일 건강보험정책심의위원회(건정심) 의결로 2027년에도 2026년과 같은 총 7.19%(근로자 3.595%)로 동결됐습니다. 넷째, 장기요양보험료율은 2026년 10월 30일 장기요양위원회 의결로 2027년 소득 대비 0.9994%(건강보험료의 13.90%, 2026년 0.9448%·13.14%)로 오릅니다. 고용보험 실업급여 요율을 2027년 2.0%(근로자 1.0%)로 올리는 개정안은 2026년 9월 22일 입법예고됐고, 2026년 12월 25일까지 공포되지 않았습니다. 산재보험료율은 통상 12월에 고용노동부가 고시합니다.",
  },
  {
    question: "2027년 국민연금은 내 월급에서 얼마나 더 빠지나요?",
    answer:
      "근로자 부담률이 4.75%에서 5.0%로 0.25%포인트 오릅니다. 같은 기준소득월액이 300만원이면 월 7,500원, 500만원이면 월 12,500원 증가합니다. 같은 조건을 12개월 유지한 환산액은 각각 9만원·15만원이며 실제 연간 추가 납부액을 확정한 값은 아닙니다. 기준소득월액은 신고 소득의 천 원 미만을 버리고 상·하한을 적용하므로 실제 월급과 다를 수 있습니다. 상한 659만원·하한 41만원은 2027년 6월까지 적용하며, 7월 이후 조정은 미반영입니다. 회사도 같은 요율을 부담합니다. 이는 연금 보험료 차이이며 전체 실수령액 차이가 아닙니다.",
  },
  {
    question: "2027년 건강보험료율은 오르나요?",
    answer:
      "오르지 않습니다. 2026년 9월 8일 보건복지부 건강보험정책심의위원회(건정심)가 2027년 건강보험료율을 2026년과 같은 총 7.19%(근로자 3.595%·회사 3.595%)로 동결 의결했습니다. 건강보험료에 정률로 붙는 장기요양보험료는 2026년 10월 30일 장기요양위원회에서 2027년 건강보험료의 13.90%(소득 대비 0.9994%, 2026년 13.14%)로 의결돼 이 페이지와 2027 실수령액 표에 반영돼 있습니다.",
  },
  {
    question: "고용보험료는 2027년에 오르나요?",
    answer:
      "인상안이 나와 있지만 아직 확정 전입니다. 고용노동부는 2026년 9월 1일 고용보험위원회에서 「고용보험 제도개편 방안」을 심의하고, 2027년 실업급여 계정 보험료율을 현행 1.8%(2022년 7월부터 적용)에서 2.0%로(근로자·회사 각 0.9%→1.0%) 올리는 안을 발표했습니다. 시행령 개정안은 9월 22일 입법예고됐고 2026년 12월 25일까지 공포되지 않았습니다. 요율은 개정 시행령이 공포돼야 확정되며, 확정 전까지 이 페이지의 계산에는 현행 1.8%(근로자 0.9%)를 적용합니다. 인상안대로 확정되면 월급 300만원 근로자의 고용보험료는 매달 27,000원에서 30,000원으로 3,000원 늘어납니다. 회사는 이와 별도로 고용안정·직업능력개발사업 보험료 0.25~0.85%(기업 규모별)를 추가 부담하며, 이 부분은 근로자 월급에서 공제되지 않습니다.",
  },
  {
    question: "2027년 4대보험 본인 부담은 월급의 몇 %인가요?",
    answer:
      "확정된 국민연금 5.0%·건강보험 3.595%(2027 동결)·장기요양 0.4997%(건강보험료의 13.90%)에 고용보험 0.9%(현행)를 더하면 약 9.99% 수준입니다. 2026년(약 9.72%)보다 약 0.28%포인트 높아지며, 국민연금 인상분 0.25%포인트와 장기요양 인상분 약 0.03%포인트입니다. 고용보험 실업급여 요율 인상안(근로자 0.9%→1.0%, 2026년 9월 22일 입법예고)이 확정되면 이 비율은 더 올라갑니다. 산재보험은 회사가 100% 부담합니다.",
  },
];

// 요율 카드 — 계산 로직은 calculateInsuranceRateExample()이 정본 상수
// (INSURANCE_RATES_2027·INSURANCE_RATES_2026)를 직접 사용. 카드의 표시 문자열은
// 그 상수와 정합 (국민연금 5.0%=NET_SALARY_RATES_2027.pension, 건보 3.595%=2027 동결 확정(2026 정본 참조)).
// ★갱신 슬롯 (완료 2026-09-25): 건보 동결 확정 반영. 건강보험 카드는 광고(InArticleAd) 위라
//   totalRate·purpose·status 문자열 폭을 기존 이하로 유지 (카드 높이 증가 금지 — 2026-08-16 규칙).
//   2026-09-25 고용보험 status(인상안 심의)·장기요양 status(통상 10~11월)도 같은 원칙으로 기존보다 짧게 교체.
//   2026-11-01 장기요양 확정 반영 — totalRate 는 같은 글자 구성(13.14→13.90, 2026 준용→2027 확정),
//   selfRate·companyRate·status 는 기존보다 짧게 교체.
// ★갱신 슬롯: 2026년 12월 — 산재·고용보험 확정 시 해당 카드 status 갱신 (폭 기존 이하 유지).
const INSURANCE_RATES_2027_CARDS = [
  {
    name: "국민연금",
    totalRate: "10.0%",
    selfRate: "5.0%",
    companyRate: "5.0%",
    base: "기준소득월액 (상한 659만·하한 41만, 2027.6까지 — 2027.7 재조정)",
    purpose: "노후 연금 — 2027-01-01부터 총 9.5%→10.0% 인상",
    status: "확정 — 2025 연금개혁법 법정 스케줄 (매년 0.5%p 인상, 2033년 13%)",
  },
  {
    name: "건강보험",
    totalRate: "7.19% (2027 동결)",
    selfRate: "3.595%",
    companyRate: "3.595%",
    base: "보수월액",
    purpose: "의료비 보장",
    status: "확정 — 2027 동결(2026-09-08 건정심 의결)",
  },
  {
    name: "장기요양보험",
    totalRate: "건강보험료의 13.90% (2027 확정)",
    selfRate: "0.4997%",
    companyRate: "0.4997%",
    base: "건강보험료 기준",
    purpose: "노인 장기요양 서비스",
    status: "확정 — 2026-10-30 장기요양위원회 의결",
  },
  {
    name: "고용보험",
    totalRate: "실업급여 1.8% + 회사 추가분",
    selfRate: "0.9%",
    companyRate: "0.9% + 0.25~0.85% (고용안정·직능, 규모별)",
    base: "보수월액",
    purpose: "실업급여·고용안정",
    status: "인상안 예고 — 2027 실업급여 2.0%(근로자 1.0%), 법령 개정 전",
  },
  {
    name: "산재보험",
    totalRate: "업종별 차등",
    selfRate: "0%",
    companyRate: "100% (2026년 평균 1.4%대)",
    base: "보수총액 기준 (업종별 요율표)",
    purpose: "업무 중 재해 보장",
    status: "미확정 — 2027 요율은 통상 12월 고용노동부 고시, 확정 시 갱신",
  },
];

const SAMPLE_SALARIES = [
  { salary: 30000000, monthly: 2500000 },
  { salary: 50000000, monthly: 4166667 },
  { salary: 70000000, monthly: 5833333 },
  { salary: 100000000, monthly: 8333333 },
];

const RELATED_2027_LINKS = [
  {
    href: "/calc/pension-hike-2027",
    title: "국민연금 인상 계산기",
    description: "같은 기준소득월액으로 연금 보험료 증가분 비교",
  },
  {
    href: "/table/2027/annual",
    title: "2027 연봉 실수령액 표",
    description: "연금 5.0% 반영 — 연봉 2,400만~2억 월 실수령액",
  },
  {
    href: "/minimum-wage-2027",
    title: "2027 최저임금 총정리",
    description: "시급 10,700원 확정 고시 — 월급·연봉 환산과 심의 경과",
  },
  {
    href: "/table/2027/monthly",
    title: "2027 월급 실수령액 표",
    description: "연금 5.0% 반영 — 월급별 세후 금액",
  },
  {
    href: "/health-insurance-fee-2026",
    title: "건강보험료 계산기",
    description: "직장가입자 본인 부담 건보료·장기요양 계산",
  },
];

const wageLabel = (wage: MinimumWageYear) =>
  `시급 ${wage.hourly.toLocaleString("ko-KR")}원 (월 ${wage.monthly.toLocaleString("ko-KR")}원)`;

// 마지막 광고 아래 표 (SEARCHINTENT-13·REV-A2, 2026-12-25). 확정된 줄 + '공포 전'으로 밝힌 줄만, 모두 날짜로 적어 새해 전후 모두 맞다.
// 근거: 국민연금법(법률 제20903호)·건정심 2026-09-08·장기요양위원회 2026-10-30·최저임금 고시 2026-08-05,
// 소득세법 제22151호 제129조·제50조(부칙 제16·20조), 조세특례제한법 제22152호 제95조의2(부칙 제55조)·제126조의2(부칙 제68조)·근로장려금 부칙 제61조(모두 2026-12-22 공포).
const PAY_CHANGES_2027 = [
  { item: "국민연금 (근로자)", before: "4.75%", after: "5.0%", from: "2027년 1월 1일", href: "/calc/pension-hike-2027" },
  { item: "건강보험 (근로자)", before: "3.595%", after: "3.595% (동결)", from: "2027년 1월 1일", href: "/health-insurance-fee-2026" },
  { item: "장기요양보험", before: "건강보험료의 13.14%", after: "건강보험료의 13.90%", from: "2027년 1월 1일", href: "/health-insurance-fee-2026" },
  { item: "최저임금", before: wageLabel(MINIMUM_WAGE_2026), after: wageLabel(MINIMUM_WAGE_2027), from: "2027년 1월 1일", href: "/minimum-wage-2027" },
  { item: "프리랜서 원천징수", before: "3.3%", after: "2.2% (보험모집·의료보건·방문판매·음료품 배달은 3.3%)", from: "2027년 1월 1일 지급분", href: "/tax-reform-2026" },
  { item: "부양가족 소득요건", before: "100만원 (근로소득만 있으면 총급여 500만원)", after: "300만원 (총급여 750만원)", from: "2027년 귀속 (2028년 연말정산)", href: "/calc/dependent-check" },
  { item: "월세 세액공제 한도", before: "연 1,000만원", after: "연 1,400만원", from: "2027년 1월 1일 이후 낸 월세", href: "/rent-tax-credit-2026" },
  { item: "대중교통 카드공제 40%", before: "있음", after: "폐지 (결제수단별 기본공제율 적용)", from: "2027년 사용분", href: "/tax-reform-2026" },
  { item: "근로장려금 최대 (단독/홑벌이/맞벌이)", before: "165/285/330만원", after: "180/310/360만원", from: "2027년 소득분 (첫 신청 2027년 9월)", href: "/earned-income-credit" },
  { item: "고용보험 (근로자)", before: "0.9%", after: "미확정 — 1.0% 인상안은 2026년 12월 25일까지 공포되지 않음", from: "공포되면 확정", href: "/social-insurance-rates-2026" },
  { item: "공무원 보수", before: "3.5% 인상", after: "총보수 3.9% 인상 예산 통과, 봉급표는 규정 공포로 확정", from: "2027년 1월", href: "/civil-servant-pay-2027" },
];

export default function SocialInsuranceRates2027Page() {
  return (
    <main className="min-h-screen bg-canvas pb-20 pt-28">
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "홈", path: "/" },
            { name: "2027 4대보험 요율", path: "/social-insurance-rates-2027" },
          ]),
          faqLd(FAQ_ITEMS),
          speakableLd({
            url: "/social-insurance-rates-2027",
            cssSelectors: [".faq-answer"],
          }),
        ]}
      />

      <div className="page-width">
        <div className="text-center mb-12">
          <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-electric-10 text-electric font-bold text-sm mb-6">
            <Shield className="w-4 h-4" />
            2027년 기준 · 2026-10-30 확정분 반영
          </p>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-navy mb-4">
            2027 4대보험 <span className="text-electric">요율표</span>
          </h1>
          <PublishedMeta publishedDate="2026-08-31" updatedDate="2026-12-25" className="mb-2" />
          {/* 광고(InArticleAd) 위 문단 — 문구 길이를 기존 이하로 유지 (2026-08-16 규칙) */}
          <p className="text-base sm:text-lg text-muted-blue leading-relaxed max-w-2xl mx-auto">
            국민연금 총 10.0% 인상·최저임금 시급{" "}
            {MIN_WAGE_2027.toLocaleString("ko-KR")}원·건강보험 동결은 확정, 산재·고용은
            미정. 무엇이 정해졌고 무엇이 남았는지 한 페이지에서.
          </p>
        </div>

        {/* 보험별 요율 — 확정/미확정 상태 명시 */}
        <section className="mb-12 space-y-3">
          {INSURANCE_RATES_2027_CARDS.map((insurance) => (
            <div
              key={insurance.name}
              className="p-6 bg-white rounded-2xl border border-canvas-200"
            >
              <div className="flex items-start justify-between gap-4 mb-3 flex-wrap">
                <div>
                  <h2 className="text-lg font-black text-navy">{insurance.name}</h2>
                  <p className="text-xs text-faint-blue mt-1">{insurance.purpose}</p>
                </div>
                <div className="ml-auto text-right">
                  <p className="text-2xl font-black text-electric">{insurance.totalRate}</p>
                  <p className="text-xs text-faint-blue">총 요율</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mt-4">
                <div className="p-3 bg-canvas rounded-xl">
                  <p className="text-xs text-faint-blue mb-1">본인 부담</p>
                  <p className="font-bold text-navy">{insurance.selfRate}</p>
                </div>
                <div className="p-3 bg-canvas rounded-xl">
                  <p className="text-xs text-faint-blue mb-1">회사 부담</p>
                  <p className="font-bold text-navy">{insurance.companyRate}</p>
                </div>
              </div>
              <p className="text-xs text-muted-blue mt-3 leading-relaxed">
                <strong className="text-navy">기준:</strong> {insurance.base}
                <br />
                <strong className="text-navy">2027 상태:</strong> {insurance.status}
              </p>
            </div>
          ))}
        </section>

        <InArticleAd />

        {/* 미확정 요율 고지 배너 — 광고 아래 배치 (2026-08-16 규칙 준수,
            table/2027/layout.tsx 20-32행 배너 패턴 복제). GuideMidAd 위라 문구 폭을 2026-08-31
            기준선 이하로 유지 — 건정심 의결일·고용보험 인상안은 카드·FAQ 가 담는다 (2026-09-25).
            2026-11-01 장기요양 확정: 미확정 목록에서 '장기요양·' 만 지움 (확정 사실은 카드·FAQ 가 담는다) */}
        <div className="mt-8 mb-12">
          <p className="rounded-xl bg-electric/5 border border-electric/20 px-4 py-3 text-xs leading-5 text-muted-blue">
            <strong className="text-navy">2027 확정:</strong> 국민연금 총 10.0%(근로자
            5.0%, 연금개혁법 법정 스케줄)·최저임금 시급{" "}
            {MIN_WAGE_2027.toLocaleString("ko-KR")}원(고용노동부 고시 제2026-60호)·건강보험
            총 7.19%(근로자 3.595%, 2027 동결).{" "}
            <strong className="text-navy">미확정(2026 기준 준용):</strong> 산재·고용보험 —
            확정 고시 즉시 갱신합니다. 종전 요율은{" "}
            <Link
              href="/social-insurance-rates-2026"
              className="font-bold text-electric hover:underline"
            >
              2026 요율표
            </Link>
            에서 확인하세요.
          </p>
        </div>

        {/* 연봉별 시뮬 — 2027 요율 (건보 동결·장기요양 13.90% 확정, 고용은 2026 준용) */}
        <section className="mb-12 p-4 sm:p-8 bg-white rounded-3xl border border-canvas-200">
          <h2 className="text-xl sm:text-2xl font-black text-navy mb-2">
            연봉별 월 4대보험료 시뮬 (2027)
          </h2>
          <p className="text-sm text-faint-blue mb-6">
            본인 부담 기준. &ldquo;2026 대비&rdquo;는 2027 요율 적용으로 늘어나는 월 부담 합계.
          </p>
          <div className="overflow-x-auto -mx-2 sm:mx-0">
            <table className="w-full text-xs sm:text-sm max-sm:whitespace-nowrap max-sm:[&_td]:px-[3px] max-sm:[&_td]:text-xs max-sm:[&_th]:px-[3px] max-sm:[&_th]:text-xs">
              <thead>
                <tr className="border-b-2 border-canvas-200">
                  <th scope="col" className="py-3 px-2 text-left text-navy font-bold">연봉</th>
                  <th scope="col" className="py-3 px-2 text-right text-navy font-bold">국민연금</th>
                  <th scope="col" className="py-3 px-2 text-right text-navy font-bold">건강+장기</th>
                  <th scope="col" className="py-3 px-2 text-right text-navy font-bold">고용</th>
                  <th scope="col" className="py-3 px-2 text-right text-navy font-bold">합계</th>
                  <th scope="col" className="py-3 px-2 text-right text-navy font-bold">2026 대비</th>
                </tr>
              </thead>
              <tbody>
                {SAMPLE_SALARIES.map(({ salary, monthly }) => {
                  const ins = calculateInsuranceRateExample(monthly, 2027);
                  // 2026 대비 = 합계 차이(연금 + 장기요양 인상분, N2-app-pages-17). diff2026 은 연금 차이만이라 쓰지 않는다.
                  // 칸은 tabular-nums 라 자릿수가 같으면 폭이 같다(광고 GuideMidAd 위 표).
                  const prev = calculateInsuranceRateExample(monthly, 2026);
                  return (
                    <tr key={salary} className="border-b border-canvas">
                      <td className="py-3 px-2 font-bold text-navy">
                        {salary === 100000000 ? "1억" : `${(salary / 10000).toLocaleString("ko-KR")}만`}
                      </td>
                      <td className="py-3 px-2 text-right text-muted-blue tabular-nums">
                        {ins.pension.toLocaleString("ko-KR")}
                      </td>
                      <td className="py-3 px-2 text-right text-muted-blue tabular-nums">
                        {(ins.health + ins.longTermCare).toLocaleString("ko-KR")}
                      </td>
                      <td className="py-3 px-2 text-right text-muted-blue tabular-nums">
                        {ins.employment.toLocaleString("ko-KR")}
                      </td>
                      <td className="py-3 px-2 text-right font-bold text-electric tabular-nums">
                        {ins.total.toLocaleString("ko-KR")}원
                      </td>
                      <td className="py-3 px-2 text-right font-bold text-navy tabular-nums">
                        +{(ins.total - prev.total).toLocaleString("ko-KR")}원
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="mt-4 p-3 bg-canvas rounded-xl">
            <p className="text-xs text-muted-blue">
              ※ 본인 부담 예시. 건보는 2027 동결, 고용은 2026 준용.
              연금 기준소득은 천 원 미만 절사·41만~659만원 적용(2027.6까지),
              각 보험료는 10원 미만 절사. 비과세·가입 조건에 따라 다름.
              최저임금 근로자(월 {MIN_WAGE_2027_MONTHLY.toLocaleString("ko-KR")}원) 기준
              시뮬은 2027 최저임금 페이지 참조.
            </p>
          </div>
        </section>

        <GuideMidAd />

        {/* CTA — 광고 아래. mt-8: 위 GuideMidAd 바깥 여백(24px)과 병합돼 광고 아래 32px(2026-10-06 운영자 승인 C4·2026-11-13 재확인 B7, 광고 아래만) */}
        <Link
          href="/calc/pension-hike-2027"
          className="block mt-8 mb-8 p-6 sm:p-8 bg-electric rounded-3xl text-white hover:bg-blue-600 transition-colors group"
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-bold opacity-90 mb-2">2027년 1월 시행 확정</p>
              <h3 className="text-xl sm:text-2xl font-black mb-2">
                국민연금 인상분, 같은 소득 기준으로 비교
              </h3>
              <p className="text-sm opacity-90">
                기준소득월액으로 월 증가분과 같은 조건의 12개월 환산액 확인
              </p>
            </div>
            <Calculator className="w-12 h-12 opacity-50 group-hover:opacity-80 transition-opacity flex-shrink-0" />
          </div>
        </Link>

        {/* 2027 관련 페이지 내부 링크 — 광고(GuideMidAd) 아래 배치 */}
        <section className="mb-12">
          <h2 className="text-xl font-black text-navy mb-4">함께 보는 2027 페이지</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {RELATED_2027_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="group p-5 bg-white rounded-2xl border border-canvas-200 hover:border-electric transition-colors"
              >
                <p className="font-bold text-navy text-sm flex items-center justify-between">
                  {link.title}
                  <ArrowRight className="w-4 h-4 text-electric opacity-0 group-hover:opacity-100 transition-opacity" />
                </p>
                <p className="text-xs text-muted-blue mt-1 leading-relaxed">
                  {link.description}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* 2027 관련 링크·FAQ 사이 보강 광고 — 전면 최적화 (운영자 지시 2026-09-02) */}
        <div className="mb-12">
          <CalcResultAd />
        </div>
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
                <p className="faq-answer mt-3 text-sm text-muted-blue leading-relaxed">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <CoupangBanner
          responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }}
        />

        <RelatedCalculators currentPath="/social-insurance-rates-2027" />

        <div className="mt-8">
          <HomeTopAd />
        </div>

        <ShareSection heading="도움이 됐다면 공유해 주세요" contentType="page" className="mt-10" />
        {/* 본문 끝 멀티플렉스(관련 콘텐츠형) — 전면 최적화 (운영자 지시 2026-09-02) */}
        <div className="mt-10">
          <MultiplexAd />
        </div>

        {/* 2027년 월급에 영향을 주는 변화 + 다음 단계 — 마지막 광고(MultiplexAd) 아래 */}
        <section className="mt-12" aria-labelledby="pay-changes-2027">
          <h2 id="pay-changes-2027" className="text-xl font-black text-navy mb-2">
            2027년 월급에 영향을 주는 변화
          </h2>
          <p className="text-sm text-muted-blue leading-relaxed mb-4">
            항목 이름을 누르면 자세한 설명과 계산기로 이동합니다. 2026년 12월 25일 확인 기준입니다.
          </p>
          <div
            className="overflow-x-auto rounded-2xl border border-canvas-200 bg-white"
            role="region"
            aria-labelledby="pay-changes-2027"
            tabIndex={0}
          >
            <table className="w-full text-xs sm:min-w-[640px] sm:text-sm max-sm:break-keep max-sm:[&_td]:px-2 max-sm:[&_td]:text-[13px] max-sm:[&_th]:px-2">
              <thead>
                <tr className="border-b-2 border-canvas-200 text-left text-navy">
                  <th scope="col" className="py-3 px-3 font-bold">항목</th>
                  <th scope="col" className="py-3 px-3 font-bold">2026년</th>
                  <th scope="col" className="py-3 px-3 font-bold">2027년</th>
                  <th scope="col" className="hidden py-3 px-3 font-bold sm:table-cell">적용 시점</th>
                </tr>
              </thead>
              <tbody>
                {PAY_CHANGES_2027.map((row) => (
                  <tr key={row.item} className="border-b border-canvas-200 last:border-0 align-top text-muted-blue">
                    <th scope="row" className="py-3 px-3 text-left font-bold">
                      <Link href={row.href} className="text-electric hover:underline">{row.item}</Link>
                    </th>
                    <td className="py-3 px-3">{row.before}</td>
                    <td className="py-3 px-3 font-bold text-navy">
                      {row.after}
                      {/* 휴대폰에서는 넷째 열이 화면 밖으로 나가므로 적용 시점을 2027년 값 아래에 적는다 */}
                      <span className="mt-1 block text-xs font-medium text-muted-blue sm:hidden">{row.from}</span>
                    </td>
                    <td className="hidden py-3 px-3 sm:table-cell">{row.from}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-muted-blue leading-relaxed">
            내 월급에 적용한 금액은{" "}
            <Link href="/table/2027/monthly" className="font-bold text-electric hover:underline">2027 월급 실수령액 표</Link>
            에서, 2026년에 번 소득의 연말정산 일정은{" "}
            <Link href="/year-end-tax-2027" className="font-bold text-electric hover:underline">연말정산 2027 총정리</Link>
            에서 확인하세요.
          </p>
          <p className="mt-3 text-xs text-muted-blue leading-relaxed">
            세금 항목의 근거는 2026년 12월 22일 공포된{" "}
            <a href="https://www.law.go.kr/법령/소득세법/(22151,20261222)" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">소득세법</a>
            ·{" "}
            <a href="https://www.law.go.kr/법령/조세특례제한법/(22152,20261222)" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">조세특례제한법</a>
            입니다.
          </p>
        </section>

        {/* 만든 사람과 확인 방법(G4, 운영자 승인 2026-11-01 구글 개선 5번) — 마지막 광고(MultiplexAd) 아래 컨테이너 맨 끝 */}
        <EditorialTrustNote path="/social-insurance-rates-2027" className="mt-10" />
      </div>
    </main>
  );
}
