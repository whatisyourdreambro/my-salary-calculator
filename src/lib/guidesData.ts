// src/lib/guidesData.ts
//
// 가이드 "메타 인터페이스" — 타입·카테고리·카드 메타(본문 제외)만 제공.
// ★본문(content)은 guidesContent.ts 로 물리 분리 (2026-08-26 Phase 4 배포 1):
//   이 모듈은 본문 모듈을 일절 import 하지 않으므로, 홈(FeaturedGuides)·목록·
//   헤더 검색(searchIndex)이 이 모듈을 import 해도 본문 ~1.5MB 청크가 딸려
//   들어가지 않는다.
// - 본문이 필요한 소비처(상세 페이지·rss.xml·sitemap·relatedGuides·빌드 스크립트)는
//   guidesContent.ts 의 guides/koGuides/enGuides 를 사용할 것.
// - 카드 배열의 실데이터는 prebuild 산출물 guidesMeta.generated.ts 에서 온다
//   (scripts/gen-guides-meta.ts 가 guidesContent 에서 추출 — 정본은 guidesContent.
//   빌드마다 재생성되므로 드리프트는 자동 치유된다).

import { guideCards } from "./guidesMeta.generated";

export type GuideLang = 'ko' | 'en';

export interface Guide {
 slug: string;
 title: string;
 description: string;
 category: string;
 tags: string[];
 level: '초급' | '중급' | '고급' | 'Beginner' | 'Intermediate' | 'Advanced';
 publishedDate: string;
 /** 실제 본문·근거를 갱신한 날짜(YYYY-MM-DD). 없으면 발행일을 사용한다. */
 modifiedDate?: string;
 /** 과거 메타데이터 호환용. 실측 출처·기간이 없어 표시·정렬·추천에 사용하지 않는다. */
 views: number;
 content: string;
 /**
  * 검색 결과(meta description) 전용 설명. 없으면 description 을 쓴다.
  * 화면의 TL;DR·카드에는 쓰지 않는다 — 본문 광고 위 높이를 바꾸지 않기 위해
  * guides/[slug] generateMetadata 에서만 읽는다 (META-07, 2026-09-25).
  */
 metaDescription?: string;
 /**
  * 검색 결과 제목(<title>·OG) 전용. 없으면 title 을 쓴다. 화면 제목(h1)·카드·RSS·사이트맵은 title 그대로다.
  * 카드 제목에 넣으면 /guides 태그 목록(?q=실업급여·퇴사)에 카드가 늘거나 카드가 한 줄 높아져 아래 광고가 내려갈 때 쓴다 (2026-12-26).
  */
 metaTitle?: string;
 /** 'ko' | 'en'. 미지정 시 'ko'로 간주 (기존 50개 가이드 호환) */
 lang?: GuideLang;
}

export const categories = [
 { id: "all", name: "전체보기" },
 { id: "연봉", name: "💰 연봉/급여" },
 { id: "세금", name: "💸 세금/절세" },
 { id: "투자", name: "📈 투자/재테크" },
 { id: "주식", name: "📊 주식/반도체" },
 { id: "부동산", name: "🏠 부동산" },
 { id: "커리어", name: "🚀 커리어" },
 { id: "기초", name: "🌱 금융기초" },
];

export const categoriesEn = [
 { id: "all", name: "All" },
 { id: "Salary", name: "💰 Salary & Pay" },
 { id: "Tax", name: "💸 Tax & Savings" },
 { id: "Investing", name: "📈 Investing" },
 { id: "Stocks", name: "📊 Stocks & Semiconductors" },
 { id: "RealEstate", name: "🏠 Real Estate" },
 { id: "Career", name: "🚀 Career" },
 { id: "Basics", name: "🌱 Finance Basics" },
];

// ─────────────────────────────────────────────────────────────
// 목록/카드 UI 전용 — 본문(content) 제외 경량 메타.
// contentChars: 본문 글자수 — 본문 없이 "실질 본문 보유" 판단용
// (FeaturedGuides 의 content.length > 1500 필터를 본문 import 없이 대체)
// ─────────────────────────────────────────────────────────────
// metaDescription·metaTitle 은 상세 페이지 메타 전용이라 카드 청크(목록·홈·검색)에서 뺀다.
export type GuideCardMeta = Omit<Guide, 'content' | 'metaDescription' | 'metaTitle'> & {
 /** 본문 글자수 (gen-guides-meta 산출) */
 contentChars: number;
};

export const koGuideCards: GuideCardMeta[] = guideCards.filter(
 (g) => g.lang === 'ko'
);
export const enGuideCards: GuideCardMeta[] = guideCards.filter(
 (g) => g.lang === 'en'
);
