// /calc/holiday-bonus — 명절 상여금 세금 계산기 (시즌: 1~2월 설/9월 추석)

import type { Metadata } from "next";
import { buildToolMetadata } from "@/lib/seo";
import { CURRENT_RATES_YEAR, CURRENT_RATE_LABELS } from "@/config/currentRates";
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
import { calcBonusNet } from "@/lib/bonusTaxCalc";
import { computeOrdinaryWage } from "@/lib/ordinaryWage";

// 2026-11-18 N2-calc-17 calc-02-F16: FAQ 3 예시의 4대보험 금액은 계산기와 같은 엔진·현행 요율 포인터에서 만든다
// (오늘 97,174원 -> 약 9.7만원, 2027 요율로 바뀌면 약 10.0만원). 소득세·실수령 예시는 2027 요율에서도 같은 반올림값이다.
const FAQ_EXAMPLE = calcBonusNet(24_000_000, 1_000_000);
const HOLIDAY_FAQ_INSURANCE_MAN = ((FAQ_EXAMPLE.pensionDelta + FAQ_EXAMPLE.healthDelta + FAQ_EXAMPLE.empInsDelta) / 10_000).toFixed(1);

// 통상임금 답의 보기: 월 기본급 300만원, 설·추석에 기본급의 50%씩(한 해 300만원) — /calc/ordinary-wage 와 같은 엔진
const overtimeHour = (annualBonus: number) => computeOrdinaryWage({ monthlyBase: 3_000_000, monthlyFixedAllowance: 0, annualBonus }).overtimeHourly;
const OVERTIME_WITHOUT = overtimeHour(0);
const OVERTIME_WITH = overtimeHour(3_000_000);
const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;

const FAQ_ITEMS = [
  {
    question: "명절 상여금에도 세금이 붙나요?",
    answer:
      // 2026-11-18 N2-calc-17 calc-02-F13: 정기·비정기 구분은 4대보험 부과와 무관 — 닫힌 FAQ(JSON-LD 같은 문장).
      // 펼치면 calc/layout 광고 위라 종전 답보다 넓지 않게('과세되는'·'모두' 생략, 줄 모형 0폭).
      "네, 명절 상여금(설·추석 보너스)도 근로소득에 포함되어 소득세와 4대보험이 부과됩니다. 정기 상여든 비정기 격려금이든 과세 근로소득이면 소득세와 4대보험 보수에 포함됩니다(국민연금법 시행령 제3조, 국민건강보험법 제70조).",
  },
  // 2026-12-27: 여름휴가비 두 질문을 마지막 광고 아래 글로 옮기고 그 자리에 사람들이 치는 두 질문을 넣었다(줄 수는 종전 이하 — y27SeollalBonus.test.ts).
  // 대법원 2025-01-23 2019다204876(재직 조건은 원칙적으로 유효), 2024-12-19 전원합의체 2020다247190·2023다302838(통상임금). 자세한 글과 출처는 calc-articles/holiday-bonus.tsx.
  {
    question: "명절 상여금 받고 퇴사하면 돌려줘야 하나요?",
    answer:
      "아니요. 규정에 따라 지급일에 받은 상여금이면 그 뒤에 그만둬도 돌려줄 필요가 없습니다. 지급일 전에 그만두면 못 받을 수 있습니다. 대법원은 '지급일 재직자에게만 준다'는 조건이 원칙적으로 유효하다고 봅니다(2019다204876). 규정별 결과는 이 페이지 맨 아래 표에 있습니다.",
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
    question: "설 연휴에 일하면 수당은 얼마인가요?",
    answer:
      "2027년 최저시급 10,700원으로 8시간 일하면 5인 이상 사업장의 시급제는 하루 214,000원, 월급제는 월급과 별도로 128,400원입니다. 5인 미만은 일한 시간만큼인 85,600원이고, 2월 7일이 주휴일이면 주휴수당은 따로입니다. 토요일인 2월 6일을 원래 무급으로 쉬는 회사에서는 시급제도 128,400원입니다.",
  },
  {
    question: "명절 상여금이 비과세 처리되는 경우가 있나요?",
    answer:
      // SE-07(1) 2026-10-22: 법률명 오기 → 소득세법. 현물 선물 비과세 문장은 근거 없음 — 비과세 근로소득은
      // 소득세법 제12조 제3호 열거분뿐이고 명절 상여·선물은 없다(제20조 제1항 제1호 상여). 닫힌 FAQ, 높이 0.
      // 2026-11-02 RL-05 재확인: 조세특례제한법에도 비과세 특례(예: 제16조의2 벤처기업 주식매수선택권 행사이익)가 있어
      // 제12조 열거분만 비과세라는 단정은 지나치다 — '제12조 등 법에 열거된 항목뿐'으로 좁힌다(명절 상여가 목록에 없다는 결론은 같다).
      "없습니다. 떡값이라는 이름으로 받아도 같습니다. 비과세 근로소득은 소득세법 제12조 등 법에 열거된 항목뿐이고 명절 상여는 그 목록에 없어, 현금뿐 아니라 상품권·현물 선물로 받아도 근로의 대가인 상여(소득세법 제20조)로 근로소득에 포함됩니다.",
  },
  {
    question: "비정규직·아르바이트도 명절 상여금에 세금이 붙나요?",
    answer:
      // SE-07(1) 2026-10-22: 일용근로소득 — 1일 15만원 공제(소득세법 제47조 제2항), 6% 뒤 55% 세액공제(제59조 제3항),
      // 원천징수세액 1천원 미만 소액부징수(제86조), 원천징수로 종결(분리과세). 국세청 일용근로소득 안내(mi=6584, cntntsId=7863).
      // 2026-11-02 RL-05 재확인: 같은 국세청 안내 — 소액부징수는 지급 건 기준이라 5일치 일당을 한 번에 주면 5일치 세액 합계로
      // 판단한다. 18만7천원 문장 뒤에 그 조건을 괄호로 붙인다.
      "네, 근로소득세는 근로 형태와 무관하게 부과됩니다. 일용직은 일당 15만원까지는 근로소득공제(소득세법 제47조 제2항)로 세금이 없고, 초과분에 6%를 곱한 뒤 55%를 세액공제(제59조 제3항)해 실제 2.7%(지방소득세 0.27% 별도)를 원천징수하며 분리과세로 끝납니다. 원천징수세액이 1천원 미만이면 떼지 않아(제86조) 일당 약 18만7천원 이하는 실제 원천징수가 없습니다(여러 날 일당을 한꺼번에 받으면 합친 세액으로 판단). 정규·계약직은 일반 근로소득과 동일하게 누진세율이 적용됩니다.",
  },
];

export const metadata: Metadata = buildToolMetadata({
  name: "명절·휴가비 상여금 세금 계산기",
  // 2026-12-25 SEARCHINTENT-08: '설 상여금' 검색어가 제목 앞에 오게 직접 넘긴다. 공유 이미지는 name 을 쓰므로 그대로다.
  // 2026-12-27: 구글 제안어 '설 상여금'의 첫 말이 '지급일'이고 '받고 퇴사'도 있어 뒷말을 바꿨다(종전 '안 줄 때, 연휴 수당'보다 좁다 — 19.87 → 19.37em).
  title: "2027 설 상여금 세후 금액표 — 지급일, 받고 퇴사",
  tagline: "설·추석 보너스와 여름휴가비 실수령액",
  description:
    "설 상여금 30만~200만원을 연봉 3,000만~6,000만원에서 받으면 세후 얼마인지 표로 보입니다. 지급일과 지급 기준, 받고 퇴사하면 돌려줘야 하는지, 통상임금인지, 회사가 안 줄 때, 2027년 2월 6~9일 근무 수당까지 답합니다.",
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
          <header className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest mb-5 bg-electric-10 text-electric border border-electric-30">
              <Sparkles size={12} /> 설·추석 시즌
            </div>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight mb-3 text-navy dark:text-canvas-50" style={{ letterSpacing: "-0.04em" }}>
              명절 상여금 세금 계산기
            </h1>
            <p className="text-lg font-medium text-muted-blue dark:text-canvas-300">
              설·추석 보너스 <strong className="text-electric">실수령액 즉시 계산</strong>
            </p>
            <div className="mt-4 flex justify-center"><FavoritesButton /></div>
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
                <tr><td>50만원</td><td>42.2만</td><td>38.4만</td><td>38.0만</td><td>38.0만</td></tr>
                <tr><td>100만원</td><td>84.4만</td><td>76.7만</td><td>76.0만</td><td>76.0만</td></tr>
                <tr><td>200만원</td><td>168.1만</td><td>153.5만</td><td>152.0만</td><td>152.0만</td></tr>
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
