import { CompanyProfile } from "@/types/company";

export const krCompanies_Batch15: CompanyProfile[] = [
  // --- LG GROUP ---
  {
    id: "lg-hnh",
    name: { ko: "LG생활건강", en: "LG H&H" },
    industry: "Consumer Goods",
    tier: "conglomerate",
    logo: "💄",
    description: "후·숨·오휘의 럭셔리 화장품과 생활용품 1위. LG그룹의 뷰티·생활 플랫폼.",
    salary: {
      entry: { base: 55000000, incentive: { target: 20, max: 40, avgAmount: 14000000 } },
      junior: { base: 67000000, incentive: { target: 20, max: 40, avgAmount: 18000000 } },
      senior: { base: 89000000, incentive: { target: 20, max: 40, avgAmount: 27000000 } },
      lead: { base: 117000000, incentive: { target: 20, max: 40, avgAmount: 38000000 } },
      executive: { base: 213000000, incentive: { target: 35, max: 70, avgAmount: 77000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 44 }, vacation: { days: 20, usageRate: 83 }, remoteWork: { policy: "office", description: "서울 본사, 시차출퇴근 2,481명(2025년)" } },
    benefits: [
      { category: "lifestyle", title: "임직원 제품 할인", description: "화장품·생활용품 50% 할인", value: 2000000 },
      { category: "financial", title: "자녀 학자금", description: "대학까지 전액 지원", value: 12000000 },
      { category: "health", title: "종합 건강검진", description: "본인·배우자 정기 검진 지원", value: 2000000 },
    ],
    culture: { score: 8.0, keywords: ["뷰티", "럭셔리", "LG"], pros: ["후·숨 등 럭셔리 화장품 브랜드 경험", "LG그룹 안정성 + 뷰티 산업 감각 겸비", "임직원 화장품 할인 등 생활 밀착 복지"], cons: ["중국 소비 회복 지연에 따른 실적 부담", "뷰티 시장 경쟁 심화(아모레퍼시픽 등)와 트렌드 변화 대응", "마케팅·영업 부서 중심의 성과 중심 문화"] },
    lastUpdated: "2026-05-15",
  },
  {
    id: "lx-semicon",
    name: { ko: "LX세미콘", en: "LX Semicon" },
    industry: "Semiconductor/IC Design",
    tier: "conglomerate",
    logo: "💡",
    description: "DDI(디스플레이 구동 IC) 국내 1위. LG그룹 분리 후 LX그룹 핵심 반도체 설계사.",
    salary: {
      entry: { base: 58000000, incentive: { target: 30, max: 60, avgAmount: 21000000 } },
      junior: { base: 71000000, incentive: { target: 30, max: 60, avgAmount: 27000000 } },
      senior: { base: 95000000, incentive: { target: 30, max: 60, avgAmount: 41000000 } },
      lead: { base: 126000000, incentive: { target: 30, max: 60, avgAmount: 55000000 } },
      executive: { base: 228000000, incentive: { target: 45, max: 90, avgAmount: 110000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 46 }, vacation: { days: 20, usageRate: 82 }, remoteWork: { policy: "hybrid", description: "대전 본사, 재택 982명·선택근무 1,417명(2025년)" } },
    benefits: [
      { category: "financial", title: "성과 인센티브", description: "DDI 실적 연동 고성과급", value: 21000000 },
      { category: "lifestyle", title: "복지포인트", description: "금액은 채용 공고에서 확인", value: 2000000 },
      { category: "growth", title: "반도체 설계 교육", description: "IP·EDA 전문 역량 개발 지원", value: 3000000 },
    ],
    culture: { score: 8.2, keywords: ["반도체설계", "DDI", "팹리스"], pros: ["DDI 설계 분야 국내 1위 기술력", "팹리스 특유의 수평적이고 기술 중심 문화", "대전 본사의 쾌적한 근무 환경과 유연 근무"], cons: ["디스플레이 수요 사이클에 민감한 실적", "중화권 경쟁사 추격에 따른 시장 경쟁 심화", "LX그룹 독립 초기의 브랜드 인지도 한계"] },
    lastUpdated: "2026-05-15",
  },
  {
    id: "lg-hellovision",
    name: { ko: "LG헬로비전", en: "LG HelloVision" },
    industry: "Media/Cable",
    tier: "conglomerate",
    logo: "📺",
    description: "CJ헬로에서 LG유플러스 품으로. 케이블TV·초고속인터넷·알뜰폰 등 지역 미디어 플랫폼.",
    salary: {
      entry: { base: 45000000, incentive: { target: 12, max: 25, avgAmount: 7000000 } },
      junior: { base: 55000000, incentive: { target: 12, max: 25, avgAmount: 10000000 } },
      senior: { base: 72000000, incentive: { target: 12, max: 25, avgAmount: 15000000 } },
      lead: { base: 93000000, incentive: { target: 12, max: 25, avgAmount: 22000000 } },
      executive: { base: 170000000, incentive: { target: 25, max: 50, avgAmount: 48000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 44 }, vacation: { days: 18, usageRate: 80 }, remoteWork: { policy: "office", description: "고양 삼송 본사, 시차출퇴근 924명(2025년)" } },
    benefits: [
      { category: "lifestyle", title: "케이블TV·인터넷 무료", description: "임직원 서비스 무상 제공", value: 1200000 },
      { category: "financial", title: "자녀 학자금", description: "중·고·대학 지원", value: 8000000 },
      { category: "lifestyle", title: "복지포인트", description: "금액은 채용 공고에서 확인", value: 1200000 },
    ],
    culture: { score: 7.3, keywords: ["케이블TV", "지역미디어", "LG"], pros: ["LG유플러스 계열의 안정적 그룹 지원", "케이블·인터넷·알뜰폰 통합 미디어 경험", "비교적 안정적인 워라밸"], cons: ["케이블TV 구독자 감소 등 미디어 환경 변화", "통신·미디어 업계 특유의 낮은 기본급 구조", "OTT 경쟁에 따른 사업 성장 한계"] },
    lastUpdated: "2026-05-15",
  },

  // --- POSCO GROUP ---
  {
    id: "posco-international",
    name: { ko: "포스코인터내셔널", en: "POSCO International" },
    industry: "Trading",
    tier: "conglomerate",
    logo: "🌏",
    description: "곡물·에너지·철강 글로벌 종합상사. 미얀마 가스전 운영의 포스코그룹 무역 핵심.",
    salary: {
      entry: { base: 55000000, incentive: { target: 20, max: 45, avgAmount: 14000000 } },
      junior: { base: 68000000, incentive: { target: 20, max: 45, avgAmount: 19000000 } },
      senior: { base: 91000000, incentive: { target: 20, max: 45, avgAmount: 30000000 } },
      lead: { base: 120000000, incentive: { target: 20, max: 45, avgAmount: 42000000 } },
      executive: { base: 218000000, incentive: { target: 38, max: 75, avgAmount: 88000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 46 }, vacation: { days: 20, usageRate: 80 }, remoteWork: { policy: "office", description: "서울 본사·해외 법인 근무" } },
    benefits: [
      { category: "growth", title: "해외 파견 기회", description: "전 세계 법인 근무 경험", value: 20000000 },
      { category: "financial", title: "자녀 학자금", description: "대학까지 전액 지원", value: 12000000 },
      { category: "lifestyle", title: "복지포인트", description: "금액은 채용 공고에서 확인", value: 2000000 },
    ],
    culture: { score: 7.9, keywords: ["종합상사", "글로벌", "포스코"], pros: ["글로벌 비즈니스 경험과 해외 파견 기회", "포스코그룹 안정성 + 상사 특유의 다양한 사업 경험", "에너지·곡물 등 실물 자산 기반의 안정적 수익"], cons: ["해외 출장·파견이 잦은 워라밸 도전", "종합상사 특유의 수직적·성과 지향적 문화", "미얀마 사업 등 지정학적 리스크"] },
    lastUpdated: "2026-05-15",
  },
  {
    id: "posco-future-m",
    name: { ko: "포스코퓨처엠", en: "POSCO Future M" },
    industry: "Battery Materials",
    tier: "conglomerate",
    logo: "⚡",
    description: "양극재·음극재 세계 1위 도전. 포스코그룹의 2차전지 소재 핵심 계열사.",
    // 2026-12-25 검토: 초임·성과금 지급률 보도가 없어 연봉표는 그대로 둔다. 공시 평균 8,700만원(근속 8.7년)은 공장 생산직을 포함한 전 직원 값이다.
    salary: {
      entry: { base: 62000000, incentive: { target: 30, max: 60, avgAmount: 23000000 } },
      junior: { base: 76000000, incentive: { target: 30, max: 60, avgAmount: 30000000 } },
      senior: { base: 102000000, incentive: { target: 30, max: 60, avgAmount: 45000000 } },
      lead: { base: 135000000, incentive: { target: 30, max: 60, avgAmount: 60000000 } },
      executive: { base: 245000000, incentive: { target: 45, max: 90, avgAmount: 118000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 47 }, vacation: { days: 18, usageRate: 78 }, remoteWork: { policy: "office", description: "포항·광양 공장 근무" } },
    benefits: [
      { category: "financial", title: "성과 인센티브", description: "배터리 소재 성장 연동 성과급", value: 23000000 },
      { category: "financial", title: "자녀 학자금", description: "대학까지 전액 지원", value: 12000000 },
      { category: "lifestyle", title: "사내 기숙사", description: "포항·광양 사업장 제공", value: 4000000 },
    ],
    culture: { score: 8.1, keywords: ["양극재", "배터리소재", "고성장"], pros: ["배터리 소재 분야 급성장에 따른 높은 성과급", "포스코그룹 안정성 + 첨단 소재 기술 경험", "글로벌 배터리 셀 메이커 대상 공급망 핵심 포지션"], cons: ["포항·광양 지방 공장 근무 부담", "배터리 업황에 민감한 수주 구조", "빠른 증설 속도에 따른 높은 업무 강도"] },
    lastUpdated: "2026-05-15",
  },
  {
    id: "posco-enc",
    name: { ko: "포스코이앤씨", en: "POSCO E&C" },
    industry: "Construction",
    tier: "conglomerate",
    logo: "🏗️",
    description: "더샵(THE SHARP) 브랜드의 프리미엄 주거와 산업 플랜트. 포스코그룹 건설 계열사.",
    // 2026-12-25: 11~15년차 1억4,700만원이 공시 평균(9,700만원, 근속 13.9년)의 1.55배라 사업보고서에 맞춰 다시 계산했다. 직원 대부분이 기술·사무직이다.
    //   부문별 남성 평균 급여를 인원으로 가중하면 2023년 1억790만 · 2024년 1억770만 · 2025년 1억110만원(근속 13.5 · 13.8 · 14.3년, 성과급 포함)
    //   https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20240329000806 · rcpNo=20250320001007 · rcpNo=20260318001089
    //   2025년은 영업적자로 성과금을 줄인 해라 한 해만 쓰지 않고 세 해 평균 1억560만원(13.9년)에 맞췄다. 기간제(2025년 2,277명)가 섞인 평균이라 정규직만 보면 더 높을 수 있다.
    //   신입 6,500만원(1.5년)과 이 값을 직선으로 이으면 한 해 약 327만원 → 4년 7,300만 · 8년 8,650만 · 13년 1억250만원. 성과급 비중은 신입과 같게 두었다.
    //   적자였던 2025년 실적분도 줄여서 지급했다는 보도(https://biz.sbs.co.kr/amp/article/20000342150)뿐이고 지급률은 없다. 신입 초봉도 보도가 없어 그대로 둔다.
    salary: {
      entry: { base: 53000000, incentive: { target: 18, max: 38, avgAmount: 12000000 } },
      junior: { base: 59500000, incentive: { target: 18, max: 38, avgAmount: 13500000 } },
      senior: { base: 70500000, incentive: { target: 18, max: 38, avgAmount: 16000000 } },
      lead: { base: 83500000, incentive: { target: 18, max: 38, avgAmount: 19000000 } },
      executive: { base: 205000000, incentive: { target: 32, max: 65, avgAmount: 70000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 48 }, vacation: { days: 16, usageRate: 72 }, remoteWork: { policy: "office", description: "인천 송도 본사·국내외 현장 근무" } },
    benefits: [
      { category: "financial", title: "해외 근무 수당", description: "해외 현장 근무 시 가산", value: 15000000 },
      { category: "financial", title: "자녀 학자금", description: "대학까지 전액 지원", value: 12000000 },
      { category: "lifestyle", title: "복지포인트", description: "금액은 채용 공고에서 확인", value: 1500000 },
    ],
    culture: { score: 7.6, keywords: ["더샵", "플랜트", "포스코"], pros: ["더샵 프리미엄 브랜드 인지도와 주택 사업 강점", "포스코그룹 계열 안정성", "플랜트·주택 균형 잡힌 사업 포트폴리오"], cons: ["건설업 특유의 야근과 현장 근무 부담", "해외 플랜트 현장 파견의 워라밸 영향", "부동산 경기 의존도"] },
    lastUpdated: "2026-12-25",
  },
  {
    id: "posco-dx",
    name: { ko: "포스코DX", en: "POSCO DX" },
    industry: "IT/DX",
    tier: "conglomerate",
    logo: "💻",
    description: "포스코그룹 디지털전환(DX) 전담 IT 계열사. 스마트팩토리·AI·빅데이터 솔루션 제공.",
    // 2026-12-25: 11~15년차 1억5,400만원이 공시 평균 1억원(근속 15년)과 어긋나 총액을 다시 맞췄다. 직원이 IT·엔지니어링 부문에 모여 있다.
    //   2025 사업보고서 1인 평균: IT 남 1억700만(17.3년)·여 8,700만(11.8년), Eng 남 1억100만(15.3년)·여 7,900만(9.3년), 기타 남 1억500만(15.3년)·여 8,500만(11.8년)
    //   https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260417000431
    // 신입은 보도된 초임이 없어 그대로 두고, 신입과 근속 15년 평균 1억원 사이를 연차로 고르게 이었다. 성과급 지급률 보도가 없어 비중은 신입과 같은 25%로 뒀다.
    salary: {
      entry: { base: 55000000, incentive: { target: 20, max: 40, avgAmount: 14000000 } },
      junior: { base: 60000000, incentive: { target: 20, max: 40, avgAmount: 15000000 } },
      senior: { base: 67000000, incentive: { target: 20, max: 40, avgAmount: 17000000 } },
      lead: { base: 76500000, incentive: { target: 20, max: 40, avgAmount: 19000000 } },
      executive: { base: 208000000, incentive: { target: 35, max: 70, avgAmount: 75000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 44 }, vacation: { days: 20, usageRate: 83 }, remoteWork: { policy: "office", description: "판교 본사 + 포항·광양 현장" } },
    benefits: [
      { category: "financial", title: "성과 인센티브", description: "DX 프로젝트 성과 연동 성과급", value: 14000000 },
      { category: "growth", title: "IT 교육 지원", description: "AI·클라우드·빅데이터 전문 교육 지원", value: 3000000 },
      { category: "lifestyle", title: "복지포인트", description: "금액은 채용 공고에서 확인", value: 2000000 },
    ],
    culture: { score: 7.8, keywords: ["DX", "스마트팩토리", "포스코"], pros: ["포스코그룹 DX 독점 사업으로 안정적 매출 기반", "제조업+IT 융합 커리어의 독특한 경험", "스마트팩토리·AI 분야 선도적 실무 역량 축적"], cons: ["그룹사 SI 계열사 특유의 낮은 연봉 상한", "포스코그룹 의존도에 따른 사업 다각화 한계", "보수적인 제조업 계열 조직 문화"] },
    lastUpdated: "2026-12-25",
  },
  // 2026-08-30 중복 정본화: posco-holdings → krCompanies_Batch2의 posco로 병합·제거 (308 redirect)

  // --- HD HYUNDAI GROUP ---
  {
    id: "hd-hyundai",
    name: { ko: "HD현대", en: "HD Hyundai" },
    industry: "Holding",
    tier: "conglomerate",
    logo: "⚓",
    description: "조선·에너지·산업기계를 이끄는 HD현대그룹 지주사. 현대중공업그룹의 새 이름.",
    salary: {
      entry: { base: 58000000, incentive: { target: 25, max: 50, avgAmount: 18000000 } },
      junior: { base: 71000000, incentive: { target: 25, max: 50, avgAmount: 23000000 } },
      senior: { base: 95000000, incentive: { target: 25, max: 50, avgAmount: 37000000 } },
      lead: { base: 126000000, incentive: { target: 25, max: 50, avgAmount: 52000000 } },
      executive: { base: 228000000, incentive: { target: 40, max: 80, avgAmount: 100000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 45 }, vacation: { days: 20, usageRate: 82 }, remoteWork: { policy: "hybrid", description: "판교 본사 48명 중 재택 18명(2025년)" } },
    benefits: [
      { category: "financial", title: "성과 인센티브", description: "조선 슈퍼사이클 연동 고성과급", value: 18000000 },
      { category: "financial", title: "자녀 학자금", description: "대학까지 전액 지원", value: 12000000 },
      { category: "growth", title: "그룹사 순환 근무", description: "조선·에너지·기계 계열사 경험 기회", value: 3000000 },
    ],
    culture: { score: 8.0, keywords: ["조선", "에너지", "지주사"], pros: ["조선업 호황에 따른 성과급", "지주사 특유의 전략·투자 실무 경험", "판교 신사옥과 유연 근무"], cons: ["지주사 소수 정예 조직으로 업무 범위 광범위", "조선 사이클에 의존한 실적 변동성", "전통 중공업 그룹의 보수적 문화 잔재"] },
    lastUpdated: "2026-05-15",
  },
  {
    id: "hd-hyundai-oilbank",
    name: { ko: "HD현대오일뱅크", en: "HD Hyundai Oilbank" },
    industry: "Energy/Refinery",
    tier: "conglomerate",
    logo: "🛢️",
    description: "국내 4위 정유사. 충남 대산 정유 복합 기지 운영.",
    // 2026-12-25: 인센티브를 2024~2026년에 지급된 성과급 평균(연봉의 약 21%)으로 바로잡았다. 종전 33~44%는 2022년 호황기(기본급 1,000%) 수준이었다.
    //   기본급의 664.37%(2024, 연봉의 약 30%) · 265%(2025, 연봉의 약 12%) — 디지털타임스 2025-02-17 https://www.dt.co.kr/article/11645951
    //   472%(2026) — SBS Biz 2026-02-22 https://biz.sbs.co.kr/amp/article/20000292681. 같은 비율로 연봉의 약 21% → 평균 21%.
    // base 는 보도된 초임이 없어 그대로. 근속 14.4년 추정이 1억9,200만 → 1억6,100만원으로 2025년 공시 평균 1억3,400만원(교대 생산직 포함, https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260330000992)에 가까워졌다.
    salary: {
      entry: { base: 60000000, incentive: { target: 28, max: 55, avgAmount: 12500000 } },
      junior: { base: 73000000, incentive: { target: 28, max: 55, avgAmount: 15500000 } },
      senior: { base: 98000000, incentive: { target: 28, max: 55, avgAmount: 20500000 } },
      lead: { base: 129000000, incentive: { target: 28, max: 55, avgAmount: 27000000 } },
      executive: { base: 232000000, incentive: { target: 42, max: 85, avgAmount: 105000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 46 }, vacation: { days: 20, usageRate: 80 }, remoteWork: { policy: "office", description: "서울 본사·대산 정유 사업장 교대 근무" } },
    benefits: [
      { category: "financial", title: "성과 인센티브", description: "정유 마진 연동 성과급", value: 20000000 },
      { category: "financial", title: "자녀 학자금", description: "대학까지 전액 지원", value: 12000000 },
      { category: "lifestyle", title: "사내 기숙사", description: "대산 사업장 제공", value: 4000000 },
    ],
    culture: { score: 7.9, keywords: ["정유", "에너지", "HD현대"], pros: ["정유업계 상위권 연봉과 안정적인 성과급 체계", "에너지 사업 다각화(블루수소 등) 참여 기회", "HD현대그룹 계열의 든든한 안정성"], cons: ["대산 정유 사업장의 지역적 한계", "교대 근무와 정유 공정 특유의 업무 환경", "국제 유가·정제 마진 변동에 따른 실적 등락"] },
    lastUpdated: "2026-12-25",
  },
  {
    id: "hd-ksoe",
    name: { ko: "HD한국조선해양", en: "HD Korea Shipbuilding & Offshore Engineering" },
    industry: "Shipbuilding",
    tier: "conglomerate",
    logo: "🚢",
    description: "HD현대중공업·HD현대삼호를 거느린 세계 최대 조선 지주사.",
    salary: {
      entry: { base: 58000000, incentive: { target: 25, max: 55, avgAmount: 18000000 } },
      junior: { base: 71000000, incentive: { target: 25, max: 55, avgAmount: 25000000 } },
      senior: { base: 96000000, incentive: { target: 25, max: 55, avgAmount: 40000000 } },
      lead: { base: 127000000, incentive: { target: 25, max: 55, avgAmount: 54000000 } },
      executive: { base: 230000000, incentive: { target: 42, max: 85, avgAmount: 107000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 47 }, vacation: { days: 18, usageRate: 77 }, remoteWork: { policy: "hybrid", description: "판교 본사, 재택 633명·선택근무 1,311명(2025년)" } },
    benefits: [
      { category: "financial", title: "성과 인센티브", description: "조선 수주 실적 연동 성과급", value: 18000000 },
      { category: "financial", title: "자녀 학자금", description: "대학까지 전액 지원", value: 12000000 },
      { category: "lifestyle", title: "사내 기숙사", description: "울산 조선소 기숙사 제공", value: 5000000 },
    ],
    culture: { score: 7.8, keywords: ["조선", "글로벌수주", "슈퍼사이클"], pros: ["조선업 호황에 따른 수주 증가", "세계 최대 조선 그룹의 기술 우위와 브랜드", "LNG선·암모니아 운반선 등 미래선박 선도"], cons: ["울산 조선소 근무의 지역적 한계", "조선업 특유의 현장 야근과 높은 업무 강도", "수주 후 인도까지의 긴 수익 인식 사이클"] },
    lastUpdated: "2026-05-15",
  },
  {
    id: "hd-hyundai-mipo",
    name: { ko: "HD현대미포조선", en: "HD Hyundai Mipo Dockyard" },
    industry: "Shipbuilding",
    tier: "conglomerate",
    logo: "⛴️",
    description: "중소형 선박 세계 1위. 2025년 12월 HD현대중공업에 흡수합병.",
    salary: {
      entry: { base: 55000000, incentive: { target: 22, max: 50, avgAmount: 15000000 } },
      junior: { base: 67000000, incentive: { target: 22, max: 50, avgAmount: 22000000 } },
      senior: { base: 89000000, incentive: { target: 22, max: 50, avgAmount: 34000000 } },
      lead: { base: 117000000, incentive: { target: 22, max: 50, avgAmount: 47000000 } },
      executive: { base: 212000000, incentive: { target: 38, max: 78, avgAmount: 90000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 47 }, vacation: { days: 18, usageRate: 76 }, remoteWork: { policy: "office", description: "울산 미포 조선소 근무" } },
    benefits: [
      { category: "financial", title: "성과 인센티브", description: "수주 실적 연동 성과급", value: 15000000 },
      { category: "financial", title: "자녀 학자금", description: "대학까지 전액 지원", value: 12000000 },
      { category: "lifestyle", title: "사내 기숙사", description: "울산 조선소 기숙사 제공", value: 5000000 },
    ],
    culture: { score: 7.7, keywords: ["중소형선박", "조선", "울산"], pros: ["중소형 선박 분야의 시장 지위", "조선 수주 호황으로 안정적 일감과 성과급", "HD현대그룹 계열의 강한 고용 안정성"], cons: ["울산 미포 조선소 근무지 집중", "조선업 특유의 현장 교대 근무와 야근", "수주 물량에 따른 인력 운영 불규칙성"] },
    lastUpdated: "2026-05-15",
  },
  {
    id: "hd-hyundai-infracore",
    name: { ko: "HD현대인프라코어", en: "HD Hyundai Infracore" },
    industry: "Heavy Equipment",
    tier: "conglomerate",
    logo: "🚧",
    description: "두산인프라코어에서 HD현대로 옮겨 계열 법인에 합병. 건설기계 글로벌 탑10.",
    salary: {
      entry: { base: 55000000, incentive: { target: 20, max: 45, avgAmount: 14000000 } },
      junior: { base: 67000000, incentive: { target: 20, max: 45, avgAmount: 18000000 } },
      senior: { base: 89000000, incentive: { target: 20, max: 45, avgAmount: 27000000 } },
      lead: { base: 117000000, incentive: { target: 20, max: 45, avgAmount: 38000000 } },
      executive: { base: 212000000, incentive: { target: 35, max: 70, avgAmount: 77000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 45 }, vacation: { days: 18, usageRate: 80 }, remoteWork: { policy: "office", description: "인천 본사·중국·북미 법인 근무" } },
    benefits: [
      { category: "financial", title: "성과 인센티브", description: "건설기계 판매 실적 연동 성과급", value: 14000000 },
      { category: "financial", title: "자녀 학자금", description: "대학까지 전액 지원", value: 12000000 },
      { category: "growth", title: "글로벌 직무", description: "중국·북미·인도 법인 파견 기회", value: 4000000 },
    ],
    culture: { score: 7.7, keywords: ["굴착기", "건설기계", "HD현대"], pros: ["두산 시절부터 쌓은 굴착기 글로벌 기술력", "HD현대 편입으로 재무 안정성 확보", "중국·북미 글로벌 사업 경험 기회"], cons: ["중국 건설 경기 부진에 따른 실적 변동성", "제조·중공업 특유의 보수적 조직 문화", "오너십 이전 이후의 조직 재편 불확실성"] },
    lastUpdated: "2026-05-15",
  },
];
