// 2027-01-01 전환(2027년 4대보험 요율·최저임금·원천징수 2.2%)에서 화면 글이나 계산 결과의 금액이 실제로 달라진 쪽.
// 12월 26일판과 전환판을 각각 빌드해 화면 글을 한 쪽씩 견주어 뽑았다. 연도 숫자만 2027 로 바뀐 쪽, 시즌 상자·관련 카드만 바뀐 쪽은 넣지 않았다.
// 사이트맵 lastmod 와 정적 쪽 JSON-LD dateModified 에 쓴다(src/config/pageContentRevisions.ts).
// 홈·연봉·월급 상세는 src/app/sitemap.ts, 회사·공시기업은 TAX_TABLE_EFFECTIVE_DATE(siteDates.ts), 가이드는 src/lib/guideReview20270101.ts 가 정한다.
// 게시일이 1월 1일이 아니면 네 곳의 날짜를 그날로 함께 바꾼다. 서버 전용(클라이언트에서 가져오지 않는다).
const BY_PREFIX: Readonly<Record<string, string>> = {
  '/': `
    about calc en global glossary health-checkup-2026 national-pension-estimate-2026 parental-leave public-institutions qna salary-raise-2026 social-insurance-rates-2027 tips
    unemployment-benefit weekly-holiday-allowance-2026 year-end-tax-checklist year-end-tax-settlement-2026`,
  '/calc/': `
    2026-year bonus-calculators celltrion-bonus doosan-enerbility-bonus gs-caltex-bonus hanwha-aerospace-bonus hd-hyundai-bonus holiday-allowance-quick
    holiday-bonus hourly-to-yearly hyundai-bonus hyundai-mobis-bonus hyundai-rotem-bonus incentive-tax kakao-bonus kepco-bonus kia-bonus lg-chem-bonus
    lg-display-bonus lg-energy-bonus naver-bonus offer-compare posco-bonus s-oil-bonus samsung-biologics-bonus samsung-bonus samsung-display-bonus
    samsung-sdi-bonus sk-hynix-bonus sk-innovation-bonus unemployment-benefit vacation-pay weekly-pay year-end-bonus year-end-bonus-tax yearly-to-hourly`,
  '/company/': `
    simulator`,
  '/glossary/': `
    건강보험 고용보험 과세표준 국민연금 권고사직 기회비용 두루누리-사회보험 비과세 산재보험 수습기간 실업급여 원천징수 인플레이션 장기요양보험 주휴수당 최저임금 통상임금 평균임금 포괄임금제`,
  '/job/': `
    actuary ai-engineer architect automotive-engineer backend-developer banker biotech-researcher care-worker chemical-engineer childcare-teacher
    civil-engineer civil-servant-5 clinical-researcher counselor cpa data-scientist dentist devops-engineer doctor electrical-engineer flight-attendant
    frontend-developer fund-manager game-designer game-developer hr-specialist investment-banker journalist lawyer logistics-manager management-consultant
    marketer mechanical-engineer nurse nutritionist-dietitian oriental-medicine-doctor pharmacist physical-therapist pilot producer-director radiographer
    semiconductor-engineer social-worker software-engineer soldier tax-accountant ux-ui-designer`,
  '/qna/': `
    4대-보험료는-회사랑-반반씩-낸다는데-정확한-요율이-궁금해요 실업급여-얼마나-며칠-받을-수-있나요-2026년-기준 실업급여는-얼마를-며칠-동안-받을-수-있나요 연봉-1억을-넘으면-세금이-얼마나-되나요 연봉-5000만원인데-실수령액은-왜-350만원-정도인가요
    월세도-세액공제가-되나요-집주인-동의-필요한가요 중소기업-취업-청년-소득세-감면이-뭔가요-어떻게-신청하나요 최저임금으로-일하면-월급이-정확히-얼마인가요-2026년-기준 프리랜서로-33-떼고-받았는데-4대-보험은-어떻게-되나요`,
  '/region/': `
    busan chungbuk daegu gangwon gwangju gyeongbuk gyeonggi gyeongnam incheon jeju jeonbuk jeonnam pangyo sejong seoul ulsan yeouido`,
  '/table/2027/': `
    annual hourly monthly weekly`,
  '/tools/finance/': `
    bonus freelance-tax`,
};
const REVISED: ReadonlySet<string> = new Set(
  Object.entries(BY_PREFIX).flatMap(([prefix, names]) => names.trim().split(/\s+/).map((name) => `${prefix}${name}`)),
);
/** 업종 상세 27쪽 — 검색 설명의 월 실수령액이 모두 다시 계산됐다 */
const REVISED_FAMILIES: readonly RegExp[] = [/^\/industry\/[^/]+$/];

/** path 는 사이트맵 주소의 경로(한글은 퍼센트 부호로 적힌 채여도 된다) */
export function isRevisedOn20270101(path: string): boolean {
  let decoded = path;
  try { decoded = decodeURIComponent(path); } catch { /* 잘못된 퍼센트 부호 — 적힌 그대로 본다 */ }
  return REVISED.has(decoded) || REVISED_FAMILIES.some((family) => family.test(decoded));
}

export const REVISED_ON_20270101_PATHS: ReadonlySet<string> = REVISED;
