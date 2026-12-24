// src/lib/simpleCalculators/types.ts

export interface CalculatorField {
 /** 입력 필드 식별자 (compute 함수의 input 키) */
 name: string;
 /** 사용자에게 보여지는 라벨 */
 label: string;
 /** 초기값 */
 defaultValue: number;
 /** 단위 표기 (예: "원", "%", "년") */
 suffix?: string;
 /** 입력 단계 (slider step) */
 step?: number;
 /** 최소값 */
 min?: number;
 /** 최대값 */
 max?: number;
 /** 도움말 텍스트 */
 hint?: string;
}

export interface CalculatorResult {
 /** A condition outside this model has no numeric result; show the note instead. */
 status?: "invalid";
 /** 핵심 결과 (강조 표시) */
 primary: { label: string; value: number; suffix?: string };
 /** 추가 결과 (작게 표시) */
 secondary?: Array<{ label: string; value: number; suffix?: string }>;
 /** 결과 해석/조언 */
 note?: string;
}

export interface CalculatorFaq {
 q: string;
 a: string;
}

/** 계산 방법의 근거 링크 — 화면의 '공식 계산방법 참고' 블록에 그대로 나간다. 호스트 정책: sourcePolicy.ts */
export interface CalculatorSource {
 title: string;
 url: string;
}

export interface CalculatorDef {
 slug: string;
 title: string;
 description: string;
 category:
 | "tax"
 | "salary"
 | "loan"
 | "real-estate"
 | "investment"
 | "insurance"
 | "business"
 | "life"
 | "health"
 | "family"
 | "career"
 | "currency";
 categoryLabel: string;
 keywords: string[];
 fields: CalculatorField[];
 compute: (inputs: Record<string, number>) => CalculatorResult;
 /** 결과 하단에 표시될 추가 설명 (선택) */
 explanation?: string;
 /** 장문 본문(S3-1, 2026-09-12) — 화면에서 explanation 바로 아래에 이어 렌더. seoText 가 읽지 않으므로 메타 무영향(explanation 은 description<60자일 때 메타에 붙는다). 600~1,000자 권장, 게이트 1,200. */
 details?: string;
 /** 계산 공식 (예: "산출세액 = 과세표준 × 세율 - 누진공제") */
 formula?: string;
 /** 자주 묻는 질문 (FAQPage Schema.org 자동 노출) */
 faqs?: CalculatorFaq[];
 /** 유의사항·주의 (불릿 리스트) */
 caveats?: string[];
 /** 관련 계산기 슬러그 (3~5개 권장) */
 relatedSlugs?: string[];
 /**
  * 공개일(YYYY-MM-DD, KST). 사이트맵 날짜로 쓰이고, "2026-09-10" 은 /calc 목록의 '새 계산기' 거르기 기준이기도 하다
  * (CalcIndexClient.tsx). 그래서 expandedFinance/Practical 의 내용 수정일은 여기가 아니라 modifiedAt 에 적는다.
  */
 publishedAt?: string;
 /** 설명·FAQ·계산이 실제로 바뀐 날(YYYY-MM-DD, KST). 화면에는 나오지 않는다. 사이트맵(sitemap.ts)이 이 값을 publishedAt 보다 먼저 읽도록 이어야 검색엔진에 전해진다. */
 modifiedAt?: string;
 /** Public references explaining the model or calculation method. */
 sources?: CalculatorSource[];
 /**
  * 마지막 광고 아래(calc/layout 맨 끝)에만 싣는 장문 본문 묶음 — afterAdsBodies.ts 가 있는 슬러그만(운영자 결정 G7, 2026-11-18 R5 재착지).
  * SimpleCalculatorView 는 읽지 않는다(toClientCalculator 가 떼어 냄). 광고 위 FAQ·유의사항·출처는 위 필드 그대로다.
  */
 afterAds?: CalcAfterAdsBody;
}

/** 마지막 광고 아래 본문 — 화면은 CalcAfterAdsBody(CalcAfterAdsLink 가 next/dynamic 으로 부름) */
export interface CalcAfterAdsBody {
 /** 장문 본문 — 문단은 줄바꿈 두 개로 나눈다(whitespace-pre-line). 600~1,200자, HTML 없음 */
 details: string;
 /** 광고 아래에만 싣는 FAQ(광고 위 FAQ 는 faqs 그대로) */
 faqs: CalculatorFaq[];
 /** 슬러그별 유의사항(광고 위 유의사항은 caveats 그대로) */
 caveats: string[];
 /** 공식 근거 2건 — OFFICIAL_SOURCE_HOSTS 만 */
 sources: CalculatorSource[];
}

/**
 * 서버 → 클라이언트 props 로 직렬화 가능한 정의 (compute 함수 제외).
 * /calc/[slug] 페이지가 텍스트·필드를 이 형태로 넘기고, 클라이언트는 compute 만
 * computeLoader 로 지연 로드한다 (2026-09-11 번들 분리).
 */
export type ClientCalculatorDef = Omit<CalculatorDef, "compute" | "afterAds"> & {
 /** relatedSlugs 를 서버에서 카드 데이터로 풀어 둔 것 — 클라이언트가 레지스트리 없이 링크를 그린다. */
 relatedCards?: Array<{ slug: string; title: string; description: string }>;
 /** 같은 의도의 정밀 페이지 링크 (twins.ts) — 결과 직후 첫 번째 다음 단계로 노출 */
 precisionTwin?: { href: string; title: string };
};
