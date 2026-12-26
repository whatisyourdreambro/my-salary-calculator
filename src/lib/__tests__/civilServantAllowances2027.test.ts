// 2027 수당 값과 '수당규정 공포' 자리 — 봉급표보다 먼저 켜지 않고, 근거와 날짜를 빠뜨리지 않는다. (2026-12-26)
import { describe, expect, it } from "vitest";
import { ALLOWANCE_DECREE_2027, CIVIL_RULES_2026, CIVIL_RULES_2027 } from "@/lib/civilServantAllowances2027";
import { CIVIL_HAZARD_ALLOWANCE_2026, CIVIL_POSITION_ALLOWANCE_2026 } from "@/lib/civilServantAllowances2026";
import { PAY_FULL_2027 } from "@/lib/payTablesFull2027";

describe("수당 값", () => {
  it("2026년 값은 시행 중인 수당규정(대통령령 제36728호)과 같다", () => {
    expect(CIVIL_RULES_2026).toEqual({
      overtimeRateLow: 0.6, // 제15조 제2항 — 8급 상당 이하
      overtimeRateBase: 0.55,
      policeFireEntryBaseHobong: 9, // 별표 12
      hazardSurcharge: 20_000, // 별표 9 비고
      rescueFire: 80_000, // 별표 11 제3호 바목
      sergeantPosition: 165_000, // 별표 15
    });
  });

  it("2027년 값은 예고된 개정안(인사혁신처 공고 제2026-671호)과 같고, 어느 것도 2026년보다 낮지 않다", () => {
    expect(CIVIL_RULES_2027).toEqual({
      overtimeRateLow: 0.6,
      overtimeRateBase: 0.6,
      policeFireEntryBaseHobong: 10,
      hazardSurcharge: 30_000,
      rescueFire: 120_000,
      sergeantPosition: 175_000,
    });
    for (const key of Object.keys(CIVIL_RULES_2026) as (keyof typeof CIVIL_RULES_2026)[]) {
      expect(CIVIL_RULES_2027[key], key).toBeGreaterThanOrEqual(CIVIL_RULES_2026[key]);
    }
    // 개정안에 없는 값은 2026년 자료를 함께 쓴다
    expect(CIVIL_HAZARD_ALLOWANCE_2026.gap).toBe(60_000);
    expect(CIVIL_POSITION_ALLOWANCE_2026.general).toHaveLength(5);
  });
});

describe("수당규정 공포를 적는 자리", () => {
  it("봉급표(PAY_FULL_2027)보다 먼저 채우지 않고, 공포일과 대조한 날을 적는다", () => {
    if (ALLOWANCE_DECREE_2027 === null) return;
    expect(PAY_FULL_2027, "PAY_FULL_2027 을 먼저 채운다").not.toBeNull();
    const { basis, checked } = ALLOWANCE_DECREE_2027;
    const date = /2027년 (\d{1,2})월 (\d{1,2})일 공포/.exec(basis);
    expect(date, basis).not.toBeNull();
    expect(basis).toMatch(/^대통령령 제\d{5}호/);
    expect(basis.length).toBeLessThanOrEqual(40);
    expect(checked).toMatch(/^2027-\d{2}-\d{2}$/);
    expect(checked >= `2027-${date![1].padStart(2, "0")}-${date![2].padStart(2, "0")}`).toBe(true);
  });
});
