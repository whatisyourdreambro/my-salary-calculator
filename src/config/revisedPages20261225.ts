// 2026-12-25 전체 점검에서 화면 글(제목·설명·본문·표의 값)이 실제로 달라진 쪽.
// 운영판(6121c9485)과 새 판을 각각 빌드해 화면 글을 한 쪽씩 견주어 뽑았다. 관련 카드의 다른 쪽 제목만 바뀐 쪽은 넣지 않았다.
// 사이트맵 lastmod 와 정적 쪽 JSON-LD dateModified 에 쓴다(src/config/pageContentRevisions.ts). 회사·공시기업·가이드는 각자의 날짜 규칙이 따로 있다.
// 다음에 쪽을 고치면 이 목록을 늘리지 말고 그날의 목록이나 ROUTE_OVERRIDES 를 쓴다. 서버 전용(클라이언트에서 가져오지 않는다).
const BY_PREFIX: Readonly<Record<string, string>> = {
  '/': `
    about auto-tax-2026 basic-pension-2026 calc car-loan career-stages-2026 chuseok-bonus-2026 civil-servant-pay-2026 civil-servant-pay-2027
    credit-card-deduction-2026 donation-tax-credit-2026 earned-income-credit embed en fire-calculator firefighter-pay-2026 fortune-2026 fun glossary
    guides health-checkup-2026 health-insurance-2026 health-insurance-dependent health-insurance-fee-2026 home-loan income-tax-2026 industry job lotto
    mbti-salary medical-tax-credit-2026 military-pay-2026 minimum-wage-2026 minimum-wage-2027 national-pension-estimate-2026 new-employee-2026
    new-employee-salary-2026 parental-leave police-pay-2026 privacy property-holding-tax-2026 public-institutions qna rent-tax-credit-2026
    retirement-pension-2026 salary-db salary-raise-2026 samsung-negotiation-2026 savings-interest-2026 social-insurance-rates-2026
    social-insurance-rates-2027 tax-changes-2026 tax-rates-2026 tax-reform-2026 teacher-pay-2026 unemployment-benefit weekly-holiday-allowance-2026
    year-end-tax year-end-tax-2026 year-end-tax-2027 year-end-tax-checklist year-end-tax-mid-resign year-end-tax-preview year-end-tax-settlement-2026`,
  '/calc/': `
    2026-year alimony-quick annual-leave-days annual-leave-pay-quick auto-insurance-quick baby-yearly-cost bmi-quick bond-yield-quick bonus-calculators
    bonus-home-plan bullet-loan business-cashflow-runway business-margin-quick celltrion-bonus child-deduction childcare-fee civil-servant-net-pay
    compound-interest-quick comprehensive-property-tax-quick corporate-tax-quick currency-converter daily-calorie-quick daily-pay
    debt-consolidation-payment delivery-fee-split dependent-check deposit-equivalent discount-percent dividend-tax-quick dividend-yield-quick
    doosan-enerbility-bonus dual-income-year-end earned-income-tax-quick electricity-bill employee-cost-quick etf-fee-impact exchange-impact-quick
    fire-target fuel-cost-trip gs-caltex-bonus hanwha-aerospace-bonus hd-hyundai-bonus holiday-bonus hourly-billing-rate hourly-to-yearly
    housing-affordability-quick housing-subscription hyundai-bonus hyundai-mobis-bonus hyundai-rotem-bonus import-tax-quick incentive-tax
    increase-decrease-percent inflation-impact-quick interest-tax-quick inventory-order-quantity irregular-income-baseline january-bonus jeonse-loan
    jeonse-loan-cost jeonse-vs-monthly-cost kakao-bonus kepco-bonus kia-bonus level-principal-payment lg-chem-bonus lg-display-bonus lg-energy-bonus
    life-insurance-needs loan-interest-principal-split loan-refinance-savings loan-total-interest ltv-quick medical-expense-coverage monthly-installment
    monthly-rent-tax-credit-quick mortgage-monthly-quick moving-cost-quick naver-bonus offer-compare ordinary-wage parental-leave-household-gap
    pension-hike-2027 percent-of portfolio-allocation posco-bonus prepayment-fee-quick property-tax-quick real-estate-capital-gains-quick
    real-return-quick refinance-break-even registration-tax-quick relocation-payback rental-yield rule-of-72-quick s-oil-bonus salary-purchasing-power
    samsung-biologics-bonus samsung-bonus samsung-display-bonus samsung-sdi-bonus savings-contribution-pause savings-goal-time savings-ladder-cashflow
    savings-rate-after-raise savings-start-delay severance-pay-quick severance-vs-pension side-business-net simple-vs-general-vat sinking-fund-monthly
    sk-hynix-bonus sk-innovation-bonus sleep-cycle-quick smb-income-tax-break split-bill stock-capital-gains-quick stock-pl-quick storage-unit-cost
    subscription-monthly systematic-withdrawal-runway time-zone-converter tip-calculator travel-insurance-quick unemployment-benefit unit-converter-length
    vacancy-carrying-cost vacation-pay vat-quick voluntary-retirement water-bill wedding-cost-quick weekend-pay-quick what-percent wholesale-price-target
    year-end-bonus year-end-bonus-tax`,
  '/company/': `
    simulator`,
  '/en/': `
    flat-tax help season`,
  '/en/guides/': `
    earned-income-credit-2026 year-end-tax-deductions-guide`,
  '/en/tools/': `
    salary-raise`,
  '/fun/': `
    asset-allocator financial-mbti fortune lunch-roulette rank rich-dna-test salary-rank spending-test`,
  '/guides/category/': `
    basics career invest real-estate salary stock tax`,
  '/hub/': `
    career insurance tax-saving`,
  '/insights/': `
    bonus-payout-history-2026 entry-salary-by-industry-2026 listed-avg-salary-top100-2026`,
  '/pro/': `
    career-planner`,
  '/salary-db/': `
    listed ranking`,
  '/table/2026/': `
    annual hourly monthly`,
  '/table/2027/': `
    annual hourly monthly weekly`,
  '/tools/': `
    deposit life loan math real-estate`,
  '/tools/date/': `
    work-days`,
  '/tools/finance/': `
    dividend-tax stock-tax`,
  '/tools/life/': `
    subscription`,
  '/tools/math/': `
    percent`,
  '/tools/real-estate/': `
    acquisition-tax dsr ltv`,
};
const REVISED: ReadonlySet<string> = new Set([
  '/', // 홈
  ...Object.entries(BY_PREFIX).flatMap(([prefix, names]) => names.trim().split(/\s+/).map((name) => `${prefix}${name}`)),
]);
/** 같은 묶음의 모든 쪽에서 글이 달라진 주소 모양 */
const REVISED_FAMILIES: readonly RegExp[] = [
  /^\/salary\/\d+$/,
  /^\/monthly\/\d+$/,
  /^\/qna\/[^/]+$/,
  /^\/glossary\/[^/]+$/,
  /^\/region\/[^/]+$/,
  /^\/job\/[^/]+$/,
];

/** path 는 사이트맵 주소의 경로(한글은 퍼센트 부호로 적힌 채여도 된다) */
export function isRevisedOn20261225(path: string): boolean {
  let decoded = path;
  try { decoded = decodeURIComponent(path); } catch { /* 잘못된 퍼센트 부호 — 적힌 그대로 본다 */ }
  return REVISED.has(decoded) || REVISED_FAMILIES.some((family) => family.test(decoded));
}

export const REVISED_ON_20261225_PATHS: ReadonlySet<string> = REVISED;
