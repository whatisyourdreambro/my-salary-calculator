"use client";

// 간이 계산기 H1 생활·환율 14종의 '마지막 광고 아래' 장문 본문 (운영자 결정 G7, 10월 028711270 — 2026-11-18 R5 AFTERADS 재착지).
// ★ 배치: CalcAfterAdsLink(calc/layout.tsx 맨 끝 — InArticleAd·쿠팡·HomeTopAd, 공유 fallback, 보도 요약 뒤)가 이 14개 경로에서만
//   next/dynamic 으로 부른다. SimpleCalculatorView(광고 위)에 두면 GuideMidAd·InArticleAd·하단 광고가 모바일에서 최대
//   1,800px 내려간다(10월 첫 준비본 1,123폭 실측) — 광고 위로 옮기지 말 것(2026-08-16 "광고 위 UI 삽입" 규칙).
// - 데이터는 afterAdsBodies.ts 만 읽는다. 이 컴포넌트와 함께 별도 청크라 /calc 의 다른 페이지 JS 에는 실리지 않는다.
// - SSR 에도 들어간다(usePathname·next/dynamic 모두 서버 렌더) → 크롤러가 본문·FAQ·출처를 읽는다. JSON-LD 는 없다.
// - 클래스는 모두 SimpleCalculatorView·CalcAfterAdsLink 가 이미 쓰는 것(CSS 산출물 무변경).
import { ArrowRight } from "lucide-react";
import type { CalcAfterAdsBody as CalcAfterAdsBodyData } from "@/lib/simpleCalculators/types";
import { CALC_AFTER_ADS_BODIES } from "@/lib/simpleCalculators/afterAdsBodies";

const BODIES: Readonly<Record<string, CalcAfterAdsBodyData | undefined>> = CALC_AFTER_ADS_BODIES;

export default function CalcAfterAdsBody({ slug }: { slug: string }) {
  const body = BODIES[slug];
  if (!body) return null;

  return (
    <section aria-labelledby="calc-after-ads-body-heading" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
      <h2 id="calc-after-ads-body-heading" className="mb-3 text-lg font-bold text-foreground">
        자세히 알아보기
      </h2>
      <p className="whitespace-pre-line text-base leading-7 text-muted-foreground">{body.details}</p>

      {body.faqs.length > 0 && (
        <>
          <h3 className="mb-3 mt-8 text-lg font-bold text-foreground">더 궁금한 점</h3>
          <div className="space-y-3">
            {body.faqs.map((item) => (
              <details key={item.q} className="group rounded-xl border border-border bg-background px-4">
                <summary className="flex min-h-12 cursor-pointer items-center justify-between gap-3 py-4 text-base font-semibold text-foreground">
                  <span>{item.q}</span>
                  <ArrowRight className="w-4 h-4 text-electric flex-shrink-0 mt-0.5 transition-transform group-open:rotate-90" />
                </summary>
                <p className="whitespace-pre-line border-t border-border py-4 text-base leading-7 text-muted-foreground">{item.a}</p>
              </details>
            ))}
          </div>
        </>
      )}

      {body.caveats.length > 0 && (
        <>
          <h3 className="mb-3 mt-8 text-lg font-bold text-foreground">확인할 점</h3>
          <ul className="space-y-2 text-base leading-7 text-muted-foreground">
            {body.caveats.map((item) => (
              <li key={item} className="flex gap-2">
                <span className="font-bold" aria-hidden="true">·</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      {body.sources.length > 0 && (
        <>
          <h3 className="mb-3 mt-8 text-lg font-bold text-foreground">공식 계산방법 참고</h3>
          <ul className="space-y-3">
            {body.sources.map((source) => (
              <li key={source.url}>
                <a href={source.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-link underline underline-offset-4">
                  {source.title}<span className="sr-only"> (새 창)</span><ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
