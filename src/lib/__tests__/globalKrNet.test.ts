// /global 한국 세후 정정 회귀 가드 (2026-10-05 감사 code40-05·code11-06)
// KR 소득세 = 정본 estimateAnnualIncomeTax2026 + 지방소득세 10% — 6,000만원 4,474,730원(종전 5,827,500원)
// 2026-12-25: 엔진은 현행 요율 포인터를 따르므로 기대값을 요율 연도별로 둔다. 두 해 모두 법 조문으로 손 계산했다:
//   총급여 6,000만 - 근로소득공제 1,275만 - 본인 150만 - 보험료(연금·건강·장기요양·고용 0.9%) → 15% 구간 → 근로소득세액공제 66만 → × 1.1
//   산출세액은 엔진과 같이 원 단위로 반올림한 뒤 1.1 을 곱한다(반올림하지 않으면 두 해 모두 세금이 1원 적다)
//   2027 고용보험이 1.0% 로 공포되면 2027 줄을 다시 계산하고 /global 검색 설명(src/app/global/layout.tsx)도 함께 고친다.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { GlobalTaxEngine, EXCHANGE_RATES } from "@/lib/global/taxEngine";
import { estimateAnnualIncomeTax2026 } from "@/lib/bonusTaxCalc";
import { CURRENT_RATES_YEAR, INSURANCE_RATES_BY_YEAR } from "@/config/currentRates";

/** 연봉 6,000만원의 소득세+지방소득세(원)·세후(원) — 엔진이 아니라 법 조문으로 계산한 값 */
const HAND_6000 = {
  2026: { tax: 4_474_730, net: 49_694_841 },
  2027: { tax: 4_447_275, net: 49_555_902 },
} as const;

describe("GlobalTaxEngine KR", () => {
  it("6,000만원 — 소득세·세후가 손 계산과 같다 (2026 요율 4,474,730원·49,694,841원)", () => {
    const r = GlobalTaxEngine.calculate(60_000_000, "KR");
    expect(Math.round(r.tax)).toBe(HAND_6000[CURRENT_RATES_YEAR].tax);
    expect(Math.round(r.net / EXCHANGE_RATES.KR)).toBe(HAND_6000[CURRENT_RATES_YEAR].net);
    for (const year of [2026, 2027] as const) {
      expect(Math.round(estimateAnnualIncomeTax2026(60_000_000, INSURANCE_RATES_BY_YEAR[year]) * 1.1), String(year)).toBe(HAND_6000[year].tax);
    }
  });
  it("메타 설명의 한국·미국·싱가포르 세후는 엔진 값을 반올림한 금액이다", () => {
    const layout = readFileSync(resolve(process.cwd(), "src/app/global/layout.tsx"), "utf8");
    const kr = Math.round(GlobalTaxEngine.calculate(60_000_000, "KR").net / 100_000) * 10;
    expect(layout).toContain(`한국 세후 약 ${kr.toLocaleString("en-US")}만원`);
    // 종전에는 미국·싱가포르 숫자를 엔진과만 비교해, 설명문의 숫자가 틀려도 통과했다
    expect(layout).toContain("미국(CA) 약 4,400만원, 싱가포르 약 5,800만원");
    const us = GlobalTaxEngine.calculate(60_000_000, "US");
    const sg = GlobalTaxEngine.calculate(60_000_000, "SG");
    expect(Math.round(us.net / EXCHANGE_RATES.US / 1_000_000) * 100).toBe(4_400);
    expect(Math.round(sg.net / EXCHANGE_RATES.SG / 1_000_000) * 100).toBe(5_800);
  });
});
