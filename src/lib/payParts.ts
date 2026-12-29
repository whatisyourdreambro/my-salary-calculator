// 월급 하나가 어디로 가는지 — 막대·고리·표가 함께 쓰는 몫과 색 (2026-12-27).
//
// 색은 globals.css 의 --pay-* 이고, 밝은 화면·어두운 화면 모두 색각 이상에서도 이웃한 몫이 구별되는 조합으로 골랐다
// (이웃 색 차이 ΔE 15 이상, 바탕과의 대비 3:1 이상 — 2026-12-27 계산). 순서를 바꾸면 다시 재야 한다.
// 색은 언제나 같은 몫을 뜻한다: 실수령 = 파랑, 국민연금 = 청록, 건강보험·장기요양 = 풀빛, 고용보험 = 보라, 세금 = 주황.

export type PayKey = "net" | "pension" | "health" | "work" | "tax";

export interface PayPart {
  key: PayKey;
  label: string;
  value: number;
  color: string;
}

export type MonthlyPay = {
  monthlyNet: number;
  pension: number;
  health: number;
  longTermCare: number;
  employment: number;
  incomeTax: number;
  localTax: number;
};

export const payColor = (key: PayKey) => `var(--pay-${key})`;
const part = (key: PayKey, label: string, value: number): PayPart => ({ key, label, value, color: payColor(key) });

/** 다섯 몫 — 결과 카드의 막대 */
export const payParts = (pay: MonthlyPay): PayPart[] => [
  part("net", "실수령", pay.monthlyNet),
  part("pension", "국민연금", pay.pension),
  part("health", "건강보험·장기요양", pay.health + pay.longTermCare),
  part("work", "고용보험", pay.employment),
  part("tax", "세금", pay.incomeTax + pay.localTax),
];

/** 세 몫 — 한눈에 보는 고리와 첫 화면의 막대. 4대보험은 한 색(청록)으로 묶는다 */
export const payGroups = (pay: MonthlyPay): PayPart[] => [
  part("net", "실수령", pay.monthlyNet),
  part("pension", "4대보험", pay.pension + pay.health + pay.longTermCare + pay.employment),
  part("tax", "세금", pay.incomeTax + pay.localTax),
];
