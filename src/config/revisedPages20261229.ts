// 2026-12-29 국무회의 의결로 화면의 글이나 금액이 달라진 쪽 — 고용보험료율 근로자·회사 각 1.0%(2027년 표와 세후 금액),
// 고용보험 가입 기준 월 80만원, 실업급여 상한(하한의 103%), 공무원 보수 3.9%와 7~9급 1호봉 봉급 5.9%.
// SK하이닉스 계산기는 광고 아래 표의 세후 세 칸만 몇만원 달라져 날짜를 두었다(화면의 마지막 갱신일은 PS 자료의 날이다).
// 글 세 편은 guideContentRevisions.season2027.ts 의 GUIDE_RATES_DAY 가 맡는다. 서버 전용(클라이언트에서 가져오지 않는다).
const REVISED: ReadonlySet<string> = new Set(`
  /calc/holiday-bonus /calc/unemployment-benefit /civil-servant-pay-2026 /civil-servant-pay-2027 /firefighter-pay-2027
  /police-pay-2026 /police-pay-2027 /social-insurance-rates-2027 /table/2027/annual /table/2027/hourly /table/2027/monthly /table/2027/weekly
  /tax-reform-2026 /teacher-pay-2026 /teacher-pay-2027 /unemployment-benefit
`.trim().split(/\s+/));

export const isRevisedOn20261229 = (path: string): boolean => REVISED.has(path);
export const REVISED_ON_20261229_PATHS: ReadonlySet<string> = REVISED;
