// 2026-12-25 전체 점검에서 제목·설명·본문·광고 아래 보강 가운데 하나라도 실제로 고친 글.
// 운영판(6121c9485)과 새 판의 글 자료를 한 편씩 견주어 뽑았다(관련 글 카드만 달라진 글은 없다).
// 화면·OG·Article 날짜는 그대로 두고 사이트맵 lastmod·rss.xml 날짜만 그날로 올린다(guideSitemapDates.ts 머리 주석 ★ 규칙). 서버 전용.
export const GUIDE_FULL_REVIEW_DAY = "2026-12-25";
export const GUIDE_FULL_REVIEW_SLUGS: ReadonlySet<string> = new Set(`
  annual-leave-allowance annual-leave-refund-2026 annuity-retirement-order-2026 auto-insurance-comparison auto-loan-vs-lease-2026
  banker-starting-salary-2026 basic-pension-65-2026 big-corp-vs-mid-2026 bitcoin-halving-strategy bond-fund-distribution-tax-2026
  bond-investment-tax-2026 bonus-1eok-net-payment-2026 bonus-health-4-percent-2026 bonus-property-sell-same-year-2026
  bonus-split-payout-1000-saving-2026 bonus-tax-rate burdened-gift-strategy-2026 business-trip-expense-tax-2026 cancer-checkup-5-2026
  car-tax-annual-payment career-break-financial-plan career-change-mid-level career-gap-rehire-benefit-2026 carryover-loss-15year-2026
  cash-receipt-guide child-education-deduction-limit-2026 child-education-tax-strategy child-fund-gift-strategy-2026 child-gift-10year-rule-2026
  child-lifecycle-savings-2026 child-support-100-2026 child-tuition-tax-free-2026 childcare-support-comprehensive-2026 chip-rsu-stock-tax-2026
  chip-stock-tax-guide chuseok-bonus-tax-2026 commercial-office-capital-gains-2026 comprehensive-financial-income-2000-2026 comprehensive-income-tax
  consumption-tax-simple-vs-general-2026 coupang-fulfillment-night-pay-2026 couple-split-bonus-year-2026 cpa-salary-table-2026
  credit-card-deduction-30-40-strategy-2026 credit-score-850-strategy-2026 credit-score-management credit-score-up-2026 crypto-tax-2026
  crypto-tax-deferred-2027-2026 currency-exchange-2026 december-vs-january-bonus-2026 deloitte-anjin-salary-2026 dementia-insurance-2026
  dependent-check-before-bonus-2026 didimdol-newborn-special-loan-2026 digital-nomad-visa-korea-2026 dismissal-procedure-2026
  dividend-vs-growth-tax-2026 dollar-investment domestic-vs-overseas-etf-tax-2026 donation-tax-credit earned-income-credit-2026
  earned-income-deduction-2026 elder-care-insurance-2026 employee-stock-ownership-2026 employer-blacklist-check-2026 energy-voucher-2026 etf-beginner
  executive-bonus-corporate-limit-2026 family-trust-2026 farmland-forest-capital-gains-2026 financial-income-tax fire-movement-realistic-2026
  first-home-2026-strategy first-job-financial-setup first-job-salary-negotiation foreign-bonus-structure-2026 foreign-company-korea-2026
  foreign-flat-tax-19-2026 four-insurance-ceiling-summary-2026 four-major-insurance-complete freelancer-tax-essentials fund-sell-timing-tax-2026
  fund-vs-etf-2026 fx-gain-tax-2026 gangnam-vs-gangbuk-prop-tax-2026 gap-investment-risk gift-children-with-bonus-2026 gift-vs-transfer-asset-2026
  happy-housing-qualifications hbm-supercycle-worker-2026 health-insurance-2026-guide health-insurance-continue-after-retire-2026
  health-insurance-vs-life-insurance hl-mando-salary-2026 hometax-year-end-preview-2026 implant-dental-medical-deduction-2026
  industrial-accident-benefit-2026 industry-best-jobs-2026 inheritance-tax-2026 internet-bank-savings-5percent-2026 ipo-strategy
  irp-pension-isa-comparison-2026 irp-pension-payout-tax-2026 irp-pension-year-end-2026 isa-account-guide isa-maturity-tax-saving-2026
  isa-vs-pension-savings it-service-big3-salary-2026 jeonse-scam-prevention jeonse-vs-monthly-rent-2026 job-change-salary-jump-2026 kai-salary-2026
  kakao-rsu-tax-saving-2026 korean-bond-investment kospi-leader-stock-strategy lease-right-transfer-tax-2026 lg-hyundai-posco-bonus-2026
  life-expectancy-asset-2026 linkedin-networking loan-types-comparison-2026 low-income-support-4benefits-2026 marriage-tax-benefits-2026
  minimum-wage-2026 minimum-wage-impact-2026 minus-loan-vs-credit-loan-2026 monthly-rent-tax-credit mortgage-refinance-guide-2026
  moving-company-bonus-2026 multi-home-heavy-tax-2026 national-pension-strategy-2026 naver-rsu-tax-strategy-2026 nekarakubae-salary-truth
  newborn-special-loan-application-2026 newlywed-asset-tax-saving-2026 newlywed-child-birth-benefit-2026 newlywed-deduction-first-year-2026
  newlywed-didimdol-bomgijari-2026 newlywed-joint-ownership-2026 newlywed-loan-limit-2x-2026 newlywed-tax-benefits-2026 officetel-investment
  one-home-capital-gains-12eok-2026 one-home-prop-tax-12eok-2026 optional-continue-after-bonus-2026 other-income-tax-strategy-2026
  out-of-pocket-limit-2026 overseas-resident-tax-2026 overtime-night-holiday-pay-2026 overtime-pay-calculation overtime-proof-claim-2026
  p2p-investment-risk p2p-investment-tax-2026 parcel-vs-occupancy-right-tax-2026 parent-support-deduction-integration-2026 parental-leave-6plus6-2026
  parental-leave-complete-guide pension-savings-fund performance-pay-complete-2026 personal-vs-corporation-tax-2026
  postpartum-medical-deduction-200man-2026 power-company-salary-2026 property-downsizing-1home-2026 public-company-salary-ranking-2026
  public-sector-vs-private real-estate-capital-gains-2026 real-estate-tax-comprehensive real-estate-vs-stock real-life-insurance-combo-2026
  reconstruction-redevelopment redevelopment-tax-3-step-2026 reits-investment reits-tax-vs-direct-real-estate-2026 remote-work-tax-2026
  remote-work-tools rent-deposit-protection rental-business-prop-tax-exclusion-2026 rental-dispute-protection-2026 rental-income-2000man-tax-2026
  rental-income-tax-2026 rental-report-obligation-2026 resume-writing-tips retention-bonus-3year-split-2026 retirement-home-strategy-2026
  retirement-planning reverse-mortgage-2026 rule-of-72 salary-guide-2026 salary-negotiation-real-scripts-2026 salary-negotiation-script-2026
  salary-peak-system samsung-bonus-treasury-stock-15-trillion-2026 samsung-ds-special-bonus-details-oct-2026 samsung-electronics-stock-2026
  samsung-employee-rsu-stock samsung-hynix-2026-deepdive samsung-medison-salary-2026 samsung-opi-forecast-2027 samsung-opi-tai-complete-2026
  samsung-special-bonus-q3-preview-2027 samsung-vs-hynix-employee-comparison samsung-vs-sk-hynix-stock-bonus-2026 samsung-wage-negotiation-2026
  semiconductor-cycle-2026 semiconductor-entry-salary-2026 semiconductor-performance-bonus-tax severance-lump-vs-irp-2026 severance-pay-guide
  sexual-harassment-protection-2026 side-hustle-tax-2026 side-income-tax-pipeline sign-on-bonus-tax-2026 signing-bonus-strategy sk-ax-salary-2026
  sk-hynix-bonus-renegotiation-sept-2026 sk-hynix-employee-bonus-stock sk-hynix-ps-cash-vs-stock-scenarios-2026 sk-hynix-ps-forecast-2027
  sk-hynix-ps-history-2026-prospect sk-hynix-stock-2026 sk-hynix-wage-2026 standard-vs-special-deduction-2026 stock-investment-beginner-2026
  stock-option-exercise-timing-2026 stock-option-with-bonus-2026 stock-options-rsu-valuation subscription-account-tips tax-amnesty-self-report-2026
  tax-free-meal-commute-2026 tax-reduction-disabled-2026 tax-refund-mistakes-2026 toss-rsu-ipo-tax-2026 total-income-adjustment-bonus-2026
  unemployment-benefits-complete unemployment-insurance-2026 us-dividend-withholding-15-2026 us-stock-tax-saving-5strategies-2026 us-treasury-bond
  vat-filing-2026 vat-refund-2026 veteran-benefit-2026 voluntary-vs-recommended-resignation-2026 wage-delayed-claim-2026 work-contract-check-7-2026
  year-end-tax-2026 year-end-tax-deductions-guide year-end-tax-refund-secrets-2026 youth-3account-combination-2026 youth-benefits-2026
  youth-housing-dream-1eok-2026 youth-housing-dream-account-detail-2026 youth-housing-station youth-investment-savings-tax-free-2026
  youth-jump-account-2026 youth-k-pass-mass-transit-2026 youth-leap-account-2026 youth-monthly-rent-support-2026 youth-subscription-60points-2026
`.trim().split(/\s+/));
