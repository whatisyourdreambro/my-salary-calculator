// 삼성전자 OPI(초과이익성과급) 실지급률 — 단일 소스 (2026-09-21 S2-0 배치, 10배 계획 L13b ②).
// page.tsx(FAQ·실지급률 표·분배 모델 설명)와 Client.tsx(OPI1 슬라이더 기본값·안내문),
// MultiYearBonusSimulator(기본값)가 이 파일만 읽는다. 순수 데이터 — React·Next 의존 없음.
//
// 갱신 절차 — 세 날로 나뉜다. 지난해 보도 흐름: 예상 2025-12-30 → 확정 2026-01-16 → 지급 2026-01-30.
//   ① 예상 지급률 보도(12월 말~1월 초): 이 파일은 고치지 않는다(확정값만 넣는 곳).
//   ② 확정 지급률 보도(1월 중순): src/data/opiAnnouncement.ts 4필드 + src/data/bonusAnnouncements.ts "samsung-bonus" 항목
//      + src/data/opiVote.ts OPI_VOTE_RESULT(쪽 아래의 예상 투표를 닫고 확정 지급률을 나란히 보인다).
//   ③ 지급일(1월 말): 여기 OPI_ACTUAL 끝에 새 연도 블록 추가(높은 지급률부터) → OPI_LATEST 자동 파생 → data.test.ts·
//      model.test.ts 기대값. 지급일 전에 넣으면 본문이 "…에 지급됐습니다"라는 틀린 문장이 된다.
// 추정치 기입 금지 — 복수 언론 보도로 확인된 값만
// (2026-10-23 공개 출처 규칙 — 운영자 2026-10-08: 언론 보도·회사 발표·DART 만, '노조 공지'·'사내 공지' 표현 금지).
// 화면 출처 표기(sourceNote)는 '복수 언론 보도'다(page.tsx 광고 위 OPI 실지급률 문단·접힌 FAQ). 2026-11-02 재검색에서 언론 기사로
// 확인되지 않은 두 행(한국총괄·SR·CDO 37%·EHS 34%)을 뺐고, CSS사업팀 11% 는 2026-01-28 복수 보도로 남겼다. 남은 6행이
// 모두 둘 이상의 기사에 있어 '등'을 뗐다(광고 위 문단은 줄기만 한다).

/** OPI 지급률 상한 — 연봉 대비 % (회사 제도상 상한) */
export const OPI1_MAX_RATE = 50;

/** 실제 지급률 한 행 — 연봉 대비 % */
export type OpiActualRate = {
  id: string;
  /** 표시 명칭 (보도 표기 기준) */
  division: string;
  /** 연봉 대비 % */
  rate: number;
  /** 상위 그룹 강조 표시 */
  top: boolean;
};

export type OpiActualYear = {
  /** 실적 연도 (지급은 이듬해 1월 말) */
  fiscalYear: number;
  /** 지급일 YYYY-MM-DD */
  payDate: string;
  /** 지급일 표기 (본문용) */
  payDateLabel: string;
  /** 출처 요약 (본문 인용) */
  sourceNote: string;
  rates: OpiActualRate[];
};

/** 2025년 실적분 OPI — 2026-01-30 지급 (복수 언론 보도). 서울신문·머니투데이 2026-01-16(DS 47%·MX 50%·VD·DA·네트워크·의료기기 12%·
 *  경영지원·하만·상생협력센터·글로벌CS센터 39%·생산기술연구소 36%) https://www.seoul.co.kr/news/economy/industry/2026/01/16/20260116500182 ·
 *  https://www.mt.co.kr/industry/2026/01/16/2026011615081356804 , 아주경제 2026-01-28(39%·36%) https://www.ajunews.com/view/20260128174051054 .
 *  CSS사업팀 11%: 뉴스핌·지디넷코리아·뉴시스 2026-01-28 https://www.newspim.com/news/view/20260128001121 ·
 *  https://zdnet.co.kr/view/?no=20260128115714 · https://www.newsis.com/view/NISX20260128_0003493215 */
export const OPI_ACTUAL_2025: OpiActualYear = {
  fiscalYear: 2025,
  payDate: "2026-01-30",
  payDateLabel: "2026년 1월 30일",
  sourceNote: "복수 언론 보도",
  rates: [
    { id: "mx", division: "MX (스마트폰)", rate: 50, top: true },
    // DS부문 전체의 지급률이다 — 계산기의 "공통" 조직만의 값으로 읽히지 않게 이름에 "공통"을 붙이지 않는다
    { id: "ds-common", division: "DS부문", rate: 47, top: true },
    { id: "mfg-lab", division: "생산기술연구소", rate: 36, top: false },
    {
      id: "biz-support",
      division: "경영지원·하만·상생협력·글로벌CS",
      rate: 39,
      top: false,
    },
    {
      id: "vd-da-nw-med",
      division: "VD·생활가전·네트워크·의료기기",
      rate: 12,
      top: false,
    },
    { id: "css", division: "CSS사업팀", rate: 11, top: false },
  ],
};

/** 연도별 실지급률 목록 — 최신 연도가 마지막. 새 발표는 여기에만 추가한다. */
export const OPI_ACTUAL: OpiActualYear[] = [OPI_ACTUAL_2025];

/** 가장 최근 실지급률 블록 (라벨·기본값 파생용) */
export const OPI_LATEST: OpiActualYear = OPI_ACTUAL[OPI_ACTUAL.length - 1];

/** 최신 실지급률 중 최고값 행 (계산기 기본값·본문 '최대' 표기용) */
export const OPI_LATEST_TOP: OpiActualRate = OPI_LATEST.rates.reduce((best, r) =>
  r.rate > best.rate ? r : best
);

/** 최신 실지급률 중 최저값 행 (본문 '최저' 표기용) */
export const OPI_LATEST_BOTTOM: OpiActualRate = OPI_LATEST.rates.reduce((worst, r) =>
  r.rate < worst.rate ? r : worst
);

/**
 * OPI1 계산기 기본값 — 최신 실지급률 최고값(2025년분 MX 50%)을 상한 안에서 사용.
 * 종전 shared.tsx `FIXED_OPI1_RATE = 50` 리터럴을 여기서 파생한다.
 */
export const OPI1_DEFAULT_RATE = Math.min(OPI1_MAX_RATE, OPI_LATEST_TOP.rate);

/**
 * DX부문 사람이 고르는 세 묶음 — OPI_LATEST 의 같은 id 에서 지급률을 읽는다. 특별경영성과급(OPI2)은 DS부문에만 있다.
 * 새 연도 블록에 그 id 가 없으면 그 단추는 나오지 않는다.
 */
export const DX_GROUPS = [
  { id: "mx", label: "MX" },
  { id: "vd-da-nw-med", label: "VD·DA 등" },
  { id: "biz-support", label: "경영지원 등" },
].flatMap(({ id, label }) => {
  const row = OPI_LATEST.rates.find((r) => r.id === id);
  return row ? [{ id, label, rate: Math.min(OPI1_MAX_RATE, row.rate) }] : [];
});

/** 올해분 DX부문 OPI 를 두고 보도된 관측 — FAQ 와 DX부문을 고른 결과가 함께 쓴다. 지급률이 확정 보도되면 여기부터 바꾼다 */
export const OPI_DX_OUTLOOK = "스마트폰·TV·가전을 맡는 DX부문은 사실상 0%에 그칠 것이라는 관측이 보도됐습니다(IT조선 2026-12-10).";

/** 본문 요약용 "MX 50%·DS부문 47%·…" 문자열 (앞에서 n개) */
export function opiRateSummary(limit = OPI_LATEST.rates.length, year = OPI_LATEST) {
  return year.rates
    .slice(0, limit)
    .map((r) => `${r.division.replace(/\s*\(.*?\)/g, "")} ${r.rate}%`)
    .join("·");
}
