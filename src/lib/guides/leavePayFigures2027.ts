// src/lib/guides/leavePayFigures2027.ts
//
// 연차수당 글(annual-leave-refund-2026)의 세전·세후 금액과 항목별 공제 — 글에 숫자로 적지 않고 사이트 엔진으로 셈한다 (2026-12-27).
//
//  - 하루치 = 월급 ÷ 209시간 × 8시간 (computeOrdinaryWage — 근로기준법 시행령 제6조). 월급이 모두 통상임금이고 하루 8시간 일한다고 본다.
//  - 빠지는 돈 = 그 연봉에 수당을 더했을 때 한 해에 늘어나는 소득세·지방소득세와 4대보험료 (calcBonusNet — /calc/vacation-pay 와 같은 계산).
//    본인 공제만 넣는다. 떼는 때는 항목마다 다르다 — 글의 광고 아래 표에 적는다.
//  - 요율은 2027년으로 고정한다. 안 쓴 연차의 수당은 새해 첫 급여일에 많이 받고, 글이 2027년을 말하기 때문이다. /calc/vacation-pay 는 현행 요율
//    포인터를 따르므로 2027-01-01 부터 이 글과 같은 금액이 나온다. 고용보험 요율이 바뀌면(taxConstants2027.ts 의 provisional) 여기도 함께 바뀐다.
//  - 값은 y27MailAndLeavePay.test.ts 가 손으로 셈한 값과 견준다. 서버 전용(글 본문을 만드는 모듈에서만 가져온다).
import { calcBonusNet } from "@/lib/bonusTaxCalc";
import { computeOrdinaryWage } from "@/lib/ordinaryWage";
import { INSURANCE_RATES_2027 } from "@/lib/taxConstants2027";

/** 글이 보여 주는 월급(원)과 안 쓴 연차 일수 */
export const LEAVE_PAY_MONTHLY = [3_000_000, 4_000_000] as const;
export const LEAVE_PAY_DAYS = [5, 10, 15] as const;

export interface LeavePayFigure {
  /** 하루치(원, 소수 유지) */
  daily: number;
  /** 세전 수당(원) */
  gross: number;
  /** 소득세 + 지방소득세 */
  tax: number;
  /** 국민연금 */
  pension: number;
  /** 건강보험 + 장기요양 */
  health: number;
  /** 고용보험 */
  employment: number;
  /** 빠지는 돈 모두 */
  deductions: number;
  /** 세후(원) */
  net: number;
}

/** 월급(원)과 안 쓴 연차 일수 → 세전·세후 — 2027년 요율 */
export function leavePay2027(monthlyPay: number, days: number): LeavePayFigure {
  const { daily } = computeOrdinaryWage({ monthlyBase: monthlyPay, monthlyFixedAllowance: 0, annualBonus: 0 });
  const gross = Math.round(daily * days);
  const b = calcBonusNet(monthlyPay * 12, gross, undefined, true, INSURANCE_RATES_2027);
  const tax = b.incomeTaxDelta + b.localTaxDelta;
  const deductions = tax + b.pensionDelta + b.healthDelta + b.empInsDelta;
  return { daily, gross, tax, pension: b.pensionDelta, health: b.healthDelta, employment: b.empInsDelta, deductions, net: gross - deductions };
}

/** 글이 첫 문장과 광고 아래 표에서 드는 예 — 월급 300만원, 10일치 */
export const LEAVE_PAY_EXAMPLE = leavePay2027(3_000_000, 10);

/** 원 → "114만 8천" (천원에서 반올림, '원'은 붙이지 않는다). 1만원 미만은 "9천" */
export function manCheon(won: number): string {
  const thousands = Math.round(won / 1_000);
  const man = Math.floor(thousands / 10);
  const cheon = thousands % 10;
  return [man > 0 ? `${man.toLocaleString("ko-KR")}만` : "", cheon > 0 ? `${cheon}천` : ""].filter(Boolean).join(" ") || "0";
}

/** 글에 넣는 금액 — "114만 / 8천원"으로 줄이 나뉘지 않게 */
export const manCheonHtml = (won: number): string => manCheon(won).replace(" ", "&nbsp;");

/** 표 한 칸 — 앞이 세전, 뒤가 세후. 휴대폰에서는 두 줄 */
export const leavePayCell = (monthlyPay: number, days: number): string => {
  const f = leavePay2027(monthlyPay, days);
  return `${manCheonHtml(f.gross)} → <br class="sm:hidden"><strong>${manCheonHtml(f.net)}원</strong>`;
};
