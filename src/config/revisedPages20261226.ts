// 2026-12-26 판에서 화면 글(제목·설명·본문·표의 값)이 실제로 달라진 쪽.
// 앞 판(94a3dbf84)과 새 판을 각각 빌드해 화면 글을 한 쪽씩 견주어 뽑았다. 링크 글자나 관련 카드의 다른 쪽 제목만 바뀐 쪽(/guides, /calc 등)은 넣지 않았다.
// 연봉 순위·백분위·나이·지역·업종 쪽은 국세청 2025년 귀속 통계로 숫자와 글을 바꿔 넣었다. 같은 까닭으로 바뀐 /salary/N 은 pageContentRevisions.ts 가 주소 모양으로 정한다.
// 사이트맵 lastmod 와 정적 쪽 JSON-LD dateModified 에 쓴다(src/config/pageContentRevisions.ts). 회사·공시기업·업종 순위·가이드는 각자의 날짜 규칙이 따로 있다.
// 다음에 쪽을 고치면 이 목록을 늘리지 말고 그날의 목록이나 ROUTE_OVERRIDES 를 쓴다. 서버 전용(클라이언트에서 가져오지 않는다).
const REVISED: ReadonlySet<string> = new Set(`
  /calc/bonus-calculators /calc/civil-servant-net-pay /calc/dependent-check /calc/hd-hyundai-bonus /calc/holiday-bonus /calc/january-bonus
  /calc/samsung-bonus /calc/sk-hynix-bonus /calc/smb-income-tax-break /career-stages-2026 /civil-servant-pay-2026 /civil-servant-pay-2027
  /firefighter-pay-2027 /fun/rank /fun/salary-rank /industry /industry/large-conglomerate /industry/semiconductor /insights/bonus-payout-history-2026
  /military-pay-2026 /police-pay-2027 /public-institutions /region /region/busan /region/chungbuk /region/chungnam /region/daegu /region/daejeon
  /region/gangwon /region/gwangju /region/gyeongbuk /region/gyeonggi /region/gyeongnam /region/incheon /region/jeju /region/jeonbuk /region/jeonnam
  /region/pangyo /region/sejong /region/seoul /region/ulsan /region/yeouido /salary-db/ranking /teacher-pay-2027 /year-end-tax-2027
`.trim().split(/\s+/));

export const isRevisedOn20261226 = (path: string): boolean => REVISED.has(path);
export const REVISED_ON_20261226_PATHS: ReadonlySet<string> = REVISED;
