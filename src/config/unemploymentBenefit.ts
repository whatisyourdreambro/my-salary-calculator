// src/config/unemploymentBenefit.ts
//
// 구직급여(실업급여) 1일 상·하한 단일 진실 소스 (2026-09-12 신설 — S2-1 SI-08).
// 종전에 /unemployment-benefit(UnemploymentBenefitContent.tsx)과 퀵 계산기
// unemployment-benefit(simpleCalculators/batch2.ts)이 68,100·10,320 을 각자
// 로컬 리터럴로 들고 있던 것을 한곳으로 모은다.
// 의존성은 src/config/minimumWage.ts(의존성 0)뿐 — 클라이언트 컴포넌트가 import
// 해도 서버 전용 코드가 딸려오지 않는다.
//
// 출처:
// - 상한: 고용보험법 제45조·제46조, 시행령 제68조 제1항(임금일액 상한 113,500원 × 60%) — 2026년 이직자
//   1일 상한액 68,100원 (2025년 이직자 66,000원). 2026년까지는 정액이었고, 2027년 이직자부터는 최저임금에 이어진다(아래).
// - 하한: 고용보험법 제46조 — 이직일 당시 최저시급 × 80% × 1일 소정근로시간(8시간 상한).
//   2026: 10,320원 × 80% × 8시간 = 66,048원 → MINIMUM_WAGE_2026 에서 파생한다
//   (unemploymentDailyLowerBound). 2026년은 상한 > 하한이라 상·하한 사이 구간이 있다.
//
// ★ 갱신 슬롯: 최저임금이 고시되면 다음 해 상·하한이 함께 정해진다(시행령 제68조 제1항의 1.374배가 그대로인지 law.go.kr 연혁
//   lsId=002249 에서 확인). 하한이 더 크면 하한액을 지급한다(고용보험법 제46조 제2항) — 소비자는 반드시
//   max(하한, min(상한, 60%)) 순서로 계산할 것.

import { MINIMUM_WAGE_2026, type MinimumWageYear } from "./minimumWage";

export const UNEMPLOYMENT_BENEFIT_2026 = {
  /** 적용 연도 (이직일 기준) */
  YEAR: 2026,
  /** 구직급여 1일 상한액 (원) — 시행령 제68조 113,500원 × 60%, 최저임금 비연동 */
  DAILY_UPPER: 68_100,
  /** 하한 산정 비율 — 최저시급의 80% (고용보험법 제46조) */
  LOWER_RATE: 0.8,
  /** 하한 산정에 쓰는 1일 소정근로시간 상한 (시간) */
  MAX_DAILY_HOURS: 8,
} as const;

/** 임금일액 상한이 하루 최저임금(시급 × 8시간)의 몇 배인가 — 고용보험법 시행령 제68조 제1항(대통령령 제37052호, 2026-12-31 공포) */
export const WAGE_CAP_MULTIPLE_2027 = 1.374;

/**
 * 2027년 이직자 — 하한 68,480원(10,700원 × 80% × 8시간), 상한 70,568원.
 * 상한: 임금일액 상한 = 10,700원 × 8시간 × 1.374 = 117,614.4원(시행령 제68조 제1항), 그 60%(법 제46조) = 70,568.64원에서
 *   원 아래를 버린 값이다. 대통령령 제37052호는 2026-12-31 공포, 2027-01-01 시행이고 그 전에 이직한 사람은 종전 상한(부칙 제2조).
 *   보도: 한국경제 2027-01-01 '하루 약 7만568원', 뉴시스 2027-01-01 '약 7만570원'.
 * 국무회의 보도자료의 '하한의 103%'는 어림값이다(정확히 103.05%) — 68,480 × 1.03 으로 셈하지 말 것.
 * 하한은 unemploymentDailyLowerBound(시간, MINIMUM_WAGE_2027) 로 부른다.
 */
export const UNEMPLOYMENT_BENEFIT_2027 = { ...UNEMPLOYMENT_BENEFIT_2026, YEAR: 2027, DAILY_UPPER: 70_568 } as const;

/**
 * 구직급여 1일 하한액 (원, 반올림 전) — 최저시급 × 80% × 1일 소정근로시간.
 * 기본값(8시간·2026 최저임금)에서 66,048원. 소비자가 시간 입력을 그대로 곱하는
 * /unemployment-benefit 과 동일한 곱셈 순서(시급 × 비율 × 시간)를 유지한다.
 */
export function unemploymentDailyLowerBound(
  hoursPerDay: number = UNEMPLOYMENT_BENEFIT_2026.MAX_DAILY_HOURS,
  wage: MinimumWageYear = MINIMUM_WAGE_2026
): number {
  return wage.hourly * UNEMPLOYMENT_BENEFIT_2026.LOWER_RATE * hoursPerDay;
}
