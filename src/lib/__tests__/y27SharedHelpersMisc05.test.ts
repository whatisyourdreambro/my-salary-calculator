// 2026-12-25 전체 점검 misc-05 — 영업일 계산·보험료 예시·내 돈 체크 문구의 회귀 방지.
import { describe, expect, it } from "vitest";
import { HOLIDAYS, countWorkdays } from "@/lib/koreanHolidays";
import { calculateInsuranceRateExample } from "@/lib/insuranceRateExample";
import { MONEY_CHECK_FAQ, MONEY_CHECK_ITEMS, MONEY_CHECK_TOPICS } from "@/lib/moneyCheck";

/** 하루씩 세는 기준 구현 */
function countDayByDay(start: Date, end: Date) {
  const holidays = new Set(Object.values(HOLIDAYS).flatMap((list) => list.map((h) => h.date)));
  let workdays = 0;
  let holidaysExcluded = 0;
  let covered = true;
  for (const d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    if (d.getFullYear() < 2026 || d.getFullYear() > 2027) covered = false;
    if (d.getDay() === 0 || d.getDay() === 6) continue;
    const key = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
    if (holidays.has(key)) holidaysExcluded++;
    else workdays++;
  }
  return { workdays, holidaysExcluded, covered };
}

describe("countWorkdays", () => {
  it("하루씩 센 값과 같다 (2025년 말~2028년 초, 시작 요일과 길이를 바꿔 가며)", () => {
    for (let offset = 0; offset < 760; offset += 5) {
      for (const length of [0, 1, 5, 6, 7, 8, 13, 30, 100, 365]) {
        const start = new Date(2025, 11, 20 + offset);
        const end = new Date(2025, 11, 20 + offset + length);
        expect(countWorkdays(start, end), `${offset}/${length}`).toEqual(countDayByDay(start, end));
      }
    }
  });

  it("2027년 달마다의 근무일수", () => {
    const months = Array.from({ length: 12 }, (_, m) => countWorkdays(new Date(2027, m, 1), new Date(2027, m + 1, 0)).workdays);
    expect(months).toEqual([20, 18, 22, 22, 18, 22, 21, 21, 19, 19, 22, 22]);
  });

  it("연도에 여섯 자리를 넣어도 멈추지 않고, 1970년 이전 요일도 맞는다", () => {
    const started = performance.now();
    const far = countWorkdays(new Date(2026, 0, 1), new Date(202612, 11, 31));
    expect(performance.now() - started).toBeLessThan(200);
    expect(far.holidaysExcluded).toBe(31);
    expect(far.covered).toBe(false);
    // 1969-12-29(월)~1970-01-04(일)
    expect(countWorkdays(new Date(1969, 11, 29), new Date(1970, 0, 4))).toEqual({ workdays: 5, holidaysExcluded: 0, covered: false });
    expect(countWorkdays(new Date(NaN), new Date(2026, 0, 1))).toEqual({ workdays: 0, holidaysExcluded: 0, covered: true });
  });
});

describe("calculateInsuranceRateExample", () => {
  it("소수 오차 때문에 10원이 덜 나오지 않는다", () => {
    for (let monthly = 1_000_000; monthly <= 10_000_000; monthly += 10_000) {
      // 고용보험 0.9% 는 정수 계산(월급 × 9 ÷ 1000)과 같아야 한다
      expect(calculateInsuranceRateExample(monthly, 2026).employment, String(monthly)).toBe(Math.floor((monthly * 9) / 10_000) * 10);
    }
    expect(calculateInsuranceRateExample(3_000_000, 2026).employment).toBe(27_000);
  });
});

describe("내 돈 체크 문구", () => {
  it("해가 바뀌면 틀리는 말(올해·내년·작년)이 없다", () => {
    expect(JSON.stringify([MONEY_CHECK_TOPICS, MONEY_CHECK_ITEMS, MONEY_CHECK_FAQ])).not.toMatch(/올해|내년|작년|지난해/);
  });
});
