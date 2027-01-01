// 상장사 쪽(/salary-db/listed/[stockCode])의 신입·연차별 연봉 어림 (2026-12-26)
// - 어림식의 상수와 화면에 적은 오차가 초봉이 확인된 회사 자료(entryPayReported.ts)에서 다시 셈한 값과 같다.
// - 아직 열지 않은 상장사(src/config/newPages.ts)까지 모두 본다 — 문을 여는 날 글과 숫자를 새로 볼 일이 없게.
// - 표는 오르는 순서이고, 평균 근속 자리에서 읽으면 공시 평균에 가깝다. 제목·설명·첫 문단은 어림한 값을 어림이라고 밝힌다.
import { describe, expect, it } from "vitest";
import { entryPayReported } from "@/data/entryPayReported";
import { DART_LISTED_FACTS_YEAR, dartListedFacts } from "@/data/dart/dartListedFacts";
import { careerEstimate, ENTRY_FIT } from "@/lib/salary-data/careerEstimate";
import { DART_FISCAL_YEAR } from "@/lib/salary-data/dartRankingGuards";
import { allListedCompanies } from "@/lib/salary-data/dartLite";
import { estimateMethod, listedDescription, listedFaq, listedLead, listedTitle, listedView } from "@/lib/salary-data/listedCompanyText";

type Point = (typeof entryPayReported)[number];
function fit(points: readonly Point[]): [number, number] {
  const xs = points.map((p) => Math.log(p[2]));
  const ys = points.map((p) => Math.log(p[1]));
  const mx = xs.reduce((a, b) => a + b, 0) / xs.length;
  const my = ys.reduce((a, b) => a + b, 0) / ys.length;
  const b = xs.reduce((n, x, i) => n + (x - mx) * (ys[i] - my), 0) / xs.reduce((n, x) => n + (x - mx) ** 2, 0);
  return [my - b * mx, b];
}

const views = allListedCompanies.map(listedView);

describe("신입 연봉 어림식", () => {
  it("상수와 오차는 초봉이 확인된 회사 자료에서 나온다", () => {
    expect(entryPayReported).toHaveLength(ENTRY_FIT.companies);
    const [a, b] = fit(entryPayReported);
    expect(a).toBeCloseTo(ENTRY_FIT.a, 3);
    expect(b).toBeCloseTo(ENTRY_FIT.b, 3);
    const errors = entryPayReported.map((point) => {
      const [a1, b1] = fit(entryPayReported.filter((p) => p !== point));
      return Math.abs(Math.exp(a1 + b1 * Math.log(point[2])) / point[1] - 1);
    });
    expect(Math.round((errors.reduce((n, e) => n + e, 0) / errors.length) * 100)).toBe(ENTRY_FIT.meanErrorPct);
    expect(errors.filter((e) => e <= 0.15)).toHaveLength(ENTRY_FIT.within15);
  });

  it("출처는 모두 열 수 있는 주소와 날짜다", () => {
    for (const [id, entry, average, url, publisher, date] of entryPayReported) {
      expect(url, id).toMatch(/^https:\/\//);
      expect(publisher.length, id).toBeGreaterThan(1);
      expect(date, id).toMatch(/^202[3-6]-\d{2}(-\d{2})?$/);
      expect(entry, id).toBeLessThan(average);
    }
  });
});

describe("연차별 표", () => {
  it("거의 모든 상장사 쪽에 표가 있고, 금액은 연차를 따라 오른다", () => {
    const made = views.filter((v) => v.estimate);
    expect(made.length).toBeGreaterThan(allListedCompanies.length * 0.95);
    for (const { company: c, estimate } of made) {
      const amounts = estimate!.rows.map((row) => row.manwon);
      expect(amounts, c.nameKo).toEqual([...amounts].sort((x, y) => x - y));
      expect(new Set(amounts).size, c.nameKo).toBe(4);
      expect(amounts.every((n) => n % 100 === 0 && n >= 2_600), `${c.nameKo} ${amounts}`).toBe(true);
      expect(estimate!.entry, c.nameKo).toBeLessThan(c.avgSalaryManwon);
      expect(amounts[3] / amounts[0], c.nameKo).toBeLessThan(2.4);
    }
  });

  // 근속이 짧은데 평균이 높은 회사(증권사 등)는 경력직이 많아, 표를 평균 근속 자리에서 읽으면 공시 평균보다 낮다 — 그만큼은 허용한다
  it("근속이 5~13년인 회사는 평균 근속 자리에서 읽은 값이 공시 평균과 크게 다르지 않다", () => {
    const points = [1.5, 4, 8, 13];
    let checked = 0;
    let close = 0;
    for (const { company: c, estimate, tenureYears } of views) {
      if (!estimate || !tenureYears || tenureYears < 5 || tenureYears > 13) continue;
      const amounts = estimate.rows.map((row) => row.manwon);
      const i = Math.max(1, points.findIndex((p) => p >= tenureYears));
      const at = amounts[i - 1] + ((amounts[i] - amounts[i - 1]) * (tenureYears - points[i - 1])) / (points[i] - points[i - 1]);
      const gap = at / c.avgSalaryManwon - 1;
      expect(gap, `${c.nameKo} ${Math.round(at)} / ${c.avgSalaryManwon}`).toBeLessThan(0.09);
      expect(gap, `${c.nameKo} ${Math.round(at)} / ${c.avgSalaryManwon}`).toBeGreaterThan(-0.3);
      if (Math.abs(gap) < 0.06) close += 1;
      checked += 1;
    }
    expect(checked).toBeGreaterThan(80);
    expect(close / checked).toBeGreaterThan(0.85);
  });

  it("어림할 수 없는 회사는 표를 만들지 않는다", () => {
    const base = { avgSalaryManwon: 8_000, avgTenureYears: 9, employeeCount: 800 };
    expect(careerEstimate(base)).not.toBeNull();
    expect(careerEstimate({ ...base, employeeCount: 49 })).toBeNull();
    expect(careerEstimate({ ...base, employeeCount: 120, ksicCode: "64992" })).toBeNull();
    // 지주회사는 업종 코드가 회사 본부(715*)이거나 하던 일의 코드 그대로인 곳도 있다 — 이름으로도 가려낸다
    expect(careerEstimate({ ...base, employeeCount: 120, ksicCode: "715" })).toBeNull();
    expect(careerEstimate({ ...base, employeeCount: 120, ksicCode: "241", nameKo: "세아홀딩스" })).toBeNull();
    expect(careerEstimate({ ...base, employeeCount: 120, ksicCode: "2411", nameKo: "세아베스틸지주" })).toBeNull();
    expect(careerEstimate({ ...base, employeeCount: 524, ksicCode: "2411", nameKo: "POSCO홀딩스" })).not.toBeNull();
    expect(careerEstimate({ ...base, stockCode: "900290" })).toBeNull();
    expect(careerEstimate({ ...base, avgSalaryManwon: 2_400 })).toBeNull();
    expect(careerEstimate({ ...base, avgTenureYears: undefined })?.tenureAssumed).toBe(true);
  });
});

describe("문구", () => {
  it("제목은 회사 이름과 연봉으로 시작하고, 어림한 값 앞에는 '약'이 붙는다", () => {
    const titles = views.map(listedTitle);
    expect(new Set(titles).size).toBe(titles.length);
    for (const view of views) {
      const { company: c, estimate } = view;
      expect(listedTitle(view)).toMatch(new RegExp(`^${c.nameKo.replace(/[.*+?^${}()|[\]\\&]/g, "\\$&")} 연봉 20\\d\\d — `));
      if (!estimate) continue;
      expect(listedTitle(view), c.nameKo).toContain("신입 약 ");
      expect(listedDescription(view), c.nameKo).toContain("어림한 값");
      expect(listedDescription(view).length, c.nameKo).toBeLessThanOrEqual(155);
      expect(listedLead(view), c.nameKo).toContain("어림됩니다");
      const faq = listedFaq(view);
      expect(faq[0].question, c.nameKo).toBe(`${c.nameKo} 신입 연봉은 얼마인가요?`);
      expect(faq[0].answer).toContain("사업보고서에는 신입 초봉이 없습니다");
    }
    for (const view of views) expect([listedLead(view), ...listedFaq(view).map((f) => f.answer), ...estimateMethod(view)].join(" "), view.company.nameKo).not.toMatch(/NaN|undefined|null|Infinity/);
  });

  it("실적과 임원 보수는 같은 사업연도 사업보고서 값이다", () => {
    expect(String(DART_LISTED_FACTS_YEAR)).toBe(DART_FISCAL_YEAR);
    const corps = new Set(allListedCompanies.map((c) => c.corpCode));
    expect(Object.keys(dartListedFacts).filter((corp) => !corps.has(corp))).toEqual([]);
    expect(Object.keys(dartListedFacts).length).toBeGreaterThan(200);
    for (const [corp, [executives, results]] of Object.entries(dartListedFacts)) {
      if (executives) expect(executives[0], corp).toBeGreaterThanOrEqual(3);
      if (results) expect(results[1][0], corp).toBeGreaterThan(0);
    }
  });
});
