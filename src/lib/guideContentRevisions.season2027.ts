// src/lib/guideContentRevisions.season2027.ts
//
// 2027년 1~2월 철에 맞춰 본문을 새로 쓴 글 — 화면·OG·Article·사이트맵 날짜와 가이드 목록 순서에 함께 쓴다.
// 날짜 칩은 광고 위에 있다. 여기 넣는 글은 모든 폭에서 광고가 내려가지 않는지 잰 글만이다(docs/ad-experiments.md).
// 새 지급률이 보도돼 본문을 다시 고치면 이 날짜를 그날로 올린다. 서버 전용(클라이언트 번들에 싣지 않는다).
export const GUIDE_SEASON_2027_DAY = "2026-12-26";

export const GUIDE_CONTENT_REVISED_SEASON_2027: Readonly<Record<string, string>> = Object.fromEntries(
  ["lg-hyundai-posco-bonus-2026", "samsung-opi-forecast-2027"].map((slug) => [slug, GUIDE_SEASON_2027_DAY]),
);
