// 직업 자료의 모양 — 임금직업포털 워크피디아(한국고용정보원)가 공개한 직업 461개.
// 값은 scripts/gen-occupations.ts 가 받아 둔 원본에서 옮긴다. 없는 값은 비워 두고(null·빈 배열) 채워 넣지 않는다.
//
// ★ 잰 단위가 셋 다 다르다. 섞어 쓰면 틀린 말이 된다.
//   - pay(재직자 조사): 그 직업에서 일하는 사람 평균 30명이 스스로 답한 세전 연봉.
//   - 고용보험 월평균보수·채용공고 제시임금: 직업 하나가 아니라 한국고용직업분류 소분류(세 자리) 묶음의 값.
//     버스운전원·택시운전원·화물차 운전원의 값이 모두 같은 까닭이다. 화면에는 묶음 이름을 함께 적는다.
//   - outlook.yearlyPct(중장기 인력수급 전망): 세분류(네 자리) 직업의 값. 이름이 다르면 measuredFor 에 적는다.

/** [해, 월 만원] */
export type YearPay = readonly [year: number, manwon: number];

/** 한국고용직업분류 소분류 — 고용보험·채용공고 값이 이 묶음마다 하나씩 있다 */
export interface OccupationPayGroup {
  name: string;
  /** 고용보험 월평균보수(회사가 신고한 보수총액, 세전) */
  insured: readonly YearPay[];
  /** 고용24 채용공고의 월 제시임금 */
  offered: readonly YearPay[];
}

/** 워크피디아 전망의 다섯 등급 — 한 해 취업자 증감 -2% 미만 · -2~-1% · -1~1% · 1~2% · 2% 초과 */
export type OutlookGrade = "감소" | "다소 감소" | "유지" | "다소 증가" | "증가";

export interface OccupationOutlook {
  /** 앞으로 10년 일자리 전망(직업전문가가 쓴 글의 결론) */
  grade: OutlookGrade;
  /** 연평균 취업자 수 증감률(%) — 중장기 인력수급 전망을 옮긴 글에만 있다 */
  yearlyPct?: number;
  /** yearlyPct 를 잰 기간 */
  from?: number;
  to?: number;
  /** yearlyPct 를 잰 직업 묶음의 이름 — 이 직업의 이름과 다를 때만 */
  measuredFor?: string;
  /** 글을 쓴 해가 적혀 있으면 */
  writtenYear?: number;
}

/** 중졸 이하 · 고졸 · 전문대졸 · 대졸 · 석사 · 박사 (%) */
export type EducationShares = readonly [number, number, number, number, number, number];

/** 인문 · 사회 · 교육 · 공학 · 자연 · 의약 · 예체능 계열 (%) */
export type MajorShares = readonly [number, number, number, number, number, number, number];

export interface Occupation {
  /** 워크피디아 직업 코드 */
  code: string;
  /** 워크피디아의 직업 이름(공식 이름) */
  name: string;
  /** 한국고용직업분류 대분류 0~9 — OCCUPATION_FIELDS 의 자리 */
  field: number | null;
  /** 한국고용직업분류 소분류 세 자리 — OCCUPATION_PAY_GROUPS 의 열쇠. 앞의 두 자리는 중분류 */
  payGroup: string | null;
  /** 재직자 조사 세전 연봉(만원): 하위 25% · 중위 · 상위 25% */
  pay: readonly [lower: number | null, median: number, upper: number | null];
  /** 연봉·학력을 물은 해 */
  surveyYear: number | null;
  education: EducationShares | null;
  majors: MajorShares | null;
  /** 관련 자격 — 워크피디아가 적은 이름을 다듬은 것. 꼭 필요한 자격이라는 뜻이 아니다 */
  licences: readonly string[];
  outlook: OccupationOutlook | null;
  /** 사람들이 찾는 이름과 주소 — /job/[slug] 쪽이 있는 직업만 */
  searchName?: string;
  slug?: string;
}

/** 쪽이 있는 직업 — 이름·주소·사분위가 모두 있다 */
export interface OccupationPage extends Occupation {
  slug: string;
  searchName: string;
  field: number;
  payGroup: string;
  surveyYear: number;
  pay: readonly [lower: number, median: number, upper: number];
}

export interface OccupationFactBlock {
  /** 소제목 — 물음이나 짧은 이름 */
  title: string;
  text?: readonly string[];
  /** [항목, 금액이나 설명] 두 칸 표 */
  rows?: readonly (readonly [string, string])[];
}

/**
 * 급여가 정해지는 방식 — 법령·임금협정·정부 기준·공공기관 공시에서 직접 확인한 것만(src/data/jobPay/types.ts 와 같은 규칙).
 * 글은 scripts/import-occupation-facts.ts 가 JSON 에서 옮긴다.
 */
export interface OccupationFacts {
  slug: string;
  name: string;
  /** 자료를 마지막으로 연 날 YYYY-MM-DD */
  checkedOn: string;
  /** 무엇이 급여를 정하는지 숫자와 함께 두 문장 */
  lead: string;
  /** 비어 있으면 공식 자료를 찾지 못한 직업 — 이 부분을 그리지 않는다 */
  blocks: readonly OccupationFactBlock[];
  /** 이 일을 시작하는 길(자격·시험·교육) */
  path: string;
  faq: readonly { q: string; a: string }[];
  links: readonly { href: string; label: string }[];
  sources: readonly { label: string; url: string }[];
}
