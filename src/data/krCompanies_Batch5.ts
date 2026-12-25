import { CompanyProfile } from "@/types/company";

export const krCompanies_Batch5: CompanyProfile[] = [
 // --- PHARMA / BIO ---
 {
 id: "yuhan",
 disclosed: {
 avgSalaryManwon: 10000,
 fiscalYear: "2025",
 source:
 "MTN 머니투데이방송 2026-03-19 — 2025년 사업보고서 기준(대표이사·임원 제외 직원 기준) 평균 연봉 1억원",
 sourceUrl: "https://v.daum.net/v/20260319104050381",
 note: "2024년 9,700만원에서 상승. 전통 제약사 중 최고 수준.",
 },
 name: { ko: "유한양행", en: "Yuhan" },
 industry: "Pharma",
 tier: "conglomerate",
 logo: "💊",
 description: "가장 존경받는 기업. 건강한 국민, 건강한 사회.",
 salary: {
 entry: { base: 52000000, incentive: { target: 15, max: 30, avgAmount: 10000000 } },
 junior: { base: 65000000, incentive: { target: 15, max: 30, avgAmount: 15000000 } },
 senior: { base: 85000000, incentive: { target: 15, max: 30, avgAmount: 25000000 } },
 lead: { base: 110000000, incentive: { target: 15, max: 30, avgAmount: 35000000 } },
 executive: { base: 200000000, incentive: { target: 30, max: 60, avgAmount: 80000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 40 }, vacation: { days: 25, usageRate: 95 }, remoteWork: { policy: "office", description: "시차출퇴근 267명·선택근무 239명(2025년)" } },
 benefits: [{ category: "financial", title: "자녀 학자금", description: "전액 지원", value: 10000000 }, { category: "lifestyle", title: "안식휴가", description: "장기근속 휴가", value: 3000000 }],
 culture: { score: 9.0, keywords: ["존경", "안정", "주인"], pros: ["창업주 정신이 살아있는 존경받는 기업", "높은 고용 안정성", "우수한 복지"], cons: ["다소 보수적인 제약회사 문화", "느린 의사결정"] },
 lastUpdated: "2025-11-23",
 },
 {
 id: "hanmi",
 name: { ko: "한미약품", en: "Hanmi Pharm" },
 industry: "Pharma",
 tier: "conglomerate",
 logo: "🔬",
 description: "R&D 중심의 글로벌 제약사.",
 salary: {
 entry: { base: 50000000, incentive: { target: 10, max: 20, avgAmount: 8000000 } },
 junior: { base: 62000000, incentive: { target: 10, max: 20, avgAmount: 12000000 } },
 senior: { base: 82000000, incentive: { target: 10, max: 20, avgAmount: 20000000 } },
 lead: { base: 105000000, incentive: { target: 10, max: 20, avgAmount: 30000000 } },
 executive: { base: 190000000, incentive: { target: 20, max: 40, avgAmount: 60000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 45 }, vacation: { days: 20, usageRate: 80 }, remoteWork: { policy: "office", description: "현장 중심" } },
 benefits: [{ category: "growth", title: "교육비", description: "석박사 지원", value: 5000000 }, { category: "financial", title: "스톡옵션", description: "R&D 인력 중심", value: 10000000 }],
 culture: { score: 8.2, keywords: ["R&D", "성과", "도전"], pros: ["꾸준한 R&D 투자", "성과에 따른 보상", "전문성 성장"], cons: ["높은 업무 강도", "성과 압박"] },
 lastUpdated: "2025-11-23",
 },

 // --- CONSTRUCTION ---
 {
 // 2026-12-25 확인 — 마곡 사옥: https://news.tf.co.kr/read/economy/2258758.htm · 2026년 시공능력평가 6위: https://mobile.newsis.com/view/NISX20260730_0003729283
 //   2021년 분할: 아래 사업보고서(정정) '회사의 개요' · 부채비율 79.0%(2026년 3분기 말 연결): 한국금융신문 2026-11-11 http://v.daum.net/v/20261111080031584
 //   복지: DL이앤씨 2026 지속가능경영보고서 100~102쪽(https://www.dlenc.co.kr/sustainability/manage/Report01.do)에 있는 것만 적는다. 종전 '해외수당 1.4배'·'1억 클럽 PS'와
 //   항목마다 붙은 금액은 근거를 찾지 못해 뺐다. 성과급 금액은 같은 보고서 153쪽의 부장·차장 평균(기본급+성과급)에서 기본급을 뺀 값이다.
 id: "dl-enc",
 name: { ko: "DL이앤씨", en: "DL E&C" },
 industry: "Construction",
 tier: "conglomerate",
 logo: "🏗️",
 description:
 "대림산업에서 2021년 분할된 건설사. 주택(e편한세상·아크로)·플랜트·토목 사업. 2026년 시공능력평가 국내 6위, 마곡 본사. 2025년 공시 평균 연봉 9,800만원.",
 // 2026-12-25: 11~15년차 1억4,500만원이 공시 평균(9,800만원, 근속 13.5년)의 1.50배라 사업보고서에 맞춰 다시 계산했다. 직원 대부분이 기술·사무직이다.
 //   2025년 남성 3,978명의 부문별 평균 급여를 인원으로 가중하면 1억460만원, 근속 14.2년(성과급 포함, 기간제 1,554명도 섞여 있다) https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260814003447
 //   6~10년차 8,500만·11~15년차 1억100만원은 이 값에 맞춘 추정이다. 성과급 비중 18.5%는 부장·차장 남성 평균(기본급 1억300만·성과급까지 1억2,200만원)과 같다.
 // 2026-12-25 두 번째 확인: 신입 6,400만원은 회사가 밝힌 지표보다 높았다. 2026 지속가능경영보고서 153쪽 '최저임금 대비 신입 초임'이 2025년 남 1.8배·여 1.7배(본사) =
 //   약 4,530만·4,280만원이라 기본급 4,500만원으로 두고 성과급을 더한다. 상장 건설사 신입 초봉이 대체로 5,000만~5,800만원이라는 보도
 //   (한국금융신문 2026-04-13 http://v.daum.net/v/20260413050116251)와도 맞는다. 3~5년차는 같은 쪽의 대리·사원 평균(남 6,700만·여 6,300만원)에 맞췄다.
 //   임원 합계 3억2,500만원 = 같은 사업보고서의 미등기임원 1인평균(35명). 기본급은 추정, 나머지를 성과급 칸에 둔다.
 salary: {
 entry: { base: 45000000, incentive: { target: 15, max: 30, avgAmount: 8500000 } },
 junior: { base: 56500000, incentive: { target: 15, max: 30, avgAmount: 10500000 } },
 senior: { base: 71500000, incentive: { target: 15, max: 30, avgAmount: 13500000 } },
 lead: { base: 85000000, incentive: { target: 15, max: 30, avgAmount: 16000000 } },
 executive: { base: 200000000, incentive: { target: 60, max: 80, avgAmount: 125000000 } },
 },
 incentiveCard: { sub: "연봉 대비 추정" }, // 회사가 밝힌 상한이나 지급률 보도를 찾지 못했다(2026-12-25)
 workLife: { weeklyHours: { contract: 40, real: 48 }, vacation: { days: 15, usageRate: 70 }, remoteWork: { policy: "office", description: "본사·현장 사무실 근무 중심" } },
 benefits: [
 { category: "financial", title: "성과급", description: "2025년 부장·차장 평균 남 1,900만·여 900만원" },
 { category: "family", title: "자녀 학자금", description: "유치원부터 대학교까지 지원" },
 { category: "financial", title: "사내대출", description: "주택 구입·임차, 생활자금 저리 대출" },
 { category: "health", title: "종합검진·실손보험", description: "본인·배우자 검진, 가족 실손보험" },
 { category: "financial", title: "복지포인트", description: "연 100만 포인트" },
 { category: "growth", title: "기술사 취득 지원", description: "교육비와 지정 자격증 수당" },
 ],
 culture: {
 score: 7.8,
 keywords: ["e편한세상", "아크로", "주택", "플랜트", "토목"],
 // 직원 수는 2024년 말 5,589명 → 2026년 6월 말 4,344명(반기보고서 https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260814003712)
 pros: [
 "시공능력평가 6위",
 "부채비율 79% (2026년 9월 말)",
 "e편한세상·아크로 주택",
 "해외 플랜트 사업으로 해외 경력 기회",
 ],
 cons: [
 "직원 22% 감소 (2024년 말~2026년 6월)",
 "현장 근무 (지방 순환·해외 파견)",
 "2023년 이후 신입 공채 없음",
 "주택 경기 침체기 수주 감소 리스크",
 ],
 },
 lastUpdated: "2026-12-25",
 },
 {
 id: "daewoo-enc",
 name: { ko: "대우건설", en: "Daewoo E&C" },
 industry: "Construction",
 tier: "conglomerate",
 logo: "🏢",
 description: "It's Possible. 푸르지오.",
 // 2026-12-25: 인센티브(연봉의 15~28%)를 노사가 정한 기준에 맞춰 낮췄다. 당기순이익이 2,700억원에 못 미치면 성과급 대신 격려금 100만원으로 고정되는데
 //   https://www.sisaon.co.kr/news/articleView.html?idxno=172983 , 2024년 순이익은 2,428억원이고 2025년은 순손실 9,161억원(https://www.hankyung.com/article/202602093407i)이라
 //   2025·2026년 지급분을 100만원으로 봤다(2026년은 이 기준에 순손실을 넣은 판단이고 지급 보도는 없다). 2024년 지급률은 보도를 찾지 못했다. 신입 base 5,300만원은 2022년 대졸 초임 5,000만원 초과(https://m.sedaily.com/article/13386642)와
 //   2025년 2.5% 인상에 어긋나지 않는다. base 는 그대로 — 근속 16.5년 추정이 공시 평균 9,900만원의 1.51배 → 1.19배가 됐다.
 salary: {
 entry: { base: 53000000, incentive: { target: 15, max: 30, avgAmount: 1000000 } },
 junior: { base: 65000000, incentive: { target: 15, max: 30, avgAmount: 1000000 } },
 senior: { base: 85000000, incentive: { target: 15, max: 30, avgAmount: 1000000 } },
 lead: { base: 108000000, incentive: { target: 15, max: 30, avgAmount: 1000000 } },
 executive: { base: 190000000, incentive: { target: 30, max: 60, avgAmount: 60000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 48 }, vacation: { days: 15, usageRate: 70 }, remoteWork: { policy: "office", description: "현장 근무" } },
 benefits: [{ category: "financial", title: "자녀 학자금", description: "전액 지원", value: 10000000 }, { category: "lifestyle", title: "휴양소", description: "법인 콘도", value: 1000000 }],
 culture: { score: 7.6, keywords: ["야성", "도전", "현장"], pros: ["해외 현장의 야성미", "푸르지오 브랜드", "역동적인 문화"], cons: ["주인 없는 회사 시절의 후유증", "거친 현장 문화"] },
 lastUpdated: "2026-12-25",
 },

 // --- TECH / GAME ---
 {
 // 2026-12-25 확인 — 붉은사막 출시·판매: https://www.ddaily.co.kr/page/view/2026061114023600880
 id: "pearlabyss",
 name: { ko: "펄어비스", en: "Pearl Abyss" },
 industry: "Game",
 tier: "unicorn",
 logo: "⚫",
 description: "검은사막·붉은사막 개발.",
 salary: {
 entry: { base: 58000000, incentive: { target: 10, max: 30, avgAmount: 8000000 } },
 junior: { base: 70000000, incentive: { target: 10, max: 30, avgAmount: 12000000 } },
 senior: { base: 95000000, incentive: { target: 10, max: 30, avgAmount: 20000000 } },
 lead: { base: 130000000, incentive: { target: 15, max: 40, avgAmount: 35000000 } },
 executive: { base: 220000000, incentive: { target: 30, max: 80, avgAmount: 80000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 45 }, vacation: { days: 20, usageRate: 85 }, remoteWork: { policy: "office", description: "과천 사옥 출근" } },
 benefits: [{ category: "lifestyle", title: "가사청소", description: "월 2회 가사도우미", value: 2000000 }, { category: "family", title: "자녀 양육비", description: "자녀 1인당 월 50만원", value: 6000000 }],
 culture: { score: 8.4, keywords: ["복지", "기술", "과천"], pros: ["다양한 복지 (가사도우미 등)", "자체 엔진 기술력", "쾌적한 과천 사옥"], cons: ["높은 업무 강도", "검은사막 의존도"] },
 lastUpdated: "2025-11-23",
 },
 {
 id: "nhn",
 name: { ko: "NHN", en: "NHN" },
 industry: "IT Services",
 tier: "conglomerate",
 logo: "☁️",
 description: "Weaving New Play. 기술과 문화의 결합.",
 salary: {
 entry: { base: 50000000, incentive: { target: 10, max: 20, avgAmount: 5000000 } },
 junior: { base: 62000000, incentive: { target: 10, max: 20, avgAmount: 8000000 } },
 senior: { base: 82000000, incentive: { target: 10, max: 20, avgAmount: 15000000 } },
 lead: { base: 110000000, incentive: { target: 10, max: 20, avgAmount: 25000000 } },
 executive: { base: 180000000, incentive: { target: 20, max: 40, avgAmount: 50000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 42 }, vacation: { days: 20, usageRate: 90 }, remoteWork: { policy: "office", description: "선택근무 875명(2025년)" } },
 benefits: [{ category: "lifestyle", title: "구내식당", description: "삼시세끼 무료", value: 3000000 }, { category: "lifestyle", title: "페이코", description: "복지포인트", value: 2000000 }],
 culture: { score: 8.1, keywords: ["판교", "페이코", "안정"], pros: ["판교의 랜드마크 플레이뮤지엄", "안정적인 클라우드/결제 사업", "좋은 복지"], cons: ["성장성 정체", "복잡한 계열사 구조"] },
 lastUpdated: "2025-11-23",
 },
 {
 // 2026-12-25 확인 — 사명 변경: https://www.ddaily.co.kr/page/view/2024032910052821673
 id: "afreecatv",
 name: { ko: "아프리카TV (SOOP)", en: "AfreecaTV" },
 industry: "Platform",
 tier: "unicorn",
 logo: "📺",
 description: "2024년 SOOP으로 사명 변경.",
 salary: {
 entry: { base: 48000000, incentive: { target: 15, max: 30, avgAmount: 10000000 } },
 junior: { base: 60000000, incentive: { target: 15, max: 30, avgAmount: 15000000 } },
 senior: { base: 80000000, incentive: { target: 15, max: 30, avgAmount: 25000000 } },
 lead: { base: 105000000, incentive: { target: 15, max: 30, avgAmount: 35000000 } },
 executive: { base: 180000000, incentive: { target: 30, max: 60, avgAmount: 70000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 42 }, vacation: { days: 20, usageRate: 85 }, remoteWork: { policy: "office", description: "판교 근무" } },
 benefits: [{ category: "financial", title: "스톡옵션", description: "전직원 부여", value: 10000000 }, { category: "lifestyle", title: "복지포인트", description: "금액은 채용 공고에서 확인", value: 1500000 }],
 culture: { score: 8.3, keywords: ["현금부자", "판교", "성장"], pros: ["알짜배기 현금 부자 기업", "전직원 스톡옵션", "꾸준한 성장"], cons: ["플랫폼 이미지 호불호", "트위치 철수 후 경쟁 심화"] },
 lastUpdated: "2025-11-23",
 },

 // --- RETAIL / OTHERS ---
 {
 id: "hyundai-dept",
 name: { ko: "현대백화점", en: "Hyundai Dept. Store" },
 industry: "Retail",
 tier: "conglomerate",
 logo: "🛍️",
 description: "고객의 가장 행복한 순간을 함께합니다.",
 salary: {
 entry: { base: 52000000, incentive: { target: 10, max: 20, avgAmount: 6000000 } },
 junior: { base: 62000000, incentive: { target: 10, max: 20, avgAmount: 8000000 } },
 senior: { base: 80000000, incentive: { target: 10, max: 20, avgAmount: 12000000 } },
 lead: { base: 100000000, incentive: { target: 10, max: 20, avgAmount: 18000000 } },
 executive: { base: 180000000, incentive: { target: 20, max: 40, avgAmount: 40000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 42 }, vacation: { days: 20, usageRate: 80 }, remoteWork: { policy: "office", description: "현장 근무" } },
 benefits: [{ category: "lifestyle", title: "백화점 할인", description: "임직원 할인", value: 3000000 }, { category: "financial", title: "PC OFF", description: "정시 퇴근", value: 0 }],
 culture: { score: 8.2, keywords: ["안정", "복지", "문화"], pros: ["유통업계 중 가장 좋은 기업문화", "백화점 할인 혜택", "안정성"], cons: ["유통업의 성장 한계", "주말 근무 가능성"] },
 lastUpdated: "2025-11-23",
 },
 {
 id: "ls-electric",
 name: { ko: "LS ELECTRIC", en: "LS ELECTRIC" },
 industry: "Energy / Manufacturing",
 tier: "conglomerate",
 logo: "⚡",
 description: "Smart Energy Future.",
 salary: {
 entry: { base: 50000000, incentive: { target: 15, max: 30, avgAmount: 10000000 } },
 junior: { base: 62000000, incentive: { target: 15, max: 30, avgAmount: 15000000 } },
 senior: { base: 82000000, incentive: { target: 15, max: 30, avgAmount: 20000000 } },
 lead: { base: 105000000, incentive: { target: 15, max: 30, avgAmount: 30000000 } },
 executive: { base: 190000000, incentive: { target: 30, max: 60, avgAmount: 60000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 42 }, vacation: { days: 20, usageRate: 85 }, remoteWork: { policy: "office", description: "시차출퇴근 825명(2025년)" } },
 benefits: [{ category: "financial", title: "학자금", description: "전액 지원", value: 10000000 }, { category: "lifestyle", title: "복지포인트", description: "금액은 채용 공고에서 확인", value: 1500000 }],
 culture: { score: 8.4, keywords: ["전력", "안정", "성장"], pros: ["전력 인프라 호황 수혜", "안정적인 B2B 사업", "준수한 워라밸"], cons: ["인지도 부족", "보수적인 제조 문화"] },
 lastUpdated: "2025-11-23",
 },
 {
 id: "kumho-petro",
 name: { ko: "금호석유화학", en: "Kumho Petrochemical" },
 industry: "Chemical",
 tier: "conglomerate",
 logo: "⚗️",
 description: "Global Leader in Synthetic Rubber.",
 salary: {
 entry: { base: 55000000, incentive: { target: 20, max: 40, avgAmount: 15000000 } },
 junior: { base: 68000000, incentive: { target: 20, max: 40, avgAmount: 20000000 } },
 senior: { base: 90000000, incentive: { target: 20, max: 40, avgAmount: 30000000 } },
 lead: { base: 120000000, incentive: { target: 20, max: 40, avgAmount: 40000000 } },
 executive: { base: 220000000, incentive: { target: 40, max: 80, avgAmount: 80000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 42 }, vacation: { days: 20, usageRate: 85 }, remoteWork: { policy: "office", description: "본사 근무" } },
 benefits: [{ category: "financial", title: "학자금", description: "전액 지원", value: 10000000 }, { category: "lifestyle", title: "휴양소", description: "금호리조트", value: 2000000 }],
 culture: { score: 8.5, keywords: ["알짜", "화학", "성과급"], pros: ["높은 연봉 (알짜 기업)", "높은 성과급", "탄탄한 재무"], cons: ["보수적인 문화", "경기 민감형"] },
 lastUpdated: "2025-11-23",
 },
];
