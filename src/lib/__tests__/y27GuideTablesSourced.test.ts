// 2026-12-25 — '추정·예상·가정'으로만 적던 가이드 표를 공시·보도 값이나 계산 예로 바꾼 자리(1인 평균 급여·근속, 자동차 비용, 국민연금, 반도체 성과급).
// 회사 평균은 회사 페이지와 같은 disclosed 값이다 — 새 사업보고서로 그 값을 바꾸면 이 표들도 함께 고친다.
import { describe, expect, it } from "vitest";
import { OPI_ACTUAL_2025 } from "@/app/calc/samsung-bonus/opiData";
import { BASIC_RATIO, PS_HISTORY } from "@/app/calc/sk-hynix-bonus/psData";
import { allCompanies } from "@/data/companies";
import { koGuides } from "@/lib/guidesContent";

const body = (slug: string) => koGuides.find((g) => g.slug === slug)!.content.replace(/\s+/g, " ");
const disclosed = (id: string) => allCompanies.find((c) => c.id === id)!.disclosed!;
const pay = (man: number) => (man >= 10_000 ? `${(man / 10_000).toFixed(2)}억` : `${man.toLocaleString("en-US")}만`);
const years = (n: number) => `${(Math.round(n * 10 + 1e-6) / 10).toFixed(1)}년`;

describe("1인 평균 급여·근속 표는 회사 페이지의 공시 값과 같다", () => {
  it.each([
    // career-change-mid-level 은 2026-12-26 직급별 연봉 통계로 새로 써 이 표가 없다(y27PayStats.test.ts 가 숫자를 지킨다)
    ["foreign-company-korea-2026", ["samsung-electronics", "naver", "kakao"]],
    ["public-sector-vs-private", ["kepco", "korail", "hyundai", "samsung-electronics"]],
  ] as const)("%s", (slug, ids) => {
    const c = body(slug);
    for (const id of ids) {
      const d = disclosed(id);
      expect(d.fiscalYear, id).toBe("2025");
      const row = c.match(new RegExp(`<tr><td><a href="/salary-db/${id}">.*?</tr>`))?.[0];
      expect(row, id).toContain(`<td>${pay(d.avgSalaryManwon)}</td>`);
      expect(row, id).toContain(`<td>${years(d.avgTenureYears!)}</td>`);
    }
    expect(c).not.toMatch(/추정|영끌/);
  });
});

describe("계산 예의 산수", () => {
  it("자동차: 원리금균등 3년 연 6%, 매도가와 인수가는 같은 3,000만원", () => {
    const r = 0.06 / 12;
    const total = Math.round(((5_000 * r) / (1 - (1 + r) ** -36)) * 36);
    expect(total).toBe(5_476);
    const c = body("auto-loan-vs-lease-2026");
    for (const v of ["약 5,476만</td><td>3,000만</td><td>약 2,476만", "3,240만 + 인수가 3천</td><td>3,000만</td><td>3,240만", "3년 약 476만"]) expect(c).toContain(v);
    expect(90 * 36).toBe(3_240);
  });

  it("국민연금: 40년 43% 기준을 가입 기간으로 나눈 값(국민연금 예상액 계산기와 같은 단순 계산)", () => {
    const c = body("national-pension-strategy-2026");
    for (const y of [10, 20, 30]) expect(c).toContain(`월 소득 300만원 × ${y}년 가입 → 월 약 ${Math.round(300 * 0.43 * (y / 40))}만원`);
  });

  it("삼성전자·SK하이닉스 비교 두 글: 연봉 1억원의 2025년분 성과급", () => {
    const ps = PS_HISTORY.find((r) => r.year === 2025)!.psRatePct!;
    const opi = OPI_ACTUAL_2025.rates.find((r) => r.id === "ds-common")!.rate;
    expect([opi * 100, (10_000 / BASIC_RATIO) * (ps / 100)]).toEqual([4_700, 14_820]);
    for (const slug of ["samsung-hynix-2026-deepdive", "samsung-vs-hynix-employee-comparison"]) {
      expect(body(slug), slug).toContain('연봉 1억원의 2025년분</td> <td class="p-3 font-bold">4,700만원</td> <td class="p-3 font-bold">1억 4,820만원</td>');
      expect(body(slug), slug).not.toMatch(/총보상 추정|10년차 가정/);
    }
  });

  it("반도체 사이클: 실적·PS 표는 psData 값이다", () => {
    const c = body("semiconductor-cycle-2026");
    for (const r of PS_HISTORY.filter((x) => x.year >= 2022)) {
      expect(c).toContain(`<td class="p-3">${r.year}</td> <td class="p-3">${r.opTril}조원</td> <td class="p-3">${r.psRatePct ? `${r.psRatePct.toLocaleString("en-US")}%` : "미지급"}</td>`);
    }
  });
});
