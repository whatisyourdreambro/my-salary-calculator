// R5 JOBS (2026-11-18) — /job/childcare-teacher 신입 하한 = 2026 최저임금 연 환산 이상 (N2-data-04 4단계, 감사 data-b02-M02).
//
// 주 40시간 상용직의 연 보수는 2026 최저임금 연 환산(시급 10,320원 x 209시간 x 12 = 25,882,560원, 고용노동부 고시 —
// moel.go.kr 2026-11-18 확인) 아래일 수 없다. 사이트 표기는 만원 단위라 신입 하한을 2,600만원으로 쓴다.
// 패키지 원안의 2,700(2027 최저임금 26,835,600원 올림)은 2027-01-01 전에는 맞지 않는 기준이라 쓰지 않고 1/1 묶음에 넘긴다.
// 그래서 이 테스트는 2,700 이 아니라 MINIMUM_WAGE_2026 에 고정한다.
import { describe, expect, it } from "vitest";
import { getJobById } from "@/data/jobsData";
import { MINIMUM_WAGE_2026 } from "@/config/minimumWage";
import { sitemapGridAmounts } from "@/lib/salaryStaticParams";

const ID = "childcare-teacher";
/** 2026 최저임금 연 환산을 100만원 단위로 올린 만원 값 = 2,600 */
const FLOOR_MANWON = Math.ceil(MINIMUM_WAGE_2026.yearly / 1_000_000) * 100;

describe(`R5 JOBS — $childcare-teacher 신입 하한 = 2026 최저임금`, () => {
  it("최저임금 2026 연 환산 25,882,560원 → 표기 하한 2,600만원", () => {
    expect(MINIMUM_WAGE_2026.hourly).toBe(10320);
    expect(MINIMUM_WAGE_2026.yearly).toBe(25_882_560);
    expect(FLOOR_MANWON).toBe(2600);
  });

  it("신입 밴드 하한이 최저임금 이상이고 평균은 밴드 안·사이트맵 격자 금액이다", () => {
    const s = getJobById(ID)!.salary;
    expect(s.entry).toEqual({ min: 2600, max: 2900, avg: 2800 });
    expect(s.entry.min * 10000).toBeGreaterThanOrEqual(MINIMUM_WAGE_2026.yearly);
    expect(s.entry.min).toBe(FLOOR_MANWON);
    expect(s.entry.avg).toBeGreaterThanOrEqual(s.entry.min);
    expect(s.entry.avg).toBeLessThanOrEqual(s.entry.max);
    expect(sitemapGridAmounts()).toContain(s.entry.avg * 10000);
    expect(s.junior.min).toBeGreaterThanOrEqual(s.entry.min);
  });

  it("FAQ 의 모든 만원 범위 하한이 최저임금 이상이다", () => {
    const text = getJobById(ID)!.faqs.map((f) => f.a).join(" ");
    const lows = [...text.matchAll(/(\d{1,2},\d{3})~\d{1,2},\d{3}만원/g)].map((m) => Number(m[1].replace(",", "")));
    expect(lows.length).toBeGreaterThan(0);
    for (const low of lows) expect(low, text).toBeGreaterThanOrEqual(FLOOR_MANWON);
    expect(text).toContain("국공립 어린이집 보육교사 신입 연봉은 2,600~3,000만원이며 민간 어린이집은 2,600~2,800만원 수준입니다.");
  });
});
