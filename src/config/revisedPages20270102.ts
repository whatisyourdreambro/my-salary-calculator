// 2027-01-02 — 2026년 12월 말에 공포·고시된 2027년 기준과 성과급 보도로 글이나 금액을 고친 쪽.
// 고용보험법 시행령(제37052호)·보험료징수법 시행령(제37053호), 출산휴가 급여 상한·두루누리·산재·건강보험료 상한 고시, 행정안전부 지방우대 권역,
// 정부 책자 「2027년부터 이렇게 달라집니다」(2026-12-31), HD현대중공업 763%·농협 200%+500만원·우리은행 218%·삼성SDS OPI 예상 2~3%·삼성바이오로직스 임단협(보도),
// 건강보험료 계산기의 2027년 전환, 국민연금 계산기 첫 상자의 1월 요율 안내, 2029년분까지 이어지는 재산세 특례세율(지방세법 제22177호).
// 같은 판에서 내용이 더해지거나 금액이 바로잡힌 쪽: 군인 봉급(간부 급식비 13만 7천원), 공공기관 순위(국립대병원 등 16곳의 사학연금, 초봉 상위 5곳 표), 직업 순위(직업 쪽으로 이어짐),
// 삼성전자 성과급 계산기(OPI 예상 투표), 개인정보 처리방침(투표 기록).
// 사이트맵 lastmod 와 정적 쪽 JSON-LD dateModified 에 쓴다(src/config/pageContentRevisions.ts). 관련 카드 한 줄만 바뀐 쪽은 넣지 않는다.
// 글은 src/lib/guideReview20270102.ts 가 맡는다. 게시일이 1월 2일이 아니면 두 파일의 날짜를 그날로 함께 바꾼다. 서버 전용.
const BY_PREFIX: Readonly<Record<string, string>> = {
  '/': `
    donation-tax-credit-2026 glossary health-insurance-dependent health-insurance-fee-2026 job military-pay-2026 national-pension-estimate-2026 parental-leave
    privacy property-holding-tax-2026 public-institutions qna social-insurance-rates-2027 tax-reform-2026 unemployment-benefit year-end-tax-2027`,
  '/calc/': `
    bonus-calculators civil-servant-net-pay daily-pay hd-hyundai-bonus hourly-to-yearly property-tax-quick samsung-biologics-bonus samsung-bonus smb-income-tax-break unemployment-benefit`,
  '/company/': `
    simulator`,
  '/glossary/': `
    고용보험 권고사직 두루누리-사회보험 산재보험 실업급여 원천징수 평균임금`,
  // HD현대중공업의 추정 연봉을 다시 셈해 업종 평균이 달라진 두 쪽
  '/industry/': `
    large-conglomerate steel-heavy-industry`,
  '/insights/': `
    bonus-payout-history-2026`,
  '/job/': `
    banker frontend-developer veterinarian`,
  '/qna/': `
    4대-보험료는-회사랑-반반씩-낸다는데-정확한-요율이-궁금해요
    권고사직을-당했는데-실업급여-못-받게-해준대요
    실업급여-받고-재취업하면-남은-급여는-어떻게-되나요
    실업급여-받는-중에-알바하면-안-되나요-신고해야-하나요
    실업급여-신청-조건이-뭔가요-자진-퇴사면-못-받나요
    실업급여-얼마나-며칠-받을-수-있나요-2026년-기준
    실업급여는-얼마를-며칠-동안-받을-수-있나요
    연봉-5000만원인데-실수령액은-왜-350만원-정도인가요
    최저임금으로-일하면-월급이-정확히-얼마인가요-2026년-기준
    출산휴가와-육아휴직은-다른-건가요-둘-다-받을-수-있나요`,
  '/salary-db/': `
    hd-hyundai hd-hyundai-heavy hd-ksoe nh-bank samsung-biologics samsung-sds shinhan-bank woori-bank`,
};
const REVISED: ReadonlySet<string> = new Set(
  Object.entries(BY_PREFIX).flatMap(([prefix, names]) => names.trim().split(/\s+/).map((name) => `${prefix}${name}`)),
);

/** path 는 사이트맵 주소의 경로(한글은 퍼센트 부호로 적힌 채여도 된다) */
export function isRevisedOn20270102(path: string): boolean {
  let decoded = path;
  try { decoded = decodeURIComponent(path); } catch { /* 잘못된 퍼센트 부호 — 적힌 그대로 본다 */ }
  return REVISED.has(decoded);
}

export const REVISED_ON_20270102_PATHS: ReadonlySet<string> = REVISED;
