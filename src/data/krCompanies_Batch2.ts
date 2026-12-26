import { CompanyProfile } from "@/types/company";

export const krCompanies_Batch2: CompanyProfile[] = [
 // --- BIO / PHARMA ---
 {
 id: "samsung-biologics",
 disclosed: {
 avgSalaryManwon: 11400,
 fiscalYear: "2025",
 avgTenureYears: 5.3,
 source:
 "MTN 머니투데이방송 2026-03-19 — 금융감독원 전자공시(DART) 2025년 사업보고서 인용 (대표·임원 제외 직원 평균 보수)",
 sourceUrl: "https://v.daum.net/v/20260319104050381",
 note: "2021년 7,900만원 대비 4년 새 44% 증가. 평균 근속 5.3년은 2025년 기준(이직률 1.9% 역대 최저, 비즈니스포스트 2026-06-01 확인).",
 },
 name: { ko: "삼성바이오로직스", en: "Samsung Biologics" },
 industry: "Bio / Pharma",
 tier: "conglomerate",
 logo: "🧬",
 description: "세계 최대 바이오 의약품 위탁생산(CMO) 기업.",
 // 2026-12-25: OPI 가 2024·2025·2026년에 모두 상한인 연봉의 50%였는데 표는 27~36%, '최대 40%'로 적혀 있어 바로잡았다. 인센티브 = 연봉의 약 59%.
 //   OPI 50%: https://biz.newdaily.co.kr/site/data/html/2024/01/31/2024013100202.amp.html · https://www.hankyung.com/article/2025070838617 ·
 //   https://www.dailymedi.com/news/news_view.php?wr_id=933534
 //   TAI(월 기본급 = 연봉의 1/20): 2024년 두 번과 2025년 상반기 100%('2023년부터 최고 수준', https://www.insight.co.kr/news/513220 · https://v.daum.net/v/20260211154826025),
 //   2025년 하반기 50%(https://www.kukinews.com/article/view/kuk202606110023) → 평균 87.5% × 2회 = 연봉의 8.75%. 2026년 지급분은 보도를 찾지 못했다(낮을 것이라는 전망만 있다).
 //   최대 60% = OPI 상한 50% + TAI 상한 100% × 2회(연봉의 10%). base 는 보도된 초임이 없어 그대로.
 //   근속 5.3년 추정이 9,475만 → 약 1억1,340만원이 되어 공시 평균 1억1,400만원과 맞는다.
 salary: {
 entry: { base: 55000000, incentive: { target: 50, max: 60, avgAmount: 32500000 } },
 junior: { base: 65000000, incentive: { target: 50, max: 60, avgAmount: 38000000 } },
 senior: { base: 85000000, incentive: { target: 50, max: 60, avgAmount: 50000000 } },
 lead: { base: 110000000, incentive: { target: 50, max: 60, avgAmount: 64500000 } },
 executive: { base: 200000000, incentive: { target: 50, max: 100, avgAmount: 100000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 45 }, vacation: { days: 20, usageRate: 85 }, remoteWork: { policy: "office", description: "송도 본사 근무 필수" } },
 benefits: [{ category: "health", title: "기숙사 지원", description: "송도 기숙사 제공", value: 6000000 }, { category: "financial", title: "복지포인트", description: "금액은 채용 공고에서 확인", value: 1000000 }],
 culture: { score: 8.0, keywords: ["성장", "글로벌", "송도"], pros: ["빠른 성장세", "높은 성과급", "깨끗한 근무 환경"], cons: ["송도 근무의 고립감", "보수적인 생산직 문화 혼재"] },
 lastUpdated: "2026-12-25",
 },
 {
 id: "celltrion",
 disclosed: {
 avgSalaryManwon: 10700,
 fiscalYear: "2025",
 source: "DART 셀트리온 사업보고서(2025.12) 직원 등 현황 합계행, 2026-03-16 제출 (1인평균급여액 107백만원, 직원 3,153명)",
 sourceUrl: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260316001415",
 note: "공시 합계행 값 — 스톡옵션 행사차익 제외 기준(포함 시 1인평균 112백만원), 직원 수에 미등기임원 포함(공시 주석). 셀트리온제약과는 별개 회사.",
 },
 name: { ko: "셀트리온", en: "Celltrion" },
 industry: "Bio / Pharma",
 tier: "conglomerate",
 logo: "💊",
 description: "대한민국 바이오 시밀러의 신화.",
 salary: {
 // max 는 보도된 최고 지급률 — 2024년분 최대 53%(2025-01-08), 2025년분 43%에 최대 50% 검토(companyPay/below05.ts). 금액과 target 은 종전 자체 추정(2026-12-27)
 entry: { base: 50000000, incentive: { target: 15, max: 53, avgAmount: 10000000 } },
 junior: { base: 60000000, incentive: { target: 15, max: 53, avgAmount: 15000000 } },
 senior: { base: 80000000, incentive: { target: 15, max: 53, avgAmount: 25000000 } },
 lead: { base: 100000000, incentive: { target: 15, max: 53, avgAmount: 35000000 } },
 executive: { base: 180000000, incentive: { target: 30, max: 60, avgAmount: 80000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 48 }, vacation: { days: 15, usageRate: 70 }, remoteWork: { policy: "office", description: "현장 중심" } },
 benefits: [{ category: "financial", title: "스톡옵션", description: "성과 우수자 대상 부여", value: 10000000 }, { category: "lifestyle", title: "구내식당", description: "삼시세끼 무료", value: 3000000 }],
 culture: { score: 7.5, keywords: ["열정", "도전", "야근"], pros: ["바이오 대표 기업", "스톡옵션 기회", "고속 성장"], cons: ["높은 업무 강도", "회장 카리스마 중심"] },
 lastUpdated: "2026-09-24",
 },

 // --- FINANCE ---
 {
 id: "kb-financial",
 name: { ko: "KB금융그룹", en: "KB Financial Group" },
 industry: "Finance",
 tier: "conglomerate",
 logo: "🏦",
 description: "대한민국 리딩 금융그룹.",
 salary: {
 entry: { base: 60000000, incentive: { target: 30, max: 50, avgAmount: 20000000 } },
 junior: { base: 80000000, incentive: { target: 30, max: 50, avgAmount: 30000000 } },
 senior: { base: 110000000, incentive: { target: 30, max: 50, avgAmount: 40000000 } },
 lead: { base: 140000000, incentive: { target: 30, max: 50, avgAmount: 50000000 } },
 executive: { base: 250000000, incentive: { target: 50, max: 100, avgAmount: 150000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 45 }, vacation: { days: 25, usageRate: 90 }, remoteWork: { policy: "office", description: "보수적, PC OFF제" } },
 benefits: [{ category: "financial", title: "복지연금", description: "개인연금 지원", value: 3000000 }, { category: "lifestyle", title: "PC OFF", description: "정시 퇴근 유도", value: 0 }],
 culture: { score: 8.7, keywords: ["안정", "최고연봉", "보수적"], pros: ["금융권의 높은 연봉", "고용 안정성", "높은 사회적 지위"], cons: ["보수적인 문화", "영업 압박"] },
 lastUpdated: "2025-11-23",
 },
 {
 id: "shinhan-financial",
 name: { ko: "신한금융지주", en: "Shinhan Financial" },
 industry: "Finance",
 tier: "conglomerate",
 logo: "🔵",
 description: "금융의 새로운 길을 여는 신한.",
 salary: {
 entry: { base: 58000000, incentive: { target: 30, max: 50, avgAmount: 18000000 } },
 junior: { base: 78000000, incentive: { target: 30, max: 50, avgAmount: 28000000 } },
 senior: { base: 108000000, incentive: { target: 30, max: 50, avgAmount: 38000000 } },
 lead: { base: 138000000, incentive: { target: 30, max: 50, avgAmount: 48000000 } },
 executive: { base: 240000000, incentive: { target: 50, max: 100, avgAmount: 140000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 45 }, vacation: { days: 20, usageRate: 85 }, remoteWork: { policy: "office", description: "영업 중심" } },
 benefits: [{ category: "health", title: "의료비", description: "본인/가족 전액", value: 2000000 }, { category: "financial", title: "학자금", description: "자녀 학자금 지원", value: 10000000 }],
 culture: { score: 8.5, keywords: ["조직력", "영업"], pros: ["높은 연봉", "탄탄한 복지", "업계 1위 경쟁"], cons: ["강한 위계질서"] },
 lastUpdated: "2025-11-23",
 },
 {
 id: "kakaobank",
 disclosed: {
 avgSalaryManwon: 12200,
 fiscalYear: "2025",
 source:
 "머니투데이 2026-03-12 '인뱅도 1억 연봉 시대' — 은행연합회 공시 '2025년 지배구조 및 보수체계 연차보고서' 기준 임직원 평균 보수",
 sourceUrl: "https://www.mt.co.kr/finance/2026/03/12/2026031215263114559",
 note: "DART 사업보고서가 아닌 은행연합회 연차보고서 공시 기준(임직원 평균 보수, 스톡옵션 행사이익 포함 여부에 따라 변동 큼). 전년 1억1,400만원. 케이뱅크 1억200만·토스뱅크 1억2,000만원과 비교 보도.",
 },
 name: { ko: "카카오뱅크", en: "Kakao Bank" },
 industry: "Fintech",
 tier: "conglomerate",
 logo: "🟡",
 description: "같지만 다른 은행. 모바일 뱅킹의 혁신.",
 salary: {
 entry: { base: 55000000, incentive: { target: 20, max: 40, avgAmount: 15000000 } },
 junior: { base: 70000000, incentive: { target: 20, max: 40, avgAmount: 20000000 } },
 senior: { base: 100000000, incentive: { target: 20, max: 40, avgAmount: 30000000 } },
 lead: { base: 140000000, incentive: { target: 20, max: 40, avgAmount: 40000000 } },
 executive: { base: 250000000, incentive: { target: 40, max: 80, avgAmount: 100000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 42 }, vacation: { days: 25, usageRate: 95 }, remoteWork: { policy: "office", description: "선택근무 1,765명(2025년)" } },
 benefits: [{ category: "financial", title: "복지포인트", description: "금액은 채용 공고에서 확인", value: 6000000 }, { category: "health", title: "안식월", description: "3년 근속 시 1개월", value: 5000000 }],
 culture: { score: 8.8, keywords: ["수평", "개발자우대", "금융+IT"], pros: ["금융권 연봉 + IT 문화", "높은 복지 포인트", "수평적 분위기"], cons: ["성장 정체 우려", "규제 산업의 한계"] },
 lastUpdated: "2025-11-23",
 },

 // --- GAME ---
 {
 id: "krafton",
 name: { ko: "크래프톤", en: "Krafton" },
 industry: "Game",
 tier: "unicorn",
 logo: "🔫",
 description: "배틀그라운드의 신화. 글로벌 게임 제작사.",
 salary: {
 entry: { base: 60000000, incentive: { target: 10, max: 50, avgAmount: 10000000 } },
 junior: { base: 75000000, incentive: { target: 10, max: 50, avgAmount: 15000000 } },
 senior: { base: 110000000, incentive: { target: 10, max: 50, avgAmount: 30000000 } },
 lead: { base: 160000000, incentive: { target: 20, max: 100, avgAmount: 60000000 } },
 executive: { base: 300000000, incentive: { target: 50, max: 200, avgAmount: 200000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 45 }, vacation: { days: 20, usageRate: 90 }, remoteWork: { policy: "office", description: "선택근무 2,118명, 재택은 2025년 11월 종료" } },
 benefits: [{ category: "lifestyle", title: "키친", description: "최고급 사내 식당/카페", value: 4000000 }, { category: "lifestyle", title: "게임비", description: "게임 구매비 지원", value: 1000000 }],
 culture: { score: 8.6, keywords: ["개발자중심", "성과주의", "배그"], pros: ["높은 연봉", "좋은 사옥 시설", "개발자 대우"], cons: ["프로젝트별 고용 불안", "배그 의존도 높음"] },
 lastUpdated: "2025-11-23",
 },
 {
 id: "ncsoft",
 name: { ko: "엔씨소프트", en: "NCSOFT" },
 industry: "Game",
 tier: "conglomerate",
 logo: "⚔️",
 description: "현 엔씨. '리니지' 중심의 게임사.",
 // 2026-12-25: 다른 두 회사와 똑같던 기본급 추정치를 이 회사 보도로 바꿨다.
 //   신입 5,500만원 = 개발직 시작 연봉(뉴시스 2021-03-11 https://mobile.newsis.com/view/NISX20210311_0001367624), 2025년 공채도 5,500만원 보장(헤럴드경제 2025-10-03 https://biz.heraldcorp.com/article/10589089).
 //   6~10년차 8,300만원 = 직원 1인당 평균 기본급. 2026년 기본급 재원을 3.77%, 1인 평균 300만원 올리기로 했으므로 인상 전 약 7,960만원,
 //   인상 뒤 약 8,260만원이다(머니투데이방송 2026-04-23 https://news.mtn.co.kr/news-detail/2026042315424183816). 평균 근속은 7.5년이다.
 //   3~5년차와 11~15년차 기본급은 이 두 값의 한 해 증가폭(약 430만원)으로 이었다. 인센티브는 지급률 보도가 없어 그대로 둔다.
 salary: {
 entry: { base: 55000000, incentive: { target: 10, max: 30, avgAmount: 10000000 } },
 junior: { base: 66000000, incentive: { target: 10, max: 30, avgAmount: 15000000 } },
 senior: { base: 83000000, incentive: { target: 10, max: 30, avgAmount: 25000000 } },
 lead: { base: 105000000, incentive: { target: 15, max: 50, avgAmount: 40000000 } },
 executive: { base: 250000000, incentive: { target: 30, max: 100, avgAmount: 100000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 42 }, vacation: { days: 25, usageRate: 90 }, remoteWork: { policy: "office", description: "판교 출근" } },
 benefits: [{ category: "financial", title: "복지카드", description: "금액은 채용 공고에서 확인", value: 2500000 }, { category: "health", title: "메디컬센터", description: "사내 병원", value: 1000000 }],
 culture: { score: 8.2, keywords: ["기술", "안정", "대기업"], pros: ["게임업계의 삼성 (안정성)", "좋은 복지", "판교의 랜드마크"], cons: ["보수적인 문화", "최근 실적 부진"] },
 lastUpdated: "2026-12-25",
 },

 // --- TELCO ---
 {
 id: "skt",
 disclosed: {
 avgSalaryManwon: 16300,
 fiscalYear: "2025",
 avgTenureYears: 13.7,
 source:
 "DART SK텔레콤 사업보고서(2025.12) 직원 등 현황, 2026-03-18 제출 (글로벌이코노믹 2026-03-25 보도 교차 확인)",
 sourceUrl: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260318000532",
 note: "직원 5,316명, 연간 급여총액 8,645억원. 통신 3사 중 최고.",
 },
 name: { ko: "SK텔레콤", en: "SK Telecom" },
 industry: "Telco / AI",
 tier: "conglomerate",
 logo: "📡",
 description: "대한민국 1등 통신사를 넘어 AI Company로.",
 incentiveCard: { sub: "연봉 대비 추정" }, // 회사가 밝힌 상한이나 지급률 보도를 찾지 못했다(2026-12-25)
 salary: {
 entry: { base: 58000000, incentive: { target: 40, max: 60, avgAmount: 25000000 } },
 junior: { base: 75000000, incentive: { target: 40, max: 60, avgAmount: 35000000 } },
 senior: { base: 105000000, incentive: { target: 40, max: 60, avgAmount: 45000000 } },
 lead: { base: 140000000, incentive: { target: 40, max: 60, avgAmount: 60000000 } },
 // 임원 합계 6억2,900만원 = 2025년 사업보고서 미등기임원 1인평균(96명, rcpNo=20260318000532). 기본급은 추정, 나머지를 성과급 칸에 둔다(2026-12-25 두 번째 확인 — 삼성전자만 공시값이라 두 회사 순서가 뒤집혀 있었다)
 executive: { base: 250000000, incentive: { target: 50, max: 100, avgAmount: 379000000 } },
 },
 // 직급별 연봉 — 사업보고서 공시(글로벌이코노믹 2026-03·SR타임스)·헤럴드경제 2024-09(초봉)·
 // DART 2026-03(임원) 기반. 추정 창작 금지.
 careerLevels: [
 {
 group: "직급 없이 모두 ‘님’ (직급체계 폐지)",
 promotionNote:
 // 매일경제 2006-10-17 https://www.mk.co.kr/news/all/4164576 . 종전의 '2019년 8월 직급체계 완전 폐지'는 SK그룹 임원 직급(상무·전무·부사장) 통합을 잘못 옮긴 것이다
 // (이데일리 2022-01-17 https://www.edaily.co.kr/News/Read?newsId=01203766632198704&mediaCodeNo=257).
 // 2018년 1월 11일부터 '님': 헤럴드경제 2018-01-12 https://v.daum.net/v/20180112101548700
 "SK텔레콤은 2006년 사원~부장 직위를 없앴고(매일경제 2006-10) 2018년 1월부터 서로 '님'으로 부릅니다(헤럴드경제 2018-01). 그래서 직급별 연봉표가 없습니다. 아래는 공시·보도 기준 구간별 수치입니다.",
 steps: [
 {
 label: "신입 (대졸 초임)",
 description:
 // 헤럴드경제 2024-09-28 https://biz.heraldcorp.com/article/3480995 — 월 2회 금요일 휴무, 연차 15일이면 '연 39일'(종전 '연 54일'은 기사에 없다)
 "1년차. 신입 초봉 6,000만원대 — 헤럴드경제 2024-09 보도(기본급/성과급 구분 미상). 월 2회 금요일 휴무에 연차 15일을 더해 연 39일 휴무 보도",
 totalManwon: 6000,
 },
 {
 label: "전 직원 평균",
 description:
 "평균 근속 13.7년. 2025년 사업보고서(2026-03 공시) 기준 직원 5,316명 1인 평균 급여 1억6,300만원 — 이통3사 1위(글로벌이코노믹 2026-03). 2024년 기준 1억6,100만원(SR타임스). 2025년 상반기에만 평균 9,200만원 지급 보도(헤럴드경제 2025-08)",
 totalManwon: 16300,
 },
 {
 label: "임원 (미등기)",
 description:
 // 2024년 사업보고서(rcpNo=20250317000684) 113명 5억7,900만원. 종전 '5억1,800만원(91명)'은 2023년 값(rcpNo=20240318000570)이었다
 "2025년 사업보고서 기준 미등기임원 1인 평균 6억2,900만원(DART 2026-03). 2024년 기준 5억7,900만원(113명)",
 totalManwon: 62900,
 },
 ],
 },
 ],
 // 2025년 사업보고서 유연근무 현황: 직원 5,316명 중 원격근무 4,674명·선택근무 4,803명. 거점 오피스 '스피어'의 외부 공간 세 곳은 2024년 말 사옥 안으로 옮겼다
 // (이데일리 2024-11-27 https://www.edaily.co.kr/News/Read?newsId=03302966639089984&mediaCodeNo=257)
 workLife: { weeklyHours: { contract: 40, real: 40 }, vacation: { days: 15, usageRate: 95 }, remoteWork: { policy: "hybrid", description: "재택 4,674명·선택근무 4,803명(2025년)" } },
 // 복지: 회사 채용 홈페이지 복리후생 안내 https://careers.sktelecom.com/skEnjoy/support . 종전 '통신비 전액·복지포인트 연 300만원'은 근거가 없어 뺐다(2026-12-25)
 benefits: [{ category: "lifestyle", title: "Focus Day", description: "매달 둘째·넷째 금요일" }, { category: "family", title: "자녀 학자금", description: "유치원부터 대학교까지" }],
 culture: { score: 9.2, keywords: ["통신", "AI", "유연근무"], pros: ["통신 3사 중 평균 급여 1위", "근속 5년마다 휴가", "매달 통신비 지원"], cons: ["50대 이상 특별퇴직", "줄어든 신규 채용"] },
 lastUpdated: "2026-12-25",
 },
 {
 id: "kt",
 disclosed: {
 avgSalaryManwon: 11800,
 fiscalYear: "2025",
 avgTenureYears: 19.3,
 source:
 "DART 케이티 사업보고서(2025.12) 직원 현황, 2026-03-23 제출 (글로벌이코노믹 2026-03-25 보도 교차 확인)",
 sourceUrl: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260323001553",
 note: "직원 1만4,701명(무기계약 14,121명 + 기간제 580명, 기간제에 미등기임원 포함). 전년 대비 +7.27%.",
 },
 name: { ko: "KT", en: "KT" },
 industry: "Telco / AI",
 tier: "conglomerate",
 logo: "🌐",
 description: "대한민국 통신 네트워크의 근간.",
 incentiveCard: { sub: "연봉 대비 추정" }, // 이익 배분 성과급은 전 직원 균등(이투데이 2026-05-25, companyPay/part06) — 직급별 비율은 자체 추정
 salary: {
 // 2026-12-25 두 번째 확인: 신입 기본급은 노사가 합의한 초봉(2022년 4,840만 → 2023년 5,400만 → 2024년 6,000만원대, 헤럴드경제 2022-11-15 · 뉴스포스트 2025-09-05
 //   https://cp.news.search.daum.net/p/167702434), 성과급은 직급과 관계없이 같은 금액이라 네 구간 모두 약 1,000만원(2025년 1차 957만원, 조선일보 2025-12-01
 //   https://v.daum.net/v/20251201105100748). 3~15년차 총액은 종전 추정 그대로다.
 entry: { base: 60000000, incentive: { target: 17, max: 20, avgAmount: 10000000 } },
 junior: { base: 67000000, incentive: { target: 15, max: 20, avgAmount: 10000000 } },
 senior: { base: 95000000, incentive: { target: 11, max: 20, avgAmount: 10000000 } },
 lead: { base: 130000000, incentive: { target: 8, max: 20, avgAmount: 10000000 } },
 // 임원 합계 4억2,800만원 = 2025년 사업보고서 미등기임원 1인평균(94명, rcpNo=20260323001553). 기본급은 추정, 나머지를 성과급 칸에 둔다(2026-12-25 두 번째 확인 — 삼성전자만 공시값이라 두 회사 순서가 뒤집혀 있었다)
 executive: { base: 200000000, incentive: { target: 30, max: 60, avgAmount: 228000000 } },
 },
 // 2025년 사업보고서 유연근무 현황(하루라도 쓴 사람): 직원 1만4,701명 중 원격근무 7,785명·선택근무 9,854명
 workLife: { weeklyHours: { contract: 40, real: 40 }, vacation: { days: 15, usageRate: 85 }, remoteWork: { policy: "hybrid", description: "재택 7,785명·선택근무 9,854명(2025년)" } },
 // 복지(2026-12-25 다시 확인, 종전 '학자금 전액·연 1,000만원 가치'는 근거가 없다): 대학생 자녀 학자금 약 75% 전자신문 2018-05-31 https://www.etnews.com/20180531000418 ·
 // 통신비 이데일리 2026-10-19 https://www.edaily.co.kr/News/Read?newsId=03483366645614560&mediaCodeNo=257 · 출산 대출 이투데이 2025-01-17 https://www.etoday.co.kr/news/view/2438650
 // KT 는 2002년 민영화한 회사라 '공기업'을 뺐다. 직원 수 1만9,737명(2023) → 1만4,701명(2025)은 두 해 사업보고서.
 benefits: [{ category: "family", title: "자녀 학자금", description: "대학생 자녀 약 75%(2018년 합의)" }, { category: "lifestyle", title: "통신비", description: "요금·단말기 월 최대 16만원" }],
 culture: { score: 8.0, keywords: ["통신", "AI", "클라우드"], pros: ["평균 근속 19.3년", "영업이익 10% 성과급", "출산 때 최대 1억원 대출(연 1%)"], cons: ["직원 수 감소(2년 새 5,036명)", "성과급은 영업이익 1조원 넘어야"] },
 lastUpdated: "2026-12-25",
 },

 // --- TECH / PLATFORM ---
 {
 id: "woowabros",
 name: { ko: "우아한형제들 (배민)", en: "Woowa Bros" },
 industry: "Platform",
 tier: "unicorn",
 logo: "🛵",
 description: "배달의민족. 문앞으로 배달되는 일상의 행복.",
 salary: {
 entry: { base: 55000000, incentive: { target: 10, max: 20, avgAmount: 5000000 } },
 junior: { base: 70000000, incentive: { target: 10, max: 20, avgAmount: 8000000 } },
 senior: { base: 100000000, incentive: { target: 10, max: 20, avgAmount: 15000000 } },
 lead: { base: 140000000, incentive: { target: 15, max: 30, avgAmount: 30000000 } },
 executive: { base: 250000000, incentive: { target: 30, max: 60, avgAmount: 80000000 } },
 },
 workLife: { weeklyHours: { contract: 32, real: 35 }, vacation: { days: 20, usageRate: 95 }, remoteWork: { policy: "hybrid", description: "출근·재택 병행" } },
 benefits: [{ category: "lifestyle", title: "주 32시간", description: "월요일 오후 1시 출근", value: 5000000 }, { category: "lifestyle", title: "배민 포인트", description: "금액은 채용 공고에서 확인", value: 2000000 }],
 culture: { score: 9.0, keywords: ["재택", "주32시간", "잡담"], pros: ["주 32시간 근무", "재택 병행 근무", "유머러스한 문화"], cons: ["독일 모기업(DH) 인수 후 변화", "성장 둔화"] },
 lastUpdated: "2025-11-23",
 },
 {
 id: "yanolja",
 name: { ko: "야놀자", en: "Yanolja" },
 industry: "Platform",
 tier: "unicorn",
 logo: "✈️",
 description: "글로벌 여가 슈퍼앱.",
 salary: {
 entry: { base: 50000000, incentive: { target: 10, max: 20, avgAmount: 5000000 } },
 junior: { base: 65000000, incentive: { target: 10, max: 20, avgAmount: 8000000 } },
 senior: { base: 95000000, incentive: { target: 10, max: 20, avgAmount: 15000000 } },
 lead: { base: 130000000, incentive: { target: 15, max: 30, avgAmount: 25000000 } },
 executive: { base: 220000000, incentive: { target: 30, max: 60, avgAmount: 60000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 42 }, vacation: { days: 20, usageRate: 90 }, remoteWork: { policy: "hybrid", description: "야놀자 본사 204명 중 재택 202명(2025년)" } },
 benefits: [{ category: "lifestyle", title: "야놀자 포인트", description: "금액은 채용 공고에서 확인", value: 1000000 }, { category: "growth", title: "교육비", description: "무제한", value: 2000000 }],
 culture: { score: 8.3, keywords: ["재택", "여행", "성장"], pros: ["일부 원격 근무", "여행 관련 복지", "나스닥 상장 기대감"], cons: ["잦은 조직 개편", "업무 강도 높음"] },
 lastUpdated: "2025-11-23",
 },

 // --- CONGLOMERATE / MANUFACTURING ---
 {
 id: "lgelectronics",
 disclosed: {
 avgSalaryManwon: 11700,
 fiscalYear: "2025",
 avgTenureYears: 13.8,
 source:
 "DART LG전자 [기재정정] 사업보고서(2025.12), 2026-07-06 접수 최신본 (비즈니스포스트 2026-03 보도 교차 확인)",
 sourceUrl: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260706000276",
 note: "직원 3만4,144명, 연간 급여총액 4조1,366억원(평균 인원 3만5,251명 기준 산출). 2024년(1억1,700만원)과 동일 수준.",
 },
 name: { ko: "LG전자", en: "LG Electronics" },
 industry: "Consumer Electronics",
 tier: "conglomerate",
 logo: "📺",
 description: "가전은 LG. 글로벌 가전 및 전장 기업.",
 // 2026-12-25: 신입 base 를 2025년 노사 합의 대졸 초임 5,300만원(아래 careerLevels 와 같은 값)으로, 인센티브를 2024~2026년에 지급된
 // 경영성과급 평균(연봉의 약 17%)으로 맞췄다. 기본급은 연봉의 1/20 이다(아주경제 2024-01-26).
 //   2024년: H&A 445~665% · VS 455% · HE 200~300% · BS 135~185% https://www.ajunews.com/view/20240126173813580
 //   2025년: VS 510% · H&A 170~470% · HE 80~140% · BS 50% https://www.inews24.com/view/1808067
 //   2026년: VS 539% · HS 200~320% · ES 215~445% · MS 47% https://biz.sbs.co.kr/amp/article/20000288706
 //   사업본부 네 곳의 인원(2025 사업보고서)으로 가중하면 약 450% · 300% · 255%, 평균 335% ÷ 20 = 16.8%. 본사 소속 1만2,382명의 지급률은 보도가 없어 뺐다.
 salary: {
 entry: { base: 53000000, incentive: { target: 20, max: 36, avgAmount: 9000000 } },
 junior: { base: 65000000, incentive: { target: 20, max: 36, avgAmount: 11000000 } },
 senior: { base: 88000000, incentive: { target: 20, max: 36, avgAmount: 15000000 } },
 lead: { base: 115000000, incentive: { target: 20, max: 36, avgAmount: 20000000 } },
 // 임원 합계 5억1,000만원 = 2025년 사업보고서 미등기임원 1인평균(298명, rcpNo=20260706000276). 기본급은 추정, 나머지를 성과급 칸에 둔다(2026-12-25 두 번째 확인 — 삼성전자만 공시값이라 두 회사 순서가 뒤집혀 있었다)
 executive: { base: 220000000, incentive: { target: 40, max: 80, avgAmount: 290000000 } },
 },
 // 최고 지급률: 2021년분(2022년 2월 지급) TV사업부 710% = 연봉의 35.5%(전자신문 2022-02-11 https://www.etnews.com/20220211000128). 종전 max 40 은 근거가 없었다(2026-12-25).
 incentiveCard: { sub: "2021년분 지급 기준" },
 // 직급별 초임 — 2025년 노사 합의 보도(조세금융신문·뉴스핌·아시아경제 2025-03-12) 기반. 추정 창작 금지.
 careerLevels: [
 {
 group: "사원-선임-책임 3단계 (2025년 노사 합의 초임)",
 promotionNote:
 "직급 체계는 2017년부터 사원-선임-책임 3단계(P1/P2/P3, 아시아경제 2017-04). 2025년 노사 합의로 평균 임금인상률 4.3%, 직급별 초임 100만원 인상(3월 급여 소급 적용). 아래는 초임 기본급 기준 — 직급 내 연차·고과 인상분 미포함이라 실제 재직자 연봉은 이보다 높음. 성과급은 사업본부별로 달라 별도(전사 공통 보도값 없음). 직전 추이: 2024년 신입 5,200만원(한국경제 2024-04), 2023년 5,100만원(핀포인트뉴스 2023-03).",
 steps: [
 {
 label: "사원 (P1)",
 description:
 "1~4년차. 2025년 노사 합의 대졸 신입 초임 5,300만원(조세금융신문·뉴스핌·아시아경제 2025-03-12)",
 baseManwon: 5300,
 },
 {
 label: "선임 (P2)",
 description:
 "5~8년차. 2025년 선임 초임 6,200만원(조세금융신문 2025-03-12, 종전 대비 100만원 인상). 진급 연한(사원 4년 후 선임)은 LG그룹 공통 체계 기준",
 baseManwon: 6200,
 },
 {
 label: "책임 (P3)",
 description:
 "9년차 이상. 2025년 책임 초임 7,750만원(조세금융신문 2025-03-12). 초임 기준 — 책임 내 연차·고과·장기성과 인상분 미포함이라 실제 책임급 재직자 연봉은 이보다 높음",
 baseManwon: 7750,
 },
 ],
 },
 ],
 // 유연근무 현황: 시차출퇴근·선택근무 25,500명(2025) → 25,026명(2026년 6월), 원격근무 2,659명 → 475명 — 2025 사업보고서(정정)·2026 반기보고서(rcpNo=20260814001997)
 workLife: { weeklyHours: { contract: 40, real: 45 }, vacation: { days: 15, usageRate: 85 }, remoteWork: { policy: "office", description: "선택근무 25,500명(2025년)" } },
 // 난임휴직 최장 6개월: 파이낸셜뉴스 2026-04-01 https://www.fnnews.com/news/202604011834282163 · 난임치료 휴가 6일 유급: 이데일리 2024-04-26 newsId=02555126638860056 ·
 // 육아휴직 사용률: 2025 사업보고서. 종전 '가전 할인 연 300만원·복지포인트 연 100만원'은 근거가 없어 뺐다(2026-12-25). TV(MS)사업본부 인원 5,817명(2025년 6월) → 5,259명(2026년 6월): 전자신문 2026-08-26 https://www.etnews.com/20260826000198
 benefits: [{ category: "family", title: "난임 지원", description: "유급휴가 6일, 휴직 최장 6개월" }, { category: "family", title: "육아휴직", description: "2025년 사용률 여성 98.1%·남성 15.2%" }],
 culture: { score: 8.1, keywords: ["가전", "TV", "전장"], pros: ["평균 근속 13.8년", "정년 후 재고용(2027년)", "난임·육아 지원"], cons: ["본부별 성과급 격차", "TV사업본부 인원 감소"] },
 lastUpdated: "2026-12-25",
 },
 // 2026-08-30 중복 정본화: krCompanies_Batch15의 posco-holdings(동일 회사)를 이 항목으로
 // 병합·제거 — 급여·워라밸·복지는 posco-holdings의 최신값(2026-05-18), 격주 4일제는 유지.
 // 업종은 벤치마크 연속성 위해 Steel / Materials 유지. /salary-db/posco-holdings → /salary-db/posco 308
 {
 id: "posco",
 name: { ko: "포스코홀딩스", en: "POSCO Holdings" },
 industry: "Steel / Materials",
 tier: "conglomerate",
 logo: "🏭",
 description: "철강·이차전지소재·리튬을 아우르는 포스코그룹 지주사. 친환경 미래소재를 이끄는 대표 기업.",
 salary: {
 entry: { base: 56000000, incentive: { target: 22, max: 45, avgAmount: 16000000 } },
 junior: { base: 69000000, incentive: { target: 22, max: 45, avgAmount: 21000000 } },
 senior: { base: 92000000, incentive: { target: 22, max: 45, avgAmount: 33000000 } },
 lead: { base: 122000000, incentive: { target: 22, max: 45, avgAmount: 46000000 } },
 executive: { base: 220000000, incentive: { target: 38, max: 75, avgAmount: 92000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 43 }, vacation: { days: 20, usageRate: 85 }, remoteWork: { policy: "office", description: "선택근무 490명·재택 8명(2025년)" } },
 benefits: [{ category: "lifestyle", title: "격주 4일제", description: "2주 단위 금요일 휴무", value: 3000000 }, { category: "financial", title: "성과 인센티브(PI/PS)", description: "그룹 실적 연동 성과급", value: 16000000 }, { category: "family", title: "자녀 학자금", description: "고교·대학 등록금 전액 지원", value: 13000000 }, { category: "lifestyle", title: "복지포인트", description: "금액은 채용 공고에서 확인", value: 2000000 }],
 culture: { score: 8.4, keywords: ["제철보국", "지주사", "변화"], pros: ["격주 4일제 도입 등 변화 시도", "철강·이차전지소재 미래 사업을 함께 경험", "자녀 학자금·복지 제도"], cons: ["전통 제조업 그룹 특유의 보수적 조직 문화", "철강 경기 변동에 따른 실적 사이클", "서울·포항 순환 근무 가능성"] },
 lastUpdated: "2026-05-18",
 },
 {
 id: "cjcheiljedang",
 name: { ko: "CJ제일제당", en: "CJ CheilJedang" },
 industry: "Food / Bio",
 tier: "conglomerate",
 logo: "🥟",
 description: "비비고, 햇반. 글로벌 식문화 라이프스타일 기업.",
 salary: {
 entry: { base: 50000000, incentive: { target: 15, max: 30, avgAmount: 8000000 } },
 junior: { base: 62000000, incentive: { target: 15, max: 30, avgAmount: 12000000 } },
 senior: { base: 82000000, incentive: { target: 15, max: 30, avgAmount: 20000000 } },
 lead: { base: 110000000, incentive: { target: 15, max: 30, avgAmount: 30000000 } },
 executive: { base: 200000000, incentive: { target: 30, max: 60, avgAmount: 70000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 45 }, vacation: { days: 20, usageRate: 90 }, remoteWork: { policy: "office", description: "선택근무 4,366명·시차출퇴근 1,857명(2025년)" } },
 benefits: [{ category: "lifestyle", title: "CJ 40% 할인", description: "올리브영, 빕스 등 계열사 할인", value: 3000000 }, { category: "lifestyle", title: "크리에이티브 위크", description: "연 2주 휴가 권장", value: 0 }],
 culture: { score: 8.5, keywords: ["문화", "님호칭", "트렌디"], pros: ["CJ 계열사 할인 혜택 (올리브영 등)", "수평적 님 호칭 문화", "깔끔한 사옥"], cons: ["업무 강도 높음", "박한 연봉 인상률"] },
 lastUpdated: "2025-11-23",
 },
 {
 id: "amorepacific",
 name: { ko: "아모레퍼시픽", en: "AmorePacific" },
 industry: "Cosmetics",
 tier: "conglomerate",
 logo: "💄",
 description: "Asian Beauty Creator. 설화수, 헤라, 라네즈.",
 salary: {
 entry: { base: 48000000, incentive: { target: 10, max: 20, avgAmount: 5000000 } },
 junior: { base: 58000000, incentive: { target: 10, max: 20, avgAmount: 8000000 } },
 senior: { base: 78000000, incentive: { target: 10, max: 20, avgAmount: 15000000 } },
 lead: { base: 100000000, incentive: { target: 10, max: 20, avgAmount: 25000000 } },
 executive: { base: 180000000, incentive: { target: 20, max: 40, avgAmount: 50000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 40 }, vacation: { days: 20, usageRate: 90 }, remoteWork: { policy: "hybrid", description: "재택 1,383명·선택근무 2,715명(2025년)" } },
 benefits: [{ category: "lifestyle", title: "화장품 할인", description: "자사 제품 50% 할인", value: 2000000 }, { category: "health", title: "AP-Severance", description: "사내 병원", value: 1000000 }],
 culture: { score: 8.6, keywords: ["뷰티", "용산"], pros: ["용산 신사옥의 쾌적함", "화장품 할인", "여성 친화적 복지"], cons: ["중국 시장 부진으로 인한 위기감", "보수적인 임원진"] },
 lastUpdated: "2025-11-23",
 },
];
