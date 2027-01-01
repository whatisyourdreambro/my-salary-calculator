// src/app/calc/january-bonus/page.tsx
//
// 13월의 월급 (연말정산 환급) 시뮬레이터
// 키워드: "연말정산 환급금 언제", "환급금 조회", "차감징수세액"(검색 제목·본문, 2026-12-26), "13월의 월급"(H1)
// 시즌: 매년 1~3월 검색량 폭증

import Art from "@/components/art/Art";
import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { buildToolMetadata } from "@/lib/seo";
import {
  softwareApplicationLd,
  autoBreadcrumbLd,
  faqLd,
} from "@/lib/structuredData";
import JsonLd from "@/components/JsonLd";
import FavoritesButton from "@/components/FavoritesButton";
import RelatedCalculators from "@/components/RelatedCalculators";
import CalcTextTable from "@/components/CalcTextTable";
import { GuideMidAd, InArticleAd } from "@/components/AdPlacement";
import { Info, Gift } from "lucide-react";
import JanuaryBonusClient from "./Client";
import { staticRouteLastModified } from "@/app/sitemap";

// 일정(지급명세서 3/10, 환급금 지급 법정 기한 4/9): 국세청 2026-12-16 https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1356780
// 2026년 조기 지급 3/18, 조회 메뉴, 안 주면 임금체불 진정: https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1349564 (국세청 → 회사 지급일이다. 직원이 받는 날이 아니다)
// 원천징수영수증 교부·분납: 소득세법 제143조·제137조 제4항 / 퇴사자 환급금 14일: 근로기준법 제36조, 대법원 2009도2357
// 갱신: 국세청이 2027년 조기 지급일을 안내하면(2026년에는 3월 6일) 마지막 답과 광고 아래 글(calc-articles/january-bonus.tsx)의 2026년 날짜를 바꾼다.
//   2027년 3월 11일 뒤에는 제목의 2027 을 다시 정한다.
const FAQ_ITEMS = [
  {
    question: "회사가 환급금을 안 주면 어떻게 하나요?",
    answer:
      "먼저 급여 담당자에게 지급 예정일을 물어보세요. 국세청에서 환급을 받은 뒤 주는 회사는 3~4월이 되기도 합니다. 그래도 주지 않으면 고용노동부 노동포털(labor.moel.go.kr)에 임금체불 진정을 낼 수 있습니다. 퇴사한 사람은 퇴사한 날부터 15일 이후에 낼 수 있습니다(국세청 2026-03-06 안내). 퇴사자의 환급금은 14일 안에 줘야 하는 돈이기 때문입니다(대법원 2009도2357). 회사가 국세청에서 이미 환급금을 받았다면 세무서에서 다시 받을 수는 없습니다.",
  },
  {
    question: "환급액이 0원이거나 추징되는 이유는?",
    answer:
      "환급액은 매달 뗀 세금(기납부세액)에서 결정세액을 뺀 금액입니다. 결정세액이 0원이면 뗀 세금을 모두 돌려받고, 공제 서류를 더 내도 그보다 늘지 않습니다. 매달 뗀 세금이 적었거나, 두 회사의 소득을 합쳤거나, 부양가족이 공제에서 빠졌으면 세금을 더 냅니다.",
  },
  {
    question: "환급금은 어디서 조회하나요?",
    answer:
      "회사는 2027년 2월 말까지 원천징수영수증을 줘야 합니다(소득세법 제143조). 홈택스에서는 회사가 지급명세서를 낸 다음 날부터 보입니다. 회사의 제출 기한이 3월 10일이라 그 전에는 비어 있을 수 있습니다. PC는 홈택스 → 나의 홈택스 → 나의 소득·연말정산 → 지급명세서 등 조회, 휴대폰은 모바일 홈택스 앱(예전 이름 손택스) → 나의 홈택스 → 지급명세서(원천징수영수증) 조회 순서입니다.",
  },
  {
    question: "추가 납부, 나눠 낼 수 있나요?",
    answer:
      "더 낼 세금이 10만원을 넘으면 회사에 신청해 2월분부터 4월분 월급까지 나눠 낼 수 있습니다(소득세법 제137조 제4항). 10만원 이하면 2월분 월급에서 한 번에 뺍니다.",
  },
  {
    question: "환급금은 정확히 언제 받나요?",
    answer:
      "정해진 날은 없고 회사마다 다릅니다. 2월분 월급을 줄 때 정산하므로 보통 2월 또는 3월 급여에 합쳐 들어옵니다. 국세청이 회사에 환급금을 지급하는 법정 기한은 2027년 4월 9일이고, 2026년에는 3월 10일까지 신청한 회사에 3월 18일에 앞당겨 준다고 안내했습니다(국세청 2026-03-06). 이 날짜는 회사가 받는 날이지 직원이 받는 날이 아닙니다. 5월에 종합소득세를 신고한 사람의 환급금은 보통 6월 말~7월 초에 들어옵니다.",
  },
];

export const metadata: Metadata = buildToolMetadata({
  name: "13월의 월급 시뮬레이터",
  // 2026-12-26: 1~3월에 찾는 말('환급금 언제 들어오나')을 제목 앞에 — 공유 이미지(name)와 H1 은 그대로다.
  title: "연말정산 환급금 언제 들어오나 2027 — 금액·조회",
  tagline: "연말정산 환급액 미리보기 — 카드·의료비·IRP까지",
  description:
    "2026년 귀속 연말정산 환급금은 보통 2027년 2월이나 3월 월급에 함께 들어옵니다. 차감징수세액이 -30만원이면 지방소득세까지 33만원을 받습니다. 월급날별 시기, 조회 순서, 회사가 안 줄 때 할 일까지.",
  path: "/calc/january-bonus",
  keywords: [
    "연말정산 환급금",
    "차감징수세액",
    "환급 조회",
    "13월의 월급",
    "연말정산 환급",
    "환급금 계산기",
    "연말정산 시뮬레이터",
    "1월 월급",
    "환급액 계산",
  ],
});

export default function JanuaryBonusPage() {
  return (
    <>
      <JsonLd
        data={[
          softwareApplicationLd({
            name: "13월의 월급 시뮬레이터",
            description: "연말정산 환급/추징 예상액을 카드·IRP·의료비 입력으로 미리 계산합니다.",
            url: "/calc/january-bonus",
            dateModified: staticRouteLastModified("/calc/january-bonus"),
          }),
          autoBreadcrumbLd("/calc/january-bonus", {
            leafName: "13월의 월급 시뮬레이터",
          }),
          faqLd(FAQ_ITEMS),
        ]}
      />

      <main className="min-h-screen pb-32 pt-24 px-4 font-sans bg-canvas dark:bg-canvas-950">
        <div className="max-w-3xl mx-auto">
          <header data-ms-enter="each" className="text-center mb-10">
            <div className="relative">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest mb-5 bg-electric-10 text-electric border border-electric-30">
                <Gift size={12} /> 시즌 1~3월
              </div>
              <FavoritesButton variant="icon" className="absolute -top-1 right-0 border border-canvas bg-white shadow" />
              <Art name="clipboard" big auto tap className="ms-art-badge" />
            </div>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight mb-3 text-navy dark:text-canvas-50" style={{ letterSpacing: "-0.04em" }}>
              13월의 월급 시뮬레이터
            </h1>
            <p className="text-lg font-medium text-muted-blue dark:text-canvas-300">
              보통 2~3월 월급에 함께 들어옵니다
            </p>
          </header>

          <JanuaryBonusClient />

          {/* 콘텐츠 */}
          <article className="prose prose-sm sm:prose-base dark:prose-invert max-w-none mb-10 mt-10">
            <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mt-8 mb-4">
              환급금은 언제, 얼마나 들어오나
            </h2>
            <p className="text-muted-blue dark:text-canvas-300 leading-relaxed">
              2026년 귀속 연말정산 환급금은 보통 <strong>2027년 2월이나 3월 월급</strong>에 함께 들어옵니다. 원천징수영수증의{" "}
              <strong>차감징수세액</strong>이 마이너스면 그 금액에 지방소득세 10%를 더한 만큼 받습니다.
            </p>
            <CalcTextTable
              head={["월급날", "2월에 주는 회사", "3월에 주는 회사"]}
              rows={[
                ["10일", "2월 10일(수)", "3월 10일(수)"],
                ["20일", "2월 20일(토)", "3월 20일(토)"],
                ["25일", "2월 25일(목)", "3월 25일(목)"],
              ]}
            />
            <p className="text-muted-blue dark:text-canvas-300 leading-relaxed">
              날짜는 회사마다 다릅니다. 2월분을 3월에 주는 회사도 있고, 국세청 환급을 받은 뒤 주는 회사도 있습니다.
            </p>
            <p className="text-muted-blue dark:text-canvas-300 leading-relaxed">
              <Link href="/year-end-tax-settlement-2026" className="text-electric underline"><strong>차감징수세액</strong></Link>은 원천징수영수증 첫 쪽 아래 &apos;세액명세&apos;의 마지막 줄입니다. 마이너스나 △면
              돌려받는 돈이고, 소득세와 지방소득세를 더해야 실제 금액입니다.
            </p>
            <CalcTextTable
              head={["소득세", "지방소득세", "실제 금액"]}
              rows={[
                ["-300,000원", "-30,000원", "330,000원 받음"],
                ["200,000원", "20,000원", "220,000원 더 냄"],
              ]}
            />

            {/* 본문 중간 광고 */}
            <GuideMidAd />

            <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mt-8 mb-4">
              연말정산 일정표 (2027년)
            </h2>
            <ul className="space-y-2 text-muted-blue dark:text-canvas-300">
              <li>
                <strong>2월분 월급날</strong> — 회사가 정산해 돌려주거나 더 뺍니다
              </li>
              <li>
                <strong>3월 10일(수)</strong> — 회사가 결과를 내고 환급을 신청하는 기한
              </li>
              <li>
                <strong>4월 9일(금)</strong> — 국세청이 회사에 환급금을 주는 법정 기한
              </li>
              <li>
                <strong>5월</strong> — 빠뜨린 공제를 종합소득세로 신고
              </li>
            </ul>
          </article>

          {/* 본문-FAQ 사이 광고 */}
          <InArticleAd />

          {/* FAQ */}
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
              본 시뮬레이션은 주요 공제 항목만 반영한 추정치입니다. 정확한 환급액은 국세청
              연말정산 간소화 서비스(<Link href="/year-end-tax-2027" className="text-electric font-bold underline">2027 가이드</Link>)에서 자료를 제출한 후 회사가 산정합니다.
            </p>
          </div>

          <RelatedCalculators currentPath="/calc/january-bonus" />
        </div>
      </main>
    </>
  );
}
