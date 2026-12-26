// src/app/calc/bonus-dc-pension/page.tsx
//
// 성과급 퇴직연금(DC) 계산기 (2026-12-26 신설) — 성과급을 현금으로 받을 때와 회사가 DC 계좌에 넣을 때 남는 돈을 견준다.
// 계산 src/lib/bonusDcPension.ts, 입력·결과 Client.tsx, 글과 질문 article.ts.
// 광고 자리와 순서는 /calc/severance-vs-pension 과 같다:
//   Client(입력 → 결과 → CalcResultAd) → 글 앞부분 → GuideMidAd → 글 뒷부분 → InArticleAd → 질문 → 안내 → 관련 계산기.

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
import { Info, PiggyBank } from "lucide-react";
import BonusDcPensionClient from "./Client";
import { ARTICLE_AFTER_MID_AD, ARTICLE_BEFORE_MID_AD, FAQ_ITEMS, LAW_SOURCES, NEWS_SOURCES } from "./article";
import { staticRouteLastModified } from "@/app/sitemap";

const PATH = "/calc/bonus-dc-pension";
const NAME = "성과급 퇴직연금(DC) 계산기";

export const metadata: Metadata = buildToolMetadata({
  name: NAME,
  tagline: "현금과 세금 비교",
  title: `${NAME} — 현금과 세금 비교`,
  description:
    "성과급을 현금으로 받을 때와 퇴직연금(DC)에 넣을 때 남는 돈을 연봉, 적립 비율, 근속연수로 비교합니다. 2027년 세율과 보험료율, 퇴직소득세, 연금으로 나눠 받을 때 줄어드는 세금까지 셈합니다.",
  path: PATH,
  keywords: [
    "성과급 퇴직연금",
    "성과급 DC",
    "경영성과급 DC형",
    "SK하이닉스 성과급 DC",
    "현대차 성과급 퇴직연금",
    "퇴직소득세",
    "성과급 세금",
  ],
});

const PROSE_CLASS = `prose max-w-none dark:prose-invert
 prose-h2:mb-4 prose-h2:mt-10 prose-h2:text-2xl prose-h2:font-black prose-h2:text-navy
 prose-p:leading-relaxed prose-p:text-muted-foreground prose-li:text-muted-foreground
 prose-strong:font-bold prose-strong:text-foreground
 prose-a:font-bold prose-a:text-link prose-a:underline prose-a:underline-offset-4`;

const SOURCE_LINK = "underline underline-offset-2 hover:text-electric";

/** article.ts 의 글 조각 — 표에는 휴대폰용 클래스가 이미 달려 있다 */
function ArticleHtml({ html }: { html: string }) {
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}

export default function BonusDcPensionPage() {
  return (
    <>
      <JsonLd
        data={[
          softwareApplicationLd({
            name: NAME,
            description: "성과급을 현금으로 받을 때와 퇴직연금(DC)에 넣을 때 퇴직까지 남는 돈과 세금을 비교 계산합니다.",
            url: PATH,
            dateModified: staticRouteLastModified(PATH),
          }),
          autoBreadcrumbLd(PATH, { leafName: NAME }),
          faqLd(FAQ_ITEMS),
        ]}
      />

      <main className="min-h-screen pb-32 pt-24 px-4 font-sans bg-canvas dark:bg-canvas-950">
        <div className="max-w-3xl mx-auto">
          <header className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-black mb-5 bg-electric-10 text-electric border border-electric-30">
              <PiggyBank size={14} aria-hidden /> 2027년 세율과 보험료율
            </div>
            <h1 className="break-keep text-4xl sm:text-5xl font-black tracking-tight mb-3 text-navy dark:text-canvas-50" style={{ letterSpacing: "-0.04em" }}>
              {NAME}
            </h1>
            {/* 글 한 덩어리 — 굵은 조각으로 나누면 웹 글꼴이 도착할 때 줄이 밀린다(y27FontSwapShift.test.ts) */}
            <p className="break-keep text-lg font-medium text-muted-blue dark:text-canvas-300">
              현금으로 받을 때와 넣어 둘 때 남는 돈 비교
            </p>
          </header>

          <BonusDcPensionClient />

          {/* 콘텐츠 */}
          <article className={`${PROSE_CLASS} mb-10 mt-10`}>
            <ArticleHtml html={ARTICLE_BEFORE_MID_AD} />

            {/* 본문 중간 광고 */}
            <GuideMidAd />

            <ArticleHtml html={ARTICLE_AFTER_MID_AD} />
          </article>

          {/* 본문-FAQ 사이 광고 */}
          <InArticleAd />

          <section className="mb-10">
            <h2 className="text-2xl font-black text-navy dark:text-canvas-50 mb-5">자주 묻는 질문</h2>
            <div className="space-y-3">
              {FAQ_ITEMS.map((item) => (
                <details key={item.question} className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-5 group">
                  <summary className="cursor-pointer break-keep font-bold text-navy dark:text-canvas-50 flex items-center justify-between gap-3">
                    {item.question}
                    <span aria-hidden className="shrink-0 text-electric group-open:rotate-180 transition-transform">▾</span>
                  </summary>
                  <p className="mt-3 text-muted-blue dark:text-canvas-300 leading-relaxed text-sm">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>

          <div className="rounded-2xl p-5 mb-8 flex gap-3 bg-electric-5 border border-electric-20">
            <Info size={18} aria-hidden className="text-electric flex-shrink-0 mt-1" />
            <div className="min-w-0 space-y-3 text-xs text-muted-blue dark:text-canvas-300 leading-relaxed">
              <p>
                2027년 세율과 보험료율로 셈한 어림값이며 투자나 세무 자문이 아닙니다. 적립 방법과 비율은 회사 퇴직연금규약에서,
                실제로 뗀 세금은 원천징수영수증에서 확인하세요. 퇴직금만 따로 셈하려면{" "}
                <Link href="/tools/finance/severance" className="text-electric font-bold underline">
                  퇴직금 계산기
                </Link>
                를 이용하세요.
              </p>
              <p>
                법령(국가법령정보센터):{" "}
                {LAW_SOURCES.map((source, i) => (
                  <span key={source.url}>
                    {i > 0 && ", "}
                    <a href={source.url} target="_blank" rel="noopener noreferrer" className={SOURCE_LINK}>
                      {source.label}
                    </a>
                  </span>
                ))}
                . 회사 소식(언론 보도):{" "}
                {NEWS_SOURCES.map((source, i) => (
                  <span key={source.url}>
                    {i > 0 && ", "}
                    <a href={source.url} target="_blank" rel="noopener noreferrer" className={SOURCE_LINK}>
                      {source.label}
                    </a>
                  </span>
                ))}
                . 2026년 12월 26일에 확인했습니다.
              </p>
            </div>
          </div>

          <RelatedCalculators currentPath={PATH} />
        </div>
      </main>
    </>
  );
}
