// /calc/bonus-dc-pension 계산부 — 따로 셈해 둔 다섯 보기를 원 단위까지 맞춘다.
// 보기의 값은 2027-01-01 에 법 조문(소득세법 제47·48·50·51의3·52·55·59조)과 2027년 요율(국민연금 5.0%, 건강보험 3.595%, 장기요양 13.90%,
// 고용보험 1.0%)로 이 저장소의 코드를 쓰지 않고 분수로 다시 셈했다 — 종전 값은 고용보험이 0.9% 일 때의 것이다.
// 가정: 본인 1명, 다른 공제 없음, 2027년 요율, 연봉·성과급이 해마다 같음, 퇴직금과 적립금을 같은 해에 함께 받음.
import { describe, expect, it } from "vitest";
import {
  BONUS_DC_LIMITS,
  RECEIVE_METHODS,
  calculateBonusDcPension,
  normalizeBonusDcInput,
  type BonusDcPensionInput,
} from "@/lib/bonusDcPension";
import { calcBonusNet } from "@/lib/bonusTaxCalc";
import { retirementIncomeTaxWithLocal } from "@/lib/severanceVsPension";
import { INSURANCE_RATES_2027 } from "@/lib/taxConstants2027";

const DEFAULTS: BonusDcPensionInput = { salary: 100_000_000, bonus: 100_000_000, ratio: 20, times: 1, tenure: 25, returnRate: 0 };
const run = (patch: Partial<BonusDcPensionInput> = {}) => calculateBonusDcPension({ ...DEFAULTS, ...patch });

type Example = {
  name: string;
  input: BonusDcPensionInput;
  deposit: number;
  otherSeverance: number;
  accumulated: number;
  lessNow: number;
  cashKept: number;
  cashDeductedPct: number;
  taxWithout: number;
  taxWith: number;
  extraTax: number;
  extraTaxPct: number;
  lump: number;
  annuity: Partial<Record<"annuity10" | "annuity20" | "annuity21", number>>;
  difference: number;
};

const EXAMPLES: Example[] = [
  {
    name: "검산값 — 연봉 1억원, 성과급 1억 4,820만원의 20%, 근속 25년",
    input: { salary: 100_000_000, bonus: 148_200_000, ratio: 20, times: 1, tenure: 25, returnRate: 0 },
    deposit: 29_640_000,
    otherSeverance: 208_333_333,
    accumulated: 29_640_000,
    lessNow: 16_619_409,
    cashKept: 16_619_409,
    cashDeductedPct: 43.9,
    taxWithout: 6_194_375,
    taxWith: 8_395_145,
    extraTax: 2_200_770,
    extraTaxPct: 7.4,
    lump: 27_439_230,
    annuity: { annuity10: 28_099_461, annuity20: 28_319_538, annuity21: 28_539_615 },
    difference: 27_439_230 - 16_619_409,
  },
  {
    name: "기본값 — 연봉 1억원, 성과급 1억원의 20%, 근속 25년",
    input: DEFAULTS,
    deposit: 20_000_000,
    otherSeverance: 208_333_333,
    accumulated: 20_000_000,
    lessNow: 11_246_335,
    cashKept: 11_246_335,
    cashDeductedPct: 43.8,
    taxWithout: 6_194_375,
    taxWith: 7_679_375,
    extraTax: 1_485_000,
    extraTaxPct: 7.4,
    lump: 18_515_000,
    annuity: { annuity10: 18_960_500 },
    difference: 7_268_665,
  },
  {
    name: "10해 적립",
    input: { ...DEFAULTS, times: 10 },
    deposit: 20_000_000,
    otherSeverance: 208_333_333,
    accumulated: 200_000_000,
    lessNow: 11_246_335,
    cashKept: 112_463_350,
    cashDeductedPct: 43.8,
    taxWithout: 6_194_375,
    taxWith: 28_919_000,
    extraTax: 22_724_625,
    extraTaxPct: 11.4,
    lump: 177_275_375,
    annuity: { annuity10: 184_092_763 },
    difference: 64_812_025,
  },
  {
    name: "연봉 6,000만원, 성과급 1,500만원의 50%, 5해, 수익률 3%",
    input: { salary: 60_000_000, bonus: 15_000_000, ratio: 50, times: 5, tenure: 10, returnRate: 3 },
    deposit: 7_500_000,
    otherSeverance: 50_000_000,
    accumulated: 39_818_519,
    lessNow: 5_275_725,
    cashKept: 27_752_021,
    cashDeductedPct: 29.7,
    taxWithout: 748_000,
    taxWith: 3_479_025,
    extraTax: 2_731_025,
    extraTaxPct: 6.9,
    lump: 37_087_494,
    annuity: { annuity10: 37_906_802 },
    difference: 9_335_473,
  },
  {
    name: "근속 3년 — 성과급 1억 4,820만원의 50%",
    input: { salary: 100_000_000, bonus: 148_200_000, ratio: 50, times: 1, tenure: 3, returnRate: 0 },
    deposit: 74_100_000,
    otherSeverance: 25_000_000,
    accumulated: 74_100_000,
    lessNow: 41_761_567,
    cashKept: 41_761_567,
    cashDeductedPct: 43.6,
    taxWithout: 1_010_625,
    taxWith: 15_746_720,
    extraTax: 14_736_095,
    extraTaxPct: 19.9,
    lump: 59_363_905,
    annuity: { annuity10: 63_784_733 },
    difference: 17_602_338,
  },
];

const oneDecimal = (value: number) => Math.round(value * 10) / 10;

describe("따로 셈해 둔 보기와 원 단위까지 같다", () => {
  it.each(EXAMPLES)("$name", (example) => {
    const r = calculateBonusDcPension(example.input);
    expect(r.deposit).toBe(example.deposit);
    expect(r.depositTotal).toBe(example.deposit * example.input.times);
    expect(r.input.otherSeverance).toBe(example.otherSeverance);
    expect(r.accumulated).toBe(example.accumulated);
    expect(r.lessNow).toBe(example.lessNow);
    expect(r.cashKept).toBe(example.cashKept);
    expect(oneDecimal(r.cashDeductedPct)).toBe(example.cashDeductedPct);
    expect(r.extraTax).toBe(example.extraTax);
    expect(example.taxWith - example.taxWithout).toBe(example.extraTax);
    expect(retirementIncomeTaxWithLocal(example.otherSeverance, example.input.tenure)).toBe(example.taxWithout);
    expect(oneDecimal(r.extraTaxPct)).toBe(example.extraTaxPct);
    expect(r.atRetirement).toBe(example.lump);
    expect(r.difference).toBe(example.difference);
    for (const [receive, expected] of Object.entries(example.annuity)) {
      const annuity = calculateBonusDcPension({ ...example.input, receive: receive as keyof typeof example.annuity });
      expect(annuity.atRetirement, receive).toBe(expected);
      expect(annuity.extraTax, receive).toBe(example.extraTax); // 늘어나는 퇴직소득세 자체는 받는 방법과 상관없다
    }
  });

  it("적립금이 몇 % 줄면 현금과 같아지는지", () => {
    expect(oneDecimal(run().breakEvenLossPct!)).toBe(39.3);
    expect(oneDecimal(run({ salary: 80_000_000, bonus: 30_000_000, ratio: 30, tenure: 20 }).breakEvenLossPct!)).toBe(24.6);
    expect(oneDecimal(run({ salary: 60_000_000, bonus: 15_000_000, ratio: 50, tenure: 10 }).breakEvenLossPct!)).toBe(25.2);
  });

  it("그만큼 줄여 다시 셈하면 받는 돈이 현금과 1원 안에서 같다", () => {
    for (const { input } of EXAMPLES) {
      const r = calculateBonusDcPension(input);
      const left = r.accumulated * (1 - r.breakEvenLossPct! / 100);
      const { otherSeverance, tenure } = r.input;
      const tax = retirementIncomeTaxWithLocal(otherSeverance + left, tenure) - retirementIncomeTaxWithLocal(otherSeverance, tenure);
      expect(Math.abs(left - tax - r.cashKept)).toBeLessThanOrEqual(2);
    }
  });

  it("건강·요양보험료가 붙는다고 보면 2,000만원에 818,941원이 준다", () => {
    expect(INSURANCE_RATES_2027.HEALTH_INSURANCE * (1 + INSURANCE_RATES_2027.LONG_TERM_CARE_RATIO)).toBeCloseTo(0.040947, 6);
    expect(run().healthSensitivity).toBe(18_515_000 - 818_941);
    expect(run({ times: 10 }).healthSensitivity).toBe(177_275_375 - 8_189_410);
  });
});

describe("계산 방식", () => {
  it("현금 쪽은 전체 성과급의 세후에서 나머지 성과급의 세후를 뺀 값이고, 두 해의 공제 내역을 함께 낸다", () => {
    const r = run();
    expect(r.allCash).toEqual(calcBonusNet(100_000_000, 100_000_000, 0, true, INSURANCE_RATES_2027));
    expect(r.afterDeposit).toEqual(calcBonusNet(100_000_000, 80_000_000, 0, true, INSURANCE_RATES_2027));
    expect(r.lessNow).toBe(r.allCash.net - r.afterDeposit.net);
  });

  it("비율이 0% 이거나 성과급이 0원이면 모든 금액과 차이가 0 이다", () => {
    for (const r of [run({ ratio: 0 }), run({ bonus: 0 }), run({ ratio: 0, times: 10, returnRate: 5, receive: "annuity10" })]) {
      expect([r.deposit, r.lessNow, r.accumulated, r.cashKept, r.extraTax, r.extraTaxPct, r.taxPaid, r.atRetirement, r.difference]).toEqual(
        Array(9).fill(0),
      );
      expect(r.healthSensitivity).toBe(0);
      expect(r.breakEvenLossPct).toBeNull();
    }
  });

  it("비율 100% 는 성과급 전부를 넣은 것과 같다", () => {
    const r = run({ ratio: 100 });
    expect(r.deposit).toBe(100_000_000);
    expect(r.afterDeposit.net).toBe(0);
    expect(r.lessNow).toBe(r.allCash.net);
  });

  it("근속이 늘면 적립금에서 빠지는 퇴직소득세 비율이 줄어든다", () => {
    const rates = [1, 3, 5, 10, 15, 20, 25, 30, 40].map((tenure) => run({ tenure, otherSeverance: 208_333_333 }).extraTaxPct);
    for (let i = 1; i < rates.length; i++) expect(rates[i], `${i}`).toBeLessThan(rates[i - 1]);
    // 다른 퇴직금을 근속에 맞춰 어림해도 근속 3년보다 25년이 낮다
    expect(run({ tenure: 25 }).extraTaxPct).toBeLessThan(run({ tenure: 3 }).extraTaxPct);
  });

  it("여러 해 넣을수록 적립금에서 빠지는 비율이 올라간다", () => {
    const rates = [1, 5, 10, 20].map((times) => run({ times }).extraTaxPct);
    for (let i = 1; i < rates.length; i++) expect(rates[i]).toBeGreaterThan(rates[i - 1]);
  });

  it("수익이 나면 현금 쪽에서만 15.4% 를 떼고, 손실이면 두 쪽이 같은 비율로 준다", () => {
    const gain = run({ times: 1, yearsLeft: 10, returnRate: 4 });
    expect(gain.accumulated).toBe(Math.round(20_000_000 * 1.04 ** 10));
    expect(gain.cashKept).toBe(Math.round(11_246_335 * (1 + 0.04 * (1 - 0.154)) ** 10));
    const loss = run({ times: 1, yearsLeft: 10, returnRate: -3 });
    expect(loss.accumulated).toBe(Math.round(20_000_000 * 0.97 ** 10));
    expect(loss.cashKept).toBe(Math.round(11_246_335 * 0.97 ** 10));
  });

  it("마지막으로 넣은 해에는 수익이 붙지 않고, 남은 해만큼 더 굴린다", () => {
    const r = run({ times: 3, yearsLeft: 2, returnRate: 5 });
    expect(r.accumulated).toBe(Math.round(20_000_000 * (1.05 ** 4 + 1.05 ** 3 + 1.05 ** 2)));
    expect(run({ times: 1, yearsLeft: 0, returnRate: 20 }).accumulated).toBe(20_000_000);
  });

  it("연금으로 받으면 세금만 70·60·50% 로 줄고, 오래 나눌수록 더 남는다", () => {
    const kept = RECEIVE_METHODS.map(({ id }) => run({ receive: id }));
    expect(kept.map((r) => r.taxPaid)).toEqual([1_485_000, 1_039_500, 891_000, 742_500]);
    expect(kept.map((r) => r.atRetirement)).toEqual([18_515_000, 18_960_500, 19_109_000, 19_257_500]);
    expect(RECEIVE_METHODS.map((method) => method.taxFactor)).toEqual([1, 0.7, 0.6, 0.5]);
  });

  it("다른 퇴직금을 직접 넣으면 그 값으로 셈하고, 비우면 연봉 ÷ 12 × 근속연수로 돌아간다", () => {
    const manual = run({ otherSeverance: 50_000_000 });
    expect(manual.input.otherSeverance).toBe(50_000_000);
    expect(manual.extraTax).toBe(retirementIncomeTaxWithLocal(70_000_000, 25) - retirementIncomeTaxWithLocal(50_000_000, 25));
    expect(run({ otherSeverance: 0 }).input.otherSeverance).toBe(0);
    for (const empty of [null, undefined, Number.NaN]) expect(run({ otherSeverance: empty }).input.otherSeverance).toBe(208_333_333);
    expect(run({ otherSeverance: null, salary: 60_000_000, tenure: 10 }).input.otherSeverance).toBe(50_000_000);
  });

  it("다른 퇴직금이 아주 많고 근속이 짧으면 현금 쪽이 더 남을 수 있다 — 그때는 '줄어도 되는 비율'이 없다", () => {
    const r = run({ salary: 25_000_000, bonus: 3_000_000, ratio: 50, tenure: 5, otherSeverance: 2_000_000_000 });
    expect(r.difference).toBeLessThan(0);
    expect(r.breakEvenLossPct).toBeNull();
  });
});

describe("입력 범위", () => {
  it("넣는 해는 1~40해이고 총 근속연수를 넘지 않는다", () => {
    expect(run({ times: 10, tenure: 3 }).input.times).toBe(3);
    expect(run({ times: 60, tenure: 60 }).input.times).toBe(40);
    for (const times of [0, -2, Number.NaN]) expect(run({ times }).input.times).toBe(1);
    expect(run({ times: 10, tenure: 3 })).toEqual(run({ times: 3, tenure: 3 }));
  });

  it("남은 해는 근속연수에서 넣는 해를 뺀 만큼까지, 최대 40년이다", () => {
    expect(run({ yearsLeft: 30 }).input.yearsLeft).toBe(24);
    expect(run({ yearsLeft: 30, times: 25 }).input.yearsLeft).toBe(0);
    expect(run({ yearsLeft: 50, tenure: 60 }).input.yearsLeft).toBe(40);
    expect(run({ yearsLeft: -1 }).input.yearsLeft).toBe(0);
  });

  it("비율 0~100%, 근속 1~60년, 수익률 -20~20%", () => {
    expect(run({ ratio: 150 }).input.ratio).toBe(100);
    expect(run({ ratio: -5 }).input.ratio).toBe(0);
    expect(run({ tenure: 0 }).input.tenure).toBe(1);
    expect(run({ tenure: 90 }).input.tenure).toBe(60);
    expect(run({ tenure: 12.9 }).input.tenure).toBe(12);
    expect(run({ returnRate: 50 }).input.returnRate).toBe(20);
    expect(run({ returnRate: -50 }).input.returnRate).toBe(-20);
    expect(BONUS_DC_LIMITS).toEqual({ ratio: [0, 100], tenure: [1, 60], times: [1, 40], yearsLeft: [0, 40], returnRate: [-20, 20] });
  });

  it("빈 칸이나 잘못된 값이 와도 NaN 이 나오지 않는다", () => {
    const broken = calculateBonusDcPension({
      salary: Number.NaN,
      bonus: Number.POSITIVE_INFINITY,
      ratio: Number.NaN,
      times: Number.NaN,
      tenure: Number.NaN,
      yearsLeft: Number.NaN,
      returnRate: Number.NaN,
    });
    for (const [key, value] of Object.entries(broken)) {
      if (typeof value === "number") expect(Number.isFinite(value), key).toBe(true);
    }
    expect(normalizeBonusDcInput({ salary: -1, bonus: -1, ratio: 20, times: 1, tenure: 25 })).toEqual({
      salary: 0, bonus: 0, ratio: 20, tenure: 25, times: 1, otherSeverance: 0, yearsLeft: 0, returnRate: 0, receive: "lump",
    });
  });
});
