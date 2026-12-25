// samsung-bonus 순수 계산 모듈 — React·Next 의존 없음 (vitest 회귀 테스트가 직접 import).
// shared.tsx 가 그대로 재수출하므로 Client·시뮬레이터의 "./shared" import 는 바뀌지 않는다.
// 2026-09-21 S2-0 배치: 계산 로직·사업부 데이터를 shared.tsx(use client)에서 분리.

import { PENSION_BASE_2026, type InsuranceRates } from "@/lib/taxConstants2026";
import { CURRENT_INSURANCE_RATES } from "@/config/currentRates";
import { estimateAnnualIncomeTax2026 } from "@/lib/bonusTaxCalc";
import { OPI1_DEFAULT_RATE } from "./opiData";

// ────────────────────────────────────────────────────────────
// 고정 정책 변수 (공개 노사 합의 보도 기반)
// ────────────────────────────────────────────────────────────
export const FIXED_RERATE = 10.5; // DS부문 영업이익의 10.5% — OPI2(특별경영성과급) 재원 (한국경제 2026-05-21·EBN 2026-10-07 보도)
export const FIXED_BU_RATIO = 4; // 부문 : 사업부 = 4 : 6
export const FIXED_SA_RATIO = 6;
/** OPI1(기본 성과인센티브) 계산기 기본값 — 정본은 opiData.ts (연봉 대비 %, 상한 50) */
export const FIXED_OPI1_RATE = OPI1_DEFAULT_RATE;
export const REFERENCE_SALARY = 80_000_000; // 본인 연봉 비례 기준 (평균 8천만원)

// 보도된 지급 조건(DS부문 연간 영업이익, 한국경제 2026-05-21 보도):
// • 2026~2028: 영업이익 200조 이상 → 성과급 풀 활성화
// • 2029~2035 (향후 7년): 영업이익 100조 이상 → 성과급 풀 활성화
export function getThreshold(year: number): number {
  if (year >= 2026 && year <= 2028) return 200;
  if (year >= 2029 && year <= 2035) return 100;
  return 0; // 합의 범위 외 — 임계값 정보 없음
}
export function getThresholdPeriod(year: number): string {
  if (year >= 2026 && year <= 2028) return "26~28년 (200조 이상)";
  if (year >= 2029 && year <= 2035) return "29~35년 (100조 이상)";
  return "합의 범위 외";
}

// ────────────────────────────────────────────────────────────
// 세금 로직 — 소득세 증가분은 성과급 계산기 23종 공통 엔진(bonusTaxCalc.estimateAnnualIncomeTax2026)
// 의 연간 결정세액 차이. (2026-09-25 A18: 종전 '산출세액 차이 × (1 − 세액공제 30%)' 가정 대체 —
// 근로소득세액공제는 한도가 있어 비례하지 않는다.)
// 요율은 선택 인자 rates — 기본값은 현행 요율 포인터(src/config/currentRates.ts CURRENT_INSURANCE_RATES,
// 지금은 2026)라 1/1 요율 전환(CURRENT_RATES_YEAR 한 줄)이 공통 엔진 calcBonusNet 과 같이 반영된다
// (2026-11-01 B17 — 런북 docs/next-upgrade-plan-2026-09-11.md §5-1 P-3). 두 결정세액 호출에 같은 요율을
// 넘겨 한 계산 안에서 연도가 섞이지 않게 한다. 2026 요율로 고정할 표면은 INSURANCE_RATES_2026 을
// 명시해 부른다(bonusHome/compEngines.ts). 국민연금 상한 PENSION_BASE_2026 은 7월 주기라 그대로.
// (반환 shape는 UI가 4대보험 4개 행을 분리 렌더링하므로 유지)
// ────────────────────────────────────────────────────────────

// 세금/4대보험 계산. credit = 추가 세액공제 가정(0~50%, 기본 0), applyInsurance = 4대보험 추가 부과 적용 여부,
// rates = 4대보험·지방세 요율(기본 = 현행 요율 포인터)
export function calcSamsungBonusNet(
  salary: number,
  bonusWon: number,
  credit: number,
  applyInsurance: boolean,
  rates: InsuranceRates = CURRENT_INSURANCE_RATES
) {
  if (bonusWon <= 0)
    return { net: 0, deduct: 0, effRate: 0, breakdown: emptyBreakdown() };

  const total = salary + bonusWon;
  const grossIncomeTaxOnBonus = Math.max(
    0,
    estimateAnnualIncomeTax2026(total, rates, applyInsurance ? total : salary) -
      estimateAnnualIncomeTax2026(salary, rates)
  );
  const incomeTaxOnBonus = grossIncomeTaxOnBonus * (1 - credit / 100);
  const localTax = incomeTaxOnBonus * rates.LOCAL_INCOME_TAX_RATIO;

  let nationalPension = 0;
  let healthIns = 0;
  let longTermCare = 0;
  let employment = 0;
  if (applyInsurance) {
    // 국민연금: 기준소득월액 연 상한(2026-07~2027-06: 월 659만 = 연 7,908만원)
    // — 본봉이 상한 미달일 때만 추가 부과
    const pensionBase = Math.max(0, PENSION_BASE_2026.MAX_ANNUAL - salary);
    nationalPension =
      Math.min(bonusWon, pensionBase) * rates.NATIONAL_PENSION;
    // 건강·요양보험의 법정 상한과 실제 보수 신고·정산 시점은 이 간이 모형에 미반영.
    // 고용보험도 입력 성과급에 근로자 요율을 적용하는 비교용 추정이다.
    healthIns = bonusWon * rates.HEALTH_INSURANCE;
    longTermCare = healthIns * rates.LONG_TERM_CARE_RATIO;
    employment = bonusWon * rates.EMPLOYMENT_INSURANCE;
  }
  const insurance = nationalPension + healthIns + longTermCare + employment;

  const deduct = incomeTaxOnBonus + localTax + insurance;
  return {
    net: bonusWon - deduct,
    deduct,
    effRate: (deduct / bonusWon) * 100,
    breakdown: {
      incomeTax: incomeTaxOnBonus,
      localTax,
      nationalPension,
      healthIns,
      longTermCare,
      employment,
    },
  };
}

function emptyBreakdown() {
  return {
    incomeTax: 0,
    localTax: 0,
    nationalPension: 0,
    healthIns: 0,
    longTermCare: 0,
    employment: 0,
  };
}

// ────────────────────────────────────────────────────────────
// 사업부 데이터 — 색맹 보강용 패턴/아이콘 동반
// ────────────────────────────────────────────────────────────

/** 사업부 id 유니온 — 시뮬레이터의 Record<DivisionId, …> 인덱싱이 string 으로 넓어지지 않게 고정 */
export type DivisionId = "memory" | "common" | "foundry";

export type Division = {
  id: DivisionId;
  label: string;
  shortLabel: string;
  color: string;
  bgTint: string;
  defaultCount: number;
  defaultRatio: number;
};

// 기본 가중치 1.0 / 0.55 / 0.05 는 사이트가 정한 추정 보정값이다(2026-10-08 공개 출처 점검: 근거로 쓰던 791/553/252%는
// 공개 기사에서 확인되지 않아 '보도값'이라 부르지 않는다). 보도된 합의는 공통 = 메모리 지급률의 70%,
// 2026년 적자 사업부는 사업부 몫(60%) 없음(부문 공통분 40%는 받음, 2027년분부터는 공통 지급률의 60%만 — 보장이 아니라 줄어드는 것이다: 한국경제 https://www.hankyung.com/article/2026052126211) — 한국경제 2026-05-21. 사용자가 1.0/0.7/0 으로
// UI에서 직접 조정 가능.
export const DIVISIONS: Division[] = [
  {
    id: "memory",
    label: "메모리",
    shortLabel: "M",
    color: "#0145F2",
    bgTint: "#0145F20D",
    defaultCount: 27400,
    defaultRatio: 1.0,
  },
  {
    id: "common",
    label: "공통",
    shortLabel: "C",
    color: "#F59E0B",
    bgTint: "#F59E0B0D",
    defaultCount: 29000,
    defaultRatio: 0.55, // 사이트 추정 보정값 (보도된 합의 0.7)
  },
  {
    id: "foundry",
    label: "파운드리·시스템LSI",
    shortLabel: "F",
    color: "#EF4444",
    bgTint: "#EF44440D",
    defaultCount: 20900,
    defaultRatio: 0.05, // 사이트 추정 보정값 + 2026 적자 사업부 (보도된 합의 0)
  },
];

/** 사업부별 기본 인원(콤마 표기) — Client 초기 state·리셋·해시 복원 공용 */
export function defaultDivisionCounts(): Record<string, string> {
  return Object.fromEntries(
    DIVISIONS.map((d) => [d.id, d.defaultCount.toLocaleString("ko-KR")])
  );
}
/** 사업부별 기본 가중치(문자열) — Client 초기 state·리셋 공용 */
export function defaultDivisionRatios(): Record<string, string> {
  return Object.fromEntries(DIVISIONS.map((d) => [d.id, String(d.defaultRatio)]));
}

export function parseNumberInput(s: string): number {
  return Number(s.replace(/[^0-9]/g, "")) || 0;
}

// ────────────────────────────────────────────────────────────
// OPI2(특별경영성과급) 풀 분배 — Client 의 result useMemo 본체 (순수 함수)
// 영업이익(조) × 10.5% → 부문 40%(균등) + 사업부 60%(인원×가중치)
// ────────────────────────────────────────────────────────────

export type DivisionPoolRow = Division & {
  buPart: number;
  saPart: number;
  total: number;
};

export function computeDivisionPool(
  profitTrillion: number,
  counts: Record<string, string | number>,
  ratios: Record<string, string | number>,
  triggered = true
) {
  // 임계값 미달이면 성과급 풀 = 0
  const effectiveProfit = triggered ? Math.max(0, profitTrillion) : 0;
  const totalFundManwon = effectiveProfit * 1e8 * (FIXED_RERATE / 100);
  const buFund = totalFundManwon * (FIXED_BU_RATIO / 10);
  const saFund = totalFundManwon * (FIXED_SA_RATIO / 10);

  const countNums = Object.fromEntries(
    Object.entries(counts).map(([k, v]) => [
      k,
      typeof v === "number" ? v : parseNumberInput(v),
    ])
  );
  const ratioNums = Object.fromEntries(
    Object.entries(ratios).map(([k, v]) => [k, Number(v) || 0])
  );

  const totalCount = DIVISIONS.reduce(
    (acc, d) => acc + (countNums[d.id] || 0),
    0
  );
  const buPer = totalCount > 0 ? buFund / totalCount : 0;

  const wTotal = DIVISIONS.reduce(
    (acc, d) => acc + (countNums[d.id] || 0) * (ratioNums[d.id] || 0),
    0
  );
  const saUnit = wTotal > 0 ? saFund / wTotal : 0;
  const ratioSum = DIVISIONS.reduce(
    (acc, d) => acc + (ratioNums[d.id] || 0),
    0
  );

  const perDivision: DivisionPoolRow[] = DIVISIONS.map((d) => {
    const r = ratioNums[d.id] || 0;
    const saPart = saUnit * r;
    const total = buPer + saPart;
    return { ...d, buPart: buPer, saPart, total };
  });

  const max = Math.max(...perDivision.map((r) => r.total), 1);

  return { totalFundManwon, perDivision, max, ratioSum };
}
