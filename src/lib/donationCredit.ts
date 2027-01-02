// src/lib/donationCredit.ts
//
// 기부금 세액공제 — 2026년 귀속(현행법) 공유 순수 모듈.
// 근거: 소득세법 제59조의4(기부금 세액공제)·제34조(기부금 구분),
//       조세특례제한법 제76조(정치자금기부금)·제58조(고향사랑기부금).
//
// 세액공제율 (확정값만 반영):
//   - 특례(법정)+일반(지정) 합산: 1천만원 이하 15%, 1천만원 초과분 30%
//     → src/lib/yearEndTaxCalculator.ts 의 donationCredit
//       (min(d,1천만)×15% + 초과분×30%)과 동일 수치 — 드리프트 없음 확인 (2026-08-31)
//   - 정치자금(본인 지출만): 10만원 이하 100/110 전액, 초과분 15%,
//     3천만원 초과분 25%
//   - 고향사랑기부금(조특법 §58①, 2025-12-23 개정 법률 제21223호, 부칙 제13조 — 2026-01-01
//     이후 기부분부터): 10만원 이하 100/110 전액, 10만원 초과 20만원 이하 40%(종전 15%),
//     20만원 초과 2천만원 이하 15%(특별재난지역 선포 지자체에 선포일부터 대통령령 기간 내 기부 시
//     30% — 계산기 입력이 없어 일반 지자체 15%로 계산). 지방소득세(소득세의 10%) 포함 체감
//     공제율은 10만원 전액·44%·16.5%(33%) — 고향사랑e음(행정안전부) 안내 표기와 같다.
//     연간 기부 상한 2,000만원(2025-01-01 상향, 종전 500만원),
//     답례품은 기부액의 30% 이내 포인트(세액공제와 별도 혜택)
//     (확인 2026-09-25: law.go.kr 조특법 제58조 현행 조문·부칙 제13조, ilovegohyang.go.kr 세액공제 안내)
//
// 공제 한도 (근로소득금액 = 총급여 − 근로소득공제 기준):
//   - 정치자금: 근로소득금액 100%
//   - 특례(법정)기부금: 근로소득금액 100%
//   - 일반(지정)기부금: (근로소득금액 − 특례 공제대상액)의 30%
//   - 종교단체 기부금이 있는 경우: 위 잔여액의 10% + min(잔여액의 20%, 종교단체 외
//     일반기부금) — 국세청 연말정산 안내 산식
//   - 이월공제: 특례·일반기부금 한도 초과분만 10년 이월. 정치자금·고향사랑은 이월 불가.
//
// ※ 3천만원 초과분 10%p 추가 특례(소득세법 §59의4⑧)는 2024년에 지급한 기부금에만 적용된다 — 2026-12-22 공포된
//    법률 제22151호에서도 기간이 늘지 않았다(2026-12-25 확인). 그래서 넣지 않는다.
// ※ 2027년 기부분부터(조특법 법률 제22152호 §58, 부칙 제51조 — 시행 전 기부분은 종전 규정, 2026-12-25 확인):
//    고향사랑 10만원 초과 20만원 이하 40%(1·2권역 등) 또는 50%(3·4권역 등), 20만원 초과분 15%(4권역 등은 25%),
//    특별재난지역 30%. 지역 범위는 법이 시행령에 맡겼고, 정부는 행정안전부고시 제2026-66호의 권역을 쓴다고
//    안내했다(재정경제부 책자 18쪽, 2026-12-31). 이 모듈은 2026년 귀속 값이라 바꾸지 않는다.
// 갱신 슬롯: 조특법 시행령 공포(지역 범위) → 2027년 귀속 모듈을 따로 만들 때 함께 반영

import { calcIncomeTax2026, earnedIncomeDeduction2026 } from "@/lib/taxConstants2026";

/**
 * 산출세액 상한 근사 — 근로소득금액에서 본인 기본공제 150만원만 뺀 과세표준의 산출세액.
 * 실제 산출세액은 4대보험·부양가족 공제로 이보다 낮으므로 '이 금액을 넘는 세액공제는 확실히 공제되지 않는다' 는
 * 경계로만 쓴다 (2026-10-05 감사 code9-01: 화면 머리 금액이 산출세액을 넘을 수 있는데도 결과 근거에 '산출세액 한도 내
 * 차감' 이라 적었다 — 예: 총급여 3,000만·특례기부 2,000만 → 공제 450만원 vs 산출세액 최대 155만원).
 * '공제되지 않는다' 는 그해 이야기다. 산출세액을 넘어 공제받지 못한 특례·일반기부금 세액공제분은 그 기부금을
 * 다음 과세기간부터 10년간 이월공제하고(소득세법 제61조제2항 단서), 정치자금·고향사랑 세액공제분은 이월이 없다
 * (확인 2026-11-01: law.go.kr 소득세법 [법률 제21221호] 제61조, 제59조의4제4항).
 */
export function donationTaxCeiling2026(earnedIncomeAmount: number): number {
  return calcIncomeTax2026(Math.max(0, earnedIncomeAmount - 1_500_000));
}

// ─────────────────────────────────────────────────────────────
// 정본 상수 — donation-tax-credit-2026 페이지·테스트가 공유
// ─────────────────────────────────────────────────────────────
export const DONATION_CREDIT_2026 = {
  /** 특례+일반 합산 공제대상 중 15% 적용 상한 (초과분 30%) — 소득세법 §59의4 */
  GENERAL_HIGH_THRESHOLD: 10_000_000,
  GENERAL_RATE_LOW: 0.15,
  GENERAL_RATE_HIGH: 0.3,
  /** 정치자금·고향사랑 공통 — 10만원까지 100/110 전액공제 */
  FULL_CREDIT_LIMIT: 100_000,
  FULL_CREDIT_RATIO: 100 / 110,
  /** 정치자금 — 10만원 초과분 15%, 3천만원 초과분 25% (조특법 §76) */
  POLITICAL_RATE: 0.15,
  POLITICAL_HIGH_THRESHOLD: 30_000_000,
  POLITICAL_RATE_HIGH: 0.25,
  /** 고향사랑 — 10만원 초과 20만원 이하 구간 40% (조특법 §58①2, 2026-01-01 이후 기부분) */
  HOMETOWN_MID_UPPER: 200_000,
  HOMETOWN_RATE_MID: 0.4,
  /** 고향사랑 — 20만원 초과분 15% (조특법 §58①3), 연간 기부 상한 2,000만원 */
  HOMETOWN_RATE: 0.15,
  /** 고향사랑 — 특별재난지역 선포 지자체 기부 시 20만원 초과분 30% (조특법 §58①3 괄호, 계산 미반영·표기용) */
  HOMETOWN_RATE_DISASTER: 0.3,
  HOMETOWN_CAP: 20_000_000,
  /** 답례품 — 기부액의 30% 이내 (지자체 포인트, 세액공제와 별개) */
  HOMETOWN_GIFT_RATIO: 0.3,
  /** 일반기부금 한도율 30%, 종교단체 10% — 근로소득금액 잔여분 기준 */
  LIMIT_GENERAL_RATIO: 0.3,
  LIMIT_RELIGIOUS_RATIO: 0.1,
  /** 특례·일반기부금 한도 초과분 이월공제 연수 */
  CARRYOVER_YEARS: 10,
} as const;

export interface DonationCreditInputs {
  /** 총급여 (연봉, 비과세 제외) */
  grossSalary: number;
  /** 특례(법정)기부금 — 국가·지자체, 이재민 구호, 특정 병원·학교 등 */
  statutory: number;
  /** 일반(지정)기부금 — 종교단체 외 (사회복지·문화·NGO 등) */
  general: number;
  /** 일반(지정)기부금 — 종교단체 */
  religious: number;
  /** 정치자금기부금 — 본인 지출분만 (배우자·부양가족 지출 불가) */
  political: number;
  /** 고향사랑기부금 — 본인 지출분만 */
  hometown: number;
}

export interface DonationCreditResult {
  /** 근로소득금액 = 총급여 − 근로소득공제 (한도 판정 기준) */
  earnedIncomeAmount: number;

  // ── 한도 내 공제대상금액 ──
  politicalEligible: number;
  hometownEligible: number;
  statutoryEligible: number;
  /** 일반기부금(종교 포함) 합산 공제대상 */
  generalEligible: number;
  /** 일반기부금 한도액 (종교단체 유무에 따라 산식 상이) */
  generalLimit: number;

  // ── 한도 초과분 ──
  /** 정치자금 한도 초과분 — 이월 불가(소멸) */
  politicalExcess: number;
  /** 고향사랑 연 2,000만원 상한 초과분 — 이월 불가 */
  hometownExcess: number;
  /** 특례기부금 한도 초과분 — 10년 이월 가능 */
  statutoryExcess: number;
  /** 일반기부금 한도 초과분 — 10년 이월 가능 */
  generalExcess: number;
  /** 10년 이월공제 가능한 초과분 합계 (특례+일반) */
  carryoverTotal: number;

  // ── 세액공제액 ──
  politicalCredit: number;
  hometownCredit: number;
  /** 특례+일반 합산 축 (1천만 이하 15%·초과 30%) */
  generalAxisCredit: number;
  /** 합산 축 중 15% 적용분 공제대상 */
  generalAxisLowBase: number;
  /** 합산 축 중 30% 적용분 공제대상 */
  generalAxisHighBase: number;
  totalCredit: number;

  /** 고향사랑 답례품 예상 혜택 (기부액 30% 포인트 — 세액공제와 별개) */
  hometownGiftValue: number;
}

/**
 * 2026년 귀속 기부금 세액공제 계산 (근로소득만 있는 근로자 기준 간이 계산).
 * 세액공제는 산출세액 한도 내에서만 차감되며 이 함수는 그 상한을 반영하지 않는다.
 */
export function calcDonationCredit2026(
  i: DonationCreditInputs
): DonationCreditResult {
  const C = DONATION_CREDIT_2026;
  const gross = Math.max(0, i.grossSalary);
  const statutory = Math.max(0, i.statutory);
  const general = Math.max(0, i.general);
  const religious = Math.max(0, i.religious);
  const political = Math.max(0, i.political);
  const hometown = Math.max(0, i.hometown);

  // 근로소득금액 — 근로소득공제 정본(taxConstants2026) 재사용
  const earnedIncomeAmount = Math.max(
    0,
    gross - earnedIncomeDeduction2026(gross)
  );

  // ── 1) 정치자금 — 본인 지출만, 근로소득금액 100% 한도, 이월 불가 ──
  const politicalEligible = Math.min(political, earnedIncomeAmount);
  const politicalExcess = political - politicalEligible;
  const polFull = Math.min(politicalEligible, C.FULL_CREDIT_LIMIT);
  const polMid = Math.min(
    Math.max(politicalEligible - C.FULL_CREDIT_LIMIT, 0),
    C.POLITICAL_HIGH_THRESHOLD - C.FULL_CREDIT_LIMIT
  );
  const polHigh = Math.max(politicalEligible - C.POLITICAL_HIGH_THRESHOLD, 0);
  const politicalCredit = Math.round(
    polFull * C.FULL_CREDIT_RATIO +
      polMid * C.POLITICAL_RATE +
      polHigh * C.POLITICAL_RATE_HIGH
  );

  // ── 2) 고향사랑기부금 — 연 2,000만원 상한, 이월 불가 ──
  //     10만원 이하 100/110 · 10만원 초과 20만원 이하 40% · 20만원 초과 15% (조특법 §58①1~3호)
  const hometownEligible = Math.min(hometown, C.HOMETOWN_CAP);
  const hometownExcess = hometown - hometownEligible;
  const homeFull = Math.min(hometownEligible, C.FULL_CREDIT_LIMIT);
  const homeMid = Math.min(
    Math.max(hometownEligible - C.FULL_CREDIT_LIMIT, 0),
    C.HOMETOWN_MID_UPPER - C.FULL_CREDIT_LIMIT
  );
  const homeRest = Math.max(hometownEligible - C.HOMETOWN_MID_UPPER, 0);
  const hometownCredit = Math.round(
    homeFull * C.FULL_CREDIT_RATIO +
      homeMid * C.HOMETOWN_RATE_MID +
      homeRest * C.HOMETOWN_RATE
  );
  const hometownGiftValue = Math.round(
    hometownEligible * C.HOMETOWN_GIFT_RATIO
  );

  // ── 3) 특례(법정)기부금 — 근로소득금액 100% 한도, 초과분 10년 이월 ──
  const statutoryEligible = Math.min(statutory, earnedIncomeAmount);
  const statutoryExcess = statutory - statutoryEligible;

  // ── 4) 일반(지정)기부금 — 잔여 소득의 30%(종교단체 10%) 한도, 초과분 10년 이월 ──
  const remaining = Math.max(0, earnedIncomeAmount - statutoryEligible);
  const generalLimit =
    religious > 0
      ? remaining * C.LIMIT_RELIGIOUS_RATIO +
        Math.min(remaining * (C.LIMIT_GENERAL_RATIO - C.LIMIT_RELIGIOUS_RATIO), general)
      : remaining * C.LIMIT_GENERAL_RATIO;
  const generalTotal = general + religious;
  const generalEligible = Math.min(generalTotal, generalLimit);
  const generalExcess = generalTotal - generalEligible;

  // ── 5) 특례+일반 합산 축 — 1천만원 이하 15%, 초과분 30% ──
  //     (yearEndTaxCalculator.ts donationCredit 산식과 동일 수치)
  const axisBase = statutoryEligible + generalEligible;
  const generalAxisLowBase = Math.min(axisBase, C.GENERAL_HIGH_THRESHOLD);
  const generalAxisHighBase = Math.max(axisBase - C.GENERAL_HIGH_THRESHOLD, 0);
  const generalAxisCredit = Math.round(
    generalAxisLowBase * C.GENERAL_RATE_LOW +
      generalAxisHighBase * C.GENERAL_RATE_HIGH
  );

  return {
    earnedIncomeAmount,
    politicalEligible,
    hometownEligible,
    statutoryEligible,
    generalEligible,
    generalLimit,
    politicalExcess,
    hometownExcess,
    statutoryExcess,
    generalExcess,
    carryoverTotal: statutoryExcess + generalExcess,
    politicalCredit,
    hometownCredit,
    generalAxisCredit,
    generalAxisLowBase,
    generalAxisHighBase,
    totalCredit: politicalCredit + hometownCredit + generalAxisCredit,
    hometownGiftValue,
  };
}
