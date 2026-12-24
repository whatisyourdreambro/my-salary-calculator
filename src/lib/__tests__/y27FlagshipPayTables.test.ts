// 삼성전자·SK하이닉스 직급별 연봉표 — 한 쪽 안의 두 표(요약 5단계와 CL 직급표)와 공시 평균이 서로 어긋나지 않게 고정한다(2026-12-25).
// 종전에는 삼성전자 요약이 신입 5,600만원, 직급표가 7,200만원이었고, 근속 13.7년 공시 평균 1억5,800만원에 요약의 11~15년차가 1억1,200만원이었다.
import { describe, expect, it } from "vitest";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { getOverallRank } from "@/lib/companyContentBuilder";

const get = (id: string) => companyRepository.getById(id)!;
const total = (l: { base: number; incentive: { avgAmount?: number } }) => (l.base + (l.incentive.avgAmount ?? 0)) / 10_000;

describe("삼성전자·SK하이닉스 직급별 연봉표", () => {
  it.each(["samsung-electronics", "sk-hynix"])("%s: 신입 금액이 직급표의 대졸 신입 행과 같다", (id) => {
    const c = get(id);
    const row = c.careerLevels!.flatMap((g) => g.steps).find((s) => /CL2 \(1~2년차\)/.test(s.label))!;
    expect(row.baseManwon! * 10_000).toBe(c.salary.entry.base);
    expect(row.totalManwon).toBe(total(c.salary.entry));
  });

  it.each([
    ["samsung-electronics", 15800, 13.7],
    ["sk-hynix", 18500, 13.4],
  ])("%s: 11~15년차 추정이 공시 평균(근속 13년대)의 85~110% 안이다", (id, disclosed, tenure) => {
    const c = get(id);
    expect(c.disclosed!.avgSalaryManwon).toBe(disclosed);
    expect(c.disclosed!.avgTenureYears).toBe(tenure);
    const ratio = total(c.salary.lead) / disclosed;
    expect(ratio).toBeGreaterThan(0.85);
    expect(ratio).toBeLessThan(1.1);
  });

  it("직급이 오를수록 금액이 커지고, SK하이닉스 총액은 기본 연봉 × 1.877(최근 3년 PS·PI 평균) 안팎이다", () => {
    for (const id of ["samsung-electronics", "sk-hynix"]) {
      const { entry, junior, senior, lead, executive } = get(id).salary;
      const totals = [entry, junior, senior, lead, executive].map(total);
      expect([...totals].sort((a, b) => a - b), id).toEqual(totals);
    }
    const ps = (0 + 1500 + 2964) / 3;
    const pi = (50 + 150 * 5) / 3;
    const factor = 1 + (ps + pi) / 20 / 100;
    expect(factor).toBeCloseTo(1.877, 2);
    for (const s of get("sk-hynix").careerLevels!.flatMap((g) => g.steps)) {
      expect(Math.abs(s.totalManwon! / s.baseManwon! / factor - 1), s.label).toBeLessThan(0.02);
    }
  });

  it("두 회사 모두 국내 순위가 상위 20% 안이다", () => {
    for (const id of ["samsung-electronics", "sk-hynix"]) expect(getOverallRank(get(id))!.topPercent, id).toBeLessThanOrEqual(20);
  });
});
