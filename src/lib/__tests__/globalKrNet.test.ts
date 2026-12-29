// /global 의 세후 엔진(src/lib/global/taxEngine.ts) — 한국은 정본 추정, 미국·일본·싱가포르는 2026년 규정.
// 한국: KR 소득세 = estimateAnnualIncomeTax2026 + 지방소득세 10% (2026-10-05 감사 code40-05·code11-06, 6,000만원 4,474,730원)
//   2026-12-25: 엔진은 현행 요율 포인터를 따르므로 기대값을 요율 연도별로 둔다. 두 해 모두 법 조문으로 손 계산했다:
//   총급여 6,000만 - 근로소득공제 1,275만 - 본인 150만 - 보험료(연금·건강·장기요양·고용 0.9%) → 15% 구간 → 근로소득세액공제 66만 → × 1.1
//   산출세액은 엔진과 같이 원 단위로 반올림한 뒤 1.1 을 곱한다(반올림하지 않으면 두 해 모두 세금이 1원 적다)
//   2027 줄은 고용보험 1.0%(2026-12-29 국무회의 의결)로 다시 계산했다: 보험료가 60,000원 늘어 과세표준이 그만큼 줄고 세금이 9,900원 준다.
// 미국·일본·싱가포르(2026-12-26): 기대값은 각 나라 정부가 낸 세율표의 누적 세액과 계산 예시를 그대로 옮겼다. 엔진의 식으로 만든 값이 아니다.
import { describe, expect, it } from "vitest";
import {
  CALIFORNIA_BRACKETS,
  californiaTax,
  japanEmploymentIncome,
  japanIncomeTax,
  JAPAN_INCOME_BRACKETS,
  japanResidentTax,
  japanSocialInsurance,
  JAPAN_STANDARD_MONTHLY,
  netPay,
  type NetPayCountry,
  progressiveTax,
  SINGAPORE_BRACKETS,
  US_FEDERAL_BRACKETS,
  usFederalTax,
  usPayrollTax,
} from "@/lib/global/taxEngine";
import { estimateAnnualIncomeTax2026 } from "@/lib/bonusTaxCalc";
import { calculateSalary2026 } from "@/lib/TaxLogic";
import { CURRENT_RATES_YEAR, INSURANCE_RATES_BY_YEAR } from "@/config/currentRates";

/** 연봉 6,000만원의 소득세+지방소득세(원)·세후(원) — 엔진이 아니라 법 조문으로 계산한 값 */
const HAND_6000 = {
  2026: { tax: 4_474_730, net: 49_694_841 },
  2027: { tax: 4_437_375, net: 49_505_802 },
} as const;

describe("한국", () => {
  it("6,000만원 — 소득세·세후가 손 계산과 같다 (2026 요율 4,474,730원·49,694,841원)", () => {
    const r = netPay("KR", 60_000_000);
    expect(Math.round(r.tax)).toBe(HAND_6000[CURRENT_RATES_YEAR].tax);
    expect(Math.round(r.net)).toBe(HAND_6000[CURRENT_RATES_YEAR].net);
    for (const year of [2026, 2027] as const) {
      expect(Math.round(estimateAnnualIncomeTax2026(60_000_000, INSURANCE_RATES_BY_YEAR[year]) * 1.1), String(year)).toBe(HAND_6000[year].tax);
    }
  });

  // 연말정산식 연간 추정이라, 월별 간이세액표와 비과세 식대 20만원을 쓰는 연봉 계산기와 금액이 다르다.
  // 쪽에는 '조금 다를 수 있습니다'라고 적는다(y27GlobalPage.test). 엔진을 계산기에 맞추면 이 단언이 실패한다 — 그때 문장도 고친다.
  it("연봉 계산기 금액과는 다르다", () => {
    for (const gross of [30_000_000, 60_000_000]) {
      const calculator = calculateSalary2026(gross, 200_000, 1, 0).netPay * 12;
      expect(Math.abs(Math.round(netPay("KR", gross).net) - calculator), `연봉 ${gross}`).toBeGreaterThan(100_000);
    }
  });
});

describe("미국 — 연방과 캘리포니아, 1인 신고", () => {
  it("연방 세율표 3(Rev. Proc. 2025-32)의 구간 시작 세액이 같다", () => {
    const table: [number, number][] = [[12_400, 1_240], [50_400, 5_800], [105_700, 17_966], [201_775, 41_024], [256_225, 58_448], [640_600, 192_979.25]];
    for (const [over, tax] of table) expect(progressiveTax(over, US_FEDERAL_BRACKETS), String(over)).toBeCloseTo(tax, 2);
    expect(usFederalTax(16_100)).toBe(0); // 표준공제 16,100달러까지는 세금이 없다
    expect(usFederalTax(28_500)).toBeCloseTo(1_240, 2);
  });

  it("캘리포니아 2026 세율표 X 의 구간 시작 세액이 같고, 표준공제 5,900달러와 세액공제 158달러를 뺀다", () => {
    const table: [number, number][] = [
      [11_456, 114.56], [27_157, 428.58], [42_861, 1_056.74], [59_498, 2_054.96], [75_197, 3_310.88], [384_109, 32_039.7], [460_927, 39_951.95], [768_213, 74_675.27],
    ];
    for (const [over, tax] of table) expect(progressiveTax(over, CALIFORNIA_BRACKETS), String(over)).toBeCloseTo(tax, 1);
    expect(californiaTax(5_900 + 75_197)).toBeCloseTo(3_310.88 - 158, 1);
    expect(californiaTax(10_000)).toBe(0); // 세액공제가 세금보다 크면 0
  });

  it("10만 달러 — 세금 18,080.86달러, 사회보장·메디케어·주 장애보험료 8,950달러를 손으로 더한 값", () => {
    // 연방 5,800 + (83,900 − 50,400) × 22% = 13,170 · 주 3,310.88 + (94,100 − 75,197) × 9.3% − 158 = 4,910.859
    // 6,200 + 1,450 + 1,300
    const r = netPay("US", 100_000);
    expect(r.tax).toBeCloseTo(13_170 + 4_910.859, 2);
    expect(r.social).toBeCloseTo(8_950, 6);
    expect(r.net).toBeCloseTo(72_969.141, 2);
    // 사회보장세는 184,500달러에서 멈추고 20만 달러를 넘는 부분에 메디케어 0.9% 가 붙는다
    expect(usPayrollTax(250_000)).toBeCloseTo(184_500 * 0.062 + 250_000 * 0.0145 + 50_000 * 0.009 + 250_000 * 0.013, 6);
  });
});

describe("일본 — 도쿄, 40세 미만 1인 가구", () => {
  it("급여소득은 국세청 표(令和8年分)의 구간 끝과 같다", () => {
    expect(japanEmploymentIncome(2_200_000)).toBe(1_460_000); // 74만 엔 공제
    expect(japanEmploymentIncome(3_600_000)).toBe(2_440_000); // 30% + 8만
    expect(japanEmploymentIncome(4_800_000)).toBe(3_400_000); // 20% + 44만 (고토구 예시 1)
    expect(japanEmploymentIncome(6_000_000)).toBe(4_360_000); // 고토구 예시 2
    expect(japanEmploymentIncome(8_000_000)).toBe(6_100_000); // 네리마구 예시
    expect(japanEmploymentIncome(8_500_000)).toBe(6_550_000); // 공제 상한 195만 엔
    expect(japanEmploymentIncome(12_000_000)).toBe(10_050_000);
  });

  it("소득세는 국세청 예시(과세소득 700만 엔 → 974,000엔, 부흥특별소득세 20,454엔)와 같다", () => {
    expect(progressiveTax(7_000_000, JAPAN_INCOME_BRACKETS)).toBeCloseTo(974_000, 6);
    expect(japanIncomeTax(7_000_000)).toBe(994_400); // 974,000 + 20,454 = 994,454 → 100엔 아래 버림
    expect(japanIncomeTax(-1)).toBe(0);
  });

  it("주민세는 고토구 계산 예시 1(급여 480만 엔, 공제 519,253엔 → 247,500엔)과 같다", () => {
    expect(japanResidentTax(3_400_000, 449_753 + 69_500)).toBe(247_500);
  });

  it("소득이 2,400만 엔을 넘으면 주민세 기초공제가 29만, 15만, 0엔으로 줄고, 2,500만 엔을 넘으면 조정공제도 없다", () => {
    // 과세소득 × 10% − 조정공제 2,500 + 균등분과 산림환경세 5,000
    expect(japanResidentTax(24_000_000, 1_000_000)).toBe(2_257_000 - 2_500 + 5_000); // 22,570,000
    expect(japanResidentTax(24_500_000, 1_000_000)).toBe(2_321_000 - 2_500 + 5_000); // 23,210,000
    expect(japanResidentTax(25_000_000, 1_000_000)).toBe(2_385_000 - 2_500 + 5_000); // 23,850,000
    expect(japanResidentTax(25_001_000, 1_000_000)).toBe(2_400_100 + 5_000); // 24,001,000
    // 연봉 3,000만 엔: 급여소득 28,050,000 − 사회보험료 1,704,372 → 과세소득 26,345,000(소득세도 기초공제 0)
    // 소득세 (26,345,000 × 40% − 2,796,000) × 1.021 = 7,904,582 → 7,904,500 · 주민세 2,634,500 + 5,000
    const r = netPay("JP", 30_000_000);
    expect(r.social).toBeCloseTo(1_704_372, 4);
    expect(r.tax).toBe(7_904_500 + 2_639_500);
  });

  it("사회보험료는 도쿄 보험료액표(2026년 3월분부터)의 직원 몫과 같다", () => {
    expect(JAPAN_STANDARD_MONTHLY).toHaveLength(50);
    // [월급, 건강보험, 아동·육아 지원금, 후생연금] — 표의 '절반' 칸 그대로
    const table: [number, number, number, number][] = [
      [250_000, 12_805, 299, 23_790], [300_000, 14_775, 345, 27_450], [405_500, 20_192.5, 471.5, 37_515],
      [560_000, 27_580, 644, 51_240], [650_000, 32_012.5, 747.5, 59_475], [1_000_000, 48_265, 1_127, 59_475], [2_000_000, 68_457.5, 1_598.5, 59_475],
    ];
    for (const [monthly, health, child, pension] of table) {
      expect(japanSocialInsurance(monthly * 12) / 12, `월급 ${monthly}`).toBeCloseTo(health + child + pension + monthly * 0.005, 4);
    }
  });

  it("500만 엔 — 단계마다 손으로 셈한 값", () => {
    // 월 416,667엔 → 표준보수월액 41만 엔: (20,192.5 + 471.5 + 37,515) × 12 + 25,000 = 723,148
    // 급여소득 356만, 기초공제 104만 → 과세소득 1,796,000 × 5% × 1.021 = 91,600(100엔 아래 버림)
    // 주민세 (3,560,000 − 723,148 − 430,000 → 2,406,000) × 10% − 2,500 + 5,000 = 243,100
    const r = netPay("JP", 5_000_000);
    expect(r.social).toBeCloseTo(723_148, 4);
    expect(r.tax).toBe(91_600 + 243_100);
    expect(Math.round(r.net)).toBe(3_942_152);
  });
});

describe("싱가포르 — 세법상 거주자인 외국인", () => {
  it("국세청 표의 구간 시작 세액이 같다", () => {
    const table: [number, number][] = [
      [30_000, 200], [40_000, 550], [80_000, 3_350], [120_000, 7_950], [160_000, 13_950], [200_000, 21_150], [240_000, 28_750],
      [280_000, 36_550], [320_000, 44_550], [500_000, 84_150], [1_000_000, 199_150],
    ];
    for (const [over, tax] of table) expect(progressiveTax(over, SINGAPORE_BRACKETS), String(over)).toBeCloseTo(tax, 6);
  });

  it("근로소득 공제 1,000싱가포르달러를 빼고, 사회보험료는 없다", () => {
    expect(netPay("SG", 81_000)).toEqual({ gross: 81_000, tax: expect.closeTo(3_350, 6), social: 0, net: expect.closeTo(77_650, 6) });
  });
});

describe("네 나라 공통", () => {
  it("연봉이 오르면 세후도 오르고, 세금과 보험료를 더하면 세전이 된다", () => {
    // 일본은 급여소득 2,350만 엔부터 기초공제가 계단처럼 줄어 세후가 잠깐 내려간다(법이 그렇다) — 그 앞까지만 본다
    const ranges: Record<NetPayCountry, [number, number]> = { KR: [1e7, 3e8], US: [7_000, 210_000], JP: [1.1e6, 2.5e7], SG: [8_900, 270_000] };
    for (const [country, [from, to]] of Object.entries(ranges) as [NetPayCountry, [number, number]][]) {
      let before = 0;
      for (let i = 0; i <= 300; i++) {
        const gross = from + ((to - from) * i) / 300;
        const r = netPay(country, gross);
        expect(r.tax + r.social + r.net, `${country} ${gross}`).toBeCloseTo(gross, 4);
        expect(r.net, `${country} ${gross}`).toBeGreaterThan(before);
        expect(r.net).toBeLessThanOrEqual(gross);
        before = r.net;
      }
    }
  });

  it("0 이나 숫자가 아닌 연봉은 모두 0 이다 — NaN 이 화면에 나오지 않는다", () => {
    for (const country of ["KR", "US", "JP", "SG"] as const) {
      for (const gross of [0, -1, NaN]) expect(netPay(country, gross)).toEqual({ gross: 0, tax: 0, social: 0, net: 0 });
    }
  });
});
