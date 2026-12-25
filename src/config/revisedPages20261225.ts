// 2026-12-25 전체 점검에서 화면 글(제목·설명·본문·표의 값)이 실제로 달라진 쪽.
// 운영판(6121c9485)과 새 판을 각각 빌드해 화면 글을 한 쪽씩 견주어 뽑았다. 관련 카드의 다른 쪽 제목만 바뀐 쪽은 넣지 않았다.
// 사이트맵 lastmod 와 정적 쪽 JSON-LD dateModified 에 쓴다(src/config/pageContentRevisions.ts). 회사·공시기업·가이드는 각자의 날짜 규칙이 따로 있다.
// 다음에 쪽을 고치면 이 목록을 늘리지 말고 그날의 목록이나 ROUTE_OVERRIDES 를 쓴다. 서버 전용(클라이언트에서 가져오지 않는다).
const BY_PREFIX: Readonly<Record<string, string>> = {
  '/': `
    auto-tax-2026 basic-pension-2026 calc car-loan career-stages-2026 chuseok-bonus-2026 civil-servant-pay-2026 civil-servant-pay-2027
    credit-card-deduction-2026 donation-tax-credit-2026 earned-income-credit embed en fire-calculator firefighter-pay-2026 fortune-2026 fun glossary
    guides health-checkup-2026 health-insurance-2026 health-insurance-dependent health-insurance-fee-2026 home-loan income-tax-2026 industry insights job
    lotto mbti-salary medical-tax-credit-2026 military-pay-2026 minimum-wage-2026 minimum-wage-2027 money-check national-pension-estimate-2026
    new-employee-2026 new-employee-salary-2026 parental-leave police-pay-2026 privacy property-holding-tax-2026 public-institutions qna region
    rent-tax-credit-2026 retirement-pension-2026 salary-db salary-raise-2026 samsung-negotiation-2026 savings-interest-2026 social-insurance-rates-2026
    social-insurance-rates-2027 tax-changes-2026 tax-rates-2026 tax-reform-2026 teacher-pay-2026 tips tools/health/bmi unemployment-benefit
    weekly-holiday-allowance-2026 year-end-tax year-end-tax-2026 year-end-tax-2027 year-end-tax-checklist year-end-tax-mid-resign year-end-tax-preview
    year-end-tax-settlement-2026`,
  '/calc/': `
    2026-year alimony-quick annual-leave-days annual-leave-pay-quick auto-insurance-quick baby-yearly-cost bmi-quick bond-yield-quick bonus-calculators
    bonus-home-plan bonus-versus-raise bullet-loan business-cashflow-runway business-margin-quick cagr-quick celltrion-bonus child-deduction childcare-fee
    civil-servant-net-pay compound-interest-quick comprehensive-property-tax-quick corporate-tax-quick credit-line-daily-interest currency-converter
    daily-calorie-quick daily-pay debt-avalanche-vs-snowball debt-consolidation-payment delivery-fee-split dependent-check deposit-break-switch
    deposit-equivalent discount-percent dividend-tax-quick dividend-yield-quick dollar-cost-average doosan-enerbility-bonus dsr-quick dual-income-year-end
    earned-income-tax-quick electricity-bill emergency-fund-target employee-cost-quick etf-fee-impact exchange-impact-quick extra-payment-term fire-target
    fuel-cost-trip gift-tax-quick gs-caltex-bonus hanwha-aerospace-bonus hd-hyundai-bonus holiday-allowance-quick holiday-bonus home-maintenance-reserve
    hourly-billing-rate hourly-to-yearly housing-affordability-quick housing-subscription hyundai-bonus hyundai-mobis-bonus hyundai-rotem-bonus
    import-tax-quick incentive-tax income-tax-bracket-sim increase-decrease-percent inflation-impact-quick inheritance-tax-sim interest-tax-quick
    inventory-order-quantity investment-fee-break-even irregular-income-baseline january-bonus jeonse-loan jeonse-loan-cost jeonse-vs-monthly-cost
    kakao-bonus kepco-bonus kia-bonus level-principal-payment lg-chem-bonus lg-display-bonus lg-energy-bonus life-insurance-needs loan-affordability
    loan-balance-after-payments loan-cashflow-effective-rate loan-interest-principal-split loan-monthly-payment loan-refinance-savings
    loan-term-extension-cost loan-total-interest ltv-quick lump-sum-prepayment-term medical-expense-coverage monthly-installment
    monthly-rent-tax-credit-quick mortgage-monthly-quick moving-cost-quick naver-bonus offer-compare ordinary-wage parental-leave-household-gap
    payment-holiday-cost pension-hike-2027 percent-of portfolio-allocation portfolio-rebalance-amount posco-bonus prepayment-fee-quick property-tax-quick
    real-estate-capital-gains-quick real-estate-flip-cost real-return-quick refinance-break-even registration-tax-quick relocation-payback
    renovation-budget-buffer rent-free-effective-cost rental-prorated-rent rental-yield retirement-income-tax-quick roommate-utility-share
    rule-of-72-quick s-oil-bonus salary-purchasing-power salary-raise-timing samsung-biologics-bonus samsung-bonus samsung-display-bonus samsung-sdi-bonus
    savings-beginning-vs-end savings-contribution-pause savings-contribution-stepup savings-goal-time savings-ladder-cashflow savings-rate-after-raise
    savings-required-monthly savings-start-delay savings-tax-rate-compare severance-pay-quick severance-vs-pension side-business-net simple-interest-quick
    simple-vs-general-vat sinking-fund-monthly sk-hynix-bonus sk-innovation-bonus sleep-cycle-quick smb-income-tax-break split-bill split-payday-budget
    stock-capital-gains-quick stock-pl-quick storage-unit-cost subscription-monthly systematic-withdrawal-runway time-zone-converter tip-calculator
    travel-insurance-quick unemployment-benefit unit-converter-length unpaid-leave-budget vacancy-carrying-cost vacation-pay variable-rate-stress
    vat-quick vat-reverse-quick voluntary-retirement water-bill wedding-cost-quick weekend-pay-quick weekly-pay what-percent wholesale-price-target
    year-end-bonus year-end-bonus-tax yearly-to-hourly`,
  '/company/': `
    simulator`,
  '/en/': `
    flat-tax help season`,
  '/en/tools/': `
    salary-raise`,
  '/fun/': `
    asset-allocator financial-mbti fortune lunch-roulette rank rich-dna-test salary-rank spending-test`,
  '/glossary/': `
    irp-개인형-퇴직연금 ltv-주택담보대출비율 건강보험 고용보험 과세표준 국민연금 권고사직 기회비용 두루누리-사회보험 비과세 산재보험 수습기간 실업급여 연말정산-경정청구 연차유급휴가 원천징수 육아휴직급여 인플레이션 장기요양보험 전세자금대출 주휴수당 청약통장 최저임금
    통상임금 퇴직소득세 평균임금 포괄임금제`,
  '/guides/category/': `
    basics career invest real-estate salary stock tax`,
  '/hub/': `
    career insurance tax-saving`,
  '/insights/': `
    bonus-payout-history-2026 entry-salary-by-industry-2026 listed-avg-salary-top100-2026`,
  '/pro/': `
    career-planner`,
  '/qna/': `
    4대-보험료는-회사랑-반반씩-낸다는데-정확한-요율이-궁금해요 fire파이어족이-뭔가요-얼마나-있어야-은퇴할-수-있나요 isa-계좌-만기-후-연금저축으로-이전하면-세제-혜택이-두-배라는데-사실인가요 건강보험-피부양자였는데-갑자기-지역가입자로-바뀌었어요-왜죠
    국민연금-얼마나-받을-수-있는지-미리-알-수-있나요 권고사직을-당했는데-실업급여-못-받게-해준대요 근로장려금이-뭔가요-얼마나-받을-수-있나요-2026년-기준 배당소득세가-뭔가요-주식-배당을-많이-받으면-건강보험료도-오르나요
    본인부담상한제가-뭔가요-의료비가-너무-많이-나왔을-때-어떻게-하나요 부모님-의료비를-제가-결제했는데-의료비-세액공제-받을-수-있나요 비과세-식대-한도가-월-20만원으로-올랐다는데-실수령액이-늘어나나요 생애-최초-주택-구입자-혜택은-어떤-게-있나요
    성과급인센티브은-세금이-어떻게-매겨지나요-왜-이렇게-많이-떼나요 신용카드-많이-쓰면-소득공제-많이-받나요 실업급여-받고-재취업하면-남은-급여는-어떻게-되나요 실업급여-받는-중에-알바하면-안-되나요-신고해야-하나요 실업급여-신청-조건이-뭔가요-자진-퇴사면-못-받나요
    실업급여-얼마나-며칠-받을-수-있나요-2026년-기준 실업급여는-얼마를-며칠-동안-받을-수-있나요 야간수당휴일수당은-얼마인가요-계산-방법이-궁금해요 연봉-1억을-넘으면-세금이-얼마나-되나요 연봉-5000만원인데-실수령액은-왜-350만원-정도인가요
    연봉협상-때-세전으로-말해야-하나요-세후로-말해야-하나요 월세도-세액공제가-되나요-집주인-동의-필요한가요 육아휴직-급여는-얼마나-받나요-2026년-기준 전세-계약-시-전세사기를-피하려면-어떻게-확인해야-하나요 전세보증금-빌린-원리금도-연말정산에서-공제되나요
    주-52시간제에서-연장근로-한도를-넘기면-어떻게-되나요 주휴수당이란-무엇이며-언제-받을-수-있나요 중소기업-취업-청년-소득세-감면이-뭔가요-어떻게-신청하나요 직장-다닐-때-낸-국민연금-이직하거나-백수-되면-어떻게-되나요 청년내일채움공제가-뭔가요-아직-신청-가능한가요
    청년도약계좌-5년-묶이는-게-부담스러운데-할까요 최저임금으로-일하면-월급이-정확히-얼마인가요-2026년-기준 출산휴가와-육아휴직은-다른-건가요-둘-다-받을-수-있나요 퇴사하면서-받은-퇴직금-irp-계좌로-꼭-받아야-하나요
    퇴직금은-1년-일해야-받나요-11개월-일하면-한-푼도-못-받나요 투잡부업-소득이-있으면-세금-신고를-어떻게-해야-하나요 프리랜서로-33-떼고-받았는데-4대-보험은-어떻게-되나요`,
  '/salary-db/': `
    listed ranking`,
  '/table/2026/': `
    annual hourly monthly`,
  '/table/2027/': `
    annual hourly monthly weekly`,
  '/tools/': `
    deposit life loan math real-estate`,
  '/tools/date/': `
    age d-day work-days`,
  '/tools/finance/': `
    dividend-tax freelance-tax installment irp severance stock-tax`,
  '/tools/life/': `
    dutch-pay fuel-cost subscription unit-converter`,
  '/tools/math/': `
    number-gen percent`,
  '/tools/real-estate/': `
    acquisition-tax dsr gift-tax ltv`,
};
const REVISED: ReadonlySet<string> = new Set([
  '/', // 홈
  ...Object.entries(BY_PREFIX).flatMap(([prefix, names]) => names.trim().split(/\s+/).map((name) => `${prefix}${name}`)),
]);
/** 같은 묶음의 모든 쪽에서 글이 달라진 주소 모양 */
const REVISED_FAMILIES: readonly RegExp[] = [
  /^\/salary\/\d+$/,
  /^\/monthly\/\d+$/,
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
