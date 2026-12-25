import { CompanyProfile } from "@/types/company";

export const krCompanies_Batch3: CompanyProfile[] = [
 // --- ENERGY / CHEMICAL ---
 {
 id: "sk-innovation",
 disclosed: {
 avgSalaryManwon: 14600,
 fiscalYear: "2025",
 avgTenureYears: 10.9,
 source:
 "DART SK이노베이션 사업보고서(2025.12) 직원 등 현황, 2026-03-16 제출",
 sourceUrl: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260316000827",
 note: "직원 2,064명(SK E&S CIC 포함, 2024-11 합병 반영). 지주부문 소수 정예 구조라 평균이 높은 편.",
 },
 name: { ko: "SK이노베이션", en: "SK Innovation" },
 industry: "Energy / Chemical",
 tier: "conglomerate",
 logo: "⛽",
 description:
 "SK그룹 정유·화학·배터리·LNG 사업의 중간 지주회사. 기본급과 성과급이 모두 높은 편이고 성과급은 정유 업황에 따라 크게 변동. 신입은 성과급 포함 약 8,300만원(추정).",
 salary: {
 entry: { base: 58000000, incentive: { target: 30, max: 50, avgAmount: 25000000 } },
 junior: { base: 72000000, incentive: { target: 30, max: 50, avgAmount: 35000000 } },
 senior: { base: 95000000, incentive: { target: 30, max: 50, avgAmount: 45000000 } },
 lead: { base: 130000000, incentive: { target: 30, max: 50, avgAmount: 60000000 } },
 executive: { base: 240000000, incentive: { target: 50, max: 100, avgAmount: 150000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 42 }, vacation: { days: 20, usageRate: 90 }, remoteWork: { policy: "office", description: "선택근무 1,693명·시차출퇴근 283명(2025년)" } },
 benefits: [{ category: "financial", title: "학자금", description: "자녀 학자금 전액", value: 10000000 }, { category: "lifestyle", title: "SK 패밀리 카드", description: "주유 할인 등", value: 2000000 }],
 culture: { score: 8.8, keywords: ["성과급", "기름집", "워라밸"], pros: ["전통의 고연봉 (기름집)", "높은 성과급 기대", "SK 특유의 유연함"], cons: ["정유 업황에 따른 성과급 변동", "배터리 사업 재편 부담"] },
 lastUpdated: "2025-11-23",
 },
 {
 id: "s-oil",
 disclosed: {
 avgSalaryManwon: 13865,
 fiscalYear: "2025",
 avgTenureYears: 17.4,
 source: "DART S-OIL 사업보고서(2025.12) 직원 등 현황 합계행, 2026-03-20 제출 (1인평균급여액 138,652천원, 평균 근속 17.4년)",
 sourceUrl: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260320000559",
 note: "공시 원문 합계행 값(약 1억3,865만원, 직원 3,537명). 1인평균은 월별 급여총액÷월 평균 근무인원의 합으로 산정한 회사 공시값(공시 주석).",
 },
 name: { ko: "S-OIL", en: "S-OIL" },
 industry: "Energy",
 tier: "conglomerate",
 logo: "🛢️",
 description: "좋은 기름이니까. 아람코 자회사.",
 salary: {
 entry: { base: 60000000, incentive: { target: 30, max: 60, avgAmount: 30000000 } },
 junior: { base: 75000000, incentive: { target: 30, max: 60, avgAmount: 40000000 } },
 senior: { base: 100000000, incentive: { target: 30, max: 60, avgAmount: 50000000 } },
 lead: { base: 140000000, incentive: { target: 30, max: 60, avgAmount: 70000000 } },
 executive: { base: 250000000, incentive: { target: 50, max: 100, avgAmount: 150000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 40 }, vacation: { days: 25, usageRate: 95 }, remoteWork: { policy: "office", description: "PC OFF 철저" } },
 benefits: [{ category: "lifestyle", title: "여름 휴가비", description: "휴가비 별도 지급", value: 2000000 }, { category: "health", title: "의료비", description: "본인/가족 실비", value: 3000000 }],
 culture: { score: 9.3, keywords: ["장기근속", "워라밸", "고연봉"], pros: ["억대 공시 평균 연봉", "높은 기본급 + 성과급", "칼퇴 문화"], cons: ["수직적인 문화 존재", "울산 근무 가능성"] },
 lastUpdated: "2026-09-24",
 },
 {
 id: "gs-caltex",
 name: { ko: "GS칼텍스", en: "GS Caltex" },
 industry: "Energy",
 tier: "conglomerate",
 logo: "⛽",
 description: "Energy for sustainable life.",
 salary: {
 entry: { base: 58000000, incentive: { target: 30, max: 50, avgAmount: 25000000 } },
 junior: { base: 72000000, incentive: { target: 30, max: 50, avgAmount: 35000000 } },
 senior: { base: 95000000, incentive: { target: 30, max: 50, avgAmount: 45000000 } },
 lead: { base: 130000000, incentive: { target: 30, max: 50, avgAmount: 60000000 } },
 executive: { base: 240000000, incentive: { target: 50, max: 100, avgAmount: 150000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 42 }, vacation: { days: 20, usageRate: 90 }, remoteWork: { policy: "office", description: "시차출퇴근 1,412명(2025년)" } },
 benefits: [{ category: "financial", title: "학자금", description: "자녀 학자금 전액", value: 10000000 }, { category: "lifestyle", title: "복지포인트", description: "금액은 채용 공고에서 확인", value: 2000000 }],
 culture: { score: 9.0, keywords: ["기름집", "안정", "복지"], pros: ["정유사의 탄탄한 연봉", "안정적인 고용", "좋은 복지"], cons: ["보수적인 문화", "산업 변화 대응 필요"] },
 lastUpdated: "2025-11-23",
 },

 // --- RETAIL / SHOPPING ---
 {
 id: "shinsegae",
 name: { ko: "신세계", en: "Shinsegae" },
 industry: "Retail",
 tier: "conglomerate",
 logo: "🛍️",
 description: "대한민국 유통의 역사이자 미래.",
 salary: {
 entry: { base: 50000000, incentive: { target: 10, max: 20, avgAmount: 8000000 } },
 junior: { base: 60000000, incentive: { target: 10, max: 20, avgAmount: 10000000 } },
 senior: { base: 80000000, incentive: { target: 10, max: 20, avgAmount: 15000000 } },
 lead: { base: 100000000, incentive: { target: 10, max: 20, avgAmount: 20000000 } },
 executive: { base: 180000000, incentive: { target: 20, max: 40, avgAmount: 50000000 } },
 },
 workLife: { weeklyHours: { contract: 35, real: 40 }, vacation: { days: 20, usageRate: 80 }, remoteWork: { policy: "office", description: "현장 중시" } },
 benefits: [{ category: "lifestyle", title: "신세계 할인", description: "백화점/이마트 할인", value: 3000000 }, { category: "lifestyle", title: "주 35시간", description: "9-5 근무제", value: 5000000 }],
 culture: { score: 8.2, keywords: ["주35시간", "유통", "여초"], pros: ["주 35시간 근무 (워라밸)", "계열사 할인 혜택", "깔끔한 근무 환경"], cons: ["유통업 특유의 보수성", "낮은 연봉 인상률"] },
 lastUpdated: "2025-11-23",
 },
 {
 id: "lotte-shopping",
 name: { ko: "롯데쇼핑", en: "Lotte Shopping" },
 industry: "Retail",
 tier: "conglomerate",
 logo: "🏬",
 description: "언제나 고객과 함께하는 롯데.",
 salary: {
 entry: { base: 48000000, incentive: { target: 10, max: 20, avgAmount: 5000000 } },
 junior: { base: 58000000, incentive: { target: 10, max: 20, avgAmount: 8000000 } },
 senior: { base: 75000000, incentive: { target: 10, max: 20, avgAmount: 12000000 } },
 lead: { base: 95000000, incentive: { target: 10, max: 20, avgAmount: 18000000 } },
 executive: { base: 160000000, incentive: { target: 20, max: 40, avgAmount: 40000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 45 }, vacation: { days: 20, usageRate: 75 }, remoteWork: { policy: "office", description: "현장 근무" } },
 benefits: [{ category: "lifestyle", title: "롯데 할인", description: "계열사 할인", value: 2000000 }, { category: "family", title: "육아휴직", description: "남성 육아휴직 의무화", value: 5000000 }],
 culture: { score: 7.8, keywords: ["보수적", "유통", "안정"], pros: ["남성 육아휴직 선도", "다양한 계열사 할인", "안정성"], cons: ["매우 보수적인 문화", "짠 연봉", "수직적 위계"] },
 lastUpdated: "2025-11-23",
 },

 // --- CONSTRUCTION / HEAVY ---
 {
 // 2026-12-25 확인 — 2026년 시공능력평가 2위: https://mobile.newsis.com/view/NISX20260730_0003729283
 id: "hyundai-enc",
 name: { ko: "현대건설", en: "Hyundai E&C" },
 industry: "Construction",
 tier: "conglomerate",
 logo: "🏗️",
 description: "2026년 시공능력평가 2위. 공시 평균 연봉 1억 1,200만원.",
 // 2026-12-25: 인센티브(연봉의 18~27%)를 보도된 지급률에 맞춰 낮췄다. 2026년은 기본급의 7.8%(전 직군 평균)+격려금 150만원
 //   https://edaily.co.kr/News/Read?mediaCodeNo=257&newsId=05530086645421368 · 2024년은 회사 관계자가 '예년에는 연봉의 15~18%, 올해도 비슷한 수준'이라고 했다
 //   https://www.youthdaily.co.kr/news/article.html?no=146907 · 별도 기준 적자였던 2024년 실적분(2025년 지급)은 보도를 찾지 못해 두 해를 평균했다(12.2%+75만원).
 //   base 는 그대로. 근속 13.8년 추정이 1억4,300만 → 1억2,600만원이 되어 공시 평균 1억1,200만원에 가까워졌다.
 //   리드 1억2,400만원은 회사가 밝힌 2025년 관리직(책임매니저) 평균 남 1억2,922만·여 1억766만원 사이다(2026 지속가능경영보고서 146쪽). 임원 합계 3억4,800만원 = 2025년 사업보고서 미등기임원 1인평균(76명).
 //   https://kind.krx.co.kr/external/2026/07/31/000534/20260729002750/2026_HDEC_Sustainability_Report_K.pdf
 salary: {
 entry: { base: 55000000, incentive: { target: 15, max: 30, avgAmount: 7500000 } },
 junior: { base: 68000000, incentive: { target: 15, max: 30, avgAmount: 9000000 } },
 senior: { base: 88000000, incentive: { target: 15, max: 30, avgAmount: 11500000 } },
 lead: { base: 110000000, incentive: { target: 15, max: 30, avgAmount: 14000000 } },
 executive: { base: 200000000, incentive: { target: 60, max: 80, avgAmount: 148000000 } },
 },
 incentiveCard: { sub: "연봉 대비 추정" }, // 회사가 밝힌 상한이 아니라 보도된 지급에서 셈한 추정이다(2026-12-25)
 // 근무·복지: 같은 보고서 101~102쪽(본인·배우자 검진, 격주 금요일 단축근무), 차량 할인은 아시아타임즈 2026-11-01 https://cp.news.search.daum.net/p/183713037
 //   남성 육아휴직 사용률은 2025년 값(아시아타임즈 2026-10-29 https://cp.news.search.daum.net/p/183621429). 근거 없던 '해외수당 1.5배(연 2,000만원)'와 '잦은 회식'·'거친 현장 분위기'·'강한 위계 문화'는 뺐다(2026-12-25).
 workLife: { weeklyHours: { contract: 40, real: 50 }, vacation: { days: 15, usageRate: 60 }, remoteWork: { policy: "office", description: "본사·현장 근무" } },
 benefits: [{ category: "lifestyle", title: "차량 할인", description: "현대차·기아 13~30%" }, { category: "health", title: "건강검진", description: "본인·배우자" }],
 culture: { score: 7.5, keywords: ["현장", "해외"], pros: ["시공능력 2위", "해외 근무 기회", "격주 금요일 단축근무"], cons: ["지방·해외 현장 근무", "사업부별 성과급 차이", "남성 육아휴직 사용률 7.3% (2025년)"] },
 lastUpdated: "2026-12-25",
 },
 {
 id: "samsung-cnt",
 disclosed: {
 avgSalaryManwon: 12300,
 fiscalYear: "2025",
 avgTenureYears: 15,
 source:
 "DART 삼성물산 사업보고서(2025.12) 직원 등 현황, 2026-03-12 제출 (스마트투데이 2026-03-13 보도 교차 확인)",
 sourceUrl: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260312000856",
 note: "직원 9,261명(건설·상사·패션·리조트 합산), 남 1억3,200만/여 9,200만원. 전년(1억3,400만원) 대비 감소.",
 },
 name: { ko: "삼성물산", en: "Samsung C&T" },
 industry: "Construction / Trade",
 tier: "conglomerate",
 logo: "🏢",
 description: "건설·상사·패션·리조트 4개 부문. 2025년 공시 평균 연봉 1억 2,300만원.",
 salary: {
 // 2026-12-25: OPI 상한은 연봉의 50%(SBS Biz 2026-11-23 https://biz.sbs.co.kr/amp/article/20000348174)라 max 를 40 에서 50 으로, target 은 위 평균 비율(27%)로 맞췄다.
 entry: { base: 56000000, incentive: { target: 27, max: 50, avgAmount: 15000000 } },
 junior: { base: 70000000, incentive: { target: 27, max: 50, avgAmount: 20000000 } },
 senior: { base: 92000000, incentive: { target: 27, max: 50, avgAmount: 30000000 } },
 lead: { base: 120000000, incentive: { target: 27, max: 50, avgAmount: 40000000 } },
 // 임원 합계 3억6,500만원 = 2025년 사업보고서 미등기임원 1인평균(157명, 위 disclosed 와 같은 보고서). 기본급은 추정, 나머지를 성과급 칸에 둔다
 executive: { base: 220000000, incentive: { target: 40, max: 80, avgAmount: 145000000 } },
 },
 // 근무 형태: 같은 사업보고서의 유연근무 현황에 원격근무 사용자는 없고 선택근무 7,503명·시차출퇴근 2,036명이다. 종전 '하이브리드'는 틀렸다.
 workLife: { weeklyHours: { contract: 40, real: 45 }, vacation: { days: 20, usageRate: 85 }, remoteWork: { policy: "office", description: "선택근무 7,503명(2025년)" } },
 // 복지: 삼성 채용 홈페이지의 건설 https://www.samsungcareers.com/subsid/detail/B12 · 상사 B11 · 리조트 E71 · 패션 E7A 네 쪽에 함께 있는 것만 적는다
 benefits: [{ category: "health", title: "건강검진·의료비", description: "네 부문 모두 지원" }, { category: "family", title: "자녀 학자금", description: "네 부문 모두 지원" }],
 culture: { score: 8.3, keywords: ["엘리트", "삼성", "글로벌"], pros: ["삼성 그룹의 모태", "다양한 사업 포트폴리오", "좋은 복지"], cons: ["부문(상사/건설/패션/리조트)간 격차", "높은 업무 강도"] },
 lastUpdated: "2026-12-25",
 },

 // --- IT / SI ---
 {
 id: "samsung-sds",
 disclosed: {
 avgSalaryManwon: 13800,
 fiscalYear: "2025",
 avgTenureYears: 17.2,
 source:
 "DART 삼성에스디에스 사업보고서(2025.12) 직원 등 현황, 2026-03-10 제출 (지디넷코리아 2026-03-10~11 보도 교차 확인)",
 sourceUrl: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260310002989",
 note: "직원 1만1,219명(본사 기준, 등기임원 제외). 남 1억4,500만/여 1억2,000만원(보도 기준). 전년 1억3,400만원 대비 +3%.",
 },
 name: { ko: "삼성SDS", en: "Samsung SDS" },
 industry: "IT Services",
 tier: "conglomerate",
 logo: "💻",
 description: "Data-driven Digital Transformation Leader.",
 salary: {
 entry: { base: 53000000, incentive: { target: 15, max: 30, avgAmount: 10000000 } },
 junior: { base: 65000000, incentive: { target: 15, max: 30, avgAmount: 15000000 } },
 senior: { base: 88000000, incentive: { target: 15, max: 30, avgAmount: 25000000 } },
 lead: { base: 115000000, incentive: { target: 15, max: 30, avgAmount: 35000000 } },
 executive: { base: 210000000, incentive: { target: 30, max: 60, avgAmount: 80000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 42 }, vacation: { days: 20, usageRate: 90 }, remoteWork: { policy: "hybrid", description: "재택 7,848명·선택근무 10,999명(2025년)" } },
 benefits: [{ category: "growth", title: "자격수당", description: "자격증 취득 시 수당", value: 3000000 }, { category: "financial", title: "복지포인트", description: "금액은 채용 공고에서 확인", value: 1000000 }],
 culture: { score: 8.4, keywords: ["개발자", "삼성", "SI"], pros: ["삼성의 안정성 + IT 문화", "재택 근무 활성화", "교육 기회 많음"], cons: ["SI 프로젝트 파견 스트레스", "전자 대비 낮은 성과급"] },
 lastUpdated: "2025-11-23",
 },
 {
 id: "lg-cns",
 name: { ko: "LG CNS", en: "LG CNS" },
 industry: "IT Services",
 tier: "conglomerate",
 logo: "🔌",
 description: "Digital Innovation Partner.",
 // 2026-12-25: 인센티브를 2024~2026년에 지급된 성과급 평균(연봉의 약 11%)으로 바로잡았다. 종전 19~32%는 지급률 보도보다 훨씬 높았다.
 //   월 기본급의 240%(2024) · 220%(2025) · 188%(2026) → 평균 216% ÷ 20 = 10.8%. 월 기본급은 LG전자 보도처럼 연봉의 1/20 로 봤다.
 //   https://biz.chosun.com/it-science/ict/2026/01/30/JM7HV2H4OVDB3FSAP3KETJ7BZ4/
 // 신입 base 는 그대로 — 보도된 초봉 5,000만원은 2022·2023년 값이다(https://www.etnews.com/20220415000161 · https://www.pinpointnews.co.kr/news/articleView.html?idxno=186059).
 salary: {
 entry: { base: 52000000, incentive: { target: 15, max: 30, avgAmount: 5500000 } },
 junior: { base: 64000000, incentive: { target: 15, max: 30, avgAmount: 7000000 } },
 senior: { base: 86000000, incentive: { target: 15, max: 30, avgAmount: 9000000 } },
 lead: { base: 110000000, incentive: { target: 15, max: 30, avgAmount: 12000000 } },
 executive: { base: 200000000, incentive: { target: 30, max: 60, avgAmount: 70000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 42 }, vacation: { days: 20, usageRate: 90 }, remoteWork: { policy: "hybrid", description: "거점 오피스" } },
 benefits: [{ category: "growth", title: "기술 수당", description: "기술 등급별 수당", value: 2000000 }, { category: "lifestyle", title: "LG 할인", description: "계열사 할인", value: 2000000 }],
 culture: { score: 8.3, keywords: ["기술", "SI", "성장"], pros: ["DX 기술 중심 성장", "LG 계열사 혜택", "비교적 젊은 문화"], cons: ["을의 설움 (SI)", "프로젝트 마감 압박"] },
 lastUpdated: "2026-12-25",
 },
 {
 id: "sk-cc",
 name: { ko: "SK AX", en: "SK AX" },
 industry: "IT Services",
 tier: "conglomerate",
 logo: "🖥️",
 // 2026-12-25 다시 확인: SK AX 는 SK㈜의 사업부문이다. 사업 내용·유연근무·육아휴직 수치는 SK㈜ 2025년 사업보고서(지주 인력까지 합친 4,419명)
 // https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260318001157 , AI 프로젝트 매출은 지디넷코리아 2026-11-16 https://zdnet.co.kr/view/?no=20261116163207 .
 // 판교 데이터센터는 2025년 7월 SK브로드밴드에 넘겼고 판교사옥 지분도 2025년 11월 팔았다(같은 보고서). 종전의 'SK클라우드존·BPO·대전 데이터센터',
 // 주 2일 재택, 복지 다섯 항목의 금액은 근거를 찾지 못해 뺐다. 이 표의 급여와 인센티브는 자체 추정이다(회사가 따로 공시한 값이 없다).
 description:
 "구 SK C&C. 2025년 6월 사명을 바꾼 SK㈜의 AI·IT서비스 사업부문. IT 컨설팅·SI(시스템통합)·운영 대행·클라우드·AI 전환 사업. 본사는 경기 성남 분당.",
 incentiveCard: { sub: "연봉 대비 추정" },
 salary: {
 entry: { base: 54000000, incentive: { target: 20, max: 40, avgAmount: 12000000 } },
 junior: { base: 66000000, incentive: { target: 20, max: 40, avgAmount: 18000000 } },
 senior: { base: 88000000, incentive: { target: 20, max: 40, avgAmount: 28000000 } },
 lead: { base: 115000000, incentive: { target: 20, max: 40, avgAmount: 38000000 } },
 executive: { base: 210000000, incentive: { target: 40, max: 80, avgAmount: 80000000 } },
 },
 // 재택: SK㈜ 원격근무 사용자 2,726명(2023) → 1,700명(2024) → 997명(2025) → 437명(2026년 상반기, 반기보고서 rcpNo=20260814002185)
 workLife: { weeklyHours: { contract: 40, real: 42 }, vacation: { days: 15, usageRate: 90 }, remoteWork: { policy: "office", description: "선택근무 4,131명(SK㈜ 2025년)" } },
 benefits: [
 { category: "lifestyle", title: "선택근무제", description: "SK㈜ 직원 4,419명 중 4,131명 사용(2025년)" },
 { category: "family", title: "육아휴직", description: "2025년 사용률 여성 87.7%·남성 15.1%(SK㈜)" },
 ],
 culture: {
 score: 8.5,
 keywords: ["SK", "AI/DX", "구SK C&C", "클라우드"],
 pros: [
 "평균 근속 11.6년(SK㈜ 2025년)",
 "AI 프로젝트 매출 132% 증가(2026년 1~3분기)",
 ],
 cons: [
 "재택근무 감소(2023년 2,726명→2025년 997명)",
 "평균 급여는 SK㈜에 합쳐 공시",
 ],
 },
 lastUpdated: "2026-12-25",
 },
];
