// src/lib/severanceCalculator.ts

/**
 * 두 날짜 사이의 총 일수를 계산합니다.
 */
function getTotalDays(startDate: string, endDate: string): number {
 if (!startDate || !endDate) return 0;
 const start = new Date(startDate);
 const end = new Date(endDate);
 if (isNaN(start.getTime()) || isNaN(end.getTime()) || end < start) return 0;
 // 마지막 근무일 포함을 위해 +1
 return (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24) + 1;
}

const DAY_MS = 1000 * 60 * 60 * 24;

/**
 * 'YYYY-MM-DD' 를 연·월·일 숫자로 쪼갠다(형식이 다르거나 없는 날짜면 null).
 * 날짜 연산은 전부 Date.UTC 로 한다 — new Date('YYYY-MM-DD') 는 UTC 로,
 * new Date(y, m, d) 는 로컬 시각으로 해석돼 둘을 섞으면 음(-)의 시간대에서
 * 하루씩 밀린다.
 */
function parseYmd(value: string): { y: number; m: number; d: number } | null {
 const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? "");
 if (!match) return null;
 const y = Number(match[1]);
 const m = Number(match[2]);
 const d = Number(match[3]);
 const check = new Date(Date.UTC(y, m - 1, d));
 if (
 check.getUTCFullYear() !== y ||
 check.getUTCMonth() !== m - 1 ||
 check.getUTCDate() !== d
 ) {
 return null;
 }
 return { y, m, d };
}

/** 퇴직일 = 마지막 근무일 다음 날 (UTC 자정 epoch ms). */
function retirementDayUtc(lastDay: { y: number; m: number; d: number }): number {
 return Date.UTC(lastDay.y, lastDay.m - 1, lastDay.d + 1);
}

/**
 * 평균임금 산정기간의 총일수 — 근로기준법 §2①6 "산정 사유 발생일 이전 3개월".
 * 퇴직금의 사유 발생일은 퇴직일(마지막 근무일 다음 날)이므로 기간은
 * [퇴직일 − 3개월, 마지막 근무일] 이다(고용노동부 퇴직금 계산기: "퇴직일자는
 * 마지막으로 근무한 날의 1일 후 날짜", 예제 퇴직일 9/16 → 6/16~9/15 = 92일).
 *
 * 종전에는 퇴사한 달을 빼고 그 앞 3개 달력월을 통째로 더했다. 월 중간 퇴사는
 * 우연히 같았지만(5/15 → 2/16~5/15 = 89일), 월말 퇴사는 퇴사한 달이 빠지고 한 달
 * 앞이 들어갔다 — 5/31 퇴사 89일(정답 3/1~5/31 = 92일, 퇴직금 +3.4% 과대),
 * 7/31·12/31 퇴사 91일(정답 92일), 2/28 퇴사 92일(정답 90일, −2.2% 과소)
 * (2026-09-25 감사 CALC-04).
 *
 * 퇴직일 − 3개월에 같은 날짜가 없으면(퇴직일 7/31 → 4/31) 그 달 말일(4/30)부터
 * 센다. 2월만은 고용노동부 퇴직금 계산기와 같이 3/1부터 센다(퇴직일 5/29~5/31).
 */
function getDaysInLast3Months(endDate: string): number {
 const lastDay = parseYmd(endDate);
 if (!lastDay) return 0;
 const retirement = retirementDayUtc(lastDay);
 const r = new Date(retirement);
 const year = r.getUTCFullYear();
 const day = r.getUTCDate();
 // Date.UTC 는 음수·12 이상 월을 연도로 넘겨 정규화한다 (1월 → 전년 10월)
 const targetMonth = r.getUTCMonth() - 3;
 const daysInTarget = new Date(Date.UTC(year, targetMonth + 1, 0)).getUTCDate();
 let windowStart: number;
 if (day <= daysInTarget) {
 windowStart = Date.UTC(year, targetMonth, day);
 } else if (new Date(Date.UTC(year, targetMonth, 1)).getUTCMonth() === 1) {
 windowStart = Date.UTC(year, targetMonth + 1, 1); // 2월 → 3/1
 } else {
 windowStart = Date.UTC(year, targetMonth, daysInTarget); // 말일
 }
 return Math.round((retirement - windowStart) / DAY_MS);
}

/**
 * 퇴직금 지급 요건인 1년 이상 계속근로(근로자퇴직급여 보장법 §4①) 여부.
 * 입사 1주년 기념일이 퇴직일(마지막 근무일 + 1일) 이하이면 충족한다.
 *
 * 종전의 "재직일수 < 365" 판정은 윤일(2/29)을 지나는 기간에서 하루 모자란 근속을
 * 통과시켰다 — 2027-03-01 입사 · 2028-02-28 마지막 근무는 365일이지만 1주년
 * (2028-03-01)의 전날인 2028-02-29 까지 일해야 1년이다(2026-09-25 감사 CALC-04).
 * 2/29 입사자의 1주년은 Date.UTC 정규화로 다음 해 3/1 이 된다(민법 §160③ —
 * 해당일이 없으면 그 달 말일 2/28 로 기간 만료).
 */
function hasOneYearOfService(startDate: string, endDateInclusive: string): boolean {
 const start = parseYmd(startDate);
 const lastDay = parseYmd(endDateInclusive);
 if (!start || !lastDay) return false;
 const anniversary = Date.UTC(start.y + 1, start.m - 1, start.d);
 return anniversary <= retirementDayUtc(lastDay);
}

/**
 * 달력 기준 근속연수 (소득세법 §48① — 1년 미만은 1년으로 올림).
 *
 * 종전에는 재직일수 ÷ 365 를 올림했다. 재직일수는 마지막 근무일을 포함(+1)하므로
 * 정확히 N년 근속이라도 기간 안에 윤일(2/29)이 있으면 365N + 윤일수 가 되어
 * ceil 이 N+1 을 돌려줬다. 2024년이 윤년이라 그 기간을 지나는 "정확히 N년"
 * 근속자가 전부 한 해씩 부풀려져 근속연수공제를 100만~300만원 더 받고
 * 퇴직소득세가 과소 산출됐다(2026-09-06 전수검사).
 * 예: 입사 2023-03-01 · 퇴사 2025-02-28 → 731일 → 종전 3년 / 정정 2년.
 */
export function serviceYearsFromDates(
  startDate: string,
  endDateInclusive: string
): number {
  const start = new Date(startDate);
  const lastDay = new Date(endDateInclusive);
  if (isNaN(start.getTime()) || isNaN(lastDay.getTime()) || lastDay < start) return 0;
  // 마지막 근무일 다음 날을 기간의 끝으로 잡아야 "정확히 N년"이 N년으로 떨어진다.
  const end = new Date(lastDay.getTime());
  end.setUTCDate(end.getUTCDate() + 1);

  let fullYears = end.getUTCFullYear() - start.getUTCFullYear();
  const anniversary = new Date(start.getTime());
  anniversary.setUTCFullYear(start.getUTCFullYear() + fullYears);
  if (anniversary.getTime() > end.getTime()) {
    fullYears -= 1;
    // 2/29 입사자는 앞의 setUTCFullYear 로 날짜가 3/1 이 되었을 수 있어 입사일에서 다시 만든다
    anniversary.setTime(start.getTime());
    anniversary.setUTCFullYear(start.getUTCFullYear() + fullYears);
  }
  const hasRemainder = end.getTime() > anniversary.getTime();
  return Math.max(1, hasRemainder ? fullYears + 1 : fullYears);
}

/**
 * 화면에 보여 주는 재직기간 'N년 M개월' — 달력으로 센 만(滿) 개월 수.
 *
 * 종전에는 재직일수를 365일·30일로 나눠 '4년 12개월'(남은 날 360~364일)이 나오거나, 윤일이 낀
 * 기간에서 하루 모자란 근속을 만 N년으로 보여 줬다(2026-12-25). 계산(퇴직금·세금)에는 쓰지 않는다.
 * 끝은 마지막 근무일 다음 날이고, 그 달에 입사일과 같은 날짜가 없으면 그 달을 다 채워야 한 달이다.
 */
function getYearsOfService(
 startDate: string,
 endDateInclusive: string
): { years: number; months: number } {
 const start = parseYmd(startDate);
 const lastDay = parseYmd(endDateInclusive);
 if (!start || !lastDay) return { years: 0, months: 0 };
 const end = new Date(retirementDayUtc(lastDay));
 const monthsApart =
 (end.getUTCFullYear() - start.y) * 12 + end.getUTCMonth() - (start.m - 1);
 const fullMonths = end.getUTCDate() >= start.d ? monthsApart : monthsApart - 1;
 if (fullMonths <= 0) return { years: 0, months: 0 };
 return { years: Math.floor(fullMonths / 12), months: fullMonths % 12 };
}

/**
 * 퇴직소득세를 계산합니다. (2023년 개정안 적용)
 * @param severancePay 세전 퇴직금
 * @param totalDaysOfEmployment 총 재직일수
 * @returns 퇴직소득세, 지방소득세, 세후 예상 수령액
 */
export function calculateSeveranceTax(
 severancePay: number,
 totalDaysOfEmployment: number,
 /**
  * 달력 기준 근속연수. 입·퇴사일을 아는 호출부는 serviceYearsFromDates() 결과를
  * 넘긴다. 생략하면 재직일수 ÷ 365 올림으로 근사한다(연 단위 일수를 넘기는
  * 위젯·간이 계산기용 — 이 경로는 윤일 오차가 없다).
  */
 serviceYearsOverride?: number
) {
 const defaultReturn = {
 incomeTax: 0,
 localTax: 0,
 netSeverancePay: Math.round(severancePay),
 details: {
 serviceYearDeduction: 0,
 retirementIncome: 0,
 convertedSalary: 0,
 convertedSalaryDeduction: 0,
 taxBase: 0,
 calculatedTax: 0,
 },
 };

 // 날짜 없이 재직일수만 받는 경로(위젯·간이 계산기 — 연 단위 × 365)의 방어선.
 // 입·퇴사일이 있는 calculateSeverancePay 는 1주년 기념일 기준(hasOneYearOfService)으로
 // 먼저 거른다 — 그 기준을 통과한 기간은 항상 365일 이상이라 여기서 막히지 않는다.
 if (severancePay <= 0 || totalDaysOfEmployment < 365) {
 return defaultReturn;
 }

 const yearsOfService =
 serviceYearsOverride && serviceYearsOverride > 0
 ? Math.max(1, Math.round(serviceYearsOverride))
 : Math.max(1, Math.ceil(totalDaysOfEmployment / 365));

 // 1. 근속연수공제
 let serviceYearDeduction = 0;
 if (yearsOfService <= 5) {
 serviceYearDeduction = yearsOfService * 1000000;
 } else if (yearsOfService <= 10) {
 serviceYearDeduction = 5000000 + (yearsOfService - 5) * 2000000;
 } else if (yearsOfService <= 20) {
 serviceYearDeduction = 15000000 + (yearsOfService - 10) * 2500000;
 } else {
 serviceYearDeduction = 40000000 + (yearsOfService - 20) * 3000000;
 }

 const retirementIncome = severancePay - serviceYearDeduction;
 if (retirementIncome <= 0) {
 return defaultReturn;
 }

 // 2. 환산급여 계산
 const convertedSalary = (retirementIncome / yearsOfService) * 12;

 // 3. 환산급여공제 (현행 구간표)
 // 800만원까지 전액 · 7천만원까지 800만원 + 초과분 60% · 1억원까지 4,520만원 + 초과분 55%
 // · 3억원까지 6,170만원 + 초과분 45% · 3억원 초과 1억 5,170만원 + 초과분 35% (소득세법 §48①2호)
 let convertedSalaryDeduction = 0;
 if (convertedSalary <= 8000000) {
 convertedSalaryDeduction = convertedSalary;
 } else if (convertedSalary <= 70000000) {
 convertedSalaryDeduction = 8000000 + (convertedSalary - 8000000) * 0.6;
 } else if (convertedSalary <= 100000000) {
 convertedSalaryDeduction = 45200000 + (convertedSalary - 70000000) * 0.55;
 } else if (convertedSalary <= 300000000) {
 convertedSalaryDeduction = 61700000 + (convertedSalary - 100000000) * 0.45;
 } else {
 convertedSalaryDeduction = 151700000 + (convertedSalary - 300000000) * 0.35;
 }

 // 4. 과세표준
 const taxBase = convertedSalary - convertedSalaryDeduction;
 if (taxBase <= 0) {
 return defaultReturn;
 }

 // 5. 환산산출세액
 let convertedCalculatedTax = 0;
 if (taxBase <= 14000000) convertedCalculatedTax = taxBase * 0.06;
 else if (taxBase <= 50000000)
 convertedCalculatedTax = 840000 + (taxBase - 14000000) * 0.15;
 else if (taxBase <= 88000000)
 convertedCalculatedTax = 6240000 + (taxBase - 50000000) * 0.24;
 else if (taxBase <= 150000000)
 convertedCalculatedTax = 15360000 + (taxBase - 88000000) * 0.35;
 else if (taxBase <= 300000000)
 convertedCalculatedTax = 37060000 + (taxBase - 150000000) * 0.38;
 else if (taxBase <= 500000000)
 convertedCalculatedTax = 94060000 + (taxBase - 300000000) * 0.4;
 else if (taxBase <= 1000000000)
 convertedCalculatedTax = 174060000 + (taxBase - 500000000) * 0.42;
 else convertedCalculatedTax = 384060000 + (taxBase - 1000000000) * 0.45;

 // 6. 최종 산출세액
 const incomeTax = (convertedCalculatedTax / 12) * yearsOfService;
 const localTax = incomeTax * 0.1;
 const totalTax = incomeTax + localTax;
 const netSeverancePay = severancePay - totalTax;

 return {
 incomeTax: Math.round(incomeTax),
 localTax: Math.round(localTax),
 netSeverancePay: Math.round(netSeverancePay),
 details: {
 serviceYearDeduction: Math.round(serviceYearDeduction),
 retirementIncome: Math.round(retirementIncome),
 convertedSalary: Math.round(convertedSalary),
 convertedSalaryDeduction: Math.round(convertedSalaryDeduction),
 taxBase: Math.round(taxBase),
 calculatedTax: Math.round(incomeTax),
 },
 };
}

/**
 * 퇴직금을 계산합니다.
 * @param startDate 입사일 (YYYY-MM-DD)
 * @param endDate 퇴사일 (YYYY-MM-DD)
 * @param last3MonthsSalaries 퇴사 전 3개월간 월급 배열
 * @param annualBonus 연간 상여금 총액
 * @param annualLeavePay 연차수당
 * @returns 퇴직금 관련 모든 계산 결과
 */
export function calculateSeverancePay(
 startDate: string,
 endDate: string,
 last3MonthsSalaries: number[],
 annualBonus: number = 0,
 annualLeavePay: number = 0
) {
 const totalDaysOfEmployment = getTotalDays(startDate, endDate);
 const { years, months } = getYearsOfService(startDate, endDate);

 if (
 !hasOneYearOfService(startDate, endDate) ||
 last3MonthsSalaries.reduce((a, b) => a + b, 0) <= 0
 ) {
 const defaultTaxDetails = {
 serviceYearDeduction: 0,
 retirementIncome: 0,
 convertedSalary: 0,
 convertedSalaryDeduction: 0,
 taxBase: 0,
 calculatedTax: 0,
 };

 return {
 totalDaysOfEmployment,
 yearsOfService: { years, months },
 averageDailyWage: 0,
 estimatedSeverancePay: 0,
 incomeTax: 0,
 localTax: 0,
 netSeverancePay: 0,
 details: defaultTaxDetails,
 };
 }

 const daysInLast3Months = getDaysInLast3Months(endDate);
 const totalWagesInLast3Months =
 last3MonthsSalaries.reduce((a, b) => a + b, 0) +
 (annualBonus * 3) / 12 +
 (annualLeavePay * 3) / 12;

 const averageDailyWage = totalWagesInLast3Months / daysInLast3Months;
 const estimatedSeverancePay =
 averageDailyWage * 30 * (totalDaysOfEmployment / 365);

 const taxResult = calculateSeveranceTax(
 estimatedSeverancePay,
 totalDaysOfEmployment,
 serviceYearsFromDates(startDate, endDate)
 );

 return {
 totalDaysOfEmployment,
 yearsOfService: { years, months },
 averageDailyWage: Math.round(averageDailyWage),
 estimatedSeverancePay: Math.round(estimatedSeverancePay),
 ...taxResult,
 };
}

/**
 * DC형 퇴직연금 예상 적립금을 시뮬레이션합니다.
 * @param annualSalary 연간 총 급여
 * @param totalDaysOfEmployment 총 재직일수
 * @param returnRate 연평균 투자수익률 (%)
 * @returns 예상 적립금
 */
export function calculateDCseverance(
 annualSalary: number,
 totalDaysOfEmployment: number,
 returnRate: number
) {
 if (annualSalary <= 0 || totalDaysOfEmployment < 365) {
 return { estimatedDCseverance: 0 };
 }

 const yearsOfService = totalDaysOfEmployment / 365;
 const annualContribution = annualSalary / 12;
 const rate = 1 + returnRate / 100;

 let totalAccumulation = 0;

 // 매년 말에 적립금이 납입되고, 연 복리로 수익이 발생한다고 가정하는 시뮬레이션.
 // 종전에는 루프 조건이 소수 근속연수와의 비교라 납입 횟수가 항상 ceil(근속연수)가
 // 됐다 — 재직 5일 차이로 적립금이 855만원 점프하고, 1.1년 근속이 2회 납입으로
 // 잡혀 실제의 약 2배가 표시됐다(2026-09-06 전수검사). 정수 연차는 그대로 굴리고
 // 잔여 기간은 비례 납입 + 비례 수익으로 처리한다.
 // 2026-11-15 감사 lib-b09-M01: 연말 납입이면 그 해 낸 부담금은 그 해 수익을 받지 않는다 — 종전
 // (적립금 + 부담금) × (1+수익률) 은 방금 낸 돈까지 1년 굴려 적립금을 정확히 (1+수익률)배 부풀렸다
 // (1년 · 5% 에 5,250,000원, 정답 5,000,000원). 기존 적립금만 굴리고 부담금은 기간 끝에 더한다.
 const fullYears = Math.floor(yearsOfService);
 for (let i = 0; i < fullYears; i++) {
 totalAccumulation = totalAccumulation * rate + annualContribution;
 }
 const fraction = yearsOfService - fullYears;
 if (fraction > 0) {
 totalAccumulation =
 totalAccumulation * (1 + (returnRate / 100) * fraction) +
 annualContribution * fraction;
 }

 return {
 estimatedDCseverance: Math.round(totalAccumulation),
 };
}
