// src/app/calc/severance-vs-pension/page.tsx
//
// 퇴직금 vs 퇴직연금 비교 계산기
// 키워드: "퇴직금 퇴직연금 차이", "DB DC 비교", "퇴직금 vs IRP"

import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { buildToolMetadata } from "@/lib/seo";
import {
  softwareApplicationLd,
  autoBreadcrumbLd,
  faqLd,
} from "@/lib/structuredData";
import JsonLd from "@/components/JsonLd";
import RelatedCalculators from "@/components/RelatedCalculators";
import { GuideMidAd, InArticleAd } from "@/components/AdPlacement";
import { Info, Briefcase } from "lucide-react";
import SeveranceClient from "./Client";
import { staticRouteLastModified } from "@/app/sitemap";
import { compareSeveranceVsPension } from "@/lib/severanceVsPension";

const FAQ_ITEMS = [
  {
    question: "퇴직금과 퇴직연금의 가장 큰 차이는?",
    answer:
      "퇴직금은 회사가 사내에 적립해 두었다가 퇴사 시 일시 지급하는 제도이고, 퇴직연금은 외부 금융기관에 매년 적립해 안전하게 보관·운용하는 제도입니다. 퇴직연금은 다시 DB(확정급여형)·DC(확정기여형)·IRP(개인형)로 나뉘며, 운용 주체와 수익률 변동성이 다릅니다.",
  },
  {
    question: "DB형과 DC형, 어느 것이 유리한가요?",
    answer:
      "임금상승률이 높고 안정적이면 DB형이 유리합니다. DB형 퇴직금 = 직전 3개월 평균 월급 × 근속연수이므로 마지막 연봉이 높을수록 받는 금액이 늘어납니다. 반면 DC형은 매년 일정 금액(연 임금 1/12)이 적립되어 본인이 운용하므로 운용 수익률이 좋으면 DB보다 유리할 수 있습니다. 임금피크제 적용 회사라면 DB가 불리해질 수 있어 DC 전환을 고려하기도 합니다.",
  },
  {
    question: "퇴직금을 IRP로 받으면 세금이 얼마나 줄어드나요?",
    answer:
      "IRP로 이전하면 퇴직소득세 과세가 이연됩니다. 일시금으로 찾으면 그때 퇴직소득세를 내지만, IRP에 두었다가 만 55세 이후 연금으로 받으면 퇴직소득세의 70%(연금 수령 11~20년차는 60%, 21년차부터는 50%)만 원천징수돼 세금이 30~50% 줄어듭니다(소득세법 제129조). 이 연금은 분리과세로 끝나 연 1,500만원 연금소득 기준에도 들어가지 않습니다. 3.3~5.5% 연금소득세율은 세액공제받은 납입금과 운용수익을 연금으로 받을 때 적용되는 세율입니다.",
  },
  {
    question: "근속 1년 미만이면 퇴직금을 못 받나요?",
    answer:
      "네, 근로자퇴직급여보장법상 1년 이상 계속 근로한 직원에게만 지급 의무가 있습니다(주 15시간 이상). 1년 미만 단기 근로자는 법정 퇴직금 청구권이 없습니다. 단, 회사 자체 규정으로 지급하는 경우는 있습니다.",
  },
  {
    question: "퇴직금 중간정산이 가능한 경우는?",
    answer:
      "근로자퇴직급여보장법 시행령 제3조에 정한 사유가 있어야 합니다. 무주택자가 본인 명의로 집을 사거나 전세금·보증금을 내는 경우(보증금은 한 직장에서 1회), 본인·배우자·부양가족의 6개월 이상 요양 의료비가 연간 임금총액의 12.5%를 넘는 경우, 신청일 전 5년 안에 본인이 파산선고나 개인회생절차개시 결정을 받은 경우, 임금피크제나 근로시간 단축, 재난 피해가 해당합니다. 사유 없이 미리 준 돈은 퇴직금 중간정산으로 인정되지 않을 수 있습니다. DC형과 IRP도 주택 구입·요양·파산 등 정해진 사유에만 중도인출할 수 있습니다.",
  },
];

// 검색 설명의 예시 금액 (2026-11-15 SEASONA, 감사 calc ideas[5]) — 계산기 기본값(Client.tsx: 연봉 60,000,000원·근속 10년·
// 연봉 상승률 3%·DC 운용 수익률 4%)을 화면과 같은 엔진 compareSeveranceVsPension 으로 빌드 때 계산한다(SEV 묶음의 DC 적립 정정 반영).
const SEVERANCE_VS_PENSION_EXAMPLE = { salary: 60_000_000, years: 10, growth: 0.03, dcReturn: 0.04 } as const;
const example = compareSeveranceVsPension(SEVERANCE_VS_PENSION_EXAMPLE);
const manwon = (won: number) => Math.round(won / 10_000).toLocaleString("ko-KR");

export const metadata: Metadata = buildToolMetadata({
  name: "퇴직금 vs 퇴직연금 비교",
  tagline: "DB·DC·IRP — 어느 방식이 가장 많이 받나?",
  description:
    `연봉 6,000만원·근속 10년·연봉 상승률 3%·DC 수익률 4%라면 DB형 퇴직금은 세전 약 ${manwon(example.dbAmount)}만원, DC형 적립금은 약 ${manwon(example.dcAmount)}만원입니다. DB·DC·IRP 일시 수령과 연금 수령의 세금·실수령액을 비교 계산합니다.`,
  path: "/calc/severance-vs-pension",
  keywords: [
    "퇴직금 계산기",
    "퇴직연금 비교",
    "DB DC 차이",
    "퇴직금 vs IRP",
    "퇴직소득세",
    "퇴직금 일시 vs 연금",
    "IRP 절세",
  ],
});

export default function SeveranceVsPensionPage() {
  return (
    <>
      <JsonLd
        data={[
          softwareApplicationLd({
            name: "퇴직금 vs 퇴직연금 비교",
            description: "DB·DC·IRP 일시·연금 수령의 실수령액과 세금을 비교 계산합니다.",
            url: "/calc/severance-vs-pension",
            dateModified: staticRouteLastModified("/calc/severance-vs-pension"),
          }),
          autoBreadcrumbLd("/calc/severance-vs-pension", {
            leafName: "퇴직금 vs 퇴직연금 비교",
          }),
          faqLd(FAQ_ITEMS),
        ]}
      />

      <main className="min-h-screen pb-32 pt-24 px-4 font-sans bg-canvas dark:bg-canvas-950">
        <div className="max-w-3xl mx-auto">
          <header data-ms-enter="each" className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest mb-5 bg-electric-10 text-electric border border-electric-30">
              <Briefcase size={12} /> 퇴직 준비 필수
            </div>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight mb-3 text-navy dark:text-canvas-50" style={{ letterSpacing: "-0.04em" }}>
              퇴직금 vs 퇴직연금
            </h1>
            <p className="text-lg font-medium text-muted-blue dark:text-canvas-300">
              <strong className="text-electric">DB · DC · IRP</strong> 어느 쪽이 가장 많나?
            </p>
          </header>

          <SeveranceClient />

          {/* 콘텐츠 */}
          <article className="prose prose-sm sm:prose-base dark:prose-invert max-w-none mb-10 mt-10">
            <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mt-8 mb-4">
              4가지 퇴직 방식 차이 한눈에 정리
            </h2>

            <div className="overflow-x-auto rounded-2xl border border-canvas-200 dark:border-canvas-800 not-prose">
              <table className="w-full text-sm max-sm:break-keep max-sm:[&_td]:px-2 max-sm:[&_td]:text-[13px] max-sm:[&_th]:px-2">
                <thead className="bg-electric text-white">
                  <tr>
                    <th className="px-4 py-3 text-left font-black">구분</th>
                    <th className="px-4 py-3 text-left font-black">법정 퇴직금</th>
                    <th className="px-4 py-3 text-left font-black">DB형 퇴직연금</th>
                    <th className="px-4 py-3 text-left font-black">DC형 퇴직연금</th>
                    <th className="px-4 py-3 text-left font-black">IRP 연금 수령</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-canvas-900 divide-y divide-canvas-200 dark:divide-canvas-800">
                  <tr>
                    <td className="px-4 py-3 font-bold">적립 주체</td>
                    <td className="px-4 py-3">회사 사내</td>
                    <td className="px-4 py-3">금융기관</td>
                    <td className="px-4 py-3">금융기관 + 본인</td>
                    <td className="px-4 py-3">본인 IRP 계좌</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-bold">받는 금액</td>
                    <td className="px-4 py-3">평균임금 × 근속</td>
                    <td className="px-4 py-3">평균임금 × 근속</td>
                    <td className="px-4 py-3">매년 적립 + 운용</td>
                    <td className="px-4 py-3">이전금 + 운용</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-bold">위험</td>
                    <td className="px-4 py-3 text-rose-600 dark:text-rose-400">회사 도산 위험</td>
                    <td className="px-4 py-3 text-emerald-700 dark:text-emerald-400">안전</td>
                    <td className="px-4 py-3">운용 손익</td>
                    <td className="px-4 py-3">운용 손익</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-bold">세금</td>
                    {/* 2026-11-15 감사 calc-04-F05: 종전 '퇴직소득세 6~28%' 는 법정 세율(환산과세표준에 6~45%, 소득세법 제55조)도
                        실제 결과도 아니었다 — 이 계산기 기본값 실효세율 2.6%. 칸 글자 폭 14px 110.2px -> 107.7px, 줄바꿈 없는 덩어리 6~28% 46.1px -> 0~10% 43.7px.
                        n2 수리: '실효세율 0~10%대' 순서는 칸이 가장 좁을 때(43.7~48.5px) 실효세/율/0~10%/대 네 줄로 접혀 370~427px 에서 세금 줄이
                        20px 높아졌다(n2 스윕 A). 같은 글자를 '0~10%대 실효세율' 로 놓으면 그 폭에서 0~10%/대 실효/세율 세 줄(종전과 같음)이고
                        글자 폭·덩어리 폭이 같아 열 폭 배분도 11-15 와 같다. */}
                    <td className="px-4 py-3">0~10%대 실효세율</td>
                    <td className="px-4 py-3">0~10%대 실효세율</td>
                    <td className="px-4 py-3">0~10%대 실효세율</td>
                    {/* 연금 수령 세금 = 퇴직소득세의 70%(1~10년차)·60%·50% → 30~50% 감소. 이 칸이 IRP 열의 최소 폭을 정하므로
                        종전 3.3~5.5% 처럼 줄바꿈 없는 숫자·기호만으로 같은 폭을 유지한다 ('30% 감면' 은 줄바꿈돼 표 머리줄이 +20px, 2026-10-06 실측) */}
                    <td className="px-4 py-3 text-emerald-700 dark:text-emerald-400">-30~50%</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mt-8 mb-4">
              퇴직소득세 계산 핵심 공식
            </h2>
            <p className="text-muted-blue dark:text-canvas-300 leading-relaxed">
              퇴직소득세는 <strong>환산급여 방식</strong>으로 계산됩니다. 일반 근로소득세와 달리 근속연수
              공제, 환산급여 공제 등이 단계별로 적용되어 실효세율은 대개 0~10%대입니다.
            </p>
            <ol className="list-none pl-0 space-y-2 text-muted-blue dark:text-canvas-300">
              <li>
                ① <strong>퇴직소득금액</strong> = 퇴직급여 - 비과세 항목
              </li>
              <li>
                ② <strong>근속연수공제</strong> 차감 (근속 5년 이하: 100만원/년, 10년 이하: 200만원/년 등)
              </li>
              <li>③ <strong>환산급여</strong> = (① - ②) × 12 ÷ 근속연수</li>
              <li>④ <strong>환산급여공제</strong> 차감 후 누진세율 적용</li>
              <li>⑤ <strong>최종 퇴직소득세</strong> = 산출세액 × 근속연수 ÷ 12</li>
            </ol>

            {/* 본문 중간 광고 */}
            <GuideMidAd />

            <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mt-8 mb-4">
              IRP 연금 수령의 절세 효과
            </h2>
            <p className="text-muted-blue dark:text-canvas-300 leading-relaxed">
              퇴직금을 IRP에 두고 만 55세 이후 10년 이상 분할 수령하면 다음 절세 효과가 있습니다.
            </p>
            <ul className="space-y-2 text-muted-blue dark:text-canvas-300">
              <li>
                <strong>연금 수령 1~10년차는</strong> 퇴직소득세 70%만 과세 (이후 60~50%)
              </li>
              <li>
                <strong>일시 수령 대비 약 30~50% 절세</strong> 가능
              </li>
              <li>운용 기간 수익에 대한 과세도 이연 → 복리 효과 극대화</li>
              <li>
                <Link href="/tools/finance/irp" className="text-electric font-bold underline">
                  IRP 추가 납입
                </Link>
                으로 연 900만원 한도 13.2~16.5% 세액공제
              </li>
            </ul>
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
              본 계산은 추정치이며, 정확한 퇴직급여는 회사 인사부 또는 퇴직연금 운용 금융기관에서
              확인하셔야 합니다. DC형과 IRP는 운용 수익률에 따라 결과가 크게 달라질 수 있습니다.
              상세 계산은 <Link href="/tools/finance/severance" className="text-electric font-bold underline">
                퇴직금 정밀 계산기
              </Link>를 이용하세요.
            </p>
          </div>

          <RelatedCalculators currentPath="/calc/severance-vs-pension" />
        </div>
      </main>
    </>
  );
}
