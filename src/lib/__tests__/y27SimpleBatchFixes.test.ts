// 2026-12-25 간이 계산기(batch1·batch2)와 /calc 목록의 사실·문구 정정 회귀 가드.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { getCalculatorBySlug } from "@/lib/simpleCalculators";
import { CALC_AFTER_ADS_BODIES } from "@/lib/simpleCalculators/afterAdsBodies";

const read = (p: string) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const calc = (slug: string) => getCalculatorBySlug(slug)!;
const daily = (def: ReturnType<typeof calc>, avgMonthly: number) =>
  def.compute({ avgMonthly, workMonths: 24 }).secondary!.find((s) => s.label === "일일 구직급여")!.value;

describe("실업급여 간편 계산기 — 하한을 상한보다 나중에 적용", () => {
  it("2027년 이직자는 하한 68,480원과 상한 70,568원(시행령 제68조, 2026-12-31 공포) 사이에서 받는다", () => {
    const def = calc("unemployment-benefit");
    expect([3_000_000, 3_350_000, 3_450_000, 6_000_000].map((pay) => daily(def, pay))).toEqual([68_480, 68_480, 69_000, 70_568]);
  });

  it("하한이 더 낮아도 60% 금액을 상·하한 사이에서 준다", async () => {
    vi.resetModules();
    vi.doMock("@/config/unemploymentBenefit", async (original) => ({
      ...(await original<typeof import("@/config/unemploymentBenefit")>()),
      unemploymentDailyLowerBound: () => 66_048,
    }));
    const { batch2Calculators } = await import("@/lib/simpleCalculators/batch2");
    const def = batch2Calculators.find((c) => c.slug === "unemployment-benefit")!;
    expect(daily(def, 3_000_000)).toBe(66_048);
    expect(daily(def, 3_350_000)).toBe(67_000);
    expect(daily(def, 6_000_000)).toBe(70_568);
    vi.doUnmock("@/config/unemploymentBenefit");
    vi.resetModules();
  });

  it("2027년 하한과 상한을 답과 유의사항에 적는다", () => {
    const def = calc("unemployment-benefit");
    expect(def.faqs!.map((f) => f.a).join("\n")).toContain("2027년 이직자는 일액이 하한 68,480원(8시간 근무 기준)에서 상한 70,568원(하한의 약 103%) 사이로");
    expect(def.caveats!.join("\n")).toContain("2027년 이직자 기준 상한 70,568원·하한 68,480원");
    // 기본값 설명의 금액 — 68,480 × 150일, × 30일
    expect(def.details).toContain("예상 총 수급액은 10,272,000원, 월 환산 수급액은 2,054,400원");
    expect(JSON.stringify(def)).not.toContain("하한이 상한");
  });
});

describe("퍼센트 계산기 본문 — 사업소득 원천징수세율(소득세법 제129조·부칙 제16조)", () => {
  it("2026년 지급분 3.3%와 2027년 지급분 2.2%를 함께 적는다", () => {
    const body = CALC_AFTER_ADS_BODIES["percent-of"];
    for (const text of [body.details, body.faqs[1].a]) {
      expect(text).toContain("33,000원");
      expect(text).toContain("22,000원");
      expect(text).toContain("2027년 1월 1일 지급분부터");
      expect(text).toContain("의료보건 용역");
    }
    const compute = calc("percent-of").compute;
    const fields = calc("percent-of").fields.map((f) => f.name);
    expect(Math.round(compute({ [fields[0]]: 1_000_000, [fields[1]]: 2.2 }).primary.value)).toBe(22_000);
  });
});

describe("결과 이름과 메모", () => {
  it("종부세 보조 값은 과세표준이고 공제 기준 연도를 적는다", () => {
    const out = calc("comprehensive-property-tax-quick").compute({ value: 1_500_000_000 });
    expect(out.secondary![0]).toMatchObject({ label: "과세표준", value: 180_000_000 });
    expect(out.note).toContain("2026년 1주택자 12억 공제");
  });

  it("입력과 상관없는 숫자나 투자 상품을 권하는 메모가 없다", () => {
    for (const slug of ["etf-fee-impact", "inflation-impact-quick", "jeonse-vs-monthly-cost"]) {
      const def = calc(slug);
      const out = def.compute(Object.fromEntries(def.fields.map((f) => [f.name, f.defaultValue])));
      expect(out.note, slug).toBeTruthy();
      expect(out.note, slug).not.toMatch(/ETF|1\.2%p|30년|필수/);
    }
  });

});

describe("/calc 목록 문구", () => {
  const src = read("src/app/calc/page.tsx");
  it("운영자용 낱말과 끝난 제도처럼 읽히는 말이 없다", () => {
    const seasons = [...src.matchAll(/^\s*season: "([^"]+)"/gm)].map((m) => m[1]);
    expect(seasons.length).toBeGreaterThan(20);
    for (const s of seasons) expect(s).not.toMatch(/피크|막차|뉴스|이슈|핵심/);
    expect(read("src/app/calc/2026-year/page.tsx")).not.toContain("Mung");
  });
});
