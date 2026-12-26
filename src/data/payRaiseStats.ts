// 연봉 인상률과 이직 뒤 월급 변화 — 공식 통계와 2026년 임금협약.
//
// 쓰는 곳: /salary-raise-2026 (표를 이 값으로 그린다), 가이드 네 편(job-change-salary-jump-2026 · salary-negotiation-real-scripts-2026 ·
// salary-negotiation-secret · work-contract-check-7-2026)의 글 속 숫자는 y27RaisePages.test.ts 가 이 값과 견준다.
// 모든 값은 2026-12-26 에 원문에서 읽고, 다른 사람이 원문을 다시 열어 견줬다. 서버 전용(클라이언트 부품에서 가져오지 않는다).
//
// ★ 섞지 않는다: 평균 월급의 변화(사업체노동력조사), 노사가 정한 인상률(협약임금), 이직한 사람의 변화(일자리이동통계)는 세는 사람이 다르다.
//   '300명 미만·이상'은 일하는 곳의 사람 수이고 '중소기업·대기업'은 회사 매출액 기준이라 서로 바꿔 쓰지 않는다.
//
// 갱신: 2026-12 말 사업체노동력조사 11월 결과(1~10월 누계) · 2026-12-31 2026년 물가(JAN_NOV 를 한 해 값으로) ·
//       2027-02 말 2026년 한 해 값과 협약임금 2026년 최종 · 2027-06 2025년 일자리이동통계.

export interface StatSource {
  label: string;
  url: string;
}

export const PAY_RAISE_SOURCES = {
  survey: {
    label: "고용노동부 2026년 10월 사업체노동력조사 결과(2026년 11월 30일 발표)",
    url: "https://www.moel.go.kr/news/enews/report/enewsView.do?news_seq=20328",
  },
  surveySize: {
    label: "고용노동통계 산업·규모별 임금 누계",
    url: "https://stathtml.moel.go.kr/statHtml/statHtml.do?orgId=118&tblId=DT_118N_MON052",
  },
  agreed: {
    label: "국가통계포털 임금결정현황조사(고용노동부)",
    url: "https://kosis.kr/statHtml/statHtml.do?orgId=118&tblId=DT_118019_A002",
  },
  agreedMonths: {
    label: "국가통계포털 월별 임금결정률(고용노동부)",
    url: "https://kosis.kr/statHtml/statHtml.do?orgId=118&tblId=DT_118019_A004",
  },
  agreedHistory: {
    label: "고용노동부 2022년 8월 보도자료의 협약임금 추이",
    url: "https://eiec.kdi.re.kr/policy/materialView.do?num=228830",
  },
  jobPay: {
    label: "국가데이터처 2024년 임금근로일자리 소득(2026년 2월 23일 발표)",
    url: "https://mods.go.kr/board.es?act=view&bid=11113&list_no=443648&mid=a10301030500",
  },
  nts: {
    label: "국세청 국세통계 4.2.12(2025년 귀속, 2026년 12월 23일 공개)",
    url: "https://tasis.nts.go.kr",
  },
  cpi2025: {
    label: "국가데이터처 2025년 연간 소비자물가",
    url: "https://mods.go.kr/board.es?mid=a10301010000&bid=213&act=view&list_no=442792",
  },
  cpi2026: {
    label: "국가데이터처 2026년 11월 소비자물가",
    url: "https://mods.go.kr/board.es?mid=a10301010000&bid=213&act=view&list_no=448189",
  },
  minimumWage: {
    label: "최저임금위원회 연도별 최저임금",
    url: "https://www.minimumwage.go.kr/minWage/policy/decisionMain.do",
  },
  publicBudget: {
    label: "공공기관운영위원회 2027년도 예산운용지침(2026년 12월 22일 의결)",
    url: "https://eiec.kdi.re.kr/policy/materialView.do?num=291905",
  },
  taxForecast: {
    label: "국회예산정책처 2027년 국세수입 전망(2026년 10월 30일)",
    url: "https://www.nabo.go.kr/ko/notice/noticeAllView.do?idx=9492",
  },
  foreignFirms: {
    label: "문화일보 2026년 11월 23일(주한외국기업연합회 조사)",
    url: "https://v.daum.net/v/20261123171230765",
  },
  bankAgreement: {
    label: "파이낸셜뉴스 2026년 10월 6일(금융 노사 산별협약)",
    url: "https://www.fnnews.com/news/202610061817210466",
  },
  incruit: {
    label: "이투데이 2026년 3월 3일(인크루트 설문)",
    url: "https://v.daum.net/v/20260303095704484",
  },
  moves: {
    label: "국가데이터처 2024년 일자리이동통계(2026년 6월 4일 발표)",
    url: "https://mods.go.kr/board.es?mid=a10301010000&bid=11113&act=view&list_no=445347",
  },
} as const satisfies Record<string, StatSource>;

/**
 * 평균 월급이 1년 전보다 오른 비율(%) — 고용노동부 사업체노동력조사.
 * 세는 사람: 상용근로자 1명 이상 사업체에서 일하는 근로자(1년 미만 계약의 임시·일용직 포함). 공무원 기관·공공행정·농림어업은 빠진다.
 * total = 세전 월급 전체(기본급+수당+상여금), base = 상용근로자의 정액급여(기본급과 늘 주는 수당).
 */
export interface PayGrowthRow {
  size: string;
  /** 2025년 월평균 임금(원) */
  month2025: number;
  total2025: number;
  base2025: number;
  /** 2026년 1~9월 월평균 임금(원) */
  monthYtd: number;
  totalYtd: number;
  baseYtd: number;
}

export const PAY_GROWTH: readonly PayGrowthRow[] = [
  { size: "전체", month2025: 4_205_162, total2025: 3.1, base2025: 2.7, monthYtd: 4_309_680, totalYtd: 3.3, baseYtd: 2.3 },
  { size: "300명 미만", month2025: 3_733_256, total2025: 2.5, base2025: 2.5, monthYtd: 3_790_283, totalYtd: 2.3, baseYtd: 2.3 },
  { size: "300명 이상", month2025: 6_471_743, total2025: 4.0, base2025: 3.3, monthYtd: 6_726_891, totalYtd: 4.7, baseYtd: 1.4 },
];

/** 사업체 사람 수를 여섯으로 나눈 2025년 — [사람 수, 2024년 월평균(원), 2025년 월평균(원), 월급 전체 %, 정액급여 %] */
export const PAY_GROWTH_BY_HEADCOUNT_2025: readonly (readonly [string, number, number, number, number])[] = [
  ["1~4명", 2_536_175, 2_605_773, 2.7, 3.3],
  ["5~9명", 3_329_246, 3_424_944, 2.9, 2.5],
  ["10~29명", 3_823_787, 3_895_962, 1.9, 1.8],
  ["30~99명", 4_177_954, 4_274_112, 2.3, 2.4],
  ["100~299명", 4_769_626, 4_925_606, 3.3, 2.9],
  ["300명 이상", 6_220_175, 6_471_743, 4.0, 3.3],
];

/** 업종별 2025년 — [업종, 2024년 월평균(원), 2025년 월평균(원), 월급 전체 %, 정액급여 %], 많이 오른 순. 2026년 값은 산업분류가 바뀌어 견주지 않는다 */
export const PAY_GROWTH_BY_INDUSTRY_2025: readonly (readonly [string, number, number, number, number])[] = [
  ["금융·보험", 7_443_270, 7_887_104, 6.0, 3.6],
  ["보건·사회복지", 3_218_171, 3_350_074, 4.1, 3.4],
  ["숙박·음식점", 2_134_030, 2_208_930, 3.5, 3.1],
  ["제조", 4_754_798, 4_916_683, 3.4, 2.8],
  ["운수·창고", 4_325_511, 4_470_235, 3.3, 3.5],
  ["정보통신", 5_337_561, 5_503_281, 3.1, 2.4],
  ["건설", 3_455_292, 3_549_688, 2.7, 1.8],
  ["도매·소매", 4_030_938, 4_132_609, 2.5, 3.2],
  ["전문·과학·기술", 5_646_460, 5_787_499, 2.5, 3.0],
  ["전기·가스", 7_687_480, 7_874_256, 2.4, 1.5],
  ["협회·수리·개인 서비스", 3_126_189, 3_198_901, 2.3, 3.1],
  ["수도·하수·폐기물", 4_430_832, 4_533_612, 2.3, 1.9],
  ["교육", 3_602_268, 3_684_217, 2.3, 2.1],
  ["시설관리·인력공급", 2_786_568, 2_845_603, 2.1, 2.5],
  ["예술·스포츠·여가", 3_110_856, 3_170_021, 1.9, 1.3],
  ["부동산", 3_165_350, 3_218_216, 1.7, 1.7],
  ["광업", 4_899_797, 4_897_515, 0.0, 4.4],
];

/** 기업 규모를 매출액으로 나눈 일자리 평균 — 2024년 12월, 만원/월, 2023년 12월보다 % (국가데이터처). 중견기업은 대기업에 들어 있다 */
export const JOB_PAY_2024_12 = {
  large: { monthManwon: 613, changePercent: 3.3 },
  smallMid: { monthManwon: 307, changePercent: 3.0 },
} as const;

/** 국세청에 연말정산을 한 사람의 1인당 평균 총급여(만원) — 몇 달만 일한 사람의 금액도 그대로 들어 있어 인상률로 앞세우지 않고 둘째 줄에만 쓴다 */
export const NTS_AVERAGE_PAY = { y2024: 4475, y2025: 4634, changePercent: 3.6 } as const;

/** 노사가 정한 인상률(협약임금, 임금총액 기준 최종치, %) — 상용근로자 100명 이상 사업체 */
export const AGREED_RISE_BY_YEAR: readonly (readonly [number, number])[] = [
  [2018, 4.2],
  [2019, 3.9],
  [2020, 3.0],
  [2021, 3.6],
  [2022, 4.7],
  [2023, 4.2],
  [2024, 3.6],
];
/** 2024년 규모별 — 같은 조사 */
export const AGREED_RISE_2024 = { all: 3.6, from100To299: 3.8, over300: 3.6 } as const;

/** 그해 임금을 정한 사업체의 누적 비율(%) — 2024년, 상용근로자 100명 이상 가운데 조사에 답한 6,782곳 */
export const SETTLED_BY_MONTH_2024 = { january: 42.8, untilMarch: 62.9, untilJune: 77.7, respondents: 6782 } as const;

/** 소비자물가 상승률(%) — 2026년 한 해 값은 2026-12-31 에 나온다 */
export const CPI = { y2025: 2.1, janSep2026: 2.6, janNov2026: 2.7 } as const;

/** 2027년에 이미 정해진 인상률(%) */
export const FIXED_2027 = { minimumWage: 3.7, civilServants: 3.9, publicInstitutions: 3.9 } as const;

/** 2027년 평균 임금 상승률 전망(%) — 정부는 세입예산을 짤 때 넣은 값, 국회예산정책처는 반도체 회사 성과급까지 넣은 값 */
export const FORECAST_2027 = { government: 3.3, assemblyBudgetOffice: 6.5, foreignFirms: 3.6 } as const;

/** 은행 등 금융권의 2026년도 산별 임금협약(%) — 총액임금 기준, 은행마다 따로 정한다. 2026-10-06 체결 */
export const BANK_AGREEMENT_2026 = 3.0;

/** 노조가 있는 30명 이상 회사의 2023년 임금교섭(%) — 한국노동연구원 사업체패널조사 */
export const BARGAINING_2023 = { firstOffer: 2.5, firstDemand: 5.3, final: 3.0 } as const;

/** 인크루트 설문 — 직장인 1,305명, 2026-02-12~20. 협상한 사람 가운데 % 이고 평균은 오른 사람만의 값이다 */
export const INCRUIT_2026 = { sample: 1305, negotiated: 40.7, raised: 61.4, frozen: 36.2, cut: 2.4, averageOfRaised: 7.5 } as const;

/** 2026년 임금협약 — 비율마다 기준이 달라 basis 를 늘 함께 보여 준다. 타결된 곳만 */
export interface WageDeal {
  /** 회사 연봉 쪽(/salary-db/…) id */
  companyId: string;
  name: string;
  percent: number;
  basis: string;
  source: StatSource;
}

export const WAGE_DEALS_2026: readonly WageDeal[] = [
  { companyId: "samsung-electronics", name: "삼성전자", percent: 6.2, basis: "평균(기본 4.1%+성과 2.1%)", source: { label: "주간경향 2026-05-21", url: "https://weekly.khan.co.kr/article/202605211101011" } },
  { companyId: "sk-hynix", name: "SK하이닉스", percent: 6.3, basis: "전임직 노조의 임금 인상률", source: { label: "디일렉 2026-09-16", url: "https://www.thelec.kr/news/articleView.html?idxno=62350" } },
  { companyId: "samsung-display", name: "삼성디스플레이", percent: 6.2, basis: "평균(기본 4.1%+성과 2.1%)", source: { label: "헤럴드경제 2026-03-23", url: "https://www.heraldk.com/article/2026032317404737759" } },
  { companyId: "lgelectronics", name: "LG전자", percent: 4.0, basis: "평균 인상률", source: { label: "파이낸셜뉴스 2026-04-01", url: "https://www.fnnews.com/news/202604011834282163" } },
  { companyId: "kakao", name: "카카오", percent: 6.3, basis: "연봉 총액을 늘리는 재원", source: { label: "SBS 2026-08-07", url: "https://v.daum.net/v/20260807162137839" } },
  { companyId: "naver", name: "네이버", percent: 5.3, basis: "임금 인상률", source: { label: "연합뉴스TV 2026-05-31", url: "https://www.yonhapnewstv.co.kr/news/MYH202605310833395eW" } },
  { companyId: "lg-uplus", name: "LG유플러스", percent: 4.3, basis: "임금 총액", source: { label: "뉴데일리 2026-11-24", url: "https://biz.newdaily.co.kr/site/data/html/2026/11/24/2026112450334.html" } },
  { companyId: "kt", name: "KT", percent: 3.0, basis: "기본급 평균(2%+연 59만원)", source: { label: "아이뉴스24 2026-10-16", url: "https://www.inews24.com/view/2015635" } },
  { companyId: "hyundai-enc", name: "현대건설", percent: 4.5, basis: "평균 연봉", source: { label: "이데일리 2026-04-30", url: "https://edaily.co.kr/News/Read?mediaCodeNo=257&newsId=05530086645421368" } },
  { companyId: "samsung-cnt", name: "삼성물산 건설부문", percent: 4.3, basis: "기본급", source: { label: "오피니언뉴스 2026-05-22", url: "https://www.opinionnews.co.kr/news/articleView.html?idxno=138883" } },
  { companyId: "samsung-engineering", name: "삼성E&A", percent: 4.1, basis: "모두에게 같은 기본급 인상률", source: { label: "뉴스핌 2026-05-19", url: "https://news.nate.com/view/20260519n30663" } },
  { companyId: "samsung-life", name: "삼성생명", percent: 6.2, basis: "평균(기본급 4.8%+성과 1.4%)", source: { label: "SBS Biz 2026-06-24", url: "https://biz.sbs.co.kr/amp/article/20000318590" } },
  { companyId: "kai", name: "한국항공우주(KAI)", percent: 5.0, basis: "기본급", source: { label: "서울경제 2026-05-13", url: "https://www.sedaily.com/article/20043680" } },
  { companyId: "posco", name: "포스코", percent: 2.6, basis: "기본임금(일시금 680만원 따로)", source: { label: "MTN 2026-11-28", url: "https://news.mtn.co.kr/article/2026112820345726878" } },
  { companyId: "korean-air", name: "대한항공", percent: 2.5, basis: "기본급(임금 총액 기준)", source: { label: "파이낸셜뉴스 2026-07-07", url: "https://www.fnnews.com/news/202607071102396995" } },
  { companyId: "bgf-retail", name: "BGF리테일", percent: 4.6, basis: "임금 인상률", source: { label: "매일노동뉴스 2026-04-02", url: "https://www.labortoday.co.kr/news/articleView.html?idxno=233540" } },
  { companyId: "korail", name: "코레일", percent: 3.5, basis: "전년 임금 총액", source: { label: "한국철도일보 2026-12-26", url: "https://www.korearailroad.kr/news/articleView.html?idxno=235248" } },
];

/** 비율이 아니라 금액으로 정한 곳(월 기본급) */
export const WAGE_DEALS_2026_WON: readonly { companyId: string; name: string; text: string; source: StatSource }[] = [
  { companyId: "hyundai", name: "현대자동차", text: "월 기본급 10만원(호봉승급분 포함)", source: { label: "경북매일 2026-09-01", url: "https://www.kbmaeil.com/article/20260901500012" } },
  { companyId: "kia", name: "기아", text: "월 기본급 10만원", source: { label: "보도 2026-08-28", url: "https://v.daum.net/v/20260828170006484" } },
  { companyId: "hd-hyundai-heavy", name: "HD현대중공업", text: "월 기본급 12만원(호봉승급분 5만 5,000원 포함)", source: { label: "뉴스투데이 2026-10-27", url: "https://www.news2day.co.kr/article/20261027500331" } },
];

// ── 이직 — 국가데이터처 2024년 일자리이동통계(2023년 12월과 2024년 12월을 견줌) ──
// 월급이 오르내린 비율의 대상: 두 해 모두 등록된 상시 임금근로자 가운데 회사가 바뀐 214만 5천 명(일용직·특수형태근로자·자영업으로 옮긴 사람 제외).

/** [나이, 오른 사람 %, 줄어든 사람 %] */
export const MOVE_BY_AGE: readonly (readonly [string, number, number])[] = [
  ["전체", 57.8, 41.3],
  ["15~29세", 63.1, 36.1],
  ["30대", 61.4, 37.9],
  ["40대", 57.8, 41.4],
  ["50대", 53.7, 45.3],
  ["60세 이상", 52.4, 46.0],
];

/** [한 달 월급이 달라진 금액, 오른 사람 %, 줄어든 사람 %] — 옮긴 사람 100명 가운데 */
export const MOVE_BY_AMOUNT: readonly (readonly [string, number, number])[] = [
  ["25만원 미만", 17.1, 12.5],
  ["25만~50만원", 11.4, 7.2],
  ["50만~100만원", 12.8, 8.0],
  ["100만~200만원", 9.8, 6.6],
  ["200만원 이상", 6.6, 7.0],
];

/** [옮기기 전 월급, 옮긴 사람(천 명), 오른 사람, 줄어든 사람, 오른 %, 줄어든 %] — 비율은 사람 수로 셈 */
export const MOVE_BY_OLD_PAY: readonly (readonly [string, number, number, number, number, number])[] = [
  ["100만원 미만", 94, 78, 14, 83.0, 14.9],
  ["100만원대", 311, 235, 73, 75.6, 23.5],
  ["200만원대", 820, 511, 299, 62.3, 36.5],
  ["300만원대", 376, 191, 183, 50.8, 48.7],
  ["400만원대", 186, 89, 96, 47.8, 51.6],
  ["500만원 이상", 359, 136, 221, 37.9, 61.6],
];

/** [해, 오른 %, 줄어든 %] — 앞 해 12월과 견줌 */
export const MOVE_BY_YEAR: readonly (readonly [number, number, number])[] = [
  [2017, 59.6, 38.9],
  [2018, 62.5, 36.3],
  [2019, 67.2, 32.0],
  [2020, 59.2, 39.8],
  [2021, 62.4, 36.5],
  [2022, 65.1, 34.0],
  [2023, 60.7, 38.4],
  [2024, 57.8, 41.3],
];

/** 회사 규모 사이 이동 — [떠난 곳, 옮긴 사람(천 명), 대기업으로 %, 중소기업으로 %, 비영리기업으로 %]. 등록취업자(자영업 포함) 384만 8천 명 */
export const MOVE_BY_COMPANY_SIZE: readonly (readonly [string, number, number, number, number])[] = [
  ["중소기업", 2753, 11.8, 81.4, 6.8],
  ["대기업", 535, 37.0, 56.6, 6.4],
  ["비영리기업", 561, 6.1, 30.5, 63.5],
];

/** 중소기업을 떠난 사람 가운데 대기업으로 간 사람 — [나이, 떠난 사람(천 명), 대기업으로(천 명), %] */
export const SMALL_TO_LARGE_BY_AGE: readonly (readonly [string, number, number, number])[] = [
  ["15~29세", 564, 92, 16.3],
  ["30대", 597, 79, 13.2],
  ["40대", 511, 59, 11.5],
  ["50대", 569, 60, 10.5],
  ["60세 이상", 511, 37, 7.2],
];

/** 한 해 동안 회사를 옮긴 사람 — [나이, 등록취업자(천 명), 옮긴 사람(천 명), %] */
export const MOVE_RATE_BY_AGE: readonly (readonly [string, number, number, number])[] = [
  ["전체", 26250, 3848, 14.7],
  ["15~29세", 3640, 778, 21.4],
  ["30대", 5249, 822, 15.7],
  ["40대", 5684, 702, 12.3],
  ["50대", 6073, 788, 13.0],
  ["60세 이상", 5604, 759, 13.5],
];
