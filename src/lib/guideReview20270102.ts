// 2026-12-29~31 에 공포·고시된 2027년 기준과 정부 책자 「2027년부터 이렇게 달라집니다」(2026-12-31)로 본문이나 광고 아래 보강을 고친 글.
// 실업급여 상한 70,568원·취업 기준 월 보수 80만원, 출산휴가 급여 225만원, 중소기업 감면 권역, 연차 반일 사용, 건강보험료 상한, 생산적금융 ISA 상품 시기.
// 1월 1일 목록(guideReview20270101.ts)에 있던 글은 그 목록에서 빼고 여기로 옮겼다 — 한 글은 마지막으로 고친 날 한 곳에만 둔다.
// 화면·OG·Article 날짜는 그대로 두고 사이트맵 lastmod·rss.xml 날짜만 그날로 올린다(guideSitemapDates.ts 머리 주석 ★ 규칙). 서버 전용.
export const GUIDE_FACTS_DAY = "2027-01-02";
export const GUIDE_FACTS_SLUGS: ReadonlySet<string> = new Set(`
  annual-leave-refund-2026 career-gap-rehire-benefit-2026 child-support-100-2026 four-insurance-ceiling-summary-2026 isa-account-guide
  isa-maturity-tax-saving-2026 newlywed-child-birth-benefit-2026 parental-leave-complete-guide unemployment-benefits-complete
  unemployment-insurance-2026 youth-3account-combination-2026
`.trim().split(/\s+/));
