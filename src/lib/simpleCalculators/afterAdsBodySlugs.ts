// src/lib/simpleCalculators/afterAdsBodySlugs.ts
//
// 마지막 광고 아래 장문 본문(afterAdsBodies.ts)이 있는 간이 계산기 슬러그 — 화면 순서가 아니라 enrichments-ext-c.ts 순서.
// CalcAfterAdsLink(정적 import, /calc 전 페이지 layout 청크)는 이 목록만 읽고, 본문 데이터는 next/dynamic 청크로만 받는다.
// (운영자 결정 G7, 10월 028711270 의 모양 그대로 — 2026-11-18 R5 AFTERADS 재착지)

export const CALC_AFTER_ADS_BODY_SLUGS = [
  "tip-calculator",
  "discount-percent",
  "split-bill",
  "currency-converter",
  "fuel-cost-trip",
  "subscription-monthly",
  "electricity-bill",
  "water-bill",
  "delivery-fee-split",
  "time-zone-converter",
  "percent-of",
  "what-percent",
  "increase-decrease-percent",
  "unit-converter-length",
] as const;

export type CalcAfterAdsBodySlug = (typeof CALC_AFTER_ADS_BODY_SLUGS)[number];
