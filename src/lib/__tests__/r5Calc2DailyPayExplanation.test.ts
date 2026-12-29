// R5 CALC2 (2026-11-18) RL-26 T05b-8 2/2 — /calc/daily-pay 계산 방식 설명(GuideMidAd 위, meta description 재료).
// '주말·공휴일·연차를 빼면 대략 245~250일' 은 연차 15일까지 빼면 230일 안팎이라 산술이 틀렸다. '·연차' 세 글자만 지운다 —
// 지우기만 하므로 어느 폭에서도 줄 수가 늘 수 없다. 2026년 245일·2027년 246일(공휴일 표)과 맞는 범위다.
// 이 커밋만 되돌리면 이 파일·freeze 칸·fixture 항목도 빠진다.
import { describe, expect, it } from "vitest";
import { getCalculatorBySlug } from "@/lib/simpleCalculators";
import { countWorkdays } from "@/lib/koreanHolidays";

describe("일급 계산기 설명 — 주말·공휴일만 뺀 연 근무일수", () => {
  it("·연차 삭제, 범위 245~250 은 2026·2027 공휴일 표 값을 포함", () => {
    // 2026-12-27: 일당 계산기로 바뀌며 설명은 250일로 나눈다고만 말하고, 실제 일수는 첫째 답이 말한다
    const calc = getCalculatorBySlug("daily-pay"), e = calc?.explanation ?? "", days = calc?.faqs?.[0].a ?? "";
    expect(e).toContain("연봉은 1년에 일하는 날 250일로 나누면");
    expect(days).toContain("2026년 245일");
    expect(days).toContain("2027년 246일");
    expect(e + days).not.toContain("공휴일·연차를 빼면");
    for (const year of [2026, 2027]) {
      const { workdays } = countWorkdays(new Date(Date.UTC(year, 0, 1)), new Date(Date.UTC(year, 11, 31)));
      expect(workdays, String(year)).toBeGreaterThanOrEqual(245);
      expect(workdays, String(year)).toBeLessThanOrEqual(250);
    }
  });
});
