import { CompanyProfile } from "@/types/company";

export const krCompanies_Batch6: CompanyProfile[] = [
  // --- SHIPBUILDING / HEAVY INDUSTRY ---
  {
    id: "samsung-heavy",
    name: { ko: "삼성중공업", en: "Samsung Heavy Industries" },
    industry: "Shipbuilding",
    tier: "conglomerate",
    logo: "🚢",
    description: "초대형 LNG선과 해양플랜트의 강자.",
    // 2026-12-25: 6~15년차 인센티브(연봉의 29~32%)를 2024~2026년에 지급된 비율에 맞춰 낮췄다.
    //   OPI 는 2024·2025년 없음, 2026년 상여 기초액의 208%(2014년 이후 처음) https://www.straightnews.co.kr/news/articleView.html?idxno=293461
    //   TAI 는 2025년 50%(상·하반기를 나누지 않은 보도라 두 번 다 50% 로 봤다), 2026년 상반기 100%, 2022~2024년에는 100% 가 없었다 https://biz.sbs.co.kr/amp/article/20000321264 · 2026년 12월 한계돌파 격려금 200%
    //   (https://www.g-enews.com/article/Economy/2026/12/202612151645475149139bf6e4b2_1, 300% 라는 보도도 있다). 2024년과 2026년 하반기 TAI 는 보도가 없어 50~100% 로 봤다. 한 해 평균 약 250%, 100% 를 연봉의 1/20 로 보면 약 12.6%.
    //   여기에 타결 격려금 2025년 520만원(https://news.bizwatch.co.kr/article/industry/2025/09/17/0015)·2026년 700만원(https://biz.sbs.co.kr/amp/article/20000336497)의 평균을 더했다.
    //   같은 계산이 신입 약 1,300만·3~5년차 약 1,450만원이라 두 구간은 그대로 둔다. base 도 그대로 — 공시 평균 1억600만원(근속 17.2년)은 생산직이 많은 전 직원 값이다.
    salary: {
      entry: { base: 56000000, incentive: { target: 15, max: 35, avgAmount: 12000000 } },
      junior: { base: 68000000, incentive: { target: 15, max: 35, avgAmount: 16000000 } },
      senior: { base: 90000000, incentive: { target: 15, max: 35, avgAmount: 17500000 } },
      lead: { base: 118000000, incentive: { target: 20, max: 40, avgAmount: 21000000 } },
      executive: { base: 215000000, incentive: { target: 35, max: 70, avgAmount: 80000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 47 }, vacation: { days: 18, usageRate: 75 }, remoteWork: { policy: "office", description: "거제 조선소 현장 근무" } },
    benefits: [
      { category: "family", title: "사택 지원", description: "거제 사원 아파트 제공", value: 12000000 },
      { category: "financial", title: "자녀 학자금", description: "대학까지 전액 지원", value: 10000000 },
    ],
    culture: { score: 7.7, keywords: ["조선업황", "거제", "삼성"], pros: ["슈퍼사이클 진입으로 실적 회복", "삼성 계열의 안정성", "사택 등 정주 여건 지원"], cons: ["거제 지역 근무의 한계", "조선업 특유의 현장 강도"] },
    lastUpdated: "2026-12-25",
  },

  // --- AUTOMOTIVE / AUTO PARTS ---
  {
    id: "kia",
    disclosed: {
      avgSalaryManwon: 13400,
      fiscalYear: "2025",
      source:
        "파이낸셜뉴스 2026-03-12 및 M투데이 — 금융감독원 제출 2025년도 사업보고서 인용 (전년 1억3,600만원 대비 1.4% 감소)",
      sourceUrl: "https://www.fnnews.com/news/202603121734196765",
      note: "남 1억3,500만/여 1억1,600만원, 전체 평균 1억3,400만원은 공시 전체값.",
    },
    name: { ko: "기아", en: "Kia" },
    industry: "Automotive",
    tier: "conglomerate",
    logo: "🚗",
    description: "2025년 공시 평균 연봉 1억 3,400만원의 완성차 회사.",
    // 2026-12-25: 인센티브를 2024~2026년 노사 합의에서 지급한 성과금 평균으로, 3년차부터의 기본급을 회사가 밝힌 관리직 평균으로 바로잡았다.
    //   2024년 500%+1,780만원·주식 57주·상품권 20만원 https://www.metroseoul.co.kr/article/20240910500005 · 2025년 450%+1,580만원·53주·상품권 20만원 https://www.hyundaimotorgroup.com/ko/news/CONT0000000000187959
    //   2026년 400%+1,270만원·47주·포인트 50만원 https://news.mtn.co.kr/news-detail/2026082817455756278 (47주 = 지급일 종가 9만9,000원으로 465만원, 다른 해 주식도 이 금액으로 봤다)
    //   정액·주식·포인트 평균 약 2,040만원에 450%를 더했다. 성과금 100% 는 현대차 보도처럼 연봉의 약 1/20~1/21 로 봤다(https://news.mtn.co.kr/news-detail/2022071409063955897).
    //   리드 = 관리직 평균. 2023년 남성 기본급 1억33만·총액 1억5,119만원(차이 5,087만), 여성 8,506만·1억2,825만원 — 기아 지속가능경영보고서 2024 119쪽
    //   https://kind.krx.co.kr/external/2024/07/01/000501/20240701001059/2024%20%EA%B8%B0%EC%95%84%20%EC%A7%80%EC%86%8D%EA%B0%80%EB%8A%A5%EA%B2%BD%EC%98%81%EB%B3%B4%EA%B3%A0%EC%84%9C%20MOVE_KOR_R.pdf
    //   2024년 총액은 남 1억6,600만·여 1억4,100만원(뉴시스 2025-07-03 https://v.daum.net/v/20250703144424040). 2023년 기본급에 2024~2026년 인상분(월 11만2,000·10만·10만원)만 더해도 1억400만원이라 기본급은 1억500만원으로 두었다.
    //   종전 리드 기본급 1억3,500만원·총액 1억8,700만원은 이 평균보다 크게 높았다. 2025년 관리직 평균은 기본급 남 1억942만·여 9,177만원, 총액 남 1억6,781만·여 1억4,318만원이다(아래 2026년 보고서 138쪽).
    //   신입 기본급 5,700만원: 같은 보고서 154쪽 '최저 임금 대비 표준 입사 수준 임금 비율 223.9%(일반직 신입 기준)'에 2025년 최저임금 월 209만6,270원을 곱하면 연 5,632만원이다. 근거 없던 종전 6,000만원을 낮췄고 사이 두 구간은 연차로 고르게 이었다.
    //   임원 합계 4억4,600만원 = 2025년 사업보고서 미등기임원 1인평균(162명). 기본급은 보고서의 임원 평균(남 4억23만·여 3억550만원) 안에서 정한 추정이다.
    //   https://kind.krx.co.kr/external/2026/07/01/000677/20260701000003/2026%20%EA%B8%B0%EC%95%84%20%EC%A7%80%EC%86%8D%EA%B0%80%EB%8A%A5%EA%B2%BD%EC%98%81%EB%B3%B4%EA%B3%A0%EC%84%9C.pdf
    salary: {
      entry: { base: 57000000, incentive: { target: 55, max: 65, avgAmount: 33000000 } },
      junior: { base: 67000000, incentive: { target: 50, max: 65, avgAmount: 35000000 } },
      senior: { base: 84000000, incentive: { target: 45, max: 60, avgAmount: 39000000 } },
      lead: { base: 105000000, incentive: { target: 45, max: 55, avgAmount: 50000000 } },
      executive: { base: 310000000, incentive: { target: 45, max: 90, avgAmount: 136000000 } },
    },
    incentiveCard: { sub: "연봉 대비 추정" }, // 회사가 밝힌 상한이 아니라 보도된 지급에서 셈한 추정이다(2026-12-25)
    // 복지·근무: 같은 보고서 74쪽(주택대출 연 1%·근속 2년 이상 무주택), 이직률 137쪽. 차량 할인은 근속연수에 따라 최대 30%(더드라이브 2026-10-22 https://cp.news.search.daum.net/p/183322327).
    //   근속·원격근무 이용자(3만6,566명 중 1,840명이라 '출근'으로 둔다)는 2025년 사업보고서. 근거 없던 '주 1~2회 재택'과 연 500만·3,000만원 환산액은 뺐다(2026-12-25).
    workLife: { weeklyHours: { contract: 40, real: 43 }, vacation: { days: 15, usageRate: 88 }, remoteWork: { policy: "office", description: "원격근무 1,840명 (2025년)" } },
    benefits: [
      { category: "lifestyle", title: "차량 구입 할인", description: "근속연수에 따라 최대 30%" },
      { category: "financial", title: "주택대출", description: "근속 2년 이상 무주택자 연 1%" },
    ],
    culture: { score: 8.6, keywords: ["고연봉", "성과급", "장기근속"], pros: ["노사 합의에 따른 높은 성과급", "국내 자발적 이직률 0.39% (2025년)", "남성 평균 근속 21.1년 (2025년)"], cons: ["성과금은 해마다 노사 합의로 결정", "원격근무 이용자 감소"] },
    lastUpdated: "2026-12-25",
  },
  {
    id: "hyundai-mobis",
    name: { ko: "현대모비스", en: "Hyundai Mobis" },
    industry: "Auto Parts",
    tier: "conglomerate",
    logo: "⚙️",
    description: "미래 모빌리티 핵심 기술을 만드는 글로벌 부품사.",
    // 2026-12-25: 인센티브를 2024~2026년 노사 합의에서 지급한 성과금 평균으로, 3년차부터의 기본급을 회사가 밝힌 관리직(책임급 이상) 평균으로 바로잡았다.
    //   2024년 500%+1,520만원·주식 36주 https://newstomato.com/ReadNews.aspx?no=1234717 · 2025년 450%+1,420만원·17주·상품권 20만원(전자신문·서울경제 2025-10-17, 성과급 계산기와 같은 값) · 2026년 400%+1,320만원·8주·포인트 50만원 https://m.news.nate.com/view/20260826n34942
    //   정액 평균 1,420만 + 주식 약 400만(2025년 17주×29만8,500원 https://dealsite.co.kr/articles/151269, 2026년 8주×35만7,000원의 평균, 2024년 36주는 지급일 주가를 확인하지 못해 뺐다) + 상품권·포인트 약 25만원에 450%를 더했다.
    //   성과금 100% 는 임금 체계가 같은 현대차 보도처럼 연봉의 약 1/20~1/21 로 봤다(https://news.mtn.co.kr/news-detail/2022071409063955897 · https://www.etoday.co.kr/news/view/1697572).
    //   2025년 평균 기본급: 책임급 이상 남 1억600만·여 9,800만원, 책임급 미만 남 6,200만·여 6,700만원 — 현대모비스 지속가능성보고서 2026 팩트북 32쪽
    //   https://www.mobis.com/resources/pdf/(Hyundai%20Mobis)%202026%20Sustainability%20Report_Fact%20Book_kor.pdf (연봉 총액 줄은 복리후생비가 들어 있어 쓰지 않았다)
    //   종전 리드 기본급 1억2,800만원은 이 평균보다 크게 높았다. 신입 기본급은 최근 보도가 없어 그대로, 사이 두 구간은 연차로 고르게 이었다.
    salary: {
      entry: { base: 58000000, incentive: { target: 50, max: 60, avgAmount: 31000000 } },
      junior: { base: 68000000, incentive: { target: 45, max: 60, avgAmount: 33000000 } },
      senior: { base: 85000000, incentive: { target: 45, max: 55, avgAmount: 37000000 } },
      lead: { base: 105000000, incentive: { target: 40, max: 50, avgAmount: 41000000 } },
      executive: { base: 235000000, incentive: { target: 40, max: 80, avgAmount: 95000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 44 }, vacation: { days: 22, usageRate: 85 }, remoteWork: { policy: "hybrid", description: "재택 6,398명·선택근무 9,648명(2025년)" } },
    benefits: [
      { category: "financial", title: "자녀 학자금", description: "대학 등록금 전액 지원", value: 10000000 },
      { category: "lifestyle", title: "차량 할인", description: "현대차그룹 임직원 할인", value: 4000000 },
    ],
    culture: { score: 8.3, keywords: ["부품", "전동화", "안정"], pros: ["현대차그룹의 안정적 캡티브 물량", "전동화 부품 사업 성장", "우수한 복지와 처우"], cons: ["완성차 대비 낮은 인지도", "보수적인 제조 문화"] },
    lastUpdated: "2026-12-25",
  },
  {
    id: "hyundai-glovis",
    name: { ko: "현대글로비스", en: "Hyundai Glovis" },
    industry: "Logistics",
    tier: "conglomerate",
    logo: "🚛",
    description: "글로벌 SCM 전문 종합 물류 기업.",
    salary: {
      entry: { base: 54000000, incentive: { target: 15, max: 35, avgAmount: 12000000 } },
      junior: { base: 67000000, incentive: { target: 15, max: 35, avgAmount: 17000000 } },
      senior: { base: 88000000, incentive: { target: 15, max: 35, avgAmount: 26000000 } },
      lead: { base: 115000000, incentive: { target: 20, max: 45, avgAmount: 38000000 } },
      executive: { base: 210000000, incentive: { target: 35, max: 70, avgAmount: 80000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 44 }, vacation: { days: 20, usageRate: 84 }, remoteWork: { policy: "hybrid", description: "재택 469명·선택근무 1,897명(2025년)" } },
    benefits: [
      { category: "financial", title: "자녀 학자금", description: "대학까지 학자금 지원", value: 9000000 },
      { category: "lifestyle", title: "복지포인트", description: "연간 복지포인트 지급", value: 1500000 },
    ],
    culture: { score: 8.1, keywords: ["물류", "글로벌", "성장"], pros: ["현대차그룹 물량 기반의 안정적 성장", "해외 사업 확대 기회", "준수한 워라밸"], cons: ["내부거래 의존도", "물류 업종 특성상 야간/현장 대응"] },
    lastUpdated: "2026-05-15",
  },
  {
    id: "hl-mando",
    disclosed: {
      avgSalaryManwon: 10800,
      fiscalYear: "2025",
      source: "DART HL만도 사업보고서(2025.12) 직원 등 현황 합계행, 2026-03-18 제출 (남 1억1,100만/여 7,700만, 전체 1억800만원)",
      sourceUrl: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260318000883",
      note: "전체 평균은 공시 원문 합계행 값 사용(백만원 단위 공시, 직원 3,828명·평균 근속 18.4년).",
    },
    name: { ko: "HL만도", en: "HL Mando" },
    industry: "Auto Parts",
    tier: "conglomerate",
    logo: "🛞",
    description: "자율주행 시대를 여는 섀시·전장 부품 전문 기업.",
    salary: {
      entry: { base: 53000000, incentive: { target: 15, max: 30, avgAmount: 10000000 } },
      junior: { base: 65000000, incentive: { target: 15, max: 30, avgAmount: 14000000 } },
      senior: { base: 86000000, incentive: { target: 15, max: 30, avgAmount: 22000000 } },
      lead: { base: 112000000, incentive: { target: 20, max: 40, avgAmount: 32000000 } },
      executive: { base: 200000000, incentive: { target: 35, max: 70, avgAmount: 70000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 45 }, vacation: { days: 18, usageRate: 80 }, remoteWork: { policy: "hybrid", description: "재택 1,124명·선택근무 1,690명(2025년)" } },
    benefits: [
      { category: "financial", title: "자녀 학자금", description: "중·고·대학 학자금 지원", value: 8000000 },
      { category: "growth", title: "직무 교육", description: "자율주행 전문 교육 지원", value: 3000000 },
    ],
    culture: { score: 7.8, keywords: ["섀시", "자율주행", "기술"], pros: ["브레이크·스티어링 분야 기술 경쟁력", "자율주행 부품 사업 확대", "글로벌 고객 다변화"], cons: ["완성차 단가 인하 압박", "보수적인 부품사 문화"] },
    lastUpdated: "2026-09-24",
  },
  {
    // 2026-12-25 확인 — 한국타이어 편입: https://magazine.hankyung.com/business/article/202501067445b · 본사는 대전: https://www.mt.co.kr/en/industry/2026/11/27/2026112714060260248
    id: "hanon-system",
    name: { ko: "한온시스템", en: "Hanon Systems" },
    industry: "Auto Parts",
    tier: "conglomerate",
    logo: "❄️",
    description: "글로벌 자동차 공조·열관리 솔루션 전문 기업.",
    salary: {
      entry: { base: 51000000, incentive: { target: 12, max: 25, avgAmount: 8000000 } },
      junior: { base: 63000000, incentive: { target: 12, max: 25, avgAmount: 11000000 } },
      senior: { base: 83000000, incentive: { target: 12, max: 25, avgAmount: 18000000 } },
      lead: { base: 108000000, incentive: { target: 18, max: 35, avgAmount: 28000000 } },
      executive: { base: 192000000, incentive: { target: 30, max: 60, avgAmount: 62000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 45 }, vacation: { days: 18, usageRate: 78 }, remoteWork: { policy: "office", description: "대전 본사·연구소 근무" } },
    benefits: [
      { category: "financial", title: "자녀 학자금", description: "대학 학자금 지원", value: 8000000 },
      { category: "health", title: "종합 건강검진", description: "본인·배우자 검진 지원", value: 1000000 },
    ],
    culture: { score: 7.4, keywords: ["공조", "열관리", "글로벌"], pros: ["전기차 열관리 시장 성장 수혜", "글로벌 공조 부품 2위권 경쟁력", "다양한 해외 법인 경험"], cons: ["한국타이어 편입 뒤 조직 재편", "수익성 개선 압박"] },
    lastUpdated: "2026-05-15",
  },

  // --- SEMICONDUCTOR / DISPLAY / ELECTRONIC PARTS ---
  {
    id: "samsung-electro-mechanics",
    name: { ko: "삼성전기", en: "Samsung Electro-Mechanics" },
    industry: "Electronic Components",
    tier: "conglomerate",
    logo: "🔌",
    description: "MLCC와 반도체 기판의 글로벌 강자.",
    // 2026-12-25: 인센티브를 2024~2026년에 지급된 OPI·TAI 평균(연봉의 약 12~13%)으로 바로잡았다. 종전 26~35%는 지급률 보도와 맞지 않았다.
    //   OPI 1%(2024) · 5%(2025) · 5~6%(2026) → 평균 약 4%. TAI 는 월 기본급(연봉의 1/20) 기준 100% · 50% · 75~100% · 75~100% · 100% · 100%
    //   (2024년 상반기부터 여섯 번) → 반기 평균 약 88%, 한 해 175% = 연봉의 약 8.8%.
    //   https://biz.sbs.co.kr/amp/article/20000214201 · https://ceoscoredaily.com/page/view/2026012813221623230 (OPI)
    //   https://www.jeonmae.co.kr/news/articleView.html?idxno=1053092 · https://v.daum.net/v/20241220173748093 · https://ceoscoredaily.com/page/view/2025070415090256143
    //   https://ceoscoredaily.com/page/view/2025122217312751907 · https://www.segye.com/newsView/20260706511349 · https://news.dealsitetv.com/articles/180394 (TAI)
    // base 는 그대로 — 공시 평균 1억1,000만원(근속 15.7년)은 생산직을 포함한 전 직원 값이라 사무·연구직 기본급을 되짚는 근거로 쓰지 않았다.
    salary: {
      entry: { base: 57000000, incentive: { target: 12, max: 50, avgAmount: 7000000 } },
      junior: { base: 70000000, incentive: { target: 12, max: 50, avgAmount: 8500000 } },
      senior: { base: 93000000, incentive: { target: 12, max: 50, avgAmount: 11500000 } },
      lead: { base: 124000000, incentive: { target: 12, max: 50, avgAmount: 15500000 } },
      // 임원 합계 3억4,600만원 = 2025년 사업보고서 미등기임원 1인평균(57명, rcpNo=20260310003071). 기본급은 추정, 나머지를 성과급 칸에 둔다
      executive: { base: 225000000, incentive: { target: 40, max: 80, avgAmount: 121000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 45 }, vacation: { days: 20, usageRate: 82 }, remoteWork: { policy: "office", description: "수원·세종·부산 사업장 근무" } },
    // OPI 개인 한도는 연봉의 50%라 max 도 50 으로 맞췄다(CEO스코어데일리 2026-07-01). 복지는 삼성 채용 홈페이지
    // https://www.samsungcareers.com/subsid/detail/C40 안내 — '전액 지원'과 연 1,000만원은 근거가 없어 뺐다(2026-12-25).
    benefits: [
      { category: "financial", title: "OPI 성과급", description: "삼성 초과이익성과급 제도", value: 3600000 },
      { category: "family", title: "식사·의료비·학자금", description: "세 끼 무료, 가족 의료비·자녀 교육비 지원" },
    ],
    culture: { score: 8.2, keywords: ["MLCC", "기판", "삼성"], pros: ["MLCC·패키지기판 분야 글로벌 경쟁력", "삼성 OPI 성과급 체계", "전장·서버용 부품 성장"], cons: ["전방 IT 수요 변동성", "삼성 특유의 높은 업무 강도"] },
    lastUpdated: "2026-12-25",
  },
  {
    id: "samsung-sdi",
    disclosed: {
      avgSalaryManwon: 9500,
      fiscalYear: "2025",
      avgTenureYears: 12.6,
      source:
        "DART 삼성SDI 사업보고서(2025.12) 직원 등 현황, 2026-03-10 제출 (뉴스투데이 2026-04-09 보도 교차 확인)",
      sourceUrl: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260310002954",
      note: "직원 1만2,826명. 에너지솔루션 부문 남 9,800만/여 7,800만원, 전자재료 부문 남 1억400만/여 8,700만원. 배터리 불황으로 2024년(9,700만원)에 이어 낮은 수준 지속.",
    },
    name: { ko: "삼성SDI", en: "Samsung SDI" },
    industry: "Battery",
    tier: "conglomerate",
    logo: "🔋",
    description: "초격차 기술로 미래 에너지를 선도하는 배터리 기업.",
    // 2026-12-25: 11~15년차 1억8,000만원이 같은 쪽의 공시 평균 9,500만원(근속 12.6년)·OPI 0%와 어긋나 다시 계산했다.
    // 인센티브 = 2024~2026년에 지급된 배터리 부문 OPI·TAI 평균, 연봉의 약 15%.
    //   OPI 32%(2024) · 0%(2025) · 0%(2026) → 10.7%. TAI(월 기본급 = 연봉의 1/20) 75% · 37.5% · 0% · 0% · 75% · 100%(2024년 상반기부터 여섯 번) → 한 해 96% = 연봉의 4.8%.
    //   https://biz.sbs.co.kr/amp/article/20000214201 · https://ceoscoredaily.com/page/view/2026012813221623230 (OPI)
    //   https://www.jeonmae.co.kr/news/articleView.html?idxno=1053092 · https://v.daum.net/v/20241220173748093 · https://ceoscoredaily.com/page/view/2025070415090256143
    //   https://ceoscoredaily.com/page/view/2025122217312751907 · https://www.segye.com/newsView/20260706511349 · https://news.dealsitetv.com/articles/180394 (TAI)
    // 리드 base = 2025 사업보고서의 에너지솔루션 부문 남성 평균 9,800만원(근속 13.0년) — 그해 배터리 부문은 OPI·TAI 가 모두 0%라 성과급이 섞이지 않은 값이다
    //   (생산직 포함, https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260310002954). 신입 base 는 보도된 초임이 없어 그대로, 사이 두 구간은 연차로 고르게 이었다.
    salary: {
      entry: { base: 59000000, incentive: { target: 20, max: 45, avgAmount: 9000000 } },
      junior: { base: 67000000, incentive: { target: 20, max: 45, avgAmount: 10000000 } },
      senior: { base: 81000000, incentive: { target: 20, max: 45, avgAmount: 12000000 } },
      lead: { base: 98000000, incentive: { target: 28, max: 55, avgAmount: 15000000 } },
      executive: { base: 240000000, incentive: { target: 45, max: 90, avgAmount: 105000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 46 }, vacation: { days: 20, usageRate: 80 }, remoteWork: { policy: "office", description: "기흥·천안·울산 사업장 근무" } },
    benefits: [
      { category: "financial", title: "OPI 성과급", description: "삼성 초과이익성과급 제도", value: 8600000 },
      { category: "family", title: "자녀 학자금", description: "대학 등록금 전액 지원", value: 10000000 },
    ],
    culture: { score: 8.3, keywords: ["배터리", "초격차", "삼성"], pros: ["프리미엄 배터리 전략과 기술 경쟁력", "삼성 OPI 성과급 체계", "전기차·ESS 시장 성장성"], cons: ["전기차 캐즘에 따른 실적 변동성", "교대·현장 근무 강도"] },
    lastUpdated: "2026-12-25",
  },
  {
    // 2026-12-25 확인 — 2025년 연간 흑자, 2026년 2분기 적자·3분기 흑자: https://ceoscoredaily.com/page/view/2026102217085841759
    id: "lg-display",
    name: { ko: "LG디스플레이", en: "LG Display" },
    industry: "Display",
    tier: "conglomerate",
    logo: "📱",
    description: "OLED 기술로 디스플레이의 미래를 만드는 기업.",
    // 2026-12-25: 인센티브를 2024~2026년에 지급된 경영성과급 평균(연봉의 약 2.5%)으로 바로잡았다. 종전 17~26%는 실제 지급과 맞지 않았다.
    //   2024년과 2025년 지급 없음(3년 연속 적자), 2026년 2월 기본급의 150% → 평균 50% ÷ 20 = 2.5%. 월 기본급은 LG전자 보도처럼 연봉의 1/20 로 봤다.
    //   https://www.hankyung.com/article/2026012906777 (150%, 2022~2024년 적자로 미지급)
    // base 는 그대로 — 공시 평균 8,600만원(근속 14.9년)은 생산직이 많은 전 직원 2만4,430명의 값이라 사무·연구직 기본급의 근거가 아니다.
    //   보도된 대졸 초임은 2022년 4,900만원(뉴시스 https://www.newsis.com/view/NISX20220418_0001836977)뿐이라 신입 5,400만원은 추정이다.
    salary: {
      entry: { base: 54000000, incentive: { target: 12, max: 30, avgAmount: 1500000 } },
      junior: { base: 66000000, incentive: { target: 12, max: 30, avgAmount: 1500000 } },
      senior: { base: 87000000, incentive: { target: 12, max: 30, avgAmount: 2000000 } },
      lead: { base: 114000000, incentive: { target: 18, max: 40, avgAmount: 3000000 } },
      executive: { base: 205000000, incentive: { target: 35, max: 70, avgAmount: 70000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 46 }, vacation: { days: 20, usageRate: 78 }, remoteWork: { policy: "hybrid", description: "재택 5,242명·선택근무 16,242명(2025년)" } },
    benefits: [
      { category: "family", title: "자녀 학자금", description: "대학까지 학자금 지원", value: 10000000 },
      { category: "health", title: "사내 의료 지원", description: "종합 건강검진 및 의료비 지원", value: 1500000 },
    ],
    culture: { score: 7.3, keywords: ["OLED", "디스플레이", "전환기"], pros: ["대형·중소형 OLED 기술 리더십", "LG그룹의 안정적 인프라", "글로벌 고객사 기반"], cons: ["분기마다 변동이 큰 실적", "업황 변동에 따른 고용 불안 우려"] },
    lastUpdated: "2026-12-25",
  },
  {
    id: "lg-innotek",
    name: { ko: "LG이노텍", en: "LG Innotek" },
    industry: "Electronic Components",
    tier: "conglomerate",
    logo: "📷",
    description: "카메라 모듈과 기판 소재의 글로벌 부품 강자.",
    salary: {
      entry: { base: 56000000, incentive: { target: 18, max: 40, avgAmount: 14000000 } },
      junior: { base: 69000000, incentive: { target: 18, max: 40, avgAmount: 19000000 } },
      senior: { base: 92000000, incentive: { target: 18, max: 40, avgAmount: 29000000 } },
      lead: { base: 122000000, incentive: { target: 25, max: 50, avgAmount: 42000000 } },
      executive: { base: 220000000, incentive: { target: 40, max: 80, avgAmount: 90000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 45 }, vacation: { days: 20, usageRate: 82 }, remoteWork: { policy: "hybrid", description: "재택 3,041명·선택근무 4,895명(2025년)" } },
    benefits: [
      { category: "financial", title: "성과급", description: "사업 실적 연동 성과급", value: 18000000 },
      { category: "family", title: "자녀 학자금", description: "대학 등록금 지원", value: 10000000 },
    ],
    culture: { score: 8.0, keywords: ["카메라모듈", "고연봉", "성장"], pros: ["광학솔루션 분야의 경쟁력", "LG 부품 계열 중 높은 처우", "전장·반도체기판 사업 확대"], cons: ["특정 고객사 의존도가 높음", "전방 수요 계절성에 따른 변동성"] },
    lastUpdated: "2026-05-15",
  },

  // --- DEFENSE / AEROSPACE ---
  {
    id: "hanwha-aerospace",
    disclosed: {
      avgSalaryManwon: 12400,
      fiscalYear: "2025",
      avgTenureYears: 13,
      source:
        "DART 한화에어로스페이스 사업보고서(2025.12) 직원 등 현황, 2026-03-16 제출 (소비자가만드는신문 2026-03-26 보도 교차 확인)",
      sourceUrl: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260316001112",
      note: "직원 8,168명(기간제 596명 포함), 연간 급여총액 1조154억원. 전년 1억1,800만원 대비 +5.1%로 방산업계 최고.",
    },
    name: { ko: "한화에어로스페이스", en: "Hanwha Aerospace" },
    industry: "Defense",
    tier: "conglomerate",
    logo: "🚀",
    description: "항공엔진과 지상방산을 아우르는 글로벌 방산 기업.",
    salary: {
      entry: { base: 56000000, incentive: { target: 18, max: 40, avgAmount: 14000000 } },
      junior: { base: 69000000, incentive: { target: 18, max: 40, avgAmount: 19000000 } },
      senior: { base: 91000000, incentive: { target: 18, max: 40, avgAmount: 29000000 } },
      lead: { base: 122000000, incentive: { target: 25, max: 50, avgAmount: 42000000 } },
      executive: { base: 225000000, incentive: { target: 40, max: 80, avgAmount: 95000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 45 }, vacation: { days: 20, usageRate: 83 }, remoteWork: { policy: "office", description: "선택근무 2,897명·시차출퇴근 1,525명(2025년)" } },
    benefits: [
      { category: "financial", title: "성과급", description: "방산 수출 호조 기반 성과급", value: 22000000 },
      { category: "family", title: "자녀 학자금", description: "대학까지 학자금 전액 지원", value: 10000000 },
    ],
    culture: { score: 8.4, keywords: ["방산", "수출", "성장"], pros: ["K-방산 수출 호황 수혜", "항공엔진·우주 사업 미래 성장성", "역대급 실적에 따른 보상 확대"], cons: ["방산 특유의 보안·보수적 문화", "프로젝트 단위 업무 강도"] },
    lastUpdated: "2026-05-15",
  },
  {
    id: "kai",
    disclosed: {
      avgSalaryManwon: 12000,
      fiscalYear: "2025",
      source: "DART 한국항공우주산업 사업보고서(2025.12) 직원 등 현황 합계행, 2026-03-18 제출 (1인평균급여액 120백만원, 직원 5,241명)",
      sourceUrl: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260318001461",
      note: "전체 평균은 공시 원문 합계행 값(백만원 단위). 급여총액은 근로소득 기준·충당성 인건비 제외(공시 주석).",
    },
    name: { ko: "한국항공우주산업", en: "Korea Aerospace Industries (KAI)" },
    industry: "Aerospace",
    tier: "conglomerate",
    logo: "✈️",
    // 국내 유일 완제기 제조업체: 아시아경제 2026-11-22 http://v.daum.net/v/20261122120203053
    description: "국내 유일 완제기 제조사. 공시 평균 연봉 1억 2,000만원.",
    // 2026-12-25: 신입 총액을 교육부가 밝힌 '고졸 신입 초봉 약 7,000만원'에 맞췄다(종전 6,200만원) — 파이낸셜뉴스 2026-08-31 http://v.daum.net/v/20260831120223202 · 이데일리 2026-09-01 http://v.daum.net/v/20260901064348951
    //   3~15년차 총액은 신입과 2025년 사업보고서 사무직 남성 평균(근속 12.2년, 1억2,300만원)을 이은 선 위에 둔다. 종전 리드 1억3,800만원은 근속 19.5년인 생산직 남성 평균 1억2,500만원보다도 높았다.
    //   기본급과 성과급의 비율은 공개된 자료가 없는 추정이다. 임원 합계 3억2,500만원 = 같은 사업보고서의 미등기임원 1인평균(29명).
    salary: {
      entry: { base: 61000000, incentive: { target: 12, max: 25, avgAmount: 9000000 } },
      junior: { base: 70500000, incentive: { target: 12, max: 25, avgAmount: 12000000 } },
      senior: { base: 84000000, incentive: { target: 12, max: 25, avgAmount: 18000000 } },
      lead: { base: 103000000, incentive: { target: 18, max: 35, avgAmount: 24000000 } },
      executive: { base: 195000000, incentive: { target: 60, max: 80, avgAmount: 130000000 } },
    },
    incentiveCard: { sub: "연봉 대비 추정" }, // 회사가 밝힌 상한이나 지급률 보도를 찾지 못했다(2026-12-25)
    // 복지는 2026 지속가능경영보고서 38·40쪽, 선택근무 인원은 2025년 사업보고서. 근거 없던 '사원 아파트'·'공기업에 준하는 안정성'·연 환산액은 뺐다. 민영화 논란: 한겨레 2026-12-25 http://v.daum.net/v/20261225152204137
    //   https://kind.krx.co.kr/external/2026/06/29/000556/20260629001128/2026%20KAI%20%EC%A7%80%EC%86%8D%EA%B0%80%EB%8A%A5%EA%B2%BD%EC%98%81%EB%B3%B4%EA%B3%A0%EC%84%9C.pdf
    workLife: { weeklyHours: { contract: 40, real: 43 }, vacation: { days: 15, usageRate: 88 }, remoteWork: { policy: "office", description: "사천 본사 중심 근무" } },
    benefits: [
      { category: "family", title: "기숙사·주거 지원", description: "1인 1실 기숙사, 주거자금 이자" },
      { category: "financial", title: "자녀 학자금", description: "유치원부터 대학까지" },
    ],
    culture: { score: 8.0, keywords: ["항공우주", "방산", "사천"], pros: ["국내 유일 완제기 제조사", "출산장려금 첫째·둘째 1,000만원", "선택근무 4,792명 (2025년)"], cons: ["본사와 공장이 경남 사천", "민영화 논란 (2026년 12월 보도)"] },
    lastUpdated: "2026-12-25",
  },
  {
    id: "hyundai-rotem",
    disclosed: {
      avgSalaryManwon: 12000,
      fiscalYear: "2025",
      source: "DART 현대로템 사업보고서(2025.12) 직원 등 현황 합계행, 2026-03-19 제출 (전체 직원 4,541명 1인평균급여액 120백만원)",
      sourceUrl: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260319001275",
      note: "공시 원문 합계행 값(백만원 단위 공시, 약 1억2,000만원). 부문(공통·방산·철도·플랜트)·성별 1인평균은 7,400만~1억3,500만원.",
    },
    name: { ko: "현대로템", en: "Hyundai Rotem" },
    industry: "Defense",
    tier: "conglomerate",
    logo: "🚄",
    description: "철도차량과 K2 전차를 만드는 종합 중공업 기업.",
    salary: {
      entry: { base: 54000000, incentive: { target: 15, max: 35, avgAmount: 11000000 } },
      junior: { base: 67000000, incentive: { target: 15, max: 35, avgAmount: 16000000 } },
      senior: { base: 88000000, incentive: { target: 15, max: 35, avgAmount: 25000000 } },
      lead: { base: 115000000, incentive: { target: 20, max: 45, avgAmount: 36000000 } },
      executive: { base: 208000000, incentive: { target: 35, max: 70, avgAmount: 78000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 45 }, vacation: { days: 20, usageRate: 84 }, remoteWork: { policy: "office", description: "창원·의왕 사업장 근무" } },
    benefits: [
      { category: "financial", title: "자녀 학자금", description: "대학 등록금 지원", value: 9000000 },
      { category: "lifestyle", title: "차량 할인", description: "현대차그룹 임직원 할인", value: 4000000 },
    ],
    culture: { score: 7.9, keywords: ["철도", "K2전차", "수출"], pros: ["K2 전차 수출 호조로 실적 개선", "현대차그룹 계열의 안정성", "철도·방산 양대 사업 포트폴리오"], cons: ["수주 산업 특성상 실적 변동성", "중공업 특유의 현장 강도"] },
    lastUpdated: "2026-09-24",
  },
  {
    id: "lig-nex1",
    name: { ko: "LIG넥스원", en: "LIG Nex1" },
    nameChange: {
      currentLegalName: "엘아이지디펜스앤에어로스페이스 주식회사",
      currentListedName: "LIG디펜스앤에어로스페이스",
      changedAt: "2026-03-31",
      listingChangedAt: "2026-04-14",
      source: {
        label: "KIND 2026년 1분기 보고서",
        url: "https://kind.krx.co.kr/external/2026/05/15/001156/20260515002495/11013.htm",
      },
      listingSource: {
        label: "KIND 상호변경 상장 공시",
        url: "https://kind.krx.co.kr/external/2026/04/09/000841/20260409002002/68155.htm",
      },
    },
    industry: "Defense",
    tier: "conglomerate",
    logo: "🛰️",
    description: "정밀유도무기와 첨단 감시정찰 체계의 방산 전문 기업.",
    salary: {
      entry: { base: 55000000, incentive: { target: 15, max: 35, avgAmount: 12000000 } },
      junior: { base: 68000000, incentive: { target: 15, max: 35, avgAmount: 17000000 } },
      senior: { base: 89000000, incentive: { target: 15, max: 35, avgAmount: 26000000 } },
      lead: { base: 118000000, incentive: { target: 22, max: 45, avgAmount: 38000000 } },
      executive: { base: 212000000, incentive: { target: 38, max: 75, avgAmount: 85000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 45 }, vacation: { days: 20, usageRate: 85 }, remoteWork: { policy: "office", description: "판교·구미 연구소 근무" } },
    benefits: [
      { category: "financial", title: "성과급", description: "방산 수출 확대 기반 성과급", value: 18000000 },
      { category: "family", title: "자녀 학자금", description: "대학까지 학자금 지원", value: 9000000 },
    ],
    culture: { score: 8.2, keywords: ["유도무기", "R&D", "수출"], pros: ["정밀유도무기 분야 국내 선두 기술력", "방산 수출 확대에 따른 성장세", "연구개발 중심의 전문성"], cons: ["방산 특유의 강한 보안·보수 문화", "프로젝트 마감 시 높은 업무 강도"] },
    lastUpdated: "2026-05-15",
  },

  // --- ENERGY / HEAVY INDUSTRY ---
  {
    id: "doosan-enerbility",
    disclosed: {
      avgSalaryManwon: 10000,
      fiscalYear: "2025",
      avgTenureYears: 13,
      source:
        "DART 두산에너빌리티 사업보고서(2025.12) 직원 등 현황, 2026-03-20 제출",
      sourceUrl: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260320001246",
      note: "직원 6,233명(기간제 1,427명 포함), 남 1억400만원(근속 14년)/여 5,700만원(근속 6년). 원전·SMR 호황으로 2022년 7,700만원 대비 크게 올라 첫 1억원 도달. 중도퇴직자 460명 인건비 포함 기준.",
    },
    name: { ko: "두산에너빌리티", en: "Doosan Enerbility" },
    industry: "Energy",
    tier: "conglomerate",
    logo: "⚡",
    description: "원전·가스터빈·풍력을 아우르는 종합 에너지 기업.",
    salary: {
      entry: { base: 55000000, incentive: { target: 15, max: 35, avgAmount: 12000000 } },
      junior: { base: 68000000, incentive: { target: 15, max: 35, avgAmount: 16000000 } },
      senior: { base: 89000000, incentive: { target: 15, max: 35, avgAmount: 25000000 } },
      lead: { base: 116000000, incentive: { target: 20, max: 45, avgAmount: 37000000 } },
      executive: { base: 210000000, incentive: { target: 35, max: 70, avgAmount: 80000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 46 }, vacation: { days: 18, usageRate: 78 }, remoteWork: { policy: "office", description: "창원 본사 현장 근무" } },
    benefits: [
      { category: "family", title: "사택 지원", description: "창원 지역 사택 및 기숙사 제공", value: 10000000 },
      { category: "financial", title: "자녀 학자금", description: "대학까지 학자금 전액 지원", value: 10000000 },
    ],
    culture: { score: 7.8, keywords: ["원전", "가스터빈", "회복"], pros: ["원전 생태계 복원과 SMR 사업 기대감", "가스터빈 국산화 등 기술 경쟁력", "에너지 전환기 수주 확대"], cons: ["과거 구조조정에 따른 조직 보수성", "수주 산업 특유의 실적 변동성"] },
    lastUpdated: "2026-05-15",
  },
];
