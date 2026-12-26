// /calc/bonus-dc-pension (성과급 퇴직연금(DC) 계산기) 계산부 — 화면 코드는 src/app/calc/bonus-dc-pension/Client.tsx.
//
// 같은 성과급을 현금으로 받을 때와 회사가 퇴직연금(DC) 계좌에 넣을 때, 퇴직할 때 남는 돈을 견준다.
//  - 현금 쪽: 적립할 몫은 성과급의 맨 윗부분이다. 전체 성과급의 세후에서 나머지 성과급의 세후를 뺀다.
//  - 적립 쪽: 정해진 방법으로 적립한 급여는 그해 근로소득이 아니고(소득세법 시행령 제38조 제2항, 시행규칙 제15조의4),
//    퇴직할 때 퇴직소득세를 낸다. 적립금이 있을 때와 없을 때의 퇴직소득세를 빼서 늘어난 세금을 구한다
//    (소득세법 제48조·제55조 제2항). 연금으로 나눠 받으면 그 세금의 70·60·50%만 낸다(제129조 제1항 제5호의3).
// 세율과 요율은 사이트에 이미 있는 셋만 쓴다: calcBonusNet, INSURANCE_RATES_2027, retirementIncomeTaxWithLocal.
//
// 건강·장기요양보험료는 적립한 돈에 붙지 않는 것으로 셈한다(국민건강보험법 시행령 제33조 — 보수에서 퇴직금 제외).
// 성과급 적립을 직접 다룬 국민건강보험공단 안내는 찾지 못해(2026-12-26), 붙는다고 볼 때의 값(healthSensitivity)을 함께 낸다.
// 공단 안내를 확인하면 그 값과 화면의 셋째 안내 문장을 지운다.

import { calcBonusNet, type BonusNetResult } from "@/lib/bonusTaxCalc";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { retirementIncomeTaxWithLocal } from "@/lib/severanceVsPension";
import { INSURANCE_RATES_2027 } from "@/lib/taxConstants2027";

/** 이자·배당소득 원천징수 15.4% (소득세 14% + 지방소득세 1.4%) — 현금으로 받아 굴린 쪽의 수익에서 뗀다 */
export const INTEREST_TAX_RATE = 0.154;

/** 받는 방법과 퇴직소득세 가운데 실제로 내는 몫 (소득세법 제129조 제1항 제5호의3, 연금 실제 수령연차 기준) */
export const RECEIVE_METHODS = [
  { id: "lump", label: "한 번에", taxFactor: 1 },
  { id: "annuity10", label: "연금 1~10년째", taxFactor: 0.7 },
  { id: "annuity20", label: "연금 11~20년째", taxFactor: 0.6 },
  { id: "annuity21", label: "연금 21년째부터", taxFactor: 0.5 },
] as const;
export type ReceiveMethod = (typeof RECEIVE_METHODS)[number]["id"];

/** 입력 범위 [최소, 최대]. 넣는 해는 총 근속연수를 넘을 수 없고, 남은 해는 근속연수에서 넣는 해를 뺀 만큼까지다 */
export const BONUS_DC_LIMITS = {
  ratio: [0, 100],
  tenure: [1, 60],
  times: [1, 40],
  yearsLeft: [0, 40],
  returnRate: [-20, 20],
} as const;

export interface BonusDcPensionInput {
  /** 연봉 (원, 세전, 성과급 제외) */
  salary: number;
  /** 한 해 성과급 (원, 세전) */
  bonus: number;
  /** 적립 비율 (%) — 회사 퇴직연금규약의 비율 */
  ratio: number;
  /** 몇 해 넣는지 (1 이상, 총 근속연수 이하) */
  times: number;
  /** 퇴직할 때 총 근속연수 (년) */
  tenure: number;
  /** 성과급과 따로 받을 퇴직금 (원). 비우면(null) 연봉 ÷ 12 × 근속연수로 어림한다 */
  otherSeverance?: number | null;
  /** 마지막으로 넣고 퇴직까지 남은 해 (년) */
  yearsLeft?: number;
  /** 연 수익률 (%) */
  returnRate?: number;
  /** 받는 방법 */
  receive?: ReceiveMethod;
}

export type NormalizedBonusDcInput = Required<Omit<BonusDcPensionInput, "otherSeverance">> & { otherSeverance: number };

export interface BonusDcPensionResult {
  /** 범위에 맞춘 입력 — 화면의 칸과 안내가 이 값을 쓴다 */
  input: NormalizedBonusDcInput;
  /** 한 해에 적립하는 돈 */
  deposit: number;
  /** 넣은 돈의 합계 */
  depositTotal: number;
  /** 지금 통장에 덜 들어오는 돈 — 적립할 몫을 현금으로 받았다면 세후로 얼마인가 (한 해) */
  lessNow: number;
  /** 현금으로 받을 때 빠지는 비율 (%) */
  cashDeductedPct: number;
  /** 퇴직할 때의 적립금 */
  accumulated: number;
  /** 현금으로 받아 굴렸을 때 퇴직할 때의 돈 */
  cashKept: number;
  /** 적립금 때문에 늘어나는 퇴직소득세 (지방소득세 포함, 한 번에 받을 때) */
  extraTax: number;
  /** 늘어나는 퇴직소득세 ÷ 적립금 (%) */
  extraTaxPct: number;
  /** 고른 방법으로 받을 때 실제로 내는 세금 */
  taxPaid: number;
  /** 퇴직할 때 받는 돈 */
  atRetirement: number;
  /** 퇴직할 때 받는 돈 − 현금으로 받아 굴렸을 때 (0보다 크면 적립 쪽이 더 남는다) */
  difference: number;
  /** 적립금이 몇 % 줄면 현금과 같아지는가. 지금도 현금 쪽이 같거나 많으면 null */
  breakEvenLossPct: number | null;
  /** 건강·요양보험료가 적립한 돈에도 붙는다고 볼 때 퇴직할 때 받는 돈 */
  healthSensitivity: number;
  /** 성과급을 모두 현금으로 받는 해의 공제 내역 */
  allCash: BonusNetResult;
  /** 적립하고 남은 성과급만 현금으로 받는 해의 공제 내역 */
  afterDeposit: BonusNetResult;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const finite = (value: number | null | undefined, fallback: number) =>
  typeof value === "number" && Number.isFinite(value) ? value : fallback;

export function normalizeBonusDcInput(input: BonusDcPensionInput): NormalizedBonusDcInput {
  const salary = Math.max(0, finite(input.salary, 0));
  const tenure = clamp(Math.trunc(finite(input.tenure, 1)), ...BONUS_DC_LIMITS.tenure);
  const times = clamp(Math.trunc(finite(input.times, 1)), 1, Math.min(BONUS_DC_LIMITS.times[1], tenure));
  return {
    salary,
    bonus: Math.max(0, finite(input.bonus, 0)),
    ratio: clamp(finite(input.ratio, 0), ...BONUS_DC_LIMITS.ratio),
    tenure,
    times,
    otherSeverance: Math.max(0, finite(input.otherSeverance, Math.round((salary / 12) * tenure))),
    // 해마다 연말에 한 번 넣으므로 넣는 해와 남은 해를 더하면 총 근속연수를 넘을 수 없다
    yearsLeft: clamp(Math.trunc(finite(input.yearsLeft, 0)), 0, Math.min(BONUS_DC_LIMITS.yearsLeft[1], tenure - times)),
    returnRate: clamp(finite(input.returnRate, 0), ...BONUS_DC_LIMITS.returnRate),
    receive: input.receive ?? "lump",
  };
}

/** 받는 돈이 현금 쪽과 같아지는 적립금 감소율(%) — 받는 돈은 적립금이 줄면 함께 줄기만 하므로 이분 탐색으로 찾는다 */
function findBreakEvenLossPct(netOf: (accumulated: number) => number, accumulated: number, cashKept: number): number | null {
  if (!(accumulated > 0) || netOf(accumulated) <= cashKept) return null;
  let low = 0;
  let high = 1;
  for (let i = 0; i < 60; i++) {
    const middle = (low + high) / 2;
    if (netOf(accumulated * (1 - middle)) > cashKept) low = middle;
    else high = middle;
  }
  return high * 100;
}

export function calculateBonusDcPension(rawInput: BonusDcPensionInput): BonusDcPensionResult {
  const input = normalizeBonusDcInput(rawInput);
  const { salary, bonus, times, tenure, otherSeverance, yearsLeft } = input;
  const rates = INSURANCE_RATES_2027;

  // 1) 한 해에 적립하는 돈
  const deposit = Math.round((bonus * input.ratio) / 100);

  // 2) 그 돈을 현금으로 받았다면 — 성과급의 맨 윗부분이므로 전체의 세후에서 나머지의 세후를 뺀다
  const allCash = calcBonusNet(salary, bonus, 0, true, rates);
  const afterDeposit = calcBonusNet(salary, bonus - deposit, 0, true, rates);
  const lessNow = allCash.net - afterDeposit.net;

  // 3)·4) 해마다 연말에 넣고 퇴직할 때까지 굴린다. 현금 쪽은 수익에서 이자·배당 세금을 뗀다(손실이면 뗄 세금이 없다)
  const growth = input.returnRate / 100;
  const cashGrowth = growth >= 0 ? growth * (1 - INTEREST_TAX_RATE) : growth;
  let accumulated = 0;
  let cashKept = 0;
  for (let i = 1; i <= times; i++) {
    const years = times - i + yearsLeft;
    accumulated += deposit * Math.pow(1 + growth, years);
    cashKept += lessNow * Math.pow(1 + cashGrowth, years);
  }

  // 5) 늘어나는 퇴직소득세 = 적립금이 있을 때 − 없을 때
  const taxWithoutDeposit = retirementIncomeTaxWithLocal(otherSeverance, tenure);
  const extraTaxOf = (amount: number) => retirementIncomeTaxWithLocal(otherSeverance + amount, tenure) - taxWithoutDeposit;
  const extraTax = extraTaxOf(accumulated);

  // 6) 한 번에 받으면 전부, 연금으로 받으면 70·60·50%만 낸다
  const taxFactor = RECEIVE_METHODS.find((method) => method.id === input.receive)?.taxFactor ?? 1;
  const taxPaid = Math.round(extraTax * taxFactor);
  const netOf = (amount: number) => amount - Math.round(extraTaxOf(amount) * taxFactor);
  const atRetirement = Math.round(accumulated - taxPaid);
  const cashKeptWon = Math.round(cashKept);

  return {
    input,
    deposit,
    depositTotal: deposit * times,
    lessNow,
    cashDeductedPct: deposit > 0 ? (1 - lessNow / deposit) * 100 : 0,
    accumulated: Math.round(accumulated),
    cashKept: cashKeptWon,
    extraTax,
    extraTaxPct: accumulated > 0 ? (extraTax / accumulated) * 100 : 0,
    taxPaid,
    atRetirement,
    difference: atRetirement - cashKeptWon,
    // 7) 적립금이 몇 % 줄면 현금과 같아지는가
    breakEvenLossPct: findBreakEvenLossPct(netOf, accumulated, cashKept),
    healthSensitivity:
      atRetirement - Math.round(deposit * times * rates.HEALTH_INSURANCE * (1 + rates.LONG_TERM_CARE_RATIO)),
    allCash,
    afterDeposit,
  };
}

/** 원 → "1억 1,252만원". 1만원이 안 되는 금액은 "8,200원"처럼 원으로 적는다 */
export function formatWonKorean(won: number): string {
  if (Math.abs(won) < 10_000) return `${Math.round(won).toLocaleString("ko-KR")}원`;
  return `${won < 0 ? "-" : ""}${formatManwonKorean(Math.round(Math.abs(won) / 10_000))}`;
}
