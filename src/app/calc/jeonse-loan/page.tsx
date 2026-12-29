// /calc/jeonse-loan — 전세대출 한도/이자 계산기

import type { Metadata } from "next";
import { buildToolMetadata } from "@/lib/seo";
import { softwareApplicationLd, autoBreadcrumbLd, faqLd } from "@/lib/structuredData";
import JsonLd from "@/components/JsonLd";
import RelatedCalculators from "@/components/RelatedCalculators";
import { GuideMidAd } from "@/components/AdPlacement";
import { Info, Home } from "lucide-react";
import JeonseLoanClient from "./Client";
import { staticRouteLastModified } from "@/app/sitemap";

const FAQ_ITEMS = [
  {
    question: "전세대출 한도는 어떻게 결정되나요?",
    answer:
      "일반적으로 전세보증금의 80% 이내, 그리고 본인 연소득의 일정 비율 이내에서 결정됩니다. HUG·HF 보증을 끼면 상품과 대상(청년·신혼부부 등)에 따라 한도가 달라지므로 은행에서 확인해야 합니다. 무주택 신혼부부나 청년은 소득 요건이 맞으면 주택도시기금 상품(버팀목·신혼부부전용·청년전용 버팀목)의 낮은 금리를 쓸 수 있습니다.",
  },
  {
    question: "전세대출 이자도 소득공제 받을 수 있나요?",
    answer:
      "네, 근로자는 '주택임차차입금 원리금상환액 공제'로 1년 동안 갚은 원리금의 40%를 소득공제합니다. 한도는 주택청약종합저축 공제와 합쳐 연 400만원입니다(소득세법 제52조 제4항). 12월 31일 현재 무주택 세대의 세대주(세대주가 주택 관련 공제를 받지 않으면 세대원)이고, 국민주택규모(전용 85㎡) 이하 주택이나 주거용 오피스텔을 빌린 경우여야 합니다. 월세는 별도로 월세 세액공제 대상이 됩니다.",
  },
  {
    question: "전세 vs 월세, 어느 쪽이 유리한가요?",
    answer:
      "(1) 총급여 8,000만원 이하 무주택자는 월세 세액공제 15~17%를 받습니다. 한도는 2026년에 낸 월세가 연 1,000만원, 2027년 1월 1일 이후 낸 월세가 연 1,400만원입니다. (2) 전세는 보증금 회수 가능하지만 자금이 묶임. (3) 전세대출 이자가 같은 집의 월세보다 적으면 전세가, 금리가 올라 이자가 더 많아지면 월세가 유리할 수 있습니다. 두 시나리오의 연간 비용 비교는 전세 vs 월세 비용 계산기(/calc/jeonse-vs-monthly-cost)에서 할 수 있습니다.",
  },
  {
    question: "전세보증보험은 꼭 가입해야 하나요?",
    answer:
      "법적 의무는 아니지만 강력 권장됩니다. 임대인 신용·등기부 위험을 보장해주며, 보증료(HUG 연 0.097~0.211%)를 지불해야 하지만 사고 시 보증금 회수 가능. 깡통전세 우려 지역이라면 필수입니다. HUG·SGI·HF 등이 운영합니다.",
  },
  {
    question: "신혼부부 전세대출 우대 조건은?",
    answer:
      "혼인 7년 이내(또는 3개월 이내 결혼 예정) 신혼부부는 신혼부부전용 전세자금 대출을 받을 수 있습니다. 부부합산 연소득 7,500만원 이하·순자산 3.45억원 이하 무주택 세대주가 대상이고, 금리는 연 1.9~3.3%, 한도는 수도권 2.5억원·수도권 외 1.6억원(임차보증금의 80% 이내)입니다(주택도시기금 상품 안내, 2026년 10월 확인). 일반 버팀목은 부부합산 5천만원 이하·연 2.5~3.5%·수도권 1.2억원(보증금의 70% 이내), 만 19~34세 청년전용 버팀목은 연 2.2~3.3%·최대 1.5억원입니다. 이 계산기는 지역 입력이 없어 수도권 한도와 금리 범위의 최저값으로 계산합니다.",
  },
];

export const metadata: Metadata = buildToolMetadata({
  name: "전세대출 한도·이자 계산기",
  tagline: "버팀목·신혼부부 우대 금리 — 한도와 월 이자 비교",
  description:
    "전세보증금과 연소득으로 전세대출 한도, 월 이자, 연간 총비용을 즉시 계산합니다. 정책상품(버팀목·신혼부부) 우대 금리 비교까지.",
  path: "/calc/jeonse-loan",
  keywords: ["전세대출 계산기", "전세 한도", "버팀목 전세", "신혼부부 전세", "전세 이자 계산", "전세보증보험"],
});

export default function JeonseLoanPage() {
  return (
    <>
      <JsonLd
        data={[
          softwareApplicationLd({ name: "전세대출 한도·이자 계산기", description: "전세대출 한도와 월 이자, 정책상품 우대 금리를 비교 계산합니다.", url: "/calc/jeonse-loan", dateModified: staticRouteLastModified("/calc/jeonse-loan") }),
          autoBreadcrumbLd("/calc/jeonse-loan", { leafName: "전세대출 한도·이자 계산기" }),
          faqLd(FAQ_ITEMS),
        ]}
      />
      <main className="min-h-screen pb-32 pt-24 px-4 font-sans bg-canvas dark:bg-canvas-950">
        <div className="max-w-3xl mx-auto">
          <header data-ms-enter="each" className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest mb-5 bg-electric-10 text-electric border border-electric-30">
              <Home size={12} /> 전세 시즌 (3·9월)
            </div>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight mb-3 text-navy dark:text-canvas-50" style={{ letterSpacing: "-0.04em" }}>
              전세대출 계산기
            </h1>
            <p className="text-lg font-medium text-muted-blue dark:text-canvas-300">
              <strong className="text-electric">한도·월 이자·연 비용</strong> 즉시 비교
            </p>
          </header>

          <JeonseLoanClient />

          <article className="prose prose-sm sm:prose-base dark:prose-invert max-w-none mb-10 mt-10">
            <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mt-8 mb-4">전세대출 핵심 정책상품</h2>
            <ul className="space-y-2 text-muted-blue dark:text-canvas-300">
              <li><strong>버팀목 전세자금 대출</strong>: 무주택 세대주, 부부합산 5천만원 이하, 연 2.5~3.5%, 최대 1.2억</li>
              <li><strong>신혼부부 버팀목</strong>: 혼인 7년 이내, 부부합산 7,500만원 이하, 연 1.9~3.3%, 최대 2.5억</li>
              <li><strong>청년전세</strong>: 만 19~34세 세대주, 연 2.2~3.3%, 최대 1.5억</li>
              <li><strong>일반 전세대출</strong>: 시중은행 변동금리 4~6%, HUG/HF 보증서 첨부</li>
            </ul>
          </article>

          {/* 본문-FAQ 사이 광고 */}
          <GuideMidAd />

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

          <div className="rounded-2xl p-5 mb-8 flex gap-3 bg-electric-5 border border-electric-20">
            <Info size={18} className="text-electric flex-shrink-0 mt-1" />
            <p className="text-xs text-muted-blue dark:text-canvas-300 leading-relaxed">
              본 계산기는 표시 금리·한도 기준 추정치입니다. 실제 한도는 신용도, 부채, 보증서 발급 여부 등에 따라 달라지므로 은행·HUG·HF 상담을 권합니다.
            </p>
          </div>

          <RelatedCalculators currentPath="/calc/jeonse-loan" />
        </div>
      </main>
    </>
  );
}
