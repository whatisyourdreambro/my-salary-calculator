// src/lib/salaryData.ts
//
// 홈의 연봉 순위·미래 연봉 탭과 종합 리포트가 견주는 연봉 분포 — 국세청 2025년 귀속 근로소득 통계(src/data/officialWageStats.ts).
// 방문자가 넣는 연봉에는 비과세 식대(월 20만원)가 들어 있다고 보므로 통계의 총급여에 연 240만원을 더해 둔다.
import { NON_TAXABLE_MEAL_MANWON, OFFICIAL_WAGE_STATS, salaryAtTop, salaryTopPercent } from "@/data/officialWageStats";

export interface SalaryStat {
 median: number; // 중위 연봉
 average: number; // 평균 연봉
 percentiles: { [key: number]: number }; // 상위 1~99% 에 드는 연봉
}

const toSalaryWon = (grossManwon: number) => (grossManwon + NON_TAXABLE_MEAL_MANWON) * 10_000;

// 키는 직군-경력-연령-지역 형식이지만 그렇게 나눈 공식 자료가 없어 전체 분포 하나만 둔다.
export const salaryData: Record<string, SalaryStat> = {
 "all-all-all-all": {
 median: toSalaryWon(OFFICIAL_WAGE_STATS.medianManwon),
 average: toSalaryWon(OFFICIAL_WAGE_STATS.meanManwon),
 percentiles: Object.fromEntries([1, 5, 10, 25, 50, 75, 90, 99].map((top) => [top, salaryAtTop(top) * 10_000])),
 },
};

/** 통계의 해부터 그 해까지 평균·상위 금액을 해마다 같은 비율(%)로 올린 값 — 미래 연봉 탭의 비교선(계산이 여기에 한 해씩 더 올린다) */
export const salaryStatIn = (year: number, yearlyRate: number): SalaryStat => {
 const { median, average, percentiles } = salaryData["all-all-all-all"];
 const growth = (1 + yearlyRate / 100) ** Math.max(0, year - OFFICIAL_WAGE_STATS.year);
 return { median: median * growth, average: average * growth, percentiles: Object.fromEntries(Object.entries(percentiles).map(([top, won]) => [top, won * growth])) };
};

/** 연봉(원)이 상위 몇 % 인지(1~99 정수) — 숫자가 아니거나 0 이하면 순위를 만들지 않는다 */
export const calculateRank = (annualSalary: number, key: string) => {
 const { median, average } = salaryData[key] ?? salaryData["all-all-all-all"];
 const rank = Number.isFinite(annualSalary) && annualSalary > 0
 ? Math.min(99, Math.max(1, Math.round(salaryTopPercent(annualSalary / 10_000))))
 : null;
 return { rank, median, average };
};
