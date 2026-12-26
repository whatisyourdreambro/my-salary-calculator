// 규모·직급·학력·일의 종류별 임금 통계(src/data/payStats2026.ts, 2026-12-26) — 네 쪽이 함께 쓰는 숫자.
// 셈으로 확인할 수 있는 값은 저장소의 공시 자료에서 다시 셈해 견준다. 옮겨 적은 값은 원문에서 두 사람이 확인한 숫자를 여기에 한 번 더 적는다.
// 새 발표로 값을 바꾸면 이 시험과 글 속 문장(y27PayStatPages.test.ts 가 견준다)도 함께 고친다.
import { MONTHLY_SERVICE_2024, MONTHLY_SIZE_AGES_2024 } from "@/data/officialWageGroups.generated";
import * as PayStats from "@/data/payStats2026";
import { describe, expect, it } from "vitest";
import { allCompanies } from "@/data/companies";
import { corpCodeMap } from "@/data/dart/corpCodeMap";
import { dartDisclosed } from "@/data/dart/dartDisclosed";
import { dartExecPay } from "@/data/dart/dartExecPay";
import { dartStaff } from "@/data/dart/dartStaff";
import * as stats from "@/data/payStats2026";
import { PUBLIC_PAY_ALL } from "@/data/publicPayAll";

const median = (values: readonly number[]) => {
  const v = [...values].sort((a, b) => a - b);
  return v.length % 2 ? v[(v.length - 1) / 2] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2;
};
const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);
const byStock = new Map(dartDisclosed.map((d) => [String(d.stockCode), d]));
const byCorp = new Map(dartDisclosed.map((d) => [d.corpCode, d]));
/** 회사 쪽 주소 → 공시 자료의 고유번호 */
const corpOf = (href: string) => {
  const id = href.split("/").pop()!;
  return href.includes("/listed/") ? byStock.get(id)?.corpCode : corpCodeMap[id]?.corpCode;
};

describe("저장소의 공시 자료에서 다시 셈한 값", () => {
  // 회사가 적은 1인 평균과 급여총액 ÷ 인원이 10% 넘게 다르거나 해가 다른 회사, 외국 회사(종목코드 9)는 뺀다
  const reports = dartDisclosed
    .filter((d) => d.fiscalYear === "2025" && !d.flags && (d.divergencePct ?? 0) <= 10 && !String(d.stockCode ?? "").startsWith("9"))
    .map((d) => ({ people: d.employeeCount, pay: d.reportedAvgManwonRaw || d.avgSalaryManwonRaw }));

  it("직원 1인 평균 급여의 가운데 값(사업보고서)", () => {
    const bands: [number, number][] = [[0, 299], [300, 999], [1_000, 4_999], [5_000, Infinity]];
    stats.FILING_PAY_BY_EMPLOYEES_2025.forEach(([name, companies, pay, over100M], i) => {
      const inBand = reports.filter((r) => r.people >= bands[i][0] && r.people <= bands[i][1]).map((r) => r.pay);
      expect(inBand.length, name).toBe(companies);
      expect(Math.abs(median(inBand) - pay), name).toBeLessThanOrEqual(1);
      expect(inBand.filter((v) => v >= 10_000).length, name).toBe(over100M);
    });
    const large = reports.filter((r) => r.people >= 1_000).map((r) => r.pay);
    expect({ companies: large.length, median: Math.round(median(large)), at100M: large.filter((v) => v >= 10_000).length }).toEqual(stats.FILING_PAY_1000_PLUS_2025);
  });

  it("생산직 평균을 따로 적은 회사 — '직원 등의 현황'의 생산직 줄을 인원으로 가중한 값", () => {
    let checked = 0;
    for (const [name, href, people, , pay] of stats.PRODUCTION_PAY_COMPANIES_2025) {
      const staff = href ? dartStaff[corpOf(href) ?? ""] : undefined;
      if (!staff) continue; // 저장소에 부문별 자료를 싣지 않은 회사
      const cells = staff.slice(2).flatMap((s) => (Array.isArray(s) && /생산|기능|노무/.test(s[0]) ? [s[1], s[2]] : [])).filter((c) => c?.[2]);
      expect(sum(cells.map((c) => c![0])), name).toBe(people);
      expect(Math.abs(sum(cells.map((c) => c![0] * c![2]!)) / people - pay), name).toBeLessThanOrEqual(1);
      checked += 1;
    }
    expect(checked).toBeGreaterThanOrEqual(19);
    expect(stats.PRODUCTION_PAY_COMPANIES_2025).toHaveLength(29);
    expect(stats.PRODUCTION_PAY_COMPANIES_2025.every(([, , people]) => people > 300)).toBe(true);
  });

  it("전 직원 평균과 임원 평균은 링크한 회사 쪽의 값과 같다", () => {
    const pages = new Map(allCompanies.map((c) => [c.id, c.disclosed]));
    for (const [name, href, pay] of stats.MAKER_WHOLE_STAFF_PAY_2025) {
      const shown = pages.get(href.split("/").pop()!)?.avgSalaryManwon ?? byCorp.get(corpOf(href)!)?.reportedAvgManwonRaw;
      expect(shown, name).toBeDefined();
      expect(Math.abs(shown! - pay), name).toBeLessThan(80); // 회사 쪽은 100만원 단위로 적은 곳이 있다
    }
    for (const [name, id, people, pay] of stats.EXEC_PAY_TOP_2025) expect(dartExecPay[id], name).toEqual([people, pay]);
  });

  it("공공기관·지방공기업의 신입 초임", () => {
    const entries = PUBLIC_PAY_ALL.filter((r) => r[4] !== null);
    const middle = (kind?: number) => median(entries.filter((r) => kind === undefined || r[2] === kind).map((r) => r[4]!)) / 10;
    expect(entries).toHaveLength(stats.PUBLIC_ENTRY_2025.institutions);
    expect([middle(), middle(0), middle(3)].map(Math.round)).toEqual([stats.PUBLIC_ENTRY_2025.median, stats.PUBLIC_ENTRY_2025.publicCompany, stats.PUBLIC_ENTRY_2025.local]);
  });
});

describe("원문에서 옮긴 값", () => {
  it("규모별 평균 — 국가데이터처 2024년 12월, 잡코리아 2026년 11월, 고용노동부 2025년", () => {
    expect([stats.COMPANY_MONTHLY_2024.big.mean, stats.COMPANY_MONTHLY_2024.big.median, stats.COMPANY_MONTHLY_2024.small.mean, stats.COMPANY_MONTHLY_2024.small.median]).toEqual([613, 511, 307, 255]);
    expect(stats.COMPANY_MONTHLY_BY_AGE_2024.map(([, big, , small]) => [big, small])).toEqual([[351, 230], [562, 318], [748, 355], [797, 341], [511, 291]]);
    expect([stats.JOBKOREA_COMPANY_PAY.big.mean, stats.JOBKOREA_COMPANY_PAY.mid.mean, stats.JOBKOREA_COMPANY_PAY.small.mean]).toEqual([6100, 5135, 3662]);
    expect(stats.JOBKOREA_PAY_BY_YEARS.map(([, ...pays]) => pays)).toEqual([[3796, 3593, 3252], [4338, 3947, 3504], [4782, 4319, 3828], [5377, 4775, 4187], [7861, 6208, 5135]]);
    expect(stats.WORKPLACE_SIZE_PAY_2025.map(([, pay]) => pay)).toEqual([3484, 4431, 4957, 5301, 6068, 7957]);
  });

  it("초봉 — 경총 2023년, 중견기업 기본통계, 고용노동부 2025년 6월", () => {
    expect(stats.COLLEGE_ENTRY_2023.map(([, pay]) => pay)).toEqual([5001, 3595, 3070, 2731]);
    expect([stats.COLLEGE_ENTRY_ALL_2023, stats.COLLEGE_ENTRY_UNDER_300_2023]).toEqual([3675, 3238]);
    expect(stats.MIDSIZE_ENTRY[0]).toEqual([2024, 3941, 3526, 3229]);
    expect(stats.MIDSIZE_ENTRY.at(-1)).toEqual([2020, 3424, 3062, 2804]);
    expect(stats.FIRST_YEAR_PAY_2025).toEqual({ college: 3551, junior: 3214, high: 3032 });
    expect(stats.LATE_TWENTIES_PAY_2025.map(([, ...pays]) => pays)).toEqual([[5830, 5314, 4969], [4594, 4354, 4230], [4300, 4081, 3845], [3956, 3664, 3586], [3622, 3407, 3383], [3384, 3402, 3086]]);
  });

  it("직급 — 임금직업포털 2024년 추정, 잡코리아·사람인 2022년, 은행 연차보고서 2025년", () => {
    const grade = stats.GRADE_PAY_2024;
    expect(grade.office.map(([mean, , middle, , small, big]) => [mean, middle, small, big])).toEqual([[4135, 3800, 3635, 4505], [5404, 4891, 4646, 6026], [7546, 7072, 6291, 8210], [9255, 8590, 7943, 10133]]);
    expect([grade.research, grade.sales, grade.production].map((rows) => rows.map(([mean]) => mean))).toEqual([[4688, 6141, 8208, 9816], [3564, 4636, 7510], [3821, 5223, 6427]]);
    expect(grade.production.map(([, , , , small, big]) => [small, big])).toEqual([[3362, 4259], [4223, 6064], [5293, 7016]]);
    expect(stats.SME_GRADE_SURVEY_2022.map(([, pay]) => pay)).toEqual([3020, 4040, 5070, 6640, 7450]);
    expect(stats.BIG_COMPANY_GRADE_ESTIMATE_2022.map(([, pay]) => pay)).toEqual([5356, 7714, 9146, 10420, 11789]);
    expect([1, 2, 3].map((i) => median(stats.BANK_GRADE_PAY_2025.map((row) => row[i] as number)))).toEqual(Object.values(stats.BANK_GRADE_MIDDLE_2025));
  });

  it("일의 종류 — 고용노동부 2025년 6월", () => {
    expect(Object.fromEntries(stats.OCCUPATION_PAY_2025.map(([work, pay]) => [work, pay]))).toEqual({ 전문가: 6179, 사무직: 5930, 생산직: 5058, 기능원: 4976, 판매직: 4925, 단순노무: 3157, 서비스직: 2742 });
    expect(stats.OCCUPATION_PAY_BY_CAREER_2025.map(([, ...pays]) => pays)).toEqual([[3462, 3452, 3530], [3953, 3965, 4182], [4270, 4348, 4681], [4778, 4861, 5327], [6218, 5899, 7434]]);
    expect(stats.LATE_TWENTIES_BY_WORK_2025.map(([, production, office]) => [production, office])).toEqual([[4124, 3697], [4872, 3688], [4468, 4208]]);
    expect(stats.HIGH_SCHOOL_PAY_2025).toEqual({ production: 4888, office: 4980 });
  });
});

describe("값끼리의 앞뒤", () => {
  it("하위 25% < 가운데 값 < 상위 25%, 단계와 규모가 커지면 금액도 커진다", () => {
    for (const rows of Object.values(stats.GRADE_PAY_2024)) {
      rows.forEach(([mean, low, middle, high], i) => {
        expect(low < middle && middle < high && mean > low && mean < high).toBe(true);
        if (i > 0) expect(mean).toBeGreaterThan(rows[i - 1][0]);
      });
    }
    for (const { mean, p25, p75 } of Object.values(stats.JOBKOREA_COMPANY_PAY)) expect(p25 < mean && mean < p75).toBe(true);
    for (const [name, big, , small] of [...stats.COMPANY_MONTHLY_BY_AGE_2024, ...stats.COMPANY_MONTHLY_BY_SERVICE_2024]) expect(big, name).toBeGreaterThan(small);
  });

  it("비율과 순서", () => {
    for (const [name, small, big, ratio] of stats.INDUSTRY_SIZE_PAY_2025) expect(Math.abs((small / big) * 100 - ratio), name).toBeLessThan(0.1);
    for (const [name, ...shares] of stats.MONTHLY_BANDS_2026H1) expect(Math.abs(sum(shares) - 100), name).toBeLessThan(0.25);
    expect(Math.abs(sum(stats.FIRST_JOB_MONTHLY_2026.map(([, share]) => share)) - 100)).toBeLessThan(0.25);
    const falling = (values: readonly number[]) => values.every((v, i) => i === 0 || v <= values[i - 1]);
    expect(falling(stats.PRODUCTION_PAY_COMPANIES_2025.map((row) => row[4]))).toBe(true);
    expect(falling(stats.MAKER_WHOLE_STAFF_PAY_2025.map((row) => row[2]))).toBe(true);
    expect(falling(stats.EXEC_PAY_TOP_2025.map((row) => row[3]))).toBe(true);
    expect(falling(stats.INDUSTRY_SIZE_PAY_2025.map((row) => row[2]))).toBe(true);
  });

  it("출처 주소는 https 이고 겹치지 않는다", () => {
    const links = Object.values(stats.PAY_STAT_LINKS);
    expect(links.filter((url) => !url.startsWith("https://"))).toEqual([]);
    expect(new Set(links).size).toBe(links.length);
  });
});

describe("같은 통계를 옮긴 두 파일", () => {
  it("국가데이터처의 회사 크기·나이·근속별 월급이 평균 연봉 쪽 자료(officialWageGroups)와 같다", () => {
    const wage = new Map(MONTHLY_SIZE_AGES_2024.map(([age, ...rest]) => [age, rest]));
    const { big, small } = PayStats.COMPANY_MONTHLY_2024;
    expect(wage.get("전체")).toEqual([big.mean, big.median, small.mean, small.median]);
    for (const [age, ...rest] of PayStats.COMPANY_MONTHLY_BY_AGE_2024) expect(wage.get(age), age).toEqual(rest);
    const service = MONTHLY_SERVICE_2024.map(([years, , , ...rest]) => [years.replace(" 미만", ""), rest] as const);
    expect(PayStats.COMPANY_MONTHLY_BY_SERVICE_2024.map(([years, ...rest]) => [years.replace(" 미만", ""), rest])).toEqual(service);
  });
});
