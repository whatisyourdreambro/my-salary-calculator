// 2026 세법 경계값·엔진 회귀 테스트 (2026-08 대규모 점검 도입)
//
// 목적: 2027 요율 개정 때 taxConstants2026 정본과 각 엔진이 함께 움직이는지,
// 경계값(세율 구간·연금 상한·공제 캡)이 회귀하지 않는지 잡는다.
// golden 값은 현행법 기준 — 법 개정으로 의도적으로 바뀌면 함께 갱신할 것.
// 2026-09-25 N3: 현행 요율 포인터(src/config/currentRates.ts)를 따르는 엔진(calculator·TaxLogic 기본값·
// global·freelancer·calcBonusNet)은 기대값을 CURRENT_INSURANCE_RATES 로, /table/2026 처럼 2026 고정인
// 표면은 INSURANCE_RATES_2026 으로 계산한다 — 1/1 포인터 전환 뒤에도 이 파일은 그대로 통과해야 한다.
import { describe, it, expect } from "vitest";

import {
  TAX_BRACKETS_2026,
  INSURANCE_RATES_2026,
  PENSION_BASE_2026,
  RENT_CREDIT_2026,
  earnedIncomeDeduction2026,
  calcIncomeTax2026,
  earnedIncomeTaxCredit2026,
  earnedIncomeTaxCreditLimit2026,
  childTaxCredit2026,
} from "@/lib/taxConstants2026";
import {
  calculateNetSalary,
  calculateNetSalary2026,
  calculateNetSalaryWithRates,
  CURRENT_NET_SALARY_RATES,
  NET_SALARY_RATES_2026,
  toNetSalaryRates,
} from "@/lib/calculator";
import {
  CURRENT_INSURANCE_RATES,
  CURRENT_RATES_YEAR,
  INSURANCE_RATES_BY_YEAR,
} from "@/config/currentRates";
import { krSocialInsurance } from "@/lib/global/taxEngine";
import { calculateSalary2026, floorTo10 } from "@/lib/TaxLogic";
import { generateAnnualSalaryTableData2026 } from "@/lib/generateData2026";
import {
  generateWeeklyPayTableData2026,
  generateHourlyWageTableData2026,
} from "@/lib/generateData";
import { calculateYearEndTax, type TaxInputs } from "@/lib/yearEndTaxCalculator";
import { calculatePartTimeSalary } from "@/lib/freelancerCalculator";
import { calcBonusNet, DEFAULT_BONUS_CREDIT_RATE } from "@/lib/bonusTaxCalc";
import { isStaticSalaryAmount } from "@/lib/salaryStaticParams";

const adv = { isSmeYouth: false, disabledDependents: 0, seniorDependents: 0 };

describe("누진세율표 (소득세법 §55)", () => {
  it("구간 경계에서 산출세액이 연속이다 (누진공제 정합)", () => {
    // 각 구간 상한에서 rate×limit-deduction 이 다음 구간 식과 일치해야 함
    for (let i = 0; i < TAX_BRACKETS_2026.length - 1; i++) {
      const b = TAX_BRACKETS_2026[i];
      const next = TAX_BRACKETS_2026[i + 1];
      const atLimit = b.limit * b.rate - b.deduction;
      const atLimitNext = b.limit * next.rate - next.deduction;
      expect(Math.abs(atLimit - atLimitNext)).toBeLessThan(1);
    }
  });

  it("경계값 산출세액", () => {
    expect(calcIncomeTax2026(14_000_000)).toBe(840_000);
    expect(calcIncomeTax2026(50_000_000)).toBe(6_240_000);
    expect(calcIncomeTax2026(88_000_000)).toBe(15_360_000);
    expect(calcIncomeTax2026(150_000_000)).toBe(37_060_000);
    // §55 표의 상위 구간: 3,706만 + 1.5억×38%, 9,406만 + 2억×40%, 1억7,406만 + 5억×42%, 3억8,406만 + 초과분×45%
    expect(calcIncomeTax2026(300_000_000)).toBe(94_060_000);
    expect(calcIncomeTax2026(500_000_000)).toBe(174_060_000);
    expect(calcIncomeTax2026(1_000_000_000)).toBe(384_060_000);
    expect(calcIncomeTax2026(1_100_000_000)).toBe(429_060_000);
    expect(calcIncomeTax2026(0)).toBe(0);
    expect(calcIncomeTax2026(-1)).toBe(0);
  });
});

describe("근로소득공제 (소득세법 §47)", () => {
  it("2,000만원 캡이 연봉 3.625억에서 정확히 도달한다", () => {
    expect(earnedIncomeDeduction2026(362_500_000)).toBe(20_000_000);
    expect(earnedIncomeDeduction2026(400_000_000)).toBe(20_000_000);
    expect(earnedIncomeDeduction2026(1_000_000_000)).toBe(20_000_000);
  });
  it("구간 경계", () => {
    expect(earnedIncomeDeduction2026(5_000_000)).toBe(3_500_000);
    expect(earnedIncomeDeduction2026(15_000_000)).toBe(7_500_000);
    expect(earnedIncomeDeduction2026(45_000_000)).toBe(12_000_000);
    expect(earnedIncomeDeduction2026(100_000_000)).toBe(14_750_000);
  });
});

describe("자녀세액공제 (소득세법 §59의2, 2025 개정)", () => {
  it("첫째 25만·둘째 30만·셋째 이상 각 40만", () => {
    expect(childTaxCredit2026(0)).toBe(0);
    expect(childTaxCredit2026(1)).toBe(250_000);
    expect(childTaxCredit2026(2)).toBe(550_000);
    expect(childTaxCredit2026(3)).toBe(950_000);
    expect(childTaxCredit2026(4)).toBe(1_350_000);
  });
});

describe("근로소득세액공제 (소득세법 §59)", () => {
  it("총급여 구간별 한도 — §59② 체감 산식", () => {
    // 2026-09-06 정정: 종전 구현은 각 구간의 상단 값(74만·66만·50만)을 상수로
    // 고정하고 3,300만 이하에는 한도를 두지 않아 법정 한도보다 최대 연 30만원
    // 관대했다. 아래 기대값은 소득세법 §59② 산식 그대로다.
    // 3,300만 이하: 74만 한도 (종전에는 무한도)
    expect(earnedIncomeTaxCredit2026(1_300_000, 30_000_000)).toBe(715_000);
    expect(earnedIncomeTaxCredit2026(2_000_000, 30_000_000)).toBe(740_000);
    // 3,300만 초과~7,000만: 74만 − (총급여−3,300만)×0.008, 최저 66만
    //   5,000만 → 740,000 − 17,000,000×0.008 = 604,000 < 660,000 → 660,000
    expect(earnedIncomeTaxCredit2026(2_000_000, 50_000_000)).toBe(660_000);
    //   3,500만 → 740,000 − 2,000,000×0.008 = 724,000
    expect(earnedIncomeTaxCredit2026(2_000_000, 35_000_000)).toBe(724_000);
    // 7,000만 초과~1.2억: 66만 − (총급여−7,000만)×0.5, 최저 50만
    expect(earnedIncomeTaxCredit2026(2_000_000, 80_000_000)).toBe(500_000);
    //   7,010만 → 660,000 − 100,000×0.5 = 610,000
    expect(earnedIncomeTaxCredit2026(2_000_000, 70_100_000)).toBe(610_000);
    // 1.2억 초과: 50만 − (총급여−1.2억)×0.5, 최저 20만
    expect(earnedIncomeTaxCredit2026(2_000_000, 130_000_000)).toBe(200_000);
    //   1.2004억 → 500,000 − 40,000×0.5 = 480,000
    expect(earnedIncomeTaxCredit2026(2_000_000, 120_040_000)).toBe(480_000);
    // 55% 구간 (한도에 걸리지 않음)
    expect(earnedIncomeTaxCredit2026(1_000_000, 30_000_000)).toBe(550_000);
  });

  it("한도 산식이 구간 경계에서 연속", () => {
    const at = earnedIncomeTaxCreditLimit2026;
    expect(at(33_000_000)).toBe(740_000);
    // 경계 바로 위에서 1원 이내 — 계단식 점프가 없다(종전 구현은 여기서 점프했다)
    expect(Math.abs(at(33_000_001) - 740_000)).toBeLessThan(1);
    expect(at(70_000_000)).toBe(660_000);
    expect(Math.abs(at(70_000_001) - 660_000)).toBeLessThan(1);
    expect(at(120_000_000)).toBe(500_000);
    expect(Math.abs(at(120_000_001) - 500_000)).toBeLessThan(1);
    // 각 구간 하한선
    expect(at(69_000_000)).toBe(660_000);
    expect(at(119_000_000)).toBe(500_000);
    expect(at(200_000_000)).toBe(200_000);
  });
});

describe("글로벌 엔진 4대보험 (global/taxEngine.ts)", () => {
  it("국민연금 하한 클램프 — 월 소득이 하한 미만이어도 하한 기준 부과", () => {
    const gross = 3_000_000; // 월 25만 < 하한 41만
    const r = CURRENT_INSURANCE_RATES; // global 엔진은 현행 포인터
    const expected =
      PENSION_BASE_2026.MIN_MONTHLY *
        12 *
        r.NATIONAL_PENSION +
      gross *
        r.HEALTH_INSURANCE *
        (1 + r.LONG_TERM_CARE_RATIO) +
      gross * r.EMPLOYMENT_INSURANCE;
    expect(krSocialInsurance(gross)).toBeCloseTo(expected, 6);
  });

  it("0 이하 소득은 4대보험 0 (하한이 음수·0 소득에 부과되지 않는다)", () => {
    expect(krSocialInsurance(0)).toBe(0);
    expect(krSocialInsurance(-1_000_000)).toBe(0);
  });
});

describe("실수령액 엔진 (calculator.ts 단일 코어)", () => {
  it("calculateNetSalary 는 현행 포인터 요율, calculateNetSalary2026 은 2026 고정 요율 (N3)", () => {
    expect(CURRENT_NET_SALARY_RATES).toEqual(toNetSalaryRates(INSURANCE_RATES_BY_YEAR[CURRENT_RATES_YEAR]));
    expect(NET_SALARY_RATES_2026).toEqual(toNetSalaryRates(INSURANCE_RATES_2026));
    for (const salary of [3_000_000, 50_000_000, 200_000_000]) {
      expect(calculateNetSalary(salary, 2_400_000, 1, 0, adv)).toEqual(
        calculateNetSalaryWithRates(salary, 2_400_000, 1, 0, adv, CURRENT_NET_SALARY_RATES)
      );
      expect(calculateNetSalary2026(salary, 2_400_000, 1, 0, adv)).toEqual(
        calculateNetSalaryWithRates(salary, 2_400_000, 1, 0, adv, NET_SALARY_RATES_2026)
      );
    }
  });

  it("국민연금 기준소득월액 상한이 적용된다", () => {
    const r = calculateNetSalary(200_000_000, 0, 1, 0, adv);
    expect(r.pension).toBe(
      floorTo10(
        PENSION_BASE_2026.MAX_MONTHLY * CURRENT_INSURANCE_RATES.NATIONAL_PENSION
      )
    );
    // 손계산(2026 요율 고정): 6,590,000 × 4.75% = 313,025 → 10원 미만 절사 313,020 (2026-11-18 N2-lib-08 A)
    expect(calculateNetSalary2026(200_000_000, 0, 1, 0, adv).pension).toBe(313_020);
  });

  it("국민연금 기준소득월액 하한(월 41만)이 적용된다", () => {
    // 연 300만 = 월 25만 < 하한 41만 → 하한 기준으로 부과 (2026-08 P2 경계 수정)
    const r = calculateNetSalary(3_000_000, 0, 1, 0, adv);
    expect(r.pension).toBe(
      floorTo10(
        PENSION_BASE_2026.MIN_MONTHLY * CURRENT_INSURANCE_RATES.NATIONAL_PENSION
      )
    );
    // 손계산(2026 요율 고정): 410,000 × 4.75% = 19,475 → 10원 미만 절사 19,470
    expect(calculateNetSalary2026(3_000_000, 0, 1, 0, adv).pension).toBe(19_470);
  });

  it("하한 경계(월 41만 정확히)에서는 실소득 기준과 하한 기준이 일치한다", () => {
    const annual = PENSION_BASE_2026.MIN_MONTHLY * 12; // 4,920,000
    const r = calculateNetSalary(annual, 0, 1, 0, adv);
    expect(r.pension).toBe(
      floorTo10(
        PENSION_BASE_2026.MIN_MONTHLY * CURRENT_INSURANCE_RATES.NATIONAL_PENSION
      )
    );
  });

  it("자녀 2명 = 자녀 0명 대비 간이세액표 비고3 공제(월 45,830원)만큼 소득세 감소", () => {
    const c0 = calculateNetSalary(60_000_000, 0, 1, 0, adv);
    const c2 = calculateNetSalary(60_000_000, 0, 1, 2, adv);
    // 소득세법 시행령 별표2 비고3: 8~20세 자녀 2명 45,830원 (연 55만원 자녀세액공제 ÷ 12 절사)
    expect(c0.incomeTax - c2.incomeTax).toBe(45_830);
    // 지방소득세는 소득세의 10%를 10원 미만 절사(2026-11-18 N2-lib-08 A) — 두 지방소득세의 차는 월 4,580원
    expect(c0.localTax - c2.localTax).toBe(4_580);
    expect(c0.localTax).toBe(floorTo10(c0.incomeTax * 0.1));
    expect(c2.localTax).toBe(floorTo10(c2.incomeTax * 0.1));
  });

  it("0 이하 입력은 0 결과", () => {
    expect(calculateNetSalary(0, 0, 1, 0, adv).monthlyNet).toBe(0);
    expect(calculateNetSalary(-1, 0, 1, 0, adv).monthlyNet).toBe(0);
  });
});

describe("/table/2026 표 데이터 (generateData2026 — 정식 엔진 통일)", () => {
  const rows = generateAnnualSalaryTableData2026();

  it("격자 불변: 2,400만~2억 100만 단위 177행", () => {
    expect(rows.length).toBe(177);
    expect(rows[0].preTax).toBe(24_000_000);
    expect(rows[rows.length - 1].preTax).toBe(200_000_000);
  });

  it("golden 행 값 (상세 페이지와 동일 엔진·식대 20만 기준 — 2026-08-30 통일)", () => {
    const at = (p: number) => rows.find((r) => r.preTax === p)!;
    // 2026-09-06 정정 반영 (§59② 체감 한도):
    //   3,000만 2,233,220 (변화 없음 — 공제가 한도에 걸리지 않는 구간)
    //   5,000만 3,528,576 → 3,521,236 (월 -7,340원)
    //   1억     6,495,113 → 6,480,443 (월 -14,670원)
    // 2026-09-25 A17: 월 소득세 = 근로소득 간이세액표(별표2) 금액
    //   3,000만 2,233,220 → 2,244,440 (소득세 29,160원 = 표 2,300~2,310천원 1인)
    //   5,000만 3,521,236 → 3,571,546 (소득세 190,620원 = 표 3,960~3,980천원 1인)
    //   1억     6,480,443 → 6,530,913 (소득세 986,720원 = 표 8,120~8,140천원 1인)
    expect(at(30_000_000).monthlyNet).toBe(2_244_440);
    expect(at(50_000_000).monthlyNet).toBe(3_571_546);
    expect(at(100_000_000).monthlyNet).toBe(6_530_913);
  });

  it("표 행 = 상세 페이지(/salary/[amount])와 같은 함수·같은 기준 — 요율은 2026 고정 (N3)", () => {
    // 1/1 포인터 전환 뒤 상세 페이지는 현행 요율, 이 표는 2026 요율 — 그래서 2026 을 명시해 비교한다.
    // 지금(포인터 = 2026)은 기본 호출과도 같다.
    const r = rows.find((x) => x.preTax === 50_000_000)!;
    const core = calculateSalary2026(50_000_000, 200_000, 1, 0, INSURANCE_RATES_2026);
    expect(r.health).toBe(core.healthInsurance + core.longTermCare);
    expect(r.incomeTax).toBe(core.incomeTax + core.localIncomeTax);
    expect(r.monthlyNet).toBe(core.netPay);
    expect(r.totalDeduction).toBe(core.totalDeductions);
  });

  it("changeValue(전년비)는 요율 인상으로 전 구간 음수", () => {
    expect(rows.every((r) => r.changeValue < 0)).toBe(true);
  });

  it("실수령액은 연봉에 대해 단조 증가", () => {
    for (let i = 1; i < rows.length; i++) {
      expect(rows[i].monthlyNet).toBeGreaterThan(rows[i - 1].monthlyNet);
    }
  });

  it("표 행 링크가 전부 /salary SSG 집합 안에 있다 (내부 404 방지)", () => {
    expect(rows.every((r) => isStaticSalaryAmount(r.preTax))).toBe(true);
    expect(
      generateWeeklyPayTableData2026().every((r) =>
        isStaticSalaryAmount(Math.round(r.preTax * 52))
      )
    ).toBe(true);
    expect(
      generateHourlyWageTableData2026().every((r) =>
        isStaticSalaryAmount(Math.round(r.preTax * 209 * 12))
      )
    ).toBe(true);
  });
});

describe("연말정산 엔진 (yearEndTaxCalculator)", () => {
  const base: TaxInputs = {
    grossSalary: 60_000_000,
    prepaidTax: 3_000_000,
    nationalPension: 2_400_000,
    healthInsurance: 2_000_000,
    employmentInsurance: 500_000,
    dependents: 1,
    disabledDependents: 0,
    seniorDependents: 0,
    housingSubscription: 0,
    mortgageInterest: 0,
    creditCard: 12_000_000,
    debitCardAndCash: 3_000_000,
    traditionalMarket: 0,
    publicTransport: 500_000,
    children: 0,
    childTaxCreditEligibleChildren: 0,
    birthsOrAdoptions: 0,
    pensionSavings: 0,
    irp: 0,
    lifeInsurance: 0,
    medicalExpenses: 0,
    educationExpenses: 0,
    donation: 0,
    monthlyRent: 0,
  };

  it("자녀세액공제가 결정세액에 정확히 반영된다 (25/55/95만)", () => {
    const household = { ...base, dependents: 4 };
    const t0 = calculateYearEndTax(household).determinedTax;
    expect(t0 - calculateYearEndTax({ ...household, childTaxCreditEligibleChildren: 1 }).determinedTax).toBe(250_000);
    expect(t0 - calculateYearEndTax({ ...household, childTaxCreditEligibleChildren: 2 }).determinedTax).toBe(550_000);
    expect(t0 - calculateYearEndTax({ ...household, childTaxCreditEligibleChildren: 3 }).determinedTax).toBe(950_000);
  });

  it("월세 세액공제 — 한도 1,000만·총급여 구간별 17%/15%/0%", () => {
    const rent = (grossSalary: number) => {
      const without = calculateYearEndTax({ ...base, grossSalary }).determinedTax;
      const withRent = calculateYearEndTax({
        ...base,
        grossSalary,
        monthlyRent: 12_000_000, // 한도 초과 입력 → 1,000만까지만 공제
      }).determinedTax;
      return without - withRent;
    };
    // 조특법 제95조의2, 2026년 귀속: 한도 1,000만 × 17%(총급여 5,500만 이하) = 170만, × 15%(8,000만 이하) = 150만
    expect(RENT_CREDIT_2026.CAP).toBe(10_000_000);
    expect(rent(55_000_000)).toBeCloseTo(1_700_000, 0);
    expect(rent(55_000_001)).toBeCloseTo(1_500_000, 0);
    expect(rent(60_000_000)).toBeCloseTo(1_500_000, 0);
    expect(rent(80_000_000)).toBeCloseTo(1_500_000, 0); // 8,000만원까지는 대상
    expect(rent(80_000_001)).toBe(0); // 총급여 8,000만 초과 — 대상 아님
    expect(rent(90_000_000)).toBe(0);
  });
});

describe("프리랜서/알바 계산기 (freelancerCalculator)", () => {
  it("2.2% 분기(2027-01-01 지급분부터) — 소득세 2% + 지방세 0.2%", () => {
    const r = calculatePartTimeSalary(1_000_000, "freelancer");
    expect(r.incomeTax).toBe(20_000);
    expect(r.localTax).toBe(2_000);
    expect(r.netPay).toBe(978_000);
    expect(r.longTermCare).toBe(0);
  });

  it("4대보험 분기 — 장기요양보험 포함 (2026-08 누락 보완 회귀 방지)", () => {
    const income = 2_500_000;
    const r = calculatePartTimeSalary(income, "part_time");
    // 직장인 탭과 같이 건강보험료·장기요양보험료를 각각 10원 미만에서 자른다 (2026-12-25)
    const floorTo10 = (won: number) => Math.floor(Math.round(won) / 10) * 10;
    const expectedLtc = floorTo10(
      floorTo10(income * CURRENT_INSURANCE_RATES.HEALTH_INSURANCE) *
        CURRENT_INSURANCE_RATES.LONG_TERM_CARE_RATIO
    );
    expect(r.longTermCare).toBe(expectedLtc);
    expect(r.longTermCare).toBeGreaterThan(0);
  });
});

describe("성과급 세후 계산 (bonusTaxCalc)", () => {
  it("본인 연봉이 국민연금 연 상한(7,908만) 이상이면 성과급 연금 추가 부과 0", () => {
    const r = calcBonusNet(100_000_000, 20_000_000);
    expect(r.pensionDelta).toBe(0);
  });
  it("상한 미달이면 남은 여지만큼만 부과된다", () => {
    const salary = 70_000_000;
    const bonus = 20_000_000;
    const room = PENSION_BASE_2026.MAX_ANNUAL - salary; // 9,080,000
    const r = calcBonusNet(salary, bonus);
    expect(r.pensionDelta).toBe(
      Math.round(room * CURRENT_INSURANCE_RATES.NATIONAL_PENSION)
    );
    // 손계산(2026 요율 명시): (7,908만 − 7,000만) × 4.75% = 431,300원
    expect(calcBonusNet(salary, bonus, DEFAULT_BONUS_CREDIT_RATE, true, INSURANCE_RATES_2026).pensionDelta).toBe(431_300);
  });
});

describe("엔진 간 합치성", () => {
  it("TaxLogic(월급 기준)과 calculator(연봉 기준)의 4대보험이 같은 가정에서 일치한다", () => {
    // 비과세 0 가정으로 통일하면 두 엔진의 보험료 산식이 동일해야 함
    const salary = 60_000_000;
    const a = calculateSalary2026(salary, 0, 1, 0);
    const b = calculateNetSalary(salary, 0, 1, 0, adv);
    // 2026-11-18 N2-lib-08 A 부터 두 엔진 모두 10원 미만 절사(floorTo10) — 원 단위까지 같다
    expect(a.nationalPension).toBe(b.pension);
    expect(a.healthInsurance).toBe(b.health);
    expect(a.longTermCare).toBe(b.longTermCare);
    expect(a.employmentInsurance).toBe(b.employment);
  });
});
