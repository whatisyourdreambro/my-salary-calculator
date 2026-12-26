// 회사 쪽 제목에 '성과급'을 넣는 회사 — '{회사} 연봉·성과급 2026 — …' (2026-12-27)
// 왜: '{회사} 성과급'으로 찾는 사람이 많은데(검색 제안으로 확인) 제목에는 연봉만 있었다. 쪽이 성과급의 비율이나 금액을 연도와 함께 적은 곳만 넣는다.
// 뺀 후보: 쿠팡·토스(직원 지급률이 공개된 적 없음), 현대오토에버(쪽에 성과급 사실이 없음).
// 회사를 더하려면 사실부터 싣는다(companyBonusLines.ts 나 companyPay/below) — y27CompanyBonusTitles.test.ts 가 붙잡는다. 제목은 seo.ts buildCompanyMetadata 가 만든다.
// 가벼운 파일로 둔다 — 쪽 수정일(src/lib/pageModified.ts)도 이 목록을 읽는다.
export const COMPANY_BONUS_TITLE_IDS: ReadonlySet<string> = new Set([
  "hyundai-steel", "hanwha-ocean", "korail", "samsung-electro-mechanics", "samsung-cnt", "lg-innotek", "kt", "lgelectronics", "kakao", "posco", "nexon", "samsung-sds",
  "korean-air", "hyundai-marine", "hanwha-systems", "semes", "samsung-heavy", "hmm", "hanwha-solutions", "korea-zinc", "lh", "lg-cns", "db-hitek",
]);

/** 위 회사 제목의 길이 한도(사이트 이름까지) — 넘으면 끝의 '직급별 연봉표'를 '연봉표'로 줄인다. 금액은 빼지 않는다 */
export const COMPANY_BONUS_TITLE_MAX_CHARS = 60;
