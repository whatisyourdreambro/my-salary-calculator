// src/lib/taxConstants2027.ts
//
// 2027년 4대보험 요율 정본 (2026-09-25 N3 — 1/1 전환 준비).
// 종전에는 /table/2027·요율표가 generateData2027.ts 의 NET_SALARY_RATES_2027 안에
// 국민연금 0.05 를 리터럴로 들고 있었다. 이 파일이 2027 요율의 유일한 원천이고,
// NET_SALARY_RATES_2027(표 4종)과 src/config/currentRates.ts(현행 포인터)가 여기서 파생한다.
//
// ★ 이 블록이 2027-01-01 부터 '현행 요율'이다 — CURRENT_RATES_YEAR 가 2027 이려면
//   INSURANCE_RATES_2027_STATUS 가 전부 confirmed 여야 한다
//   (currentRates.test.ts 가 provisional 이 남은 채 전환되는 것을 막는다).
//   런북: docs/next-upgrade-plan-2026-09-11.md §5.

import { INSURANCE_RATES_2026, type InsuranceRates } from "./taxConstants2026";

/**
 * 2027 근로자 부담 요율.
 * - 국민연금 5.0% — ★확정. 국민연금법 개정(법률 제20903호, 2025-04-02 공포, 2026-01-01 시행)의
 *   법정 스케줄: 총 9.5%(2026) → 10.0%(2027) → 매년 0.5%p → 13.0%(2033). 사업장가입자는 절반씩.
 *   출처: 보건복지부 연금개혁 Q&A · 국민연금공단 법령정보(국민연금법 개정 안내).
 * - 건강보험 3.595% — ★확정: 2027 동결(총 7.19%). 2026년 제15차 건강보험정책심의위원회(2026-09-08).
 * - 장기요양 비율 13.90% — ★확정: 2026년 제5차 장기요양위원회(2026-10-30) 의결, 소득 대비 0.9994%
 *   (2026 0.9448%, +5.78%). 출처: 보건복지부 보도자료 2026-10-30
 *   https://www.mohw.go.kr/board.es?act=view&bid=0027&list_no=1492396&mid=a10503010100&nPage=1&tag=
 *   (0.9994% ÷ 7.19% = 13.8999…% — 고시 비율 13.90% 를 쓴다. 근로자 부담 소득 대비 0.4997%)
 *   공포: 노인장기요양보험법 시행령 제4조, 대통령령 제37003호(2026-12-29), 2027년 1월분 보험료부터(부칙 제2조).
 * - 고용보험 1.0% — ★확정: 고용산재보험료징수법 시행령 제12조제1항제2호, 실업급여 요율 1천분의 20(근로자·회사 각 1.0%,
 *   2026년은 각 0.9%). 대통령령 제37053호, 2026-12-31 공포, 2027-01-01 시행.
 *   https://www.law.go.kr/법령/고용보험및산업재해보상보험의보험료징수등에관한법률시행령/(37053,20261231)
 * - 지방소득세 — 소득세의 10% (변동 없음).
 */
export const INSURANCE_RATES_2027: InsuranceRates = {
  NATIONAL_PENSION: 0.05,
  HEALTH_INSURANCE: INSURANCE_RATES_2026.HEALTH_INSURANCE,
  LONG_TERM_CARE_RATIO: 0.139,
  EMPLOYMENT_INSURANCE: 0.01,
  LOCAL_INCOME_TAX_RATIO: INSURANCE_RATES_2026.LOCAL_INCOME_TAX_RATIO,
};

/**
 * 2027년 직장가입자 보수월액보험료의 월 상·하한(원, 근로자+회사 합계) — 근로자 몫은 절반이다.
 * 월별 건강보험료액의 상한과 하한에 관한 고시, 보건복지부고시 제2026-280호(2026-12-28), 2027-01-01 시행 (2027-01-02 원문 확인).
 * 2026년 값은 bonusNetFigures2026.ts HEALTH_PREMIUM_LIMITS_2026 (상한 9,183,480원, 하한은 같다).
 */
export const HEALTH_PREMIUM_LIMITS_2027 = { MONTHLY_CAP_TOTAL: 9_431_580, MONTHLY_FLOOR_TOTAL: 20_160 } as const;

/** 2027년 지역가입자 재산보험료부과점수당 금액(원) — 국민건강보험법 시행령 제44조 제2항(대통령령 제37051호, 2027-01-01 시행 조문 확인). 2026년과 같다 */
export const HEALTH_REGIONAL_POINT_VALUE_2027 = 211.5;

/**
 * 2027 요율 항목별 확정 상태.
 * confirmed = 공식 결정·법령으로 2027 값이 확정됨 / provisional = 2026 값 준용 중(결정 대기).
 * 장기요양은 2026-10-30 장기요양위원회 의결로 확정(위 INSURANCE_RATES_2027 주석).
 */
export const INSURANCE_RATES_2027_STATUS: Readonly<
  Record<keyof InsuranceRates, "confirmed" | "provisional">
> = {
  NATIONAL_PENSION: "confirmed",
  HEALTH_INSURANCE: "confirmed",
  LONG_TERM_CARE_RATIO: "confirmed",
  EMPLOYMENT_INSURANCE: "confirmed",
  LOCAL_INCOME_TAX_RATIO: "confirmed",
};
