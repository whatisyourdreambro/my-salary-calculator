// 회사별 급여 사실 — 회사 상세 본문(CompanyNarrative)의 '보도와 공시로 확인한 것'.
// 규칙: 회사마다 직접 열어 본 공시·보도·공식 자료만 적는다. 추정·후기·사내 자료는 쓰지 않는다.
//       다른 회사에도 그대로 쓸 수 있는 문장은 쓰지 않는다(시험이 회사끼리 같은 문장을 막는다).
//       새해 앞뒤 모두 맞게 '올해·내년' 대신 연도를 쓴다.
// 길이: 글 전체 520자 이하 — 위아래가 광고라, 넣은 뒤에도 아래 광고가 2026-12-25 이전보다 위에 있어야 한다.

export interface CompanyPayPoint {
  /** 짧은 소제목 (20자 안팎) */
  title: string;
  /** 한두 문장. 숫자와 연도가 들어간다 */
  text: string;
}

export interface CompanyPayNotes {
  /** 자료를 마지막으로 연 날 YYYY-MM-DD */
  checkedOn: string;
  /**
   * 공시 카드(CompanyProfile.disclosed)가 없는 회사의 공식 평균 — '회사 이름의 ' 뒤에 오는 문장.
   * FAQ '평균 연봉은 얼마인가요?'의 답이 본문과 달리 '공시 자료는 없습니다'로 나가지 않게 한다.
   */
  average?: string;
  /** 이 회사나 같은 회사군의 신입 연봉 보도 — 닫힌 FAQ '신입 초봉은 얼마인가요?'의 자체 추정 답 뒤에 붙는 한 문장(출처 포함) */
  entry?: string;
  points: CompanyPayPoint[];
  /** 직접 연 자료 두 곳 이상 — label 은 '매체·기관, 자료, 날짜' */
  sources: { label: string; url: string }[];
  /** 마지막 광고 아래에만 그리는 한 문단(CompanyPayExtra) — 광고 사이인 본문에 넣지 않은 채용 인원·임금 협약. 낱말 규칙은 points 와 같다 */
  below?: CompanyPayBelow;
}

export interface CompanyPayBelow {
  /** 회사 이름 뒤에 이어 쓰는 제목 */
  title: string;
  text: string;
  sources: { label: string; url: string }[];
}

export type CompanyPayPart = Readonly<Record<string, CompanyPayNotes>>;

/** 마지막 광고 아래 블록(CompanyPayFacts)의 제목에 적는 말 */
export type CompanyPayTopic = "초봉" | "성과급" | "임금협상" | "연봉 인상" | "평균 급여" | "급여" | "시급" | "주식 보상" | "스톡옵션" | "복지" | "채용";

/**
 * 마지막 광고 아래에만 그리는 회사별 급여 사실(below.ts) — 글 규칙은 위와 같고, 광고 아래라 글 전체 900자까지 쓴다.
 * companyPayNotes 의 회사와 겹치지 않는다(그 글은 광고 사이 본문에 있어 새 회사를 넣으면 아래 광고가 내려간다).
 */
// average: 이 회사들도 공시 카드가 없으면 닫힌 FAQ 의 평균 답이 이 문장을 쓴다(KOTRA·푸본현대생명·한국항공우주연구원)
export interface CompanyPayBelowNotes extends Pick<CompanyPayNotes, "checkedOn" | "average" | "points" | "sources"> {
  /** 제목에 적을 것 세 가지까지 — 글에 실제로 있는 것만 */
  topics: readonly CompanyPayTopic[];
  /** 제목에 '성과급'이 들어가는 회사(seo.ts COMPANY_BONUS_TITLE_IDS)의 검색 설명 끝 문장. 성과급 한 줄(companyBonusLines.ts)이 있으면 그 줄을 쓴다 */
  meta?: string;
  /** 같은 회사의 첫 화면 넷째 칸 '최근 성과급' — 값과 '언제, 무엇의'. meta 를 고치는 날 함께 고친다(companyBonusCard.ts) */
  card?: readonly [value: string, sub: string];
}

export type CompanyPayBelowPart = Readonly<Record<string, CompanyPayBelowNotes>>;
