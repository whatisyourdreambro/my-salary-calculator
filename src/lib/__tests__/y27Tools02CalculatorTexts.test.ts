// 도구 계산기 화면 문구·표시값 가드 (2026-12-25 y27 tools-02)
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (rel: string) => readFileSync(`src/app/tools/${rel}`, "utf8");

describe("y27 tools-02", () => {
  // 계산 결과(순손실, 3억 초과 25%, 1년 미만 0원 안내)는 y27CalculatorActions.test.ts 가 값을 넣어 확인한다
  it("주식 양도세 안내의 두 문장은 띄어 쓴다", () => {
    const src = read("finance/stock-tax/page.tsx");
    // 두 문장이 '필요.국내주식' 으로 붙지 않게 하는 공백
    expect(src).toMatch(/양도소득세 신고 필요\.\{" "\}\r?\n\s*<strong>국내주식/);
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
