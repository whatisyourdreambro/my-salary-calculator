// 2026-12-25 간이 계산기 설명(enrichments-ext-b·ext-c)의 사실 정정 회귀 가드.
import { describe, expect, it } from "vitest";
import { getCalculatorBySlug } from "@/lib/simpleCalculators";
import { INSURANCE_RATES_2026 } from "@/lib/taxConstants2026";
import { INSURANCE_RATES_2027 } from "@/lib/taxConstants2027";

const calc = (slug: string) => getCalculatorBySlug(slug)!;
const answers = (slug: string) => calc(slug).faqs!.map((f) => f.a).join("\n");

describe("기준금리 연 3.25%(한국은행 2026-11-26) — 전월세 전환율 상한 연 5.25%", () => {
  it("두 계산기에 옛 값이 남아 있지 않다", () => {
    for (const slug of ["deposit-equivalent", "jeonse-vs-monthly-cost"]) {
      const text = JSON.stringify(calc(slug));
      expect(text, slug).toContain("연 3.25%");
      expect(text, slug).not.toMatch(/3\.00%|5\.00%|8월 27일/);
    }
  });
  it("상한 = 기준금리 + 2%p 이고, 기본값 5%가 상한과 같다고 하지 않는다", () => {
    const c = calc("deposit-equivalent");
    expect(answers("deposit-equivalent")).toContain("연 5.25%");
    expect(c.details).toContain("상한은 연 5.25%로 이 계산기의 기본 전환율과 다릅니다");
    expect(c.fields.find((f) => f.name === "rate")!.defaultValue).toBe(5);
  });
});

describe("연도가 바뀌어도 맞는 접힌 답", () => {
  it("직원 인건비: 계산은 2027년 요율, 2026년보다 더 드는 몫은 두 해 요율의 차이와 같다", () => {
    const a = answers("employee-cost-quick");
    const load = (r: { NATIONAL_PENSION: number; HEALTH_INSURANCE: number; LONG_TERM_CARE_RATIO: number; EMPLOYMENT_INSURANCE: number }) =>
      r.NATIONAL_PENSION + r.HEALTH_INSURANCE * (1 + r.LONG_TERM_CARE_RATIO) + r.EMPLOYMENT_INSURANCE;
    const diff = load(INSURANCE_RATES_2027) - load(INSURANCE_RATES_2026);
    expect(a).toContain("이 계산기는 2027년 요율로 계산합니다.");
    // 0.3773%p × 300만원 = 11,319원
    expect(Math.round((diff * 3_000_000) / 100) * 100).toBe(11_300);
    expect(a).toContain("약 1만 1,300원을 더 냅니다");
  });
  it("부업: 원천징수 3.3% 와 2027년 지급분 2.2%, 기타소득 300만원 이하 분리과세", () => {
    const a = answers("side-business-net");
    expect(a).toContain("2027년 1월 1일 지급분부터는 2.2%");
    expect(a).toContain("300만원 이하");
  });
  it("임대 수익률: 2026년 귀속부터 고가 2주택 보증금도 과세 (소득세법 제25조)", () => {
    expect(answers("rental-yield")).toContain("2026년 귀속부터는 기준시가 12억원 초과 주택 2채");
    expect(answers("rental-yield")).toContain("전용 40㎡ 이하이면서 기준시가 2억원 이하인 주택은 빼고");
  });
});

describe("계산과 맞는 숫자, 근거 없는 통계 삭제", () => {
  it("전기료 공식의 3단계 단가는 307.3원을 반올림한 307원", () => {
    expect(calc("electricity-bill").formula).toContain("초과분 × 약 307원");
    expect(calc("electricity-bill").formula).not.toContain("308");
  });
  it("하루 500kcal 적자 = 1주 약 0.45kg, 30일 약 2kg (체지방 1kg = 7,700kcal)", () => {
    expect(((500 * 7) / 7700).toFixed(2)).toBe("0.45");
    expect(Math.round((500 * 30) / 7700)).toBe(2);
    expect(answers("daily-calorie-quick")).toContain("30일이면 15,000kcal(약 2kg)");
  });
  it("영아 1년차 평균 1,200만원 같은 출처 없는 평균이 없다", () => {
    expect(JSON.stringify(calc("baby-yearly-cost"))).not.toContain("1,200만원");
  });
});
