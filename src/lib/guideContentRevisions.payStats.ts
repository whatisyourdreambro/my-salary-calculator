// src/lib/guideContentRevisions.payStats.ts
//
// 출처 없는 옛 글을 통계로 새로 쓴 연봉 세 편 — 화면·OG·Article·사이트맵 날짜와 가이드 목록(/guides) 순서에 함께 쓴다 (2026-12-26).
// '수정' 날짜 칩은 첫 광고 위에 새로 생긴다. 광고 위의 글을 줄여 320~1442px 모든 폭에서 광고가 종전보다 위에 있는 것을 재고 넣었다(docs/ad-experiments.md).
// 표의 숫자(src/data/payStats2026.ts)를 새 발표로 바꾸면 이 날짜를 그날로 올린다. 서버 전용(클라이언트 번들에 싣지 않는다).
export const GUIDE_PAY_STATS_DAY = "2026-12-26";

export const GUIDE_CONTENT_REVISED_PAY_STATS: Readonly<Record<string, string>> = Object.fromEntries(
  ["big-corp-vs-mid-2026", "career-change-mid-level", "industry-best-jobs-2026"].map((slug) => [slug, GUIDE_PAY_STATS_DAY]),
);
