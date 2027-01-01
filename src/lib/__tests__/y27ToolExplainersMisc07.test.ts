// misc-07 (2026-12-25) — 도구 설명 글 가운데 연도 고정 사실
import { describe, expect, it } from "vitest";
import { HOLIDAYS, countWorkdays } from "@/lib/koreanHolidays";
import { getToolExplainer } from "@/lib/toolExplainers";

describe("/tools/date/work-days 2027년 근무일수 글", () => {
  const [counts, days] = getToolExplainer("/tools/date/work-days")!.paragraphs;

  it("합계와 달마다의 근무일수가 영업일 계산기로 센 값과 같다", () => {
    const year = countWorkdays(new Date(2027, 0, 1), new Date(2027, 11, 31));
    expect(counts).toContain(`평일은 ${year.workdays + year.holidaysExcluded}일이고`);
    expect(counts).toContain(`관공서 공휴일 ${year.holidaysExcluded}일을 빼면 근무일은 ${year.workdays}일입니다`);
    const months = Array.from({ length: 12 }, (_, m) =>
      `${m + 1}월 ${countWorkdays(new Date(2027, m, 1), new Date(2027, m + 1, 0)).workdays}일`,
    ).join(", ");
    expect(counts).toContain(`달마다 세면 ${months}입니다`);
  });

  it("평일 공휴일을 날짜와 요일까지 빠짐없이 적는다", () => {
    // '2월 8일(월)과 대체공휴일 9일(화)', '9월 14~16일(화~목)' 처럼 줄여 쓴 날은 한 덩어리로 확인한다
    const grouped: Record<string, string> = {
      "2027-02-08": "설 연휴 2월 8일(월)과 대체공휴일 9일(화)", "2027-02-09": "설 연휴 2월 8일(월)과 대체공휴일 9일(화)",
      "2027-09-14": "추석 연휴 9월 14~16일(화~목)", "2027-09-15": "추석 연휴 9월 14~16일(화~목)", "2027-09-16": "추석 연휴 9월 14~16일(화~목)",
    };
    const weekdayHolidays = HOLIDAYS[2027].filter(({ date }) => ![0, 6].includes(new Date(`${date}T00:00:00Z`).getUTCDay()));
    expect(weekdayHolidays).toHaveLength(15);
    for (const { date } of weekdayHolidays) {
      const [, m, d] = date.split("-").map(Number);
      const dow = "일월화수목금토"[new Date(`${date}T00:00:00Z`).getUTCDay()];
      expect(days, date).toContain(grouped[date] ?? `${m}월 ${d}일(${dow})`);
    }
  });
});

describe("/company/simulator 중소기업 감면 기간", () => {
  it("2027년 소득부터 달라지는 기간을 함께 적고, 지역은 행정안전부 권역이라고 밝힌다(고시 제2026-66호)", () => {
    const text = getToolExplainer("/company/simulator")!.paragraphs[1];
    expect(text).toContain("청년은 취업일부터 5년 동안 받을 수 있습니다. 2027년 소득부터는 사업장 지역에 따라 5~10년으로 달라지며");
    expect(text).toContain("지역은 행정안전부가 나눈 권역입니다");
  });
});
