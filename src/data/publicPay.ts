// src/data/publicPay.ts
//
// 공공기관의 급여 공시 원문 값(천원). 여기 있는 여덟 곳은 보수규정의 직급별 기본급까지 옮겼고, 나머지 32곳은 publicPayMore.ts 에 있다.
// 자료 칸에는 추정이 하나도 없다 — 추정은 아래 publicPayEstimate 가 이 값으로만 계산한다.
//   알리오(공공기관 경영정보 공개시스템) https://www.alio.go.kr/item/itemReportTerm.do?apbaId={기관}&reportFormRootNo={번호}
//     2060 직원 평균보수·신입사원 초임 · 2050 임원연봉 · 2020 임직원 수(직급별 인원) · 2040 신규채용 · 2140 육아휴직·유연근무
//   각 기관 보수규정 https://www.alio.go.kr/occasional/ruleDtl.do?seq={번호}
// 2026-12-25 에 공시 표와 규정 별표를 직접 읽었다. 금액은 2025년 결산, 직급별 인원은 2026년 9월 30일.
// 신입 기본급은 규정으로도 맞춰 보았다 — 코레일 6급 1호봉, 한전 4(나)직급 대졸, 건보 6급가 1호봉, 연금 6급 1호봉은 공시와 같은 금액이고
// LH(5급 1등급 + 신입 가산 240만원 + 직무급 15등급), 한수원(7호봉 + 직능급 3등급 + 전환급)도 원 단위까지 맞는다.
//
// 쓰는 곳: 회사 쪽 위 네 칸·제목의 신입 금액·연봉표 첫 줄(publicEntryPay)·질문 답·마지막 광고 아래 표(CompanyPublicPay), 비교 쪽의 성과급 문장.
// 회사 자료(krCompanies_*)의 직급별 연봉은 publicPayEstimate 가 낸 값과 같아야 한다(y27Top5PublicFacts.test.ts).
// 갱신: 매년 4월 결산 공시 뒤(금액), 1월 보수규정 개정 뒤(직급별 기본급).
// ⚠️ 회사 데이터를 여기서 import 하지 않는다 — 메타·RSS 경로에도 실린다.
import { formatManwonKorean, formatManwonRange, formatManwonShort } from "@/lib/manwonFormat";
import { publicPayMore } from "./publicPayMore";

export interface PublicPayGrade {
  name: string;
  /** 연 기본급(만원) 하한·상한. 상한이 null 이면 그 직급의 초임 기준급 한 값만 규정에 있다 */
  from: number;
  to: number | null;
  /** 2026년 9월 30일 현원 */
  people: number;
}

export interface PublicPay {
  /** 알리오 기관 코드 */
  apbaId: string;
  /** 평균보수·초임 공시 제출일 */
  submittedOn: string;
  /** [사업연도, 신입 초임, 정규직 평균보수, 그 가운데 성과상여금] 결산, 천원 */
  years: readonly (readonly [year: number, entry: number, average: number, bonus: number])[];
  /** 신입 초임의 기본급과 그 안에 든 성과상여금(천원, 2025년 결산) */
  entryBase: number;
  entryBonus: number;
  /** 2026년 예산 기준 신입 초임 합계(천원) */
  entryBudget: number;
  /** 정규직 평균 기본급(천원, 2025년 결산) */
  averageBase: number;
  /** 평균 근속(개월) */
  tenureMonths: number;
  /** [평균보수(천원), 평균 근속(개월)] 2025년 결산 */
  men: readonly [number, number];
  women: readonly [number, number];
  /** 상임이사 [성과급, 합계] 천원, 2025년 결산 */
  director: readonly [bonus: number, total: number];
  /** 정규직 신규채용 [2025년, 2026년 1~9월] */
  hires: readonly [number, number];
  /** 2025년 육아휴직 사용자 [남성, 여성] */
  leave: readonly [number, number];
  /** 2025년 유연근무 사용자 [시차출퇴근, 근무시간 선택, 재택근무, 스마트워크] */
  flex: readonly [stagger: number, select: number, remote: number, smart: number];
  /** 신입 초임에 든 가족수당(천원, 배우자와 자녀 1명) — 공시 작성기준이 '가족이 있는 신입'인 네 곳만 */
  entryFamily?: number;
  /** 5년 표에 붙는 공시 각주 */
  yearsNote?: string;
  /** 추정에 쓰는 평균보수(천원) — 공시 평균에 산재병원 의사직이 든 근로복지공단만, 의사직을 뺀 평균(헤럴드경제 2026-11-04) */
  estimateAverage?: number;
  /** 보수규정의 직급별 기본급 — 직접 읽은 여덟 곳만 */
  scale?: PublicPayScale;
}

export interface PublicPayScale {
  /** 규정 이름·알리오 규정 번호·표를 고친 날 */
  rule: { name: string; seq: number; revised: string };
  /** 표의 금액 열 이름 */
  head: string;
  note: string;
  grades: readonly PublicPayGrade[];
}

const publicPayById: Readonly<Record<string, PublicPay>> = {
  ...publicPayMore,
  korail: {
    apbaId: "C0268",
    submittedOn: "2026-04-13",
    years: [
      [2025, 39_171, 77_380, 10_562],
      [2024, 37_311, 70_911, 6_947],
      [2023, 36_264, 68_627, 6_528],
      [2022, 34_362, 69_771, 8_062],
      [2021, 33_987, 69_083, 9_457],
    ],
    entryBase: 27_748,
    entryBonus: 0,
    entryBudget: 40_512,
    averageBase: 43_048,
    tenureMonths: 191,
    men: [78_492, 201],
    women: [65_922, 143],
    director: [15_950, 125_160],
    hires: [3_201, 1_630],
    leave: [748, 402],
    flex: [5_029, 69, 0, 0],
    scale: {
      rule: { name: "보수규정 별표 3·4·5", seq: 15625, revised: "2025-12-30" },
      head: "연 기본급",
      // 3급 호봉제 3,559만~5,315만원과 연봉제 3,668만~6,601만원을 한 줄로 이었다. 2026년 9월 인원에는 통합된 SR 이 들어 있다
      note: "6~3급은 직무급과 근속급(1~35호봉)을 더한 금액이고, 3급 연봉제와 1·2급은 기준급 한계액입니다. 신입은 6급 1호봉입니다. 인원에는 2026년 9월 통합한 SR이 들어 있습니다.",
      grades: [
        { name: "1급", from: 4_559, to: 8_205, people: 228 },
        { name: "2급", from: 4_070, to: 7_327, people: 452 },
        { name: "3급", from: 3_559, to: 6_601, people: 6_940 },
        { name: "4급", from: 3_262, to: 5_018, people: 8_921 },
        { name: "5급", from: 2_989, to: 4_745, people: 8_631 },
        { name: "6급", from: 2_775, to: 4_531, people: 6_332 },
      ],
    },
  },
  kepco: {
    apbaId: "C0247",
    submittedOn: "2026-09-22",
    years: [
      [2025, 47_210, 96_379, 23_908],
      [2024, 45_618, 88_840, 19_028],
      [2023, 44_499, 82_466, 13_471],
      [2022, 43_059, 84_094, 15_612],
      [2021, 42_455, 84_618, 17_300],
    ],
    entryBase: 40_510,
    entryBonus: 0,
    entryBudget: 48_864,
    averageBase: 62_038,
    tenureMonths: 191,
    men: [99_616, 191],
    women: [85_688, 192],
    director: [86_071, 224_408],
    hires: [988, 558],
    leave: [775, 607],
    flex: [1_678, 10_569, 94, 58],
    scale: {
      rule: { name: "연봉 및 복리후생관리규정 별표 2", seq: 11714, revised: "2026-01-05" },
      head: "연 기준급",
      note: "기준급은 기본연봉과 월 80만~100만원의 직무연봉을 더한 금액이고 수당과 성과급은 따로 붙습니다. 대졸 신입은 4직급 4,051만원에서 시작하고 전문대졸은 3,807만원, 고졸은 3,681만원입니다.",
      grades: [
        { name: "1직급", from: 7_258, to: 13_136, people: 350 },
        { name: "2직급", from: 6_703, to: 11_266, people: 1_074 },
        { name: "3직급", from: 5_750, to: 10_682, people: 3_680 },
        { name: "4직급", from: 3_614, to: 9_346, people: 11_793 },
      ],
    },
  },
  "k-water": {
    apbaId: "C0221",
    submittedOn: "2026-04-10",
    years: [
      [2025, 41_714, 82_288, 19_005],
      [2024, 40_610, 83_533, 21_055],
      [2023, 41_138, 85_541, 24_129],
      [2022, 40_182, 82_915, 21_744],
      [2021, 40_280, 83_679, 22_313],
    ],
    entryBase: 37_313,
    entryBonus: 3_816,
    entryBudget: 41_948,
    averageBase: 59_691,
    tenureMonths: 157,
    men: [86_449, 170],
    women: [68_465, 116],
    director: [34_709, 146_103],
    hires: [423, 442],
    leave: [104, 169],
    flex: [0, 4_316, 126, 0],
    scale: {
      rule: { name: "연봉규정 별표 1", seq: 19294, revised: "2025-12-16" },
      head: "연 기준급",
      note: "직무급과 성과급을 뺀 기준급의 하한과 상한입니다. 2급은 을(4,726만~9,184만원)과 갑(5,356만~1억 352만원)을 이은 범위입니다. 신입 기본급 3,731만원은 5급 하한에 연 1,400만원대 직무급을 더한 금액입니다.",
      grades: [
        { name: "1급", from: 5_356, to: 10_352, people: 61 },
        { name: "2급", from: 4_726, to: 10_352, people: 389 },
        { name: "3급", from: 3_293, to: 8_332, people: 1_253 },
        { name: "4급", from: 2_650, to: 7_398, people: 1_560 },
        { name: "5급", from: 2_269, to: 6_572, people: 737 },
      ],
    },
  },
  nhis: {
    apbaId: "C0026",
    submittedOn: "2026-04-14",
    years: [
      [2025, 43_209, 70_405, 5_390],
      [2024, 42_111, 68_926, 4_118],
      [2023, 41_662, 69_671, 5_010],
      [2022, 40_056, 68_509, 5_124],
      [2021, 38_509, 67_033, 4_797],
    ],
    entryBase: 29_928,
    entryBonus: 0,
    entryFamily: 1_080,
    entryBudget: 44_451,
    averageBase: 48_060,
    tenureMonths: 159,
    men: [74_592, 187],
    women: [68_311, 145],
    director: [51_791, 178_432],
    hires: [1_048, 622],
    leave: [452, 1_631],
    flex: [655, 43, 0, 25],
    scale: {
      rule: { name: "보수규정 별표 1의4·2", seq: 11619, revised: "2025-12-26" },
      head: "연 기본급",
      note: "3~6급은 1호봉부터 30호봉까지, 1·2급은 성과급적 연봉제의 기본연봉 범위입니다. 대졸 신입은 6급가 1호봉 2,993만원에서 시작합니다. 직무급과 상여금, 수당, 성과급은 따로 붙습니다.",
      grades: [
        { name: "1급", from: 5_898, to: 10_104, people: 158 },
        { name: "2급", from: 5_128, to: 9_291, people: 663 },
        { name: "3급", from: 4_124, to: 6_864, people: 2_648 },
        { name: "4급", from: 3_658, to: 6_389, people: 4_521 },
        { name: "5급", from: 3_282, to: 6_061, people: 4_188 },
        { name: "6급", from: 2_993, to: 5_846, people: 2_354 },
      ],
    },
  },
  lh: {
    apbaId: "C0396",
    submittedOn: "2026-04-15",
    years: [
      [2025, 41_184, 84_077, 17_691],
      [2024, 36_634, 76_598, 12_986],
      [2023, 35_070, 71_887, 9_394],
      [2022, 34_299, 71_536, 10_320],
      [2021, 33_466, 69_582, 8_835],
    ],
    entryBase: 40_035,
    entryBonus: 0,
    entryBudget: 42_184,
    averageBase: 62_142,
    tenureMonths: 201,
    men: [89_591, 217],
    women: [71_202, 166],
    director: [52_827, 165_855],
    hires: [481, 274],
    leave: [209, 378],
    flex: [1_793, 3_473, 2_789, 1_630],
    scale: {
      rule: { name: "직원보수규정 별표 1·2", seq: 28053, revised: "2025-12-19" },
      head: "연 기준연봉",
      note: "3~5급은 1등급부터 20등급까지, 1·2급은 하한과 상한입니다. 신입 기본급 4,004만원은 5급 1등급에 신입 가산 240만원과 직무급 270만원을 더한 금액입니다. 성과급은 따로 붙습니다.",
      grades: [
        { name: "1급", from: 6_715, to: 11_204, people: 55 },
        { name: "2급", from: 5_571, to: 10_156, people: 303 },
        { name: "3급", from: 4_829, to: 7_382, people: 2_149 },
        { name: "4급", from: 4_040, to: 6_271, people: 2_467 },
        { name: "5급", from: 3_494, to: 5_357, people: 452 },
      ],
    },
  },
  khnp: {
    apbaId: "C0220",
    submittedOn: "2026-04-08",
    years: [
      [2025, 44_410, 108_465, 22_759],
      [2024, 43_042, 101_770, 20_911],
      [2023, 42_417, 96_681, 17_607],
      [2022, 42_349, 94_734, 16_755],
      [2021, 41_961, 95_601, 19_169],
    ],
    entryBase: 32_868,
    entryBonus: 0,
    entryBudget: 45_964,
    averageBase: 61_488,
    tenureMonths: 184,
    men: [112_765, 194],
    women: [86_258, 132],
    director: [88_004, 213_532],
    hires: [433, 247],
    leave: [569, 337],
    flex: [1_016, 5_736, 13, 0],
    scale: {
      rule: { name: "보수규정 별표 1·3과 직원연봉규정 별표 1", seq: 1954, revised: "2025-12-30" },
      head: "연 기본급",
      note: "3직급 이상은 연봉제 기본급의 하한과 상한입니다. 4직급은 호봉·직능급·전환급을 더한 금액으로, 신입은 7호봉에 직능 3등급인 3,287만원입니다. 상여금과 직무급, 교대근무 수당, 성과급은 따로 붙습니다.",
      grades: [
        { name: "1(갑)직급", from: 5_214, to: 8_445, people: 43 },
        { name: "1(을)직급", from: 4_547, to: 7_779, people: 110 },
        { name: "2직급", from: 4_476, to: 7_696, people: 707 },
        { name: "3직급", from: 3_402, to: 7_390, people: 2_691 },
        { name: "4직급", from: 3_287, to: 8_214, people: 6_856 },
      ],
    },
  },
  nps: {
    apbaId: "C0028",
    submittedOn: "2026-04-08",
    years: [
      [2025, 41_046, 76_455, 8_082],
      [2024, 39_239, 73_081, 7_706],
      [2023, 37_748, 70_977, 7_750],
      [2022, 36_829, 70_041, 7_983],
      [2021, 36_206, 69_200, 7_705],
    ],
    entryBase: 25_152,
    entryBonus: 0,
    entryFamily: 1_080,
    entryBudget: 42_169,
    averageBase: 49_237,
    tenureMonths: 176,
    men: [83_569, 185],
    women: [71_244, 170],
    director: [80_006, 262_686],
    hires: [238, 280],
    leave: [120, 445],
    flex: [1_387, 2_122, 354, 213],
    scale: {
      rule: { name: "보수규정 별표 1·6", seq: 24362, revised: "2026-03-06" },
      head: "연 기본급",
      note: "6~3급은 1호봉부터 35호봉까지이고, 부장 이상 3급과 1·2급은 연봉제 기준급입니다. 상여금과 직무수행비 같은 수당, 성과급은 따로 붙습니다. 기금운용직 404명은 별도 계약이라 이 표에 없습니다. 상임이사 평균에는 보수가 큰 기금이사가 들어 있습니다.",
      grades: [
        { name: "1급", from: 6_295, to: 8_568, people: 53 },
        { name: "2급", from: 5_567, to: 7_775, people: 236 },
        { name: "3급", from: 3_773, to: 8_030, people: 855 },
        { name: "4급", from: 3_317, to: 5_783, people: 2_428 },
        { name: "5급", from: 2_912, to: 5_362, people: 1_284 },
        { name: "6급", from: 2_515, to: 5_107, people: 584 },
      ],
    },
  },
  krc: {
    apbaId: "C0046",
    submittedOn: "2026-09-30",
    years: [
      [2025, 37_244, 74_189, 17_082],
      [2024, 36_205, 71_966, 16_615],
      [2023, 35_058, 70_481, 16_548],
      [2022, 34_160, 68_164, 15_230],
      [2021, 32_980, 66_132, 14_058],
    ],
    entryBase: 37_236,
    entryBonus: 0,
    entryBudget: 38_400,
    averageBase: 56_726,
    tenureMonths: 208,
    men: [76_771, 220],
    women: [65_629, 169],
    director: [31_899, 141_359],
    hires: [246, 1],
    leave: [126, 166],
    flex: [1_078, 1_021, 673, 0],
    scale: {
      rule: { name: "연봉제규정 별표 1", seq: 19690, revised: "2026-01-01" },
      head: "연 초임 기준급",
      note: "그 직급으로 처음 뽑힌 사람의 기준급입니다. 인정받는 경력 1년마다 6급은 41만원, 5급은 54만원, 3급은 66만원이 더해지고 직무급과 성과급은 따로 붙습니다.",
      grades: [
        { name: "1급", from: 6_155, to: null, people: 96 },
        { name: "2급", from: 5_752, to: null, people: 369 },
        { name: "3급", from: 4_654, to: null, people: 1_157 },
        { name: "4급", from: 4_123, to: null, people: 1_915 },
        { name: "5급", from: 3_558, to: null, people: 405 },
        { name: "6급", from: 2_988, to: null, people: 859 },
      ],
    },
  },
};

export const PUBLIC_PAY_IDS: readonly string[] = Object.keys(publicPayById);

export function getPublicPay(id: string | undefined): PublicPay | null {
  return (id && Object.hasOwn(publicPayById, id) && publicPayById[id]) || null;
}

/** 알리오 공시 신입 초임(원) — 회사 이름 옆에 '신입'·'초임'으로 적는 금액. 급여 공시를 옮긴 곳이 아니면 null */
export function publicEntryWon(id: string | undefined): number | null {
  const pay = getPublicPay(id);
  return pay && pay.years[0][1] * 1000;
}

const manwon = (thousand: number) => Math.round(thousand / 10);
/** 개월 → '15.9' (회사 자료 disclosed.avgTenureYears 와 같은 반올림) */
export const tenureYears = (months: number) => Math.round((months / 12) * 10) / 10;
/** '근무시간 선택 10,569명, 시차출퇴근 1,678명입니다' — 많은 것부터, '2025년 유연근무 사용자는 ' 뒤에 잇는다 */
export function flexText(p: PublicPay): string {
  const names = ["시차출퇴근", "근무시간 선택", "재택근무", "스마트워크"];
  const used = names.map((name, i) => ({ name, n: p.flex[i] })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n);
  const list = used.map((x) => `${x.name} ${x.n.toLocaleString("ko-KR")}명`).join(", ");
  return p.flex[2] > 0 ? `${list}입니다` : `${list}이고 재택근무는 없습니다`;
}

/** 평균 성과상여금 ÷ 평균 기본급 (%) — 소수 첫째 자리 */
export const bonusPercentOfBase = (p: PublicPay) => Math.round((p.years[0][3] / p.averageBase) * 1000) / 10;

/** 신입 초임에 성과급이 들어 있는가 — 1만원이 안 되는 반올림 값(한전KDN 2천원)은 없는 것으로 본다 */
export const entryIncludesBonus = (p: PublicPay) => p.entryBonus >= 10;

/** 신입 초임에 이미 직원 평균 비율 이상의 성과급이 들어 있는가(한국국제협력단) — 이때 2년차는 초임과 같은 금액으로 본다 */
export const entryHasFullBonus = (p: PublicPay) => p.entryBonus * p.averageBase >= p.entryBase * p.years[0][3];

export type EstimatedRank = "entry" | "junior" | "senior" | "lead";
/** 그 구간 한가운데의 근속(년) — 3~5년차 3.5, 6~10년차 7.5, 11~15년차 12.5 */
const RANK_TENURE = { junior: 3.5, senior: 7.5, lead: 12.5 } as const;

/**
 * 직급별 연봉 추정(만원) — 공시 두 값 사이를 근속으로 잇는다. 임원은 상임이사 공시값 그대로다.
 *  1) 성과급까지 받는 2년차(근속 1.5년) = 초임 + 초임 기본급 × (평균 성과상여금 ÷ 평균 기본급)
 *  2) 평균 근속일 때 = 정규직 평균보수
 *  3) 그 사이는 해마다 같은 금액이 오른다고 보고 구간 한가운데를 읽어 50만원 단위로 맞춘다
 * 신입 초임에 이미 평균보다 많은 성과급이 들어 있으면(한국국제협력단) 초임을 그대로 2년차로 본다.
 * 맞는지는 공시의 남녀 평균으로 보았다: 40곳의 남녀 평균 근속을 넣어 나온 값이 공시된 남녀 평균보수와 견줘 80개 가운데 71개 넘게 10% 안쪽, 가장 큰 차이는 14%다(남녀 급여 차가 큰 산업은행 여성만 18%).
 */
export function publicPayEstimate(p: PublicPay): Record<EstimatedRank | "executive", { base: number; bonus: number; total: number }> {
  const [, entry, disclosedAverage, bonus] = p.years[0];
  const average = p.estimateAverage ?? disclosedAverage;
  const secondYear = Math.max(entry, entry - p.entryBonus + p.entryBase * (bonus / p.averageBase));
  const perYear = (average - secondYear) / (p.tenureMonths / 12 - 1.5);
  const round50 = (thousand: number) => Math.round(thousand / 500) * 50;
  const split = (total: number, bonusShare: number) => {
    const part = Math.round((total * bonusShare) / 10) * 10;
    return { base: total - part, bonus: part, total };
  };
  const share = bonus / disclosedAverage;
  const at = (rank: keyof typeof RANK_TENURE) => split(round50(secondYear + perYear * (RANK_TENURE[rank] - 1.5)), share);
  const [directorBonus, directorTotal] = p.director;
  return {
    entry: split(round50(secondYear), (secondYear - entry + p.entryBonus) / secondYear),
    junior: at("junior"),
    senior: at("senior"),
    lead: at("lead"),
    executive: { base: manwon(directorTotal) - manwon(directorBonus), bonus: manwon(directorBonus), total: manwon(directorTotal) },
  };
}

/** 회사 쪽 맨 위 네 칸 — 신입 초임·평균보수·평균 근속·성과상여금. 네 칸 모두 공시값이다(첫 광고 위라 종전 글보다 넓지 않게) */
/** 맨 위 칸의 금액 — '1억 1,444만원'처럼 억 뒤가 네 자리면 768~816px 네 칸 배열에서 두 줄이 되어 아래 광고가 28px 내려간다(실측). 그때만 '1.14억원' */
const cardAmount = (thousand: number) => {
  const m = manwon(thousand);
  return m > 10_000 && m % 10_000 >= 1_000 ? `${(m / 10_000).toFixed(2)}억원` : formatManwonShort(m);
};

export function publicPayCards(p: PublicPay): readonly { label: string; value: string; sub: string }[] {
  const [year, entry, average, bonus] = p.years[0];
  return [
    { label: "신입 초임 공시", value: cardAmount(entry), sub: entryIncludesBonus(p) ? `${year}년 · 성과급 일부 포함` : `${year}년 결산 · 성과급 제외` },
    { label: "직원 평균보수", value: cardAmount(average), sub: `${year}년 정규직 · 성과급 포함` },
    { label: "평균 근속", value: `${tenureYears(p.tenureMonths)}년`, sub: `${year}년 정규직` },
    { label: "성과급 평균", value: cardAmount(bonus), sub: `${year}년 1인당` },
  ];
}

/** 직급 한 줄의 금액 — '2,775~4,531만원', 상한이 없는 규정은 한 값 */
export const gradePayText = (g: PublicPayGrade) => (g.to === null ? formatManwonKorean(g.from) : formatManwonRange(g.from, g.to));

/** 낮은 직급부터 — '6급 2,775~4,531만원, 5급 2,989~4,745만원, …' */
export const publicPayGradeText = (scale: PublicPayScale) => [...scale.grades].reverse().map((g) => `${g.name} ${gradePayText(g)}`).join(", ");
