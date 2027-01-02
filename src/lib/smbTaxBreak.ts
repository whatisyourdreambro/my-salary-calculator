// src/lib/smbTaxBreak.ts
//
// 중소기업 취업자 소득세 감면(조세특례제한법 제30조) 계산 — /calc/smb-income-tax-break 전용.
//
// ★산출세액 흐름은 제3 로직 신설 없이 정본 엔진을 그대로 재사용한다:
//   src/lib/calculator.ts 의 근로소득 산출세액 흐름과 동일하게, 단일 진실 소스
//   taxConstants2026 의 earnedIncomeDeduction2026(근로소득공제) → 과세표준 →
//   calcIncomeTax2026(산출세액) → earnedIncomeTaxCredit2026(근로소득세액공제)를
//   호출한다. 4대보험료 소득공제(국민연금 §51의3 + 건강·장기요양·고용 §52①)도 동일 정본
//   상수(INSURANCE_RATES_2026·PENSION_BASE_2026)로 산출한다. 국민연금은 2026-07 상·하한(659만/41만)을
//   12개월에 쓰는 성과급 엔진(bonusTaxCalc)과 같은 산식이고, 건강·장기요양·고용은 연말정산 엔진
//   yearEndTaxCalculator.deriveAnnualSocialInsurance2026 과 같은 산식(원 단위 반올림)이다. 그 연말정산 헬퍼는
//   2026-11-18(N2-lib-08 C)부터 연금 상·하한을 1~6월 637만/40만·7~12월 659만/41만으로 나누므로, 총급여
//   7,644만 초과나 492만 미만에서는 연금 공제가 이 계산기와 다르다.
//   그 함수를 직접 import 하지 않는 이유: 이 파일은 withholdingTaxTable2026 → calculator.ts 를
//   통해 홈·계산기 번들에 실리고, yearEndTaxCalculator 는 withholdingTaxTable2026 을 import 해
//   순환 참조가 된다. 두 산식(연금은 7월 상한 12개월, 나머지는 헬퍼와 같음)은 smeYouthParity.test.ts 가 원 단위로 고정한다.
//   ★ 2026 요율 고정 (2026-09-25 N3): 이 계산기와 본문 검산 예시는 '2026년 귀속' 기준이라
//   1/1 현행 요율 포인터(src/config/currentRates.ts)를 따르지 않는다. 2027 귀속 전환은
//   아래 권역별 기간·율(법률 제22152호)과 함께 본문 예시·이 상수를 한 번에 바꾼다.
//
// 법적 근거 (전부 법령 확정값 — 추정 없음):
// - 조특법 §30①: 감면율·기간 — 청년(근로계약 체결일 현재 만 15~34세, 병역
//   이행기간 최대 6년 차감) 90%·5년 / 60세 이상·장애인·경력단절자 70%·3년.
//   감면 한도: 과세기간당 200만원.
// - 2027년 이후(2026-12-22 공포 법률 제22152호, 2026-12-25 조문·부칙 확인): 적용기한이 2029-12-31 까지 취업분으로
//   늘고 회사 소재지에 따라 달라진다 — 청년 90% 는 1권역 5년·2권역 6년·3권역 7년·4권역 10년, 그 밖의 대상 3년은
//   1권역 70%·2권역 75%·3권역 80%·4권역 90%. 한도 연 200만원은 그대로. 부칙 제12조: 시행 이후 취업분부터 적용하고,
//   2025-12-31 현재 종전 감면기간이 끝나지 않은 사람도 시행 이후 소득에는 새 규정을 적용한다.
//   여기 계산값(청년 5년·90%, 그 외 3년·70%)은 2026년 규정이고 2027년 1권역 값과 같다. 권역 범위는 법이 시행령에 맡겼고,
//   정부는 행정안전부고시 제2026-66호의 권역을 쓴다고 안내했다(재정경제부 책자 17쪽, 2026-12-31). 2027년 2월 시행령이 나오면 견준다.
//   // 갱신 슬롯: 조특법 시행령 공포(권역 범위) — 확정되면 권역 선택을 넣을지 정한다
// - 조특령 §27⑨: 조특법 §30 감면을 받는 경우 근로소득세액공제액은
//   공제액 × (1 − 감면세액/산출세액) 으로 축소된다(연동 규정).
//   ★이 축소를 반영하지 않으면 홈택스·연말정산 결과와 불일치한다.
//
// 근사 단순화(결과 화면에 명시): 급여 전액이 감면대상 중소기업 근로 제공분이라고
// 가정하고, 소득·세액공제는 기본 인적공제와 4대보험료 소득공제(국민연금·건강·장기요양·
// 고용)만 반영한다 (신용카드·월세·보장성보험료·의료비·자녀세액공제 등 미반영). 감면기간
// 총액은 연봉이 기간 내 동일하다는 가정의 추정치다.
// 2026-10-06 감사 code7-03: 종전에는 건강·장기요양·고용보험료 공제(소득세법 §52①)가 빠져
// 과세표준·산출세액이 커지고 절감액이 과대했다(연봉 3,000만 연 606,004원 → 496,830원, +22%).

import {
  INSURANCE_RATES_2026,
  PENSION_BASE_2026,
  earnedIncomeDeduction2026,
  calcIncomeTax2026,
  earnedIncomeTaxCredit2026,
} from "./taxConstants2026";

/** 감면 대상 유형 — youth: 청년 / other: 60세 이상·장애인·경력단절자 */
export type SmbBreakType = "youth" | "other";

/** 조특법 §30① 감면율·감면기간 (2026년 규정, 2027년 1권역과 같은 값) */
export const SMB_BREAK_RULES: Record<
  SmbBreakType,
  { rate: number; years: number; label: string }
> = {
  youth: { rate: 0.9, years: 5, label: "청년 (만 15~34세)" },
  other: { rate: 0.7, years: 3, label: "60세 이상·장애인·경력단절자" },
};

/** 감면 한도 — 과세기간(1년)당 200만원 (조특법 §30①) */
export const SMB_BREAK_CAP_PER_YEAR = 2_000_000;

/** 청년 연령 요건 (근로계약 체결일 현재, 병역 차감 후) */
export const YOUTH_MIN_AGE = 15;
export const YOUTH_MAX_AGE = 34;
/** 병역 이행기간 차감 한도 — 6년(72개월) */
export const YOUTH_MILITARY_DEDUCT_MAX_MONTHS = 72;

/**
 * 병역 이행기간(최대 6년) 차감 후 환산 연령 — 조특법 시행령 §27①.
 * 환산 연령이 YOUTH_MAX_AGE(34) 이하이면 청년 요건 충족.
 */
export function youthAdjustedAge(ageYears: number, militaryMonths: number): number {
  const deductYears =
    Math.min(Math.max(militaryMonths, 0), YOUTH_MILITARY_DEDUCT_MAX_MONTHS) / 12;
  return ageYears - deductYears;
}

/**
 * 청년 연령 판정 — 입력 만 나이(정수)와 병역 개월 수로.
 * 실제 만 나이는 N 이상 N+1 미만이라, 환산 연령(N − 병역 개월/12)이 34 초과 35 미만이면 생일에 따라
 * 근로계약일 기준 '만 34세 이하' 일 수도 아닐 수도 있다. 종전에는 이 구간을 일률 '미충족' 으로 표시했다
 * (2026-10-05 감사 code7-02 — 예: 만 36세·병역 21개월은 생일에 따라 충족 가능). '충족' 판정은 바뀌지 않는다.
 * @returns eligible 충족 / birthday 생일에 따라 충족 가능 / ineligible 미충족
 */
export function youthAgeVerdict(
  ageYears: number,
  militaryMonths: number
): "eligible" | "birthday" | "ineligible" {
  const adj = youthAdjustedAge(ageYears, militaryMonths);
  if (adj < YOUTH_MIN_AGE) return "ineligible";
  if (adj <= YOUTH_MAX_AGE) return "eligible";
  if (adj < YOUTH_MAX_AGE + 1) return "birthday";
  return "ineligible";
}

export interface SmbTaxBreakInput {
  /** 연봉 — 총급여 기준 (비과세 급여 제외, 원) */
  annualSalary: number;
  /** 기본공제 인원 (본인 포함, 최소 1) */
  dependents: number;
  /** 감면 대상 유형 */
  breakType: SmbBreakType;
}

export interface SmbTaxBreakResult {
  /** 근로소득공제 (소득세법 §47) */
  earnedIncomeDeduction: number;
  /** 연금보험료공제 — 국민연금 근로자 부담분 (소득세법 §51의3) */
  pensionDeduction: number;
  /** 보험료공제 — 건강·장기요양·고용보험료 근로자 부담분 (소득세법 §52①) */
  insurancePremiumDeduction: number;
  /** 과세표준 (총급여 − 근로소득공제 − 인적공제 − 연금보험료공제 − 건강·장기요양·고용보험료공제) */
  taxBase: number;
  /** 근로소득 산출세액 (소득세법 §55 누진세율) */
  calculatedTax: number;
  /** 감면세액 (조특법 §30 — 산출세액 × 감면율, 한도 200만) */
  reduction: number;
  /** 감면율 (0.9 | 0.7) */
  rate: number;
  /** 200만원 한도에 걸렸는지 여부 */
  reductionCapped: boolean;
  /** 근로소득세액공제 — 감면 미적용 시 (소득세법 §59①②) */
  creditBefore: number;
  /** 근로소득세액공제 — 연동 축소 후 (조특령 §27⑨) */
  creditAfter: number;
  /** 결정세액(근사) — 감면 미적용 시 */
  finalTaxWithout: number;
  /** 결정세액(근사) — 감면 적용 시 */
  finalTaxWith: number;
  /** 연간 절감 소득세 */
  savedIncomeTax: number;
  /** 연간 절감 지방소득세 (소득세의 10%) */
  savedLocalTax: number;
  /** 연간 총 절감액 (소득세 + 지방소득세) */
  savedAnnualTotal: number;
  /** 감면기간 (년) */
  years: number;
  /** 감면기간 총 절감액 추정 (연봉 동일 가정) */
  savedPeriodTotal: number;
}

export interface SmeYouthReductionInput {
  /** 근로소득 산출세액 (소득세법 §55) */
  calculatedTax: number;
  /** 근로소득세액공제 — 감면 미적용 시 (소득세법 §59①②) */
  earnedIncomeCredit: number;
  /** 감면율 — 청년 0.9 (기본) / 그 외 0.7 */
  rate?: number;
  /** 과세기간당 감면 한도 (기본 200만원) */
  cap?: number;
}

export interface SmeYouthReductionResult {
  /** 감면세액 = min(반올림(산출세액 × 감면율), 한도) */
  reduction: number;
  /** 연동 축소 후 근로소득세액공제 = 공제액 × (1 − 감면세액/산출세액) (조특령 §27⑨) */
  creditAfter: number;
  /** 한도(200만원)에 걸렸는지 여부 */
  capped: boolean;
}

/**
 * 조특법 §30 감면 + 조특령 §27⑨ 근로소득세액공제 연동 축소 — 순수 헬퍼.
 * /calc/smb-income-tax-break(computeSmbTaxBreak)와 calculator.ts 의 '중소기업 청년'
 * 스위치가 같은 산식을 쓰도록 추출했다 (2026-09-25 CALC-09 — 종전 calculator.ts 는
 * 세액공제 뒤 금액에 90%·200만 한도를 적용해 한도가 걸리는 구간에서 절감액을 최대
 * 연 34.5만원 과대 계산했다).
 */
export function applySmeYouthReduction({
  calculatedTax,
  earnedIncomeCredit,
  rate = SMB_BREAK_RULES.youth.rate,
  cap = SMB_BREAK_CAP_PER_YEAR,
}: SmeYouthReductionInput): SmeYouthReductionResult {
  // 조특법 §30: 감면세액 = 산출세액 × 감면율 (급여 전액 감면대상 가정), 한도 200만
  const rawReduction = calculatedTax * rate;
  const reduction = Math.min(Math.round(rawReduction), cap);
  // 조특령 §27⑨ 연동: 근로소득세액공제 × (1 − 감면세액/산출세액)
  const creditAfter =
    calculatedTax > 0 ? earnedIncomeCredit * (1 - reduction / calculatedTax) : 0;
  return { reduction, creditAfter, capped: rawReduction > cap };
}

export function computeSmbTaxBreak(input: SmbTaxBreakInput): SmbTaxBreakResult {
  const annual = Math.max(0, input.annualSalary);
  const dependents = Math.max(1, Math.floor(input.dependents || 1));
  const rule = SMB_BREAK_RULES[input.breakType];

  // ── 이하 5단계는 calculator.ts(calculateNetSalaryWithRates)의 산출세액 흐름과
  //    동일 — 총급여 입력 전제(비과세 0)로 정본 함수를 그대로 호출한다.
  const earnedIncomeDeduction = earnedIncomeDeduction2026(annual);
  const personalDeduction = dependents * 1_500_000; // 기본공제 1인 150만 (소득세법 §50)
  const monthly = annual / 12;
  const pensionBase = Math.min(
    Math.max(monthly, PENSION_BASE_2026.MIN_MONTHLY),
    PENSION_BASE_2026.MAX_MONTHLY
  );
  // 4대보험료 소득공제 — 연금은 성과급 엔진과 같은 7월 상·하한 12개월 산식, 건강·장기요양·고용은
  //   연말정산 엔진 deriveAnnualSocialInsurance2026 과 같은 산식·반올림
  //   연금보험료공제(§51의3): 기준소득월액(2026-07 상·하한) × 4.75% × 12
  //   보험료공제(§52①): 건강보험료 + 장기요양보험료(건보료 × 13.14%) + 고용보험료 — 전액 공제
  const pensionDeduction =
    annual > 0 ? Math.round(pensionBase * INSURANCE_RATES_2026.NATIONAL_PENSION * 12) : 0;
  const healthPremium = annual * INSURANCE_RATES_2026.HEALTH_INSURANCE;
  const insurancePremiumDeduction =
    Math.round(healthPremium + healthPremium * INSURANCE_RATES_2026.LONG_TERM_CARE_RATIO) +
    Math.round(annual * INSURANCE_RATES_2026.EMPLOYMENT_INSURANCE);
  const taxBase = Math.max(
    0,
    annual -
      earnedIncomeDeduction -
      personalDeduction -
      pensionDeduction -
      insurancePremiumDeduction
  );
  const calculatedTax = calcIncomeTax2026(taxBase);

  // ── 조특법 §30 감면(산출세액 × 감면율, 한도 200만) + 조특령 §27⑨ 공제 연동 축소
  //    — calculator.ts '중소기업 청년' 스위치와 같은 헬퍼 (applySmeYouthReduction)
  const creditBefore = earnedIncomeTaxCredit2026(calculatedTax, annual);
  const {
    reduction,
    creditAfter,
    capped: reductionCapped,
  } = applySmeYouthReduction({
    calculatedTax,
    earnedIncomeCredit: creditBefore,
    rate: rule.rate,
    cap: SMB_BREAK_CAP_PER_YEAR,
  });

  const finalTaxWithout = Math.max(0, calculatedTax - creditBefore);
  const finalTaxWith = Math.max(0, calculatedTax - reduction - creditAfter);

  const savedIncomeTax = Math.max(0, finalTaxWithout - finalTaxWith);
  const savedLocalTax = savedIncomeTax * INSURANCE_RATES_2026.LOCAL_INCOME_TAX_RATIO;
  const savedAnnualTotal = savedIncomeTax + savedLocalTax;

  return {
    earnedIncomeDeduction: Math.round(earnedIncomeDeduction),
    pensionDeduction,
    insurancePremiumDeduction,
    taxBase: Math.round(taxBase),
    calculatedTax: Math.round(calculatedTax),
    reduction,
    rate: rule.rate,
    reductionCapped,
    creditBefore: Math.round(creditBefore),
    creditAfter: Math.round(creditAfter),
    finalTaxWithout: Math.round(finalTaxWithout),
    finalTaxWith: Math.round(finalTaxWith),
    savedIncomeTax: Math.round(savedIncomeTax),
    savedLocalTax: Math.round(savedLocalTax),
    savedAnnualTotal: Math.round(savedAnnualTotal),
    years: rule.years,
    savedPeriodTotal: Math.round(savedAnnualTotal * rule.years),
  };
}
