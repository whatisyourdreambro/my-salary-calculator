import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { calculateDualIncomeYearEnd2026, childAssignments2026, type DualIncomeInput } from "../dualIncomeYearEnd2026";
import { calculateYearEndTax, deriveAnnualSocialInsurance2026, type TaxInputs } from "../yearEndTaxCalculator";
import { MEDICAL_CREDIT_2026 } from "../taxConstants2026";

const base: DualIncomeInput = {
  salaryMe: 80_000_000, salarySp: 60_000_000, children: 2, childTaxCreditEligibleChildren: 1,
  childMedical: 0, childEducation: 0, childDonation: 0, coupleMedical: 0,
};

describe("맞벌이 기본공제와 연간 자녀세액공제 배분", () => {
  it("기본공제 2명 중 1명이 적격이면 1명씩 나눌 때 두 적격 배분을 모두 비교한다", () => {
    expect(childAssignments2026(2, 1)).toEqual([
      { kidsToMe: 0, creditKidsToMe: 0 }, { kidsToMe: 1, creditKidsToMe: 0 },
      { kidsToMe: 1, creditKidsToMe: 1 }, { kidsToMe: 2, creditKidsToMe: 1 },
    ]);
    expect(childAssignments2026(3, 1).filter((x) => x.kidsToMe === 0)).toEqual([{ kidsToMe: 0, creditKidsToMe: 0 }]);
  });

  it("기본공제 2명은 유지하면서 적격 1명만 각 전부 귀속 시나리오에 반영한다", () => {
    const without = calculateDualIncomeYearEnd2026({ ...base, childTaxCreditEligibleChildren: 0 });
    const withCredit = calculateDualIncomeYearEnd2026(base);
    expect(without.allMe.taxMe - withCredit.allMe.taxMe).toBe(250_000);
    expect(without.allSp.taxSp - withCredit.allSp.taxSp).toBe(250_000);
    expect(without.allMe.taxSp).toBe(withCredit.allMe.taxSp);
    expect(without.allSp.taxMe).toBe(withCredit.allSp.taxMe);
    expect(withCredit.allMe.assign.creditKidsToMe).toBe(1);
    expect(withCredit.allSp.assign.creditKidsToMe).toBe(0);
  });

  it("기본공제를 1명씩 받을 때 적격 자녀 귀속에 따라 해당 부모 세액만 25만원 감소한다", () => {
    const rows = calculateDualIncomeYearEnd2026(base).scenarios;
    const toMe = rows.find((s) => s.assign.kidsToMe === 1 && s.assign.creditKidsToMe === 1)!;
    const toSp = rows.find((s) => s.assign.kidsToMe === 1 && s.assign.creditKidsToMe === 0)!;
    expect(toSp.taxMe - toMe.taxMe).toBe(250_000);
    expect(toMe.taxSp - toSp.taxSp).toBe(250_000);
  });

  it("모든 허용 인원에서 부모별 부분집합과 가구 합계를 보존한다", () => {
    for (let n = 0; n <= 5; n++) for (let c = 0; c <= n; c++) {
      const result = calculateDualIncomeYearEnd2026({ ...base, children: n, childTaxCreditEligibleChildren: c });
      for (const row of result.scenarios) {
        const { kidsToMe: k, creditKidsToMe: j } = row.assign;
        expect(j).toBeGreaterThanOrEqual(0);
        expect(j).toBeLessThanOrEqual(k);
        expect(c - j).toBeGreaterThanOrEqual(0);
        expect(c - j).toBeLessThanOrEqual(n - k);
        expect(Number.isFinite(row.total)).toBe(true);
      }
      expect(result.optimal.total).toBe(Math.min(...result.scenarios.map((r) => r.total)));
    }
  });

  it.each([-1, 0.5, Number.NaN, Infinity, 6])("잘못된 인원 %s을 거부한다", (n) => {
    expect(() => childAssignments2026(n, 0)).toThrow(RangeError);
    expect(() => childAssignments2026(5, n)).toThrow(RangeError);
  });

  it("적격 인원 누락 또는 기본공제 인원 초과를 기존 자녀 수로 대체하지 않는다", () => {
    expect(() => childAssignments2026(1, 2)).toThrow(RangeError);
    expect(() => childAssignments2026(1, undefined as unknown as number)).toThrow(RangeError);
  });

  it("산출세액이 없는 가구에 공제로 음수 세금이나 절감액을 만들지 않는다", () => {
    const r = calculateDualIncomeYearEnd2026({ ...base, salaryMe: 5_000_000, salarySp: 5_000_000 });
    expect(r.optimal.total).toBe(0);
    expect(r.saving).toBe(0);
  });

  // d4ea19856c47996acf917a3092879359ca6bb060의 기존 엔진/Client 배분식으로 산출한 금액.
  // 당시 children 전원이 연간 적격이라는 가정을 명시하면 보험·지출 배분 금액은 그대로여야 한다.
  // 2026-11-18 N2-lib-08 C: 연금 공제가 1~6월 637만·7~12월 659만 상한으로 나뉘어 총급여 8천만(본인)의 세액만 +15,048원
  // (7,424,751 → 7,439,799 등) — 배분(누구에게 몇 명·어느 지출)과 배우자(6천만, 상한 미만) 세액은 그대로.
  it("전원이 적격인 기존 2자녀 사례의 모든 지출 배분 금액을 보존한다", () => {
    const result = calculateDualIncomeYearEnd2026({ ...base, childTaxCreditEligibleChildren: 2,
      childMedical: 5_000_000, childEducation: 4_000_000, childDonation: 500_000, coupleMedical: 2_000_000 });
    expect(result.scenarios.map((s) => [s.assign.kidsToMe, s.assign.childExpTo, s.assign.coupleMedTo, s.taxMe, s.taxSp])).toEqual([
      [0, "sp", "me", 7_439_799, 1_912_936], [0, "sp", "sp", 7_439_799, 1_612_936],
      [1, "me", "me", 5_464_799, 3_592_936], [1, "me", "sp", 5_764_799, 3_562_936],
      [1, "sp", "me", 6_829_799, 2_437_936], [1, "sp", "sp", 6_829_799, 2_137_936],
      [2, "me", "me", 4_804_799, 4_067_936], [2, "me", "sp", 5_104_799, 4_037_936],
    ]);
    expect(result.allMe.total).toBe(8_872_735);
    expect(result.allSp.total).toBe(9_052_735);
  });

  it("부부 상호 의료비는 그 밖의 부양가족 의료비(3% 초과분 연 700만원 한도), 자녀 의료비는 한도 없는 칸으로 계산한다 (B24)", () => {
    const one = (gross: number, p: Partial<TaxInputs>) => calculateYearEndTax({
      grossSalary: gross, prepaidTax: 0, ...deriveAnnualSocialInsurance2026(gross),
      dependents: 1, disabledDependents: 0, seniorDependents: 0, housingSubscription: 0,
      creditCard: 0, debitCardAndCash: 0, traditionalMarket: 0, publicTransport: 0,
      children: 0, childTaxCreditEligibleChildren: 0, birthsOrAdoptions: 0, pensionSavings: 0, irp: 0,
      lifeInsurance: 0, medicalExpenses: 0, educationExpenses: 0, donation: 0, monthlyRent: 0, ...p,
    }).determinedTax;
    const couple = { ...base, children: 0, childTaxCreditEligibleChildren: 0, coupleMedical: 20_000_000 };
    const r = calculateDualIncomeYearEnd2026(couple);
    // 본인(8,000만) 문턱 240만: (2,000만 − 240만) 은 700만원 한도 → 105만원. 종전 합계 칸 계산은 264만원이었다.
    expect(one(80_000_000, {}) - r.allMe.taxMe).toBe(MEDICAL_CREDIT_2026.DEPENDENT_CAP * MEDICAL_CREDIT_2026.RATE);
    expect(r.allMe.taxMe).toBe(one(80_000_000, { medicalExpensesGeneral: 20_000_000 }));
    expect(r.allMe.taxMe).toBeGreaterThan(one(80_000_000, { medicalExpenses: 20_000_000 }));
    expect(r.allSp.taxSp).toBe(one(60_000_000, { medicalExpensesGeneral: 20_000_000 }));
    // 자녀 의료비는 6세 이하가 섞일 수 있어 종전대로 한도 없는 칸 — 같은 금액이면 부부 의료비보다 공제가 크다
    const kid = calculateDualIncomeYearEnd2026({ ...base, children: 1, childTaxCreditEligibleChildren: 0,
      childMedical: 20_000_000, coupleMedical: 0 });
    expect(kid.allMe.taxMe).toBe(one(80_000_000, { dependents: 2, children: 1, medicalExpenses: 20_000_000 }));
    expect(kid.allMe.taxMe).toBeLessThan(one(80_000_000, { dependents: 2, children: 1, medicalExpensesGeneral: 20_000_000 }));
    // 문턱 순서: 부부 의료비가 문턱에 못 미치면 모자란 만큼 자녀 의료비에서 뺀다 (종전 합계 식과 같은 값)
    const mixed = calculateDualIncomeYearEnd2026({ ...base, children: 1, childTaxCreditEligibleChildren: 0,
      childMedical: 3_000_000, coupleMedical: 1_000_000 });
    expect(mixed.allMe.taxMe).toBe(one(80_000_000, { dependents: 2, children: 1, medicalExpenses: 4_000_000 }));
  });

  it("화면 고지는 부부 의료비 700만원 한도를 미적용이라고 하지 않는다 (광고 위 문단 — 글자 수는 줄기만)", () => {
    const client = readFileSync(join(process.cwd(), "src/app/calc/dual-income-year-end/Client.tsx"), "utf8");
    const start = client.indexOf('<p className="text-[11px] leading-relaxed text-faint-blue">');
    const text = client.slice(client.indexOf(">", start) + 1, client.indexOf("</p>", start))
      .split("\n").map((s) => s.trim()).filter(Boolean).join(" ");
    expect(text).not.toContain("부양가족 의료비 공제대상 한도(연 700만원)");
    expect(text).toContain("7세 이상 자녀 의료비 한도(연 700만원)");
    expect(text.length).toBeLessThan(247); // B24 전 고지 247자
    expect(client.indexOf(text.slice(0, 10))).toBeLessThan(client.indexOf("<CalcResultAd />"));
  });

  // B25 P4-06 (2026-11-01): 본인 6,000만·배우자 4,000만·자녀 0명·부부 상호 의료비 300만원 예시. 11/1 통합 스윕 수리로
  // 화면 기본값은 100만원 그대로다('최적 대비' 칸이 넓어져 CalcResultAd 가 내려가 되돌림) — 아래 화면 기본값 테스트.
  const screenDefault: DualIncomeInput = {
    salaryMe: 60_000_000, salarySp: 40_000_000, children: 0, childTaxCreditEligibleChildren: 0,
    childMedical: 3_000_000, childEducation: 2_000_000, childDonation: 0, coupleMedical: 3_000_000,
  };

  it("화면 기본값(의료비 100만원)은 두 사람 3% 문턱 미달로 동점 — 절감 0원, 어느 쪽이든 같음", () => {
    const client = readFileSync(join(process.cwd(), "src/app/calc/dual-income-year-end/Client.tsx"), "utf8");
    expect(client).toContain('coupleMedical: "1,000,000",');
    const r = calculateDualIncomeYearEnd2026({ ...screenDefault, coupleMedical: 1_000_000 });
    expect(r.saving).toBe(0);
    expect(r.coupleMedTie).toBe(true);
    expect(r.allMe.total).toBe(r.allSp.total);
  });

  it("300만원이면 3% 문턱이 낮은 배우자 귀속으로 9만원을 절감한다 (B25 예시 — 엔진)", () => {
    const r = calculateDualIncomeYearEnd2026(screenDefault);
    // 소득세법 §59의4②1: (의료비 − 총급여 3%) × 15% — 배우자 (300만 − 120만) × 15% = 27만, 본인 (300만 − 180만) × 15% = 18만
    const credit = (gross: number) =>
      Math.round((screenDefault.coupleMedical - gross * MEDICAL_CREDIT_2026.THRESHOLD_RATIO) * MEDICAL_CREDIT_2026.RATE);
    expect([credit(40_000_000), credit(60_000_000)]).toEqual([270_000, 180_000]);
    expect(r.saving).toBe(credit(40_000_000) - credit(60_000_000));
    expect(r.saving).toBe(90_000);
    expect(r.allMe.total - r.allSp.total).toBe(90_000);
    expect(r.optimal.assign.coupleMedTo).toBe("sp");
    expect(r.optimal.total).toBe(r.allSp.total);
    expect(r.coupleMedTie).toBe(false);
    // 자녀 0명이면 자녀 지출 기본값은 계산에 들어가지 않는다 (입력칸도 숨김)
    expect(calculateDualIncomeYearEnd2026({ ...screenDefault, childMedical: 0, childEducation: 0 }).optimal.total)
      .toBe(r.optimal.total);
  });

  it("부부 상호 의료비 귀속이 합계를 바꾸지 못하면 동점으로 알린다 (B25)", () => {
    // 종전 기본 100만원과 배우자 문턱과 같은 120만원: 두 사람 모두 3% 초과분이 없다 → 절감 0, 동점
    for (const coupleMedical of [1_000_000, 1_200_000]) {
      const r = calculateDualIncomeYearEnd2026({ ...screenDefault, coupleMedical });
      expect(r.saving).toBe(0);
      expect(r.optimal.assign.coupleMedTo).toBe("me"); // 동점이면 첫 시나리오(본인)가 남는다
      expect(r.coupleMedTie).toBe(true);
    }
    // 배우자 문턱만 넘는 180만원은 배우자 귀속이 (180만 − 120만) × 15% = 9만원 유리 — 동점 아님
    const past = calculateDualIncomeYearEnd2026({ ...screenDefault, coupleMedical: 1_800_000 });
    expect([past.saving, past.optimal.assign.coupleMedTo, past.coupleMedTie]).toEqual([90_000, "sp", false]);
    // 부부 상호 의료비가 없으면 배분 항목이 아니다
    expect(calculateDualIncomeYearEnd2026({ ...screenDefault, coupleMedical: 0 }).coupleMedTie).toBe(false);
    // 자녀 배분으로 절감이 있어도 부부 상호 의료비만 동점이면 동점 (8,000만·6,000만, 100만원은 두 문턱 미달)
    const kids = calculateDualIncomeYearEnd2026({ ...base, coupleMedical: 1_000_000 });
    expect(kids.saving).toBeGreaterThan(0);
    expect(kids.coupleMedTie).toBe(true);
    // 산출세액이 없는 부부는 의료비가 커도 어느 쪽이든 같다
    expect(calculateDualIncomeYearEnd2026({ ...base, salaryMe: 5_000_000, salarySp: 5_000_000, coupleMedical: 3_000_000 })
      .coupleMedTie).toBe(true);
  });

  it("동점 표시는 최적 자녀 배분에서 의료비만 반대로 돌린 시나리오와 합계가 같을 때뿐이다 (B25)", () => {
    for (const salaryMe of [3_000_000, 25_000_000, 60_000_000, 150_000_000])
      for (const salarySp of [3_000_000, 40_000_000, 90_000_000])
        for (const coupleMedical of [0, 500_000, 1_200_000, 2_500_000, 20_000_000])
          for (const children of [0, 1, 2]) {
            const r = calculateDualIncomeYearEnd2026({ salaryMe, salarySp, children, childTaxCreditEligibleChildren: children,
              childMedical: 1_000_000, childEducation: 1_000_000, childDonation: 0, coupleMedical });
            const o = r.optimal.assign;
            const flip = r.scenarios.find((s) => s.assign.kidsToMe === o.kidsToMe && s.assign.creditKidsToMe === o.creditKidsToMe
              && s.assign.childExpTo === o.childExpTo && s.assign.coupleMedTo !== o.coupleMedTo);
            if (o.coupleMedTo === null) {
              expect(r.coupleMedTie).toBe(false);
              continue;
            }
            expect(flip).toBeDefined();
            expect(r.coupleMedTie).toBe(flip!.total === r.optimal.total);
            if (!r.coupleMedTie) expect(flip!.total).toBeGreaterThan(r.optimal.total);
          }
  });

  // 2026-11-18 N2-lib-08 C: 본인 총급여 2억은 연금 상한이 1~6월 637만·7~12월 659만으로 나뉘어 세액이 +23,826원,
  // 배우자 300만은 결정세액 0 그대로 — 배분 순서·차이는 그대로.
  it("연금 상·하한에 걸리는 기존 부부의 배분 금액도 보존한다", () => {
    const result = calculateDualIncomeYearEnd2026({ ...base, salaryMe: 200_000_000, salarySp: 3_000_000,
      children: 3, childTaxCreditEligibleChildren: 3 });
    expect(result.scenarios.map((s) => [s.taxMe, s.taxSp])).toEqual([
      [43_746_221, 0], [42_926_221, 0], [42_926_221, 0],
      [42_056_221, 0], [42_056_221, 0], [41_086_221, 0],
    ]);
  });
});
