// 사업·해외·기타 세금 보강(supplements-2026-12-h)의 예시 숫자를 사이트 상수로 다시 계산해 본다(2026-12-25 검산).
// 보험료·세율 상수가 바뀌거나 글의 숫자만 바뀌면 여기서 걸린다. 금액 단위는 만원.
import { describe, expect, it } from "vitest";
import { annualTax2026 } from "@/lib/guides/bonusNetFigures2026";
import { FOREIGN_FLAT_RATE } from "@/lib/englishCalculators";
import {
  EMPLOYER_ONLY_RATES_2026,
  INSURANCE_RATES_2026 as R,
  PENSION_BASE_2026,
  calcIncomeTax2026,
  earnedIncomeDeduction2026,
  earnedIncomeTaxCredit2026,
} from "@/lib/taxConstants2026";
import { guideSupplements202612H as H } from "@/lib/guides/supplements-2026-12-h";

const M = 10_000;
const man = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}만원`;
const tax = (gross: number) => (annualTax2026(gross * M).decidedTax * 1.1) / M;
const has = (slug: string, ...texts: string[]) => {
  for (const s of texts) expect(H[slug], `${slug}: ${s}`).toContain(s);
};

/** 근로자 건강·장기요양 요율 (회사 몫도 같다) */
const HEALTH = R.HEALTH_INSURANCE * (1 + R.LONG_TERM_CARE_RATIO);

describe("외국인 단일세율 — 회사가 낸 건강·고용보험료도 소득이다", () => {
  // 국세청 2026-01-07 외국인 근로자 연말정산 자료: 단일세율이면 회사 부담 건강보험료·고용보험료가 비과세되지 않는다.
  const base = 1 + HEALTH + R.EMPLOYMENT_INSURANCE + EMPLOYER_ONLY_RATES_2026.EMPLOYMENT_STABILITY_UNDER_150;
  const flat = (pay: number, year: 2026 | 2027) => pay * base * FOREIGN_FLAT_RATE[year] * 1.1;

  it("표의 단일세율 금액", () => {
    expect(((base - 1) * 100).toFixed(1)).toBe("5.2");
    for (const pay of [10_000, 15_000, 20_000, 30_000]) has("foreign-flat-tax-19-2026", `<td>${man(flat(pay, 2026))}, ${man(flat(pay, 2027))}</td>`);
  });

  it("연봉 2억원은 2026년에는 단일세율이, 2027년에는 일반 세율이 적다", () => {
    expect(tax(20_000) - flat(20_000, 2026)).toBeCloseTo(411, 0);
    expect(flat(20_000, 2027)).toBeGreaterThan(tax(20_000));
    has("foreign-flat-tax-19-2026", "약 411만원");
    has("foreign-flat-tax-19-2026", `${man(10_000 * FOREIGN_FLAT_RATE[2026] * 1.1)}보다 약 ${man(flat(10_000, 2026) - 10_000 * FOREIGN_FLAT_RATE[2026] * 1.1)} 많습니다`);
  });

  it("두 세금이 같아지는 연봉", () => {
    const crossing = (year: 2026 | 2027) => {
      let [lo, hi] = [8_000, 40_000];
      while (hi - lo > 1) {
        const mid = (lo + hi) / 2;
        if (tax(mid) > flat(mid, year)) hi = mid;
        else lo = mid;
      }
      return hi;
    };
    expect(Math.round(crossing(2026) / 100)).toBe(175);
    expect(Math.round(crossing(2027) / 100)).toBe(204);
    has("foreign-flat-tax-19-2026", "2026년 약 1억 7,500만원", "2027년 약 2억 400만원");
  });
});

describe("개인사업자와 법인 대표 — 이익 1억원을 모두 쓸 때", () => {
  it("보험료, 세금, 손에 남는 돈", () => {
    const profit = 10_000;
    const pensionCap = PENSION_BASE_2026.MAX_ANNUAL / M;
    // 개인: 지역가입자. 건강보험료는 필요경비(소득세법 시행령 제55조), 국민연금은 소득공제
    const income = profit / (1 + 2 * HEALTH);
    const ownHealth = profit - income;
    const ownPension = Math.min(income, pensionCap) * 2 * R.NATIONAL_PENSION;
    const ownTax = (calcIncomeTax2026((income - ownPension - 150) * M) * 1.1) / M;
    // 법인: 회사 몫 보험료를 낸 나머지를 전부 급여로
    const pension = pensionCap * R.NATIONAL_PENSION;
    const salary = (profit - pension) / (1 + HEALTH);
    const health = salary * HEALTH;
    const calculated = calcIncomeTax2026(salary * M - earnedIncomeDeduction2026(salary * M) - (150 + pension + health) * M);
    const ceoTax = ((calculated - earnedIncomeTaxCredit2026(calculated, salary * M)) * 1.1) / M;
    const left = [profit - ownHealth - ownPension - ownTax, salary - pension - health - ceoTax];

    expect([ownHealth + ownPension, 2 * (pension + health), ownTax, ceoTax, ...left].map(Math.round)).toEqual([1_504, 1_504, 1_570, 1_135, 6_927, 7_361]);
    has("personal-vs-corporation-tax-2026", "약 1,504만원", "약 1,570만원", "약 1,135만원", "약 6,927만원", "약 7,361만원", `약 ${man(left[1] - left[0])}`);
  });
});

describe("부가세 예시", () => {
  it("매출 8,000만원 음식점의 간이과세와 일반과세", () => {
    const sales = 8_000;
    const simple = (cost: number) => sales * 0.015 - cost * 0.005;
    const general = (cost: number) => (sales - cost) / 11;
    expect([4_400, 6_600, 7_700].map(simple)).toEqual([98, 87, 81.5]);
    expect([4_400, 6_600, 7_700].map((c) => Math.round(general(c)))).toEqual([327, 127, 27]);
    expect(sales * 0.013).toBeGreaterThan(simple(4_400)); // 카드 매출 공제 104만원이면 세 줄 모두 0원
    expect(((1 / 11 - 0.015) / (1 / 11 - 0.005)) * 100).toBeCloseTo(88, 0);
    has("consumption-tax-simple-vs-general-2026", "<td>98만원</td><td>약 327만원</td>", "<td>87만원</td><td>약 127만원</td>", "<td>81만 5천원</td><td>약 27만원</td>", "104만원", "88%쯤");
  });

  it("환급 기한: 신고 기한 + 15일(시설 투자)·30일(그 밖), 2027년 기한은 모두 월요일로 밀린다", () => {
    const after = (iso: string, days: number) => new Date(Date.parse(iso) + days * 86_400_000).toISOString().slice(0, 10);
    expect([after("2027-04-25", 15), after("2027-07-25", 15), after("2027-07-25", 30)]).toEqual(["2027-05-10", "2027-08-09", "2027-08-24"]);
    for (const d of ["2027-04-25", "2027-07-25"]) expect(new Date(d).getUTCDay()).toBe(0);
    has("vat-refund-2026", "5월 10일(15일 안)", "8월 9일(15일 안)", "8월 24일(30일 안)", "4월 26일과 7월 26일");
  });
});

describe("그 밖의 예시", () => {
  it("디지털노마드 소득 기준은 1인당 국민총소득의 1배·1.5배·2배", () => {
    const gni = 5_241.6;
    has("digital-nomad-visa-korea-2026", `약 ${man(gni)}`, `약 ${man(gni * 1.5)}`, `약 1억 ${man(gni * 2 - 10_000)}`);
  });

  it("연봉 5,000만원의 세금과 연봉 7,000만원에 강연료 500만원을 더한 세금", () => {
    has("carryover-loss-15year-2026", `약 ${man(tax(5_000))}`);
    const base = annualTax2026(7_000 * M).taxBase;
    const extra = ((calcIncomeTax2026(base + 200 * M) - calcIncomeTax2026(base)) * 1.1) / M;
    expect(44 - extra).toBeGreaterThan(6);
    has("other-income-tax-strategy-2026", `약 ${man(base / M)}`, `약 ${man(extra)}`);
  });

  it("2021년 소득의 경정청구 마감은 연말정산만 한 사람이 더 빠르다(국세기본법 제45조의2 제5항)", () => {
    has("tax-amnesty-self-report-2026", "<td>회사 연말정산으로 끝남</td><td>2027년 3월 10일</td>", "<td>5월에 종합소득세를 신고함</td><td>2027년 5월 31일</td>");
  });
});
