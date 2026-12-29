// src/lib/guideContentRevisions.season2027.ts
//
// 2027년 1~3월 철에 맞춰 본문을 새로 쓴 글 — 화면·OG·Article·사이트맵 날짜와 가이드 목록 순서에 함께 쓴다.
// 둘째 줄의 네 편은 연봉협상 철(12월 말~3월) 글이다: 이직 인상률·협상 결렬·동결과 삭감·연봉 계약서.
// 날짜 칩은 광고 위에 있다. 여기 넣는 글은 모든 폭에서 광고가 내려가지 않는지 잰 글만이다(docs/ad-experiments.md).
// 새 지급률이나 국세청 안내가 나와 본문을 다시 고치면 이 날짜를 그날로 올린다. 서버 전용(클라이언트 번들에 싣지 않는다).
export const GUIDE_SEASON_2027_DAY = "2026-12-26";

/** 연봉협상 철 네 편과 성과급 금액별 세금표를 새로 쓴 날 */
export const GUIDE_RAISE_SEASON_DAY = "2026-12-26";

/** 처우협의·연봉협상 메일 글과 연차수당 세금 글을 새로 쓴 날 */
export const GUIDE_WORDS_DAY = "2026-12-27";

/** 가입이 끝난 청년도약계좌 글을 청년미래적금 글로 새로 쓴 날 — 3차 모집 날짜가 나와 고치면 그날로 올린다 */
export const GUIDE_YOUTH_DAY = "2026-12-27";

/** 근로장려금 글을 2027년 신청기간·지급일로 새로 쓴 날 — 지급일이나 신청 안내가 나와 고치면 그날로 올린다 */
export const GUIDE_EITC_DAY = "2026-12-27";

/** 고용보험료율 1.0%(2026-12-29 국무회의 의결)로 2027년 세후 금액을 다시 셈한 날 */
export const GUIDE_RATES_DAY = "2026-12-29";
const RATES = ["annual-leave-refund-2026", "lg-hyundai-posco-bonus-2026", "samsung-opi-forecast-2027"];

const RAISE_SEASON = ["bonus-1eok-net-payment-2026", "job-change-salary-jump-2026", "salary-negotiation-real-scripts-2026", "salary-negotiation-secret", "work-contract-check-7-2026"];

const WORDS = ["annual-leave-refund-2026", "salary-negotiation-script-2026"];

export const GUIDE_CONTENT_REVISED_SEASON_2027: Readonly<Record<string, string>> = Object.fromEntries(
  [
    "hometax-year-end-preview-2026", "lg-hyundai-posco-bonus-2026", "samsung-opi-forecast-2027", "year-end-tax-2026",
  ].map((slug) => [slug, GUIDE_SEASON_2027_DAY]).concat(RAISE_SEASON.map((slug) => [slug, GUIDE_RAISE_SEASON_DAY]), WORDS.map((slug) => [slug, GUIDE_WORDS_DAY]), [["youth-jump-account-2026", GUIDE_YOUTH_DAY], ["earned-income-credit-2026", GUIDE_EITC_DAY]], RATES.map((slug) => [slug, GUIDE_RATES_DAY])), // 뒤에 있는 날이 이긴다
);
