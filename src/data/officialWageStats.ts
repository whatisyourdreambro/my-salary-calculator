// "내 연봉은 상위 몇 %인가"에 답하는 공식 통계 — 국세청 근로소득 연말정산 신고 현황.
//
// 자료: 국세통계포털(TASIS) 2025년 귀속, 2026-12-23 공개(표 4-2-11·4-2-16·4-2-3). 숫자는 scripts/data/official-wage-inputs.json,
//   만든 법과 맞춰 본 결과는 scripts/gen-wage-stats.ts 에 있다.
// 급여 구간의 경계 14곳(1천만~10억원)의 비율은 발표값이고, 그 사이는 2024년 귀속 1% 자료의 모양을 따라 셈한 값이다.
//   발표된 10분위 평균과 0.2% 안에서 맞고(맨 아래 10분위만 0.5%), 비율로는 상위 50% 안에서 0.05%포인트, 그 아래에서 0.1%포인트쯤 다를 수 있다.
//   그래서 화면에는 상위 50% 안이면 소수 첫째 자리까지, 그 아래는 1% 단위로만 적는다(topPercentLabel).
//
// ★ 해마다 12월 하순에 한 해씩 새로 나온다. 새 표가 나오면 입력 파일의 숫자와 아래 연도를 함께 바꾸고 생성기를 다시 돌린다.
//   1% 단위 자료(공공데이터포털 15082063)는 이듬해 2월 하순에 나온다 — 2025년 귀속은 2027-02-26 예정.

import { payAtTopPercent, topPercentAt, type WageCurve } from "@/lib/wageCurve";
import { WAGE_BORDERS_2025, WAGE_FILERS_2025, WAGE_LINES_2025, WAGE_MEAN_2025 } from "./officialWageCurve.generated";

/** 연봉에 들어 있다고 보는 비과세 식대(월 20만원) — 사이트 계산의 기본값과 같다. 통계의 총급여는 비과세를 뺀 금액이다 */
export const NON_TAXABLE_MEAL_MANWON = 240;

/** 상위 0.1~0.9%, 1~99% — 생성기의 묶음 순서와 같다 */
const BORDER_PERCENTS = Array.from({ length: 108 }, (_, i) => (i < 9 ? (i + 1) / 10 : i - 8));

/** [총급여 만원, 그보다 많이 받은 사람의 비율 %] */
export const OFFICIAL_WAGE_CURVE: WageCurve = [
  ...WAGE_LINES_2025.map(([gross, above]): [number, number] => [gross, (above / WAGE_FILERS_2025) * 100]),
  ...WAGE_BORDERS_2025.map((gross, i): [number, number] => [gross, BORDER_PERCENTS[i]]),
].sort((a, b) => b[0] - a[0] || a[1] - b[1]);

const OVER_100M = WAGE_LINES_2025.find(([gross]) => gross === 10_000)![1];

export const OFFICIAL_WAGE_STATS = {
  /** 귀속 연도 */
  year: 2025,
  /** 신고 인원 */
  filers: WAGE_FILERS_2025,
  /** 신고 인원, 만 명 */
  filersManPeople: Math.round(WAGE_FILERS_2025 / 10_000),
  /** 1인당 평균 총급여, 만원 */
  meanManwon: WAGE_MEAN_2025,
  /** 한가운데(상위 50%) 총급여, 만원 — 발표값이 아니라 셈한 값이라 10만원 단위로 */
  medianManwon: Math.round(payAtTopPercent(OFFICIAL_WAGE_CURVE, 50) / 10) * 10,
  /** 총급여 1억원 초과 */
  over100m: { people: OVER_100M, manPeople: Math.round(OVER_100M / 10_000), sharePercent: Math.round((OVER_100M / WAGE_FILERS_2025) * 1000) / 10 },
  source: "국세청 국세통계포털(TASIS) 2025년 귀속 근로소득 연말정산 신고 현황, 2026-12-23 공개",
  sourceHref: "https://tasis.nts.go.kr",
} as const;

/** 총급여(만원)보다 많이 받은 사람의 비율(%) */
export const grossTopPercent = (grossManwon: number): number => topPercentAt(OFFICIAL_WAGE_CURVE, grossManwon);

/** 연봉(만원, 식대 월 20만원 포함)의 총급여 */
export const grossOfSalary = (annualManwon: number): number => Math.max(0, annualManwon - NON_TAXABLE_MEAL_MANWON);

/** 연봉(만원, 식대 월 20만원 포함)이 상위 몇 % 인지 */
export const salaryTopPercent = (annualManwon: number): number => grossTopPercent(grossOfSalary(annualManwon));

/** 화면에 적는 금액 — 셈한 값이라 1억원부터는 100만원, 그 아래는 10만원 단위로 */
export const roundPay = (manwon: number): number => (manwon >= 10_000 ? Math.round(manwon / 100) * 100 : Math.round(manwon / 10) * 10);

/** 상위 몇 % 에 드는 총급여(만원, 반올림) */
export const grossAtTop = (topPercent: number): number => roundPay(payAtTopPercent(OFFICIAL_WAGE_CURVE, topPercent));

/** 상위 몇 % 에 드는 연봉(만원, 식대 월 20만원 포함, 반올림) */
export const salaryAtTop = (topPercent: number): number =>
  roundPay(payAtTopPercent(OFFICIAL_WAGE_CURVE, topPercent) + NON_TAXABLE_MEAL_MANWON);

/** "33.5%"·"58%"·"0.42%" — 맞다고 할 수 있는 자리까지만 */
export function topPercentLabel(topPercent: number): string {
  if (topPercent < 1) return `${Math.max(0.03, Math.round(topPercent * 100) / 100)}%`;
  if (topPercent < 49.95) return `${Math.round(topPercent * 10) / 10}%`;
  return `${Math.min(99, Math.round(topPercent))}%`;
}

export interface OfficialWageTier {
  /** 카드 가운데에 크게 적는 말 — "상위 33.5%" */
  headline: string;
  name: string;
  icon: string;
  color: string;
}

/** [이 비율 안이면, 이름, 그림, 색] — 첫 등급은 총급여 1억원 초과 */
const TIERS = [
  [OFFICIAL_WAGE_STATS.over100m.people / WAGE_FILERS_2025 * 100, "CHALLENGER", "👑", "from-blue-400 to-cyan-300"],
  [10, "GRANDMASTER", "🔥", "from-yellow-400 to-orange-400"],
  [20, "MASTER", "🦁", "from-red-500 to-orange-400"],
  [30, "DIAMOND", "💎", "from-sky-400 to-blue-500"],
  [40, "PLATINUM", "☘️", "from-teal-400 to-green-400"],
  [50, "GOLD", "🥇", "from-yellow-500 to-amber-400"],
  [100, "SILVER", "🥈", "from-slate-300 to-slate-400"],
] as const;

/** 연봉 카드의 위치와 등급 */
export function officialWageTier(grossManwon: number): OfficialWageTier {
  const topPercent = grossTopPercent(grossManwon);
  const [, name, icon, color] = TIERS.find(([limit]) => topPercent <= limit) ?? TIERS[TIERS.length - 1];
  return { headline: `상위 ${topPercentLabel(topPercent)}`, name, icon, color };
}
