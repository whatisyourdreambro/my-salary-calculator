import { CompanyProfile } from "@/types/company";

export const krCompanies_Batch4: CompanyProfile[] = [
 // --- FINANCE (INSURANCE / SECURITIES) ---
 {
 id: "woori-financial",
 name: { ko: "우리금융그룹", en: "Woori Financial" },
 industry: "Finance",
 tier: "conglomerate",
 logo: "🏦",
 description: "우리은행의 지주회사.",
 salary: {
 entry: { base: 55000000, incentive: { target: 20, max: 40, avgAmount: 15000000 } },
 junior: { base: 70000000, incentive: { target: 20, max: 40, avgAmount: 20000000 } },
 senior: { base: 95000000, incentive: { target: 20, max: 40, avgAmount: 30000000 } },
 lead: { base: 120000000, incentive: { target: 20, max: 40, avgAmount: 40000000 } },
 executive: { base: 220000000, incentive: { target: 40, max: 80, avgAmount: 100000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 45 }, vacation: { days: 20, usageRate: 85 }, remoteWork: { policy: "office", description: "보수적" } },
 benefits: [{ category: "financial", title: "복지포인트", description: "금액은 채용 공고에서 확인", value: 2000000 }, { category: "health", title: "건강검진", description: "가족 포함", value: 1000000 }],
 culture: { score: 8.0, keywords: ["전통", "영업", "안정"], pros: ["높은 연봉", "금융권 안정성", "서울 근무"], cons: ["보수적인 조직 문화", "관치 금융 이슈"] },
 lastUpdated: "2025-11-23",
 },
 {
 id: "hana-financial",
 name: { ko: "하나금융그룹", en: "Hana Financial" },
 industry: "Finance",
 tier: "conglomerate",
 logo: "🟢",
 description: "손님을 기쁘게. 금융을 넘어.",
 salary: {
 entry: { base: 56000000, incentive: { target: 25, max: 45, avgAmount: 18000000 } },
 junior: { base: 72000000, incentive: { target: 25, max: 45, avgAmount: 25000000 } },
 senior: { base: 98000000, incentive: { target: 25, max: 45, avgAmount: 35000000 } },
 lead: { base: 125000000, incentive: { target: 25, max: 45, avgAmount: 45000000 } },
 executive: { base: 230000000, incentive: { target: 45, max: 90, avgAmount: 120000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 45 }, vacation: { days: 20, usageRate: 85 }, remoteWork: { policy: "office", description: "영업 중심" } },
 benefits: [{ category: "lifestyle", title: "하나머니", description: "포인트 혜택", value: 1000000 }, { category: "financial", title: "학자금", description: "전액 지원", value: 10000000 }],
 culture: { score: 8.2, keywords: ["글로벌", "영업", "성과"], pros: ["높은 연봉", "글로벌 진출 활발", "성과주의"], cons: ["실적 압박", "수직적 문화"] },
 lastUpdated: "2025-11-23",
 },
 {
 id: "mirae-asset",
 disclosed: {
 avgSalaryManwon: 15700,
 fiscalYear: "2025",
 source:
 "연합인포맥스 2026-03-17 — 금융감독원 전자공시 2025년 사업보고서 기준 (2024년 1억3,700만원 대비 +2,000만원)",
 sourceUrl: "https://kbthink.com/news-list/view.html?newsId=20260317081824399",
 note: "일부 보도의 1억7,000만원은 지배구조·보수체계 연차보고서(임직원 포함) 기준으로 별개 지표.",
 },
 name: { ko: "미래에셋증권", en: "Mirae Asset" },
 industry: "Finance",
 tier: "conglomerate",
 logo: "📈",
 description: "Global Investment Expert.",
 salary: {
 entry: { base: 50000000, incentive: { target: 30, max: 100, avgAmount: 20000000 } },
 junior: { base: 65000000, incentive: { target: 30, max: 100, avgAmount: 30000000 } },
 senior: { base: 90000000, incentive: { target: 30, max: 100, avgAmount: 50000000 } },
 lead: { base: 120000000, incentive: { target: 30, max: 100, avgAmount: 80000000 } },
 executive: { base: 250000000, incentive: { target: 50, max: 200, avgAmount: 200000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 50 }, vacation: { days: 15, usageRate: 60 }, remoteWork: { policy: "office", description: "현장/영업 필수" } },
 benefits: [{ category: "financial", title: "성과급", description: "업계 최고 수준 인센티브", value: 30000000 }, { category: "lifestyle", title: "호텔 할인", description: "계열 호텔 할인", value: 2000000 }],
 culture: { score: 8.5, keywords: ["야성", "투자", "성과"], pros: ["실적에 따른 성과급", "투자 전문가 성장 기회", "박현주 회장의 리더십"], cons: ["철저한 성과주의 (못하면 도태)", "높은 업무 강도"] },
 lastUpdated: "2025-11-23",
 },
 {
 // 2026-12-25 확인 — 삼성 계열 성과급 이름은 PS 가 아니라 OPI: https://news.bizwatch.co.kr/article/finance/2024/01/30/0030
 id: "samsung-fire",
 disclosed: {
 avgSalaryManwon: 15869,
 fiscalYear: "2025",
 source:
 "세계일보 2026-04-02(금융감독원 전자공시 기준)·뉴스1 2026-04-03 — 2025년 직원 평균 연봉 1억5,869만원",
 sourceUrl: "https://v.daum.net/v/20260402050336779",
 note: "보험업계 2위(1위 코리안리 1억7,700만원). CEO스코어데일리 2026-04-03 집계(1억5,900만원, 전년 1억5,000만원)와 부합.",
 },
 name: { ko: "삼성화재", en: "Samsung Fire & Marine" },
 industry: "Finance",
 tier: "conglomerate",
 logo: "🔥",
 description: "당신의 봄. 대한민국 1등 손해보험.",
 salary: {
 entry: { base: 60000000, incentive: { target: 30, max: 50, avgAmount: 25000000 } },
 junior: { base: 75000000, incentive: { target: 30, max: 50, avgAmount: 35000000 } },
 senior: { base: 100000000, incentive: { target: 30, max: 50, avgAmount: 45000000 } },
 lead: { base: 130000000, incentive: { target: 30, max: 50, avgAmount: 60000000 } },
 executive: { base: 240000000, incentive: { target: 50, max: 100, avgAmount: 150000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 45 }, vacation: { days: 20, usageRate: 85 }, remoteWork: { policy: "office", description: "보수적" } },
 benefits: [{ category: "financial", title: "OPI", description: "삼성전자급 성과급", value: 25000000 }, { category: "lifestyle", title: "SFC 카드", description: "삼성 임직원 카드", value: 1000000 }],
 culture: { score: 9.0, keywords: ["삼성", "1등", "성과급"], pros: ["금융권 상위 연봉 + 삼성 성과급", "업계 1위 자부심", "안정성"], cons: ["보수적인 조직 문화", "인사 적체"] },
 lastUpdated: "2025-11-23",
 },

 // --- HEAVY INDUSTRY ---
 {
 // 2026-12-25 확인 — HD현대미포 합병·2025년분 성과급 638%(합병 전 현대중공업 소속, 미포 소속은 559%): https://www.fnnews.com/news/202512301745275677 · 수주 잔량 약 3년치(HD한국조선해양 기준 약 3년 6개월): https://newstomato.com/ReadNews.aspx?no=1310444
 id: "hd-hyundai-heavy",
 disclosed: {
 avgSalaryManwon: 11422,
 fiscalYear: "2025",
 avgTenureYears: 4,
 source:
 "DART HD현대중공업 사업보고서(2025.12) 직원 등 현황, 2026-03-20 제출 (딜사이트 2026-04-03 보도 교차 확인)",
 sourceUrl: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260320000859",
 // 2019년 6월 1일 물적분할로 설립(같은 사업보고서 '회사의 개요'). 종전 '법인 재산정 기준'·'전년 대비 급등'은 보고서에 없는 말이라 뺐다(2026-12-25)
 note: "공시 1인 평균 1억1,422만원. 직원 1만8,880명(기간제 3,527명 포함). 평균 근속 4.0년은 2019년 6월 분할 설립된 법인의 공시값(회사 보고서는 14.4년). 2025년 12월 합병한 HD현대미포의 1~11월 급여는 총액에서 제외.",
 },
 name: { ko: "HD현대중공업", en: "HD Hyundai Heavy" },
 industry: "Heavy Industry",
 tier: "conglomerate",
 logo: "🚢",
 description:
 // 세계 최대 단일 조선소: EBN 2026-11-10 http://v.daum.net/v/20261110140002292
 "세계 최대 단일 조선소(울산)를 둔 HD현대의 조선 회사. 2025년 12월 HD현대미포 합병. 2025년 공시 평균 연봉 1억 1,422만원.",
 // 2026-12-25: 신입~10년차 인센티브를 2024~2026년에 지급된 성과급과 타결 일시금의 평균으로 바로잡았다. 종전 신입 800만원은 2025년 일시금 640만원과 638%에 크게 못 미쳤다.
 //   2024년 377%+470만원 http://www.haesanews.com/news/articleView.html?idxno=130247 · https://www.metroseoul.co.kr/article/20241121500709
 //   2025년 638%+특별금 100%+640만원 https://www.fnnews.com/news/202512301745275677 · http://www.haesanews.com/news/articleView.html?idxno=141778
 //   2026년 일시금 200%+1,150만원·포인트 30만원 https://www.news2day.co.kr/article/20261027500331 · 12월 31일 성과급 763% https://www.ddaily.co.kr/page/view/2026123015594780071
 //   → 평균 693%+약 763만원(2027-01-02 다시 셈함. 763% 가 보도되기 전인 12월 25일 판은 438%+약 760만원으로 신입 1,600만·2~5년차 1,800만·6~10년차 2,100만원이었다).
 //   100% = 고정연봉의 약 1/28 — 회사 보고서의 2024년 비관리직 고정연봉(남 6,100만·여 5,600만원)과 총급여(7,300만·6,900만원)의 차이에서 377%+470만원으로 되짚었다(남 1/32, 여 1/25 의 가운데).
 //   https://www.hd-ksoe.com/upload/files/2025/06/1e05cc09-7913-45e7-8ec6-e48df3d7fee5.pdf (148쪽). 종전 신입 총액 6,800만원은 2025년 보도 '대졸 신입 7,000만~8,000만원 선'
 //   (https://www.nanews.co.kr/news/articleView.html?idxno=50904)보다 조금 낮다. 2026년 2월에 더 준 2025년분은 정확한 비율이 없어 뺐다. 이 지급률은 사무직 선임 이하까지다.
 // 신입 총액 7,500만원은 위 보도 범위의 가운데다. 6~10년차 1억1,400만원은 2025년 사업보고서 1인 평균 1억1,422만원과 비슷하고, 리드 1억3,500만원(책임, 연봉제)은 그 평균에 맞춘 추정 그대로다(763% 는 비연봉제 몫).
 //   성과급 칸의 target 은 평균 성과급 ÷ 기본급, max 는 가장 많이 준 해(2026년 963%+1,180만원)의 비율을 5% 단위로 올린 값이다.
 //   회사가 2026년에 낸 보고서(정정) 167쪽의 '총급여'(관리직 남 1억2,400만·비관리직 남 8,700만원)는 고정연봉과 변동연봉만 더해 수당이 빠진 값이라 그대로 쓰지 않는다 —
 //   인원으로 평균하면 2025년 9,478만·2024년 8,119만원으로, 같은 해 사업보고서(1억1,422만·9,757만원)보다 두 해 모두 약 17% 낮다(두 번째 확인에서 바로잡음).
 //   임원 합계 4억2,300만원 = 2025년 사업보고서 미등기임원 1인평균(148명). 기본급은 추정, 나머지를 성과급 칸에 둔다.
 //   https://kind.krx.co.kr/external/2026/08/20/000399/20260818000648/2025%20HD%ED%95%9C%EA%B5%AD%EC%A1%B0%EC%84%A0%ED%95%B4%EC%96%91%20%EC%A7%80%EC%86%8D%EA%B0%80%EB%8A%A5%EA%B2%BD%EC%98%81%EB%B3%B4%EA%B3%A0%EC%84%9C%28%EC%A0%95%EC%A0%95%29.pdf
 salary: {
 entry: { base: 54000000, incentive: { target: 39, max: 60, avgAmount: 21000000 } },
 junior: { base: 67000000, incentive: { target: 36, max: 55, avgAmount: 24000000 } },
 senior: { base: 85000000, incentive: { target: 34, max: 50, avgAmount: 29000000 } },
 lead: { base: 100000000, incentive: { target: 35, max: 45, avgAmount: 35000000 } },
 executive: { base: 200000000, incentive: { target: 100, max: 120, avgAmount: 223000000 } },
 },
 incentiveCard: { sub: "연봉 대비 추정" }, // 회사가 밝힌 상한이 아니라 보도된 지급에서 셈한 추정이다(2026-12-25)
 // 연차 15일은 같은 보고서 82쪽의 '최소 15일의 연·월차 유급휴가'
 workLife: { weeklyHours: { contract: 40, real: 45 }, vacation: { days: 15, usageRate: 80 }, remoteWork: { policy: "office", description: "울산 동구 야드 근무 중심" } },
 // 복지는 위 보고서 81쪽에 있는 것만 적는다. 종전 '유치원~대학원 전액(조선 빅3 최상위)'은 틀렸고(고등학교·대학교 등록금), '사내 병원·노조 진료비'·'기술 자격증 수당'과 연 환산액은 근거를 찾지 못해 뺐다(2026-12-25).
 benefits: [
 { category: "financial", title: "자녀 학자금", description: "고등학교·대학교 등록금 전액 지원" },
 { category: "lifestyle", title: "주거·통근", description: "기숙사, 통근버스, 주택자금 이자" },
 { category: "financial", title: "성과급", description: "2026년분 763%, 2025년분 638% (보도)" },
 { category: "health", title: "의료비·종합검진", description: "의료비와 종합검진 지원" },
 ],
 culture: {
 score: 8.0,
 keywords: ["울산", "HD현대", "조선", "수주호황"],
 // 직원 1만8,880명 중 여성 971명(2025년 사업보고서, 부문별 여성 행의 합)
 pros: [
 "수주 잔량 약 3년치",
 "기숙사·통근버스 운영",
 "2026년 기본급 월 12만원 인상",
 "자녀 등록금 전액 지원",
 ],
 cons: [
 "지방 근무 (울산 동구 야드 중심)",
 "직원의 95%가 남성 (2025년 말)",
 "경기 민감형 (조선 시황 변동성)",
 "현장 안전사고 리스크",
 ],
 },
 lastUpdated: "2027-01-02",
 },
 {
 id: "hanwha-ocean",
 name: { ko: "한화오션", en: "Hanwha Ocean" },
 industry: "Heavy Industry",
 tier: "conglomerate",
 logo: "🌊",
 description: "구 대우조선해양. 한화와 함께 새 출발.",
 salary: {
 entry: { base: 50000000, incentive: { target: 10, max: 20, avgAmount: 5000000 } },
 junior: { base: 62000000, incentive: { target: 10, max: 20, avgAmount: 8000000 } },
 senior: { base: 82000000, incentive: { target: 10, max: 20, avgAmount: 15000000 } },
 lead: { base: 105000000, incentive: { target: 10, max: 20, avgAmount: 20000000 } },
 executive: { base: 190000000, incentive: { target: 20, max: 40, avgAmount: 40000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 45 }, vacation: { days: 20, usageRate: 80 }, remoteWork: { policy: "office", description: "거제 근무" } },
 benefits: [{ category: "financial", title: "격려금", description: "인수 위로금 등", value: 5000000 }, { category: "lifestyle", title: "기숙사", description: "거제 기숙사", value: 3000000 }],
 culture: { score: 7.8, keywords: ["거제도", "한화", "재건"], pros: ["한화 그룹 편입 후 처우 개선 기대", "조선업 호황기 진입", "기술력 자부심"], cons: ["거제도 근무의 고립감", "과거 부실의 그늘"] },
 lastUpdated: "2025-11-23",
 },

 // --- ENTERTAINMENT ---
 {
 id: "hybe",
 name: { ko: "하이브", en: "HYBE" },
 industry: "Entertainment",
 tier: "conglomerate",
 logo: "🎵",
 description: "We believe in Music. BTS 보유국.",
 salary: {
 entry: { base: 45000000, incentive: { target: 10, max: 30, avgAmount: 8000000 } },
 junior: { base: 55000000, incentive: { target: 10, max: 30, avgAmount: 12000000 } },
 senior: { base: 75000000, incentive: { target: 10, max: 30, avgAmount: 20000000 } },
 lead: { base: 100000000, incentive: { target: 15, max: 40, avgAmount: 35000000 } },
 executive: { base: 200000000, incentive: { target: 30, max: 100, avgAmount: 100000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 50 }, vacation: { days: 20, usageRate: 70 }, remoteWork: { policy: "hybrid", description: "용산 사옥, 재택·시차출퇴근 893명(2025년)" } },
 benefits: [{ category: "lifestyle", title: "용산 사옥", description: "최고급 사옥 시설", value: 3000000 }, { category: "lifestyle", title: "구내식당", description: "2천원 고퀄리티", value: 2000000 }],
 culture: { score: 8.2, keywords: ["엔터", "열정", "용산"], pros: ["국내 대표 엔터사", "사옥과 구내식당", "젊은 분위기"], cons: ["매우 높은 업무 강도 (엔터 특성)", "잦은 야근", "박한 연봉"] },
 lastUpdated: "2025-11-23",
 },
 {
 id: "jyp",
 name: { ko: "JYP Ent.", en: "JYP Entertainment" },
 industry: "Entertainment",
 tier: "unicorn",
 logo: "🎤",
 description: "Leader in Entertainment.",
 salary: {
 entry: { base: 40000000, incentive: { target: 10, max: 20, avgAmount: 5000000 } },
 junior: { base: 50000000, incentive: { target: 10, max: 20, avgAmount: 8000000 } },
 senior: { base: 70000000, incentive: { target: 10, max: 20, avgAmount: 15000000 } },
 lead: { base: 90000000, incentive: { target: 10, max: 20, avgAmount: 25000000 } },
 executive: { base: 150000000, incentive: { target: 20, max: 40, avgAmount: 50000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 48 }, vacation: { days: 15, usageRate: 70 }, remoteWork: { policy: "office", description: "성내동 사옥" } },
 benefits: [{ category: "lifestyle", title: "JYP BOB", description: "유기농 식당 무료", value: 5000000 }, { category: "health", title: "심리상담", description: "멘탈 케어", value: 1000000 }],
 culture: { score: 8.5, keywords: ["유기농", "인성", "리더"], pros: ["유기농 식당 (JYP BOB)", "건강하고 투명한 기업 문화", "박진영의 철학"], cons: ["업계 대비 낮은 연봉", "높은 업무 강도"] },
 lastUpdated: "2025-11-23",
 },

 // --- FOOD / RETAIL ---
 {
 id: "nongshim",
 name: { ko: "농심", en: "Nongshim" },
 industry: "Food",
 tier: "conglomerate",
 logo: "🍜",
 description: "인생을 맛있게, 농심.",
 salary: {
 entry: { base: 45000000, incentive: { target: 10, max: 20, avgAmount: 5000000 } },
 junior: { base: 55000000, incentive: { target: 10, max: 20, avgAmount: 8000000 } },
 senior: { base: 75000000, incentive: { target: 10, max: 20, avgAmount: 12000000 } },
 lead: { base: 95000000, incentive: { target: 10, max: 20, avgAmount: 18000000 } },
 executive: { base: 160000000, incentive: { target: 20, max: 40, avgAmount: 40000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 42 }, vacation: { days: 20, usageRate: 85 }, remoteWork: { policy: "office", description: "본사 근무" } },
 benefits: [{ category: "lifestyle", title: "라면 무제한", description: "신제품 시식 등", value: 500000 }, { category: "financial", title: "학자금", description: "자녀 학자금", value: 8000000 }],
 culture: { score: 8.0, keywords: ["보수적", "안정", "라면"], pros: ["식품업계의 삼성 (안정성)", "해외 사업 호조", "무난한 워라밸"], cons: ["매우 보수적인 문화", "짠 연봉 인상률"] },
 lastUpdated: "2025-11-23",
 },
 {
 id: "ottogi",
 name: { ko: "오뚜기", en: "Ottogi" },
 industry: "Food",
 tier: "conglomerate",
 logo: "🟡",
 description: "건강한 식문화로 세계와 함께.",
 salary: {
 entry: { base: 43000000, incentive: { target: 10, max: 20, avgAmount: 4000000 } },
 junior: { base: 52000000, incentive: { target: 10, max: 20, avgAmount: 6000000 } },
 senior: { base: 70000000, incentive: { target: 10, max: 20, avgAmount: 10000000 } },
 lead: { base: 90000000, incentive: { target: 10, max: 20, avgAmount: 15000000 } },
 executive: { base: 150000000, incentive: { target: 20, max: 40, avgAmount: 30000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 42 }, vacation: { days: 20, usageRate: 80 }, remoteWork: { policy: "office", description: "현장 중시" } },
 benefits: [{ category: "lifestyle", title: "제품 할인", description: "자사 제품 할인", value: 1000000 }, { category: "financial", title: "경조사", description: "경조사 지원", value: 1000000 }],
 culture: { score: 8.3, keywords: ["갓뚜기", "착한기업", "가족"], pros: ["착한 기업 이미지 (갓뚜기)", "가족 같은 분위기", "고용 안정"], cons: ["낮은 연봉", "수직적인 문화"] },
 lastUpdated: "2025-11-23",
 },

 // --- OTHERS ---
 {
 // 2026-12-25 확인 — 2026년 12월 통합 대한항공 출범: https://biz.sbs.co.kr/amp/article/20000353321
 id: "korean-air",
 name: { ko: "대한항공", en: "Korean Air" },
 industry: "Transport",
 tier: "conglomerate",
 logo: "✈️",
 description: "2026년 아시아나 통합.",
 salary: {
 entry: { base: 50000000, incentive: { target: 10, max: 50, avgAmount: 15000000 } }, // 성과급 부활
 junior: { base: 62000000, incentive: { target: 10, max: 50, avgAmount: 20000000 } },
 senior: { base: 85000000, incentive: { target: 10, max: 50, avgAmount: 30000000 } },
 lead: { base: 110000000, incentive: { target: 10, max: 50, avgAmount: 40000000 } },
 executive: { base: 200000000, incentive: { target: 30, max: 100, avgAmount: 80000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 45 }, vacation: { days: 20, usageRate: 90 }, remoteWork: { policy: "office", description: "스케줄 근무" } },
 benefits: [{ category: "lifestyle", title: "항공권", description: "직계가족 90% 할인 (ZED)", value: 15000000 }, { category: "financial", title: "학자금", description: "자녀 학자금", value: 10000000 }],
 culture: { score: 8.6, keywords: ["항공권", "여행"], pros: ["항공권 할인 (ZED)", "해외 여행 기회", "대기업 안정성"], cons: ["위계적 문화", "승진 적체", "스케줄 근무 피로"] },
 lastUpdated: "2025-11-23",
 },
 {
 // 2026-12-25 확인 — 부산 본사: https://ceoscoredaily.com/page/view/2026101407581106555 (일부는 서울 근무) · 2021년 650% 합의: https://www.khan.co.kr/article/202109022141005
 id: "hmm",
 name: { ko: "HMM", en: "HMM" },
 industry: "Transport",
 tier: "conglomerate",
 logo: "🚢",
 description:
 "대한민국 해운 재건의 주역. 구 현대상선으로 시작해 산업은행 관리 시절을 거쳐 글로벌 컨테이너 선사 8위로 복귀. 해운 호황기인 2021년에는 기본급 650% 격려금에 합의. 부산 본사 + 세계 70여 항만 네트워크.",
 salary: {
 entry: { base: 60000000, incentive: { target: 10, max: 50, avgAmount: 10000000 } },
 junior: { base: 75000000, incentive: { target: 10, max: 50, avgAmount: 15000000 } },
 senior: { base: 95000000, incentive: { target: 10, max: 50, avgAmount: 25000000 } },
 lead: { base: 120000000, incentive: { target: 10, max: 50, avgAmount: 35000000 } },
 executive: { base: 220000000, incentive: { target: 30, max: 100, avgAmount: 80000000 } },
 },
 workLife: { weeklyHours: { contract: 40, real: 42 }, vacation: { days: 20, usageRate: 80 }, remoteWork: { policy: "office", description: "본사 부산" } },
 benefits: [
 { category: "financial", title: "복지포인트", description: "복지포인트와 명절 상여", value: 2000000 },
 { category: "lifestyle", title: "건강검진", description: "본인·배우자 종합검진", value: 500000 },
 { category: "financial", title: "성과급 PS", description: "2021년 기본급 650% 합의 (보도 기준)", value: 25000000 },
 { category: "growth", title: "해외 지사 파견", description: "북미·유럽·중동 70개 항만 지사 파견 기회" },
 { category: "family", title: "자녀 학자금", description: "초~대학교 학자금 지원", value: 8000000 },
 ],
 culture: {
 score: 8.1,
 keywords: ["해운", "성과급", "부산", "컨테이너선", "글로벌선사", "매각이슈"],
 pros: [
 "해운 호황기의 큰 격려금 (2021년 기본급 650%)",
 "부산 본사 + 글로벌 항만 네트워크",
 "높은 기본급 (신입 6,000만원~)",
 ],
 cons: [
 "산업 사이클에 매우 민감 (운임 폭락 시 성과급 0)",
 "매각 이슈로 인한 불확실성",
 "해운업 특성상 해외 출장·근무 잦음",
 ],
 },
 lastUpdated: "2026-05-22",
 },
];
