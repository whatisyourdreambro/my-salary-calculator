// src/lib/crossLink.ts
//
// 계산기 ↔ 가이드 양방향 cross-link 매핑.
// 기존 RelatedCalculators(계산기→계산기), RelatedGuides(가이드→가이드)에 더해
// 계산기 페이지에서 어울리는 가이드를, 연봉 페이지에서 핵심 가이드를 노출.
// 페이지 평균 PV/세션 향상 + 내부 링크 mass 강화로 SEO 동시 효과.

/**
 * 계산기 slug → 추천 가이드 slug[]
 * 핵심 시즌·고트래픽 페어 + 카테고리별 일반 매핑.
 * 가이드가 존재하지 않으면 RelatedGuides가 자동 fallback.
 */
export const CALC_TO_GUIDES: Record<string, string[]> = {
  // ───── 반도체 성과급 뉴스 (2026-09-03 게시글 5편) — 정적 라우트 계산기라
  // STATIC_CALC_CARDS 에 카드가 있어야 가이드 하단 '관련 계산기'가 렌더된다.
  "samsung-bonus": [
    "samsung-bonus-treasury-stock-15-trillion-2026",
    "samsung-special-bonus-q3-preview-2027",
    "samsung-vs-sk-hynix-stock-bonus-2026",
    "samsung-opi-forecast-2027",
    // 2026-10-09 삼성 DS 특별성과급 세부안 소식(정적 라우트 — 이 매핑은 새 글의 관련 계산기 카드로만 쓰인다)
    "samsung-ds-special-bonus-details-oct-2026",
  ],
  "sk-hynix-bonus": [
    "sk-hynix-bonus-renegotiation-sept-2026",
    "sk-hynix-ps-cash-vs-stock-scenarios-2026",
    "samsung-vs-sk-hynix-stock-bonus-2026",
    "sk-hynix-ps-forecast-2027",
  ],
  // ───── 시즌성 — 11~3월 트래픽 핫스팟
  "year-end-bonus": ["year-end-tax-2026", "bonus-tax-rate"],
  "year-end-bonus-tax": ["year-end-tax-2026", "bonus-tax-rate"],
  "incentive-tax": ["bonus-tax-rate", "salary-negotiation-secret"],
  "january-bonus": ["year-end-tax-2026", "bonus-tax-rate"],
  // ───── 퇴직·연금
  "severance": ["severance-pay-guide", "isa-vs-pension-savings"],
  "severance-vs-pension": ["severance-pay-guide", "isa-vs-pension-savings"],
  "severance-pay-quick": ["severance-pay-guide", "isa-vs-pension-savings"],
  "retirement-income-tax-quick": ["severance-pay-guide", "fire-movement-realistic-2026"],
  // ───── 부동산·전월세
  "jeonse-loan": ["jeonse-scam-prevention", "first-home-2026-strategy"],
  "jeonse-loan-cost": ["jeonse-scam-prevention", "first-home-2026-strategy"],
  "jeonse-vs-monthly-cost": ["jeonse-scam-prevention", "first-home-2026-strategy"],
  "monthly-rent-tax-credit-quick": ["jeonse-scam-prevention", "year-end-tax-2026"],
  "housing-subscription": ["first-home-2026-strategy", "happy-housing-qualifications"],
  "mortgage-monthly-quick": ["first-home-buyer-loan", "first-home-2026-strategy"],
  "housing-affordability-quick": ["first-home-buyer-loan", "first-home-2026-strategy"],
  "rental-yield": ["gap-investment-risk", "first-home-2026-strategy"],
  "real-estate-flip-cost": ["gap-investment-risk", "first-home-buyer-loan"],
  "registration-tax-quick": ["first-home-buyer-loan", "gift-tax-exemption"],
  "property-tax-quick": ["first-home-2026-strategy", "comprehensive-income-tax-2026"],
  "comprehensive-property-tax-quick": ["comprehensive-income-tax-2026", "first-home-2026-strategy"],
  "real-estate-capital-gains-quick": ["comprehensive-income-tax-2026", "gift-tax-exemption"],
  // ───── 가족·아이·결혼
  "child-deduction": ["child-education-tax-strategy", "year-end-tax-2026"],
  "wedding-cost-quick": ["first-job-financial-setup", "first-home-2026-strategy"],
  "baby-yearly-cost": ["child-education-tax-strategy", "career-break-financial-plan"],
  "education-cost-cumulative": ["child-education-tax-strategy", "isa-vs-pension-savings"],
  "childcare-fee": ["child-education-tax-strategy", "year-end-tax-2026"],
  "alimony-quick": ["career-break-financial-plan", "comprehensive-income-tax-2026"],
  // ───── 휴가·수당·근로
  "vacation-pay": ["annual-leave-allowance", "salary-guide-2026"],
  "ordinary-wage": ["overtime-pay-calculation", "annual-leave-allowance"],
  "annual-leave-days": ["annual-leave-allowance", "salary-guide-2026"],
  "holiday-bonus": ["bonus-tax-rate", "salary-guide-2026"],
  "holiday-allowance-quick": ["annual-leave-allowance", "salary-guide-2026"],
  "annual-leave-pay-quick": ["annual-leave-allowance", "salary-guide-2026"],
  "overtime-pay-quick": ["overtime-pay-calculation", "salary-guide-2026"],
  "night-shift-pay-quick": ["overtime-pay-calculation", "salary-guide-2026"],
  "weekend-pay-quick": ["overtime-pay-calculation", "annual-leave-allowance"],
  "hourly-to-yearly": ["minimum-wage-2026", "salary-guide-2026"],
  "yearly-to-hourly": ["minimum-wage-2026", "salary-guide-2026"],
  "weekly-pay": ["minimum-wage-2026", "salary-guide-2026"],
  "daily-pay": ["minimum-wage-2026", "salary-guide-2026"],
  // ───── 세금 일반
  "income-tax-bracket-sim": ["comprehensive-income-tax-2026", "year-end-tax-2026"],
  "earned-income-tax-quick": ["year-end-tax-2026", "salary-guide-2026"],
  // 2026-09-06 전수검사: "comprehensive-income-tax-quick" 매핑은 어디에도 없는
  // 슬러그라 항상 미해결이었다 → 바로 위 income-tax-bracket-sim 매핑에 흡수(제거).
  "dividend-tax-quick": ["financial-income-tax", "capital-gains-tax-stock"],
  "interest-tax-quick": ["financial-income-tax", "isa-account-guide"],
  "stock-capital-gains-quick": ["capital-gains-tax-stock", "chip-stock-tax-guide"],
  "vat-quick": ["freelancer-tax-essentials", "individual-vs-corporate-tax"],
  "vat-reverse-quick": ["freelancer-tax-essentials", "individual-vs-corporate-tax"],
  "inheritance-tax-sim": ["inheritance-tax-strategy", "gift-tax-exemption"],
  "gift-tax-quick": ["gift-tax-exemption", "inheritance-tax-strategy"],
  // ───── 대출
  "loan-monthly-payment": ["first-home-buyer-loan", "credit-score-up-2026"],
  "loan-total-interest": ["first-home-buyer-loan", "credit-score-up-2026"],
  "dsr-quick": ["first-home-buyer-loan", "first-home-2026-strategy"],
  "ltv-quick": ["first-home-buyer-loan", "first-home-2026-strategy"],
  "loan-affordability": ["first-home-buyer-loan", "credit-score-up-2026"],
  "level-principal-payment": ["first-home-buyer-loan", "fire-movement-realistic-2026"],
  "bullet-loan": ["gap-investment-risk", "first-home-buyer-loan"],
  "prepayment-fee-quick": ["first-home-buyer-loan", "credit-score-up-2026"],
  "loan-refinance-savings": ["first-home-buyer-loan", "credit-score-up-2026"],
  "monthly-installment": ["credit-score-up-2026", "household-ledger-tips"],
  // "auto-loan-vs-lease-quick" 도 실존하지 않는 슬러그였다 → 전용 라우트 /car-loan 카드로 대체.
  "car-loan": ["auto-loan-vs-lease-2026", "car-tax-annual-payment"],
  // ───── 투자·재테크
  "compound-interest-quick": ["fire-movement-realistic-2026", "isa-vs-pension-savings"],
  "simple-interest-quick": ["household-ledger-tips", "isa-account-guide"],
  "cagr-quick": ["etf-portfolio-2026", "fire-movement-realistic-2026"],
  "rule-of-72-quick": ["fire-movement-realistic-2026", "etf-portfolio-2026"],
  "savings-goal-time": ["fire-movement-realistic-2026", "isa-vs-pension-savings"],
  "fire-target": ["fire-movement-realistic-2026", "economic-freedom-fire"],
  "dollar-cost-average": ["etf-investment-starter", "dollar-investment"],
  "dividend-yield-quick": ["financial-income-tax", "etf-portfolio-2026"],
  "real-return-quick": ["fire-movement-realistic-2026", "etf-portfolio-2026"],
  "inflation-impact-quick": ["fire-movement-realistic-2026", "dollar-investment"],
  "stock-pl-quick": ["capital-gains-tax-stock", "chip-stock-tax-guide"],
  "etf-fee-impact": ["etf-investment-starter", "fund-vs-etf-2026"],
  "bond-yield-quick": ["financial-income-tax", "etf-portfolio-2026"],
  "portfolio-allocation": ["etf-portfolio-2026", "fund-vs-etf-2026"],
  "exchange-impact-quick": ["dollar-investment", "currency-exchange-2026"],
  // ───── 보험
  "auto-insurance-quick": ["auto-insurance-comparison", "car-tax-annual-payment"],
  "life-insurance-needs": ["health-insurance-vs-life-insurance", "first-job-financial-setup"],
  "medical-expense-coverage": ["health-insurance-vs-life-insurance", "year-end-tax-2026"],
  "cancer-insurance-needs": ["health-insurance-vs-life-insurance"],
  // ───── 비즈니스·프리랜서
  "freelancer-yearly-quick": ["freelancer-tax-essentials", "individual-vs-corporate-tax"],
  "side-business-net": ["freelancer-tax-essentials", "individual-vs-corporate-tax"],
  "hourly-billing-rate": ["freelancer-tax-essentials", "salary-negotiation-secret"],
  "business-margin-quick": ["individual-vs-corporate-tax", "freelancer-tax-essentials"],
  "corporate-tax-quick": ["individual-vs-corporate-tax", "freelancer-tax-essentials"],
  "simple-vs-general-vat": ["freelancer-tax-essentials", "individual-vs-corporate-tax"],
  // ───── 환율·해외
  "currency-converter": ["currency-exchange-2026", "dollar-investment"],
  // ───── R2 신규 8종 (2026-08-31) — 시즌 패키지·뉴스 트리거·이직
  // 정적 라우트 키는 STATIC_CALC_CARDS에 카드(+href)가 있어야 역링크가 렌더된다.
  "dual-income-year-end": ["year-end-tax-deductions-guide", "medical-edu-donation-limits-2026", "marriage-tax-benefits-2026"],
  "voluntary-retirement": ["voluntary-vs-recommended-resignation-2026", "severance-pay-guide", "unemployment-benefits-complete"],
  "dependent-check": ["year-end-tax-deductions-guide", "year-end-tax-13-tips-2026", "tax-refund-mistakes-2026"],
  "smb-income-tax-break": ["big-corp-vs-mid-2026", "income-tax-8-step-bracket-2026", "tax-refund-mistakes-2026"],
  "offer-compare": ["job-change-salary-jump-2026", "salary-negotiation-script-2026"],
  "donation-tax-credit-2026": ["donation-tax-credit", "medical-edu-donation-limits-2026"],
  "health-insurance-dependent": ["health-insurance-2026-guide", "four-major-insurance-complete", "national-pension-strategy-2026"],
  "social-insurance-rates-2027": ["four-major-insurance-complete", "social-insurance-reduction"],
};

/**
 * 연봉 페이지(/salary/[amount]) 공통 추천 가이드 — 모든 연봉 페이지에서 동일 노출.
 * 본인의 위치 + 다음 단계 의사결정에 도움 되는 핵심 글.
 */
export const SALARY_PAGE_GUIDES: string[] = [
  "salary-guide-2026",
  "year-end-tax-2026",
  "salary-negotiation-secret",
  "fire-movement-realistic-2026",
];

/**
 * /calc/[slug] 의 calculator slug 로부터 추천 가이드 슬러그를 가져옴.
 * 매핑 없으면 빈 배열 → RelatedGuides 가 자동 score fallback 동작.
 */
export function getCalcRelatedGuideSlugs(calcSlug: string): string[] {
  return CALC_TO_GUIDES[calcSlug] ?? [];
}

/**
 * 정적 라우트 계산기 카드 — simpleCalculators(동적 /calc/[slug] 100종)에 없는
 * 전용 라우트 계산기를 가이드 역링크(GuideRelatedCalcs)에서 노출하기 위한 최소 카드.
 * 2026-08-31 배선 결함 수리: CALC_TO_GUIDES에 등재해도 getCalculatorBySlug
 * 필터에서 탈락해 역링크가 항상 0으로 렌더되던 문제(vacation-pay 포함).
 */
export const STATIC_CALC_CARDS: Record<
  string,
  { slug: string; title: string; description: string; href?: string }
> = {
  "vacation-pay": {
    slug: "vacation-pay",
    title: "연차수당 계산기",
    description: "미사용 연차 수당 — 통상임금·세금 자동 계산",
  },
  "ordinary-wage": {
    slug: "ordinary-wage",
    title: "통상임금 계산기",
    description: "2024 전합 판결 반영 — 시간급·수당 파급액 즉시 계산",
  },
  "annual-leave-days": {
    slug: "annual-leave-days",
    title: "연차 개수 계산기",
    description: "입사일 기준 연도별 연차 발생 — 회계연도 방식 비교",
  },
  // R2 신규 8종 (2026-08-31). href가 있으면 /calc/{slug} 대신 그 경로로 링크.
  "dual-income-year-end": {
    slug: "dual-income-year-end",
    title: "맞벌이 연말정산 몰아주기 계산기",
    description: "자녀공제·의료비 귀속 시나리오별 부부 합산 결정세액 비교",
  },
  "voluntary-retirement": {
    slug: "voluntary-retirement",
    title: "희망퇴직 위로금 실수령 계산기",
    description: "위로금 세금·퇴직소득세 합산 — 세후 실수령액 즉시 계산",
  },
  "dependent-check": {
    slug: "dependent-check",
    title: "부양가족 인적공제 판정기",
    description: "기본공제 150만원 가능 여부 — 나이·소득·동거 요건 즉시 판정",
  },
  "smb-income-tax-break": {
    slug: "smb-income-tax-break",
    title: "중소기업 취업자 소득세 감면 계산기",
    description: "청년 90%·5년 — 세액공제 연동 축소까지 반영한 절감액",
  },
  "offer-compare": {
    slug: "offer-compare",
    title: "이직 오퍼 실수령 비교",
    description: "오퍼 최대 10개 — 월 실수령액 순위·BEST 대비 차액 비교",
  },
  "donation-tax-credit-2026": {
    slug: "donation-tax-credit-2026",
    title: "기부금 세액공제 계산기",
    description: "정치자금·고향사랑 공제·유형별 한도·이월 자동 계산",
    href: "/donation-tax-credit-2026",
  },
  "health-insurance-dependent": {
    slug: "health-insurance-dependent",
    title: "건강보험 피부양자 자격 판정기",
    description: "소득 2,000만·재산 5.4억 기준 유지/탈락 즉시 판정",
    href: "/health-insurance-dependent",
  },
  "social-insurance-rates-2027": {
    slug: "social-insurance-rates-2027",
    title: "2027 4대보험 요율표",
    description: "국민연금 10% 확정 — 내 월급 공제 변화 확인",
    href: "/social-insurance-rates-2027",
  },
  // 공무원 월급 실수령액 계산기 (2026-09-27) — 가이드가 CALC_TO_GUIDES 로 매핑될 때만 렌더(현재 매핑 없음)
  "civil-servant-net-pay": {
    slug: "civil-servant-net-pay",
    title: "공무원 월급 실수령액 계산기",
    description: "9급·교사·경찰·소방 호봉별 세후 월급 — 기여금 9%·수당 자동 반영",
    href: "/calc/civil-servant-net-pay",
  },
  // 반도체 성과급 전용 계산기 2종 (2026-09-03 뉴스 게시글 5편 역링크용)
  "samsung-bonus": {
    slug: "samsung-bonus",
    title: "삼성전자 성과급 계산기",
    description: "특별경영성과급 10.5% 분배·OPI·TAI — 사업부별 세후 실수령 시뮬레이션",
  },
  "sk-hynix-bonus": {
    slug: "sk-hynix-bonus",
    title: "SK하이닉스 성과급 계산기",
    description: "PS 영업이익 10%·PI — 현금·자사주 신구 체계 세후 실수령 시뮬레이션",
  },
  // 2026-09-27 신설 — 가이드 역링크용 카드만 둔다(CALC_TO_GUIDES 매핑은 가이드 페이지 광고 위치 검토 후 운영자 결정)
  "bonus-home-plan": {
    slug: "bonus-home-plan",
    title: "성과급 내 집 마련 계산기",
    description: "삼성·SK 성과급 5년 누적(시나리오 가정) + 동탄·평택·이천 집값·DSR 한도",
  },
  // 2026-12-26 신설 — 위와 같이 카드만 둔다(가이드의 관련 계산기 자리는 광고 위라 CALC_TO_GUIDES 에 넣지 않는다)
  "bonus-dc-pension": {
    slug: "bonus-dc-pension",
    title: "성과급 퇴직연금(DC) 계산기",
    description: "성과급을 현금으로 받을 때와 DC 계좌에 넣을 때 남는 돈 비교",
  },
  // 2026-09-06 전수검사 보강: CALC_TO_GUIDES 가 참조하지만 simpleCalculators(101종)
  // 에도 STATIC_CALC_CARDS 에도 없던 실존 정적 라우트 9종. 등재 전에는
  // getGuideRelatedCalcs 결과가 렌더 단계에서 전량 탈락해 '관련 계산기' 블록이
  // 통째로 사라졌다(가이드 3편은 매핑이 전부 미해결이라 블록 0건).
  // 이름·설명은 그 페이지가 실제로 계산하는 것만 적는다(2026-12-25: 없는 가점·리스·1월 성과급 계산을 약속하던 카드를 고침).
  // 카드는 가이드의 광고 위에 놓이므로 바꿀 때는 종전보다 넓어지지 않게 한다.
  "year-end-bonus": {
    slug: "year-end-bonus",
    title: "연말 성과급 계산기",
    description: "연말 보너스 세전 → 세후 실수령 즉시 계산",
  },
  "year-end-bonus-tax": {
    slug: "year-end-bonus-tax",
    title: "성과급 귀속 연도 세금 비교",
    description: "12월 vs 1월 귀속 — 어느 쪽이 유리한지 비교",
  },
  "incentive-tax": {
    slug: "incentive-tax",
    title: "인센티브 세금 계산기",
    description: "인센티브 합산과세와 스톡옵션 특례",
  },
  "january-bonus": {
    slug: "january-bonus",
    title: "환급액 예상 계산기",
    description: "연말정산 환급액·추징액 계산",
  },
  "holiday-bonus": {
    slug: "holiday-bonus",
    title: "명절 상여금 계산기",
    description: "설·추석 상여금 세후 실수령 즉시 계산",
  },
  "severance-vs-pension": {
    slug: "severance-vs-pension",
    title: "퇴직금 vs 퇴직연금 비교",
    description: "일시금 수령과 연금 수령의 세금 차이 비교",
  },
  "jeonse-loan": {
    slug: "jeonse-loan",
    title: "전세자금대출 계산기",
    description: "전세대출 월 이자·한도 즉시 계산",
  },
  "housing-subscription": {
    slug: "housing-subscription",
    title: "주택청약 공제 계산기",
    description: "청약 소득공제 한도 즉시 확인",
  },
  "child-deduction": {
    slug: "child-deduction",
    title: "자녀세액공제 계산기",
    description: "자녀 수별 세액공제·출산 공제 즉시 계산",
  },
  // 전용 라우트가 /calc 밖에 있는 경우 href 로 목적지를 명시한다.
  "car-loan": {
    slug: "car-loan",
    title: "자동차 할부 계산기",
    description: "월 할부금 비교 — 유지비 포함",
    href: "/car-loan",
  },
  severance: {
    slug: "severance",
    title: "퇴직금 계산기",
    description: "평균임금 기준 퇴직금과 퇴직소득세 즉시 계산",
    href: "/tools/finance/severance",
  },
};

/**
 * 가이드 → 계산기 역방향 매핑.
 * CALC_TO_GUIDES를 역으로 집계 — 별도 매핑을 유지하지 않아도 항상 동기화됨.
 * 가이드 글을 읽은 독자를 관련 계산기(=실전 도구)로 보내 PV/세션 향상.
 */
let _guideToCalcsCache: Record<string, string[]> | null = null;

function buildGuideToCalcs(): Record<string, string[]> {
  if (_guideToCalcsCache) return _guideToCalcsCache;
  const map: Record<string, string[]> = {};
  for (const [calcSlug, guideSlugs] of Object.entries(CALC_TO_GUIDES)) {
    for (const g of guideSlugs) {
      (map[g] ??= []).push(calcSlug);
    }
  }
  _guideToCalcsCache = map;
  return map;
}

/**
 * 가이드 slug → 이 가이드와 짝지어진 계산기 slug[].
 * 매핑 없으면 빈 배열.
 */
export function getGuideRelatedCalcs(guideSlug: string): string[] {
  return buildGuideToCalcs()[guideSlug] ?? [];
}
