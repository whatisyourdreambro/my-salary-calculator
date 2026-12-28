// 2026-12-27 판에서 화면 글(제목·설명·본문·표의 값)이 실제로 달라진 쪽 — 국세청 2025년 귀속 평균 연봉·지역·업종, 나라별 연봉,
// 신입 초봉 평균, 연봉 인상률, 직업별 연봉 순위. 제목이 2027년으로 바뀐 성과급 계산기와 공시 평균을 바로잡은 순위도 함께. 명절 상여금 계산기는 받고 퇴사·통상임금·지급 기준 답을 더했다(y27-seollal). 연말정산 결과 보는 법은 12월 성과급 절세 쪽을 새로 쓴 것이고(y27-yearend), 적금 이자 계산기는 청년미래적금의 2027년 기여금 비율을 고쳤고, 근로장려금 계산기는 소득 연도를 고르게 하고 산정표와 2027년 달력을 더했다(y27-youth). 2027년 달라지는 제도는 2026 세법개정안 총정리를 넓혀 새로 쓴 것이다(y27-changes). 같은 까닭으로 바뀐 /salary/N 은 pageContentRevisions.ts 가 주소 모양으로 정한다.
// 회사 쪽(급여 사실)은 siteDates.ts 의 COMPANY_PAY_FACTS_DATE, 가이드는 guideContentRevisions.* 가 맡는다.
// 다음에 쪽을 고치면 이 목록을 늘리지 말고 그날의 목록이나 ROUTE_OVERRIDES 를 쓴다. 서버 전용(클라이언트에서 가져오지 않는다).
const REVISED: ReadonlySet<string> = new Set(`
  /calc/bonus-calculators /calc/celltrion-bonus /calc/doosan-enerbility-bonus /calc/hanwha-aerospace-bonus /calc/lg-chem-bonus /calc/lg-display-bonus /calc/lg-energy-bonus
  /calc/s-oil-bonus /calc/samsung-biologics-bonus /calc/samsung-display-bonus /calc/samsung-sdi-bonus /calc/sk-innovation-bonus /salary-db/ranking
  /calc/holiday-bonus /earned-income-credit /savings-interest-2026 /year-end-tax-settlement-2026
  /career-stages-2026 /fun/rank /fun/salary-rank /global /industry /job /new-employee-2026 /qna /qna/이직할-때-연봉-몇-올리는-게-적정한가요 /region /region/busan
  /region/chungbuk /region/chungnam /region/daegu /region/daejeon /region/gangwon /region/gwangju /region/gyeongbuk /region/gyeonggi /region/gyeongnam
  /region/incheon /region/jeju /region/jeonbuk /region/jeonnam /region/pangyo /region/sejong /region/seoul /region/ulsan /region/yeouido
  /salary-raise-2026 /tax-reform-2026 /year-end-tax-mid-resign
`.trim().split(/\s+/));

/** path 는 사이트맵 주소의 경로(한글은 퍼센트 부호로 적힌 채여도 된다) */
export function isRevisedOn20261227(path: string): boolean {
  let decoded = path;
  try { decoded = decodeURIComponent(path); } catch { /* 잘못된 퍼센트 부호 — 적힌 그대로 본다 */ }
  return REVISED.has(decoded);
}
export const REVISED_ON_20261227_PATHS: ReadonlySet<string> = REVISED;
