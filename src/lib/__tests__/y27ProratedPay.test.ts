// 월급 일할계산기 (2026-12-27) — 고용노동부 답변의 보기와, 손으로 센 달력. 근거는 src/lib/proratedPay.ts
import { describe, expect, it } from "vitest";
import { minimumHourly, prorate, prorateSpan } from "@/lib/proratedPay";
import { defaultInputsOf, getCalculatorBySlug } from "@/lib/simpleCalculators";
import { fieldViews } from "@/lib/simpleCalculators/fieldView";

const calc = getCalculatorBySlug("unpaid-leave-budget")!;
const run = (over: Record<string, number> = {}) => calc.compute({ ...defaultInputsOf(calc, "2027-01-20"), ...over });

describe("월급 일할계산", () => {
  it("고용노동부 보기: 월 2,010,580원, 2024년 1월 2~11일 → 648,574원, 유급 72시간이라 시간당 9,008원(최저임금 9,860원보다 적음)", () => {
    const out = prorateSpan(2_010_580, 2024, 1, 2, 11);
    expect(Math.round(out.byCalendar)).toBe(648_574);
    expect(out).toMatchObject({ worked: 10, days: 31, hours: 72, floor: 9_860 * 72 });
    expect(Math.round(out.byCalendar / out.hours)).toBe(9_008);
  });

  it("2027년 1월 11일 입사, 월급 300만원", () => {
    // 달력: 11~31일 = 21일 → 3,000,000 × 21 ÷ 31. 토요일(2·9·16·23·30)을 뺀 날은 한 달 26일, 11일부터 18일
    const out = run();
    expect(out.primary).toEqual({ label: "받을 월급 (21일 ÷ 31일)", value: 2_032_258, suffix: "원" });
    expect(out.secondary!.map((row) => [row.label, row.value])).toEqual([
      ["근무일로 (18일 ÷ 26일)", 2_076_923],
      ["209시간으로 (144시간)", 2_066_986], // 3,000,000 ÷ 209 × 144
      ["최저임금으로 셈하면", 1_540_800], // 10,700 × 144
    ]);
  });

  it("최저임금을 받는 사람은 달력으로 나눈 금액이 모자라면 일한 시간의 최저임금으로 올린다", () => {
    // 2,236,300 × 21 ÷ 31 = 1,514,913 < 1,540,800
    expect(run({ salary: 2_236_300 }).primary).toEqual({ label: "받을 월급 (최저임금 144시간)", value: 1_540_800, suffix: "원" });
    // 하루 8시간이 안 되는 월급(최저임금보다 적은 월급)은 올리지 않고 참고로만 보여 준다
    const part = run({ salary: 1_200_000 });
    expect(part.primary).toMatchObject({ label: "받을 월급 (21일 ÷ 31일)", value: 812_903 });
  });

  it("퇴사한 달과 무급휴가", () => {
    // 2027년 3월 15일 퇴사: 15 ÷ 31, 토요일 넷을 뺀 27일 가운데 13일
    expect(run({ kind: 2, day: 20270315 }).primary.value).toBe(1_451_613);
    // 1월에 근무일 5일을 쉼: 26 ÷ 31, 21 ÷ 26, 209 − 40 = 169시간
    const off = run({ kind: 3, off: 5 });
    expect([off.primary.value, ...off.secondary!.map((row) => row.value)]).toEqual([2_516_129, 2_423_077, 2_425_837, 1_808_300]);
    // 한 달을 다 다니면 어느 방법으로도 월급 그대로다
    const all = run({ day: 20270101 });
    expect([all.primary.value, all.secondary![0].value, all.secondary![1].value]).toEqual([3_000_000, 3_000_000, 3_000_000]);
  });

  it("한 달을 모두 무급으로 쉬면 어느 방법으로도 0원이다", () => {
    // 2027년 1월: 토요일을 뺀 26일을 모두 쉼 — 달력으로도 남은 토요일 다섯을 세지 않는다
    const none = run({ kind: 3, off: 26 });
    expect([none.primary.label, none.primary.value, ...none.secondary!.map((row) => row.value)]).toEqual(["받을 월급 (0일 ÷ 31일)", 0, 0, 0, 0]);
    // 하루만 남기면 209시간에서 쉰 시간(200시간)을 뺀 9시간
    expect(run({ kind: 3, off: 25 }).secondary!.map((row) => row.value)).toEqual([115_385, 129_187, 96_300]);
    // 토요일에 입사한 첫날(1월 30일)은 무급이 없으면 그대로 센다
    expect(prorate({ salary: 3_000_000, kind: "join", day: 20270130 })).toMatchObject({ worked: 2, paid: 1 });
  });

  it("없는 날짜와 너무 많은 날은 까닭을 알려 준다", () => {
    expect(run({ day: 20270230 })).toMatchObject({ status: "invalid", note: "날짜를 골라 주세요." });
    expect(run({ kind: 3, off: 0 }).note).toBe("무급 근무일을 넣어 주세요.");
    expect(run({ off: 20 }).note).toBe("그 기간의 유급일은 18일입니다. 무급 일수를 그 안으로 넣어 주세요.");
    // 달력 칸을 지우면 0 이 들어온다 — '20000101~21001231 범위'라고 말하지 않는다
    expect(run({ day: 0 })).toMatchObject({ status: "invalid", note: "날짜를 골라 주세요." });
    expect(prorate({ salary: 3_000_000, kind: "leave", day: 20280229 })).toMatchObject({ worked: 29, days: 29 }); // 윤년
  });

  it("예시 날짜는 보는 달의 11일이고, 최저시급은 날짜의 해를 따른다", () => {
    expect(defaultInputsOf(calc, "2027-06-03").day).toBe(20270611);
    expect(fieldViews(calc, "2026-12-31").find((f) => f.name === "day")).toMatchObject({ defaultValue: 20261211, monthDay: 11 });
    expect([2024, 2026, 2027, 2031].map(minimumHourly)).toEqual([9_860, 10_320, 10_700, 10_700]);
    expect(run({ day: 20261211 }).secondary![2].value).toBe(10_320 * 144);
  });
});
