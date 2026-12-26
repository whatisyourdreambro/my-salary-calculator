// 공무원 월급 실수령액 엔진 골든 케이스 (2026-09-27, /calc/civil-servant-net-pay)
//
// 기대값은 손 계산으로 확인한 값이다 (봉급표·수당 규정 원문 → 산식 → 10원 절사):
//   A. 일반직 9급 1호봉, 재직 2년 미만, 본인만, 시간외 정액분 10시간
//      시간외 단가 = 9급 10호봉 2,542,700 × 60% ÷ 209 × 1.5 = 10,949.4 → 반올림 10,949 → 10시간 109,490
//      세전 = 2,133,000 + 직급보조비 175,000 + 정근수당 가산금 30,000 + 109,490 + 정액급식비 160,000 = 2,607,490
//      연간 세전 = 2,607,490×12 + 명절휴가비 1,279,800×2 + 정근수당(10%) 213,300×2 = 34,276,080
//        → 만원 반올림 3,428 = 인사혁신처 '9급 초임 연 3,428만원'(/civil-servant-pay-2026 FAQ 인용)과 일치
//      기준소득월액 추정 = (34,276,080 − 160,000×12) ÷ 12 = 2,696,340
//      기여금 242,670 · 건강 96,930 · 장기요양 12,730 · 소득세(간이세액표 과세 2,447,490·1인) 33,660 · 지방세 3,360
//      실수령 = 2,607,490 − 389,350 = 2,218,140
//   B. 교원 9호봉 + 담임, 2년 미만, 본인만, 시간외 0
//      세전 = 2,495,600 + 교직수당 250,000 + 담임 200,000 + 가산금 30,000 + 급식비 160,000 = 3,135,600
//      기준소득월액 = (3,135,600×12 + 1,497,360×2 + 249,560×2 − 1,920,000) ÷ 12 = 3,266,753
//      기여금 294,000 · 건강 117,440 · 장기요양 15,430 · 소득세 71,350 · 지방세 7,130 → 실수령 2,630,250

//
// 2026년 봉급과 공포 전 미리보기를 고정한다. 2027 자료가 들어와도 여기서는 비워 둔다 — 공포 뒤는 pay2027Rehearsal.test.ts 가 본다.

import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/payTablesFull2027", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/payTablesFull2027")>()),
  PAY_FULL_2027: null,
}));
vi.mock("@/lib/civilServantAllowances2027", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/civilServantAllowances2027")>()),
  ALLOWANCE_DECREE_2027: null,
}));

import {
  CIVIL_DEFAULT_INPUT,
  CIVIL_KIND_PRESETS,
  CIVIL_PAY_YEAR,
  CIVIL_YEARS_OPTIONS,
  civilHobongOptions,
  civilPayOf,
  computeCivilNetPay,
  familyAllowance,
  floor10,
  jeonggeunAddon,
  jeonggeunPct,
  overtimeBaseHobong,
  overtimeHourly,
  overtimePrices,
  previewCivilNetPay2027,
  type CivilKind,
  type CivilNetPayInput,
} from "@/lib/civilServantNetPay";
import {
  GENERAL_PAY_FULL_2026,
  POLICE_FIRE_PAY_FULL_2026,
  TEACHER_PAY_FULL_2026,
  payAt,
} from "@/lib/payTablesFull2026";
import {
  GENERAL_PAY_ROWS_2026,
  MILITARY_PAY_2026,
  POLICE_FIRE_ROWS_2026,
  POLICE_RANK_ROWS_2026,
  TEACHER_PAY_ROWS_2026,
  TEACHER_START_HOBONG,
  forecast2027,
} from "@/lib/civilServantPay";
import { INSURANCE_RATES_2026 } from "@/lib/taxConstants2026";

const withInput = (patch: Partial<CivilNetPayInput>): CivilNetPayInput => ({ ...CIVIL_DEFAULT_INPUT, ...patch });

describe("A. 일반직 9급 1호봉 신규 (계산기 기본값)", () => {
  const r = computeCivilNetPay(CIVIL_DEFAULT_INPUT);

  it("기본값은 9급 1호봉·2년 미만·본인만·시간외 10시간", () => {
    expect(CIVIL_DEFAULT_INPUT).toMatchObject({ kind: "general", rank: 0, hobong: 1, yearsOfService: 0, pensionContributionStatus: "paying", spouse: false, children: 0, overtimeHours: 10 });
  });

  it("시간외 단가·세전·기준소득월액", () => {
    expect(r.overtimeHourly).toBe(10_949);
    expect(r.overtime).toBe(109_490);
    expect(r.grossMonthly).toBe(2_607_490);
    expect(r.baseIncome).toBe(2_696_340);
    expect(r.baseIncomeEstimated).toBe(true);
  });

  it("공제 5항목과 실수령", () => {
    expect(r.contribution).toBe(242_670);
    expect(r.health).toBe(96_930);
    expect(r.longTermCare).toBe(12_730);
    expect(r.incomeTax).toBe(33_660);
    expect(r.localIncomeTax).toBe(3_360);
    expect(r.deductions).toBe(389_350);
    expect(r.net).toBe(2_218_140);
  });

  it("연간 세전 34,276,080원 → 인사혁신처 9급 초임 연 3,428만원 재현", () => {
    expect(r.annual.annualGross).toBe(34_276_080);
    expect(Math.round(r.annual.annualGross / 1e4)).toBe(3428);
    expect(r.annual.holidayBonusEach).toBe(1_279_800);
    expect(r.annual.jeonggeunEach).toBe(213_300);
  });

  it("합계 항등식 — 세전 = 봉급 + 수당 합계, 실수령 = 세전 − 공제", () => {
    expect(r.pay + r.allowanceTotal).toBe(r.grossMonthly);
    expect(r.items.reduce((sum, item) => sum + item.amount, 0)).toBe(r.grossMonthly);
    expect(r.grossMonthly - r.deductions).toBe(r.net);
  });
});

describe("B. 교원 9호봉 + 담임", () => {
  const r = computeCivilNetPay(withInput({ kind: "teacher", rank: 0, hobong: 9, homeroom: true, overtimeHours: 0 }));

  it("세전·기준소득월액·공제·실수령", () => {
    expect(r.grossMonthly).toBe(3_135_600);
    expect(r.baseIncome).toBe(3_266_753);
    expect(r.contribution).toBe(294_000);
    expect(r.health).toBe(117_440);
    expect(r.longTermCare).toBe(15_430);
    expect(r.incomeTax).toBe(71_350);
    expect(r.localIncomeTax).toBe(7_130);
    expect(r.net).toBe(2_630_250);
  });

  it("#teacher 프리셋은 신규 교사 통상 호봉 + 담임", () => {
    expect(CIVIL_KIND_PRESETS.teacher.hobong).toBe(TEACHER_START_HOBONG);
    expect(CIVIL_KIND_PRESETS.teacher.homeroom).toBe(true);
    const preset = computeCivilNetPay(withInput(CIVIL_KIND_PRESETS.teacher));
    expect(preset.net).toBe(r.net);
  });
});

describe("C. 가족수당 (비자녀 부양가족 4명 이내·자녀 예외)", () => {
  it("배우자 + 자녀 2 = 170,000원", () => {
    expect(familyAllowance(true, 2, 0)).toBe(170_000);
  });
  it("배우자 없이 자녀 5 = 490,000원 (자녀는 4명 초과도 지급)", () => {
    expect(familyAllowance(false, 5, 0)).toBe(490_000);
  });
  it.each([
    [true, 2, 2, 210_000],
    [true, 3, 2, 330_000],
    [true, 4, 0, 410_000],
    [true, 4, 2, 450_000],
    [true, 4, 4, 470_000],
    [false, 4, 5, 450_000],
  ])("배우자 %s·자녀 %i·기타 %i = %i원 (자녀는 비자녀 한도를 차감하지 않음)", (spouse, children, others, expected) => {
    expect(familyAllowance(spouse, children, others)).toBe(expected);
    const r = computeCivilNetPay(withInput({ spouse, children, otherDependents: others }));
    expect(r.items.find((item) => item.key === "family")?.amount).toBe(expected);
  });
  it("부모 등 기타 부양가족 지급액은 자녀가 늘어도 줄지 않는다", () => {
    for (const children of [0, 1, 2, 3, 4, 5]) {
      expect(familyAllowance(true, children, 2) - familyAllowance(true, children, 0)).toBe(40_000);
      expect(familyAllowance(true, children, 4) - familyAllowance(true, children, 0)).toBe(60_000);
    }
  });
  it("엔진 결과에 반영되고 공제대상가족 수로 소득세가 줄어든다", () => {
    const single = computeCivilNetPay(CIVIL_DEFAULT_INPUT);
    const family = computeCivilNetPay(withInput({ spouse: true, children: 2, children8to20: 1 }));
    expect(family.items.find((item) => item.key === "family")?.amount).toBe(170_000);
    expect(family.grossMonthly - single.grossMonthly).toBe(170_000);
    // 간이세액표 2,610~2,620천원 줄(과세 월급여 2,617,490원): 1명 40,540원, 4명 15,480원.
    // 8~20세 자녀 1명 공제 20,830원이 4명 세액보다 커서 0원이다.
    expect(family.monthlyTaxablePay).toBe(2_617_490);
    expect(family.incomeTax).toBe(0);
    const noChildDeduction = computeCivilNetPay(withInput({ spouse: true, children: 2, children8to20: 0 }));
    expect(noChildDeduction.incomeTax).toBe(15_480);
    expect(single.incomeTax).toBe(33_660);
  });
});

describe("D. 공무원연금 기여금 상한·명시적 공단 납부완료 확인", () => {
  it("기준소득월액 1,000만원 → 상한 9,520,000원 × 9% = 856,800원", () => {
    expect(computeCivilNetPay(withInput({ baseIncomeOverride: 10_000_000 })).contribution).toBe(856_800);
  });
  it.each([0, 25, 33, 34, 35, 36, 37, 60])("재직 %i년은 납부완료를 추론하지 않고 명시적 확인만 적용한다", (yearsOfService) => {
    const input = withInput({ yearsOfService, baseIncomeOverride: 3_000_000 });
    expect(computeCivilNetPay(input).contribution).toBe(270_000);
    expect(computeCivilNetPay({ ...input, pensionContributionStatus: "completed" }).contribution).toBe(0);
  });
  it.each([undefined, null, true, "unknown", "Completed", 1])("누락·알 수 없는 납부 상태 %s는 납부 중으로 계산한다", (status) => {
    const pensionContributionStatus = status as CivilNetPayInput["pensionContributionStatus"];
    expect(computeCivilNetPay(withInput({ yearsOfService: 37, baseIncomeOverride: 3_000_000, pensionContributionStatus })).contribution).toBe(270_000);
  });
  it("납부완료는 정근수당·연간 보수·다른 공제를 바꾸지 않는다", () => {
    for (const yearsOfService of [0, 5, 25, 37]) {
      const input = withInput({ yearsOfService, baseIncomeOverride: 3_000_000 });
      const paying = computeCivilNetPay(input);
      const completed = computeCivilNetPay({ ...input, pensionContributionStatus: "completed" });
      expect(completed.items).toEqual(paying.items);
      expect(completed.annual).toEqual(paying.annual);
      expect([completed.health, completed.longTermCare, completed.incomeTax, completed.localIncomeTax])
        .toEqual([paying.health, paying.longTermCare, paying.incomeTax, paying.localIncomeTax]);
      expect(completed.net - paying.net).toBe(270_000);
      expect(completed.annual.jeonggeunEach).toBe(Math.floor(completed.pay * jeonggeunPct(yearsOfService) / 100));
    }
  });
  it.each(["general", "teacher", "police", "fire", "soldier"] as const)("%s 직종·해시 프리셋은 납부완료 확인을 납부 중으로 초기화한다", (kind) => {
    const input = { ...withInput({ pensionContributionStatus: "completed" }), ...CIVIL_KIND_PRESETS[kind] };
    expect(input.pensionContributionStatus).toBe("paying");
    const returned = { ...input, ...CIVIL_KIND_PRESETS.general, baseIncomeOverride: 3_000_000 };
    expect(computeCivilNetPay(returned).contribution).toBe(270_000);
  });
  it("직접 입력한 기준소득월액은 건강보험에도 쓰인다", () => {
    const r = computeCivilNetPay(withInput({ baseIncomeOverride: 3_000_000 }));
    expect(r.baseIncome).toBe(3_000_000);
    expect(r.baseIncomeEstimated).toBe(false);
    expect(r.contribution).toBe(270_000);
    expect(r.health).toBe(floor10(3_000_000 * INSURANCE_RATES_2026.HEALTH_INSURANCE));
  });
});

describe("E. 병장", () => {
  it("실수령 1,500,000원·공제 0 (봉급 비과세·기여금·건보 없음)", () => {
    const r = computeCivilNetPay(withInput({ kind: "soldier", rank: 3 }));
    expect(r.pay).toBe(1_500_000);
    expect(r.net).toBe(1_500_000);
    expect(r.deductions).toBe(0);
    expect([r.contribution, r.health, r.longTermCare, r.incomeTax, r.localIncomeTax, r.allowanceTotal]).toEqual([0, 0, 0, 0, 0, 0]);
    expect(previewCivilNetPay2027(withInput({ kind: "soldier", rank: 3 }))).toBeNull();
  });
  it("이병~병장 봉급은 별표 13 발췌표 그대로", () => {
    MILITARY_PAY_2026.forEach((row, rank) => {
      expect(computeCivilNetPay(withInput({ kind: "soldier", rank })).net).toBe(row.pay);
    });
  });
  it.each(["paying", "completed"] as const)("병은 납부 상태 %s와 무관하게 공제가 없다", (pensionContributionStatus) => {
    const input = withInput({ kind: "soldier", rank: 3, pensionContributionStatus, yearsOfService: 37 });
    const r = computeCivilNetPay(input);
    expect(r.contribution).toBe(0);
    expect(r.deductions).toBe(0);
    expect(r.net).toBe(r.pay);
    expect(previewCivilNetPay2027(input)).toBeNull();
  });
});

describe("F. 봉급 앵커·발췌표 교차검증", () => {
  it("앵커 5개", () => {
    expect(civilPayOf("general", 0, 1)).toBe(2_133_000);
    expect(civilPayOf("police", 0, 1)).toBe(2_133_000);
    expect(civilPayOf("police", 2, 1)).toBe(2_472_100);
    expect(civilPayOf("police", 4, 1)).toBe(2_698_600);
    expect(civilPayOf("teacher", 0, 9)).toBe(2_495_600);
    expect(civilPayOf("fire", 0, 1)).toBe(civilPayOf("police", 0, 1));
  });

  it("전체표(payTablesFull2026)의 겹치는 칸 = 기존 발췌표(civilServantPay) 전 칸", () => {
    for (const row of GENERAL_PAY_ROWS_2026) {
      for (let col = 1; col <= 5; col++) expect(payAt(GENERAL_PAY_FULL_2026, row[0], col), `일반직 ${row[0]}호봉 ${col}열`).toBe(row[col]);
    }
    for (const row of POLICE_RANK_ROWS_2026) {
      for (let col = 1; col <= 5; col++) expect(payAt(POLICE_FIRE_PAY_FULL_2026, row[0], col), `경찰 ${row[0]}호봉 ${col}열`).toBe(row[col]);
    }
    for (const [hobong, pay] of POLICE_FIRE_ROWS_2026) expect(payAt(POLICE_FIRE_PAY_FULL_2026, hobong, 1)).toBe(pay);
    for (const [hobong, pay] of TEACHER_PAY_ROWS_2026) expect(payAt(TEACHER_PAY_FULL_2026, hobong, 1)).toBe(pay);
  });

  it("호봉 선택지는 봉급표 칸이 있는 호봉만", () => {
    const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
    expect(civilHobongOptions("general", 0)).toEqual(range(1, 31));
    expect(civilHobongOptions("general", 3)).toEqual(range(1, 32));
    expect(civilHobongOptions("general", 4)).toEqual(range(1, 30));
    expect(civilHobongOptions("police", 0)).toEqual(range(1, 31));
    expect(civilHobongOptions("fire", 4)).toEqual(range(1, 32));
    expect(civilHobongOptions("teacher", 0)).toEqual(range(1, 40));
    expect(civilHobongOptions("soldier", 3)).toEqual([]);
  });
});

describe("수당 구간·시간외 기준호봉", () => {
  it("정근수당 지급률·가산금 경계", () => {
    expect([0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 30].map(jeonggeunPct)).toEqual([10, 10, 20, 20, 25, 30, 35, 40, 45, 50, 50]);
    expect([0, 4, 5, 9, 10, 14, 15, 19, 20, 24, 25, 36].map(jeonggeunAddon)).toEqual([
      30_000, 30_000, 50_000, 50_000, 60_000, 60_000, 80_000, 80_000, 110_000, 110_000, 130_000, 130_000,
    ]);
  });

  it("재직 연수 선택지는 지급률·가산금 경계와 기존 장기근속 선택지를 유지한다", () => {
    const values = CIVIL_YEARS_OPTIONS.map((o) => o.value);
    for (const edge of [2, 5, 6, 7, 8, 9, 10, 15, 20, 25, 37]) expect(values).toContain(edge);
  });

  it("시간외 기준호봉(별표 12)과 비율 60%/55%", () => {
    expect(overtimeBaseHobong("police", 0, 1)).toBe(9);
    expect(overtimeBaseHobong("fire", 1, 1)).toBe(10);
    expect(overtimeBaseHobong("teacher", 0, 19)).toBe(18);
    expect(overtimeBaseHobong("teacher", 0, 20)).toBe(21);
    expect(overtimeBaseHobong("teacher", 0, 30)).toBe(23);
    expect(overtimeBaseHobong("soldier", 3, 0)).toBeNull();
    // 손 계산: 기준호봉 봉급 × 비율 ÷ 209 × 1.5, 1원 미만 반올림(아래 공식 단가 대조)
    // 순경 9호봉 2,595,100 × 60% = 11,175.07 · 경사 10호봉 3,276,600 × 55% = 12,933.95 → 12,934
    // 교원 18호봉 3,241,500 × 55% = 12,795.39 · 일반직 7급 10호봉 3,133,300 × 55% = 12,368.29
    expect(payAt(POLICE_FIRE_PAY_FULL_2026, 9, 1)).toBe(2_595_100);
    expect(payAt(POLICE_FIRE_PAY_FULL_2026, 10, 3)).toBe(3_276_600);
    expect(payAt(TEACHER_PAY_FULL_2026, 18, 1)).toBe(3_241_500);
    expect(payAt(GENERAL_PAY_FULL_2026, 10, 3)).toBe(3_133_300);
    expect(overtimeHourly("police", 0, 1)).toBe(11_175);
    expect(overtimeHourly("police", 2, 1)).toBe(12_934);
    expect(overtimeHourly("teacher", 0, 9)).toBe(12_795);
    expect(overtimeHourly("general", 2, 1)).toBe(12_368);
  });

  it("초과근무수당 단가가 인사혁신처 공식 단가와 1원까지 같다", () => {
    // 공무원보수 등의 업무지침(예규 제226호) 별표 2 — 2026년 [시간외 1시간, 야간 1시간, 휴일 하루]. 절사하면 경장·경사·30호봉 교사가 1원 모자란다
    const OFFICIAL: [CivilKind, number, number, readonly number[]][] = [
      ["general", 4, 1, [16_053, 5_351, 129_043]],
      ["general", 3, 1, [13_692, 4_564, 110_065]],
      ["general", 2, 1, [12_368, 4_123, 99_422]],
      ["general", 1, 1, [12_113, 4_038, 97_373]],
      ["general", 0, 1, [10_949, 3_650, 88_017]],
      ["police", 4, 1, [15_082, 5_027, 121_237]],
      ["police", 3, 1, [13_779, 4_593, 110_763]],
      ["police", 2, 1, [12_934, 4_311, 103_969]],
      ["police", 1, 1, [12_584, 4_195, 101_153]],
      ["police", 0, 1, [11_175, 3_725, 89_830]],
    ];
    for (const [kind, rank, hobong, prices] of OFFICIAL) {
      const { hour, night, holiday } = overtimePrices(kind, rank, hobong);
      expect([hour, night, holiday], `${kind} ${rank}`).toEqual(prices);
      if (kind === "police") expect(overtimePrices("fire", rank, hobong)).toEqual({ hour, night, holiday });
    }
    expect([9, 19, 20, 29, 30, 40].map((hobong) => overtimeHourly("teacher", 0, hobong))).toEqual([12_795, 12_795, 14_213, 14_213, 15_258, 15_258]);
    expect(overtimePrices("soldier", 3, 0)).toEqual({ hour: 0, night: 0, holiday: 0 });
  });

  it("경찰·소방 프리셋은 위험근무수당 갑종 + 가산금 8만원", () => {
    for (const kind of ["police", "fire"] as const) {
      const r = computeCivilNetPay(withInput(CIVIL_KIND_PRESETS[kind]));
      expect(r.items.find((item) => item.key === "hazard")?.amount).toBe(80_000);
    }
    // 일반직에는 위험근무수당 항목이 없다
    expect(computeCivilNetPay(withInput({ hazard: "gapPlus" })).items.some((item) => item.key === "hazard")).toBe(false);
  });
});

describe("어느 달 — 1월(정근수당)과 2월(명절휴가비)", () => {
  // 확인을 마친 초안의 시험값(2026년 봉급) — 평달, 1월, 2월
  it.each([
    ["9급 1호봉, 2년 미만", { rank: 0, hobong: 1, yearsOfService: 0 }, [2_218_140, 2_317_930, 3_365_440]],
    ["9급 3호봉, 2~5년", { rank: 0, hobong: 3, yearsOfService: 2 }, [2_241_890, 2_541_960, 3_397_890]],
    ["7급 10호봉, 10~15년", { rank: 2, hobong: 10, yearsOfService: 10 }, [2_987_730, 4_211_270, 4_580_400]],
  ] as const)("%s", (_, patch, nets) => {
    const input = withInput(patch);
    expect((["regular", "january", "february"] as const).map((month) => computeCivilNetPay(input, { month }).net)).toEqual(nets);
  });

  it("1월은 시간외근무수당을 빼고 정근수당을, 2월은 명절휴가비를 더한다. 기여금·보험료·연간 합계는 그대로다", () => {
    const input = withInput({ hobong: 3, yearsOfService: 2 });
    const regular = computeCivilNetPay(input);
    const january = computeCivilNetPay(input, { month: "january" });
    const february = computeCivilNetPay(input, { month: "february" });
    expect(january.grossMonthly - regular.grossMonthly).toBe(regular.annual.jeonggeunEach - regular.overtime);
    expect(february.grossMonthly - regular.grossMonthly).toBe(regular.annual.holidayBonusEach);
    expect(january.overtime).toBe(0);
    expect(january.overtimeHourly).toBe(regular.overtimeHourly);
    const item = (r: typeof regular) => r.items.find((x) => x.key === "monthBonus");
    expect(item(regular)).toBeUndefined();
    expect(item(january)).toMatchObject({ label: "정근수당", amount: 433_600, tax: "과세" });
    expect(item(february)).toMatchObject({ label: "명절휴가비", amount: 1_300_800, tax: "과세" });
    for (const r of [january, february]) {
      expect([r.contribution, r.health, r.longTermCare, r.annual]).toEqual([regular.contribution, regular.health, regular.longTermCare, regular.annual]);
      expect(r.pay + r.allowanceTotal).toBe(r.grossMonthly);
      expect(r.items.reduce((sum, x) => sum + x.amount, 0)).toBe(r.grossMonthly);
      expect(r.incomeTax).toBeGreaterThan(regular.incomeTax);
    }
  });

  it("병은 어느 달이나 봉급 그대로다", () => {
    const input = withInput({ kind: "soldier", rank: 3 });
    for (const month of ["january", "february"] as const) expect(computeCivilNetPay(input, { month })).toEqual(computeCivilNetPay(input));
  });
});

describe("2027 예상 미리보기 (2027년 예산 인상률 3.9%, 봉급표 공포 전)", () => {
  it("공포 전에는 계산기의 바탕이 2026년이고, 미리보기도 고른 달을 따른다", () => {
    expect(CIVIL_PAY_YEAR).toBe(2026);
    // 1월 9급 1호봉 — 초안의 표와 같은 값
    expect(previewCivilNetPay2027(CIVIL_DEFAULT_INPUT, "january")!.net).toBe(2_389_430);
    expect(previewCivilNetPay2027(CIVIL_DEFAULT_INPUT, "february")!.net).toBe(3_463_630);
  });
  it("봉급은 forecast2027(3.9% 천원 반올림), 기준소득월액은 다시 추정", () => {
    const p = previewCivilNetPay2027(withInput({ baseIncomeOverride: 5_000_000 }));
    expect(p).not.toBeNull();
    expect(p!.pay).toBe(2_216_000); // 2,133,000 × 1.039 = 2,216,187 → 천원 반올림
    expect(forecast2027(2_133_000)).toBe(2_216_000);
    expect(p!.baseIncomeEstimated).toBe(true);
    expect(p!.net).toBeGreaterThan(computeCivilNetPay(CIVIL_DEFAULT_INPUT).net);
  });
  it("2027 예상도 재직 연수로 납부종료를 추론하지 않고 명시적 납부 상태를 유지한다", () => {
    const input = withInput({ yearsOfService: 37 });
    const paying = previewCivilNetPay2027(input)!;
    const completed = previewCivilNetPay2027({ ...input, pensionContributionStatus: "completed" })!;
    expect(paying.contribution).toBeGreaterThan(0);
    expect(completed.contribution).toBe(0);
    expect(completed.annual).toEqual(paying.annual);
    expect(completed.net - paying.net).toBe(paying.contribution);
  });
});

describe("입력 경계 — NaN·음수·빈 값·거대 값에도 유한한 결과", () => {
  const kinds: CivilKind[] = ["general", "teacher", "police", "fire", "soldier"];
  const bad = [Number.NaN, -5, Number.POSITIVE_INFINITY, 1e15, 0];
  it("모든 직종 × 이상 입력", () => {
    for (const kind of kinds) {
      for (const v of bad) {
        const r = computeCivilNetPay({
          ...CIVIL_DEFAULT_INPUT,
          kind,
          rank: v,
          hobong: v,
          yearsOfService: v,
          children: v,
          children8to20: v,
          otherDependents: v,
          overtimeHours: v,
          baseIncomeOverride: v,
          otherTaxableMonthly: v,
          otherNonTaxableMonthly: v,
          annualPerformanceBonus: v,
        });
        for (const n of [r.net, r.grossMonthly, r.deductions, r.pay, r.baseIncome, r.annual.annualGrossWithBonus]) {
          expect(Number.isFinite(n), `${kind} ${v}`).toBe(true);
        }
        expect(r.net).toBeGreaterThan(0);
      }
    }
  });
});
