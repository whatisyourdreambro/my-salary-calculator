import { calcIncomeTax2026, earnedIncomeDeduction2026, earnedIncomeTaxCredit2026 } from "./taxConstants2026";

export const MAX_ANNUAL_KRW = 1_000_000_000;
/**
 * Foreign-employee flat rate, Restriction of Special Taxation Act Article 18-2. Act No. 22152 (promulgated
 * 2026-12-22, in force 2027-01-01) raised 19% to 21%; its addenda Article 43 keeps 19% for pay earned before 2027.
 * Personal deduction, brackets, earned-income deduction and credit used below are the same for both years.
 */
export const FOREIGN_FLAT_RATE = { 2026: 0.19, 2027: 0.21 } as const;

function foreignFlatTax(remuneration: number, rate: number) {
  const national = Math.round(remuneration * rate);
  const local = Math.round(national * 0.1);
  return { national, local, total: national + local };
}

export function parseCalculatorAmount(value: string, maximum = MAX_ANNUAL_KRW): number | null {
  if (!/^\d+(?:\.\d+)?$/.test(value.trim())) return null;
  const amount = Number(value);
  return Number.isFinite(amount) && amount >= 0 && amount <= maximum ? amount : null;
}

export function parseWholeKRW(value: string): number | null {
  const amount = parseCalculatorAmount(value);
  return amount !== null && Number.isInteger(amount) ? amount : null;
}

export function compareKoreanIncomeTax(remuneration: number, progressiveExempt: number, deductibleContributions: number) {
  if (![remuneration, progressiveExempt, deductibleContributions].every((value) => Number.isFinite(value) && value >= 0 && value <= MAX_ANNUAL_KRW)) return null;
  const progressiveGross = remuneration - progressiveExempt;
  if (progressiveGross < 0 || deductibleContributions > progressiveGross) return null;
  const earnedDeduction = earnedIncomeDeduction2026(progressiveGross);
  const taxableIncome = Math.max(0, progressiveGross - earnedDeduction - 1_500_000 - deductibleContributions);
  const calculatedTax = calcIncomeTax2026(taxableIncome);
  const earnedCredit = Math.min(calculatedTax, earnedIncomeTaxCredit2026(calculatedTax, progressiveGross));
  const national = Math.max(0, calculatedTax - earnedCredit);
  const local = Math.round(national * 0.1);
  const flat = foreignFlatTax(remuneration, FOREIGN_FLAT_RATE[2026]);
  return {
    progressive: { gross: progressiveGross, earnedDeduction, taxableIncome, earnedCredit, national, local, total: national + local },
    flat,
    flatFrom2027: foreignFlatTax(remuneration, FOREIGN_FLAT_RATE[2027]),
    difference: flat.total - national - local,
  };
}

export function convertGrossSalary(annualKRW: number, krwPerUnit: number) {
  if (!Number.isFinite(annualKRW) || annualKRW < 0 || annualKRW > MAX_ANNUAL_KRW || !Number.isFinite(krwPerUnit) || krwPerUnit < 0.000001 || krwPerUnit > 1_000_000) return null;
  return { annual: annualKRW / krwPerUnit, monthly: annualKRW / krwPerUnit / 12 };
}
