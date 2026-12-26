// 2026-12-26 판에서 화면 글(제목·설명·본문·표의 값)이 실제로 달라진 쪽.
// 앞 판(94a3dbf84)과 새 판을 각각 빌드해 화면 글을 한 쪽씩 견주어 뽑았다. 링크 글자나 관련 카드의 다른 쪽 제목만 바뀐 쪽(/guides, /calc, /salary/N 등)은 넣지 않았다.
// 사이트맵 lastmod 와 정적 쪽 JSON-LD dateModified 에 쓴다(src/config/pageContentRevisions.ts). 회사·공시기업·업종 순위·가이드는 각자의 날짜 규칙이 따로 있다.
// 같은 날 뒤에 붙인 묶음: 연봉협상 철(claude/y27-raise)의 /salary-raise-2026 과, 근거 없던 이직 인상률을 공식 통계로 바꾼 질문 한 쪽·질문 모음.
// 다음에 쪽을 고치면 이 목록을 늘리지 말고 그날의 목록이나 ROUTE_OVERRIDES 를 쓴다. 서버 전용(클라이언트에서 가져오지 않는다).
const REVISED: ReadonlySet<string> = new Set(`
  /calc/bonus-calculators /calc/civil-servant-net-pay /calc/dependent-check /calc/hd-hyundai-bonus /calc/holiday-bonus /calc/january-bonus
  /calc/samsung-bonus /calc/sk-hynix-bonus /calc/smb-income-tax-break /career-stages-2026 /civil-servant-pay-2026 /civil-servant-pay-2027
  /firefighter-pay-2027 /fun/rank /fun/salary-rank /global /industry /industry/large-conglomerate /industry/semiconductor
  /insights/bonus-payout-history-2026 /military-pay-2026 /new-employee-2026 /new-employee-salary-2026 /police-pay-2027 /public-institutions /qna
  /qna/이직할-때-연봉-몇-올리는-게-적정한가요 /region /region/busan /region/chungbuk /region/chungnam /region/daegu /region/daejeon /region/gangwon /region/gwangju
  /region/gyeongbuk /region/gyeonggi /region/gyeongnam /region/incheon /region/jeju /region/jeonbuk /region/jeonnam /region/pangyo /region/sejong
  /region/seoul /region/ulsan /region/yeouido /salary-db/ranking /salary-raise-2026 /teacher-pay-2027 /year-end-tax-2027
`.trim().split(/\s+/));

/** path 는 사이트맵 주소의 경로(한글은 퍼센트 부호로 적힌 채여도 된다) */
export function isRevisedOn20261226(path: string): boolean {
  let decoded = path;
  try { decoded = decodeURIComponent(path); } catch { /* 잘못된 퍼센트 부호 — 적힌 그대로 본다 */ }
  return REVISED.has(decoded);
}
export const REVISED_ON_20261226_PATHS: ReadonlySet<string> = REVISED;
