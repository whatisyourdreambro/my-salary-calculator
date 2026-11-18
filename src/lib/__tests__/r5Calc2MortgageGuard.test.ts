// R5 CALC2 (2026-11-18) N2-simple-calc-02 1단계(simple-calc-b01-F02 의 batch2 몫) — /calc/mortgage-monthly-quick 기간 0년 가드.
// batch1 두 대출 계산기(46141dbea)와 같은 방식: years <= 0 이면 NaN -> 검증 실패(결과 칸은 0 입력 안내, 공유 막힘), 0.5년은 정상.
import { describe, expect, it } from "vitest";
import { getCalculatorBySlug } from "@/lib/simpleCalculators";
import { validateSimpleCalculatorInputs } from "@/lib/simpleCalculatorShare";

describe("주택담보대출 월 상환 — 기간 0년은 계산 불가, 0.5년은 계산", () => {
  const c = getCalculatorBySlug("mortgage-monthly-quick");
  if (!c) throw new Error("missing");
  const d = Object.fromEntries(c.fields.map((f) => [f.name, f.defaultValue])) as Record<string, number>;
  it("years 0 -> null·NaN, 같은 라벨", () => {
    expect(validateSimpleCalculatorInputs({ ...d, years: 0 }, c)).toBeNull();
    const r = c.compute({ ...d, years: 0 });
    expect(r.primary.label).toBe("월 상환액");
    expect(Number.isNaN(r.primary.value)).toBe(true);
  });
  it("years 0.5 -> 정상, 기본값(3억·4%·30년) 결과 불변", () => {
    expect(validateSimpleCalculatorInputs({ ...d, years: 0.5 }, c)).not.toBeNull();
    expect(c.compute({ ...d, years: 0.5 }).primary.value).toBeGreaterThan(0);
    const r = c.compute(d);
    expect(r.primary.value).toBe(1432246);
    expect(r.secondary?.[0]?.value).toBe(215608519);
  });
});
