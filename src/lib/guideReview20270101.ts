// 2027-01-01 전환에서 제목·설명·본문·광고 아래 보강의 요율·최저임금·금액을 실제로 고친 글.
// 둘째 줄 묶음은 세금 가이드의 사실 정정(tax-deepdive.ts, 운영자 승인 2027-01-01).
// 12월 26일판과 전환판의 글 자료를 한 편씩 견주어 뽑았다(관련 글 카드만 달라진 글은 없다).
// 화면·OG·Article 날짜는 그대로 두고 사이트맵 lastmod·rss.xml 날짜만 그날로 올린다(guideSitemapDates.ts 머리 주석 ★ 규칙). 서버 전용.
export const GUIDE_RATE_SWITCH_DAY = "2027-01-01";
export const GUIDE_RATE_SWITCH_SLUGS: ReadonlySet<string> = new Set(`
  big-corp-vs-mid-2026 career-change-mid-level industry-best-jobs-2026
  bonus-tax-rate career-break-financial-plan career-gap-rehire-benefit-2026 child-support-100-2026 childcare-support-comprehensive-2026
  comprehensive-income-tax coupang-fulfillment-night-pay-2026 financial-income-tax first-job-financial-setup four-major-insurance-complete
  health-insurance-2026-guide low-income-support-4benefits-2026 minimum-wage-2026 minimum-wage-impact-2026 national-pension-strategy-2026
  nekarakubae-salary-truth overtime-pay-calculation retirement-planning-30s salary-guide-2026 salary-peak-system side-income-tax-pipeline
  comprehensive-income-tax-2026 n-job-tax-2026 real-estate-capital-gains-2026 crypto-tax-2026 social-insurance-reduction inheritance-tax-strategy individual-vs-corporate-tax year-end-tax-13-tips-2026
  side-project-income unemployment-benefits-complete unemployment-insurance-2026 youth-benefits-2026
`.trim().split(/\s+/));
