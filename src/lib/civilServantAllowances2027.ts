// src/lib/civilServantAllowances2027.ts
//
// 해마다 바뀔 수 있는 수당 값의 묶음과, 2027년 수당규정이 공포됐는지를 적는 자리.
//
// 지금 값: ALLOWANCE_DECREE_2027 = null → 2027 봉급 쪽과 계산기는 2026년 수당으로 셈하고, 개정안의 금액은
//   '개정안대로면'이라고만 말한다.
// 공포되면(봉급표와 다른 날일 수 있다, 런북 8-b):
//   1) 공포된 공무원수당 등에 관한 규정의 제15조 제2항과 별표 9·11·12·15 를 CIVIL_RULES_2027 과 한 줄씩 대조하고, 다르면 고친다.
//   2) ALLOWANCE_DECREE_2027 에 공포 근거와 대조한 날을 적는다.
//   그러면 2027 봉급 네 쪽·군인 쪽의 수당 글과 계산기의 수당이 확정 내용으로 바뀐다.
// 봉급표(PAY_FULL_2027)보다 먼저 채우지 않는다 — civilServantAllowances2027.test.ts 가 막는다.

import { CIVIL_HAZARD_ALLOWANCE_2026, CIVIL_OVERTIME_2026 } from "./civilServantAllowances2026";

export interface CivilAllowanceRules {
  /** 시간외·야간·휴일 단가에 곱하는 비율 — 8·9급, 순경·경장, 소방사·소방교, 하사·중사·소위·중위 */
  overtimeRateLow: number;
  /** 같은 비율 — 그 밖의 급수와 계급 */
  overtimeRateBase: number;
  /** 순경·소방사 단가의 기준 호봉(별표 12) */
  policeFireEntryBaseHobong: number;
  /** 위험근무수당 가산금 월액(별표 9 비고) */
  hazardSurcharge: number;
  /** 인명구조·화재진화수당 월액(별표 11 제3호 바목) */
  rescueFire: number;
  /** 하사 직급보조비 월액(별표 15) */
  sergeantPosition: number;
}

export const CIVIL_RULES_2026: CivilAllowanceRules = {
  overtimeRateLow: CIVIL_OVERTIME_2026.rateLow,
  overtimeRateBase: CIVIL_OVERTIME_2026.rateBase,
  policeFireEntryBaseHobong: CIVIL_OVERTIME_2026.policeFireEntryBaseHobong,
  hazardSurcharge: CIVIL_HAZARD_ALLOWANCE_2026.surcharge,
  rescueFire: 80_000,
  sergeantPosition: 165_000,
};

/** 2026-12-22 예고된 수당규정 개정안(인사혁신처 공고 제2026-671호)의 값 */
export const CIVIL_RULES_2027: CivilAllowanceRules = {
  overtimeRateLow: 0.6,
  overtimeRateBase: 0.6,
  policeFireEntryBaseHobong: 10,
  hazardSurcharge: 30_000,
  rescueFire: 120_000,
  sergeantPosition: 175_000,
};

export interface AllowanceDecree2027 {
  /** 공포 근거 — 예: '대통령령 제37001호, 2027년 1월 2일 공포' */
  basis: string;
  /** 원문과 대조한 날(YYYY-MM-DD) */
  checked: string;
}

/** `as` 로 선언 타입을 유지한다(payTablesFull2027.ts 의 PAY_FULL_2027 과 같은 까닭) */
export const ALLOWANCE_DECREE_2027 = null as AllowanceDecree2027 | null;
