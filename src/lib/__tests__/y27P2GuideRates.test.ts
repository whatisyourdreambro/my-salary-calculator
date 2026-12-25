// 2027년 요율 전환판 — 가이드·Q&A·용어 사전에 손으로 적은 금액이 2027년 요율로 계산한 값과 같은지 본다.
// 고용보험 요율이나 구직급여 상한이 새로 공포되면 이 시험이 먼저 실패해 고칠 글을 알려 준다.
import { describe, expect, it } from "vitest";
import { MINIMUM_WAGE_2027 } from "@/config/minimumWage";
import { glossaryData } from "@/data/glossaryData";
import { qnaData } from "@/data/qnaData";
import { koGuides } from "@/lib/guidesContent";
import { calculateSalary2026 } from "@/lib/TaxLogic";
import { INSURANCE_RATES_2027 } from "@/lib/taxConstants2027";

const won = (n: number) => n.toLocaleString("en-US");
const body = (slug: string) => {
  const g = koGuides.find((x) => x.slug === slug);
  if (!g) throw new Error(`가이드 없음: ${slug}`);
  return g.content;
};
const plain = (slug: string) => body(slug).replace(/<[^>]+>/g, "");
const net = (annual: number, nonTaxable = 200_000, dependents = 1) =>
  calculateSalary2026(annual, nonTaxable, dependents, 0, INSURANCE_RATES_2027).netPay;
const man = (n: number) => Math.round(n / 10_000);

describe("2027년 요율로 다시 계산한 가이드 금액", () => {
  it("연봉 실수령액표 10줄의 실수령·공제·공제율", () => {
    const rows = [...body("salary-guide-2026").matchAll(
      /<tr><td>(?:<strong>)?([^<]+?)만?원(?:<\/strong>)?<\/td><td>(?:<strong>)?약 (\d+)만원 \(([\d,]+)원\)(?:<\/strong>)?<\/td><td>([\d,]+)원<\/td><td>([\d.]+)%<\/td><\/tr>/g,
    )];
    expect(rows).toHaveLength(10);
    const salaries = [3000, 4000, 5000, 6000, 7000, 8000, 9000, 10_000, 12_000, 15_000].map((m) => m * 10_000);
    rows.forEach(([, , manwon, exact, deducted, pct], i) => {
      const expected = net(salaries[i]);
      const deduction = salaries[i] / 12 - expected;
      expect(exact).toBe(won(expected));
      expect(Number(manwon)).toBe(man(expected));
      expect(Math.abs(Number(deducted.replace(/,/g, "")) - deduction)).toBeLessThan(10);
      expect(Math.abs(Number(pct) - (deduction / (salaries[i] / 12)) * 100)).toBeLessThan(0.06);
    });
    expect(plain("salary-guide-2026")).toContain("월 329,500원에서 멈춥니다");
    expect(plain("nekarakubae-salary-truth")).toContain(`${won(net(100_000_000))}원`);
  });

  it("상여금 500만원의 실수령 증가분, 임금피크제 감액표", () => {
    const gain = (net(55_000_000) - net(50_000_000)) * 12;
    expect(plain("bonus-tax-rate")).toContain(`실수령 증가분: 약 ${man(gain)}만원`);
    expect(plain("bonus-tax-rate")).toContain(`공제된 금액: 약 ${man(5_000_000 - gain)}만원`);
    const base = net(80_000_000, 0);
    for (const [salary, cut] of [[72, "8.3"], [64, "17.1"], [56, "26.5"], [48, "35.9"]] as const) {
      const value = net(salary * 1_000_000, 0);
      expect(body("salary-peak-system")).toContain(`<td>약 ${man(value)}만원</td><td>약 ${cut}%</td>`);
      expect((1 - value / base) * 100).toBeCloseTo(Number(cut), 0);
    }
  });

  it("최저임금 글의 환산액과 알바 예시", () => {
    const text = plain("minimum-wage-2026");
    const { hourly } = MINIMUM_WAGE_2027;
    expect(text).toContain(`하루 8시간 일급은 ${won(hourly * 8)}원`);
    expect(text).toContain(`${won(hourly * 209 * 12)}원(연봉 환산)`);
    expect(text).toContain(`2027년 기준 ${won(hourly * 0.9)}원`);
    expect(Math.round((hourly * 24 * 209) / 48 / 1000)).toBe(1118);
    expect(Math.round((hourly * 10 * 209) / 48 / 1000)).toBe(466);
    expect(text).toContain("월급 약 111만 8,000원");
    expect(text).toContain("월급 약 46만 6,000원");
  });

  it("4대보험 글의 월급별 공제액과 합계", () => {
    const text = body("four-major-insurance-complete");
    const r = INSURANCE_RATES_2027;
    const fixed = (n: number) => `${Math.round(n / 1000) / 10}만원`;
    for (const pay of [2_000_000, 3_000_000, 4_000_000, 5_000_000]) {
      const health = pay * r.HEALTH_INSURANCE * (1 + r.LONG_TERM_CARE_RATIO);
      const total = pay * (r.NATIONAL_PENSION + r.EMPLOYMENT_INSURANCE) + health;
      expect(text).toContain(`<td class="p-2 text-right">${fixed(pay * r.NATIONAL_PENSION)}</td><td class="p-2 text-right">${fixed(health)}</td><td class="p-2 text-right">${fixed(pay * r.EMPLOYMENT_INSURANCE)}</td><td class="p-2 text-right font-bold">${fixed(total)}</td>`);
    }
  });
});

describe("2027년 요율로 다시 계산한 Q&A·용어 사전", () => {
  it("연봉 1억원의 실수령 범위와 연간 공제", () => {
    const item = qnaData.find((q) => q.question.startsWith("연봉 1억을 넘으면"))!;
    const [one, four] = [net(100_000_000), net(100_000_000, 200_000, 4)];
    expect(item.answer.conclusion).toContain(`약 ${man(one)}만~${man(four)}만원`);
    expect(item.answer.details.join("\n")).toContain("연 약 1,890~2,190만원 공제");
    expect(man(100_000_000 - four * 12)).toBeGreaterThanOrEqual(1_885);
    expect(man(100_000_000 - one * 12)).toBeLessThanOrEqual(2_190);
  });

  it("용어 사전에 2026년 요율·최저시급이 남아 있지 않다", () => {
    const text = JSON.stringify(glossaryData);
    for (const old of ["4.75%", "13.14%", "10,320원", "2,156,880원", "66,048원", "142,500원", "9,288원", "(3.3%)"]) {
      expect(text, old).not.toContain(old);
    }
    expect(Math.floor((3_000_000 * INSURANCE_RATES_2027.HEALTH_INSURANCE * INSURANCE_RATES_2027.LONG_TERM_CARE_RATIO) / 10) * 10).toBe(14_990);
  });
});
