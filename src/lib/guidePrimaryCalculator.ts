// Server-only selection: pass only { name, href } to GuidePageClient, never the calculator catalog.
import { getGuideRelatedCalcs, STATIC_CALC_CARDS } from "@/lib/crossLink";
import { getCalculatorBySlug } from "@/lib/simpleCalculators";

export interface GuideCalculatorLink {
  name: string;
  href: string;
}

// A cross-link means "related", not "primary". Choose the article's next task explicitly;
// insertion order would send tax-settlement readers to a bonus calculator, for example.
export const GUIDE_PRIMARY_CALCULATOR_SLUGS: Readonly<Record<string, string>> = {
  "samsung-bonus-treasury-stock-15-trillion-2026": "samsung-bonus",
  "samsung-special-bonus-q3-preview-2027": "samsung-bonus",
  "samsung-opi-forecast-2027": "samsung-bonus",
  "samsung-ds-special-bonus-details-oct-2026": "samsung-bonus",
  "sk-hynix-bonus-renegotiation-sept-2026": "sk-hynix-bonus",
  "sk-hynix-ps-cash-vs-stock-scenarios-2026": "sk-hynix-bonus",
  "sk-hynix-ps-forecast-2027": "sk-hynix-bonus",
  "bonus-tax-rate": "incentive-tax",
  "severance-pay-guide": "severance",
  "voluntary-vs-recommended-resignation-2026": "voluntary-retirement",
  "annual-leave-allowance": "vacation-pay",
  "overtime-pay-calculation": "overtime-pay-quick",
  "minimum-wage-2026": "hourly-to-yearly",
  "jeonse-scam-prevention": "jeonse-loan",
  "first-home-2026-strategy": "housing-affordability-quick",
  "first-home-buyer-loan": "mortgage-monthly-quick",
  "happy-housing-qualifications": "housing-subscription",
  "gap-investment-risk": "rental-yield",
  "credit-score-up-2026": "loan-affordability",
  "auto-loan-vs-lease-2026": "car-loan",
  "child-education-tax-strategy": "child-deduction",
  "comprehensive-income-tax-2026": "income-tax-bracket-sim",
  "financial-income-tax": "dividend-tax-quick",
  "capital-gains-tax-stock": "stock-capital-gains-quick",
  "chip-stock-tax-guide": "stock-capital-gains-quick",
  "gift-tax-exemption": "gift-tax-quick",
  "inheritance-tax-strategy": "inheritance-tax-sim",
  "freelancer-tax-essentials": "freelancer-yearly-quick",
  "individual-vs-corporate-tax": "corporate-tax-quick",
  "fire-movement-realistic-2026": "fire-target",
  "economic-freedom-fire": "fire-target",
  "etf-investment-starter": "etf-fee-impact",
  "fund-vs-etf-2026": "etf-fee-impact",
  "etf-portfolio-2026": "portfolio-allocation",
  "dollar-investment": "exchange-impact-quick",
  "currency-exchange-2026": "currency-converter",
  "auto-insurance-comparison": "auto-insurance-quick",
  "health-insurance-vs-life-insurance": "life-insurance-needs",
  "year-end-tax-deductions-guide": "dependent-check",
  "year-end-tax-13-tips-2026": "dependent-check",
  "tax-refund-mistakes-2026": "dependent-check",
  "marriage-tax-benefits-2026": "dual-income-year-end",
  "medical-edu-donation-limits-2026": "dual-income-year-end",
  "donation-tax-credit": "donation-tax-credit-2026",
  "job-change-salary-jump-2026": "offer-compare",
  "salary-negotiation-script-2026": "offer-compare",
  "health-insurance-2026-guide": "health-insurance-dependent",
  "social-insurance-reduction": "social-insurance-rates-2027",
};

// These articles cover a wider decision than any one reverse-mapped calculator.
// Keep the whole tax settlement, retirement plan or two-company comparison as the task.
const DIRECT_GUIDE_LINKS: Readonly<Record<string, GuideCalculatorLink>> = {
  "year-end-tax-2026": { name: "연말정산 계산기", href: "/year-end-tax" },
  "salary-guide-2026": { name: "연봉 실수령액 계산기", href: "/" },
  "isa-vs-pension-savings": { name: "복리 계산기", href: "/tools/finance/compound" },
  // 2026-12-26 연봉협상 결렬 글 — 읽는 사람이 다음에 알고 싶은 것은 실업급여다(종전 '커리어 플래너'). 모든 폭에서 광고 높이를 쟀다.
  "salary-negotiation-real-scripts-2026": { name: "실업급여 계산기", href: "/unemployment-benefit" },
  // 2026-12-27 연차수당 세금 글 — 가장 많이 치는 말이 '연차수당 세금 계산기'다(종전 '커리어 플래너'). 이름이 한 글자 넓지만 카드 글은 모든 폭에서 줄 수가 같거나
  // 광고에 여유가 있어, 320~1442px 전부에서 어느 광고도 내려가지 않음을 쟀다.
  "annual-leave-refund-2026": { name: "연차수당 계산기", href: "/calc/vacation-pay" },
  // 2026-12-27 청년미래적금 글 — 찾는 말이 '만기 수령액 계산'이라 달마다 넣는 적금을 셈하는 계산기로(종전 '복리 계산기'). 이름이 세 글자 넓지만 글이 짧아져 모든 폭에서 광고가 종전보다 위다.
  "youth-jump-account-2026": { name: "적금 이자 계산기", href: "/savings-interest-2026" },
  // 2026-12-27 근로장려금 글 — 금액은 계산기가 맡는다(종전 '연말정산 계산기'). 이름이 한 글자 넓지만 글이 짧아져 모든 폭에서 광고가 종전보다 위다.
  "earned-income-credit-2026": { name: "근로장려금 계산기", href: "/earned-income-credit" },
  "samsung-vs-sk-hynix-stock-bonus-2026": { name: "회사별 성과급 계산기", href: "/calc/bonus-calculators" },
  // 2026-11-15 SEASONA(감사 lib ideas[0], lib-b04-M01): 삼성 성과급 글 2편의 '내 조건으로 계산하기' 카드를 주식 수익률·연봉 계산기 대신
  // 삼성전자 성과급 계산기로. ★이 카드는 광고 위다(데스크톱 SidebarAd, 모바일 page.tsx 의 CalcResultAd 위) — 이름은 바꾸기 전 이름과
  // 폭이 같거나 좁은 '삼성 성과급 계산기'(굵게 7.376em = '주식 수익률 계산기' 7.376em, '연봉 실수령액 계산기' 8.240em 보다 0.864em 좁음,
  // 사이트 서브셋 글꼴 advance 폭). STATIC_CALC_CARDS 제목 '삼성전자 성과급 계산기'(9.105em)는 넓어서 쓰지 않는다.
  "samsung-wage-negotiation-2026": { name: "삼성 성과급 계산기", href: "/calc/samsung-bonus" },
  "samsung-opi-tai-complete-2026": { name: "삼성 성과급 계산기", href: "/calc/samsung-bonus" },
  // 같은 날 SK하이닉스 PS 이력 글 — 종전 '연봉 실수령액 계산기'(굵게 8.240em)보다 좁은 '하이닉스 PS 계산기'(7.765em, wght 400~700 모두
  // 0.48~0.52em 좁음). SK하이닉스 임금협상 글(sk-hynix-wage-2026, 종전 '주식 수익률 계산기' 7.376em)은 같은 폭 안에 정확한 이름이
  // 들어가지 않아 그대로 둔다('하이닉스 PS 계산기' +0.389em, 'SK 성과급 계산기'는 SK이노베이션 계산기와 헷갈림).
  "sk-hynix-ps-history-2026-prospect": { name: "하이닉스 PS 계산기", href: "/calc/sk-hynix-bonus" },
};

const CATEGORY_LINKS: Readonly<Record<string, GuideCalculatorLink>> = {
  "연봉": { name: "연봉 실수령액 계산기", href: "/" },
  "세금": { name: "연말정산 계산기", href: "/year-end-tax" },
  "커리어": { name: "커리어 플래너", href: "/pro/career-planner" },
  "부동산": { name: "주택담보대출 계산기", href: "/home-loan" },
  "투자": { name: "복리 계산기", href: "/tools/finance/compound" },
  "주식": { name: "주식 수익률 계산기", href: "/calc/stock-pl-quick" },
  "기초": { name: "연봉 실수령액 계산기", href: "/" },
};

export function getGuidePrimaryCalculator(guide: { slug: string; category: string }): GuideCalculatorLink {
  const direct = DIRECT_GUIDE_LINKS[guide.slug];
  if (direct) return direct;
  const calcSlug = GUIDE_PRIMARY_CALCULATOR_SLUGS[guide.slug];
  if (calcSlug && getGuideRelatedCalcs(guide.slug).includes(calcSlug)) {
    const card = STATIC_CALC_CARDS[calcSlug] ?? getCalculatorBySlug(calcSlug);
    if (card) return { name: card.title, href: STATIC_CALC_CARDS[calcSlug]?.href ?? `/calc/${card.slug}` };
  }
  return CATEGORY_LINKS[guide.category] ?? { name: "연봉 실수령액 계산기", href: "/" };
}
