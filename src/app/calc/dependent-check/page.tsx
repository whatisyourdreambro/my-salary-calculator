// /calc/dependent-check — 연말정산 부양가족 인적공제 판정기 (2026-08-31 신설, 승인 배치)
// 룰 판정형: 소득세법 50~53조 요건(관계·나이·소득·생계)을 문항으로 받아
// 기본공제 150만원 가능/불가 + 추가공제를 판정한다. 룰 정본은
// src/lib/dependentEligibility.ts (금액은 yearEndTaxCalculator 인라인 값과 정합).
// 소득요건 완화(100만→300만원)는 2026-12-22 공포(소득세법 법률 제22151호 제50조) — 부칙 제20조에 따라 2027년 귀속분부터라
// 2027년 1~2월 정산(2026년 귀속)의 판정 기준은 그대로다. 귀속연도 전환은 dependentEligibility.ts 의 갱신 슬롯을 따른다.

import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { buildToolMetadata } from "@/lib/seo";
import { softwareApplicationLd, autoBreadcrumbLd, faqLd } from "@/lib/structuredData";
import JsonLd from "@/components/JsonLd";
import RelatedCalculators from "@/components/RelatedCalculators";
import CalcTextTable from "@/components/CalcTextTable";
import YearEndTaxClusterView from "@/components/YearEndTaxClusterView";
import { GuideMidAd, InArticleAd } from "@/components/AdPlacement";
import { Users, Info } from "lucide-react";
import DependentCheckClient from "./Client";
import { staticRouteLastModified } from "@/app/sitemap";

// 소득 종류별 기준: 소득세법 제12조·제14조·제47조·제47조의2·제50조, 국세청 2026년 귀속 세법 문답과 계산사례(출처 목록은 calc-articles/dependent-check.tsx).
// 만 20세 넘은 자녀의 의료비·교육비에 소득 제한이 없는 것: 국세청 2026-12-16 안내 '자주 실수하는 사례'(nttSn=1356780).
const FAQ_ITEMS = [
  {
    question: "부양가족의 '연간 소득금액 100만원'은 무엇을 기준으로 하나요?",
    answer:
      "2026년 1~12월에 번 돈에서 경비나 법정 공제를 뺀 금액입니다. 근로소득만 있으면 특례로 총급여 500만원까지 되지만, 다른 소득이 조금이라도 있으면 특례가 없어집니다. 이때 근로소득금액은 총급여의 30%로 셈해, 총급여가 333만3,333원을 넘으면 그것만으로 100만원을 넘습니다. 비과세되는 돈과 분리과세로 끝나는 돈은 넣지 않습니다.",
  },
  {
    question: "따로 사는 부모님도 기본공제를 받을 수 있나요?",
    answer:
      "네. 직계존속은 주거 형편상 별거해도 실제로 부양(생활비 지원 등)하고 있으면 생계를 같이 하는 것으로 봅니다(소득세법 53조 3항). 만 60세 이상·소득금액 100만원 이하 요건을 충족하면 공제 가능합니다. 단, 형제 여러 명이 같은 부모님을 각자 공제받을 수는 없으므로 형제간에 한 명만 공제 신고해야 합니다.",
  },
  {
    question: "국민연금을 받는 부모님도 인적공제 대상이 되나요?",
    answer:
      "과세되는 연금이 한 해 516만6,667원 이하면 됩니다. 이 금액에서 연금소득공제 416만6,667원을 빼면 소득금액이 꼭 100만원이 되기 때문입니다. 2001년까지 낸 보험료에서 나오는 몫은 과세하지 않으므로, 통장에 들어온 금액이 이보다 많아도 될 수 있습니다. 과세되는 금액은 국민연금공단(1355)이나 공무원연금공단(1588-4321)에서 알려 줍니다. 상가 월세 같은 다른 소득이 있으면 더해서 봅니다.",
  },
  {
    question: "만 20세가 넘은 자녀는 아무 공제도 못 받나요?",
    answer:
      "기본공제(150만원)는 만 20세 이하(2026년 귀속은 2006년 이후 출생)까지만 가능하고, 장애인인 자녀는 나이와 무관하게 가능합니다. 다만 나이가 넘은 자녀에게 2026년에 쓴 의료비와 교육비는 자녀 소득과 상관없이 공제되고, 신용카드는 자녀 소득금액이 100만원 이하일 때만 공제됩니다(국세청 2026-12-16 안내).",
  },
  {
    question: "장인·장모, 시부모님도 공제 대상인가요? 며느리·사위는요?",
    answer:
      "배우자의 직계존속(장인·장모·시부모)은 직계존속과 동일하게 만 60세 이상·소득 요건 충족 시 공제 가능합니다. 반면 며느리·사위, 삼촌·이모, 조카는 원칙적으로 기본공제 대상이 아닙니다. 예외로 기본공제 대상인 직계비속과 그 배우자가 모두 장애인이면 그 배우자(며느리·사위)도 공제 대상에 포함됩니다(소득세법 50조).",
  },
  {
    question: "소득요건이 300만원으로 완화된다던데 이번 연말정산에 적용되나요?",
    answer:
      "아닙니다. 부양가족 소득요건을 연 100만원에서 300만원(근로소득만 있으면 총급여 500만원에서 750만원)으로 올리는 소득세법 개정은 2026년 12월 22일 공포됐지만, 2027년 귀속분(2028년 초 정산)부터 적용됩니다(부칙 제20조). 2027년 1~2월에 하는 2026년 귀속 정산은 종전대로 소득금액 100만원(근로소득만 있으면 총급여 500만원) 기준으로 판정해야 합니다.",
  },
];

export const metadata: Metadata = buildToolMetadata({
  name: "부양가족 인적공제 판정기",
  // 2026-12-26: 많이 묻는 '소득 기준'을 제목 앞에 — 공유 이미지(name)와 H1 은 그대로다.
  title: "연말정산 부양가족 소득 기준표 — 연금·알바·실업급여",
  tagline: "관계·나이·소득으로 기본공제 150만원 즉시 판정",
  description:
    "기초연금, 실업급여, 육아휴직급여는 부양가족 소득에 넣지 않습니다. 국민연금은 과세되는 몫 516만6,667원, 알바만 했으면 총급여 500만원까지(2026년 귀속). 소득 종류별 기준과 '소득기준 초과' 표시의 뜻.",
  path: "/calc/dependent-check",
  keywords: [
    "부양가족 소득기준",
    "실업급여 연말정산",
    "부모님 국민연금 공제",
    "부양가족 인적공제",
    "인적공제 기준",
    "부양가족 기준",
    "부모님 인적공제 나이",
    "인적공제 소득기준 100만원",
    "연말정산 부양가족 등록",
  ],
});

export default function DependentCheckPage() {
  return (
    <>
      <JsonLd
        data={[
          softwareApplicationLd({
            name: "부양가족 인적공제 판정기",
            description: "관계·나이·소득·동거 여부로 연말정산 기본공제 가능 여부와 추가공제를 즉시 판정합니다.",
            url: "/calc/dependent-check",
            dateModified: staticRouteLastModified("/calc/dependent-check"),
          }),
          autoBreadcrumbLd("/calc/dependent-check", { leafName: "부양가족 인적공제 판정기" }),
          faqLd(FAQ_ITEMS),
        ]}
      />
      <main className="min-h-screen pb-32 pt-24 px-4 font-sans bg-canvas dark:bg-canvas-950">
        <div className="max-w-3xl mx-auto">
          <header data-ms-enter="each" className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest mb-5 bg-electric-10 text-electric border border-electric-30">
              <Users size={12} /> 2026년 귀속 연말정산
            </div>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight mb-3 text-navy dark:text-canvas-50" style={{ letterSpacing: "-0.04em" }}>
              부양가족 인적공제 판정기
            </h1>
            {/* 머리글은 굵은 글씨·색 조각 없이 한 덩어리 — 웹 글꼴이 도착할 때의 화면 밀림(CLS)을 줄인다(2026-12-25) */}
            <p className="text-lg font-medium text-muted-blue dark:text-canvas-300">
              관계·나이·소득 몇 문항으로 기본공제 150만원 가능 여부 즉시 판정
            </p>
          </header>

          <DependentCheckClient />

          <article className="prose prose-sm sm:prose-base dark:prose-invert max-w-none mb-10 mt-10">
            <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mt-8 mb-4">
              연금·알바·실업급여, 소득에 넣나
            </h2>
            <p className="text-muted-blue dark:text-canvas-300 leading-relaxed">
              기초연금, 실업급여, 육아휴직급여는 세지 않으니, 그것만 받은 가족은 부양가족 소득 기준을 넘지 않습니다. 국민연금은 과세되는 몫이
              2026년에 <strong>516만6,667원</strong>까지, 알바는 총급여 <strong>500만원</strong>까지입니다.
            </p>
            <CalcTextTable
              head={["가족이 받은 돈", "그 돈만 받았을 때 (2026년 귀속)"]}
              rows={[
                ["기초연금, 유족연금, 실업급여, 육아휴직급여", "세지 않음"],
                ["일용직 일당", "금액과 상관없이 세지 않음"],
                ["국민연금, 공무원연금", "과세되는 몫 516만6,667원까지"],
                ["알바·직장 월급", "총급여 500만원까지"],
                ["사업, 3.3% 프리랜서", "경비를 뺀 100만원까지"],
                ["퇴직금", "100만원까지"],
              ]}
            />

            {/* 본문 중간 광고 — 기본공제 요건/추가공제 섹션 경계 — 전면 최적화 (운영자 지시 2026-09-02) */}
            <GuideMidAd />

            <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mt-8 mb-4">추가공제 4종 (소득세법 51조)</h2>
            <ul className="space-y-2 text-muted-blue dark:text-canvas-300">
              <li><strong>경로우대 100만원</strong>: 기본공제 대상자가 만 70세 이상(1956년 이전 출생)이면 1명당 추가</li>
              <li><strong>장애인 200만원</strong>: 기본공제 대상자가 소득세법상 장애인이면 1명당 추가</li>
              <li><strong>부녀자 50만원</strong>: 근로자 본인이 종합소득금액 3,000만원 이하 여성으로, 배우자가 있거나 기본공제 부양가족이 있는 세대주인 경우</li>
              <li><strong>한부모 100만원</strong>: 근로자 본인이 배우자 없이 기본공제 대상 직계비속·입양자를 부양하는 경우 (부녀자 공제와 중복 시 한부모만 적용)</li>
            </ul>
            <p className="text-muted-blue dark:text-canvas-300 leading-relaxed">
              경로우대·장애인 공제는 판정기가 자동 반영하며, 부녀자·한부모 공제는 부양가족이
              아니라 <strong>근로자 본인의 요건</strong>이므로 결과와 별도로 본인 조건을 확인해
              적용하면 됩니다. 판정을 마쳤다면{" "}
              <Link href="/year-end-tax" className="text-electric font-bold hover:underline">
                연말정산 계산기
              </Link>
              에 공제 대상자 수를 넣어 환급액을 확인하고, 자녀가 있다면{" "}
              <Link href="/calc/child-deduction" className="text-electric font-bold hover:underline">
                자녀공제 계산기
              </Link>
              에서 자녀세액공제까지 함께 계산해 보세요.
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

          <div className="rounded-2xl p-5 mb-8 flex gap-3 bg-electric-5 border border-electric-20">
            <Info size={18} className="text-electric flex-shrink-0 mt-1" />
            <p className="text-xs text-muted-blue dark:text-canvas-300 leading-relaxed">
              본 판정기는 소득세법 50~53조와 국세청 연말정산 안내(2026년 귀속, 기준일
              2026-08-31)에 따른 일반 기준입니다. 같은 부양가족을 맞벌이 부부·형제가 중복
              공제할 수 없고, 소득금액 산정(비과세·분리과세 구분 등)은 개별 사정에 따라
              달라질 수 있으니 홈택스 간소화 자료와 함께 최종 확인하세요.
            </p>
          </div>

          {/* 연말정산 시리즈 클러스터 — 마지막 광고 아래·RelatedCalculators 직전 고정 (L14', 2026-09-05) */}
          <YearEndTaxClusterView current="/calc/dependent-check" />

          <RelatedCalculators currentPath="/calc/dependent-check" />
        </div>
      </main>
    </>
  );
}
