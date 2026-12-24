// 비영업용 승용차 자동차세 계산 — /auto-tax-2026 계산기와 배기량별 연납 비교표가 같이 쓴다 (2026-12-25).
//
// 근거: 지방세법 제127조(배기량별 세율·차령 경감, '그 밖의 승용자동차' = 전기차 정액 10만원),
// 제128조 제3항·시행령 제125조 제6항(연납 공제 5%), 제128조 제4항(연세액 10만원 이하는 제1기분에 전액 부과 가능),
// 제151조(지방교육세 30%).
// 제128조 제4항으로 6월에 한 번에 부과하면 제2기분의 5%를 뺀 금액이 연세액이다
// (서울시 안내: "6월 상반기 세액에 하반기 세액의 5%를 공제한 금액을 합산하여 1회만 부과").

/** 세율 구간 — 배기량 cc 이하, cc당 원 */
export const CC_RATES: ReadonlyArray<{ ceil: number; rate: number; label: string }> = [
  { ceil: 1000, rate: 80, label: "1,000cc 이하 (80원/cc)" },
  { ceil: 1600, rate: 140, label: "1,001~1,600cc (140원/cc)" },
  { ceil: Infinity, rate: 200, label: "1,601cc 이상 (200원/cc)" },
];

/** 전기차('그 밖의 승용자동차') 본세 — 정액이라 차령 경감이 없다 */
export const ELECTRIC_BASE_TAX = 100_000;
/** 본세가 이 금액 이하면 6월(제1기분)에 1년 치를 한 번에 부과할 수 있다 — 지방세법 제128조 제4항 */
export const SINGLE_BILL_LIMIT = 100_000;
const EDUCATION_TAX_RATE = 0.3;
/** 1월 연납: 2~12월분(11개월분)의 5% 공제 → 연세액 대비 약 4.6% */
const ANNUAL_PAYMENT_DISCOUNT = (11 / 12) * 0.05;
/** 6월 일괄 부과: 하반기분(연세액의 절반)의 5% 공제 */
const SINGLE_BILL_DISCOUNT = (1 / 2) * 0.05;

export function ccTier(cc: number) {
  return CC_RATES.find((t) => cc <= t.ceil) ?? CC_RATES[CC_RATES.length - 1];
}

/** 차령 경감률 — 3년차부터 매년 5%, 최대 50% */
export function ageReductionRate(years: number): number {
  if (years < 3) return 0;
  return Math.min(0.5, (years - 2) * 0.05);
}

export interface AutoTaxResult {
  /** 경감 전 본세 */
  baseTax: number;
  ageReduction: number;
  /** 차령 경감 뒤 본세 */
  reducedTax: number;
  educationTax: number;
  /** 본세 + 지방교육세 (연납 공제 전) */
  annualTotal: number;
  annualPaymentDiscount: number;
  /** 6월에 1년 치가 한 번에 부과될 수 있는 금액인지 */
  singleBill: boolean;
  /** 6월에 한 번에 부과될 때 내는 금액 — 하반기분의 5%를 뺀 값 */
  singleBillTotal: number;
}

export function calcAutoTax({ cc, years, electric = false }: { cc: number; years: number; electric?: boolean }): AutoTaxResult {
  const baseTax = electric ? ELECTRIC_BASE_TAX : cc * ccTier(cc).rate;
  const ageReduction = electric ? 0 : ageReductionRate(years);
  const reducedTax = baseTax * (1 - ageReduction);
  const educationTax = reducedTax * EDUCATION_TAX_RATE;
  const annualTotal = reducedTax + educationTax;
  return {
    baseTax,
    ageReduction,
    reducedTax,
    educationTax,
    annualTotal,
    annualPaymentDiscount: annualTotal * ANNUAL_PAYMENT_DISCOUNT,
    singleBill: reducedTax > 0 && reducedTax <= SINGLE_BILL_LIMIT,
    singleBillTotal: annualTotal * (1 - SINGLE_BILL_DISCOUNT),
  };
}
