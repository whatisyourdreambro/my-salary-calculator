// src/lib/enGuideSlugs.ts
//
// 영어 가이드 슬러그 목록 (본문 없는 경량 상수).
//
// 전역 Header 의 LocaleSwitcher(englishNavigation.ts 경유)와 미들웨어(englishRouteGuard.ts 경유)가
// 이 목록을 쓴다. 거기서 가이드 본문을 import 하면 전 페이지 First Load 와 미들웨어에 본문이 끌려온다.
// 둘 다 "이 슬러그의 영어판이 있는가"만 확인하므로 본문과 분리된 이 슬러그 상수만 import 한다.
//
// ⚠️ 영어 가이드를 추가/삭제하면 이 목록도 함께 갱신할 것 (어긋나면 englishRouteGuard.test.ts 가 실패한다).
//    출처: src/lib/guides/stock-deepdive-en.ts, src/lib/guides/hot-keywords-deepdive-en.ts
//    (sitemap.ts·/en/guides 는 enGuides 전체를 그대로 쓰므로 이 상수와 무관하게 정상 동작)
export const EN_GUIDE_SLUGS: ReadonlySet<string> = new Set([
  // stock-deepdive-en.ts
  "samsung-electronics-stock-2026",
  "samsung-employee-rsu-stock",
  "sk-hynix-stock-2026",
  "sk-hynix-employee-bonus-stock",
  "semiconductor-cycle-2026",
  "samsung-vs-hynix-employee-comparison",
  "chip-stock-tax-guide",
  "kospi-leader-stock-strategy",
  // hot-keywords-deepdive-en.ts
  "earned-income-credit-2026",
  "four-major-insurance-complete",
  "year-end-tax-deductions-guide",
  "health-insurance-2026-guide",
  "loan-types-comparison-2026",
]);
