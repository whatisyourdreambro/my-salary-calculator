// N2-app-pages-03 (2026-11-15 감사 app-pages-b03-F04) — /health-insurance-fee-2026 직장가입자 월 상·하한 회귀 가드.
// 직장가입자 계산이 3.595% 에 상·하한 없이 곱했다.
// 2027-01-02: 계산기를 2027년 요율로 옮겼다. 보건복지부고시 제2026-280호(2026-12-28, 2027-01-01 시행) 직장가입자 보수월액보험료
// 월 상한 9,431,580원·하한 20,160원(근로자 몫은 절반 4,715,790원·10,080원). 장기요양은 건강보험료의 13.90%(대통령령 제37003호),
// 지역가입자 점수당 211.5원(국민건강보험법 시행령 제44조 제2항). 2026년 값(제2025-222호 상한 9,183,480원, 13.14%)은
// 마지막 광고 아래의 견줌 구역에만 남는다 — 맨 아래 describe 가 지킨다.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { employeeHealthFee } from "@/app/health-insurance-fee-2026/HealthInsuranceFeeClient";
import { metadata } from "@/app/health-insurance-fee-2026/page";
import { HEALTH_PREMIUM_LIMITS_2026 } from "@/lib/guides/bonusNetFigures2026";
import { INSURANCE_RATES_2026 } from "@/lib/taxConstants2026";
import { HEALTH_PREMIUM_LIMITS_2027, HEALTH_REGIONAL_POINT_VALUE_2027, INSURANCE_RATES_2027 } from "@/lib/taxConstants2027";

const readSrc = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");
const flat = (s: string) => s.replace(/\s+/g, " ");

describe("/health-insurance-fee-2026 직장가입자 월 상·하한 (2027년)", () => {
  const src = readSrc("src/app/health-insurance-fee-2026/HealthInsuranceFeeClient.tsx");

  it("2027년 고시의 합계 상·하한이 정본에 있고, 2026년 값은 그대로 남아 있다", () => {
    expect(HEALTH_PREMIUM_LIMITS_2027).toEqual({ MONTHLY_CAP_TOTAL: 9_431_580, MONTHLY_FLOOR_TOTAL: 20_160 });
    expect(HEALTH_PREMIUM_LIMITS_2026).toEqual({ MONTHLY_CAP_TOTAL: 9_183_480, MONTHLY_FLOOR_TOTAL: 20_160 });
    expect(HEALTH_REGIONAL_POINT_VALUE_2027).toBe(211.5);
  });

  it("클라이언트는 요율과 상·하한을 손으로 적지 않고 2027 정본에서 가져온다", () => {
    expect(src).toContain('import { HEALTH_PREMIUM_LIMITS_2027, HEALTH_REGIONAL_POINT_VALUE_2027, INSURANCE_RATES_2027 } from "@/lib/taxConstants2027";');
    expect(src.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "")).not.toMatch(/0\.03595|0\.1314|0\.139\b|9_183_480|9_431_580|13\.14%|13\.90?%|3\.595%/);
    expect(src).not.toContain("INSURANCE_RATES_2026");
  });

  it("클라이언트는 bonusNetFigures2026 을 import 하지 않는다(번들 유입 방지)", () => {
    expect(src).not.toMatch(/from\s+["']@\/lib\/guides\/bonusNetFigures2026["']/);
    expect(src).not.toMatch(/from\s+["']@\/lib\/bonusTaxCalc["']/);
  });

  it("직장가입자 분기는 상·하한을 적용한 값에 장기요양을 곱한다", () => {
    expect(flat(src)).toContain(
      "const healthFee = employeeHealthFee(monthlyWage); const longTermCare = healthFee * RATES.LONG_TERM_CARE_RATIO;",
    );
  });

  it.each([
    [4_000_000, 143_800],
    [200_000, 10_080],
    [150_000_000, 4_715_790],
    [0, 0],
    [-100, 0],
  ])("보수월액 %d원 -> 근로자 몫 %d원", (wage, fee) => {
    expect(employeeHealthFee(wage)).toBeCloseTo(fee, 6);
  });

  it("상한 경계(약 1억 3,118만원) 위아래가 연속이다", () => {
    const capWage = HEALTH_PREMIUM_LIMITS_2027.MONTHLY_CAP_TOTAL / 2 / 0.03595;
    expect(Math.round(capWage / 10_000)).toBe(13_118);
    expect(employeeHealthFee(capWage - 1000)).toBeLessThan(4_715_790);
    expect(employeeHealthFee(capWage + 1000)).toBe(4_715_790);
  });
});

describe("/health-insurance-fee-2026 은 2027년 계산기다", () => {
  const page = flat(readSrc("src/app/health-insurance-fee-2026/page.tsx"));

  it("제목·설명·화면 제목·질문이 2027년이고, 설명의 금액이 셈과 같다", () => {
    expect(JSON.stringify(metadata.title)).toContain("2027 건강보험료 계산기");
    expect(page).toContain("2027 건강보험료 계산기 </h1>");
    expect(page).toContain('q: "2027년 건강보험료율은 얼마인가요?"');
    expect(page).not.toMatch(/2026 건강보험료 계산|2026년 기준|q: "2026년/);
    const pay = (wage: number) => employeeHealthFee(wage) * (1 + INSURANCE_RATES_2027.LONG_TERM_CARE_RATIO);
    expect(Math.round(pay(4_000_000) / 1000)).toBe(164); // 약 16만 4천원
    expect(Math.round(pay(6_000_000) / 1000)).toBe(246); // 약 24만 6천원
    expect(metadata.description).toContain("월급 400만원이면 본인 건보료 약 16만 4천원, 600만원이면 약 24만 6천원");
    expect(metadata.description).toContain("3.595% + 장기요양 0.4997%");
  });

  it("2026년과 견주는 구역은 마지막 광고 아래에 있고, 두 해의 값을 정본에서 셈한다", () => {
    const compare = page.indexOf("2026년 건강보험료와 견주면");
    expect(compare).toBeGreaterThan(page.lastIndexOf("<GuideMidAd />"));
    for (const s of ["careOn400(INSURANCE_RATES_2026)", "careOn400(INSURANCE_RATES_2027)", "HEALTH_PREMIUM_LIMITS_2026.MONTHLY_CAP_TOTAL / 2", "HEALTH_PREMIUM_LIMITS_2027.MONTHLY_CAP_TOTAL / 2"]) {
      expect(page.slice(compare), s).toContain(s);
    }
    // 화면에 나오는 2026년 값 — 장기요양 13.14%, 월급 400만원이면 18,890원(2027년 19,980원), 상한 본인 몫 4,591,740원
    const care = (ratio: number) => Math.floor((4_000_000 * INSURANCE_RATES_2026.HEALTH_INSURANCE * ratio) / 10) * 10;
    expect(INSURANCE_RATES_2026.LONG_TERM_CARE_RATIO).toBe(0.1314);
    expect(care(INSURANCE_RATES_2026.LONG_TERM_CARE_RATIO)).toBe(18_890);
    expect(care(INSURANCE_RATES_2027.LONG_TERM_CARE_RATIO)).toBe(19_980);
    expect(HEALTH_PREMIUM_LIMITS_2026.MONTHLY_CAP_TOTAL / 2).toBe(4_591_740);
  });
});

describe("이 계산기를 가리키는 이름과 설명도 2027년이다", () => {
  it.each(["src/app/calc/page.tsx", "src/lib/searchIndex.ts", "src/lib/relatedCalculators.ts"])("%s", (file) => {
    const src = readSrc(file);
    expect(src).not.toContain("2026 건강보험료 계산기");
    expect(src).not.toContain("약 4.07%");
  });
});
