// src/lib/guideContentRevisions.review1225.ts
//
// 2026-12-25 전체 점검에서 본문을 크게 다시 쓴 글 가운데 지금 많이 찾는 연말정산·성과급 글의 본문 정정일.
// 상세 화면·OG·Article·사이트맵 날짜와 가이드 목록(/guides)의 '수정·발행일 기준' 순서에 함께 쓴다.
// 날짜 칩이 광고 위에 있어, 여기 있는 글은 모든 폭에서 광고가 내려가지 않는지 잰 글만 넣는다(tools/try-text, 2026-12-25).
// 연말정산 환급 실수 글과 SK하이닉스 PS 전망 글도 크게 고쳤지만, 날짜 숫자가 넓어져 448·449px 에서 광고가 4px 내려가 넣지 않았다.
// 삼성 OPI·LG전자 글은 그 뒤 새로 써서 guideContentRevisions.season2027.ts 로 옮겼다(2026-12-26).
// 조금만 고친 글은 사이트맵 날짜만 올린다(guideReview20261225.ts). 서버 전용(클라이언트 번들에 싣지 않는다).
export const GUIDE_REVIEW_1225_DAY = "2026-12-25";

export const GUIDE_CONTENT_REVISED_REVIEW_1225: Readonly<Record<string, string>> = Object.fromEntries(
  [
    // 세금·연말정산·임금
    "crypto-tax-deferred-2027-2026",
    "hometax-year-end-preview-2026",
    "newlywed-deduction-first-year-2026",
    "standard-vs-special-deduction-2026",
    "wage-delayed-claim-2026",
    "year-end-tax-deductions-guide",
    // 성과급
    "samsung-bonus-treasury-stock-15-trillion-2026",
    "samsung-opi-tai-complete-2026",
    "samsung-special-bonus-q3-preview-2027",
    "samsung-vs-sk-hynix-stock-bonus-2026",
    "semiconductor-entry-salary-2026",
    "sk-hynix-bonus-renegotiation-sept-2026",
  ].map((slug) => [slug, GUIDE_REVIEW_1225_DAY]),
);
