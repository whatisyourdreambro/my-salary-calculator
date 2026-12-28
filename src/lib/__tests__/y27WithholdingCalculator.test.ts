// 3.3%·2.2%·8.8% 원천징수 (2026-12-27) — 손으로 계산한 보기, 거꾸로 계산, 1월 1일의 두 시계
// 근거: 소득세법 제129조·부칙 제16조(법률 제22151호), 제84조, 시행령 제87조·제149조의3, 국고금 관리법 제47조, 지방세법 제103조의13, 지방회계법 제55조
import { describe, expect, it } from "vitest";
import { defaultInputsOf, getCalculatorBySlug } from "@/lib/simpleCalculators";
import { dayInKorea, fieldsOn } from "@/lib/simpleCalculators/dated";
import { fieldViews } from "@/lib/simpleCalculators/fieldView";
import { decodeSimpleCalculatorInputs, encodeSimpleCalculatorInputs } from "@/lib/simpleCalculatorShare";
import { CUT_FROM, WITHHOLDING, grossFor, withheld, type WithholdingKind } from "@/lib/withholding";

const KINDS = Object.keys(WITHHOLDING).map(Number) as WithholdingKind[];

describe("떼는 세금", () => {
  it.each([
    // 1,000,000 × 3% = 30,000 → 그 10% = 3,000 → 967,000
    [1_000_000, 33, 30_000, 3_000, 967_000],
    // 1,000,000 × 2% = 20,000 → 2,000 → 978,000
    [1_000_000, 22, 20_000, 2_000, 978_000],
    // 1,234,567 × 3% = 37,037.01 → 37,030 → 3,703 → 3,700 → 1,193,837
    [1_234_567, 33, 37_030, 3_700, 1_193_837],
    // 1,234,567 × 2% = 24,691.34 → 24,690 → 2,469 → 2,460 → 1,207,417
    [1_234_567, 22, 24_690, 2_460, 1_207_417],
    // 의료보건·보험모집·방문판매·음료 배달은 2027년에도 3%
    [2_500_000, 34, 75_000, 7_500, 2_417_500],
    // 강연료 300,000: 경비 60%(180,000)를 뺀 120,000 × 20% = 24,000 → 2,400 → 273,600
    [300_000, 88, 24_000, 2_400, 273_600],
    // 125,000: 경비를 빼면 50,000 → 과세최저한
    [125_000, 88, 0, 0, 125_000],
    // 130,000: 52,000 × 20% = 10,400 → 1,040 → 118,560
    [130_000, 88, 10_400, 1_040, 118_560],
    // 소득세가 1,000원 미만이어도 인적용역은 뗀다(2024년 7월 1일 지급분부터): 20,000 × 3% = 600 → 60
    [20_000, 33, 600, 60, 19_340],
  ] as const)("%d원, %d → 소득세 %d, 지방소득세 %d, 받는 돈 %d", (gross, kind, income, local, net) => {
    expect(withheld(gross, kind)).toEqual({ gross, income, local, tax: income + local, net });
  });

  it("떼는 세금은 언제나 10원 단위이고 받는 돈과 합치면 처음 금액이다", () => {
    for (const kind of KINDS) for (let gross = 0; gross < 3_000_000; gross += 7_919) {
      const { income, local, tax, net } = withheld(gross, kind);
      expect(income % 10 + (local % 10), `${kind} ${gross}`).toBe(0);
      expect(net + tax).toBe(gross);
    }
    for (const bad of [NaN, -1, Infinity * 0]) expect(withheld(bad, 33)).toEqual({ gross: 0, income: 0, local: 0, tax: 0, net: 0 });
  });

  it("거꾸로: 떼고 나서 꼭 그 금액이 되는 계약 금액이고, 여럿이면 딱 떨어지는 것이다", () => {
    // 1,000,000을 받으려면 1,034,120 × 3% = 31,023.6 → 31,020, 3,100 → 1,000,000
    expect(grossFor(1_000_000, 33)).toBe(1_034_120);
    expect(grossFor(1_000_000, 22)).toBe(1_022_480);
    // 1,499,980원도 떼고 나면 1,467,000원이지만 사람이 쓰는 금액은 1,500,000원이다
    expect(withheld(1_499_980, 22).net).toBe(1_467_000);
    expect(grossFor(1_467_000, 22)).toBe(1_500_000);
    for (const kind of KINDS) {
      // 8.8%는 125,000원까지 세금이 없어, 그 아래의 받을 돈은 그대로 계약 금액이다
      for (let gross = kind === 88 ? 140_000 : 10_000; gross <= 10_000_000; gross += 10_000) expect(grossFor(withheld(gross, kind).net, kind) % 10_000, `${kind} ${gross}`).toBe(0);
      for (let net = 1; net < 400_000; net += 1_237) {
        const gross = grossFor(net, kind);
        expect(withheld(gross, kind).net, `${kind} ${net}`).toBe(net);
        for (let less = gross - 41; less >= Math.max(0, gross - 90); less--) expect(withheld(less, kind).net, `${kind} ${net}`).toBeLessThan(net);
      }
      for (const net of [967_000, 3_000_000, 123_456_789]) expect(withheld(grossFor(net, kind), kind).net).toBe(net);
    }
  });
});

describe("3.3% 계산기 (/calc/freelancer-yearly-quick)", () => {
  const calc = getCalculatorBySlug("freelancer-yearly-quick")!;
  const on = (iso: string) => dayInKorea(new Date(iso));

  it("두 시계: 2026년 12월 31일 23시 59분까지는 3.3%, 2027년 1월 1일 0시부터는 2.2% 가 먼저 골라져 있다", () => {
    expect(on("2026-12-31T23:59:59+09:00")).toBe("2026-12-31");
    expect(on("2027-01-01T00:00:00+09:00")).toBe(CUT_FROM);
    // 같은 순간을 세계 표준시로 적어도 한국 날짜로 가른다
    expect(on("2026-12-31T14:59:59Z")).toBe("2026-12-31");
    expect(on("2026-12-31T15:00:00Z")).toBe(CUT_FROM);
    expect(defaultInputsOf(calc, "2026-12-31")).toEqual({ amount: 1_000_000, way: 0, rate: 33 });
    expect(defaultInputsOf(calc, "2027-01-01")).toEqual({ amount: 1_000_000, way: 0, rate: 22 });
    expect(calc.compute(defaultInputsOf(calc, "2026-12-31")).primary.value).toBe(967_000);
    expect(calc.compute(defaultInputsOf(calc, "2027-01-01")).primary.value).toBe(978_000);
  });

  it("12월에 만든 쪽을 1월에 열어도 브라우저가 같은 식으로 넘긴다", () => {
    const sent = fieldViews(calc, "2026-12-28");
    expect(sent.find((f) => f.name === "rate")!.defaultValue).toBe(33);
    expect(fieldsOn(sent, "2026-12-31")).toBe(sent);
    expect(fieldsOn(sent, "2027-01-01").find((f) => f.name === "rate")!.defaultValue).toBe(22);
  });

  it("칸은 종전과 같은 셋이고, 거꾸로 계산하는 단추는 금액 칸의 이름줄에 있다", () => {
    expect(calc.fields).toHaveLength(3);
    expect(calc.fields.find((f) => f.name === "way")!.beside).toBe("amount");
    expect(calc.fields.find((f) => f.name === "rate")!.choices!.map((c) => c.label)).toEqual(["3.3%", "2.2%", "3.3%", "8.8%"]);
  });

  it("소득세·지방소득세·1년(열두 번) 줄이 어느 쪽으로 셈해도 맞는다", () => {
    const out = calc.compute({ amount: 1_500_000, way: 0, rate: 22 });
    // 1,500,000 × 2% = 30,000 + 3,000 = 33,000 → 1,467,000
    expect(out.primary).toEqual({ label: "통장에 들어오는 돈", value: 1_467_000, suffix: "원" });
    expect(out.secondary!.map((row) => [row.label, row.value])).toEqual([["소득세 2%", 30_000], ["지방소득세 0.2%", 3_000], ["1년(12번) 떼는 세금", 396_000], ["1년(12번) 받는 돈", 17_604_000]]);
    const back = calc.compute({ amount: 1_467_000, way: 1, rate: 22 });
    expect(back.primary.value).toBe(1_500_000);
    expect(back.secondary!.map((row) => row.value)).toEqual(out.secondary!.map((row) => row.value));
    expect(calc.compute({ amount: 100_000, way: 0, rate: 88 }).secondary![0]).toMatchObject({ label: "소득세 (12만 5,000원까지 없음)", value: 0 });
  });

  it("주소로 받은 값은 단추에 있는 것만 되살린다", () => {
    const token = encodeSimpleCalculatorInputs({ amount: 500_000, way: 0, rate: 88 }, calc)!;
    expect(decodeSimpleCalculatorInputs(token, calc)).toEqual({ amount: 500_000, way: 0, rate: 88 });
    expect(encodeSimpleCalculatorInputs({ amount: 500_000, way: 0, rate: 50 }, calc)).toBeNull();
  });
});
