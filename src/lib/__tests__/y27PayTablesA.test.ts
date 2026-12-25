// 전자·배터리·IT 8개사의 직급별 연봉표 — 보도된 성과급 지급률(2024~2026년 지급)과 2025 사업보고서 평균에 맞춘 값을 고정한다(2026-12-25).
// 근거 URL 은 각 회사 레코드의 salary 위 주석에 있다. 월 기본급 = 연봉의 1/20(삼성 계열, LG 계열).
import { describe, expect, it } from "vitest";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { getSalaryGroupPeers } from "@/lib/companyContentBuilder";
import { getStaffPayByCompany } from "@/lib/salary-data/staffPay";

const LEVELS = ["entry", "junior", "senior", "lead", "executive"] as const;
const get = (id: string) => companyRepository.getById(id)!;
const totals = (id: string) => LEVELS.map((k) => (get(id).salary[k].base + (get(id).salary[k].incentive.avgAmount ?? 0)) / 10_000);
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

/** 공시 평균 근속에 해당하는 표의 추정 총액(만원) — 구간 가운데 연차(1.5·4·8·13년)를 직선으로 잇는다. 13년이 넘으면 11~15년차 값을 쓴다 */
function estimateAt(id: string, years: number): number {
  const xs = [1.5, 4, 8, 13];
  const ys = totals(id);
  if (years >= 13) return ys[3];
  const i = years < 4 ? 0 : years < 8 ? 1 : 2;
  return ys[i] + ((ys[i + 1] - ys[i]) * (years - xs[i])) / (xs[i + 1] - xs[i]);
}

const TABLES: [string, number[]][] = [
  ["samsung-sdi", [6800, 7700, 9300, 11300, 34500]],
  ["samsung-electro-mechanics", [6400, 7850, 10450, 13950, 34600]], // 임원 = 2025년 사업보고서 미등기임원 1인평균
  ["lgelectronics", [6200, 7600, 10300, 13500, 51000]],
  ["lgensol", [5750, 8000, 10700, 14000, 46200]],
  ["lg-cns", [5750, 7100, 9500, 12200, 27000]],
  ["lg-display", [5550, 6750, 8900, 11700, 27500]],
  ["posco-dx", [6900, 7500, 8400, 9550, 28300]],
  ["ncsoft", [6500, 8100, 10800, 14500, 35000]],
];

describe("직급별 연봉표 — 전자·배터리·IT 8개사", () => {
  it.each(TABLES)("%s: 다섯 단계 총액이 고정값이고 위로 갈수록 크며, 신입은 50만원 단위다", (id, expected) => {
    const t = totals(id);
    expect(t).toEqual(expected);
    for (let i = 1; i < t.length; i++) expect(t[i], LEVELS[i]).toBeGreaterThan(t[i - 1]);
    expect(t[0] % 50).toBe(0);
  });

  // [회사, 최근 3년에 지급된 성과급의 연봉 대비 %]
  const rates: [string, number][] = [
    // OPI 32·0·0(배터리), TAI 2024년 상반기~2026년 하반기 여섯 번(월 기본급 %)
    ["samsung-sdi", mean([32, 0, 0]) + (mean([75, 37.5, 0, 0, 75, 100]) * 2) / 20],
    // OPI 1·5·5.7(5~6% 인원 가중), TAI 100 · 50 · 83 · 93(75~100% 인원 가중) · 100 · 100
    ["samsung-electro-mechanics", mean([1, 5, 5.7]) + (mean([100, 50, 83, 93, 100, 100]) * 2) / 20],
    // 사업본부 인원으로 가중한 2024·2025·2026년 지급률
    ["lgelectronics", mean([450, 300, 255]) / 20],
    ["lgensol", mean([362, 50, 75]) / 20],
    ["lg-cns", mean([240, 220, 188]) / 20],
    ["lg-display", mean([0, 0, 150]) / 20],
  ];
  it.each(rates)("%s: 신입~리드 인센티브가 보도된 3년 평균 지급률(연봉의 %f%%)과 1%%포인트 안에서 같다", (id, percent) => {
    for (const k of ["entry", "junior", "senior", "lead"] as const) {
      const { base, incentive } = get(id).salary[k];
      expect(Math.abs((incentive.avgAmount! / base) * 100 - percent), k).toBeLessThan(1);
    }
  });

  it.each([
    ["samsung-sdi", 9500, 12.6],
    ["lgelectronics", 11700, 13.8],
    ["lgensol", 11200, 8.2],
    ["lg-cns", 11600, 12.9],
    ["posco-dx", 10000, 15],
    ["ncsoft", 11700, 7.5],
  ])("%s: 공시 평균 근속 연차의 추정이 공시 평균의 ±25%% 안이다", (id, avg, years) => {
    const { disclosed } = get(id);
    expect(disclosed!.avgSalaryManwon).toBe(avg);
    expect(disclosed!.avgTenureYears).toBe(years);
    expect(Math.abs(estimateAt(id, years) / avg - 1)).toBeLessThan(0.25);
  });

  it("삼성SDI 리드 기본급은 성과급이 없던 2025년의 에너지솔루션 부문 남성 평균(근속 13년)이다", () => {
    const row = getStaffPayByCompany("samsung-sdi")!;
    expect(JSON.stringify(row)).toContain("에너지솔루션");
    expect(JSON.stringify(row)).toContain("9800");
    expect(get("samsung-sdi").salary.lead.base).toBe(98_000_000);
  });

  it("LG전자 신입 기본급은 같은 쪽 직급표의 2025년 노사 합의 대졸 초임과 같다", () => {
    const c = get("lgelectronics");
    expect(c.salary.entry.base).toBe(c.careerLevels![0].steps[0].baseManwon! * 10_000);
  });

  it("엔씨 시니어 기본급은 1인 평균 300만원·3.77% 인상에서 나온 평균 기본급이다", () => {
    expect(Math.abs(300 / 0.0377 + 300 - get("ncsoft").salary.senior.base / 10_000)).toBeLessThan(50);
  });

  it("엔씨·포스코DX 는 이제 다른 회사와 기본급 다섯 개가 같지 않고, 남은 두 회사의 안내는 서로만 가리킨다", () => {
    for (const [id] of TABLES) expect(getSalaryGroupPeers(get(id)), id).toEqual([]);
    expect(getSalaryGroupPeers(get("kakaobank")).map((c) => c.id)).toEqual(["woowabros"]);
    expect(getSalaryGroupPeers(get("woowabros")).map((c) => c.id)).toEqual(["kakaobank"]);
  });

  it("LG에너지솔루션 소개 문장은 금액을 되풀이하지 않는다 — 표를 고칠 때마다 어긋나던 문장", () => {
    expect(get("lgensol").description).not.toMatch(/만원|억원/);
  });

  it("OPI·PS 복지 항목의 연 가치가 표의 시니어 기본급 × 최근 3년 평균 지급률과 같다", () => {
    const cases: [string, string, number][] = [
      ["samsung-sdi", "OPI 성과급", mean([32, 0, 0])],
      ["samsung-electro-mechanics", "OPI 성과급", mean([1, 5, 5.7])],
      ["lgensol", "성과급 PS", mean([362, 50, 75]) / 20],
    ];
    for (const [id, title, percent] of cases) {
      const value = get(id).benefits.find((b) => b.title === title)!.value!;
      expect(Math.abs(value - (get(id).salary.senior.base * percent) / 100), id).toBeLessThan(100_000);
    }
  });
});
