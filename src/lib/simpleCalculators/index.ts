// src/lib/simpleCalculators/index.ts
// Calculator registry and explanations shared by routes, search and sitemap.

import type { CalcAfterAdsBody, CalculatorDef, ClientCalculatorDef } from "./types";
import type { CalculatorBatch } from "./computeLoader";
import { PRECISION_TWINS } from "./twins";
import { CALC_AFTER_ADS_BODIES } from "./afterAdsBodies";
import { batch1Calculators } from "./batch1";
import { batch2Calculators } from "./batch2";
import { enrichmentMap, type Enrichment } from "./enrichments";
import { enrichmentsExtA } from "./enrichments-ext-a";
import { enrichmentsExtB } from "./enrichments-ext-b";
import { enrichmentsExtC } from "./enrichments-ext-c";
import { expandedFinanceCalculators } from "./expandedFinance";
import { expandedPracticalCalculators } from "./expandedPractical";
import { calculatorJourneyNeighbors } from "../calculatorJourneys";
import { dayInKorea, defaultOn } from "./dated";

const rawCalculators: CalculatorDef[] = [
 ...batch1Calculators,
 ...batch2Calculators,
 ...expandedFinanceCalculators,
 ...expandedPracticalCalculators,
];

// batch1·batch2 계산기의 설명·FAQ·출처 묶음 — enrichments 30종 + ext-a/b/c 70종
const mergedEnrichments = {
 ...enrichmentMap,
 ...enrichmentsExtA,
 ...enrichmentsExtB,
 ...enrichmentsExtC,
};

/**
 * enrichment(explanation·formula·faqs·caveats·relatedSlugs·sources)를 batch 정의 위에 얹는다.
 * 모든 필드가 `calc.x ?? enrichment.x` — batch 에 값이 있으면 enrichment 는 무시된다.
 * sources 도 같은 우선순위(2026-09-12, S3-1 기반): expandedFinance/Practical 정의에 적힌 sources 는 그대로 쓰고,
 * batch1·batch2 계산기는 enrichment 파일의 sources 가 '공식 계산방법 참고' 블록에 나간다.
 * 게이트: src/lib/__tests__/calcSources.test.ts (우선순위·https·중복·sourcePolicy 허용 호스트).
 */
export function mergeEnrichment(calc: CalculatorDef, enrichment: Enrichment | undefined): CalculatorDef {
 if (!enrichment) return calc;
 return {
 ...calc,
 explanation: calc.explanation ?? enrichment.explanation,
 formula: calc.formula ?? enrichment.formula,
 faqs: calc.faqs ?? enrichment.faqs,
 caveats: calc.caveats ?? enrichment.caveats,
 relatedSlugs: calc.relatedSlugs ?? enrichment.relatedSlugs,
 sources: calc.sources ?? enrichment.sources,
 details: calc.details ?? enrichment.details,
 };
}

/**
 * 마지막 광고 아래 본문(afterAdsBodies.ts, 운영자 결정 G7 — 2026-11-18 R5 재착지)을 afterAds 로 붙인다.
 * 광고 위 필드(explanation·details·faqs·caveats·sources)는 건드리지 않는다 — 화면 위쪽은 지금과 같은 높이.
 */
const afterAdsBodies: Readonly<Record<string, CalcAfterAdsBody | undefined>> = CALC_AFTER_ADS_BODIES;
function withAfterAds(calc: CalculatorDef): CalculatorDef {
 const body = afterAdsBodies[calc.slug];
 return body ? { ...calc, afterAds: body } : calc;
}

export const allCalculators: CalculatorDef[] = rawCalculators.map((calc) => withAfterAds(mergeEnrichment(calc, mergedEnrichments[calc.slug])));

export function getCalculatorBySlug(slug: string): CalculatorDef | undefined {
 return allCalculators.find((c) => c.slug === slug);
}

export function getAllSlugs(): string[] {
 return allCalculators.map((c) => c.slug);
}

// ── 클라이언트 번들 분리 (2026-09-11) ──────────────────────────────────────
// 아래 3개는 서버(page.tsx)에서만 쓴다. 클라이언트 컴포넌트는 이 모듈을 import 하지
// 말 것 — 202종 정의 전체(507KB 청크)가 다시 클라이언트 번들에 들어간다.
// (게이트: src/lib/__tests__/computeLoader.test.ts 가 SimpleCalculatorView 의 import 를 검사)

const BATCH_MEMBERSHIP: Array<[CalculatorBatch, ReadonlySet<string>]> = [
 ["batch1", new Set(batch1Calculators.map((c) => c.slug))],
 ["batch2", new Set(batch2Calculators.map((c) => c.slug))],
 ["expandedFinance", new Set(expandedFinanceCalculators.map((c) => c.slug))],
 ["expandedPractical", new Set(expandedPracticalCalculators.map((c) => c.slug))],
];

/** slug 가 속한 배치 파일 키 — computeLoader.ts 의 동적 import 키와 1:1. */
export function getCalculatorBatch(slug: string): CalculatorBatch | undefined {
 return BATCH_MEMBERSHIP.find(([, set]) => set.has(slug))?.[0];
}

/** compute 를 제외한 직렬화 가능 정의 (RSC props 용). */
export function toClientCalculator(def: CalculatorDef): ClientCalculatorDef {
 // compute(함수)와 afterAds(마지막 광고 아래 본문 — layout 끝 CalcAfterAdsBody 가 자기 청크로 그린다)를 떼어낸다
 // eslint-disable-next-line @typescript-eslint/no-unused-vars -- 위 두 필드만 버린다
 const { compute, afterAds, ...rest } = def;
 const previous = (def.relatedSlugs ?? []).filter(s => s !== def.slug && getCalculatorBySlug(s));
 // Preserve the existing card count and positions above ads. Only the relevant
 // destinations change; unknown/test definitions retain their original links.
 const relatedSlugs = [...new Set([...calculatorJourneyNeighbors(def.slug), ...previous])]
 .filter(s => s !== def.slug && getCalculatorBySlug(s)).slice(0, previous.length);
 const relatedCards = relatedSlugs
 .map((s) => getCalculatorBySlug(s))
 .filter((c): c is CalculatorDef => Boolean(c))
 .map((c) => ({ slug: c.slug, title: c.title, description: c.description }));
 return { ...rest, relatedSlugs, relatedCards, ...(PRECISION_TWINS[def.slug] ? { precisionTwin: PRECISION_TWINS[def.slug] } : {}) };
}

/** 필드 기본값으로 만든 입력 객체 — 서버 초기 결과 계산과 클라이언트 초기 state 가 같은 값을 쓴다. day: 예시 값을 맞출 한국 날짜(dated.ts) */
export function defaultInputsOf(def: Pick<CalculatorDef, "fields">, day = dayInKorea(new Date())): Record<string, number> {
 const init: Record<string, number> = {};
 for (const f of def.fields) init[f.name] = defaultOn(f, day);
 return init;
}
