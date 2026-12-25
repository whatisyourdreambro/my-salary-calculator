// src/app/calc/sk-hynix-bonus/psData.ts
//
// SK하이닉스 PS·PI 단일 데이터 소스 — 서버(page.tsx 표·FAQ)와 클라이언트
// (Client.tsx 계산기, StockScenarioSimulator)가 공유한다.
// 삼성 samsung-bonus/taiData.ts 와 동일한 "순수 데이터 모듈" 패턴.
// 향후 docs/serp-strategy-2026.md 의 bonusData.ts ETL(리포트 2호) 소스로 사용.
//
// ── 갱신 체크포인트 캘린더 ──────────────────────────────────────
// 2026-08-25 ✅: 총투표 부결 확정(전임직 반대 50.08%·25표 차, 기술사무직은 가결
//                66.2%였으나 복수 노조 중 1곳 부결 시 전체 무산) → status="rejected".
// 2026-09-16 ✅: 9/9 수정 잠정합의안(현금 50%·주식 30%·이연 주식 10%p×2) 총투표 가결
//                (찬성 57.08%·투표율 95.37%·약 2,165표 차) → status="ratified",
//                newSplit 50/30/10/10·SOURCES·LAST_UPDATED 갱신(sync kit 2026-09-20 실행).
// 2026-10-28 ✅: Q3 실적 발표(3분기 83조3,338억·1~3분기 누적 181.5조) → PROFIT_SCENARIOS 보수 181.5조(4분기 0 가정)·
//                누적 연환산 242조로 갱신, 기본값 250조(컨센서스)는 유지(2026-11-01 B27 DATA-03, 운영자 승인 목록 5번).
// 2026-12-25 ✅: 3분기 실적 뒤 증권가 전망이 약 284조로 바뀌어(2026-11-11 보도) 컨센서스·기본값을 250 → 284 로 갱신.
// 2027-01      : 2026 하반기 PI 발표 → PI_2026.h2 확정값 반영.
// 2027-01~02   : 2026 연간 실적·PS % 확정 → PS_HISTORY 에 2026 행 추가,
//                신 체계 첫 적용이면 기준가 3시점 실제 종가 각주 반영.
// ────────────────────────────────────────────────────────────────

/** 잠정합의 진행 상태 — 총투표 결과에 따라 이 값 하나만 바꾸면
 *  시즌 배너·합의 섹션·FAQ 문구가 일괄 전환된다. */
export type AgreementStatus = "tentative" | "ratified" | "rejected";

export const AGREEMENT_2026 = {
  /** ★ 총투표 결과 확인 후 여기만 변경 — 2026-09-16 수정안 가결 확정(헤럴드경제·파이낸셜뉴스 등 복수 언론) */
  status: "ratified" as AgreementStatus,
  /** 수정 잠정합의안 마련일(첫 잠정합의 8/20 → 8/25 부결 → 재교섭) */
  agreedDate: "2026-09-09",
  voteNote:
    "2026년 9월 16일 오전 9시 마감 조합원 총투표에서 가결 — 찬성 57.08%(8,731표) vs 반대 42.92%(약 2,165표 차, 투표율 95.37%). 첫 잠정합의안(현금 40%+자사주 60%)은 8월 25일 25표 차로 부결됐고, 현금 비중을 50%로 높인 수정안이 3주 만에 통과",
  wageIncreasePct: 6.3, // 직무급+경력급 합산 기본급 인상률 (수정안에서도 유지 — 파이낸셜뉴스 2026-09-16)
  poolRate: 0.1, // PS 재원 = 연간 영업이익의 10% (기존 유지)
  capAbolished: true, // 기본급 1,000% 상한 폐지 (2025-09 합의 유지)
  /** 신 체계(가결안): 당해 80% = 현금 50% + 자사주 30%(즉시 매도 가능), 이연 20% = 1년·2년 후 주식 10%p씩 */
  newSplit: { cashNowPct: 50, stockNowPct: 30, stockYear1Pct: 10, stockYear2Pct: 10 },
  /** 구 체계(2025년분까지): 당해 현금 80% + 이연 현금 10%p×2 */
  oldSplit: { cashNowPct: 80, cashYear1Pct: 10, cashYear2Pct: 10 },
  /** 현금 50% 중 일부를 본인 요청 시 10% 단위로 주식 전환 가능(최대 주식 100%) — 전환분 이연 구조는 미보도, 20%p 동일 가정 */
  stockElectionMaxPct: 100,
  /** 수정안에서 명문화 — 회사 적자 발생 시 임금의 최대 3% 이내 이연 지급 가능(헤럴드경제·파이낸셜뉴스 2026-09-16) */
  deficitWageDeferralMaxPct: 3,
  basePriceRule:
    "①1월 경영성과 발표일 ②2월 PS 현금 지급일 ③4월 주식 지급일 — 세 시점 종가 중 최저가로 주식 수 산정",
  downsideProtection:
    "주식 실제 지급 첫날 종가 기준 가치 총액이 당초 성과급 금액에 못 미치면 부족분을 현금으로 추가 지급(지급 이후 하락분은 보전 없음)",
  appliesFrom: "2026년 성과급(2027년 초 지급분)부터",
} as const;

/** 연도별 PS·PI 실지급 이력 (실적 귀속 연도 기준, 공개 보도 수치)
 *  opTril = DART 사업보고서 요약연결재무정보 영업이익(감사 후, 소수 첫째 자리 반올림) — 2026-09-26 대조:
 *  2021 12조4,103억 · 2022 6조8,094억(잠정 공시 7조66억과 다름) · 2023 −7조7,303억 · 2024 23조4,673억 · 2025 47조2,063억.
 *  psRatePct 는 공시 항목이 아니다(보도 기준 — 표 캡션 "(보도 기준)").
 *  2022년 820%: 회사가 사내 공지로 "2022년 PS를 820%로 최종 결정"했다고 인용한 이투데이 2023-02-01 보도
 *  (https://www.etoday.co.kr/news/view/2217429 — 월 기본급의 820%·연봉의 41%, 2023-02-03 지급). 2026-09-27 정정:
 *  종전 600% 는 출처가 확인되지 않은 값이었다. 표 셀은 tabular-nums 라 600%→820% 폭 동일(광고 위치 불변). */
export type PsHistoryRow = {
  year: number;
  /** 기본급 대비 PS % (null = 미지급) */
  psRatePct: number | null;
  /** 연간 PI 합계 % (반기 합산, null = 공개 자료 미확인) */
  piTotalPct: number | null;
  /** 연간 영업이익 (조원) */
  opTril: number;
  note?: string;
};

export const PS_HISTORY: PsHistoryRow[] = [
  { year: 2021, psRatePct: 1000, piTotalPct: null, opTril: 12.4, note: "상한(1,000%) 도달" },
  { year: 2022, psRatePct: 820, piTotalPct: null, opTril: 6.8, note: "다운사이클" },
  { year: 2023, psRatePct: 0, piTotalPct: null, opTril: -7.7, note: "적자 — PS 미지급" },
  { year: 2024, psRatePct: 1500, piTotalPct: 300, opTril: 23.5, note: "HBM 호황" },
  {
    year: 2025,
    psRatePct: 2964,
    piTotalPct: 300,
    opTril: 47.2,
    note: "상한 폐지 첫 적용 — PS+PI 합계 3,264% (PS 2026-02-05 지급)",
  },
];

/** 영업이익 시나리오 (조원) — 2026-11-01 3분기 실적 반영(B27 DATA-03, 운영자 승인 2026-11-01 승인 목록 5번).
 *  보수 = 1~3분기 누적 Q1_Q3_2026_PROFIT_TRIL(4분기 0 가정), 누적 연환산 = 그 값 × 4/3 반올림.
 *  ★칩이 CalcResultAd 위라 라벨·힌트는 옛 문구보다 짧게만 바꾼다('하반기 급락 가정'→'4분기 0 가정',
 *  '상반기 연환산'→'누적 연환산', '상반기 98.2조 × 2'→'181.5조×4/3'). 값 칸 '181.5조'는 옛 '196.4조' 칩과 같은 자릿수. */
export const PROFIT_SCENARIOS = [
  { id: "actual2025", label: "2025 실적", trillion: 47.2, hint: "PS 2,964% 근거" },
  { id: "conservative", label: "보수", trillion: 181.5, hint: "4분기 0 가정" },
  { id: "runrate", label: "누적 연환산", trillion: 242, hint: "181.5조×4/3" },
  { id: "consensus", label: "컨센서스", trillion: 284, hint: "증권가 2026 전망" },
] as const;

/** 기본 선택 시나리오 — 증권가의 2026년 영업이익 전망 약 284조원, PS 재원 28조원, "1인당 평균 약 8억원(세전)"
 *  (헤럴드경제·지디넷코리아 2026-11-11, 아래 출처). 종전 250조·약 7억원은 3분기 실적 전인 2026년 8월 보도값이다.
 *  1~3분기 181.5조 + LS증권의 4분기 전망 102조(이투데이 2026-11-16) = 283.5조로도 맞는다. */
export const DEFAULT_PROFIT_TRILLION = 284;

/** 반기 영업이익률 → PI 지급률 (보도 기준) */
export const PI_TIERS = [
  { minMarginPct: 30, rate: 150 },
  { minMarginPct: 15, rate: 125 },
  { minMarginPct: 0, rate: 100 },
  { minMarginPct: -10, rate: 50 },
  { minMarginPct: -Infinity, rate: 0 },
] as const;

/** 2026년 PI 확정 현황 */
export const PI_2026 = {
  h1: { rate: 150, confirmed: true, paidDate: "2026-07-30" },
  h2: { rate: null as number | null, confirmed: false, expected: "2027-01 발표 예정" },
} as const;

/** PI 선택지 (반기당 %) */
export const PI_SCENARIOS = [
  { value: 0, label: "0% (영업적자)" },
  { value: 100, label: "100%" },
  { value: 125, label: "125%" },
  { value: 150, label: "150% (최대)" },
] as const;

/** 직원 수 — 2025 사업보고서 3만4,549명 (seedCompanies.ts 와 정합) */
export const EMPLOYEES = 34_549;
/** 평균 연봉 가정 — 개인 비례 보정 기준 (보도상 평균 연봉 1억) */
export const REFERENCE_SALARY = 100_000_000;
/** 기본급 = 연봉 ÷ 20 (통상 관례) */
export const BASIC_RATIO = 20;
/** 2026 상반기 실적 (조원) — Q1 37.6 + Q2 60.5 */
export const H1_2026_PROFIT_TRIL = 98.2;
/** 2026년 1~3분기 누적 영업이익 (조원) — 회사 실적 발표(K-IFRS, 외부감사인 검토 완료 전 수치) 세 분기 합을 소수 첫째 자리 반올림.
 *  Q1 37조6,103억(2026-04-23 https://news.skhynix.co.kr/q1-2026-business-results/) + Q2 60조5,426억 + Q3 83조3,338억
 *  (2026-10-28 https://news.skhynix.co.kr/q3-2026-business-results/ — Q2 는 같은 발표의 비교표 값) = 181조4,867억 → 181.5.
 *  같은 10/28 발표: 3분기 자사주 20조원 매입 결의 — 10조원은 주주환원(전량 소각), 나머지 약 10조원은 임직원 보상용.
 *  PROFIT_SCENARIOS 의 보수(이 값)·누적 연환산(× 4/3 = 242) 근거. 2026-11-01 B27 DATA-03 확인(두 뉴스룸 글 2026-11-01 접속). */
export const Q1_Q3_2026_PROFIT_TRIL = 181.5;

// 공개 출처 URL (2026-10-23 보강 — 공개 출처 점검 B 항목, 주석만·화면 불변. 모두 2026-10-09 접속 확인):
//  - PS 2025년분 2,964%(2026-02-05 지급)·1,000% 상한 폐지·영업이익 10% 재원·80% + 이연 10%×2: 뉴시스
//    https://www.newsis.com/view/NISX20260204_0003502924
//  - PS 2024년분 = PS 1,000% + 특별성과급 500%(합계 1,500%) + 자사주 30주: 뉴스핌 2025-02-07
//    https://www.newspim.com/news/view/20250207000985 (PS_HISTORY 2024 행의 1,500% 는 합계)
//  - 2026 임단협 잠정합의(8/20)·기준가 3시점 최저가·첫날 종가 기준 부족분 현금 보전: 헤럴드경제 2026-08-20
//    https://biz.heraldcorp.com/article/10847006 · 8/25 부결(25표 차): 한국경제TV
//    https://www.wowtv.co.kr/NewsCenter/News/Read?articleId=A202608250545
//    '1인 평균 세전 약 7억원'(증권가 일부의 2026년 영업이익 전망 250조원 가정): 아이뉴스24 https://www.inews24.com/view/1998206
//  - 3분기 실적 뒤의 전망 약 284조원·PS 재원 28조원·1인당 평균 약 8억원(2026-12-25 접속): 헤럴드경제 2026-11-11
//    https://biz.heraldcorp.com/article/10933434 · 지디넷코리아 2026-11-11 https://zdnet.co.kr/view/?no=20261111133026 ·
//    LS증권 4분기 102조원 전망: 이투데이 2026-11-16 https://www.etoday.co.kr/news/view/2648375
//  - 자사주를 임직원 보상에 쓰려면 개정 상법에 따라 주주총회 승인이 필요하다: 헤럴드경제 2026-08-20 (위 10847006)·
//    매일경제 2026-08-21 https://www.mk.co.kr/news/business/12133418
//  - 8월 첫 합의안의 2027년 초 지급분 현금 선택 예외: 헤럴드경제 https://biz.heraldcorp.com/article/10846930 · 지디넷코리아
//    https://zdnet.co.kr/view/?no=20260820161743 (9월 수정안 보도에는 남았는지 나오지 않는다)
//  - 2025년분까지 PS 산정에서 솔리다임 영업이익을 뺐다: SBS Biz 2026-02-04 https://biz.sbs.co.kr/amp/article/20000289652
//  - 2026년 6월 말 직원 3만6,150명: DART 반기보고서 https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260814003509
//  - 9/16 수정안 가결(찬성 57.08%·현금 50%+주식 30%+이연 10%×2·임금 6.3%·2025년분 이연 20% 조기 지급·적자 시 임금 이연):
//    파이낸셜뉴스 https://www.fnnews.com/news/202609161826408713
//  - PI 반기 영업이익률 구간(30%↑150%·15%↑125%·0%↑100%·-10%↑50%): 이투데이 2023-10-30 https://www.etoday.co.kr/news/view/2297461
//  - 2026 상반기 PI(해결 2026-11-18 R4 N2-calc-10 calc-04-F01, 원장 X-06): 파이낸셜뉴스 2026-07-26
//    https://www.fnnews.com/news/202607260555359670 와 인사이트 2026-07-27 https://www.insight.co.kr/news/564747 는
//    '오는 30일'(7/30) 지급 예정, 지급률은 영업이익률 구간상 최대치 150%로 썼다(상반기 영업이익률 30% 크게 초과 — 1분기 72%·
//    2분기 76%, 회사 실적 발표). 옛 paidDate 2026-07-28 은 2025년 상반기 PI 보도(이데일리 2025-07-23)와 같은 날짜였다 —
//    paidDate·화면·리포트·허브 소식을 모두 7/30 으로 고쳤다.

/** 보도 출처 — 매체명·일자·사실 요지만 기재 (기사 본문 인용 없음)
 *  2026-11-01 B27: 10/28 뉴스룸 3분기 실적 출처는 이 배열에 넣지 않고 Q1_Q3_2026_PROFIT_TRIL 주석과 접힌 FAQ 에 둔다.
 *  이 배열은 페이지 맨 아래 '데이터 출처' 문단(calc/layout 하단 InArticleAd·쿠팡·HomeTopAd 위)에 그려져, 행을 더하면
 *  그 광고들이 내려간다(사이트 글꼴 추정 320px 23→25~26줄). 행 추가는 실측 스윕과 운영자 승인 뒤에만. */
export const SOURCES = [
  { outlet: "한국경제", date: "2026-08-20", fact: "현금 40%·자사주 60% 지급 잠정합의" },
  { outlet: "헤럴드경제", date: "2026-08-20", fact: "주가 하락 시 현금 보전·기준가 3시점 최저가" },
  { outlet: "머니투데이·SBS·뉴시스", date: "2026-08-20", fact: "임금 6.3% 인상·이연 10%p×2년" },
  { outlet: "블로터", date: "2026-08-20", fact: "2025년 10년 합의(80/20 이연) 1년 만에 개편" },
  {
    outlet: "머니투데이·한국일보·뉴스핌 등",
    date: "2026-08-25",
    fact: "잠정합의안 총투표 부결 — 전임직 반대 50.08%(25표 차)·기술사무직 가결, 재협상 돌입",
  },
  { outlet: "복수 언론", date: "2026-07", fact: "2026 상반기 PI 150% 확정(7/30 지급)" },
  { outlet: "SK하이닉스 사업보고서", date: "2026-03", fact: "직원 3만4,549명·2025년 영업이익 47.2조원" },
  { outlet: "더나은미래", date: "2026-09-09", fact: "노사 수정 잠정합의안 마련 — PS 현금 비중 40%→50%" },
  {
    outlet: "헤럴드경제",
    date: "2026-09-16",
    fact: "수정안 총투표 가결 — 투표율 95.37%·찬성 57.08%·약 2,165표 차. 현금 50%·주식 30%·이연 20%. 적자 시 임금 최대 3% 이연. 현금 일부 10% 단위 주식 전환 가능",
  },
  {
    outlet: "파이낸셜뉴스",
    date: "2026-09-16",
    fact: "당해 80% = 현금 50%+주식 30%, 20%는 1·2년 뒤 주식 10%씩 이연. 임금 6.3% 인상 유지. 적자 시 임금 일부 이연 명문화",
  },
] as const;

// 2026-12-25: 전체 점검에서 본문·FAQ 를 다시 고친 날 — 화면 마지막 갱신·JSON-LD·article 수정일·사이트맵이 같은 날(직전은 2026-11-18 상반기 PI 지급일).
export const LAST_UPDATED = "2026-12-25";
