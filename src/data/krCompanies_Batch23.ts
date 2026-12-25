import { CompanyProfile } from "@/types/company";

export const krCompanies_Batch23: CompanyProfile[] = [
  // ── Regional Financial Groups ─────────────────────────────────────────────
  {
    id: "bnk-financial",
    name: { ko: "BNK금융지주", en: "BNK Financial Group" },
    industry: "Banking / Financial Holding",
    tier: "startup",
    logo: "🏦",
    description: "부산·경남을 대표하는 지역 금융그룹. 부산은행·경남은행·BNK캐피탈 등 자회사 운영.",
    salary: {
      entry: { base: 50000000, incentive: { target: 12, max: 22, avgAmount: 8000000 } },
      junior: { base: 61000000, incentive: { target: 12, max: 22, avgAmount: 10000000 } },
      senior: { base: 80000000, incentive: { target: 15, max: 25, avgAmount: 15000000 } },
      lead: { base: 103000000, incentive: { target: 15, max: 25, avgAmount: 20000000 } },
      executive: { base: 185000000, incentive: { target: 20, max: 35, avgAmount: 45000000 } },
    },
    workLife: {
      weeklyHours: { contract: 40, real: 44 },
      vacation: { days: 20, usageRate: 78 },
      remoteWork: { policy: "office", description: "부산·창원 본점 및 영업점 중심 근무" },
    },
    benefits: [
      { category: "financial", title: "주택자금 대출 우대", description: "임직원 주택담보·전세 대출 금리 우대", value: 1500000 },
      { category: "financial", title: "복지포인트", description: "금액은 채용 공고에서 확인", value: 800000 },
    ],
    culture: {
      score: 7.3,
      keywords: ["지역금융", "은행", "부산경남"],
      pros: ["지역 내 안정적 시장 지위", "은행권 수준 복지 및 고용 안정성", "부산·경남 지역 인재 선호 직장"],
      cons: ["서울 기반 대형 금융그룹 대비 성장 기회 제한", "지역 경기 연동으로 외부 충격 취약", "디지털 전환 속도가 시중은행 대비 느림"],
    },
    lastUpdated: "2026-05-15",
  },
  {
    id: "dgb-financial",
    name: { ko: "DGB금융지주", en: "DGB Financial Group" },
    industry: "Banking / Financial Holding",
    tier: "startup",
    logo: "🏛️",
    description: "대구·경북 대표 금융그룹. iM금융지주로 사명 변경.",
    salary: {
      entry: { base: 48000000, incentive: { target: 12, max: 20, avgAmount: 7500000 } },
      junior: { base: 58000000, incentive: { target: 12, max: 20, avgAmount: 9500000 } },
      senior: { base: 76000000, incentive: { target: 15, max: 25, avgAmount: 14000000 } },
      lead: { base: 98000000, incentive: { target: 15, max: 25, avgAmount: 18000000 } },
      executive: { base: 175000000, incentive: { target: 18, max: 33, avgAmount: 40000000 } },
    },
    workLife: {
      weeklyHours: { contract: 40, real: 44 },
      vacation: { days: 20, usageRate: 76 },
      remoteWork: { policy: "office", description: "대구 본점·영업점 중심 근무" },
    },
    benefits: [
      { category: "financial", title: "금융 상품 우대", description: "예금·대출·신용카드 임직원 우대 조건 적용", value: 1200000 },
      { category: "financial", title: "복지포인트", description: "금액은 채용 공고에서 확인", value: 800000 },
    ],
    culture: {
      score: 7.2,
      keywords: ["지역금융", "은행", "대구경북"],
      pros: ["대구·경북 지역 금융 1위 안정적 입지", "은행·증권 겸영으로 다양한 금융 커리어 가능", "지역 내 높은 선호도 및 사회적 지위"],
      cons: ["지방 소재 본점으로 서울 인재 유치 어려움", "대형 시중은행 대비 연봉 낮음", "지역 인구 감소로 장기 성장 제약"],
    },
    lastUpdated: "2026-05-15",
  },
  {
    id: "jb-financial",
    name: { ko: "JB금융지주", en: "JB Financial Group" },
    industry: "Banking / Financial Holding",
    tier: "startup",
    logo: "🌾",
    description: "전북·광주 기반 지역 금융그룹. 전북은행·광주은행·JB우리캐피탈 운영.",
    salary: {
      entry: { base: 47000000, incentive: { target: 10, max: 18, avgAmount: 6500000 } },
      junior: { base: 56000000, incentive: { target: 10, max: 18, avgAmount: 8000000 } },
      senior: { base: 73000000, incentive: { target: 12, max: 22, avgAmount: 12000000 } },
      lead: { base: 94000000, incentive: { target: 12, max: 22, avgAmount: 16000000 } },
      executive: { base: 168000000, incentive: { target: 18, max: 30, avgAmount: 37000000 } },
    },
    workLife: {
      weeklyHours: { contract: 40, real: 43 },
      vacation: { days: 20, usageRate: 75 },
      remoteWork: { policy: "office", description: "전주·광주 본점 및 영업점 중심 근무" },
    },
    benefits: [
      { category: "financial", title: "주택자금 지원", description: "임직원 전세·주택 대출 금리 우대", value: 1000000 },
      { category: "financial", title: "복지포인트", description: "금액은 채용 공고에서 확인", value: 700000 },
    ],
    culture: {
      score: 7.0,
      keywords: ["지역금융", "은행", "전북광주"],
      pros: ["전북·광주 지역 안정적 시장 점유", "지방 근무 선호자에게 라이프밸런스 좋은 환경", "은행권 고용 안정성"],
      cons: ["전국 단위 시중은행 대비 연봉·복지 열세", "호남 지역 경기 연동으로 성장 제약", "디지털 뱅킹 투자 여력 부족"],
    },
    lastUpdated: "2026-05-15",
  },

  // ── Securities Firms ──────────────────────────────────────────────────────
  {
    id: "daishin-securities",
    name: { ko: "대신증권", en: "Daishin Securities" },
    industry: "Securities / Investment Banking",
    tier: "startup",
    logo: "📈",
    description: "국내 대표 독립계 증권사. 리테일·IB·채권 균형 포트폴리오, 1962년 창립 장수 증권사.",
    salary: {
      entry: { base: 52000000, incentive: { target: 30, max: 100, avgAmount: 15000000 } },
      junior: { base: 65000000, incentive: { target: 35, max: 120, avgAmount: 25000000 } },
      senior: { base: 90000000, incentive: { target: 40, max: 150, avgAmount: 45000000 } },
      lead: { base: 120000000, incentive: { target: 50, max: 200, avgAmount: 70000000 } },
      executive: { base: 220000000, incentive: { target: 50, max: 200, avgAmount: 130000000 } },
    },
    workLife: {
      weeklyHours: { contract: 40, real: 52 },
      vacation: { days: 20, usageRate: 65 },
      remoteWork: { policy: "office", description: "명동 본사 중심, IB딜·시장 상황 연동 장시간 근무" },
    },
    benefits: [
      { category: "financial", title: "증권 거래 수수료 면제", description: "임직원 주식·채권 거래 수수료 무료", value: 500000 },
      { category: "financial", title: "복지포인트", description: "금액은 채용 공고에서 확인", value: 1000000 },
    ],
    culture: {
      score: 7.4,
      keywords: ["성과주의", "딜", "IB", "독립계"],
      pros: ["성과 기반 고인센티브로 높은 실질 연봉 가능", "독립계 특유의 빠른 의사결정", "다양한 IB·채권·리테일 경험 가능"],
      cons: ["시장 침체 시 인센티브 급감", "IB 부서 야근 강도 높음", "대형 증권사 대비 브랜드 파워 약함"],
    },
    lastUpdated: "2026-05-15",
  },
  {
    id: "im-securities",
    name: { ko: "iM증권", en: "iM Securities" },
    industry: "Securities / Investment Banking",
    tier: "startup",
    logo: "💹",
    description: "구 하이투자증권. iM금융그룹 계열 중형 증권사로 IB·채권·리테일 영업 균형 운영.",
    salary: {
      entry: { base: 50000000, incentive: { target: 30, max: 100, avgAmount: 13000000 } },
      junior: { base: 62000000, incentive: { target: 35, max: 120, avgAmount: 22000000 } },
      senior: { base: 85000000, incentive: { target: 40, max: 150, avgAmount: 40000000 } },
      lead: { base: 112000000, incentive: { target: 50, max: 200, avgAmount: 62000000 } },
      executive: { base: 205000000, incentive: { target: 50, max: 200, avgAmount: 115000000 } },
    },
    workLife: {
      weeklyHours: { contract: 40, real: 52 },
      vacation: { days: 20, usageRate: 65 },
      remoteWork: { policy: "office", description: "여의도 중심, 딜 진행 시 장시간 근무 불가피" },
    },
    benefits: [
      { category: "financial", title: "iM금융 계열사 우대", description: "은행 예금·대출 우대 금리 연계", value: 800000 },
      { category: "financial", title: "복지포인트", description: "금액은 채용 공고에서 확인", value: 900000 },
    ],
    culture: {
      score: 7.2,
      keywords: ["성과주의", "딜", "IB", "iM"],
      pros: ["iM금융 계열 안정성과 증권사 성과주의 결합", "중형사 특유의 개인 역량 발휘 기회", "IB·채권 전 영역 경험 가능한 규모"],
      cons: ["대형 증권사 대비 딜 규모와 수수료 수입 제한", "지방 금융그룹 계열 이미지로 서울 인재 유치 어려움", "브랜드 인지도 낮아 클라이언트 영업 불리"],
    },
    lastUpdated: "2026-05-15",
  },
  {
    id: "sk-securities",
    name: { ko: "SK증권", en: "SK Securities" },
    industry: "Securities / Investment Banking",
    tier: "conglomerate",
    logo: "🔴",
    description: "독립 증권사. SK 계열 분리 후 IB 딜, 에너지·인프라 분야 특화.",
    salary: {
      entry: { base: 52000000, incentive: { target: 30, max: 100, avgAmount: 14000000 } },
      junior: { base: 65000000, incentive: { target: 35, max: 120, avgAmount: 24000000 } },
      senior: { base: 88000000, incentive: { target: 40, max: 150, avgAmount: 42000000 } },
      lead: { base: 115000000, incentive: { target: 50, max: 200, avgAmount: 65000000 } },
      executive: { base: 210000000, incentive: { target: 50, max: 200, avgAmount: 120000000 } },
    },
    workLife: {
      weeklyHours: { contract: 40, real: 53 },
      vacation: { days: 20, usageRate: 65 },
      remoteWork: { policy: "office", description: "여의도 본사 중심, 딜 기간 집중 근무" },
    },
    benefits: [
      { category: "financial", title: "복지포인트", description: "금액은 채용 공고에서 확인", value: 1000000 },
    ],
    culture: {
      score: 7.5,
      keywords: ["성과주의", "딜", "IB"],
      pros: ["대형 딜 수행으로 IB 경력 차별화", "에너지·인프라 분야 특화 전문성 구축"],
      cons: ["IB 부서 야근 강도 높고 딜 마감 압박", "대형 독립계 증권사 대비 리테일 인프라 약함"],
    },
    lastUpdated: "2026-05-15",
  },
  {
    id: "eugene-investment",
    name: { ko: "유진투자증권", en: "Eugene Investment & Securities" },
    industry: "Securities / Investment Banking",
    tier: "startup",
    logo: "📊",
    description: "중소형 증권사. 리테일 고객 중심, 채권·파생 분야 특화, 유진그룹 계열.",
    salary: {
      entry: { base: 48000000, incentive: { target: 30, max: 100, avgAmount: 12000000 } },
      junior: { base: 59000000, incentive: { target: 35, max: 120, avgAmount: 20000000 } },
      senior: { base: 80000000, incentive: { target: 40, max: 150, avgAmount: 36000000 } },
      lead: { base: 105000000, incentive: { target: 50, max: 200, avgAmount: 57000000 } },
      executive: { base: 190000000, incentive: { target: 50, max: 200, avgAmount: 105000000 } },
    },
    workLife: {
      weeklyHours: { contract: 40, real: 52 },
      vacation: { days: 20, usageRate: 63 },
      remoteWork: { policy: "office", description: "여의도 본사·지점 중심, 리테일 영업 특성상 고객 응대 필수" },
    },
    benefits: [
      { category: "financial", title: "임직원 거래 혜택", description: "주식·펀드 거래 수수료 우대", value: 400000 },
      { category: "financial", title: "복지포인트", description: "금액은 채용 공고에서 확인", value: 700000 },
    ],
    culture: {
      score: 7.0,
      keywords: ["성과주의", "딜", "IB", "중소형"],
      pros: ["소규모 조직으로 빠른 의사결정 및 개인 역량 발휘", "채권·파생 전문성 집중 개발 가능", "성과 좋으면 빠른 승진 경로"],
      cons: ["대형사 대비 딜 규모 작아 수익 한계 명확", "인력 풀 적어 업무 집중도 높고 대체 어려움", "브랜드 인지도 낮아 신규 클라이언트 개척 어려움"],
    },
    lastUpdated: "2026-05-15",
  },

  // ── Insurance ─────────────────────────────────────────────────────────────
  {
    id: "meritz-fire",
    // DART 2025 사업보고서(rcpNo 20260331003916, 2026-03-31 접수) VIII-1 '2.직원 등 현황' 원문 합 계 행 — 2026-11-02 원문 재확인(운영자 승인 15번).
    // 합계 3,027명·연간급여 총액 293,287,645천원·1인평균 급여액 143,965천원 = 1억4,396.5만원 -> 14,397(반올림, S-OIL 카드와 같은 환산).
    // 주3: 평균 근속·1인평균은 일반직군·사무지원직군·미등기임원 기준(상담직·단순계약직 제외). 주4: 1인평균 = 월말 재직인원 기준 월별 1인평균의 합.
    // 세계일보 2026-04-02 보도의 메리츠화재 1억4,397만원이 바로 이 합계 행이다 — 값은 그대로 두고 인용만 보도에서 원문으로 바꿨다.
    // OpenDART 직원현황은 남·여 두 행만 준다: 성별 1인평균의 연말 인원 가중 13,167 과 급여총액÷인원 9,689 는 원문이 싣지 않는
    // 파생값이다(두 값 괴리 35.9%로 V4 플래그 — DART 통계·랭킹에서 빠진다).
    // note 의 2024 값 = 2024 사업보고서(rcpNo 20250331003145, 정정 없음) 같은 표 합계 1인평균 138,762천원 -> 13,876(같은 주3·주4 기준).
    // 종전 note 1억3,164만원 = 2025-03-04 지배구조 및 보수체계 연차보고서의 2024 임직원 평균 보수(머니S 2025-03-06) — 사업보고서
    // 직원 등 현황과 집계 대상이 달라 카드에 섞지 않는다(틀린 숫자 정정이 아니라 두 기준 혼용 정리).
    // 2026-04-01 [첨부정정] 2건은 첨부만 고쳤다(20260401000251: 감사보고서·연결감사보고서·영업보고서, 20260401000273: 영업보고서) —
    // 본문은 20260331003916 하나이고, OpenDART 직원현황이 돌려주는 rcept_no 도 같다.
    // avgTenureYears·basis 는 넣지 않는다(근속 칩이 광고 위에 새로 생기고, basis 는 DART 자동 주입 전용). 출처·note 는 글자 종류마다
    // 종전 이하(GuideMidAd 위 카드는 짧아지기만), meta description·페이지 수정일은 DISCLOSED_CORRECTION_HOLD_IDS 로 종전대로, lastUpdated 그대로.
    disclosed: {
      avgSalaryManwon: 14397,
      fiscalYear: "2025",
      source:
        "전자공시 2025 사업보고서 합계 1인평균 143,965천원(상담·단순계약직 제외)",
      sourceUrl: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260331003916",
      note: "2024년은 1억3,876만원(2024 사업보고서 합계).",
    },
    name: { ko: "메리츠화재", en: "Meritz Fire & Marine Insurance" },
    industry: "Insurance (Non-Life)",
    // 2026-08-07: startup → conglomerate 정정 (메리츠금융지주 계열 대형 손보사 — 스타트업 허브 오노출 방지)
    tier: "conglomerate",
    logo: "🔥",
    description: "성과주의 최강 보험사. 업계 최고 인센티브 구조로 탑 설계사·영업직 집결, 급성장 손보사.",
    // 2026-12-25: 인센티브를 실제 지급률에 맞췄다 — 정규직 성과급은 2024년과 2025년 모두 연봉의 60%. 종전에는 신입 55%, 리드 80%로 직급마다 달랐다.
    //   https://news.mtn.co.kr/news-detail/2025020514101298038 · https://www.mt.co.kr/finance/2026/02/13/2026021316131692634
    //   2026년 지급률은 보도를 찾지 못했다.
    // 신입 base 는 보도된 2025년 공채 초봉 6,100만원(머니투데이 2026-03-24 https://www.mt.co.kr/finance/2026/03/24/2026032316465380462 · 2023년은 약 5,700만원에
    //   인센티브 별도, 더팩트 https://news.tf.co.kr/read/economy/1993954.htm). 2023년 기사처럼 성과급을 뺀 연봉으로 보았다.
    //   입사 첫해 성과급은 다닌 달만큼 나와 이보다 적을 수 있다. 3년차부터의 base 는 근거가 없어 그대로다.
    salary: {
      entry: { base: 61000000, incentive: { target: 50, max: 300, avgAmount: 36500000 } },
      junior: { base: 68000000, incentive: { target: 50, max: 300, avgAmount: 41000000 } },
      senior: { base: 92000000, incentive: { target: 50, max: 300, avgAmount: 55000000 } },
      lead: { base: 125000000, incentive: { target: 50, max: 300, avgAmount: 75000000 } },
      executive: { base: 240000000, incentive: { target: 50, max: 300, avgAmount: 180000000 } },
    },
    workLife: {
      weeklyHours: { contract: 40, real: 50 },
      vacation: { days: 20, usageRate: 70 },
      remoteWork: { policy: "office", description: "선택근무 1,816명·시차출퇴근 637명(2025년)" },
    },
    benefits: [
      { category: "financial", title: "성과 인센티브", description: "탑 영업직 연 수억원 인센티브 지급 구조", value: 30000000 },
      { category: "health", title: "의료비 지원", description: "임직원 및 가족 의료비 실비 지원", value: 1500000 },
    ],
    culture: {
      score: 7.8,
      keywords: ["성과주의", "인센티브", "손보", "고성과"],
      pros: ["성과에 따라 큰 인센티브 가능", "성과에 따른 빠른 보상 실현 문화", "성장하는 메리츠 브랜드와 함께 커리어 확장"],
      cons: ["강한 성과주의로 저성과자 압박 강도 높음", "영업직 특성상 실적 부침에 따른 소득 변동성", "회사 문화가 성과 중심으로 과도하게 쏠릴 수 있음"],
    },
    lastUpdated: "2026-12-25",
  },
  {
    id: "hanwha-general-ins",
    name: { ko: "한화손해보험", en: "Hanwha General Insurance" },
    industry: "Insurance (Non-Life)",
    tier: "conglomerate",
    logo: "☂️",
    description: "한화그룹 손해보험 계열사. 자동차·장기·일반보험 전 영역 운영, 디지털 보험 전환 추진.",
    salary: {
      entry: { base: 50000000, incentive: { target: 20, max: 50, avgAmount: 12000000 } },
      junior: { base: 61000000, incentive: { target: 20, max: 50, avgAmount: 16000000 } },
      senior: { base: 80000000, incentive: { target: 25, max: 60, avgAmount: 25000000 } },
      lead: { base: 104000000, incentive: { target: 25, max: 60, avgAmount: 33000000 } },
      executive: { base: 190000000, incentive: { target: 30, max: 70, avgAmount: 70000000 } },
    },
    workLife: {
      weeklyHours: { contract: 40, real: 44 },
      vacation: { days: 20, usageRate: 78 },
      remoteWork: { policy: "office", description: "여의도 본사, 시차출퇴근 1,363명·재택 634명(2025년)" },
    },
    benefits: [
      { category: "financial", title: "한화그룹 통합 복지", description: "한화호텔·리조트 임직원 가 이용, 골프장 예약 우선", value: 2000000 },
      { category: "health", title: "단체보험 무료 가입", description: "임직원·가족 단체 실손·생명보험 무료", value: 1500000 },
    ],
    culture: {
      score: 7.5,
      keywords: ["손보", "한화그룹", "보험"],
      pros: ["한화그룹 계열사 통합 복지 수혜", "손보 전 영역 경험으로 보험 전문가 육성", "대기업 안정성과 성과 보상 균형"],
      cons: ["손보 시장 경쟁 심화로 수익성 압박", "보험 영업 특성상 실적 관리 부담", "디지털 전환 과도기 업무 혼선 구간 존재"],
    },
    lastUpdated: "2026-05-15",
  },
  {
    id: "lotte-insurance",
    name: { ko: "롯데손해보험", en: "Lotte Insurance" },
    industry: "Insurance (Non-Life)",
    tier: "conglomerate",
    logo: "🎡",
    description: "손해보험 회사. 자동차·장기보험 중심 운영, 롯데그룹 계열 분리됨.",
    salary: {
      entry: { base: 48000000, incentive: { target: 18, max: 45, avgAmount: 10000000 } },
      junior: { base: 58000000, incentive: { target: 18, max: 45, avgAmount: 13000000 } },
      senior: { base: 76000000, incentive: { target: 22, max: 55, avgAmount: 22000000 } },
      lead: { base: 98000000, incentive: { target: 22, max: 55, avgAmount: 28000000 } },
      executive: { base: 178000000, incentive: { target: 28, max: 65, avgAmount: 62000000 } },
    },
    workLife: {
      weeklyHours: { contract: 40, real: 44 },
      vacation: { days: 20, usageRate: 76 },
      remoteWork: { policy: "office", description: "서울 본사 중심 근무, 영업점 현장 근무 병행" },
    },
    benefits: [
      { category: "health", title: "단체보험 제공", description: "임직원·가족 손해보험 무료 가입", value: 1200000 },
    ],
    culture: {
      score: 7.2,
      keywords: ["손보", "보험"],
      pros: ["손보사 전문성 기반 커리어 개발 가능"],
      cons: ["손보 시장 성숙기로 성장 모멘텀 제한"],
    },
    lastUpdated: "2026-05-15",
  },

  // ── Finance / Credit ──────────────────────────────────────────────────────
  {
    id: "nice-credit",
    name: { ko: "나이스신용평가", en: "NICE Credit Rating" },
    industry: "Credit Rating / Financial Data",
    tier: "startup",
    logo: "🔎",
    description: "NICE그룹 신용평가 핵심 법인. 회사채·ABS·금융기관 신용등급 평가, 국내 3대 신평사.",
    salary: {
      entry: { base: 50000000, incentive: { target: 15, max: 25, avgAmount: 9000000 } },
      junior: { base: 62000000, incentive: { target: 15, max: 25, avgAmount: 12000000 } },
      senior: { base: 82000000, incentive: { target: 18, max: 28, avgAmount: 18000000 } },
      lead: { base: 107000000, incentive: { target: 18, max: 28, avgAmount: 24000000 } },
      executive: { base: 193000000, incentive: { target: 22, max: 35, avgAmount: 52000000 } },
    },
    workLife: {
      weeklyHours: { contract: 40, real: 43 },
      vacation: { days: 20, usageRate: 80 },
      remoteWork: { policy: "hybrid", daysPerWeek: 2, description: "여의도 사옥 + 재택, 등급 심의 기간 집중 출근" },
    },
    benefits: [
      { category: "growth", title: "전문 자격증 지원", description: "CFA·FRM·공인회계사 응시료·학원비 지원", value: 2000000 },
      { category: "financial", title: "복지포인트", description: "금액은 채용 공고에서 확인", value: 900000 },
    ],
    culture: {
      score: 8.0,
      keywords: ["신용평가", "금융분석", "NICE"],
      pros: ["신용평가 전문가로서 금융 산업 핵심 역할", "기업·금융 전 영역 분석 역량 축적", "적정 워라밸과 전문직 수준 처우"],
      cons: ["신평사 시장 과점 구조로 성장 기회 제한", "규제 변화에 민감한 업무 환경", "IB·운용 대비 화려함 덜한 금융 직군으로 인식"],
    },
    lastUpdated: "2026-05-15",
  },
  {
    id: "fnh",
    name: { ko: "푸본현대생명", en: "Fubon Hyundai Life Insurance" },
    industry: "Life Insurance",
    tier: "startup",
    logo: "🌐",
    description: "대만 푸본금융그룹과 현대차그룹이 합작한 생명보험사. 외국계 자본·현대차 네트워크 결합.",
    salary: {
      entry: { base: 48000000, incentive: { target: 20, max: 50, avgAmount: 11000000 } },
      junior: { base: 59000000, incentive: { target: 20, max: 50, avgAmount: 14000000 } },
      senior: { base: 78000000, incentive: { target: 25, max: 60, avgAmount: 23000000 } },
      lead: { base: 102000000, incentive: { target: 25, max: 60, avgAmount: 30000000 } },
      executive: { base: 188000000, incentive: { target: 30, max: 70, avgAmount: 68000000 } },
    },
    workLife: {
      weeklyHours: { contract: 40, real: 44 },
      vacation: { days: 20, usageRate: 77 },
      remoteWork: { policy: "hybrid", daysPerWeek: 1, description: "여의도 사무소 중심, 영업직 자율 스케줄" },
    },
    benefits: [
      { category: "lifestyle", title: "현대차그룹 임직원 혜택", description: "현대·기아 차량 임직원가 구매, 현대카드 제휴 할인", value: 1500000 },
      { category: "health", title: "단체생명보험", description: "임직원·가족 생명보험·실손 무료 가입", value: 1200000 },
    ],
    culture: {
      score: 7.5,
      keywords: ["생보", "합작사", "현대차", "외국계"],
      pros: ["대만 푸본 글로벌 금융 그룹 노하우 + 현대차 네트워크 결합", "외국계 특유의 수평적 조직 문화 일부 수용", "현대차그룹 임직원 대상 법인 영업 기반 탄탄"],
      cons: ["국내 생보 시장 성숙으로 신계약 성장 한계", "합작사 특성상 의사결정 라인 이중 구조", "대형 생보사 대비 브랜드 인지도 낮음"],
    },
    lastUpdated: "2026-05-15",
  },
];
