// src/lib/editorialTrust.ts
//
// 핵심 페이지의 '만든 사람과 확인 방법' 상자 내용 (G4, 운영자 승인 2026-11-01 구글 개선 5번 — 돈·세금(YMYL) 신뢰 신호).
// 화면은 src/components/EditorialTrustNote.tsx 하나가 모든 페이지에서 같은 모양으로 그리고, 이 파일은 경로별 내용만 둔다.
//  - 작성자: /about '운영자 소개'와 같은 사실(현직 직장인 1인이 운영)만 쓴다. 실명은 절대 넣지 않는다(운영자 겸직 규정).
//  - sources: 그 페이지가 화면에 실제로 인용하는 출처만 적는다. 언론 보도가 섞인 페이지는 official=false —
//    '공식 자료'라고 쓰지 않고 '공개 자료'·'자료 대조일'로 표기한다: 성과급 계산기 2곳(두 페이지 모두 '회사 공식 자료가
//    아닙니다' 고지)과, 공시 평균급여가 언론 보도 인용뿐이고 화면에 견줄 DART 값이 없는 회사 페이지(EDITORIAL_TRUST_COMPANY_PRESS).
//  - checkedOn: 위 자료와 마지막으로 대조한 날. 이미 있는 날짜(화면 수정일·PublishedMeta·데이터 상수·Dataset dateModified,
//    그것도 없으면 내용 검토 원장 contentDate)에서만 가져온다. 새 날짜를 만들지 않고, 믿을 근거가 없으면 비운다(날짜 줄 없음).
//    링크·배치만 바뀐 날(10/19 링크 검토일 등)은 대조일이 아니다. 일자를 모르면 월(YYYY-MM)까지만 쓴다.
//    각 값이 출처 값과 같은지는 src/lib/__tests__/editorialTrustNote.test.ts 가 고정한다 — 페이지를 실질 수정해 출처 날짜가
//    바뀌면 그 테스트가 알려 준다(링크·배치·이 상자만 바뀐 경우에는 대조일을 올리지 않는다).
// ★이 모듈은 클라이언트 번들(calc·표·회사 layout 의 EditorialTrustNoteFromPath)에 실린다 — 상수만 두고 페이지 데이터 모듈은
//   import 하지 않는다(siteDates 는 상수만 있는 클라이언트 안전 모듈).
import { TAX_TABLE_EFFECTIVE_DATE } from "@/config/siteDates";

export interface EditorialTrustNoteContent {
  /** 대조한 자료 — 페이지가 화면에 인용하는 출처만 */
  sources: string;
  /** true: 법령·관계 기관·공시 등 공식 자료만 대조. false: 언론 보도 등 공개 자료가 섞임 */
  official: boolean;
  /** 마지막 대조일 YYYY-MM-DD(일자를 모르면 YYYY-MM). 근거가 없으면 생략 */
  checkedOn?: string;
  /** 대조 범위 밖 안내(선택) */
  note?: string;
}

/** /about 운영자 소개와 같은 사실만 — 실명 금지 */
export const EDITORIAL_TRUST_AUTHOR = "머니샐러리 편집팀(현직 직장인 1인 운영)";

/** 단일 페이지 — 키는 끝 슬래시 없는 경로 */
export const EDITORIAL_TRUST_PAGES: Readonly<Record<string, EditorialTrustNoteContent>> = {
  // 홈 계산기가 쓰는 TaxLogic.calculateSalary2026 을 마지막으로 다시 계산한 날 — 2027-01-01 4대보험 2027년 요율 전환.
  "/": {
    sources: "국세청 근로소득 간이세액표, 4대보험 공단 요율 안내",
    official: true,
    checkedOn: TAX_TABLE_EFFECTIVE_DATE,
  },
  // 화면 '페이지 수정일'(page.tsx) — 2026-11-01 B28 이식 때 2026-10-07 보도 원문을 다시 확인(page.tsx 머리 주석).
  // 2026-12-25 전체 점검: 아래 일곱 쪽(건강보험 피부양자 제외)은 법령·고시·보도·공시 원문을 다시 열어 대조하고 화면을 고친 날이다.
  // 2026-11-18 R4 SAMSUNG: 우리사주 소득공제(조특법 제88조의4)·특별경영성과급 조건·SK 9/16 가결안·2025년 사업보고서 평균 연봉을
  // 원문으로 다시 대조하고 화면을 정정한 날 = 화면 '페이지 수정일'.
  // 2026-11-20 R4 수리: 접힌 조건 FAQ 의 참고 문장을 DART 3분기보고서(2026-11-16 접수) DS부문 1~3분기 값으로 바꾼 날.
  "/calc/samsung-bonus": {
    sources: "언론 보도 원문, 사업보고서",
    official: false,
    checkedOn: "2026-12-26",
  },
  // psData LAST_UPDATED(화면 '마지막 갱신') — 2026-11-01 B27, 10/28 회사 발표 3분기 실적 반영.
  // 2026-11-18 R4 BONUS1 N2-calc-10: 상반기 PI 지급일(7/30)·접힌 FAQ 를 보도 원문으로 다시 대조하고 고친 날 = LAST_UPDATED.
  "/calc/sk-hynix-bonus": {
    sources: "언론 보도, 사업보고서·실적 공시",
    official: false,
    checkedOn: "2026-12-26",
  },
  // 공제 한도표 근거 문단의 최신 기준일(YEAR_END_LIMITS_SOURCE_NOTE)·내용 검토 원장 contentDate — B24·B43 법령 대조.
  "/year-end-tax": {
    sources: "소득세법·조세특례제한법(국가법령정보센터), 국세청 연말정산 안내",
    official: true,
    checkedOn: "2026-12-25",
  },
  // 내용 검토 원장 contentDate — 2026년 귀속 운영 기간(10/28~12/18)을 정책브리핑의 국세청 안내로 확인한 날(이 페이지는 화면 날짜 필드 없음).
  "/year-end-tax-preview": {
    sources: "국세청 발표(대한민국 정책브리핑)",
    official: true,
    checkedOn: "2026-12-25",
  },
  // PublishedMeta updatedDate — 공포된 시행령(고용보험 1.0% 제37053호, 장기요양 제37003호)과 산재·건강보험료 상한 고시를 원문으로 대조한 날.
  "/social-insurance-rates-2027": {
    sources: "연금개혁법, 보험료징수법 시행령, 고용노동부·보건복지부 고시",
    official: true,
    checkedOn: "2027-01-02",
  },
  // PublishedMeta updatedDate — 실수령 참고치에 2027 장기요양 확정 비율 반영.
  "/minimum-wage-2027": {
    sources: "고용노동부 확정 고시, 최저임금위원회 의결",
    official: true,
    checkedOn: "2026-12-25",
  },
  // 화면 출처·근거의 '국민건강보험공단 피부양자 자격 안내 (2026년 8월 조회 기준)' — 일자 기록이 없어 월까지만.
  // 원장 contentDate 2026-10-17 은 간이 판정 범위를 밝힌 문구 수정일이라 대조일이 아니다.
  "/health-insurance-dependent": {
    sources: "국민건강보험법 시행규칙 별표 1의2, 국민건강보험공단 안내",
    official: true,
    checkedOn: "2026-08",
  },
  // metadata modifiedTime — 2026-11-01 R2-HOLD, 종부세법 제9조·농특세법 제5조 원문 대조. 2027-01-02 특례세율을 2029년분까지 늘린 지방세법(법률 제22177호) 원문 대조.
  "/property-holding-tax-2026": {
    sources: "지방세법·종합부동산세법·농어촌특별세법",
    official: true,
    checkedOn: "2027-01-02",
  },
};

/** /table/2026/{annual,monthly,weekly,hourly} — 4개 표 Dataset dateModified(A17 간이세액표 재산출일)와 같은 날 */
export const EDITORIAL_TRUST_TABLE_2026: EditorialTrustNoteContent = {
  sources: "국세청 근로소득 간이세액표, 2026년 4대보험 요율",
  official: true,
  // 2026 표는 2026 요율 고정이라 현행 요율 전환(TAX_TABLE_EFFECTIVE_DATE)을 따라가지 않는다
  checkedOn: "2026-09-25",
};

/** /table/2027/{annual,monthly,weekly,hourly} — 4개 표 Dataset dateModified(2027 고용보험 1.0% 반영 재산출일)와 같은 날 */
export const EDITORIAL_TRUST_TABLE_2027: EditorialTrustNoteContent = {
  sources: "2027년 확정 요율 발표, 국세청 근로소득 간이세액표",
  official: true,
  checkedOn: "2026-12-29",
};

const COMPANY_ESTIMATE_NOTE = "직급별 연봉은 공개 자료를 종합한 자체 추정치입니다.";

/** /salary-db/[id] 회사 페이지 — 회사마다 공시·데이터 날짜가 달라 하나의 대조일이 없다(상단 업데이트 배지가 회사별 데이터일).
 *  문구는 /about '회사 연봉 데이터는 어떻게 산출하나요?'와 같은 구분(공시 인용값 vs 자체 추정치).
 *  공시 부분은 '공시가 있는 회사는'으로 조건을 단다(2026-11-02 통합 수정) — 430개사 중 140곳은 공시 평균급여 카드가 없다
 *  (CompanyDisclosedSalary 는 disclosed 가 있을 때만 그린다). 카드가 언론 보도 인용이어도 그 회사의 dartCompanyStatsById
 *  값이 있으면 같은 페이지가 DART 값과 견주므로(5% 넘는 차이 병기·급여총액÷인원 이력 표) 이 문장이 맞다.
 *  견줄 DART 값이 화면에 없는 보도 인용 회사는 아래 EDITORIAL_TRUST_COMPANY_PRESS 로 가른다(2026-11-02 통합 리뷰). */
export const EDITORIAL_TRUST_COMPANY: EditorialTrustNoteContent = {
  sources: "공시가 있는 회사는 사업보고서 등 공시 원문(공시 평균급여), 실수령액은 국세청 근로소득 간이세액표",
  official: true,
  note: COMPANY_ESTIMATE_NOTE,
};

/** 공시 평균급여 카드가 언론 보도 인용(출처 링크가 DART·알리오 원문이 아님)이고 dartCompanyStatsById 항목이 없어 화면에
 *  견줄 DART 값이 없는 회사. deloitte-anjin(회계법인)은 상장사식 DART '직원 등 현황' 공시가 없다.
 *  meritz-fire 는 2026-11-02 카드 출처가 DART 2025 사업보고서 원문 합 계 행으로 바뀌어 이 집합에서 빠졌다 — 출처 링크가
 *  DART 원문이라 EDITORIAL_TRUST_COMPANY 의 '공시 원문' 문장이 맞다(운영자 승인 15번, 카드 값 1억4,397만원 그대로).
 *  layout 은 params 가 없고 이 모듈은 클라이언트 번들에 실리므로 회사 데이터를 import 하지 않고 id 만 둔다 —
 *  서버 데이터로 다시 계산한 집합과 같은지는 editorialTrustNote.test.ts 가 고정한다(데이터가 바뀌면 그 테스트가 알려 준다). */
export const EDITORIAL_TRUST_PRESS_ONLY_COMPANY_IDS: ReadonlySet<string> = new Set(["deloitte-anjin"]);

/** 위 회사의 상자 — 공시 평균급여가 공시를 인용한 언론 보도 값이라 성과급 계산기와 같이 official=false('공개 자료와 대조').
 *  공시 카드의 출처 줄 라벨('보도:')과 같은 구분이다. */
export const EDITORIAL_TRUST_COMPANY_PRESS: EditorialTrustNoteContent = {
  sources: "공시를 인용한 언론 보도(공시 평균급여), 실수령액은 국세청 근로소득 간이세액표",
  official: false,
  note: COMPANY_ESTIMATE_NOTE,
};

const TABLE_PATH = /^\/table\/(2026|2027)\/(?:annual|monthly|weekly|hourly)$/;
const COMPANY_PATH = /^\/salary-db\/([^/]+)$/;
/** /salary-db/ 바로 아래의 회사 아닌 경로(인덱스형 페이지·비교 상위). 없는 회사 id 는 page 가 /salary-db 로 308 한다. */
const NOT_COMPANY = new Set(["listed", "ranking", "compare", "submit"]);

/** 한글 회사 id 는 인코딩된 채로 올 수 있다 — 깨진 인코딩은 그대로 비교한다 */
function decodePathSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

/** 경로(끝 슬래시 무시) → 상자 내용. 대상이 아니면 null */
export function editorialTrustNoteFor(pathname: string | null | undefined): EditorialTrustNoteContent | null {
  if (!pathname) return null;
  const path = pathname.replace(/\/+$/, "") || "/";
  if (Object.prototype.hasOwnProperty.call(EDITORIAL_TRUST_PAGES, path)) return EDITORIAL_TRUST_PAGES[path];
  const table = TABLE_PATH.exec(path);
  if (table) return table[1] === "2026" ? EDITORIAL_TRUST_TABLE_2026 : EDITORIAL_TRUST_TABLE_2027;
  const company = COMPANY_PATH.exec(path);
  if (company && !NOT_COMPANY.has(company[1])) {
    return EDITORIAL_TRUST_PRESS_ONLY_COMPANY_IDS.has(decodePathSegment(company[1]))
      ? EDITORIAL_TRUST_COMPANY_PRESS
      : EDITORIAL_TRUST_COMPANY;
  }
  return null;
}

/** "2026-11-01" → "2026.11.01", "2026-08" → "2026.08" (PublishedMeta 와 같은 표기). 형식이 아니면 null */
export function formatEditorialTrustDate(value: string): string | null {
  const match = /^(\d{4})-(0[1-9]|1[0-2])(?:-(0[1-9]|[12]\d|3[01]))?$/.exec(value);
  if (!match) return null;
  return match[3] ? `${match[1]}.${match[2]}.${match[3]}` : `${match[1]}.${match[2]}`;
}
