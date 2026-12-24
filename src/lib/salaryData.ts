// src/lib/salaryData.ts

// 연봉 참고 분포의 구조
export interface SalaryStat {
 median: number; // 중위 연봉
 average: number; // 평균 연봉
 percentiles: { [key: number]: number }; // 백분위별 연봉 데이터 (상위 1% ~ 99%)
}

// 자체 참고 분포입니다. 공식 원자료와 기준 연도를 검증한 통계로 제공하지 않습니다.
// 키는 직군-경력-연령-지역 형식이지만 근거 자료가 있는 세부 조합이 없어 전체 분포 하나만 둔다.
// 개인의 전국 등수·시장 가치·역량을 측정하는 자료가 아닙니다.
export const salaryData: Record<string, SalaryStat> = {
 // --- 전체 데이터 ---
 "all-all-all-all": {
 median: 42000000,
 average: 48500000,
 percentiles: {
 1: 150000000,
 5: 110000000,
 10: 95000000,
 25: 68000000,
 50: 42000000,
 75: 31000000,
 90: 26000000,
 99: 22000000,
 },
 },
};

// [수정] 1% 단위의 정밀한 연봉 순위를 계산하는 함수 로직 전체 개선
export const calculateRank = (annualSalary: number, key: string) => {
 const data = salaryData[key] ?? salaryData["all-all-all-all"];
 if (!Number.isFinite(annualSalary) || annualSalary <= 0) {
 return { rank: null, median: data.median, average: data.average };
 }

 // 백분위 데이터를 연봉 오름차순으로 정렬
 const percentiles = Object.entries(data.percentiles)
 .map(([p, s]) => ({ percentile: parseInt(p, 10), salary: s }))
 .sort((a, b) => a.salary - b.salary);

 // 최고 연봉보다 높은 경우
 if (annualSalary >= percentiles[percentiles.length - 1].salary) {
 return { rank: 1, median: data.median, average: data.average };
 }

 // 최저 연봉보다 낮은 경우
 if (annualSalary <= percentiles[0].salary) {
 return { rank: 99, median: data.median, average: data.average };
 }

 // 내 연봉이 속하는 두 구간(상/하위) 찾기
 let lowerBound = percentiles[0];
 let upperBound = percentiles[percentiles.length - 1];

 for (let i = 0; i < percentiles.length - 1; i++) {
 if (
 annualSalary >= percentiles[i].salary &&
 annualSalary < percentiles[i + 1].salary
 ) {
 lowerBound = percentiles[i];
 upperBound = percentiles[i + 1];
 break;
 }
 }

 // 선형 보간법으로 정밀한 순위 추정
 const salaryRange = upperBound.salary - lowerBound.salary;
 const rankRange = upperBound.percentile - lowerBound.percentile;
 const positionInRange = (annualSalary - lowerBound.salary) / salaryRange;

 const rank = lowerBound.percentile + positionInRange * rankRange;

 return {
 rank: Math.max(1, Math.round(rank)), // 순위는 1% ~ 99% 사이로 표시
 median: data.median,
 average: data.average,
 };
};
