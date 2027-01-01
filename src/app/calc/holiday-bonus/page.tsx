// /calc/holiday-bonus — 명절 상여금 세금 계산기 (시즌: 1~2월 설/9월 추석)

import Art from "@/components/art/Art";
import type { Metadata } from "next";
import { buildToolMetadata } from "@/lib/seo";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import {
  softwareApplicationLd,
  autoBreadcrumbLd,
  faqLd,
} from "@/lib/structuredData";
import JsonLd from "@/components/JsonLd";
import FavoritesButton from "@/components/FavoritesButton";
import RelatedCalculators from "@/components/RelatedCalculators";
import { GuideMidAd, InArticleAd } from "@/components/AdPlacement";
import { Sparkles, Info } from "lucide-react";
import HolidayBonusClient from "./Client";
import { staticRouteLastModified } from "@/app/sitemap";
import { computeOrdinaryWage } from "@/lib/ordinaryWage";

// 통상임금 답의 보기: 월 기본급 300만원, 설·추석에 기본급의 50%씩(한 해 300만원) — /calc/ordinary-wage 와 같은 엔진
const overtimeHour = (annualBonus: number) => computeOrdinaryWage({ monthlyBase: 3_000_000, monthlyFixedAllowance: 0, annualBonus }).overtimeHourly;
const OVERTIME_WITHOUT = overtimeHour(0);
const OVERTIME_WITH = overtimeHour(3_000_000);
const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;

const FAQ_ITEMS = [
  // 2026-12-27: 여름휴가비 두 질문과 일용직 세금 질문을 마지막 광고 아래 글로 옮기고, 그 자리에 사람들이 가장 많이 치는 세 가지(지급일, 받고 퇴사, 통상임금)를 넣었다.
  //   질문 줄은 종전보다 길지 않다(y27SeollalBonus.test.ts). 근거: 대법원 2025-01-23 2019다204876(재직 조건은 원칙적으로 유효), 2024-12-19 전원합의체
  //   2020다247190·2023다302838(통상임금), 공무원수당 등에 관한 규정 제18조의3(설 앞뒤 15일, 기준일은 설날),
  //   근로기준법 제18조 제3항(주 15시간 미만은 공휴일 유급과 휴일 가산이 없다). 자세한 글과 출처는 calc-articles/holiday-bonus.tsx.
  {
    question: "설 상여금은 언제 들어오나요?",
    answer:
      "회사 규정에 적힌 날입니다. 법으로 정한 날은 없습니다. '설 전에 준다'고 적힌 회사라면 연휴 전 마지막 평일인 2027년 2월 5일(금)까지입니다. 공무원과 교사의 명절휴가비는 월급날이나 1월 23일~2월 22일 사이에 기관장이 정한 날에 나오고, 1월에 임용됐어도 전액입니다.",
  },
  {
    question: "명절 상여금 받고 퇴사하면 돌려줘야 하나요?",
    answer:
      "아니요. 규정에 적힌 기준일(지급일 또는 설날)에 재직 중이었다면 그 뒤에 그만둬도 돌려줄 필요가 없습니다. 그 전에 그만두면 못 받거나, 미리 받은 돈을 돌려줘야 할 수 있습니다. 대법원은 이런 재직 조건이 원칙적으로 유효하다고 봅니다(2019다204876). 규정별 표는 이 페이지 아래에 있습니다.",
  },
  {
    question: "명절 상여금도 통상임금인가요?",
    answer: `네. 일한 대가로 정해진 때마다 대상 직원 모두에게 주는 명절 상여금이면 '재직자만' 같은 조건이 붙어도 통상임금입니다(대법원 2024년 12월 19일). 월 기본급 300만원인 사람이 설과 추석에 50%씩 받는다면 연장근로 한 시간 수당이 ${won(OVERTIME_WITHOUT)}에서 ${won(OVERTIME_WITH)}으로 오릅니다.`,
  },
  {
    question: "설 상여금, 안 주면 위법인가요?",
    answer:
      "규정이나 굳어진 관행이 있으면 위법이고, 둘 다 없으면 아닙니다. 근로기준법에 상여금을 주라는 조항은 없습니다. 취업규칙, 단체협약, 근로계약에 시기와 금액이 적혀 있거나 모든 직원에게 해마다 같은 방식으로 줘 온 돈이면 임금이므로 청구할 수 있습니다.",
  },
  {
    question: "명절 상여금에도 세금이 붙나요?",
    answer:
      // 2026-11-18 N2-calc-17 calc-02-F13: 정기·비정기 구분은 4대보험 부과와 무관 — 닫힌 FAQ(JSON-LD 같은 문장).
      // 펼치면 calc/layout 광고 위라 종전 답보다 넓지 않게('과세되는'·'모두' 생략, 줄 모형 0폭).
      "네, 명절 상여금(설·추석 보너스)도 근로소득에 포함되어 소득세와 4대보험이 부과됩니다. 정기 상여든 비정기 격려금이든 과세 근로소득이면 소득세와 4대보험 보수에 포함됩니다(국민연금법 시행령 제3조, 국민건강보험법 제70조).",
  },
  {
    question: "명절 상여금이 비과세 처리되는 경우가 있나요?",
    answer:
      // SE-07(1) 2026-10-22: 법률명 오기 → 소득세법. 현물 선물 비과세 문장은 근거 없음 — 비과세 근로소득은
      // 소득세법 제12조 제3호 열거분뿐이고 명절 상여·선물은 없다(제20조 제1항 제1호 상여). 닫힌 FAQ, 높이 0.
      // 2026-11-02 RL-05 재확인: 조세특례제한법에도 비과세 특례(예: 제16조의2 벤처기업 주식매수선택권 행사이익)가 있어
      // 제12조 열거분만 비과세라는 단정은 지나치다 — '제12조 등 법에 열거된 항목뿐'으로 좁힌다(명절 상여가 목록에 없다는 결론은 같다).
      "명절 상여금이나 떡값에 따로 정해진 비과세 한도는 없습니다. 비과세 근로소득은 소득세법 제12조 등 법에 열거된 항목뿐이고 명절 상여는 그 목록에 없어, 현금뿐 아니라 상품권·현물 선물로 받아도 근로의 대가인 상여(소득세법 제20조)로 근로소득에 포함됩니다.",
  },
  {
    question: "설 연휴에 일하면 수당은 얼마인가요?",
    answer:
      "2027년 최저시급 10,700원으로 8시간 일하면 5인 이상 사업장의 시급제는 하루 214,000원, 월급제는 월급과 별도로 128,400원입니다. 5인 미만 사업장에서 일하거나 주 15시간 미만으로 일하기로 한 사람은 일한 시간만큼인 85,600원입니다. 토요일인 2월 6일을 원래 무급으로 쉬는 회사에서는 시급제도 128,400원입니다.",
  },
];

export const metadata: Metadata = buildToolMetadata({
  name: "명절·휴가비 상여금 세금 계산기",
  // 2026-12-25 SEARCHINTENT-08: '설 상여금' 검색어가 제목 앞에 오게 직접 넘긴다. 공유 이미지는 name 을 쓰므로 그대로다.
  // 2026-12-27: 구글 제안어 '설 상여금'의 첫 말이 '지급일'이고 '받고 퇴사'도 있어 뒷말을 바꿨다(종전 '안 줄 때, 연휴 수당'보다 좁다 — 19.87 → 19.37em).
  title: "2027 설 상여금 세후 금액표 — 지급일, 받고 퇴사",
  tagline: "설·추석 보너스와 여름휴가비 실수령액",
  description:
    "설 상여금 30만~200만원을 연봉 3,000만~6,000만원에서 받으면 세후 얼마인지 표로 보입니다. 지급일과 지급 기준, 받고 퇴사할 때, 안 줄 때, 통상임금 여부, 2027년 2월 6~9일 근무 수당도 답합니다.",
  path: "/calc/holiday-bonus",
  keywords: [
    "명절 상여금",
    "설 상여금",
    "설 보너스",
    "명절 상여금 받고 퇴사",
    "명절 상여금 통상임금",
    "설 상여금 지급일",
    "명절 상여금 지급 기준",
    "추석 보너스",
    "명절 상여 세금",
    "명절 보너스 실수령",
    "설날 보너스 세금",
    "여름휴가비",
    "하계휴가비",
    "휴가비 세금",
    "휴가비 지급 의무",
  ],
});

export default function HolidayBonusPage() {
  return (
    <>
      <JsonLd
        data={[
          softwareApplicationLd({
            name: "명절 상여금 세금 계산기",
            description: "설·추석 명절 보너스 실수령액과 세금을 자동 계산합니다.",
            url: "/calc/holiday-bonus",
            dateModified: staticRouteLastModified("/calc/holiday-bonus"),
          }),
          autoBreadcrumbLd("/calc/holiday-bonus", { leafName: "명절 상여금 세금 계산기" }),
          faqLd(FAQ_ITEMS),
        ]}
      />

      <main className="min-h-screen pb-32 pt-24 px-4 font-sans bg-canvas dark:bg-canvas-950">
        <div className="max-w-3xl mx-auto">
          <header data-ms-enter="each" className="text-center mb-10">
            <div className="relative">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest mb-5 bg-electric-10 text-electric border border-electric-30">
                <Sparkles size={12} /> 설·추석 시즌
              </div>
              <FavoritesButton variant="icon" className="absolute -top-1 right-0 border border-canvas bg-white shadow" />
              <Art name="pouch" big auto tap className="ms-art-badge ms-art-wide" />
            </div>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight mb-3 text-navy dark:text-canvas-50" style={{ letterSpacing: "-0.04em" }}>
              명절 상여금 세금 계산기
            </h1>
            <p className="text-lg font-medium text-muted-blue dark:text-canvas-300">
              설·추석 보너스 <strong className="text-electric">실수령액 즉시 계산</strong>
            </p>
          </header>

          <HolidayBonusClient />

          <article className="prose prose-sm sm:prose-base dark:prose-invert max-w-none mb-10 mt-10">
            <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mt-8 mb-4">
              설 상여금 세후 금액표
            </h2>
            {/* 표 높이는 종전 목록(다섯 줄) 이하 — 줄 간격을 줄이고 세 줄만 둔다. 30만원 줄은 마지막 광고 아래 글에 있다 */}
            <table className="ms-tight-table my-4 w-full text-sm tabular-nums [&_td]:py-1 [&_th]:pb-1">
              <thead>
                <tr>
                  <th>상여금</th>
                  <th>연봉 3,000만</th>
                  <th>연봉 4,000만</th>
                  <th>연봉 5,000만</th>
                  <th>연봉 6,000만</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>50만원</td><td>42.2만</td><td>38.3만</td><td>37.9만</td><td>37.9만</td></tr>
                <tr><td>100만원</td><td>84.3만</td><td>76.7만</td><td>75.9만</td><td>75.9만</td></tr>
                <tr><td>200만원</td><td>168.1만</td><td>153.3만</td><td>151.8만</td><td>151.8만</td></tr>
              </tbody>
            </table>

            {/* 본문 중간 광고 */}
            <GuideMidAd />

            <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mt-8 mb-4">
              무엇을 떼나
            </h2>
            {/* 2026-11-18 N2-calc-17 calc-02-F13: 정기·비정기 구분 없이 과세 근로소득이면 4대보험 보수에 들어간다
                (국민연금법 시행령 제3조 — 소득세법 제20조 근로소득 − 비과세, 국민건강보험법 제70조·시행령 제33조 — 보수에 상여 포함).
                비정기 격려금이면 연금이 빠질 수 있다던 종전 문장은 틀렸다. InArticleAd 위 — 종전 문단보다 모든 폭에서 줄 수가 같거나 적다. */}
            <p className="text-muted-blue dark:text-canvas-300 leading-relaxed">
              2027년 요율, 본인 1명 기준입니다. 상여금은 연봉에 더해 소득세를 매기고 국민연금(연봉 7,908만원까지)·건강보험·고용보험료를 뺍니다. <strong>정기 상여금</strong>이든 <strong>비정기 격려금</strong>이든 같습니다.
            </p>
          </article>

          {/* 본문-FAQ 사이 광고 */}
          <InArticleAd />

          <section className="mb-10">
            <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mb-5">자주 묻는 질문</h2>
            <div className="space-y-3">
              {FAQ_ITEMS.map((item, idx) => (
                <details key={idx} className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-5 group">
                  <summary className="cursor-pointer font-bold text-navy dark:text-canvas-50 flex items-center justify-between">
                    {item.question}
                    <span className="text-electric group-open:rotate-180 transition-transform">▾</span>
                  </summary>
                  <p className="mt-3 text-muted-blue dark:text-canvas-300 leading-relaxed text-sm">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>

          <div className="rounded-2xl p-5 mb-8 flex gap-3 bg-electric-5 border border-electric-20">
            <Info size={18} className="text-electric flex-shrink-0 mt-1" />
            <p className="text-xs text-muted-blue dark:text-canvas-300 leading-relaxed">
              본 계산은 단일 직장 근로자 기준 {CURRENT_RATES_YEAR}년 세법으로 추정한 값입니다. 부양가족·비과세 항목 등에
              따라 실제 금액은 다를 수 있습니다.
            </p>
          </div>

          <RelatedCalculators currentPath="/calc/holiday-bonus" />
        </div>
      </main>
    </>
  );
}
