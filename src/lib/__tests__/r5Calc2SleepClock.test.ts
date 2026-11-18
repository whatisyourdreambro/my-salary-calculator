// R5 CALC2 (2026-11-18) N2-simple-calc-02 2단계(simple-calc-b01-F04) 1/2 — /calc/sleep-cycle-quick 결과 칸(CalcResultAd 바로 위) 시각 표기.
// 종전에는 23.5 를 그대로 찍어 '23.5시'(= 23시 30분)로 보였다. 시는 value, 분은 suffix 로 나눈다(formatNumber 가 value+suffix 를 이어 씀).
// 줄 수: 가장 넓은 보조 줄(라벨 '5사이클 (7.5시간)' 14px + 간격 16px + 값 '20시 40분' 16px 굵게)이 185.6px 로 320px 화면의
// 결과 칸 안쪽 폭 248px 보다 좁아 한 줄 그대로다(큰 값 '23시 30분' 은 28px 기준 약 121px). 이 커밋만 되돌리면 이 파일도 빠진다.
import { describe, expect, it } from "vitest";
import { getCalculatorBySlug } from "@/lib/simpleCalculators";

const sleep = () => {
  const c = getCalculatorBySlug("sleep-cycle-quick");
  if (!c) throw new Error("missing");
  return c;
};
const shown = (x: { value: number; suffix?: string }) => `${x.value}${x.suffix ?? ""}`;

describe("수면 주기 계산 — 시·분 표기", () => {
  it("기상 7시(기본값): 5사이클 23시 30분, 보조 줄 1시 / 23시 30분 / 22시 (사이클 4·5·6 유지)", () => {
    const r = sleep().compute({ wakeHour: 7 });
    expect(r.primary.label).toBe("5사이클 (7.5시간)");
    expect(shown(r.primary)).toBe("23시 30분");
    expect((r.secondary ?? []).map((s) => `${s.label}=${shown(s)}`)).toEqual([
      "4사이클 (6시간)=1시",
      "5사이클 (7.5시간)=23시 30분",
      "6사이클 (9시간)=22시",
    ]);
  });
  it("기상 7시 30분: 1시 30분 / 0시 / 22시 30분, 정수 시각은 'N시' 그대로", () => {
    const r = sleep().compute({ wakeHour: 7.5 });
    expect((r.secondary ?? []).map(shown)).toEqual(["1시 30분", "0시", "22시 30분"]);
  });
  it("60분으로 반올림되면 다음 시로 넘기고(23.9999 -> 0시), '60분'·소수 시각은 나오지 않는다", () => {
    const r = sleep().compute({ wakeHour: 7.4999 });
    expect(shown(r.primary)).toBe("0시");
    for (let w = 0; w < 24; w += 0.25) {
      const rr = sleep().compute({ wakeHour: w });
      for (const x of [rr.primary, ...(rr.secondary ?? [])]) {
        expect(Number.isInteger(x.value)).toBe(true);
        expect(x.value).toBeGreaterThanOrEqual(0);
        expect(x.value).toBeLessThan(24);
        expect(x.suffix).not.toContain("60분");
      }
    }
  });
});
