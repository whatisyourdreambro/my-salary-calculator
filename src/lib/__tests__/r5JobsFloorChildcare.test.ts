// R5 JOBS (2026-11-18) — /job/childcare-teacher 신입 하한 = 최저임금 연 환산 이상 (N2-data-04 4단계, 감사 data-b02-M02).
//
// 주 40시간 상용직의 연 보수는 최저임금 연 환산 아래일 수 없다 — 2026년 25,882,560원(시급 10,320원), 2027년 26,835,600원
// (시급 10,700원, 고용노동부 고시). 2026-12-25(COMPANY-08)에 신입 하한을 2,700만원으로 올렸다: 두 해 최저임금 모두 이상이라
// 2027-01-01 앞뒤로 다시 고치지 않아도 된다.
import { describe, expect, it } from "vitest";
import { getJobById } from "@/data/jobsData";
import { MINIMUM_WAGE_2026, MINIMUM_WAGE_2027 } from "@/config/minimumWage";
import { sitemapGridAmounts } from "@/lib/salaryStaticParams";

const ID = "childcare-teacher";
/** 2027 최저임금 연 환산을 100만원 단위로 올린 만원 값 = 2,700 */
const FLOOR_MANWON = Math.ceil(MINIMUM_WAGE_2027.yearly / 1_000_000) * 100;

describe(`R5 JOBS — $childcare-teacher 신입 하한 = 최저임금`, () => {
  it("최저임금 연 환산 2026년 25,882,560원·2027년 26,835,600원 → 표기 하한 2,700만원", () => {
    expect(MINIMUM_WAGE_2026.hourly).toBe(10320);
    expect(MINIMUM_WAGE_2026.yearly).toBe(25_882_560);
    expect(MINIMUM_WAGE_2027.yearly).toBe(26_835_600);
    expect(FLOOR_MANWON).toBe(2700);
  });

  it("신입 밴드 하한이 최저임금 이상이고 평균은 밴드 안·사이트맵 격자 금액이다", () => {
    const s = getJobById(ID)!.salary;
    expect(s.entry).toEqual({ min: 2700, max: 2900, avg: 2800 });
    expect(s.entry.min * 10000).toBeGreaterThanOrEqual(MINIMUM_WAGE_2027.yearly);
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
    expect(text).toContain("국공립 어린이집 보육교사 신입 연봉은 2,700~3,000만원이며 민간 어린이집은 2,700~2,800만원 수준입니다.");
  });
});
