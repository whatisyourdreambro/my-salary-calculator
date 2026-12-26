// src/lib/salary-data/careerEstimate.ts
//
// 공시 평균연봉과 평균 근속으로 어림한 연차별 연봉 — 상장사 쪽(/salary-db/listed/[stockCode])과 업종 순위 표의 신입 칸 (2026-12-26).
//
// 왜: 상장사 쪽에는 전 직원 평균만 있었다. 회사 이름으로 찾아온 사람이 먼저 묻는 것은 신입과 연차별 금액인데,
//     사업보고서에는 그 값이 없다. 그래서 공시 값 둘로 어림하고, 화면에 어림이라고 적는다.
//
// 신입(1~2년 차): 초봉이 확인된 회사(entryPayReported.ts)에 맞춘 식 ln(신입) = a + b·ln(공시 평균).
//     한 곳씩 빼고 다시 맞춰 보면 평균 8.6% 빗나가고, 44곳 가운데 38곳이 15% 안에 든다(y27ListedCareer.test.ts 가 다시 셈한다).
// 3년 차부터: 신입에서 공시 평균(평균 근속 해)까지 이어지는 선. 오르는 모양은 자세한 회사 쪽 132곳의 연봉표에서 온 값이고,
//     근속이 짧은 회사는 경력직이 많아 평균 근속을 5년으로 본다. 그 132곳 표와 견주면 5~6% 다르다.
//     평균 근속이 공시에 없으면 10년으로 보고, 화면에 그렇게 적는다.
// 모두 성과급을 더한 첫해·그해 총액이고 100만원 단위로 반올림한다.
//
// ★ 순수 함수만 — 회사 자료를 import 하지 않는다.

/** 초봉이 확인된 회사로 맞춘 식의 상수와, 한 곳씩 빼고 본 오차 */
export const ENTRY_FIT = { a: 3.2679, b: 0.5852, companies: 44, meanErrorPct: 9, within15: 38 } as const;

/** 연차 → 신입 대비 배수 */
const SHAPE: readonly (readonly [years: number, times: number])[] = [
  [1.5, 1],
  [4, 1.2],
  [8, 1.55],
  [13, 1.95],
  [25, 2.35],
];

function shapeAt(years: number): number {
  if (years <= SHAPE[0][0]) return SHAPE[0][1];
  for (let i = 1; i < SHAPE.length; i++) {
    const [x0, y0] = SHAPE[i - 1];
    const [x1, y1] = SHAPE[i];
    if (years <= x1) return y0 + ((y1 - y0) * (years - x0)) / (x1 - x0);
  }
  return SHAPE[SHAPE.length - 1][1];
}

export interface CareerRow {
  /** 화면에 쓰는 연차 이름 */
  label: string;
  /** 어림한 연봉(만원, 100만원 단위) */
  manwon: number;
}

export interface CareerEstimate {
  entry: number;
  rows: readonly CareerRow[];
  /** 평균 근속이 공시에 없어 ASSUMED_TENURE 로 셈했는지 */
  tenureAssumed: boolean;
}

export interface CareerInput {
  avgSalaryManwon: number;
  avgTenureYears?: number;
  employeeCount: number;
  /** DART 업종 코드와 공시 이름 — 지주회사이고 직원이 300명보다 적으면 본사 경력직 평균이라 어림하지 않는다 */
  ksicCode?: string;
  nameKo?: string;
  /** 종목코드 — 9로 시작하면 외국 회사의 지주회사라 국내 초봉 식을 쓸 수 없다 */
  stockCode?: string;
}

export const ASSUMED_TENURE = 10;
/** 이보다 직원이 적은 회사는 어림하지 않는다 */
export const MIN_EMPLOYEES = 50;
/** 지주회사는 이보다 직원이 적으면 어림하지 않는다 */
export const MIN_HOLDING_EMPLOYEES = 300;

/**
 * 지주회사인지 — 업종 코드가 지주회사(6499*)나 회사 본부(715*)이거나 이름이 '홀딩스'·'지주'로 끝난다.
 * 업종 코드만 보면 놓친다: 세아홀딩스(63명)는 철강, NICE(50명)는 회사 본부로 적혀 있어 본사 평균이 '신입이 가장 높은 회사'로 나왔다(2026-12-26).
 */
export const isHoldingCompany = (c: Pick<CareerInput, "ksicCode" | "nameKo">): boolean =>
  /^(?:6499|715)/.test(c.ksicCode ?? "") || /(?:홀딩스|지주)$/.test(c.nameKo ?? "");
const round100 = (manwon: number) => Math.round(manwon / 100) * 100;

/** 어림할 수 없는 회사(직원 50명 미만, 직원이 적은 지주회사, 외국 회사, 신입이 평균과 구분되지 않는 곳)는 null */
export function careerEstimate(c: CareerInput): CareerEstimate | null {
  if (c.employeeCount < (isHoldingCompany(c) ? MIN_HOLDING_EMPLOYEES : MIN_EMPLOYEES)) return null;
  if (c.stockCode?.startsWith("9")) return null;
  const tenure = c.avgTenureYears || ASSUMED_TENURE;
  const avg = c.avgSalaryManwon;
  const entry = Math.exp(ENTRY_FIT.a + ENTRY_FIT.b * Math.log(avg));
  if (entry > avg * 0.97) return null;
  const power = Math.log(avg / entry) / Math.log(shapeAt(Math.max(tenure, 5)));
  const bounded = Math.min(Math.max(power, 0.3), 1.25);
  const at = (times: number) => round100(entry * times ** bounded);
  return {
    entry: round100(entry),
    tenureAssumed: !c.avgTenureYears,
    rows: [
      { label: "신입·2년 차", manwon: round100(entry) },
      { label: "3~5년 차", manwon: at(SHAPE[1][1]) },
      { label: "6~10년 차", manwon: at(SHAPE[2][1]) },
      { label: "11~15년 차", manwon: at(SHAPE[3][1]) },
    ],
  };
}
