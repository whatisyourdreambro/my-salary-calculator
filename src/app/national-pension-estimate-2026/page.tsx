// src/app/national-pension-estimate-2026/page.tsx
// 국민연금 예상수령액 계산기 — 40·50대 검색 폭증 키워드
//
// 2026-07-16 시즌 보강: "7월 월급 실수령액 줄어든 이유" 검색 피크(급여일 25일 전후) 대응.
// 기준소득월액 상·하한 재산정(상한 637만→659만·하한 40만→41만, 적용 2026.7~2027.6,
// 복지부 고시 7/1 시행)을 첫 화면 즉답 박스 + 본문 상세 섹션으로 답한다.
// ★주의: 이 7월 이벤트는 "건강보험 정산"이 아님 — 건보 연말정산 반영은 4월(별개 제도).
// 2027-01-02: 첫 화면 상자를 1월 급여명세서(보험료율 9.5% → 10%)로 바꿨다 — 운영자 결정 2026-11-17 14번(N2-app-pages-21: 1/1 에 상자 글만
// 같은 줄 수 안에서 교체, 320~1442px 실측으로 광고 안 내려감). 7월 설명은 결과 광고 아래 본문에 그대로 있다.
// 2027년 7월: 새 상·하한이 고시되면 상자·7월 표·질문을 함께 고친다.

import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { buildPageMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import { autoBreadcrumbLd, faqLd, softwareApplicationLd, howToLd, speakableLd } from "@/lib/structuredData";
import { HomeTopAd, InArticleAd, CalcResultAd, GuideMidAd, MultiplexAd } from "@/components/AdPlacement";
import CoupangBanner from "@/components/CoupangBanner";
import Breadcrumbs from "@/components/Breadcrumbs";
import RelatedCalculators from "@/components/RelatedCalculators";
import ShareButtons from "@/components/ShareButtons";
import NationalPensionClient from "./NationalPensionClient";

export const metadata: Metadata = buildPageMetadata({
  title: "2027 국민연금 예상수령액 계산기 — 가입기간·평균소득별 월 연금액",
  description:
    "가입 30년 평균소득 400만원이면 월 약 129만원, 40년 가입 시 월 약 172만원 수령 예상(40년 전 기간 소득대체율 43% 가정 단순화). 2027년 1월부터 보험료율 10%(직장인 본인 5%) — 1월 월급에서 국민연금이 늘어난 이유까지 확인.",
  path: "/national-pension-estimate-2026",
  modifiedTime: "2027-01-02",
  keywords: [
    "국민연금 계산기",
    "국민연금 예상수령액",
    "2027 국민연금",
    "노령연금 수령액",
    "국민연금 가입기간",
    "국민연금 소득대체율",
    "국민연금 수령 시점",
    "조기노령연금",
    "국민연금 임의가입",
    // 7월 시즌 쿼리 (기준소득월액 상·하한 재산정, 2026-07-16)
    "국민연금 상한액",
    "국민연금 659만원",
    "기준소득월액",
    "7월 월급 실수령액",
    "국민연금 보험료 인상",
  ],
});

const FAQS = [
  {
    q: "7월부터 국민연금 보험료가 왜 바뀌었나요?",
    a: "매년 7월 1일, 전년도 소득총액을 기준으로 국민연금 기준소득월액이 정기 재산정되기 때문입니다. 월급이 오르지 않아도 전년도 소득 변동에 따라 7월분부터 보험료가 달라질 수 있습니다. 특히 2026년 7월부터는 기준소득월액 상한이 월 637만원에서 659만원으로, 하한이 40만원에서 41만원으로 인상되어, 월 소득 659만원 이상 가입자는 보험료가 월 약 2만 1천원(본인부담은 그 절반 수준) 올랐습니다. 참고로 직장가입자 건강보험료 연말정산은 4월분 보험료에 반영되는 별개 제도입니다.",
  },
  {
    q: "7월 월급 실수령액이 줄었는데 건강보험료 정산 때문인가요?",
    a: "아닙니다. 직장가입자 건강보험료 연말정산은 매년 4월분 보험료에 반영되는 별개 제도이고, 7월 공제액 변화는 국민연금 기준소득월액 상·하한 재산정 때문입니다. 2026년 7월부터 상한이 월 637만원에서 659만원으로 올라, 월소득 659만원 이상 직장가입자는 본인부담 국민연금이 월 313,025원으로 약 10,450원 늘었습니다(2027년 1월부터는 요율도 5%로 올라 월 329,500원). 반면 월소득 41만~637만원 구간(전체 가입자의 약 86%)은 이번 상·하한 조정의 직접 영향이 없습니다. 다만 7월은 전년도 소득 기준으로 개인별 기준소득월액도 정기 재산정되는 달이라, 전년도에 연봉이 올랐다면 이 구간이어도 공제액이 함께 늘 수 있습니다.",
  },
  {
    q: "국민연금 수령 시점은 언제부터인가요?",
    a: "1969년생 이후는 만 65세부터 노령연금을 받습니다(65세 기준은 2033년부터 적용). 출생연도별로 단계적으로 수령 개시 연령이 늦춰져 있으며, 1953~1956년생 만 61세, 1957~1960년생 만 62세, 1961~1964년생 만 63세, 1965~1968년생 만 64세, 1969년 이후 만 65세입니다. 조기노령연금은 본인 수급개시연령의 5년 전부터 신청할 수 있으며(1969년생 이후 기준 만 60세), 1년 조기 수령 시 약 6% 감액됩니다.",
  },
  {
    q: "가입기간이 짧으면 어떻게 되나요?",
    a: "최소 10년(120개월) 이상 가입해야 노령연금을 받을 수 있습니다. 10년 미만이면 반환일시금(납입한 보험료 + 이자)으로 받게 됩니다. 가입기간이 부족한 경우 만 60세 이후라도 임의계속가입(최대 5년)으로 가입기간을 채울 수 있습니다.",
  },
  {
    q: "국민연금 소득대체율 43%는 무엇인가요?",
    a: "40년 가입 시 가입 중 평균소득의 약 43%(2027년 적용, 연금개혁 반영)를 연금으로 받게 된다는 의미입니다. 단순화 가정 시 평균소득 400만원이라면 월 약 172만원 수준입니다 — 실제 산식은 전체 가입자 평균소득(A값)과 본인 소득(B값)의 평균을 쓰므로 평균보다 소득이 높으면 실제 대체율은 43%보다 낮아집니다. 가입기간이 짧을수록 비례 감소하며, 30년이면 약 32.25%, 20년이면 약 21.5% 수준입니다.",
  },
  {
    q: "국민연금 보험료는 얼마를 내나요?",
    a: "보험료는 기준소득월액에 요율을 곱해 정합니다. 2026년은 9.5%(직장가입자 본인 4.75% + 회사 4.75%), 2027년 1월부터는 10%(본인 5% + 회사 5%)이고, 지역가입자(자영업·프리랜서)는 전액 본인이 부담합니다. 기준소득월액은 상한 659만원(2026.7~2027.6)까지만 적용되므로 직장가입자 본인 부담은 2026년 7~12월 월 최대 313,025원, 2027년 1~6월 월 최대 329,500원이며, 그 이상 소득에는 추가 보험료가 없습니다.",
  },
  {
    q: "국민연금 보험료율 앞으로도 계속 오르나요?",
    a: "네, 법으로 정해진 일정입니다. 연금개혁에 따라 보험료율은 2026년부터 매년 0.5%p씩 인상되어 2033년 13%에 도달합니다. 2026년 요율은 9.5%(직장가입자 본인 4.75% + 회사 4.75%), 2027년 요율은 10%(본인 5% + 회사 5%)입니다. 요율 인상과 별개로 매년 7월에는 기준소득월액 상·하한이 재산정되므로, 월급이 그대로여도 국민연금 공제액은 달라질 수 있습니다.",
  },
  {
    q: "조기노령연금을 받으면 얼마나 손해인가요?",
    a: "정상 수령 연령보다 5년 일찍 받으면 매년 6%씩 총 30% 감액됩니다(평생). 예: 월 100만원 수령 예정자가 60세에 조기 수령하면 평생 월 70만원만 받습니다. 단 70세 이후까지 일하지 않을 계획이거나 건강이 좋지 않다면 조기 수령이 유리할 수도 있어 본인 상황에 따라 결정해야 합니다.",
  },
  {
    q: "주부·전업주부도 국민연금을 받을 수 있나요?",
    a: "임의가입(만 18~60세, 본인 신청)으로 국민연금에 가입할 수 있습니다. 보험료는 본인이 선택한 기준소득월액에 요율(2026년 9.5%, 2027년 10%)을 곱한 금액입니다. 2027년 요율로는 최소 약 10만원(지역가입자 중위수 기준소득월액 100만원 기준)부터 최대 약 65만 9천원(상한 659만원 기준)까지이며, 10년 이상 납입하면 노령연금 수급 자격이 생깁니다.",
  },
];

const HOWTO_STEPS = [
  { name: "가입기간 입력", text: "현재까지 또는 예상되는 총 가입기간(년)을 입력합니다." },
  { name: "평균 월소득 입력", text: "가입기간 중 평균 월소득(현재 가치 기준)을 입력합니다." },
  { name: "결과 확인", text: "소득대체율 43%(2027년 적용) 기반 예상 월 노령연금액이 표시됩니다." },
];

export default function NationalPensionEstimate2026Page() {
  return (
    <main className="w-full min-h-screen bg-canvas dark:bg-canvas-950 pb-20">
      <JsonLd
        data={[
          autoBreadcrumbLd("/national-pension-estimate-2026", {
            leafName: "2027 국민연금 예상수령액 계산기",
          }),
          softwareApplicationLd({
            name: "2027 국민연금 예상수령액 계산기",
            description: "가입기간·평균소득별 월 노령연금 예상액 산출",
            url: "/national-pension-estimate-2026",
          }),
          faqLd(FAQS.map((f) => ({ question: f.q, answer: f.a }))),
          howToLd({
            name: "2027 국민연금 예상수령액 계산법",
            description: "가입기간과 평균 월소득으로 월 노령연금 예상액 1분 산출",
            totalTime: "PT1M",
            steps: HOWTO_STEPS,
          }),
          speakableLd({
            url: "/national-pension-estimate-2026",
            cssSelectors: [".faq-answer"],
          }),
        ]}
      />

      <div className="page-width pt-24 pb-3">
        <Breadcrumbs path="/national-pension-estimate-2026" leafName="국민연금 예상수령액 2027" />
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <header data-ms-enter="each" className="mb-8">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-electric-10 text-electric font-bold text-xs uppercase tracking-wider mb-3">
            노후 준비 핵심 도구
          </span>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-navy dark:text-canvas-50 leading-tight mb-3">
            2027 국민연금 예상수령액 계산기
          </h1>
          <p className="text-[15px] leading-7 text-muted-blue dark:text-canvas-300">
            가입기간과 평균 월소득을 입력하면 만 65세부터 받게 될 월 노령연금 예상액을 즉시
            계산합니다. 40년 가입 기준 소득대체율 43%(2027년 적용), 30년 약 32% 비례 적용 —
            40년 전 기간에 43%를 가정한 단순화 추정입니다. 임의가입·조기노령연금
            검토에도 활용하세요. 정확한 금액은 NPS(국민연금공단) 모의계산을 참고하세요.
          </p>
        </header>

        <HomeTopAd />

        {/* 즉답 상자 — 2027년 1월: '1월 월급에서 국민연금이 왜 늘었나'(요율은 국민연금법 부칙 제4조, 법률 제20903호). 7,500원 = 300만원 × 0.25%p,
            16,475원 = 659만원 × 0.25%p. 이 상자는 광고 위라 더 길어지면 안 된다 */}
        <section className="my-6 p-5 sm:p-6 rounded-2xl bg-electric-5 border border-electric-20">
          <p className="text-xs font-bold text-electric uppercase tracking-wider mb-2">
            1월 급여명세서 체크
          </p>
          <h2 className="text-lg font-black text-navy dark:text-canvas-50 mb-2">
            1월 월급에서 국민연금 공제액이 늘었다면 — 보험료율이 올랐기 때문입니다
          </h2>
          <p className="text-sm leading-7 text-muted-blue dark:text-canvas-300">
            2027년 1월 1일부터 국민연금{" "}
            <strong className="text-navy dark:text-canvas-50">보험료율이 9.5%에서 10%로</strong>{" "}
            올랐습니다. 직장인은 절반인 5%를 냅니다(2026년 4.75%). 월급이 300만원이면{" "}
            <strong className="text-navy dark:text-canvas-50">월 7,500원</strong>, 기준소득월액 상한인
            659만원 이상이면 월 16,475원을 더 냅니다. 상한 659만원과 하한 41만원은 2027년 6월까지
            그대로이고, 7월에 새로 정합니다.{" "}
            <Link href="#july-pension-change" className="font-bold text-electric hover:underline">
              2026년 7월에 늘어난 이유·인상표 보기 ↓
            </Link>
          </p>
        </section>

        <NationalPensionClient />

        <CalcResultAd />

        <section className="my-10 prose prose-slate dark:prose-invert max-w-none text-[15px] leading-7 text-muted-blue dark:text-canvas-300">
          {/* 2026-07-16 — 7월 기준소득월액 상·하한 재산정 상세 (복지부 고시 7/1 시행) */}
          <h2
            id="july-pension-change"
            className="scroll-mt-24 text-xl font-black text-navy dark:text-canvas-50"
          >
            7월 급여명세서에서 국민연금 공제액이 늘어난 이유
          </h2>
          <p>
            매년 7월 1일은 국민연금 <strong>기준소득월액 상·하한이 재산정</strong>되는 날입니다.
            보건복지부 고시에 따라 2026년 7월 1일부터 상한이 월 637만원에서{" "}
            <strong>659만원</strong>으로, 하한이 월 40만원에서 <strong>41만원</strong>으로
            인상됐습니다(적용기간 2026년 7월~2027년 6월). 국민연금 보험료는 실제 월급 그대로가
            아니라 이 기준소득월액에 요율을 곱해 계산하므로, 상한이 오르면 그동안 상한에
            묶여 있던 고소득 가입자의 보험료가 올라갑니다.
          </p>
          <div className="overflow-x-auto my-4">
            <table className="ms-tight-table w-full text-sm border border-canvas-200 dark:border-canvas-700">
              <thead className="bg-canvas-50 dark:bg-canvas-800 font-bold">
                <tr>
                  <th scope="col" className="px-3 py-2 text-left">구분</th>
                  <th scope="col" className="px-3 py-2 text-right">2026년 6월까지</th>
                  <th scope="col" className="px-3 py-2 text-right">2026년 하반기</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-canvas-100 dark:border-canvas-700">
                  <td className="px-3 py-2">기준소득월액 상한</td>
                  <td className="px-3 py-2 text-right">월 637만원</td>
                  <td className="px-3 py-2 text-right font-bold">월 659만원</td>
                </tr>
                <tr className="border-t border-canvas-100 dark:border-canvas-700">
                  <td className="px-3 py-2">기준소득월액 하한</td>
                  <td className="px-3 py-2 text-right">월 40만원</td>
                  <td className="px-3 py-2 text-right font-bold">월 41만원</td>
                </tr>
                <tr className="border-t border-canvas-100 dark:border-canvas-700">
                  <td className="px-3 py-2">최고 보험료 (총액, 9.5%)</td>
                  <td className="px-3 py-2 text-right">월 605,150원</td>
                  <td className="px-3 py-2 text-right font-bold">월 626,050원 (+20,900원)</td>
                </tr>
                <tr className="border-t border-canvas-100 dark:border-canvas-700">
                  <td className="px-3 py-2">직장가입자 본인부담 최고</td>
                  <td className="px-3 py-2 text-right">월 302,575원</td>
                  <td className="px-3 py-2 text-right font-bold">월 313,025원 (약 +10,450원)</td>
                </tr>
              </tbody>
            </table>
          </div>
          <ul>
            <li>
              <strong>월소득 659만원 이상</strong>: 본인부담 국민연금이 월 약 10,450원 인상 —
              회사도 같은 금액을 분담해 총 +20,900원
            </li>
            <li>
              <strong>월소득 637만~659만원</strong>: 기존에는 상한(637만원)까지만 부과됐지만 이제
              본인 소득까지 부과 기준이 올라가, 초과분만큼 본인부담이 0~10,450원 사이에서 인상
            </li>
            <li>
              <strong>월소득 41만~637만원 (전체 가입자의 약 86%)</strong>: 이번 상·하한 조정의
              직접 영향 없음. 단, 7월은 전년도 소득총액을 기준으로 개인별 기준소득월액도 정기
              재산정되는 달이라, 전년에 연봉이 올랐다면 이 구간이어도 공제액이 함께 늘 수 있습니다
            </li>
          </ul>
          <div className="my-4 p-4 rounded-2xl bg-canvas-50 dark:bg-canvas-800 border border-canvas-200 dark:border-canvas-700 text-sm">
            <p className="font-bold text-navy dark:text-canvas-50 mb-1">
              “7월 건강보험 정산”이 아닙니다
            </p>
            <p className="text-muted-blue dark:text-canvas-300">
              직장가입자 건강보험료 연말정산은 매년 <strong>4월분 보험료</strong>에 반영되는 별개
              제도입니다. 7월 공제액 변화의 원인은 국민연금 기준소득월액 재산정입니다. 건보료
              정산이 궁금하다면{" "}
              <Link href="/health-insurance-2026" className="font-bold text-electric hover:underline">
                건강보험료 연말정산 가이드
              </Link>
              를 참고하세요.
            </p>
          </div>
          <p>
            더 낸 보험료가 사라지는 것은 아닙니다. 연금액을 산정할 때도 같은 기준소득월액을 쓰기
            때문에, 상한 인상으로 보험료 산정 기준이 오르면 노후에 받을 연금액 산정에도
            반영됩니다. 위 계산기에서 평균 월소득을 조정해 직접 확인해 보세요. 참고로 이번 7월
            변화와 별개로, 보험료율 자체도 2026년부터 매년 0.5%p씩 인상되어 2033년 13%에 도달하는
            법정 일정이 진행 중입니다(2027년 적용 10%).
          </p>

          {/* 7월 상한 인상 섹션·연금 기본 섹션 경계 광고 — 전면 최적화 (운영자 지시 2026-09-02) */}
          <GuideMidAd />

          <h2 className="text-xl font-black text-navy dark:text-canvas-50 mt-10">
            국민연금 = &quot;최소 10년 가입 → 만 65세부터 평생 지급&quot;
          </h2>
          <p>
            국민연금은 최소 10년(120개월) 이상 가입한 사람이 노령연금 수급 연령에 도달하면 평생 매월
            지급받는 공적 연금입니다. 가입기간이 길수록, 소득이 높을수록 연금액이 커집니다.
          </p>

          <h2 className="text-xl font-black text-navy dark:text-canvas-50 mt-10">
            가입기간별 소득대체율 (40년 기준 43%, 2027년 적용)
          </h2>
          <ul>
            <li><strong>40년 가입</strong>: 평균소득의 약 43% (예: 평균 400만원 → 월 172만원)</li>
            <li><strong>30년 가입</strong>: 평균소득의 약 32.25% (예: 평균 400만원 → 월 129만원)</li>
            <li><strong>20년 가입</strong>: 평균소득의 약 21.5% (예: 평균 400만원 → 월 86만원)</li>
            <li><strong>10년 가입</strong>: 평균소득의 약 10.75% (예: 평균 400만원 → 월 43만원)</li>
            <li><strong>10년 미만</strong>: 반환일시금 (납입금 + 이자)으로 종결</li>
          </ul>
          <p className="text-sm">
            ※ 연도별 소득대체율은 단계적으로 조정되지만, 본 페이지는 40년 전 기간에 2027년
            소득대체율 43%를 동일 적용한 단순화 추정입니다.
          </p>

          <h2 className="text-xl font-black text-navy dark:text-canvas-50 mt-10">
            노령연금 수급 연령 (출생연도별)
          </h2>
          <ul>
            <li>1953~1956년생: 만 61세</li>
            <li>1957~1960년생: 만 62세</li>
            <li>1961~1964년생: 만 63세</li>
            <li>1965~1968년생: 만 64세</li>
            <li><strong>1969년 이후</strong>: 만 65세</li>
          </ul>
          <p>
            본인 수급개시연령 5년 전부터(1969년생 이후 만 60세) <strong>조기노령연금</strong> 신청 가능하나 1년 조기 수령마다 6% 감액 (평생).
            반대로 수급 시기를 늦추는 <strong>연기연금</strong>은 1년 연기마다 7.2% 증액 (최대 5년).
          </p>

          <h2 className="text-xl font-black text-navy dark:text-canvas-50 mt-10">
            국민연금 수령액 늘리는 5가지 전략
          </h2>
          <ol>
            <li><strong>임의계속가입</strong>: 만 60세 이후에도 최대 5년 추가 가입으로 가입기간 늘리기</li>
            <li><strong>연기연금 활용</strong>: 만 65세 도달 후 1년 연기마다 7.2% 증액 (5년 연기 시 +36%)</li>
            <li><strong>추후납부</strong>: 휴직·실직 등으로 못 낸 보험료를 나중에 일괄 납입 (최대 10년치)</li>
            <li><strong>임의가입 활용</strong>: 전업주부·학생도 가입해 가입기간 확보</li>
            <li><strong>건강 관리</strong>: 평생 지급이라 오래 살수록 누적 수령액 ↑ (65세 남성 기대여명 약 19년 — 약 84세, 90세까지 생존 시 25년 수령)</li>
          </ol>
        </section>

        <InArticleAd />

        <section className="my-10">
          <h2 className="text-xl font-black text-navy dark:text-canvas-50 mb-5">자주 묻는 질문</h2>
          <div className="space-y-4">
            {FAQS.map((faq, i) => (
              <details key={i} className="group p-5 bg-white dark:bg-canvas-900 rounded-2xl border border-canvas-200 dark:border-canvas-700">
                <summary className="flex items-center justify-between cursor-pointer text-sm font-bold text-navy dark:text-canvas-50">
                  Q. {faq.q}
                </summary>
                <p className="faq-answer mt-3 text-sm leading-7 text-muted-blue dark:text-canvas-300">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>

        <CoupangBanner responsive={{ mobile: "mobile-banner", desktop: "leaderboard" }} />

        {/* 14차 — RelatedCalculators 추가 (dead-end 차단) */}
        <RelatedCalculators currentPath="/national-pension-estimate-2026" title="국민연금과 함께 보면 좋은 도구" />

        {/* 14차 — ShareButtons (공유 유입) */}
        <div className="my-8">
          <ShareButtons title="2027 국민연금 예상수령액" description="가입기간·소득별 월 노령연금 추정" />
        </div>

        <section className="my-10">
          <h2 className="text-lg font-black text-navy dark:text-canvas-50 mb-4">함께 보면 좋은 계산기</h2>
          <div className="grid grid-cols-2 gap-3">
            <Link href="/tools/finance/irp" className="block p-4 rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-700 hover:border-electric transition-colors">
              <p className="text-sm font-bold text-navy dark:text-canvas-50 mb-1">IRP·연금저축 세액공제</p>
              <p className="text-xs text-muted-blue dark:text-canvas-300">노후 + 세액공제 일석이조</p>
            </Link>
            <Link href="/fire-calculator" className="block p-4 rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-700 hover:border-electric transition-colors">
              <p className="text-sm font-bold text-navy dark:text-canvas-50 mb-1">FIRE 조기은퇴 계산기</p>
              <p className="text-xs text-muted-blue dark:text-canvas-300">경제적 자유 도달 시뮬</p>
            </Link>
            <Link href="/tools/finance/severance" className="block p-4 rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-700 hover:border-electric transition-colors">
              <p className="text-sm font-bold text-navy dark:text-canvas-50 mb-1">퇴직금 계산기</p>
              <p className="text-xs text-muted-blue dark:text-canvas-300">근속·평균임금별 산정</p>
            </Link>
            <Link href="/health-insurance-fee-2026" className="block p-4 rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-700 hover:border-electric transition-colors">
              <p className="text-sm font-bold text-navy dark:text-canvas-50 mb-1">건강보험료 계산기</p>
              <p className="text-xs text-muted-blue dark:text-canvas-300">직장·지역 가입자별</p>
            </Link>
          </div>
        </section>

        {/* 본문 끝 관련콘텐츠형 광고 — 관련 링크 직후, 전면 최적화 (운영자 지시 2026-09-02) */}
        <div className="my-10">
          <MultiplexAd />
        </div>

        {/* 2027 보험료율 안내 한 줄 — 마지막 광고(MultiplexAd) 아래 맨 끝(운영자 결정 2번, 2026-11-15 SEASONB ideas[5]).
            근거: 국민연금법 부칙 <법률 제20903호, 2025. 4. 2.> 제4조 — 사업장가입자 기여금·부담금 2027년 각각 1만분의 500,
            지역·임의·임의계속가입자 1천분의 100 (국가법령정보센터 현행 조문 2026-11-15 확인). */}
        <p className="my-8 text-sm leading-7 text-muted-blue dark:text-canvas-300">
          2027년 1월부터 국민연금 보험료율은 9.5%에서 10%(직장가입자 본인 4.75% → 5%)로 올랐습니다(국민연금법
          부칙 제4조, 법률 제20903호). 월급별 공제액은{" "}
          <Link href="/social-insurance-rates-2027" className="font-bold text-electric hover:underline">
            2027 4대보험 요율표
          </Link>
          에서 확인하세요. 상한 659만원 기준 본인부담 최고액은 월 313,025원에서 329,500원으로 늘었으며, 내 월급의 인상액은{" "}
          <Link href="/calc/pension-hike-2027" className="font-bold text-electric hover:underline">
            국민연금 인상 계산기
          </Link>
          로 계산할 수 있습니다.
        </p>
      </div>
    </main>
  );
}
