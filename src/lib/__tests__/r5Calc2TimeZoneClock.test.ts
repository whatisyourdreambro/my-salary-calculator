// R5 CALC2 (2026-11-18) N2-simple-calc-02 2단계(simple-calc-b01-F04) 2/2 — /calc/time-zone-converter 결과 칸(CalcResultAd 바로 위).
// 인도(-3.5시간)·네팔(-3.25시간)처럼 30분·15분 단위 시차는 종전에 '10.5시'로 보였다. 같은 clockValue 로 '10시 30분'.
// 큰 값 '10시 30분' 은 28~44px 굵게 약 120~190px 로 320px 화면 결과 칸 안쪽 248px 안에서 한 줄(보조 줄 없음).
// 이 커밋은 앞 커밋(수면 주기, clockValue 도입)에 기대므로 되돌릴 때는 이 커밋을 먼저 되돌린다.
import { describe, expect, it } from "vitest";
import { getCalculatorBySlug } from "@/lib/simpleCalculators";

const tz = () => {
  const c = getCalculatorBySlug("time-zone-converter");
  if (!c) throw new Error("missing");
  return c;
};
const shown = (x: { value: number; suffix?: string }) => `${x.value}${x.suffix ?? ""}`;

describe("시차 계산기 — 시·분 표기", () => {
  it("기본값(한국 14시, -14시간) 0시, 정수 시각은 종전과 같은 'N시'", () => {
    const c = tz();
    const d = Object.fromEntries(c.fields.map((f) => [f.name, f.defaultValue])) as Record<string, number>;
    expect(shown(c.compute(d).primary)).toBe("0시");
    expect(shown(c.compute({ korea: 14, diff: 8 }).primary)).toBe("22시");
    expect(shown(c.compute({ korea: 1, diff: -3 }).primary)).toBe("22시");
  });
  it("인도 -3.5 -> 10시 30분, 네팔 -3.25 -> 10시 45분, 23.999 -> 0시", () => {
    expect(shown(tz().compute({ korea: 14, diff: -3.5 }).primary)).toBe("10시 30분");
    expect(shown(tz().compute({ korea: 14, diff: -3.25 }).primary)).toBe("10시 45분");
    expect(shown(tz().compute({ korea: 23.999, diff: 0 }).primary)).toBe("0시");
  });
});
