// 도구 계산기 화면 문구·표시값 가드 (2026-12-25 y27 tools-02)
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { calcLegalSeveranceResult } from "@/app/tools/finance/severance/legalSeverance";

const read = (rel: string) => readFileSync(`src/app/tools/${rel}`, "utf8");

describe("y27 tools-02", () => {
  it("주식 양도세: 손실이 이익보다 크면 순수익을 0원으로 감추지 않고, 1년 이상 버튼은 계산식(20%·25%)과 같다", () => {
    const src = read("finance/stock-tax/page.tsx");
    expect(src).toContain("fmt(profit - loss - r.total)");
    expect(src).toContain("over * 0.25");
    expect(src).toContain("1년 이상 (20~25%)");
    // 두 문장이 '필요.국내주식' 으로 붙지 않게 하는 공백
    expect(src).toMatch(/양도소득세 신고 필요\.\{" "\}\r?\n\s*<strong>국내주식/);
  });

  it("퇴직금: 1년 미만이면 0원이고, 산식 자리에 이유가 나온다", () => {
    const r = calcLegalSeveranceResult({ startDate: "2026-01-01", endDate: "2026-06-30", monthlySalary: 4_000_000, annualBonus: 0, annualLeavePay: 0 });
    expect(r.severancePay).toBe(0);
    expect(read("finance/severance/page.tsx")).toContain('legal.severancePay === 0 && monthlySalary > 0 ? "입·퇴사일 확인: 1년 미만은 0원"');
  });

  it("성과급 비교표는 예시 금액이라고 밝히고, 상세 제목 연도는 현행 요율 연도를 따른다", () => {
    const src = read("finance/bonus/page.tsx");
    expect(src).toContain("본인 공제만 적용한 예시 금액 비교");
    expect(src).toContain("{CURRENT_RATES_YEAR} 연간 소득세 차이 계산");
  });

  it("IRP 근거 링크는 국세청 본 사이트로 간다", () => {
    const src = read("finance/irp/page.tsx");
    expect(src).not.toMatch(/https:\/\/(g|kids)\.nts\.go\.kr/);
    expect(src.match(/https:\/\/www\.nts\.go\.kr\//g)).toHaveLength(2);
  });
});
