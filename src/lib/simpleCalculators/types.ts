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
 /** 단추로 고르는 칸 — compute 는 고른 value 를 숫자로 받는다. 막대도 치는 칸도 없다 */
 choices?: CalculatorChoice[];
 /** 달력에서 고르는 칸 — compute 는 20270111 꼴의 숫자를 받는다. 예시 값은 그 달의 며칠(1~28) */
 monthDay?: number;
 /** 이 날(한국 날짜)부터 예시 값이 바뀐다 — 최저시급·원천징수세율처럼 해가 바뀌면 달라지는 값. 날짜는 dated.ts 가 본다 */
 later?: { from: string; value: number };
 /** 다른 칸의 이름줄 오른쪽에 놓는 고르기 — 자리를 따로 쓰지 않는다 */
 beside?: string;
 /** 휴대폰에서도 반 칸만 쓴다(다음 반 칸과 한 줄에) */
 half?: boolean;
 /** 고른 값에 따라 달라지는 이름 — { by: "kind", 1: "입사일", 2: "마지막 근무일" } */
 names?: { by: string } & Record<number, string>;
}

export interface CalculatorChoice {
 value: number;
 /** 단추에 크게 적는 말 */
 label: string;
 /** 그 아래 작은 한마디 */
 caption?: string;
 /** 화면 읽기 도구가 이어서 읽는 설명 — 단추에 다 적지 못한 뜻 */
 say?: string;
 /** 고를 때 함께 바꾸는 다른 칸의 값 */
 sets?: Record<string, number>;
 /** 고를 때 함께 바꾸는 다른 칸의 예시 — 손대지 않은 칸만 바뀌고, 친 값은 그대로 둔다 */
 example?: Record<string, number>;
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
 /** 짧은 이름 — 다른 쪽의 카드·목록·검색과 이동 경로에 쓴다. heading 이 없으면 이 쪽의 제목(h1)도 이것이다 */
 title: string;
 /** 이 쪽의 제목(h1). 카드에는 쓰지 않는다 */
 heading?: string;
 /** 카드의 한 줄 설명 */
 description: string;
 /** 이 쪽 제목 아래의 첫 문장. 없으면 description */
 lead?: string;
 /** 검색 결과의 제목·설명을 직접 적을 때(seoText.ts 의 규칙 대신) — 34자·160자 안에서 */
 seo?: { title: string; description: string };
 /** 결과 금액 아래의 "≈ 96만원" 줄을 두지 않는다 — 만원 아래까지 보아야 하는 금액 */
 exact?: boolean;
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
