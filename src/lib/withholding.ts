// 대금을 줄 때 미리 떼는 세금 — 3.3%·2.2%(인적용역 사업소득), 3.3%(그대로 남는 업종), 8.8%(강연료·원고료 같은 기타소득). 원 단위까지.
//
// 근거 (2026-12-27 원문 확인, https://www.law.go.kr/법령/소득세법/(22151,20261222))
//  - 소득세법 제129조 제1항 제3호: 원천징수대상 사업소득은 100분의 2. 의료보건 용역(시행령에서 정함), 보험모집, 방문판매·후원방문판매,
//    음료품 배달은 100분의 3 그대로. 부칙 제16조: 2027년 1월 1일 이후 '지급하는' 소득부터 — 일한 날이 아니라 돈을 주는 날이 기준이다.
//    2026년 12월 31일까지 지급분은 종전 100분의 3.
//  - 같은 항 제6호 라목: 기타소득금액의 100분의 20. 시행령 제87조 제1호의2: 일시적 인적용역(강연료 등)과 원고료·인세는 받은 돈의 60%가 필요경비.
//    → 받은 돈의 8%. 제84조 제3호: 기타소득금액이 건별 5만원 이하면 과세하지 않는다 → 받은 돈 125,000원까지 0원.
//  - 지방세법 제103조의13: 지방소득세는 떼는 소득세의 100분의 10.
//  - 끝수: 국고금 관리법 제47조(소득세), 지방회계법 제55조(지방소득세) — 10원 미만은 셈하지 않는다.
//  - 소득세법 제86조의 '1,000원 미만은 떼지 않는다'는 인적용역에는 쓰지 않는다(시행령 제149조의3, 국세청: 2024년 7월 1일 지급분부터).
//    의료보건 용역에는 남아 있지만 33,333원 이하의 대금에만 걸려 여기서는 셈하지 않는다.

/** 이 날 이후에 지급하는 대금부터 2.2% */
export const CUT_FROM = "2027-01-01";

export const WITHHOLDING = {
  /** 인적용역, 2026년 12월 31일까지 지급 */
  33: { percent: 3 },
  /** 인적용역, 2027년 1월 1일부터 지급 */
  22: { percent: 2 },
  /** 의료보건·보험모집·방문판매·음료 배달 — 2027년에도 그대로 */
  34: { percent: 3 },
  /** 강연료·원고료 같은 기타소득 — 필요경비 60% */
  88: { percent: 8, freeUpTo: 125_000 },
} as const satisfies Record<number, { percent: number; freeUpTo?: number }>;

export type WithholdingKind = keyof typeof WITHHOLDING;

export interface Withheld {
  gross: number;
  /** 소득세 */
  income: number;
  /** 지방소득세 */
  local: number;
  tax: number;
  net: number;
}

/** 세금 떼기 전 금액에서 떼는 세금과 받는 돈 */
export function withheld(gross: number, kind: WithholdingKind): Withheld {
  const won = Math.max(0, Math.floor(gross) || 0);
  const { percent } = WITHHOLDING[kind];
  const income = kind === 88 && won <= WITHHOLDING[88].freeUpTo ? 0 : Math.floor((won * percent) / 1000) * 10;
  const local = Math.floor(income / 100) * 10;
  return { gross: won, income, local, tax: income + local, net: won - income - local };
}

/** 끝에 붙은 0 의 수 */
const zeros = (won: number) => /0*$/.exec(String(won))![0].length;

/**
 * 통장에 net 을 받으려면 얼마로 계약해야 하나 — 떼고 나서 꼭 net 이 되는 금액.
 * 끝수를 버리므로 나눗셈만으로는 몇 원 어긋난다. 어림값의 조금 아래에서 1원씩 올려 맞춘다. 금액이 1원 오를 때 받는 돈은 1원 늘거나 줄기만 하므로 꼭 맞는 금액이 있다.
 * 같은 돈이 되는 금액이 몇 원 사이에 여럿이면 가장 딱 떨어지는 것을 고른다(1,467,000원 ← 1,499,980원이 아니라 1,500,000원).
 */
export function grossFor(net: number, kind: WithholdingKind): number {
  const want = Math.max(0, Math.floor(net) || 0);
  if (kind === 88 && want <= WITHHOLDING[88].freeUpTo) return want;
  let gross = Math.max(want, Math.floor(want / (1 - (WITHHOLDING[kind].percent * 1.1) / 100)) - 25);
  while (withheld(gross, kind).net < want) gross += 1;
  let best = gross;
  for (let next = gross + 1; next <= gross + 40; next++) if (withheld(next, kind).net === want && zeros(next) > zeros(best)) best = next;
  return best;
}
