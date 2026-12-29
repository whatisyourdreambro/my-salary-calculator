// /calc/pension-hike-2027 — 국민연금 인상 월급 영향 계산기 (2026-08-30 신설, 성장 제안 ⑨)
// 2027-01-01 요율 총 9.5%→10.0%(근로자 4.75%→5.0%) 법정 확정 이벤트 대응.
// ★ 갱신 체크포인트: 2027-07 기준소득월액 상·하한 재조정(통상 3월 고시) 반영,
//   2028-01 요율 10.5% 인상 시 연도 상수 갱신(매년 +0.5%p, 2033년 13% 도달).

import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { buildPageMetadata } from "@/lib/seo";
import { softwareApplicationLd, autoBreadcrumbLd, faqLd } from "@/lib/structuredData";
import JsonLd from "@/components/JsonLd";
import RelatedCalculators from "@/components/RelatedCalculators";
import { GuideMidAd, InArticleAd } from "@/components/AdPlacement";
import { TrendingUp, Info } from "lucide-react";
import PensionHikeClient from "./Client";
import { staticRouteLastModified } from "@/app/sitemap";

// 2026-11-15 SEASONA(감사 calc ideas[1]): 첫 두 답에 2026~2033 연도별 요율과 월 보험료 예시를 이어 붙였다. 요율은 국민연금공단
// 연금보험료 안내(https://www.nps.or.kr/pnsinfo/ntpsklg/getOHAF0038M0.do — 2026년부터 매년 0.5%p씩 8년, 2033년부터 13%) 확인.
// 아래 목록은 기본 닫힘 details 라 닫힌 높이(GuideMidAd 위)는 그대로다. 숫자는 pensionHikeFaq1115.test.ts 가 기준소득월액 × 요율로 고정.
// 2026-11-15 리뷰: 상한 659만원은 2026-07-01~2027-06-30 적용(같은 NPS 안내 — 2026년 상반기 상한은 637만원)이라 '2026년 하반기'로 적고,
// 국민연금 용어대로 '사업장가입자'로 고쳤다(닫힌 FAQ 안 — 광고 위 높이 불변).
const FAQ_ITEMS = [
  {
    question: "국민연금 보험료가 왜 오르나요?",
    answer:
      "2025년 통과된 국민연금법 개정(연금개혁)으로 보험료율이 법에 명시된 스케줄대로 오릅니다. 2026년 총 9.5%(근로자 4.75%)에서 시작해 매년 1월 1일 0.5%포인트씩 인상되어 2033년 총 13%에 도달합니다. 2027년 1월 1일부터는 총 10.0%, 근로자 부담 5.0%가 적용됩니다. 연도별 총 보험료율(괄호는 사업장가입자 근로자 몫)은 2026년 9.5%(4.75%), 2027년 10.0%(5.0%), 2028년 10.5%(5.25%), 2029년 11.0%(5.5%), 2030년 11.5%(5.75%), 2031년 12.0%(6.0%), 2032년 12.5%(6.25%), 2033년 이후 13.0%(6.5%)입니다(국민연금공단 연금보험료 안내 기준).",
  },
  {
    question: "내 월급에서 실제로 얼마나 더 빠지나요?",
    answer:
      "같은 기준소득월액에 근로자 부담률 4.75%와 5.0%를 비교하면, 300만원에서 월 7,500원, 500만원에서 월 12,500원, 현재 상한 659만원에서 월 16,475원이 증가합니다. 이는 국민연금만의 차이이며 소득세·다른 보험료를 반영한 전체 실수령액 차이는 아닙니다. 12개월 환산액에는 2027년 7월 기준 변경을 반영하지 않습니다. 기준소득월액이 그대로라고 가정한 근로자 월 보험료는 300만원이면 2026년 142,500원, 2027년 150,000원, 2030년 172,500원, 2033년 195,000원이고, 500만원이면 237,500원, 250,000원, 287,500원, 325,000원입니다. 상한 659만원(2026년 7월~2027년 6월)이면 2026년 하반기 313,025원, 2027년 상반기 329,500원이며, 상한은 매년 7월 다시 정해집니다.",
  },
  {
    question: "기준소득월액 상한·하한이 무엇인가요?",
    answer:
      "연금보험료를 매기는 기준소득월액의 범위입니다. 2026년 7월부터 2027년 6월까지는 상한 659만원·하한 41만원이 적용됩니다. 신고한 소득월액의 천 원 미만을 버리고 이 범위를 적용합니다. 매년 7월 조정될 수 있으나 2027년 7월 이후의 값은 이 계산에 반영하지 않았습니다.",
  },
  {
    question: "회사도 같이 더 내나요?",
    answer:
      "네. 직장가입자의 연금보험료는 근로자와 회사가 절반씩 부담합니다. 2027년 총 보험료율 10.0% 중 근로자 5.0%, 회사 5.0%입니다. 지역가입자(자영업자 등)는 전액 본인이 부담하므로 인상 폭이 두 배로 체감됩니다.",
  },
  {
    question: "더 내는 만큼 연금도 더 받나요?",
    answer:
      "보험료 증가분과 수령액 증가분이 일대일로 대응하지는 않습니다. 이 계산기는 납부 보험료의 차이만 비교하며, 노후 수령액은 가입기간·소득 이력·적용 제도에 따라 별도로 확인해야 합니다. 실제 가입 기록을 반영한 예상연금은 국민연금공단에서 확인하세요.",
  },
];

// 제목: 공용 buildToolMetadata 는 '{이름} 2026 — {태그라인}' 고정이라 '국민연금 인상 계산기 2026 — 2027년 요율 10%' 처럼
// 연도가 충돌했다(2026-10-05 감사 code4-01). 이 쪽만 buildPageMetadata 로 제목을 직접 준다 — 설명·주소·키워드·OG 이미지
// (type=tool&name=국민연금 인상 계산기)는 종전과 같다. 문서상 승인 경로: docs/drafts/health-premium-hike-2027-shell.md 의 P-6 메모.
const TOOL_NAME = "국민연금 인상 계산기";
export const metadata: Metadata = buildPageMetadata({
  title: `${TOOL_NAME} 2027 — 요율 10%, 월급에서 얼마나 더 빠지나`,
  ogImage: `/api/og?type=tool&name=${encodeURIComponent(TOOL_NAME)}`,
  description:
    "2027년 국민연금 보험료율 총 10.0%(근로자 5.0%). 같은 기준소득월액에서 2026·2027 요율의 월 차이와 12개월 환산액을 비교합니다. 2027년 7월 기준 변경과 전체 실수령액은 반영하지 않습니다.",
  path: "/calc/pension-hike-2027",
  keywords: ["국민연금 인상", "국민연금 요율 2027", "연금보험료 인상", "국민연금 10%", "연금개혁 보험료"],
});

export default function PensionHike2027Page() {
  return (
    <>
      <JsonLd
        data={[
          softwareApplicationLd({
            name: "국민연금 인상 계산기",
            description: "2027년 연금 요율 인상으로 월급에서 더 빠지는 금액을 자동 계산합니다.",
            url: "/calc/pension-hike-2027",
            dateModified: staticRouteLastModified("/calc/pension-hike-2027"),
          }),
          autoBreadcrumbLd("/calc/pension-hike-2027", { leafName: "국민연금 인상 계산기" }),
          faqLd(FAQ_ITEMS),
        ]}
      />
      <main className="min-h-screen pb-32 pt-24 px-4 font-sans bg-canvas dark:bg-canvas-950">
        <div className="max-w-3xl mx-auto">
          <header data-ms-enter="each" className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest mb-5 bg-electric-10 text-electric border border-electric-30">
              <TrendingUp size={12} /> 2027-01-01 시행 확정
            </div>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight mb-3 text-navy dark:text-canvas-50" style={{ letterSpacing: "-0.04em" }}>
              국민연금 인상 계산기
            </h1>
            <p className="text-lg font-medium text-muted-blue dark:text-canvas-300">
              요율 9.5% → <strong className="text-electric">10.0%</strong> — 내 월급에서 얼마나 더 빠지나
            </p>
          </header>

          <PensionHikeClient />

          <article className="prose prose-sm sm:prose-base dark:prose-invert max-w-none mb-10 mt-10">
            <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mt-8 mb-4">2027년 국민연금, 무엇이 바뀌나</h2>
            <p className="text-muted-blue dark:text-canvas-300 leading-relaxed">
              2025년 연금개혁으로 국민연금 보험료율이 <strong>법정 스케줄</strong>에 따라
              오릅니다: 2026년 총 9.5% → 2027년 10.0% → 매년 0.5%p씩 → 2033년 13%. 직장가입자는
              회사와 절반씩 부담하므로 근로자 몫은 2027년부터 <strong>월 소득의 5.0%</strong>입니다.
              보험료를 매기는 기준소득월액은 상한 659만원·하한 41만원(2027년 6월까지)이며,
              매년 7월 재조정됩니다.
            </p>
            <ul className="space-y-2 text-muted-blue dark:text-canvas-300">
              <li>기준소득월액 300만원: 월 +7,500원 (같은 조건 12개월이면 +9만원)</li>
              <li>기준소득월액 500만원: 월 +12,500원 (같은 조건 12개월이면 +15만원)</li>
              <li>기준소득월액 659만원(현재 상한): 월 +16,475원 — 2027년 7월 이후 기준 미반영</li>
            </ul>
            <p className="text-muted-blue dark:text-canvas-300 leading-relaxed">
              2027년 기준 공제를 반영한 세후 월급은{" "}
              <Link href="/table/2027/annual" className="text-electric font-bold hover:underline">
                2027 연봉 실수령액 표
              </Link>
              에서, 은퇴 후 받을 금액은{" "}
              <Link href="/national-pension-estimate-2026" className="text-electric font-bold hover:underline">
                국민연금 예상수령액 계산기
              </Link>
              에서 확인하세요.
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
                    {item.question}<span className="text-electric group-open:rotate-180 transition-transform">▾</span>
                  </summary>
                  <p className="mt-3 text-muted-blue dark:text-canvas-300 leading-relaxed text-sm">{item.answer}</p>
                </details>
              ))}
            </div>
          </section>

          {/* FAQ 직하 광고 — 전면 최적화 (운영자 지시 2026-09-02) */}
          <GuideMidAd />

          <div className="rounded-2xl p-5 mb-8 flex gap-3 bg-electric-5 border border-electric-20">
            <Info size={18} className="text-electric flex-shrink-0 mt-1" />
            <p className="text-xs text-muted-blue dark:text-canvas-300 leading-relaxed">
              직장가입자 기준이며, 기준소득월액은 실제로는 전년 소득으로 산정한 뒤 매년 7월
              갱신됩니다(본 계산기는 입력 월급 기준 근사). 상한 659만원은 2027년 6월 30일까지
              적용되고 7월부터 재조정됩니다. 지역가입자는 전액 본인 부담입니다.
            </p>
          </div>

          <RelatedCalculators currentPath="/calc/pension-hike-2027" />
        </div>
      </main>
    </>
  );
}
