// src/data/bonusCalcHub.ts
//
// 성과급 계산기 허브(/calc/bonus-calculators)와 BonusClusterLinks 공용
// 레지스트리 — 회사별 성과급 계산기 카드 데이터 단일 소스 (수 = BONUS_CALCS.length).
//
// hook(최신 지급률 한줄)의 초기값은 CompanyBonusCalculatorLink 의
// COMPANY_BONUS_MAP desc 를 전사한 것 — 두 파일은 참조 결합 없이 각자
// 관리한다(그쪽은 salary-db 렌더 경로라 결합 회피). 지급률 보도가 갱신되면
// 두 곳을 함께 손본다.
// docs/serp-strategy-2026.md 의 리포트 2호용 bonusData.ts(지급률 ETL)와는
// 역할이 다름 — 여기는 허브 카드·링크용 표시 데이터다.

export type BonusCalcSector =
  | "반도체·디스플레이"
  | "배터리·화학·정유"
  | "자동차·중공업·철강"
  | "IT·바이오·공기업";

export interface BonusCalcEntry {
  /** /calc/ 이하 slug */
  slug: string;
  company: string;
  /** salary-db 회사 id (연봉 DB 연결) */
  companyId: string;
  sector: BonusCalcSector;
  /** 최신 지급률·제도 한줄 훅 (보도 기반) */
  hook: string;
  /** 카드에 표기할 지급 시즌 라벨 */
  seasonLabel: string;
  badge?: "HOT" | "NEW";
}

export const BONUS_CALCS: BonusCalcEntry[] = [
  // ── 반도체·디스플레이 ──
  {
    slug: "samsung-bonus",
    company: "삼성전자",
    companyId: "samsung-electronics",
    sector: "반도체·디스플레이",
    hook: "OPI + TAI 사업부별 분배 + 다년도 RSU 매도 시뮬",
    seasonLabel: "1월 OPI · 7/12월 TAI",
    badge: "HOT",
  },
  {
    slug: "sk-hynix-bonus",
    company: "SK하이닉스",
    companyId: "sk-hynix",
    sector: "반도체·디스플레이",
    hook: "2026 임단협 9/16 가결 — 현금 50%+자사주 50% 신 체계·구 체계 비교 시뮬",
    seasonLabel: "2월 PS · 반기 PI",
    badge: "HOT",
  },
  {
    slug: "samsung-display-bonus",
    company: "삼성디스플레이",
    companyId: "samsung-display",
    sector: "반도체·디스플레이",
    hook: "OPI 연봉 36% + TAI 반기 최대 100% (2026-01 지급 기준)",
    seasonLabel: "1월 OPI · 7/12월 TAI",
  },
  {
    slug: "lg-display-bonus",
    company: "LG디스플레이",
    companyId: "lg-display",
    sector: "반도체·디스플레이",
    hook: "경영성과급 기본급 150% — 4년 만의 지급 재개 (2026-02)",
    seasonLabel: "2월 지급",
  },
  // ── 배터리·화학·정유 ──
  {
    slug: "lg-energy-bonus",
    company: "LG에너지솔루션",
    companyId: "lgensol",
    sector: "배터리·화학·정유",
    hook: "배터리 사이클 50~900% 5단계 시나리오",
    seasonLabel: "연초 지급",
  },
  {
    slug: "samsung-sdi-bonus",
    company: "삼성SDI",
    companyId: "samsung-sdi",
    sector: "배터리·화학·정유",
    hook: "OPI(0~48%) + 2026 하반기 TAI 75~100%",
    seasonLabel: "1월 OPI · 7/12월 TAI",
  },
  {
    slug: "lg-chem-bonus",
    company: "LG화학",
    companyId: "lg-chem",
    sector: "배터리·화학·정유",
    hook: "PS(0~850%) + PI(가정 200%) 사업부별",
    seasonLabel: "연초 지급",
  },
  {
    slug: "sk-innovation-bonus",
    company: "SK이노베이션",
    companyId: "sk-innovation",
    sector: "배터리·화학·정유",
    hook: "PS+LTI+STI 합산 660% — 계열사 차등 0~800%",
    seasonLabel: "연초 지급",
  },
  {
    slug: "s-oil-bonus",
    company: "S-Oil",
    companyId: "s-oil",
    sector: "배터리·화학·정유",
    hook: "2024년분 기본급 250% (최대 1,500% 이력)",
    seasonLabel: "연초 지급",
  },
  {
    slug: "gs-caltex-bonus",
    company: "GS칼텍스",
    companyId: "gs-caltex",
    sector: "배터리·화학·정유",
    hook: "기본연봉의 25% (2026) — 호황기 50% 이력",
    seasonLabel: "연초 지급",
  },
  // ── 자동차·중공업·철강 ──
  {
    slug: "hyundai-bonus",
    company: "현대자동차",
    companyId: "hyundai",
    sector: "자동차·중공업·철강",
    hook: "2026 임협 타결 400% + 1,270만 + 주식 15주 (8/31 가결)",
    seasonLabel: "하반기 임단협 시즌",
  },
  {
    slug: "kia-bonus",
    company: "기아",
    companyId: "kia",
    sector: "자동차·중공업·철강",
    hook: "2026 임단협 타결 400% + 1,270만 + 자사주 47주 (6년 연속 무분규)",
    seasonLabel: "하반기 임단협 시즌",
  },
  {
    slug: "hyundai-mobis-bonus",
    company: "현대모비스",
    companyId: "hyundai-mobis",
    sector: "자동차·중공업·철강",
    hook: "2026 임단협 타결 400% + 1,320만 + 주식 8주",
    seasonLabel: "하반기 임단협 시즌",
  },
  {
    slug: "hyundai-rotem-bonus",
    company: "현대로템",
    companyId: "hyundai-rotem",
    sector: "자동차·중공업·철강",
    hook: "2025 타결 450% + 1,620만원",
    seasonLabel: "하반기 임단협 시즌",
  },
  {
    slug: "hd-hyundai-bonus",
    company: "HD현대중공업",
    companyId: "hd-hyundai-heavy",
    sector: "자동차·중공업·철강",
    hook: "2025년 638% · 2026 타결 200%+1,150만",
    seasonLabel: "연초 지급",
  },
  {
    slug: "doosan-enerbility-bonus",
    company: "두산에너빌리티",
    companyId: "doosan-enerbility",
    sector: "자동차·중공업·철강",
    hook: "연봉 27% 재원 평가 차등 — 상한 기본급 530%",
    seasonLabel: "연초 지급",
  },
  {
    slug: "hanwha-aerospace-bonus",
    company: "한화에어로스페이스",
    companyId: "hanwha-aerospace",
    sector: "자동차·중공업·철강",
    hook: "사업부별 최대 725% (2026-02 지급) — 방산 슈퍼사이클",
    seasonLabel: "2월 지급",
  },
  {
    slug: "posco-bonus",
    company: "포스코",
    companyId: "posco",
    sector: "자동차·중공업·철강",
    hook: "PI + PS 100~1,000% · 2026 타결 620만",
    seasonLabel: "연초 지급",
  },
  // ── IT·바이오·공기업 ──
  {
    slug: "naver-bonus",
    company: "네이버",
    companyId: "naver",
    sector: "IT·바이오·공기업",
    hook: "PI 10~40% + 자사주 RSU 합산",
    seasonLabel: "연초 지급",
  },
  {
    slug: "kakao-bonus",
    company: "카카오",
    companyId: "kakao",
    sector: "IT·바이오·공기업",
    hook: "PI · RSU 47만주 · 격려금 300만",
    seasonLabel: "연초 지급",
  },
  {
    slug: "celltrion-bonus",
    company: "셀트리온",
    companyId: "celltrion",
    sector: "IT·바이오·공기업",
    hook: "연봉의 최대 50~53% 등급별 — 1월 선지급 + 3월 잔여",
    seasonLabel: "1월 선지급 · 3월 잔여",
  },
  {
    slug: "samsung-biologics-bonus",
    company: "삼성바이오로직스",
    companyId: "samsung-biologics",
    sector: "IT·바이오·공기업",
    hook: "OPI 연봉 50% 3년 연속 + TAI 최대 100%",
    seasonLabel: "1월 OPI · 7/12월 TAI",
  },
  {
    slug: "kepco-bonus",
    company: "한국전력",
    companyId: "kepco",
    sector: "IT·바이오·공기업",
    hook: "공기업 경영평가 A등급 — 월 기본급 200% 상당",
    seasonLabel: "하반기 경영평가급",
  },
];

export const BONUS_SECTORS: BonusCalcSector[] = [
  "반도체·디스플레이",
  "배터리·화학·정유",
  "자동차·중공업·철강",
  "IT·바이오·공기업",
];

/** 성과급 시즌 캘린더 — 각 행은 최근 연도 보도·타결 이력이 확인된 항목만(달은 관례). 2027년 추석 안내가 나오면 9월 행 이름을 바꾼다 */
export const BONUS_CALENDAR: Array<{
  month: string;
  events: Array<{ label: string; href: string }>;
}> = [
  {
    month: "1월",
    events: [
      { label: "삼성전자 OPI 발표·지급", href: "/calc/samsung-bonus" },
      { label: "셀트리온 성과급 선지급", href: "/calc/celltrion-bonus" },
      { label: "SK하이닉스 하반기 PI", href: "/calc/sk-hynix-bonus" },
    ],
  },
  {
    month: "2월",
    events: [
      { label: "SK하이닉스 연간 PS", href: "/calc/sk-hynix-bonus" },
      { label: "LG디스플레이 경영성과급", href: "/calc/lg-display-bonus" },
      { label: "한화에어로 성과급", href: "/calc/hanwha-aerospace-bonus" },
    ],
  },
  {
    month: "7월",
    events: [
      { label: "삼성전자 상반기 TAI", href: "/calc/samsung-bonus" },
      { label: "SK하이닉스 상반기 PI", href: "/calc/sk-hynix-bonus" },
    ],
  },
  {
    month: "9월",
    events: [{ label: "추석 상여금(2026년)", href: "/chuseok-bonus-2026" }],
  },
  {
    month: "12월",
    events: [
      { label: "삼성전자 하반기 TAI", href: "/calc/samsung-bonus" },
      // 2026-11-18 R4(CB-07): 현대차·기아는 2026년 8월 말 타결(12월 아님). 10월 안의 'HD현대중공업 연말 성과급'은 2025년분이
      // 2026년 2월로 미뤄 지급돼(아시아경제 2026-01-23) 쓰지 않고, 12월 22일 하반기 TAI 를 발표한 삼성디스플레이로 바꿨다(더팩트 2025-12-22).
      { label: "삼성디스플레이 하반기 TAI", href: "/calc/samsung-display-bonus" },
    ],
  },
];

/** 최근 성과급 뉴스 타임라인 — 보도 사실만, 갱신 시 여기만 수정
 *  ★목록이 CalcResultAd 위라 항목 수·높이를 늘리지 않는다: 새 항목을 넣을 때는 가장 오래된 항목을 빼고, 1,123폭 실측으로 같은 높이 이하만.
 *  2026-10-09: 10/7 삼성 DS 특별성과급 세부안 보도(한국경제·EBN 2026-10-07) 추가, 2026-02-05 SK하이닉스 PS 항목 제외.
 *  2026-11-01(B27 DATA-03): 10/28 SK하이닉스 3분기 실적(뉴스룸 https://news.skhynix.co.kr/q3-2026-business-results/ —
 *  3분기 영업이익 83조3,338억, 1~3분기 누적 181.5조) 추가, 2026-05-27 삼성전자 임금협상 가결 항목 제외. 새 문구는 뺀 항목보다
 *  짧다(사이트 글꼴 추정 430→378px, 320~1440px 어느 폭에서도 줄 수 증가 없음) — 실측은 단계 스윕.
 *  2026-12-25(CALC-14): SK하이닉스 9/2 소통행사·8/25 부결·8/20 1차 잠정합의(9/16 가결로 끝난 과정)를 빼고 세 항목을 넣었다(항목 수 9 그대로, 셋 다 더 짧음).
 *   - 삼성전자 하반기 TAI: https://zdnet.co.kr/view?no=20261222150706
 *   - SK이노베이션 임금 타결(중노위 조정안 수락, 투표 없음): https://zdnet.co.kr/view/?no=20261211152502
 *   - 포스코 가결(찬성 65.01%): https://www.fnnews.com/news/202611282044100922 */
export const BONUS_NEWS_2026: Array<{
  date: string;
  text: string;
  href: string;
}> = [
  {
    date: "2026-12-22",
    text: "삼성전자 하반기 TAI — 메모리 100%, 파운드리 75%, MX 25%, 생활가전 12.5%",
    href: "/calc/samsung-bonus",
  },
  {
    date: "2026-12",
    text: "SK이노베이션 임금 2.1% 인상 타결 — 격려금 200%는 성과급과 별도",
    href: "/calc/sk-innovation-bonus",
  },
  {
    date: "2026-11-28",
    text: "포스코 임금협상 가결 — 일시금 620만원+특별조정분 60만원",
    href: "/calc/posco-bonus",
  },
  {
    date: "2026-10-28",
    text: "SK하이닉스 3분기 영업이익 83.3조원 — 1~3분기 누적 181.5조원",
    href: "/calc/sk-hynix-bonus",
  },
  {
    date: "2026-10-07",
    text: "삼성 DS 특별성과급 세부안 — 2027년 3월 말~4월 초 자사주 지급",
    href: "/guides/samsung-ds-special-bonus-details-oct-2026",
  },
  {
    date: "2026-09-16",
    text: "SK하이닉스 임단협 수정안 총투표 가결(찬성 57.08%) — PS 당해 현금 50%+자사주 30%, 1·2년 후 주식 10%씩 이연, 임금 6.3% 인상 유지",
    href: "/calc/sk-hynix-bonus",
  },
  {
    date: "2026-08-21",
    text: "삼성전자 이사회, 임직원 보상용 자사주 약 15조 매입 의결 — OPI·특별경영성과급 주식보상 재원(취득기한 11/21)",
    href: "/guides/samsung-bonus-treasury-stock-15-trillion-2026",
  },
  {
    date: "2026-07-30", // 2026-11-18 N2-calc-10: 07-28 은 2025년 상반기 날짜 — 2026년은 7월 30일(파이낸셜뉴스 2026-07-26). 순서 그대로
    text: "SK하이닉스 2026 상반기 PI 최대치 150% 확정 지급",
    href: "/calc/sk-hynix-bonus",
  },
  {
    date: "2026-07",
    text: "삼성전자 2026 상반기 TAI 지급 — 메모리 100% 등 사업부별 지급률 발표",
    href: "/calc/samsung-bonus",
  },
];
