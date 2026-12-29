// 시급 계산기 (2026-12-27) — 주휴수당·야간수당·떼는 세금을 손으로 계산한 보기와 맞춰 본다. 근거는 src/lib/hourlyPay.ts
import { describe, expect, it } from "vitest";
import { MINIMUM_WAGE_2026, MINIMUM_WAGE_2027 } from "@/config/minimumWage";
import { calculateSalary2026 } from "@/lib/TaxLogic";
import { hourlyPay } from "@/lib/hourlyPay";
import { defaultInputsOf, getCalculatorBySlug } from "@/lib/simpleCalculators";

const calc = getCalculatorBySlug("hourly-to-yearly")!;
const run = (over: Record<string, number> = {}, day = "2026-12-31") => {
  const out = calc.compute({ ...defaultInputsOf(calc, day), ...over });
  return { label: out.primary.label, net: out.primary.value, rows: out.secondary!.map((row) => row.value), names: out.secondary!.map((row) => row.label) };
};

describe("시급 계산기 (/calc/hourly-to-yearly)", () => {
  it("예시 시급은 그해 최저시급이고 1월 1일(한국 시각)에 스스로 넘어간다", () => {
    expect(defaultInputsOf(calc, "2026-12-31").hourly).toBe(MINIMUM_WAGE_2026.hourly);
    expect(defaultInputsOf(calc, "2027-01-01").hourly).toBe(MINIMUM_WAGE_2027.hourly);
    // 고용노동부 고시의 월 환산액(209시간): 2026년 2,156,880원, 2027년 2,236,300원
    expect(run().net).toBe(2_156_880);
    expect(run({}, "2027-01-01").net).toBe(2_236_300);
  });

  it("주휴수당은 주 15시간부터, 주 40시간의 5분의 1인 8시간까지", () => {
    // 주 40시간: 8시간 × 209 ÷ 48 = 34.8333시간 × 10,320 = 359,480
    expect(run().rows[0]).toBe(359_480);
    // 주 15시간: 3시간 × 209 ÷ 48 = 13.0625시간 × 10,320 = 134,805
    expect(run({ weekHours: 15 }).rows[0]).toBe(134_805);
    expect(run({ weekHours: 14 }).rows[0]).toBe(0);
    expect(run({ weekHours: 52 }).rows[0]).toBe(359_480);
    expect(run({ weekHours: 20 })).toMatchObject({ label: "한 달에 받는 돈 (104.5시간)", net: 1_078_440 });
  });

  it("야간수당은 시급의 50% 를 더하고, 일한 시간보다 많이 넣어도 그만큼만", () => {
    // 주 10시간: 10 × 209 ÷ 48 = 43.5417시간 × 5,160 = 224,675
    expect(run({ night: 10 })).toMatchObject({ net: 2_156_880 + 224_675 });
    expect(run({ night: 50, weekHours: 20 }).rows[1]).toBe(run({ night: 20, weekHours: 20 }).rows[1]);
  });

  it("떼는 것: 3.3%·2.2% 는 원천징수, 4대보험은 홈 연봉 계산기와 같은 엔진(본인 1명, 비과세 0원)", () => {
    // 2,156,880 × 3% = 64,706.4 → 64,700, 지방 6,470 → 71,170
    expect(run({ cut: 33 })).toMatchObject({ net: 2_085_710, names: ["주휴수당 (주 15시간부터)", "야간수당 (50% 더)", "떼는 세금", "1년이면 (세전)"] });
    // 2,236,300 × 2% = 44,726 → 44,720, 지방 4,470(4,472) → 49,190
    expect(run({ cut: 22 }, "2027-01-01").net).toBe(2_187_110);
    expect(run({ cut: 4 }).net).toBe(calculateSalary2026(MINIMUM_WAGE_2026.yearly, 0, 1, 0).netPay);
  });

  it("밤 시간은 주 근무시간 가운데 몇 시간인지 묻는다 — 하룻밤 시간을 넣으면 야간수당이 모자라게 나온다", () => {
    expect(calc.fields.map((f) => f.label)).toEqual(["시급", "주 근무시간", "그중 밤 10시~6시", "떼는 것"]);
  });

  it("한 달 60시간이 안 되면 고용보험료만 뗀다", () => {
    // 주 10시간: 43.5417시간 × 10,320 = 449,350 × 0.9% = 4,044 → 4,040
    expect(run({ cut: 4, weekHours: 10 })).toMatchObject({ net: 445_310 });
    expect(run({ cut: 4, weekHours: 10 }).names[2]).toBe("고용보험료만 (월 60시간 미만)");
    // 주 13시간은 월 56.5시간, 14시간은 60.8시간
    expect(hourlyPay(10_320, 13, 0, 4).short).toBe(true);
    expect(hourlyPay(10_320, 14, 0, 4).short).toBe(false);
  });

  it("마지막 줄은 세전 연봉이다 — 다른 쪽의 '시급 → 연봉' 링크가 찾는 값", () => {
    expect(run({ cut: 33 }).rows[3]).toBe(MINIMUM_WAGE_2026.yearly);
  });
});
