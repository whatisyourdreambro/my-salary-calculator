// src/data/bonusData.ts
//
// 회사별 성과급 계산기 지급률 데이터 단일 소스 — 각 계산기 원본 파일에서
// "수기 전사"한 ETL 결과물 (docs/serp-strategy-2026.md 리포트 2호용).
//
// ── 전사 원칙 ────────────────────────────────────────────────
// 1. 원본 파일(sourceFile)에 실제 존재하는 값만 전사 — 수치 창작 금지.
// 2. 기준 구분: percentOfBase(월 기본급 대비 %) / percentOfSalary(연봉 대비 %) /
//    fixedAmountManwon(정액, 만원) 셋 중 정확히 하나만. 원본 계산식으로 판정했다.
// 3. "시뮬레이션 가정값"(UI 프리셋·사이클 가정 시나리오·노조 요구안 등 실지급이
//    아닌 것)은 제외. 실지급·타결·공기관 평가 확정치만 담는다.
//    제외 예: 현대차·기아 2026 노조 요구안 800%(타결 전 요구), HD현대 노조 요구 1,400%(2026-10-27 타결안에 없음),
//    포스코 평년 400%/슈퍼사이클 1,000%(사이클 가정), LG엔솔 200~900% 가정 구간,
//    LG화학 100%/400% 가정, 삼성SDI 48%(가정),
//    삼성디스플레이 상한 50%, 삼성바이오 TAI 하반기 가정,
//    두산 상한 530%/하한 100%(제도 상·하한), 한전 등급표 S250/C100(제도 표),
//    네이버·카카오 PI 10~40%(평가등급 구조), 삼성 DIVISIONS 가중치(시뮬 파라미터).
// 4. year 는 지급 연도. 실적 귀속 연도가 다르면 note 에 명시.
//    (SK하이닉스 PS 는 통상 실적 이듬해 2월 지급 — psData.ts 캘린더 기준)
// 5. 삼성전자는 제도가 둘(TAI·OPI)이고 원본 파일이 달라 프로필 2개로 분리했다
//    (같은 calcSlug "samsung-bonus"). 회사 수 집계는 calcSlug 기준 unique 로.
// 6. 지급 기록(payouts)을 바꾸면 /insights/bonus-payout-history-2026 표가 바뀐다 — src/data/reportsRegistry.ts 의 리포트 날짜도
//    함께 올린다(측정 게시면 updatedDate 를 실제 수정일로, 아니면 sitemapDate 만). 2026-11-18 R4 N2-calc-10(STACK 이관 한 줄).
//
// ── 검증 ────────────────────────────────────────────────────
// node scripts/verify-bonus-data.mjs 가 각 payout 숫자값이 sourceFile 텍스트에
// 실제 등장하는지 검사한다(전사 오타 검출·Client.tsx 갱신 시 동기화 게이트).
// 주의: 검증 스크립트는 라인 스캔 방식이라 각 프로필에서 sourceFile 필드가
// payouts 배열보다 먼저 와야 한다. 필드 순서를 바꾸지 말 것.

export interface BonusPayout {
  /** 지급 연도 (실적 연도와 다르면 note 로 구분) */
  year: number;
  /** "OPI" | "TAI" | "PS" | "경영성과급" 등 원본 명칭 */
  scheme: string;
  /** 사업부 (DS, MX 등 — 있을 때만) */
  division?: string;
  /** 월 기본급 대비 % (셋 중 정확히 하나만) */
  percentOfBase?: number;
  /** 연봉(기준연봉) 대비 % */
  percentOfSalary?: number;
  /** 정액 (만원) */
  fixedAmountManwon?: number;
  /** 특이사항 (잠정합의·현금/주식 분할 등) */
  note?: string;
  /** 출처 (보도매체·공시 등 — 원본 파일의 출처 문구) */
  source: string;
}

export interface CompanyBonusProfile {
  companyId?: string;
  calcSlug: string;
  nameKo: string;
  /** 대표 제도명 */
  scheme: string;
  /** 전사 원본 파일 경로 */
  sourceFile: string;
  payouts: BonusPayout[];
}

export const BONUS_PROFILES: CompanyBonusProfile[] = [
  // ── 반도체·디스플레이 ──────────────────────────────────────
  {
    companyId: "samsung-electronics",
    calcSlug: "samsung-bonus",
    nameKo: "삼성전자",
    scheme: "TAI(목표달성장려금)",
    sourceFile: "src/app/calc/samsung-bonus/taiData.ts",
    // 2026년 하반기 행(2026-12-25): 지디넷코리아 https://zdnet.co.kr/view?no=20261222150706 · 이투데이 https://www.etoday.co.kr/news/view/2664124 ·
    // 세계일보 https://www.segye.com/newsView/20261222518647 . 이 표는 /insights 리포트의 광고 위라 행을 늘리지 않고
    // 상반기(2026-07-06 보도, 7/8 지급) 지급률은 비고에 적는다. 두 반기 전체 값은 taiData.ts 에 있다.
    payouts: [
      {
        year: 2026,
        scheme: "TAI",
        division: "메모리",
        percentOfBase: 100,
        note: "2026년 하반기 TAI(상반기 100%) — 2026-12-24 지급",
        source: "2026-12-22 언론 보도 · 지디넷코리아·이투데이·세계일보",
      },
      {
        year: 2026,
        scheme: "TAI",
        division: "반도체연구소·SAIT·DS공통",
        percentOfBase: 100,
        note: "2026년 하반기 TAI(상반기 100%)",
        source: "2026-12-22 복수 언론 보도",
      },
      {
        year: 2026,
        scheme: "TAI",
        division: "CSS (화합물반도체)",
        percentOfBase: 100,
        note: "2026년 하반기 TAI(상반기 100%)",
        source: "2026-12-22 복수 언론 보도",
      },
      {
        year: 2026,
        scheme: "TAI",
        division: "시스템LSI",
        percentOfBase: 75,
        note: "2026년 하반기 TAI(상반기 75%)",
        source: "2026-12-22 복수 언론 보도",
      },
      {
        year: 2026,
        scheme: "TAI",
        division: "파운드리",
        percentOfBase: 75,
        note: "2026년 하반기 TAI(상반기 75%)",
        source: "2026-12-22 복수 언론 보도",
      },
      {
        year: 2026,
        scheme: "TAI",
        division: "네트워크·의료기기",
        percentOfBase: 62.5,
        note: "2026년 하반기 TAI(상반기 50·75%)",
        source: "2026-12-22 복수 언론 보도",
      },
      {
        year: 2026,
        scheme: "TAI",
        division: "한국총괄",
        percentOfBase: 37.5,
        note: "2026년 하반기 TAI(상반기 75%)",
        source: "2026-12-22 복수 언론 보도",
      },
      {
        year: 2026,
        scheme: "TAI",
        division: "MX·VD",
        percentOfBase: 25,
        note: "2026년 하반기 TAI(상반기 50%)",
        source: "2026-12-22 복수 언론 보도",
      },
      {
        year: 2026,
        scheme: "TAI",
        division: "SR·경영지원·기타",
        percentOfBase: 25,
        note: "2026년 하반기 TAI(상반기 50%)",
        source: "2026-12-22 복수 언론 보도",
      },
      {
        year: 2026,
        scheme: "TAI",
        division: "생활가전 (DA)",
        percentOfBase: 12.5,
        note: "2026년 하반기 TAI(상반기 25%)",
        source: "2026-12-22 복수 언론 보도",
      },
    ],
  },
  {
    companyId: "samsung-electronics",
    calcSlug: "samsung-bonus",
    nameKo: "삼성전자",
    scheme: "OPI(초과이익성과급)",
    sourceFile: "src/app/calc/samsung-bonus/Client.tsx",
    payouts: [
      {
        year: 2026,
        scheme: "OPI",
        division: "MX",
        percentOfSalary: 50,
        note: "2025년 실적분 실지급 (OPI 통상 1월 지급) — 제도 상한 50% 도달",
        source: "2026-01-16 언론 보도(서울신문·머니투데이)",
      },
      {
        year: 2026,
        scheme: "OPI",
        division: "DS",
        percentOfSalary: 47,
        note: "2025년 실적분 실지급",
        source: "2026-01-16 언론 보도(서울신문·머니투데이)",
      },
      {
        year: 2026,
        scheme: "OPI",
        division: "VD",
        percentOfSalary: 12,
        note: "2025년 실적분 실지급",
        source: "2026-01-16 언론 보도(서울신문·머니투데이)",
      },
    ],
  },
  {
    companyId: "sk-hynix",
    calcSlug: "sk-hynix-bonus",
    nameKo: "SK하이닉스",
    scheme: "PS·PI",
    sourceFile: "src/app/calc/sk-hynix-bonus/psData.ts",
    payouts: [
      {
        year: 2022,
        scheme: "PS",
        percentOfBase: 1000,
        note: "2021년 실적분 — 상한(1,000%) 도달. 연간 PS는 통상 이듬해 2월 지급",
        source: "공개 보도 수치",
      },
      // 2022년 실적분 820% — 회사 사내 공지 인용 보도(이투데이 2023-02-01,
      // https://www.etoday.co.kr/news/view/2217429: 월 기본급의 820%·연봉의 41%, 2023-02-03 지급). 2026-09-27 600%→820% 정정.
      // source 문구는 /insights 표(광고 위) 줄 수 불변을 위해 옛 문구와 같은 음절 수로 맞췄다("공개 보도 수치"→"회사 인용 보도").
      {
        year: 2023,
        scheme: "PS",
        percentOfBase: 820,
        note: "2022년 실적분 — 다운사이클",
        source: "회사 인용 보도",
      },
      {
        year: 2024,
        scheme: "PS",
        percentOfBase: 0,
        note: "2023년 실적분 — 적자(영업이익 -7.7조)로 PS 미지급",
        source: "공개 보도 수치",
      },
      {
        year: 2025,
        scheme: "PS",
        percentOfBase: 1500,
        note: "2024년 실적분 — HBM 호황 (영업이익 23.5조)",
        source: "공개 보도 수치",
      },
      {
        year: 2026,
        scheme: "PS",
        percentOfBase: 2964,
        note:
          "2025년 실적분 — 상한 폐지 첫 적용, 2026-02-05 지급. PS+PI 합계 3,264%. " +
          "2026년분(2027년 초 지급) 지급 방식: 현금 40%+자사주 60% 첫 잠정합의안은 " +
          "2026-08-25 총투표 부결(전임직 반대 50.08%·25표 차) → 9/9 수정안(현금 50%+자사주 30%+이연 주식 10%p×2)이 " +
          "2026-09-16 총투표 가결(찬성 57.08%·약 2,165표 차)로 최종 타결",
        source:
          "SK하이닉스 사업보고서(2026-03)·한국경제 2026-08-20·머니투데이 등 2026-08-25 부결 보도·헤럴드경제/파이낸셜뉴스 2026-09-16 가결 보도",
      },
      {
        year: 2024,
        scheme: "PI",
        percentOfBase: 300,
        note: "2024년 실적분 연간 PI 합계(반기 합산) — 실적연도 기준 표기",
        source: "공개 보도 수치",
      },
      {
        year: 2025,
        scheme: "PI",
        percentOfBase: 300,
        note: "2025년 실적분 연간 PI 합계(반기 합산) — 실적연도 기준 표기",
        source: "공개 보도 수치",
      },
      {
        year: 2026,
        scheme: "PI",
        percentOfBase: 150,
        note: "2026년 상반기 PI 최대치 확정 — 2026-07-30 지급",
        source: "복수 언론 2026-07",
      },
    ],
  },
  {
    companyId: "samsung-display",
    calcSlug: "samsung-display-bonus",
    nameKo: "삼성디스플레이",
    scheme: "OPI + TAI",
    sourceFile: "src/app/calc/samsung-display-bonus/Client.tsx",
    payouts: [
      {
        year: 2026,
        scheme: "OPI",
        percentOfSalary: 36,
        note: "2025년 실적분 — 2026-01-30 지급, 전 사업부 공통",
        source: "연합뉴스·디지털타임스 2026-01-28",
      },
      {
        year: 2025,
        scheme: "OPI",
        percentOfSalary: 40,
        note: "2024년 실적분 — 2025년 1월 지급",
        source: "연합뉴스 2026-01-28 기사 내 전년 수치 인용",
      },
      {
        // 하반기 https://news.dealsitetv.com/articles/180394 · 상반기 대형 75%·중소형 100% 는 뉴스핌·헤럴드경제 2026-07-06.
        // 직전 2025년 하반기는 모두 50%(뉴시스 2025-12-22) — 계산기 FAQ 에 남아 있다.
        year: 2026,
        scheme: "TAI",
        division: "중소형",
        percentOfBase: 100,
        note: "2026년 하반기 TAI(상반기 100%)",
        source: "연합뉴스 2026-12-22",
      },
      {
        year: 2026,
        scheme: "TAI",
        division: "대형",
        percentOfBase: 75,
        note: "2026년 하반기 TAI(상반기 75%)",
        source: "연합뉴스 2026-12-22",
      },
    ],
  },
  {
    companyId: "lg-display",
    calcSlug: "lg-display-bonus",
    nameKo: "LG디스플레이",
    scheme: "경영성과급",
    sourceFile: "src/app/calc/lg-display-bonus/Client.tsx",
    payouts: [
      {
        year: 2026,
        scheme: "경영성과급",
        percentOfBase: 150,
        note: "FY2025 실적분 — 2026년 2월 지급, 전 사업부 일괄, 4년 만의 지급 재개",
        source: "EBN·한국경제·아주경제·서울경제TV 2026-01-29",
      },
      {
        year: 2025,
        scheme: "경영성과급",
        percentOfBase: 0,
        note: "FY2022~FY2024 3년 연속 영업적자로 미지급 (지급연도 2023~2025 모두 0%)",
        source: "EBN·한국경제 2026-01-29",
      },
      {
        year: 2015,
        scheme: "경영성과급",
        percentOfBase: 300,
        note: "2015년 1월 지급 — 과거 호황 이력 (참고용)",
        source: "MTN 2015-01-30",
      },
    ],
  },
  // ── 배터리·화학·정유 ──────────────────────────────────────
  {
    companyId: "lgensol",
    calcSlug: "lg-energy-bonus",
    nameKo: "LG에너지솔루션",
    scheme: "성과급",
    sourceFile: "src/app/calc/lg-energy-bonus/Client.tsx",
    payouts: [
      {
        year: 2025,
        scheme: "성과급",
        percentOfBase: 50,
        note: "2024년 실적분 — 적자기",
        source: "LG에너지솔루션 분기 실적발표·뉴스웨이 2026-02 보도",
      },
      {
        year: 2026,
        scheme: "성과급",
        percentOfBase: 75,
        note: "2025년 실적분",
        source: "LG에너지솔루션 분기 실적발표·뉴스웨이 2026-02 보도",
      },
    ],
  },
  {
    companyId: "samsung-sdi",
    calcSlug: "samsung-sdi-bonus",
    nameKo: "삼성SDI",
    scheme: "OPI",
    sourceFile: "src/app/calc/samsung-sdi-bonus/Client.tsx",
    payouts: [
      {
        year: 2026,
        scheme: "OPI",
        division: "배터리·본사",
        percentOfSalary: 0,
        note: "2025년 실적분 — 배터리 캐즘으로 0%",
        source: "CEOSCOREDAILY·파이낸셜포스트·전자신문 보도",
      },
      {
        year: 2025,
        scheme: "OPI",
        division: "전자재료",
        percentOfSalary: 5,
        note: "2024년 실적분 — 폴더블 OLED 수혜 사업부 (보도상 3~5% 중 상단값)",
        source: "CEOSCOREDAILY·파이낸셜포스트·전자신문 보도",
      },
      {
        year: 2024,
        scheme: "OPI",
        division: "전자재료",
        percentOfSalary: 18,
        note: "2024년 초 지급 (전기차 호황기)",
        source: "CEOSCOREDAILY·파이낸셜포스트·전자신문 보도",
      },
      {
        year: 2024,
        scheme: "OPI",
        division: "본사",
        percentOfSalary: 28,
        note: "2024년 초 지급 (전기차 호황기)",
        source: "CEOSCOREDAILY·파이낸셜포스트·전자신문 보도",
      },
    ],
  },
  {
    companyId: "lg-chem",
    calcSlug: "lg-chem-bonus",
    nameKo: "LG화학",
    scheme: "PS·PI",
    sourceFile: "src/app/calc/lg-chem-bonus/Client.tsx",
    payouts: [
      {
        year: 2026,
        scheme: "PS",
        percentOfBase: 0,
        note: "2025년 실적분 — 전사 미지급",
        source: "디지털타임스 2026-02-02·SBS Biz 2026-02-22",
      },
      {
        year: 2022,
        scheme: "PS",
        division: "첨단소재",
        percentOfBase: 600,
        note: "2022 호황기 평균",
        source: "서울경제 2022 보도·핀포인트뉴스",
      },
      {
        year: 2022,
        scheme: "PS",
        division: "석유화학",
        percentOfBase: 850,
        note: "2022 슈퍼사이클 최대",
        source: "서울경제 2022 LG화학 850% 보도",
      },
    ],
  },
  {
    companyId: "sk-innovation",
    calcSlug: "sk-innovation-bonus",
    nameKo: "SK이노베이션",
    scheme: "PS·LTI·STI",
    sourceFile: "src/app/calc/sk-innovation-bonus/Client.tsx",
    payouts: [
      {
        year: 2025,
        scheme: "PS+LTI+STI 합산",
        division: "SK이노베이션(울산CLX)",
        percentOfBase: 660,
        note: "FY2024 실적분 — PS 280% + LTI 70% + STI 190%(7월) + 하반기 120%",
        source: "디지털타임스 단독·EBN 2025-02-06 / SBS Biz",
      },
      {
        year: 2025,
        scheme: "성과급 합산",
        division: "SK엔무브",
        percentOfBase: 800,
        note: "FY2024 실적분 — 계열사 중 최대 지급률",
        source: "EBN 2025-02-06",
      },
      {
        year: 2025,
        scheme: "성과급 합산",
        division: "SK어스온",
        percentOfBase: 400,
        note: "FY2024 실적분 — 자원개발 계열",
        source: "EBN 2025-02-06",
      },
      {
        year: 2025,
        scheme: "성과급 합산",
        division: "SK온",
        percentOfBase: 0,
        note: "FY2024 실적분 — 2024년 1조 1,270억원 적자로 미지급",
        source: "EBN 2025-02-06",
      },
      {
        year: 2024,
        scheme: "PS",
        division: "울산CLX",
        percentOfBase: 612,
        note: "FY2023 실적분 — PS만 확인된 수치 (LTI·STI 등 타 구성 미포함)",
        source: "뉴스핌 2024-02-16·이데일리 단독",
      },
    ],
  },
  {
    companyId: "s-oil",
    calcSlug: "s-oil-bonus",
    nameKo: "S-Oil",
    scheme: "경영성과급",
    sourceFile: "src/app/calc/s-oil-bonus/Client.tsx",
    payouts: [
      {
        year: 2025,
        scheme: "경영성과급",
        percentOfBase: 250,
        note: "2024년 실적분 — 2025-02 지급 확정. 영업이익 4,606억원(전년비 -66%)",
        source: "데일리한국·네이트뉴스 2025-02-20",
      },
      {
        year: 2024,
        scheme: "경영성과급",
        percentOfBase: 800,
        note: "2023년 실적분 — 2024년 초 지급",
        source: "데일리한국 2025-02-20 기사 내 전년 비교 인용",
      },
      {
        year: 2023,
        scheme: "경영성과급",
        percentOfBase: 1500,
        note: "2022년 실적분 — 2023년 초 지급",
        source: "파이낸셜뉴스 2024-02-05",
      },
    ],
  },
  {
    companyId: "gs-caltex",
    calcSlug: "gs-caltex-bonus",
    nameKo: "GS칼텍스",
    scheme: "경영성과급",
    sourceFile: "src/app/calc/gs-caltex-bonus/Client.tsx",
    payouts: [
      {
        year: 2026,
        scheme: "경영성과급",
        percentOfSalary: 25,
        note: "2025 실적분 — 2026년 초 지급. 직전 12.5%의 2배 (기본급 500% 환산)",
        source: "SBS Biz 2026-02-22",
      },
      {
        year: 2025,
        scheme: "경영성과급",
        percentOfSalary: 12.5,
        note: "2024 실적분 — 2025-01-24 지급. 기본급 250% 환산 + 온누리상품권 15만원",
        source: "디지털타임스 단독 2025-01-21",
      },
      {
        year: 2024,
        scheme: "경영성과급",
        percentOfSalary: 40,
        note: "2023 실적분 — 2024-01-31 지급. 기본급 800% 환산",
        source: "파이낸셜뉴스 2024-02-05",
      },
      {
        year: 2023,
        scheme: "경영성과급",
        percentOfSalary: 50,
        note:
          "2022 실적분 — 2023-01 지급, 평균 5천만원 수준. " +
          "기본급 1,000%+격려금 200% 보도(뉴스저널리즘)도 있어 매체 간 차이 존재",
        source: "남도일보 2023-01",
      },
    ],
  },
  // ── 자동차·중공업·철강 ────────────────────────────────────
  {
    companyId: "hyundai",
    calcSlug: "hyundai-bonus",
    nameKo: "현대자동차",
    scheme: "임단협 성과금·격려금",
    sourceFile: "src/app/calc/hyundai-bonus/Client.tsx",
    payouts: [
      {
        year: 2026,
        scheme: "임협 성과금(정률)",
        percentOfBase: 400,
        note: "2026 임금협상 타결 — 8/31 찬반투표 가결(찬성 61.55%·투표율 78.63%), 총 60시간 파업 후. 별도 주식 15주·복지포인트 50만·기본급 월 +10만",
        source: "머니투데이·한국경제 2026-09-01 (현대차 노사 임금협상 최종 타결)",
      },
      {
        year: 2026,
        scheme: "임협 격려금(정액)",
        fixedAmountManwon: 1270,
        note: "2026 타결 — 성과금 400%와 함께 지급되는 정액 1,270만원",
        source: "머니투데이·한국경제 2026-09-01 (현대차 노사 임금협상 최종 타결)",
      },
      {
        year: 2025,
        scheme: "임단협 성과금(정률)",
        percentOfBase: 450,
        note: "2025 잠정합의 (실제 지급) — 성과금 350%+격려금 100% 합산",
        source: "2025년 9월 현대차 임단협 잠정합의안 (현대차그룹 공식 발표·녹색경제·전자신문)",
      },
      {
        year: 2025,
        scheme: "임단협 격려금(정액)",
        fixedAmountManwon: 1580,
        note:
          "2025 잠정합의 — 정액 700만+380만+추가 500만 합산 1,580만원. " +
          "별도 무상주 30주·전통시장 상품권 20만원",
        source: "2025년 9월 현대차 임단협 잠정합의안 (현대차그룹 공식 발표·녹색경제·전자신문)",
      },
    ],
  },
  {
    companyId: "kia",
    calcSlug: "kia-bonus",
    nameKo: "기아",
    scheme: "임단협 성과금·격려금",
    sourceFile: "src/app/calc/kia-bonus/Client.tsx",
    payouts: [
      {
        year: 2026,
        scheme: "임단협 성과금(정률)",
        percentOfBase: 400,
        note: "2026 타결 — 경영성과금 300%+품질향상 격려금 100% 합산. 8/25 잠정합의·8/28 가결(찬성 64.1%), 6년 연속 무분규. 별도 자사주 47주·특별 포인트 50만·기본급 월 +10만",
        source: "헤럴드경제 2026-08-25·ZDNet/워크투데이 2026-08-28 (기아 임단협 잠정합의·가결)",
      },
      {
        year: 2026,
        scheme: "임단협 격려금(정액)",
        fixedAmountManwon: 1270,
        note: "2026 타결 — 경영성과금 400만+품질향상 격려금 470만+오토카 어워즈 기념 400만 합산 1,270만원",
        source: "헤럴드경제 2026-08-25·ZDNet/워크투데이 2026-08-28 (기아 임단협 잠정합의·가결)",
      },
      {
        year: 2025,
        scheme: "임단협 성과금(정률)",
        percentOfBase: 450,
        note: "2025 잠정합의 (실제 지급) — 성과금 350%+격려금 100% 합산",
        source: "2025년 9월 기아 임단협 잠정합의안 (녹색경제·전자신문·지피코리아·삼프로TV)",
      },
      {
        year: 2025,
        scheme: "임단협 격려금(정액)",
        fixedAmountManwon: 1580,
        note:
          "2025 잠정합의 — 정액 700만+380만+World Car 500만 합산 1,580만원. " +
          "별도 무상주 53주·전통시장 상품권 20만원",
        source: "2025년 9월 기아 임단협 잠정합의안 (녹색경제·전자신문·지피코리아·삼프로TV)",
      },
    ],
  },
  {
    companyId: "hyundai-mobis",
    calcSlug: "hyundai-mobis-bonus",
    nameKo: "현대모비스",
    scheme: "임단협 성과금·격려금",
    sourceFile: "src/app/calc/hyundai-mobis-bonus/Client.tsx",
    payouts: [
      {
        year: 2025,
        scheme: "임단협 성과금(정률)",
        percentOfBase: 450,
        note: "2025 임단협 타결 (2025-10-17) — 기본급 10만원 인상 별도",
        source: "전자신문·서울경제·아주경제 2025-10-17",
      },
      {
        year: 2025,
        scheme: "임단협 격려금(정액)",
        fixedAmountManwon: 1420,
        note: "2025 임단협 타결 — 별도 우리사주 17주·재래시장상품권 20만원",
        source: "전자신문·서울경제·아주경제 2025-10-17",
      },
      {
        year: 2024,
        scheme: "임단협 성과금(정률)",
        percentOfBase: 500,
        note: "2024 임협 합의 — 성과금·격려금 총 500%",
        source: "머니S 단독 2024-07-09",
      },
      {
        year: 2024,
        scheme: "임단협 격려금(정액)",
        fixedAmountManwon: 1520,
        note:
          "2024 임협 합의 — 별도 주식 총 36주(11+20+5). " +
          "우리사주출연 리워드 100~150만원은 출연 조건부라 합산 제외",
        source: "머니S 단독 2024-07-09",
      },
    ],
  },
  {
    companyId: "hyundai-rotem",
    calcSlug: "hyundai-rotem-bonus",
    nameKo: "현대로템",
    scheme: "임단협 경영성과금",
    sourceFile: "src/app/calc/hyundai-rotem-bonus/Client.tsx",
    payouts: [
      {
        year: 2025,
        scheme: "임단협 성과금(정률)",
        percentOfBase: 450,
        note: "2025년 임단협 타결안 (2025-12-24 가결, 찬성률 59.38%) — 조합원 평균 3,380만원",
        source: "데일리안·아시아경제 2025-12-24",
      },
      {
        year: 2025,
        scheme: "임단협 정액금",
        fixedAmountManwon: 1620,
        note: "2025년 임단협 타결안 — 별도 온누리상품권 20만원",
        source: "데일리안·아시아경제 2025-12-24",
      },
      {
        year: 2024,
        scheme: "임단협 성과금(정률)",
        percentOfBase: 500,
        note: "2024년 임단협 — 조합원 평균 3,508만원",
        source: "공개 보도",
      },
      {
        year: 2024,
        scheme: "임단협 정액금",
        fixedAmountManwon: 1800,
        note: "2024년 임단협",
        source: "공개 보도",
      },
    ],
  },
  {
    companyId: "hd-hyundai-heavy",
    calcSlug: "hd-hyundai-bonus",
    nameKo: "HD현대중공업",
    scheme: "연말 성과급",
    sourceFile: "src/app/calc/hd-hyundai-bonus/Client.tsx",
    payouts: [
      {
        year: 2026,
        scheme: "연말 성과급",
        percentOfBase: 763,
        // 아주경제 2026-12-30 https://www.ajunews.com/view/20261223102706700 · 디지털데일리 2026-12-30 https://www.ddaily.co.kr/page/view/2026123015594780071
        note: "2026 연말, 비연봉제. 연봉제는 2027년 2월 예정",
        source: "아주경제 2026-12-30, 디지털데일리 2026-12-30",
      },
      {
        year: 2025,
        scheme: "연말 성과급",
        percentOfBase: 638,
        // 파이낸셜뉴스 2025-12-30 https://www.fnnews.com/news/202512301745275677 · 대한경제 2026-02-09 https://www.dnews.co.kr/uhtml/view.jsp?idxno=202602091543476930292
        note: "2025 연말 (옛 HD현대미포 559%). 2026년 2월 추가분까지 600~800%",
        source: "파이낸셜뉴스 2025-12-30, 대한경제 2026-02-09",
      },
      {
        year: 2025,
        scheme: "연말 성과급",
        division: "HD현대삼호",
        percentOfBase: 837,
        // 연말 837% 뒤 추가분이 붙어 상한 1,000%: 대한경제 2026-02-09 https://www.dnews.co.kr/uhtml/view.jsp?idxno=202602091543476930292
        note: "2025 연말. 2026년 2월 상한 1,000%로 발표",
        source: "파이낸셜뉴스 2025-12-30, 대한경제 2026-02-09",
      },
    ],
  },
  {
    companyId: "doosan-enerbility",
    calcSlug: "doosan-enerbility-bonus",
    nameKo: "두산에너빌리티",
    scheme: "경영성과급",
    sourceFile: "src/app/calc/doosan-enerbility-bonus/Client.tsx",
    payouts: [
      {
        year: 2025,
        scheme: "경영성과급",
        percentOfSalary: 27,
        note:
          "2025 지급 실적 — 전 직원 연봉의 약 27%를 재원으로 평가 차등 지급. " +
          "제도상 상한 기본급 530%·하한 100% (개인별 일괄 % 공표 없음)",
        source: "조선일보 2026-05-12 (상한·하한은 서울경제 2026-05-21)",
      },
    ],
  },
  {
    companyId: "hanwha-aerospace",
    calcSlug: "hanwha-aerospace-bonus",
    nameKo: "한화에어로스페이스",
    scheme: "경영성과급(BPI+VEI)",
    sourceFile: "src/app/calc/hanwha-aerospace-bonus/Client.tsx",
    payouts: [
      {
        year: 2026,
        scheme: "BPI+VEI",
        division: "지상방산 (LS)",
        percentOfBase: 725,
        note: "FY2025 실적분 — 2026년 2월 지급, 사업부 최고 지급률",
        source: "한국경제TV 단독·알파경제 2026-02-13",
      },
      {
        year: 2026,
        scheme: "BPI+VEI",
        division: "유도무기 (PGM)",
        percentOfBase: 702.8,
        note: "FY2025 실적분 — 2026년 2월 지급",
        source: "한국경제TV 단독·알파경제 2026-02-13",
      },
      {
        year: 2026,
        scheme: "BPI+VEI",
        division: "MRO",
        percentOfBase: 510.6,
        note: "FY2025 실적분 — 2026년 2월 지급",
        source: "한국경제TV 단독·알파경제 2026-02-13",
      },
      {
        year: 2026,
        scheme: "BPI+VEI",
        division: "항공",
        percentOfBase: 494.8,
        note: "FY2025 실적분 — 2026년 2월 지급",
        source: "한국경제TV 단독·알파경제 2026-02-13",
      },
      {
        year: 2026,
        scheme: "BPI+VEI",
        division: "그 외 사업부",
        percentOfBase: 497,
        note: "FY2025 실적분 — 보도 기준 497~507%대, 보수적으로 하한 497% 적용",
        source: "한국경제TV 단독·알파경제 2026-02-13",
      },
      {
        year: 2026,
        scheme: "정액 인센티브",
        fixedAmountManwon: 400,
        note: "FY2025 실적분 — 목표 영업이익 초과 달성 정액, 전 임직원",
        source: "한국경제TV 단독·알파경제 2026-02-13",
      },
      {
        year: 2025,
        scheme: "BPI+VEI",
        percentOfBase: 710,
        note: "FY2024 실적분 — 2025년 2월 지급",
        source: "뉴스1·파이낸셜뉴스 2025-02-19",
      },
      {
        year: 2025,
        scheme: "일시금(정액)",
        fixedAmountManwon: 500,
        note: "FY2024 실적분 — 일시금",
        source: "뉴스1·파이낸셜뉴스 2025-02-19",
      },
    ],
  },
  {
    companyId: "posco",
    calcSlug: "posco-bonus",
    nameKo: "포스코",
    scheme: "PI·PS",
    sourceFile: "src/app/calc/posco-bonus/Client.tsx",
    payouts: [
      {
        year: 2025,
        scheme: "성과급",
        percentOfBase: 800,
        note: "2026-04 직고용 보도 — 흑자 때 최소치",
        source: "2026-04 포스코 직고용 보도 (국민일보·부산일보)",
      },
    ],
  },
  // ── IT·바이오·공기업 ──────────────────────────────────────
  {
    companyId: "naver",
    calcSlug: "naver-bonus",
    nameKo: "네이버",
    scheme: "PI + RSU",
    sourceFile: "src/app/calc/naver-bonus/Client.tsx",
    payouts: [
      {
        year: 2025,
        scheme: "RSU",
        fixedAmountManwon: 2765,
        note:
          "2025년 자사주 465억원(약 22만주)을 1,683명에게 지급한 단순 평균 — " +
          "임원·핵심 인재 집중이라 일반 직원은 더 적음.",
        source: "2025 네이버 자사주 처분 공시 + 디지털투데이·뉴스1·아시아경제 보도, 더벨 RSU 분석",
      },
    ],
  },
  {
    companyId: "kakao",
    calcSlug: "kakao-bonus",
    nameKo: "카카오",
    scheme: "PI + RSU + 격려금",
    sourceFile: "src/app/calc/kakao-bonus/Client.tsx",
    payouts: [
      {
        year: 2026,
        scheme: "격려금",
        // 2026-08-07 타결: https://www.inews24.com/view/1993056 · https://economist.co.kr/article/view/ecn202608070027
        // (5월 회사 제시안 100만원은 최종 합의가 아니다)
        fixedAmountManwon: 300,
        note: "2026 격려금 300만원",
        source: "2026-08-07 타결 보도 (아이뉴스24)",
      },
      {
        year: 2026,
        scheme: "RSU",
        fixedAmountManwon: 670,
        note: "1인 평균 RSU 가치 약 670만원 (자사주 처분 공시 기반 평균)",
        source: "2026 카카오 자사주 처분 공시 (데이터투자·DealSite경제TV·인베스팅닷컴)",
      },
    ],
  },
  {
    companyId: "celltrion",
    calcSlug: "celltrion-bonus",
    nameKo: "셀트리온",
    scheme: "경영성과급",
    sourceFile: "src/app/calc/celltrion-bonus/Client.tsx",
    payouts: [
      {
        year: 2026,
        scheme: "경영성과급",
        percentOfSalary: 50,
        note:
          "2025년 실적분 — 최대 50% 수준(최고 등급 상한, 기본급 연봉 대비). " +
          "1월 약 43% 선지급 + 3월 평가 확정 후 잔여 지급",
        source: "데일리메디 2026-02-02",
      },
      {
        year: 2025,
        scheme: "경영성과급",
        percentOfSalary: 53,
        note: "2024년 실적분 — 2025-01-08 지급, 최고 등급 최대 53% (역대 최대)",
        source: "파이낸셜뉴스 2025-01-05 · 알티케이뉴스 2025-01-08",
      },
      {
        year: 2024,
        scheme: "경영성과급",
        percentOfSalary: 42,
        note: "2023년 실적분 — 2024년 초 지급",
        source: "파이낸셜뉴스 2025-01-05 · 알티케이뉴스 2025-01-08",
      },
    ],
  },
  {
    companyId: "samsung-biologics",
    calcSlug: "samsung-biologics-bonus",
    nameKo: "삼성바이오로직스",
    scheme: "OPI + TAI",
    sourceFile: "src/app/calc/samsung-biologics-bonus/Client.tsx",
    payouts: [
      {
        year: 2026,
        scheme: "OPI",
        percentOfSalary: 50,
        note: "2025년 실적분 — 연봉의 50% 상한, 2026-01 지급",
        source: "아시아경제 2025-12-27 · 산경투데이·컨슈머타임스 2025-12-26",
      },
      {
        year: 2025,
        scheme: "OPI",
        percentOfSalary: 50,
        note: "2024년 실적분 — 연봉의 50% 상한, 2025-01 지급",
        source: "한국경제 2025-07-08",
      },
      {
        year: 2025,
        scheme: "TAI",
        percentOfBase: 100,
        note: "2025년 상반기 TAI 100% 확정",
        source: "한국경제 등 2025-07-08",
      },
    ],
  },
  {
    companyId: "kepco",
    calcSlug: "kepco-bonus",
    nameKo: "한국전력",
    scheme: "공공기관 경영평가 성과급",
    sourceFile: "src/app/calc/kepco-bonus/Client.tsx",
    payouts: [
      {
        year: 2026,
        scheme: "경영평가 성과급",
        percentOfBase: 200,
        note: "2025년도 평가 A등급(2년 연속) — 공기업 A등급 직원 성과급 = 월 기본급의 200% 상당",
        source: "이투데이 2026-06-19",
      },
      {
        year: 2025,
        scheme: "경영평가 성과급",
        percentOfBase: 200,
        note: "2024년도 평가 A등급(우수) 복귀",
        source: "아시아경제 2026-06-20 회고",
      },
      {
        year: 2024,
        scheme: "경영평가 성과급",
        percentOfBase: 150,
        note: "2023년도 평가 B등급(양호)",
        source: "지급률 표 — 비즈니스포스트 2024-06-17",
      },
      {
        year: 2024,
        scheme: "경영평가 성과급",
        percentOfBase: 60,
        note: "2022년도 평가 — 2024년 1월 D에서 C등급으로 상향",
        source: "이데일리 2024-01-22",
      },
    ],
  },
];
