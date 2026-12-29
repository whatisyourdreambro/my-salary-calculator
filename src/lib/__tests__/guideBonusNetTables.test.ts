// 성과급 세금·4대보험 키퍼 가이드의 표 값 고정 (2026-09-26 W3-A 2차 G2A — 53d745f5 방식)
//
// 가이드 본문은 bonusNetFigures2026.ts 가 calcBonusNet 에 2026 요율을 '명시해' 넘긴 결과를 끼워 넣는다.
// 엔진(bonusTaxCalc·taxConstants2026)이 바뀌면 가이드 숫자도 조용히 바뀌므로, 여기서 원 단위로 고정한다.
// 이 테스트가 실패하면: 엔진 변경이 의도된 것인지 확인 → 가이드 문장(제목·설명·검색 설명 포함)을 새 값으로 다시 읽고
// 어색한 곳을 고친 뒤 기대값을 갱신한다. 2027-01-01 요율 포인터 전환으로는 실패하지 않아야 한다(2026 고정).
import { describe, expect, it } from "vitest";
import { calcBonusNet } from "@/lib/bonusTaxCalc";
import { guideSupplements } from "@/lib/guides/supplements";
import { koGuides } from "@/lib/guidesContent";
import { INSURANCE_RATES_2026 } from "@/lib/taxConstants2026";
import {
  BRACKET_ROWS,
  EOK5_NET_CHANGE_2027,
  EOK_BY_SALARY,
  EOK_GRID,
  EOK_LADDER,
  EOK_MAIN,
  EOK_SALARY_ONLY,
  EOK_WITH_BONUS,
  eokNet,
  FIVE_BY_BONUS,
  FIVE_BY_SALARY,
  FIVE_MAIN,
  FIVE_SALARY_ONLY,
  FIVE_WITH_BONUS,
  FLOW_7000,
  GROSS_AT_BRACKET,
  HEALTH_BY_BONUS,
  HEALTH_CAP_LABEL,
  HEALTH_PREMIUM_LIMITS_2026,
  INSURANCE_BY_SALARY,
  IRP_FULL_CREDIT_HIGH,
  PENSION_BY_PAY,
  PENSION_LABEL,
  RATE_LABEL,
  TAX_EXAMPLES,
  annualTax2026,
  bonusNet2026,
  engineDecidedTax2026,
  manOnly,
  manwon,
  won,
} from "@/lib/guides/bonusNetFigures2026";

const guide = (slug: string) => {
  const g = koGuides.find((x) => x.slug === slug);
  if (!g) throw new Error(`missing guide ${slug}`);
  return g;
};
const all = (slug: string) => {
  const g = guide(slug);
  return `${g.title}\n${g.description}\n${g.metaDescription ?? ""}\n${g.content}`;
};

describe("공통 — 2026 요율 고정·표기 도우미", () => {
  it("bonusNet2026 은 calcBonusNet 에 2026 요율을 명시한 호출과 같다 (현행 포인터와 무관)", () => {
    for (const [s, b] of [
      [70_000_000, 100_000_000],
      [60_000_000, 50_000_000],
    ]) {
      expect(bonusNet2026(s, b)).toEqual(calcBonusNet(s, b, 0, true, INSURANCE_RATES_2026));
    }
  });

  it("2026 요율 표기값", () => {
    expect(RATE_LABEL).toMatchObject({
      pension: "4.75%",
      health: "3.595%",
      healthTotal: "7.19%",
      ltcRatio: "13.14%",
      ltcOfIncome: "0.9448%",
      healthPlusLtc: "4.067%",
      healthPlusLtc2: "4.07%",
      employment: "0.9%",
      local: "10%",
    });
    expect(IRP_FULL_CREDIT_HIGH).toMatchObject({ rateWithLocal: "13.2%", rateWithLocalLow: "16.5%", cap: "900만원" });
    expect(Math.round(IRP_FULL_CREDIT_HIGH.amount)).toBe(1_188_000);
  });

  it("만원 표기 — 억 단위 포함", () => {
    expect(manwon(63_729_787)).toBe("6,373만원");
    expect(manwon(113_945_961)).toBe("1억1,395만원");
    expect(manwon(100_000_000)).toBe("1억원");
    expect(manwon(384_060_000)).toBe("3억8,406만원");
    expect(manOnly(4_067_383)).toBe("407만");
    expect(won(48_447_831.9)).toBe("48,447,832");
  });

  it("단계별 내역(annualTax2026)의 결정세액은 엔진(estimateAnnualIncomeTax2026)과 같다", () => {
    for (const gross of [50_000_000, 60_000_000, 70_000_000, 100_000_000, 110_000_000, 150_000_000, 170_000_000, 250_000_000]) {
      expect(annualTax2026(gross).decidedTax, String(gross)).toBe(engineDecidedTax2026(gross));
    }
  });
});

describe("bonus-1eok-net-payment-2026 — 성과급 1억~13억 표와 연봉 7,000만원 + 1억 사례", () => {
  it("엔진 값 고정", () => {
    expect(EOK_MAIN).toMatchObject({
      incomeTaxDelta: 28_065_027,
      localTaxDelta: 2_806_503,
      pensionDelta: 431_300,
      healthDelta: 4_067_383,
      empInsDelta: 900_000,
      totalDeductions: 36_270_213,
      net: 63_729_787,
    });
    expect(EOK_SALARY_ONLY.decidedTax).toBe(5_347_175);
    expect(EOK_WITH_BONUS.decidedTax).toBe(33_412_202);
    expect(Math.round(EOK_SALARY_ONLY.taxBase)).toBe(48_447_832);
    expect(Math.round(EOK_WITH_BONUS.taxBase)).toBe(140_149_149);
    expect(EOK_WITH_BONUS.earnedDeduction).toBe(16_150_000);
    expect([EOK_SALARY_ONLY.creditLimit, EOK_WITH_BONUS.creditLimit]).toEqual([660_000, 200_000]);
    expect(EOK_BY_SALARY.map((x) => x.r.net)).toEqual([67_128_972, 63_729_787, 59_858_930, 57_084_077]);
  });

  it("제목·설명·본문에 같은 값이 찍힌다", () => {
    const g = guide("bonus-1eok-net-payment-2026");
    // 2026-12-26: '성과급 5억 세금', '6억 세후'처럼 금액을 붙여 찾는 말에 표로 답한다
    expect(g.title).toBe("성과급 1억, 5억, 6억, 10억 세금과 실수령액 표");
    expect(g.description).toBe("성과급 5억이면 세금·보험 약 2억2,392만원을 빼고 약 2억7,608만원이 남습니다(연봉 1억).");
    for (const v of ["약 5,986만원", "약 2억7,608만원", "약 3억2,720만원", "약 5억3,105만원"]) expect(g.metaDescription).toContain(v);
    expect(g.metaDescription!.length).toBeLessThanOrEqual(120);
    // 항목별 내역은 마지막 광고 아래 보강에 있다
    const t = all("bonus-1eok-net-payment-2026") + guideSupplements["bonus-1eok-net-payment-2026"];
    for (const v of ["63,729,787원", "36,270,213원", "28,065,027원", "5,347,175원", "33,412,202원", "431,300원", "4,067,383원", "5,708만"]) {
      expect(t).toContain(v);
    }
    // 연봉 1억원 + 성과급 5억원을 손으로 다시 셈한 값: 과세표준 5억4,494만원(42%) → 세금 1억9,909만원, 보험 2,484만원
    expect(t).toContain("<tr><td>5억</td><td>1억9,909만</td><td>2,484만</td><td><strong>2억7,608만</strong></td></tr>"); // 360px 폭에서 '원'만 다음 줄로 떨어지지 않게 뺐다
    expect(EOK_LADDER.map((x) => Math.round(x.r.net / 10_000))).toEqual([5986, 11600, 17063, 22385, 27608, 32720, 37833, 42946, 53105, 67502]);
    for (const { r } of EOK_LADDER) expect(r.net + r.totalDeductions).toBe(r.gross);
    // 같은 글의 두 표가 어긋나지 않는다
    expect(EOK_GRID.find((x) => x.salary === 100_000_000)!.nets).toEqual([1, 3, 5, 10].map((eok) => eokNet(eok).net));
    // 건강보험료 상한은 총급여 15억원대라 이 표(최대 14억5,000만원 미만)에는 닿지 않는다
    expect(Math.max(...EOK_LADDER.map((x) => 100_000_000 + x.r.gross))).toBeLessThan((HEALTH_PREMIUM_LIMITS_2026.MONTHLY_CAP_TOTAL / 2 / INSURANCE_RATES_2026.HEALTH_INSURANCE) * 12);
    expect(EOK5_NET_CHANGE_2027).toBeGreaterThan(0);
    expect(EOK5_NET_CHANGE_2027).toBeLessThan(300_000); // 고용보험 1.0%(2026-12-29 의결)까지 넣은 값
    expect(t).toContain("이듬해 4월");
    expect(t).not.toMatch(/7월.{0,8}(?:건보|건강보험).{0,6}정산/);
  });
});

describe("bonus-5000-net-payment-2026 — 연봉 6,000만원 + 성과급 5,000만원", () => {
  it("엔진 값 고정 — 과세표준은 24% 구간", () => {
    expect(FIVE_MAIN).toMatchObject({
      incomeTaxDelta: 9_911_163,
      localTaxDelta: 991_116,
      pensionDelta: 906_300,
      healthDelta: 2_033_692,
      empInsDelta: 450_000,
      totalDeductions: 14_292_271,
      net: 35_707_729,
    });
    expect(FIVE_SALARY_ONLY.decidedTax).toBe(4_067_936);
    expect(FIVE_WITH_BONUS.decidedTax).toBe(13_979_099);
    expect(Math.round(FIVE_WITH_BONUS.taxBase)).toBe(84_329_579);
    expect(FIVE_WITH_BONUS.taxBase).toBeLessThan(88_000_000);
    expect(FIVE_BY_SALARY.map((x) => x.r.net)).toEqual([36_832_424, 35_707_729, 33_257_133, 30_847_345]);
    expect(FIVE_BY_BONUS.map((x) => x.r.net)).toEqual([7_621_099, 21_534_128, 35_707_729, 65_429_379]);
  });

  it("제목·설명·본문에 같은 값이 찍힌다", () => {
    const g = guide("bonus-5000-net-payment-2026");
    expect(g.title).toBe("성과급 5천만원 실수령 — 연봉 6천이면 약 3,571만원");
    expect(g.description).toContain("24% 구간");
    const t = all("bonus-5000-net-payment-2026");
    for (const v of ["35,707,729원", "14,292,271원", "9,911,163원", "4,067,936원", "13,979,099원", "1,188,000원", "약 3,690만원", "65,429,379원"]) {
      expect(t).toContain(v);
    }
  });
});

describe("income-tax-8-step-bracket-2026 — 기본세율표·총급여 경계", () => {
  it("구간 상단까지 세액은 소득세법 제55조 표의 누적액과 같다", () => {
    expect(BRACKET_ROWS.map((b) => b.taxAtLimit)).toEqual([
      840_000, 6_240_000, 15_360_000, 37_060_000, 94_060_000, 174_060_000, 384_060_000, null,
    ]);
    expect(BRACKET_ROWS.map((b) => b.rate)).toEqual([0.06, 0.15, 0.24, 0.35, 0.38, 0.4, 0.42, 0.45]);
  });

  it("과세표준별 세액과 총급여 경계(본인 1명·기본 공제만)", () => {
    expect(TAX_EXAMPLES.map((x) => x.tax)).toEqual([3_240_000, 6_240_000, 15_360_000, 15_710_000, 19_560_000, 37_060_000, 56_060_000]);
    expect(GROSS_AT_BRACKET.map((x) => Math.round(x.gross / 10_000))).toEqual([2_756, 7_182, 11_395, 18_059, 34_182]);
    expect(FLOW_7000).toMatchObject({ earnedDeduction: 13_250_000, pension: 3_325_000, calculatedTax: 6_007_175, credit: 660_000, decidedTax: 5_347_175 });
  });

  it("본문 표 값", () => {
    const t = all("income-tax-8-step-bracket-2026");
    for (const v of ["3억8,406만원", "1,544만원", "49.5%", "15,710,000원", "약 1억1,395만원", "48,447,832원", "5,347,175원"]) {
      expect(t).toContain(v);
    }
  });
});

describe("bonus-health-4-percent-2026 — 성과급 건강보험료", () => {
  it("금액별 근로자 몫 = calcBonusNet 의 healthDelta, 상한 표기", () => {
    expect(HEALTH_BY_BONUS.map((h) => h.total)).toEqual([406_738, 1_220_215, 2_033_692, 4_067_383, 8_134_766]);
    for (const h of HEALTH_BY_BONUS) expect(h.total, String(h.bonus)).toBe(bonusNet2026(60_000_000, h.bonus).healthDelta);
    expect(HEALTH_PREMIUM_LIMITS_2026).toEqual({ MONTHLY_CAP_TOTAL: 9_183_480, MONTHLY_FLOOR_TOTAL: 20_160 });
    expect(HEALTH_CAP_LABEL).toMatchObject({ employee: "4,591,740", payAtCap: "1억2,773만원", annualPayAtCap: "15억3,271만원" });
  });

  it("제목·본문 — 4월 정산, 7월 건보 정산 표현 없음", () => {
    const g = guide("bonus-health-4-percent-2026");
    expect(g.title).toBe("성과급 건강보험료 4.07% — 1억이면 본인 약 407만");
    const t = all("bonus-health-4-percent-2026");
    for (const v of ["4,067,383원", "8,134,766원", "9,183,480원", "4,591,740원", "12회 이내", "3월 31일", "이듬해 4월"]) {
      expect(t).toContain(v);
    }
    expect(t).not.toMatch(/7월.{0,8}(?:건보|건강보험).{0,6}정산/);
  });
});

describe("four-insurance-ceiling-summary-2026 — 4대보험 상한·하한", () => {
  it("국민연금 상·하한과 월 보험료, 성과급 1억의 4대보험 추가분", () => {
    expect(PENSION_LABEL).toMatchObject({ max: "659만원", min: "41만원", minShort: "41만", maxAnnual: "7,908만원", maxPremium: "313,025", minPremium: "19,475" });
    expect(PENSION_BY_PAY.map((p) => Math.round(p.premium))).toEqual([19_475, 142_500, 237_500, 313_025, 313_025]);
    expect(INSURANCE_BY_SALARY.map((x) => x.sum)).toEqual([6_348_683, 5_398_683, 4_967_383, 4_967_383]);
    expect(INSURANCE_BY_SALARY.map((x) => x.pension)).toEqual([1_381_300, 431_300, 0, 0]);
  });

  it("제목·본문 값", () => {
    const g = guide("four-insurance-ceiling-summary-2026");
    expect(g.title).toBe("2026 4대보험 상한·하한 — 국민연금 월 659만원");
    const t = all("four-insurance-ceiling-summary-2026");
    for (const v of ["41만~659만원", "313,025원", "19,475원", "9,183,480원", "20,160원", "약 497만원", "6,348,683원", "637만원"]) {
      expect(t).toContain(v);
    }
    expect(t).not.toMatch(/(?:^|[^\d,.])590만/);
  });
});
