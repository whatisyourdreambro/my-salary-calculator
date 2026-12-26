// 군 간부 세후 엔진 — 시간외 단가는 업무지침의 공식 단가와, 세후는 손으로 확인한 값과 같다. (2026-12-26, /military-pay-2026)
import { describe, expect, it } from "vitest";
import { MILITARY_PAY_FULL } from "@/lib/militaryPayFull";
import { CIVIL_RULES_2026, CIVIL_RULES_2027 } from "@/lib/civilServantAllowances2027";
import { ENLISTED_PAY, MILITARY_2027_CONFIRMED, MILITARY_YEAR, militaryPayOf, officerPay, officerPosition, officerUnitPrices, type OfficerRank } from "@/lib/militaryNetPay";

/** 공무원보수 등의 업무지침(인사혁신처예규 제226호) 별표 2 — 2026년 시간외근무 1시간 단가 */
const OFFICIAL_HOUR_2026: Record<OfficerRank, number> = {
  대위: 14_857, 중위: 12_327, 소위: 11_198, 준위: 14_824, 원사: 14_085, 상사: 12_336, 중사: 12_097, 하사: 10_883,
};
const RANKS = Object.keys(OFFICIAL_HOUR_2026) as OfficerRank[];

describe("시간외근무 단가", () => {
  it("여덟 계급 모두 업무지침 별표 2 와 1원까지 같다", () => {
    for (const rank of RANKS) expect(officerUnitPrices(rank, 2026).hour, rank).toBe(OFFICIAL_HOUR_2026[rank]);
  });

  it("개정안은 대위·준위·원사·상사의 비율만 55%에서 60%로 올린다", () => {
    for (const rank of RANKS) {
      const [now, draft] = [CIVIL_RULES_2026, CIVIL_RULES_2027].map((rules) => officerUnitPrices(rank, 2026, rules).hour);
      if (["대위", "준위", "원사", "상사"].includes(rank)) expect(draft / now, rank).toBeCloseTo(60 / 55, 3);
      else expect(draft, rank).toBe(now);
    }
  });
});

describe("평달 세후와 1월", () => {
  it("하사 1호봉 신규 — 손 계산", () => {
    // 과세 급여 = 봉급 2,133,000 + 직급보조비 165,000 + 정근수당 가산금 30,000 + 시간외 10시간 108,830 = 2,436,830
    // 세전 = 2,436,830 + 정액급식비 160,000 = 2,596,830
    // 기준소득월액 = (2,436,830×12 + (명절휴가비 1,279,800 + 정근수당 213,300)×2) ÷ 12 = 2,685,680
    // 기여금 7% 187,990 · 건강 96,550 · 장기요양 12,680 · 소득세 33,340 · 지방세 3,330 → 2,262,940
    const r = officerPay({ rank: "하사", hobong: 1, years: 0, hours: 10 });
    expect(r).toMatchObject({ pay: 2_133_000, gross: 2_596_830, net: 2_262_940, jeonggeunEach: 213_300, holidayBonusEach: 1_279_800 });
  });

  it("소위와 중위는 단기복무 장교로 보아 정근수당 가산금이 없다", () => {
    const withoutAddon = officerPay({ rank: "소위", hobong: 1, years: 0 });
    expect(withoutAddon.gross).toBe(2_150_400 + 175_000 + 160_000);
    expect(officerPay({ rank: "대위", hobong: 1, years: 0 }).gross).toBe(militaryPayOf("대위", 1, 2026) + 250_000 + 30_000 + 160_000);
  });

  it("1월은 시간외 대신 정근수당, 2월은 명절휴가비가 붙고 기여금과 보험료는 그대로다", () => {
    const c = { rank: "하사", hobong: 3, years: 2, hours: 10 } as const;
    const [regular, january, february] = (["regular", "january", "february"] as const).map((month) => officerPay(c, { month }));
    const overtime = officerUnitPrices("하사", 2026).hour * 10;
    expect(january.gross - regular.gross).toBe(regular.jeonggeunEach - overtime);
    expect(february.gross - regular.gross).toBe(regular.holidayBonusEach);
    // 늘어난 돈에서 소득세만 더 뗀다
    expect(january.net - regular.net).toBeLessThan(january.gross - regular.gross);
    expect(january.annualGross).toBe(regular.annualGross);
  });

  it("하사 직급보조비만 수당규정에 따라 달라진다", () => {
    expect(officerPosition("하사", CIVIL_RULES_2026)).toBe(165_000);
    expect(officerPosition("하사", CIVIL_RULES_2027)).toBe(officerPosition("중사", CIVIL_RULES_2026));
  });
});

describe("어느 해 표를 쓰는지", () => {
  it("2027년 별표 13 이 있을 때만 2027 이고, 병 봉급도 그 표에서 읽는다", () => {
    expect(MILITARY_2027_CONFIRMED).toBe(MILITARY_PAY_FULL[2027] !== undefined);
    expect(MILITARY_YEAR).toBe(MILITARY_2027_CONFIRMED ? 2027 : 2026);
    expect(ENLISTED_PAY.병장).toBe(MILITARY_PAY_FULL[MILITARY_YEAR]!.extra.병장);
  });

  it("표에 없는 호봉은 지어내지 않고 멈춘다", () => {
    expect(() => militaryPayOf("소위", 4, 2026)).toThrow("소위 4호봉");
    expect(() => militaryPayOf("하사", 11, 2026)).toThrow("하사 11호봉");
  });
});
