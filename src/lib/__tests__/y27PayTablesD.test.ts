// 유통·식품·방송·바이오·운송·소재·회계 34곳 가운데 바로잡은 6개사의 직급별 연봉표와 근로복지공단 공시 초임을 고정한다(2026-12-25).
// 근거 URL 은 각 회사 레코드의 salary 위 주석에 있다. 월 기본급 = 연봉의 1/20(삼성·LG 계열).
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import CompanyNarrative from "@/components/CompanyNarrative";
import { companySalaryTableRow, getOfficialEntryPay } from "@/data/publicEntryPay";
import { getSalaryGroupPeers } from "@/lib/companyContentBuilder";
import { allCompanies } from "@/data/companies";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { getStaffPayByCompany } from "@/lib/salary-data/staffPay";
import { CompanyComparator } from "@/lib/versusEngine";

const LEVELS = ["entry", "junior", "senior", "lead", "executive"] as const;
const RANKS = ["entry", "junior", "senior", "lead"] as const;
const get = (id: string) => companyRepository.getById(id)!;
const totals = (id: string) => LEVELS.map((k) => (get(id).salary[k].base + (get(id).salary[k].incentive.avgAmount ?? 0)) / 10_000);
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const text = (id: string) =>
  renderToStaticMarkup(createElement(CompanyNarrative, { company: get(id) })).replace(/<[^>]+>/g, "").replace(/\s+/g, " ");

/** 근속 연차에 해당하는 표의 추정 총액(만원) — 구간 가운데 연차(1.5·4·8·13년)를 직선으로 잇고, 13년이 넘으면 11~15년차 값을 쓴다 */
function estimateAt(id: string, years: number): number {
  const xs = [1.5, 4, 8, 13];
  const ys = totals(id);
  if (years >= 13) return ys[3];
  const i = years < 4 ? 0 : years < 8 ? 1 : 2;
  return ys[i] + ((ys[i + 1] - ys[i]) * (years - xs[i])) / (xs[i + 1] - xs[i]);
}

const TABLES: [string, number[]][] = [
  ["lg-chem", [5800, 7000, 8900, 11250, 36300]],
  ["sk-on", [6150, 7500, 10050, 13350, 34200]],
  ["sk-bioscience", [6000, 7300, 9700, 12700, 26200]],
  ["samsung-biologics", [8750, 10300, 13500, 17450, 52400]],
  ["hd-hyundai-oilbank", [7250, 8850, 11850, 15600, 33700]],
  ["lotte-mart", [5050, 5800, 7700, 10200, 20000]],
];

describe("직급별 연봉표 — 바이오·소재·에너지·유통 6개사", () => {
  it.each(TABLES)("%s: 다섯 단계 총액이 고정값이고 위로 갈수록 크며, 신입은 50만원 단위다", (id, expected) => {
    const t = totals(id);
    expect(t).toEqual(expected);
    for (let i = 1; i < t.length; i++) expect(t[i], LEVELS[i]).toBeGreaterThan(t[i - 1]);
    expect(t[0] % 50).toBe(0);
    expect(allCompanies.find((c) => c.id === id)!.lastUpdated).toBe("2026-12-25"); // 데이터 날짜(화면 날짜는 요율 전환일이 하한)
  });

  // LG화학 부문 인원(2025 사업보고서): 석유화학 5,800 · 첨단소재 3,462 · 생명과학 1,834
  const lgChem = (petro: number, materials: number, life: number) =>
    (petro * 5800 + materials * 3462 + life * 1834) / (5800 + 3462 + 1834);
  // [회사, 최근 3년에 지급된 성과급의 연봉 대비 %]
  const rates: [string, number][] = [
    // 경영성과급 2024·2025(석유화학 150만원 = 월 기본급 400만원의 37.5%)·2026년 + 고정 PI 200%
    ["lg-chem", (mean([lgChem(46, 130, 230), lgChem(37.5, 175, 188), 0]) + 200) / 20],
    // PS 는 세 해 모두 0%, 단기성과급(STI)은 2025년 7월 연봉의 8% 하나만 보도됐다
    ["sk-on", mean([0, 0 + 8, 0])],
    // OPI 50·50·50, TAI 는 2024년 100·100%, 2025년 100·50%(한 해 두 번)
    ["samsung-biologics", mean([50, 50, 50]) + (mean([100, 100, 100, 50]) * 2) / 20],
    // 기본급 664.37% = 연봉의 30%, 265% = 12%, 472% 는 같은 비율로
    ["hd-hyundai-oilbank", mean([30, 12, (472 * 30) / 664.37])],
  ];
  it.each(rates)("%s: 신입~리드 인센티브가 보도된 3년 평균 지급률(연봉의 %f%%)과 1%%포인트 안에서 같다", (id, percent) => {
    for (const k of RANKS) {
      const { base, incentive } = get(id).salary[k];
      expect(Math.abs((incentive.avgAmount! / base) * 100 - percent), k).toBeLessThan(1);
    }
  });

  it.each([
    ["lg-chem", 10700, 14],
    ["sk-on", 9400, 7.31],
    ["sk-bioscience", 6800, 4.5],
    ["samsung-biologics", 11400, 5.3],
    ["hd-hyundai-oilbank", 13400, 14.4],
  ])("%s: 공시 평균 근속 연차의 추정이 공시 평균의 ±25%% 안이다", (id, avg, years) => {
    expect(Math.abs(estimateAt(id, years) / avg - 1)).toBeLessThan(0.25);
  });

  it("LG화학 신입 기본급은 같은 쪽 직급표의 대졸 초임이고, 근속 11.8년 추정은 공통부문 평균과 같다", () => {
    const c = get("lg-chem");
    expect(c.salary.entry.base).toBe(c.careerLevels![0].steps[0].baseManwon! * 10_000);
    const staff = JSON.stringify(getStaffPayByCompany("lg-chem"));
    expect(staff).toContain("공통부문");
    const common = (1216 * 11400 + 557 * 9100) / (1216 + 557);
    expect(Math.abs(estimateAt("lg-chem", 11.8) / common - 1)).toBeLessThan(0.01);
  });

  it("신입 추정이 임원까지 넣은 공시 평균보다 높지 않다 — SK바이오사이언스", () => {
    expect(totals("sk-bioscience")[0]).toBeLessThan(get("sk-bioscience").disclosed!.avgSalaryManwon);
  });

  it("삼성바이오로직스 인센티브 범위는 OPI 상한 50%와 TAI 상한(월 기본급 100% × 2회 = 연봉의 10%)이다", () => {
    for (const k of RANKS) expect(get("samsung-biologics").salary[k].incentive.max, k).toBe(50 + 200 / 20);
  });

  it("롯데마트 신입 기본급은 최저임금(2025년 월 209만6,270원)의 185%다", () => {
    expect(Math.abs(2_096_270 * 1.85 * 12 - get("lotte-mart").salary.entry.base)).toBeLessThan(100_000);
  });

  it("기본급 다섯 개가 다른 회사와 똑같은 곳은 없다", () => {
    // 삼성바이오로직스와 같던 현대차는 책임급 평균 기본급에 맞춰 갈라졌다(2026-12-25)
    for (const id of ["lg-chem", "sk-on", "sk-bioscience", "samsung-biologics", "hd-hyundai-oilbank", "lotte-mart"]) {
      expect(getSalaryGroupPeers(get(id)), id).toEqual([]);
    }
  });
});

describe("인센티브를 0 으로 비워 둔 회사", () => {
  it("SK바이오사이언스: 본문은 '평균 0만원' 대신 지급률 보도가 없다고 적고, 복지에도 금액을 붙이지 않는다", () => {
    expect(text("sk-bioscience")).toContain("인센티브는 지급률 보도가 없습니다.");
    expect(text("sk-bioscience")).not.toMatch(/평균 0만원|지급이 없/);
    expect(get("sk-bioscience").benefits.find((b) => b.title === "성과 인센티브")!.value).toBe(0);
  });

  it("신입~리드 평균이 0 이고 목표 비율이 있는 회사는 SK바이오사이언스뿐이다", () => {
    const blank = companyRepository.getAll().filter((c) => RANKS.some((k) => c.salary[k].incentive.target > 0 && c.salary[k].incentive.avgAmount === 0));
    expect(blank.map((c) => c.id)).toEqual(["sk-bioscience"]);
  });

  it("다른 회사의 인센티브 문장은 그대로다", () => {
    expect(text("sk-on")).toContain("인센티브는 신입 평균 150만원, 시니어 평균 250만원으로 추정됩니다.");
    expect(text("lg-chem")).toContain("인센티브는 신입 평균 700만원, 시니어 평균 1,050만원으로 추정됩니다.");
  });

  it("연봉 대결은 0 을 '값 없음'으로 읽어 목표 30%를 더하지 않는다", () => {
    const { totalComp } = CompanyComparator.compare(get("sk-bioscience"), get("samsung-biologics")).metrics;
    expect(totalComp).toMatchObject({ a: 60_000_000, b: 87_500_000 });
  });
});

describe("근로복지공단 — 알리오 2025년 결산 신입사원 초임", () => {
  it("공시 표의 네 항목을 더하면 합계이고, 표의 신입 행이 그 값이다", () => {
    const pay = getOfficialEntryPay({ id: "kcomwel" })!;
    expect(pay).toMatchObject({ apbaId: "C0035", submittedOn: "2026-04-06", fiscalYear: "2025", bonusWon: 0, budgetWon: 37_742_000 });
    expect((26_200 + 6_712 + 3_176 + 550) * 1000).toBe(pay.totalWon);
    expect(pay.baseWon).toBe(26_200_000);
    expect(companySalaryTableRow(get("kcomwel"), "entry").total).toBe(36_638_000);
    // 성과급까지 받는 2년차 추정 — 순위·비교에 쓴다. 제목과 요약 카드는 공시 초임이다(y27Top5PublicFacts.test.ts)
    expect(totals("kcomwel")[0]).toBe(4100);
  });
});
