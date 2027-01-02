// 건설·자동차·조선 12개사의 직급별 연봉표 — 보도된 성과급 지급, 회사 보고서의 관리직 평균, 2025 사업보고서 부문별 평균에 맞춘 값을 고정한다(2026-12-25).
// 근거 URL 은 각 회사 레코드의 salary 위 주석에 있다.
import { describe, expect, it } from "vitest";
import { allCompanies } from "@/data/companies";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { getSalaryGroupPeers } from "@/lib/companyContentBuilder";
import { dartStaff } from "@/data/dart/dartStaff";
import { corpCodeMap } from "@/data/dart/corpCodeMap";
import { industriesData } from "@/data/industriesData";
import { jobsData } from "@/data/jobsData";

const LEVELS = ["entry", "junior", "senior", "lead", "executive"] as const;
const get = (id: string) => companyRepository.getById(id)!;
const totals = (id: string) => LEVELS.map((k) => (get(id).salary[k].base + (get(id).salary[k].incentive.avgAmount ?? 0)) / 10_000);
const incentive = (id: string, k: (typeof LEVELS)[number]) => get(id).salary[k].incentive.avgAmount! / 10_000;
const base = (id: string, k: (typeof LEVELS)[number]) => get(id).salary[k].base / 10_000;
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

const TABLES: [string, number[]][] = [
  ["hyundai", [8800, 10000, 12400, 15500, 56300]],
  ["kia", [9000, 10200, 12300, 15500, 44600]],
  ["hyundai-mobis", [8900, 10100, 12200, 14600, 45400]],
  ["hd-hyundai-heavy", [7500, 9100, 11400, 13500, 42341]], // 2027-01-02: 763% 지급을 평균에 넣어 7000·8500·10600 에서 올림
  ["samsung-heavy", [6800, 8400, 10750, 13900, 26300]],
  ["hyundai-enc", [6250, 7700, 9950, 12400, 34800]],
  ["hyundai-engineering", [5800, 7050, 9200, 11800, 27500]],
  ["hdc-hyundai", [5350, 6600, 8600, 10950, 18600]],
  ["daewoo-enc", [5400, 6600, 8600, 10900, 21400]],
  ["gs-enc", [6400, 7200, 8500, 10100, 56454]],
  ["dl-enc", [5350, 6700, 8500, 10100, 32500]],
  ["posco-enc", [6500, 7300, 8650, 10250, 56000]],
];

/** 2025 사업보고서 부문별 남성 평균 급여를 인원으로 가중한 값 [만원, 근속(년)] */
function menAverage(id: string): [number, number] {
  const code = (corpCodeMap as Record<string, { corpCode: string }>)[id].corpCode;
  const [, , ...segments] = dartStaff[code];
  const men = segments.map((s) => s[1]).filter((m): m is NonNullable<typeof m> => m !== null);
  const people = men.reduce((n, m) => n + m[0], 0);
  return [men.reduce((n, m) => n + m[0] * m[2]!, 0) / people, men.reduce((n, m) => n + m[0] * m[1]!, 0) / people];
}

// 포스코이앤씨 2023·2024 사업보고서의 부문별 남성 [인원, 근속, 평균 급여(만원)]을 인원으로 가중한 값
const weigh = (rows: [number, number, number][]): [number, number] => {
  const people = rows.reduce((n, r) => n + r[0], 0);
  return [rows.reduce((n, r) => n + r[0] * r[2], 0) / people, rows.reduce((n, r) => n + r[0] * r[1], 0) / people];
};
const POSCO_ENC_MEN = [
  weigh([[1778, 13.6, 9800], [1024, 14.3, 10600], [1615, 13.3, 11500], [1113, 12.9, 11500]]),
  weigh([[1830, 13.8, 10200], [943, 14.8, 10600], [1347, 13.6, 11300], [1102, 13.2, 11200]]),
];

describe("직급별 연봉표 — 건설·자동차·조선 12개사", () => {
  it.each(TABLES)("%s: 다섯 단계 총액이 고정값이고 위로 갈수록 크며, 신입은 50만원 단위다", (id, expected) => {
    const t = totals(id);
    expect(t).toEqual(expected);
    for (let i = 1; i < t.length; i++) expect(t[i], LEVELS[i]).toBeGreaterThan(t[i - 1]);
    expect(t[0] % 50).toBe(0);
    expect(allCompanies.find((c) => c.id === id)!.lastUpdated).toBe(id === "hd-hyundai-heavy" ? "2027-01-02" : "2026-12-25"); // 데이터 날짜(화면 날짜는 요율 전환일이 하한)
  });

  // [회사, 정액 평균, 주식 평균, 상품권·포인트 평균] (만원) — 정률은 세 회사 모두 500·450·400%
  it.each([
    ["hyundai", mean([1800, 1580, 1270]), (25 * 25.25 + 15 * 25.5) / 2, 30],
    ["kia", mean([1780, 1580, 1270]), 47 * 9.9, 30],
    ["hyundai-mobis", mean([1520, 1420, 1320]), (17 * 29.85 + 8 * 35.7) / 2, 25],
  ] as [string, number, number, number][])("%s: 신입~10년차 성과급이 2024~2026년 노사 합의의 평균과 100만원 안에서 같다", (id, fixed, shares, points) => {
    for (const k of ["entry", "junior", "senior"] as const) {
      const hundred = base(id, k) / (k === "entry" ? 4865 / 240 : 5665 / 270); // MTN 2022-07-14
      expect(Math.abs(hundred * 4.5 + fixed + shares + points - incentive(id, k)), k).toBeLessThan(100);
    }
    expect(get(id).salary.entry.incentive.max).toBeGreaterThan((incentive(id, "entry") / base(id, "entry")) * 100);
  });

  it("기아·모비스 리드 기본급은 회사 보고서의 관리직 평균 기본급 안팎이고, 현대차 리드 총액은 책임급 남녀 평균 사이다", () => {
    // 기아 2023년 남 10,033 + 2024~2026년 월 인상액 31만2,000원 × 12
    expect(Math.abs(base("kia", "lead") - (10033 + 31.2 * 12))).toBeLessThan(100);
    // 모비스 2025년 책임급 이상 남 10,600 · 여 9,800
    expect(base("hyundai-mobis", "lead")).toBeGreaterThan(9800);
    expect(base("hyundai-mobis", "lead")).toBeLessThan(10600);
    // 현대차 2025년 책임급 평균 총급여 남 16,255 · 여 14,252
    expect(totals("hyundai")[3]).toBeGreaterThan(14252);
    expect(totals("hyundai")[3]).toBeLessThan(16255);
  });

  it("HD현대중공업 신입~10년차 성과급 = 2024~2026년 지급률 평균(고정연봉의 1/28 기준)과 일시금 평균", () => {
    // 2026년 = 타결 일시금 200% + 12월 31일 성과급 763%(디지털데일리 2026-12-30)
    const rate = mean([377, 738, 963]) / 100;
    const lump = mean([470, 640, 1180]);
    for (const k of ["entry", "junior", "senior"] as const) {
      expect(Math.abs((base("hd-hyundai-heavy", k) / 28) * rate + lump - incentive("hd-hyundai-heavy", k)), k).toBeLessThan(50);
    }
  });

  it("삼성중공업 6~15년차 성과급은 연봉의 12.6%(지급률 평균)에 타결 격려금 평균을 더한 값이다", () => {
    for (const k of ["senior", "lead"] as const) {
      expect(Math.abs(base("samsung-heavy", k) * 0.126 + mean([520, 700]) - incentive("samsung-heavy", k)), k).toBeLessThan(50);
    }
  });

  // [회사, 연봉 대비 %, 정액(만원)]
  it.each([
    ["hyundai-enc", mean([16.5, 7.8]), 75],
    ["hyundai-engineering", mean([0, mean([5.5, 9.7, 8.5, 7.9])]), 75],
    ["hdc-hyundai", mean([0, 0, 50]) / 12, 0],
    ["daewoo-enc", 0, 100],
  ] as [string, number, number][])("%s: 신입~리드 성과급이 보도된 지급의 평균과 30만원 안에서 같다", (id, percent, fixed) => {
    for (const k of ["entry", "junior", "senior", "lead"] as const) {
      expect(Math.abs((base(id, k) * percent) / 100 + fixed - incentive(id, k)), k).toBeLessThan(30);
    }
  });

  it("포스코이앤씨는 성과금을 줄인 2025년 한 해가 아니라 2023~2025년 남성 평균의 평균을 쓴다", () => {
    const [avg2025] = menAverage("posco-enc");
    expect(avg2025).toBeLessThan(POSCO_ENC_MEN[0][0] * 0.95);
    expect(mean([...POSCO_ENC_MEN.map((x) => x[0]), avg2025])).toBeCloseTo(10555, -1);
  });

  it("DL이앤씨: 신입 기본급은 회사 보고서의 최저임금 1.7~1.8배, 3~5년차는 대리·사원 평균(남 6,700만·여 6,300만원) 안", () => {
    const minimum2025 = (10_030 * 209 * 12) / 10_000;
    expect(base("dl-enc", "entry")).toBeGreaterThan(minimum2025 * 1.7);
    expect(base("dl-enc", "entry")).toBeLessThan(minimum2025 * 1.8);
    expect(totals("dl-enc")[1]).toBeGreaterThanOrEqual(6300);
    expect(totals("dl-enc")[1]).toBeLessThanOrEqual(6700);
  });

  it.each(["gs-enc", "posco-enc"])("%s: 신입 총액과 사업보고서 남성 평균(근속 14~16년)을 이은 선 위에 있다", (id) => {
    const latest = menAverage(id);
    const years = id === "posco-enc" ? [...POSCO_ENC_MEN, latest] : [latest];
    const [avg, tenure] = [mean(years.map((x) => x[0])), mean(years.map((x) => x[1]))];
    const t = totals(id);
    const at = (years: number) => t[0] + ((avg - t[0]) * (years - 1.5)) / (tenure - 1.5);
    for (const [i, years] of [[1, 4], [2, 8], [3, 13]] as const) expect(Math.abs(t[i] - at(years)), LEVELS[i]).toBeLessThan(30);
  });

  it("건설사 여섯 곳의 11~15년차 총액은 공시 평균(근속 10.9~16.5년)의 1.25배를 넘지 않는다", () => {
    for (const id of ["hyundai-enc", "hdc-hyundai", "daewoo-enc", "gs-enc", "dl-enc", "posco-enc"]) {
      expect(totals(id)[3] / get(id).disclosed!.avgSalaryManwon, id).toBeLessThan(1.25);
    }
  });

  it("기본급 다섯 개가 다른 회사와 똑같은 곳은 없다", () => {
    // 현대차·삼성바이오로직스, HD현대중공업·한국타이어는 추정 기본급이 우연히 같았다 — 회사 보고서의 책임급·관리직 평균에 맞춰 갈라졌다(2026-12-25)
    for (const [id] of TABLES) expect(getSalaryGroupPeers(get(id)), id).toEqual([]);
  });

  it("업종·직업 문답의 현대차·기아 신입 금액(9,000만원 안팎)이 두 회사 표와 5% 안에서 맞는다", () => {
    expect(JSON.stringify(industriesData)).toContain("현대차·기아 신입 엔지니어 영끌 연봉은 약 9,000만원이며");
    // 건설 문답은 성과급을 뺀 기본급이라고 적는다(두 회사 표의 신입 총액은 6,000만~7,000만원대)
    expect(JSON.stringify(industriesData)).toContain("대형 건설사(현대건설·삼성물산) 신입 기본급은 5,000만원대이며");
    for (const id of ["hyundai-enc", "samsung-cnt"]) expect(Math.floor(base(id, "entry") / 1000), id).toBe(5);
    expect(JSON.stringify(jobsData)).toContain("성과급을 더하면 9,000만원 안팎입니다");
    for (const id of ["hyundai", "kia"]) expect(Math.abs(totals(id)[0] / 9000 - 1), id).toBeLessThan(0.05);
  });
});
