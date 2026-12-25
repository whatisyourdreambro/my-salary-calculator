import { CompanyProfile } from "@/types/company";

export const krCompanies_Batch7: CompanyProfile[] = [
  // --- BANKING ---
  {
    id: "hana-bank",
    disclosed: {
      avgSalaryManwon: 12300,
      fiscalYear: "2025",
      avgTenureYears: 15.5,
      source: "이데일리 2026-03-19 — 2025년 사업보고서 공시 인용 (근속 15년6개월)",
      sourceUrl: "https://v.daum.net/v/20260319111404479",
      note: "4대 은행(신한·KB국민·하나 1억2,300만, 우리 1억2,200만원) 중 동률 최고 수준.",
    },
    name: { ko: "하나은행", en: "Hana Bank" },
    industry: "Banking",
    tier: "conglomerate",
    logo: "🏦",
    description: "함께 성장하며 행복을 나누는 금융. 손님의 기쁨, 그 하나를 위해.",
    // 2026-12-25: 11~15년차 1억6,500만원이 같은 쪽에 있는 책임자 평균 1억4,500만원(2025년, 성과급 포함)보다 높아 그 평균으로 맞췄다.
    //   은행연합회 지배구조공시 2026-04-14 https://www.kfb.or.kr/publicdata/other_structure_domestic_view.php?idx=6151 — 관리자 2억400만 · 책임자 1억4,500만 · 사원 8,900만원.
    // 3~5년차 8,600만원은 사원 평균, 6~10년차 1억2,000만원은 사원과 책임자 평균의 가운데(1억1,700만원)와 가까워 총액을 그대로 둔다.
    // 신입 총액도 그대로 — 주요 시중은행 신입 초봉은 6,500만~7,000만원(뉴스토마토 2026-09-15 https://newstomato.com/ReadNews.aspx?no=1313705).
    // 인센티브 = 경영성과급(PS)과 특별보로금. 1인당 평균 2024년 1,019만+100만, 2025년 1,055만+383만원으로 직원 평균 보수의 10.8%다
    //   (은행연합회 2025년 하나은행 경영현황 보고서 26쪽 https://www.kfb.or.kr/publicdata/business_open_report.php). 정기상여는 개인별 책정연봉에 들어 있어 기본급에 둔다.
    //   책임자급이면 약 1,550만원이다. 3~5년차는 신입(1,300만원)보다 작지 않게 두었다. 2026년 지급분도 280%+현금 200만원으로 2025년과 같다.
    //   https://www.hankyung.com/article/2025011332541 · https://www.hankyung.com/article/2026020164191
    salary: {
      entry: { base: 54000000, incentive: { target: 20, max: 45, avgAmount: 13000000 } },
      junior: { base: 73000000, incentive: { target: 20, max: 45, avgAmount: 13000000 } },
      senior: { base: 107000000, incentive: { target: 20, max: 45, avgAmount: 13000000 } },
      lead: { base: 129500000, incentive: { target: 25, max: 50, avgAmount: 15500000 } },
      executive: { base: 230000000, incentive: { target: 40, max: 90, avgAmount: 100000000 } },
    },
    // 직급별 연봉 — 보수체계 연차보고서 공시(뉴스1 2026-03)·금감원 국감자료(이데일리 2023-10)·
    // KPI뉴스 2023-08(신입 초봉)·뉴스투데이 2020-08(대리, 참고용) 기반. 추정 창작 금지.
    careerLevels: [
      {
        group: "행원 → 책임자 → 관리자 (공시·보도 기준)",
        promotionNote:
          "직급 사다리는 행원(계장·대리) → 책임자(과장·차장) → 관리자(부장·지점장) 순. 행원·책임자·관리자급 수치는 보수체계 연차보고서 공시 기반 평균 총급여(2024년)로, 계약 연봉이 아닌 성과급 포함 총액이며 계약직 포함 집계라 정규 행원 실제값과 차이가 있을 수 있음.",
        steps: [
          {
            label: "신입 행원 (초봉)",
            description:
              "1년차. 대졸 신입 기본연봉 4,520만원(KPI뉴스 2023-08, 금감원·채용플랫폼 집계). 기본급 기준으론 5대 은행 중 낮게 집계되나 성과급 포함 시 5,000만원대로 보도됨",
            baseManwon: 4520,
          },
          {
            label: "대리 (행원급)",
            description:
              "4~7년차. 총연봉 6,024만원 — 뉴스투데이 2020-08 보도값(크레딧잡·금감원 기반)으로 시점이 오래돼 참고용. 같은 기사에서 부장 1억552만원",
            totalManwon: 6024,
          },
          {
            label: "행원급 평균 (계장·대리)",
            description:
              "1~8년차 안팎. 2024년 기준 남 9,400·여 8,500만원(표기값은 중간값) — 보수체계 연차보고서 공시, 뉴스1 2026-03 보도",
            totalManwon: 8950,
          },
          {
            label: "책임자급 (과장·차장)",
            description:
              "8~15년차 안팎. 2024년 기준 남 1억4,100·여 1억4,200만원(표기값은 중간값) — 보수체계 연차보고서 공시, 뉴스1 2026-03 보도",
            totalManwon: 14150,
          },
          {
            label: "관리자급 (부장·지점장 등)",
            description:
              "20년차 이상. 2024년 기준 남녀 동일 1억9,900만원 — 보수체계 연차보고서 공시, 뉴스1 2026-03 보도",
            totalManwon: 19900,
          },
          {
            label: "지점장급 (상위 10% 평균)",
            description:
              "지점장·본부 부서장. 2022년 기준 상위 10% 평균 2억884만원 — 금감원 국정감사 제출자료, 이데일리·비즈니스포스트 2023-10 보도. 전체 평균연봉은 1억1,935만원(동일 자료)",
            totalManwon: 20884,
          },
        ],
      },
    ],
    workLife: { weeklyHours: { contract: 40, real: 44 }, vacation: { days: 22, usageRate: 80 }, remoteWork: { policy: "office", description: "영업점 중심 근무, 본부 일부 유연근무" } },
    benefits: [
      { category: "financial", title: "우리사주 / 성과급", description: "사상 최대 실적 기반 고액 성과급", value: 13000000 },
      { category: "family", title: "자녀 학자금", description: "중·고·대학 학자금 전액 지원", value: 12000000 },
    ],
    culture: { score: 8.3, keywords: ["안정", "성과급", "보수적"], pros: ["은행권의 높은 연봉과 성과급", "높은 고용 안정성", "탄탄한 복지 제도"], cons: ["영업점 실적 압박과 KPI", "보수적이고 위계적인 조직 문화"] },
    lastUpdated: "2026-12-25",
  },
  {
    id: "ibk",
    disclosed: {
      avgSalaryManwon: 9426,
      fiscalYear: "2025",
      avgTenureYears: 16.3,
      source:
        "토요경제 2026-06-02 — 은행연합회 경영현황공개보고서 기준 2025년 임직원 1인당 근로소득 9,426만원(전년 8,897만원). 근속 16.3년은 머니투데이 2026-05-05 보도 기준",
      sourceUrl: "http://sateconomy.co.kr/news/view/1065575366612263",
      note: "은행연합회 경영현황 공개보고서의 임직원 1인당 근로소득(무기계약직·임원 포함). 알리오에 공시된 일반정규직만의 2025년 평균은 1억1,544만원.",
    },
    name: { ko: "IBK기업은행", en: "IBK (Industrial Bank of Korea)" },
    industry: "Banking",
    tier: "conglomerate",
    logo: "🏛️",
    description: "기업과 함께 성장하는 국책은행. 참 좋은 은행.",
    // 2026-12-25: 11~15년차 1억4,700만원이 공시된 책임자(4급~팀장) 평균 1억1,700만원(2025년, 성과급 포함)보다 높아 그 평균으로 맞췄다. 다른 은행의 11~15년차와 같은 기준이다.
    //   은행연합회 지배구조공시 2026-03-03 https://www.kfb.or.kr/publicdata/other_structure_domestic_view.php?idx=6008 — 관리자 1억7,400만 · 책임자 1억1,700만 · 행원 등 6,900만원.
    // 3~5년차와 6~10년차는 추정이다. 공시 초임 5,820만원과 일반정규직 평균 1억1,544만원(근속 16.3년)을 직선으로 이으면 4년 6,790만, 8년 8,340만원이다.
    //   행원 등 평균에는 무기계약직이 섞여 있어 6~10년차의 근거로 쓰지 않았다. 알리오 2025년 결산(2026-04-09 제출) https://www.alio.go.kr/item/itemReportTerm.do?apbaId=C0127&reportFormRootNo=2060
    // 인센티브 = 책임자는 성과보수 비중 15.5%(2024) · 14.0%(2025)의 평균(은행연합회 지배구조공시 2026-02-26 idx=5982), 6~10년차는 알리오 성과상여금 비중(초임 9%, 평균 15%)을
    //   연차로 이은 값. 3~5년차는 신입보다 작지 않게 두었다.
    // 신입은 공시 초임과 약 6% 차이(2026년 예산 6,022만원과는 3%)라 그대로 둔다.
    salary: {
      entry: { base: 52000000, incentive: { target: 15, max: 35, avgAmount: 10000000 } },
      junior: { base: 58000000, incentive: { target: 15, max: 35, avgAmount: 10000000 } },
      senior: { base: 73000000, incentive: { target: 15, max: 35, avgAmount: 10500000 } },
      lead: { base: 100000000, incentive: { target: 20, max: 40, avgAmount: 17000000 } },
      executive: { base: 200000000, incentive: { target: 30, max: 60, avgAmount: 70000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 43 }, vacation: { days: 22, usageRate: 85 }, remoteWork: { policy: "office", description: "영업점 중심 근무, 정시 퇴근 문화 정착" } },
    benefits: [
      { category: "financial", title: "공공기관 안정성", description: "준공무원 수준의 고용 안정", value: 0 },
      { category: "family", title: "자녀 학자금", description: "대학 학자금까지 지원", value: 10000000 },
    ],
    culture: { score: 8.1, keywords: ["국책은행", "안정", "워라밸"], pros: ["국책은행 특유의 안정성", "시중은행 대비 양호한 워라밸", "정년 보장"], cons: ["시중은행 대비 다소 낮은 연봉", "공공기관 특유의 경직된 문화"] },
    lastUpdated: "2026-12-25",
  },
  {
    id: "nh-bank",
    name: { ko: "NH농협은행", en: "NH Nonghyup Bank" },
    industry: "Banking",
    tier: "conglomerate",
    logo: "🌾",
    description: "농업인과 국민 모두의 행복한 금융 파트너.",
    // 2026-12-25: 총액은 그대로다. 공시된 책임자 평균 1억5,200만원이 11~15년차 1억5,300만원과, 행원(비정규직 포함) 7,700만원과 책임자 평균의 가운데 1억1,450만원이
    //   6~10년차 1억1,200만원과 맞는다. 은행연합회 지배구조공시 2026-03-06 https://www.kfb.or.kr/publicdata/other_structure_domestic_view.php?idx=6034 (2025년, 180~181쪽).
    // 인센티브 = 같은 공시의 성과보수 비중: 책임자 9.0%(2024) · 9.2%(2025), 행원 7.1% · 7.3%. 종전 18~23%는 2월과 8월 변동성과급까지 더한 상여 비중(24%)에 가까워
    //   다른 은행(경영성과급만)과 기준이 달랐다. 3~10년차는 신입(1,200만원)보다 작지 않게 두었다.
    salary: {
      entry: { base: 53000000, incentive: { target: 18, max: 40, avgAmount: 12000000 } },
      junior: { base: 70000000, incentive: { target: 18, max: 40, avgAmount: 12000000 } },
      senior: { base: 99500000, incentive: { target: 18, max: 40, avgAmount: 12500000 } },
      lead: { base: 139000000, incentive: { target: 22, max: 45, avgAmount: 14000000 } },
      executive: { base: 210000000, incentive: { target: 35, max: 70, avgAmount: 80000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 44 }, vacation: { days: 22, usageRate: 80 }, remoteWork: { policy: "office", description: "전국 단위 영업점 근무, 순환근무 존재" } },
    benefits: [
      { category: "financial", title: "성과급 / 복지", description: "안정적 실적 기반 성과급 지급", value: 15000000 },
      { category: "lifestyle", title: "전국 인프라 / 휴양소", description: "전국 단위 연수원·휴양시설 이용", value: 2000000 },
    ],
    culture: { score: 8.0, keywords: ["안정", "전국망", "보수적"], pros: ["은행권의 높은 안정성", "전국 단위 탄탄한 영업 기반", "넉넉한 복지와 휴양 인프라"], cons: ["전국 순환근무에 따른 잦은 이동", "보수적이고 위계적인 조직 문화"] },
    lastUpdated: "2026-12-25",
  },

  // --- SECURITIES ---
  {
    id: "korea-investment",
    // 2026-08-30 정본 통일: 리더스인덱스 보도값(1억8,174만)과 DART 직접 집계(1억8,407만)가
    // 리포트 간 233만원 어긋나던 것을 DART 사업보고서 정본으로 통일 (TOP100 리포트와 일치)
    disclosed: {
      avgSalaryManwon: 18407,
      fiscalYear: "2025",
      source:
        "DART 2025 사업보고서 — 직원 평균 급여 직접 집계 (TOP100 리포트와 동일 소스)",
      sourceUrl: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260515000880",
      note: "급여 총액 ÷ 연말 인원(증권업 4위 수준). 사업보고서의 1인평균 급여액은 1억9,322만원.",
    },
    name: { ko: "한국투자증권", en: "Korea Investment & Securities" },
    industry: "Securities",
    tier: "conglomerate",
    logo: "📈",
    description: "대한민국 대표 투자은행. 진정한 투자의 가치.",
    salary: {
      entry: { base: 58000000, incentive: { target: 30, max: 100, avgAmount: 25000000 } },
      junior: { base: 72000000, incentive: { target: 30, max: 100, avgAmount: 35000000 } },
      senior: { base: 100000000, incentive: { target: 40, max: 150, avgAmount: 55000000 } },
      lead: { base: 140000000, incentive: { target: 50, max: 200, avgAmount: 80000000 } },
      executive: { base: 260000000, incentive: { target: 80, max: 300, avgAmount: 160000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 50 }, vacation: { days: 20, usageRate: 65 }, remoteWork: { policy: "office", description: "여의도 본사 근무, 부서별 강도 차이 큼" } },
    benefits: [
      { category: "financial", title: "고액 성과급", description: "업계 최고 수준 PS·인센티브", value: 40000000 },
      { category: "growth", title: "전문가 성장", description: "IB·운용 등 금융 전문성 축적", value: 5000000 },
    ],
    culture: { score: 8.2, keywords: ["성과주의", "고연봉", "여의도"], pros: ["증권업계 최정상급 보상 체계", "강력한 IB·리테일 경쟁력", "성과에 따른 파격적 보상"], cons: ["부서별 편차가 큰 업무 강도", "실적에 따른 변동성과 압박"] },
    lastUpdated: "2026-05-15",
  },
  {
    id: "kiwoom",
    name: { ko: "키움증권", en: "Kiwoom Securities" },
    industry: "Securities",
    tier: "conglomerate",
    logo: "🦁",
    description: "대한민국 1등 온라인 증권사. 영웅문의 키움.",
    salary: {
      entry: { base: 56000000, incentive: { target: 25, max: 80, avgAmount: 20000000 } },
      junior: { base: 70000000, incentive: { target: 25, max: 80, avgAmount: 28000000 } },
      senior: { base: 95000000, incentive: { target: 35, max: 120, avgAmount: 45000000 } },
      lead: { base: 130000000, incentive: { target: 45, max: 160, avgAmount: 65000000 } },
      executive: { base: 230000000, incentive: { target: 70, max: 250, avgAmount: 130000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 46 }, vacation: { days: 20, usageRate: 75 }, remoteWork: { policy: "office", description: "여의도 본사 근무, 영업점 비중 낮음" } },
    benefits: [
      { category: "financial", title: "성과급", description: "리테일 실적 기반 고액 성과급", value: 25000000 },
      { category: "lifestyle", title: "수수료 / 복지", description: "임직원 거래 수수료 우대 및 복지포인트", value: 2000000 },
    ],
    culture: { score: 8.0, keywords: ["효율", "온라인1등", "성과급"], pros: ["온라인 리테일 1위의 수익성", "효율 중심의 슬림한 조직 운영", "준수한 성과급 수준"], cons: ["오프라인 영업·IB 비중이 낮음", "효율 중시 문화로 인력 여유 부족"] },
    lastUpdated: "2026-05-15",
  },

  // --- INSURANCE / CARD ---
  {
    id: "samsung-life",
    name: { ko: "삼성생명", en: "Samsung Life Insurance" },
    industry: "Insurance",
    tier: "conglomerate",
    logo: "🛡️",
    description: "대한민국 1등 생명보험사. 2025년 공시 평균 연봉 1억 5,500만원.",
    salary: {
      // 2026-12-25: 총액은 그대로 두고 기본급과 성과급을 다시 나눴다. 성과급 = 최근 세 해 OPI 평균(연봉의 36%) — 2023년분 29%(뉴데일리경제 2024-02-05
      //   https://biz.newdaily.co.kr/site/data/html/2024/02/05/2024020500170.html) · 2024년분 38% · 2025년분 41%(머니투데이 2026-02-13). 종전 비율(신입 27%)은 같은 쪽의 '41%'와 어긋났다.
      //   신입 기본급 5,200만원은 대형 보험사 초봉 4,000만원 후반~5,000만원 초반(머니투데이 2026-03-24 https://v.daum.net/v/20260324114403869)과 맞는다.
      entry: { base: 52000000, incentive: { target: 36, max: 50, avgAmount: 19000000 } },
      junior: { base: 66000000, incentive: { target: 36, max: 50, avgAmount: 24000000 } },
      senior: { base: 92000000, incentive: { target: 36, max: 50, avgAmount: 33000000 } },
      lead: { base: 129000000, incentive: { target: 36, max: 50, avgAmount: 46000000 } },
      // 임원 합계 4억6,200만원 = 2025년 사업보고서 미등기임원 1인평균(57명, rcpNo=20260331004244). 기본급은 추정, 나머지를 성과급 칸에 둔다
      executive: { base: 250000000, incentive: { target: 45, max: 100, avgAmount: 212000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 44 }, vacation: { days: 22, usageRate: 80 }, remoteWork: { policy: "office", description: "선택근무제 운영" } },
    // 복지: 삼성 채용 홈페이지 https://www.samsungcareers.com/subsid/detail/E11 안내. 근거 없던 연 환산 금액은 뺐다(2026-12-25)
    benefits: [
      { category: "financial", title: "삼성 성과급 (OPI/TAI)", description: "삼성 그룹 공통 성과인센티브" },
      { category: "health", title: "임직원 보험 / 검진", description: "본인·배우자·자녀 단체보험, 정기 검진" },
    ],
    culture: { score: 8.3, keywords: ["삼성", "안정", "1등"], pros: ["삼성 브랜드의 안정성과 복지", "생보업계 1위 지위", "체계적인 시스템과 교육"], cons: ["보수적이고 위계적인 조직 문화", "보험업 성장 둔화에 따른 부담"] },
    lastUpdated: "2026-12-25",
  },
  {
    id: "samsung-card",
    name: { ko: "삼성카드", en: "Samsung Card" },
    industry: "Card / Finance",
    tier: "conglomerate",
    logo: "💳",
    description: "고객의 일상을 더 가치 있게. 삼성카드.",
    salary: {
      entry: { base: 55000000, incentive: { target: 20, max: 50, avgAmount: 14000000 } },
      junior: { base: 69000000, incentive: { target: 20, max: 50, avgAmount: 19000000 } },
      senior: { base: 93000000, incentive: { target: 20, max: 50, avgAmount: 29000000 } },
      lead: { base: 128000000, incentive: { target: 25, max: 60, avgAmount: 43000000 } },
      executive: { base: 240000000, incentive: { target: 45, max: 100, avgAmount: 110000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 43 }, vacation: { days: 22, usageRate: 85 }, remoteWork: { policy: "hybrid", description: "거점오피스 및 재택 병행, 유연근무 정착" } },
    benefits: [
      { category: "financial", title: "삼성 성과급 (OPI/TAI)", description: "삼성 그룹 공통 성과인센티브", value: 18000000 },
      { category: "lifestyle", title: "복지포인트 / 수수료 우대", description: "복지포인트 지급 및 임직원 카드 혜택", value: 3000000 },
    ],
    culture: { score: 8.4, keywords: ["삼성", "워라밸", "데이터"], pros: ["삼성 금융계열 중 양호한 워라밸", "데이터 기반 사업 역량", "안정적인 복지와 성과급"], cons: ["카드업 수익성 악화 압박", "보수적인 의사결정 구조"] },
    lastUpdated: "2026-05-15",
  },
  {
    id: "hyundai-card",
    name: { ko: "현대카드", en: "Hyundai Card" },
    industry: "Card / Finance",
    tier: "conglomerate",
    logo: "🖤",
    description: "남다른 디자인과 데이터. 금융을 넘어선 라이프 브랜드.",
    salary: {
      entry: { base: 56000000, incentive: { target: 20, max: 55, avgAmount: 15000000 } },
      junior: { base: 71000000, incentive: { target: 20, max: 55, avgAmount: 21000000 } },
      senior: { base: 97000000, incentive: { target: 25, max: 60, avgAmount: 32000000 } },
      lead: { base: 135000000, incentive: { target: 30, max: 70, avgAmount: 48000000 } },
      executive: { base: 250000000, incentive: { target: 50, max: 110, avgAmount: 120000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 47 }, vacation: { days: 20, usageRate: 75 }, remoteWork: { policy: "office", description: "여의도 본사 출근 중심, 자율좌석제 운영" } },
    benefits: [
      { category: "lifestyle", title: "라이브러리 / 사옥 인프라", description: "디자인·뮤직 라이브러리 등 사내 문화공간", value: 2000000 },
      { category: "growth", title: "디지털·데이터 역량", description: "데이터 사이언스 중심 전문성 성장 기회", value: 5000000 },
    ],
    culture: { score: 8.0, keywords: ["디자인", "데이터", "강도"], pros: ["업계 선도적인 브랜드·디자인 역량", "데이터 기반의 혁신 문화", "세련된 사옥과 사내 인프라"], cons: ["타 카드사 대비 높은 업무 강도", "강한 성과주의와 빠른 업무 속도"] },
    lastUpdated: "2026-05-15",
  },

  // --- GAME ---
  {
    id: "nexon",
    name: { ko: "넥슨", en: "Nexon Korea" },
    industry: "Game",
    tier: "unicorn",
    logo: "🎮",
    description: "대한민국 No.1 게임 기업. 새로운 재미를 향한 끝없는 도전.",
    salary: {
      entry: { base: 60000000, incentive: { target: 15, max: 50, avgAmount: 12000000 } },
      junior: { base: 75000000, incentive: { target: 15, max: 50, avgAmount: 18000000 } },
      senior: { base: 100000000, incentive: { target: 20, max: 60, avgAmount: 28000000 } },
      lead: { base: 140000000, incentive: { target: 25, max: 80, avgAmount: 45000000 } },
      executive: { base: 260000000, incentive: { target: 40, max: 120, avgAmount: 130000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 45 }, vacation: { days: 20, usageRate: 85 }, remoteWork: { policy: "hybrid", description: "판교 사옥 중심, 부서별 유연·재택 병행" } },
    benefits: [
      { category: "family", title: "자녀 보육 / 어린이집", description: "사내 어린이집 운영 및 양육 지원", value: 6000000 },
      { category: "lifestyle", title: "사내 복지 인프라", description: "구내식당·피트니스 등 판교 사옥 인프라", value: 3000000 },
    ],
    culture: { score: 8.4, keywords: ["판교", "라이브게임", "안정"], pros: ["국내 1위 게임사의 안정적인 라이브 매출", "업계 상위권 연봉과 복지", "다양한 IP와 프로젝트 경험"], cons: ["대기업화에 따른 다소 느린 의사결정", "프로젝트 부서별 업무 강도 편차"] },
    lastUpdated: "2026-05-15",
  },
  {
    id: "smilegate",
    name: { ko: "스마일게이트", en: "Smilegate" },
    industry: "Game",
    tier: "unicorn",
    logo: "😊",
    description: "크로스파이어와 로스트아크. 세상을 즐겁게 변화시키는 게임.",
    salary: {
      entry: { base: 58000000, incentive: { target: 15, max: 50, avgAmount: 11000000 } },
      junior: { base: 73000000, incentive: { target: 15, max: 50, avgAmount: 17000000 } },
      senior: { base: 97000000, incentive: { target: 20, max: 60, avgAmount: 27000000 } },
      lead: { base: 135000000, incentive: { target: 25, max: 80, avgAmount: 42000000 } },
      executive: { base: 245000000, incentive: { target: 40, max: 120, avgAmount: 115000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 45 }, vacation: { days: 20, usageRate: 85 }, remoteWork: { policy: "hybrid", description: "판교 사옥 중심, 부서별 유연근무 운영" } },
    benefits: [
      { category: "lifestyle", title: "사내 식음 / 카페", description: "구내식당·카페 등 사옥 복지 시설", value: 3000000 },
      { category: "financial", title: "성과 인센티브", description: "흥행작 기반 프로젝트 인센티브", value: 12000000 },
    ],
    culture: { score: 8.2, keywords: ["로스트아크", "크로스파이어", "복지"], pros: ["크로스파이어 해외 매출 기반의 탄탄한 재무", "로스트아크 성공으로 높아진 위상", "준수한 복지와 사옥 인프라"], cons: ["비상장사 특성상 보상 투명성 한계", "프로젝트별 성과 편차"] },
    lastUpdated: "2026-05-15",
  },
  {
    id: "com2us",
    name: { ko: "컴투스", en: "Com2uS" },
    industry: "Game",
    tier: "conglomerate",
    logo: "⚔️",
    description: "서머너즈 워의 글로벌 모바일 게임 기업.",
    salary: {
      entry: { base: 52000000, incentive: { target: 12, max: 40, avgAmount: 8000000 } },
      junior: { base: 65000000, incentive: { target: 12, max: 40, avgAmount: 12000000 } },
      senior: { base: 87000000, incentive: { target: 18, max: 50, avgAmount: 20000000 } },
      lead: { base: 120000000, incentive: { target: 22, max: 65, avgAmount: 32000000 } },
      executive: { base: 215000000, incentive: { target: 35, max: 100, avgAmount: 90000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 45 }, vacation: { days: 20, usageRate: 80 }, remoteWork: { policy: "office", description: "가산디지털단지 사옥 출근 중심" } },
    benefits: [
      { category: "lifestyle", title: "구내식당 / 복지포인트", description: "사내 식음 지원 및 복지포인트 지급", value: 2500000 },
      { category: "growth", title: "글로벌 서비스 경험", description: "글로벌 모바일 게임 운영 역량 축적", value: 3000000 },
    ],
    culture: { score: 7.8, keywords: ["모바일", "글로벌", "서머너즈워"], pros: ["서머너즈 워 기반 글로벌 서비스 노하우", "모바일 게임 운영 전문성", "꾸준한 글로벌 매출 기반"], cons: ["원게임 의존도와 신작 흥행 부담", "업계 상위권 대비 다소 낮은 보상"] },
    lastUpdated: "2026-05-15",
  },

  // --- IT SERVICES / SECURITY ---
  {
    id: "douzone",
    name: { ko: "더존비즈온", en: "Douzone Bizon" },
    industry: "IT Services",
    tier: "conglomerate",
    logo: "📊",
    description: "대한민국 대표 ERP·핀테크 기업. 기업의 디지털 혁신 파트너.",
    salary: {
      entry: { base: 46000000, incentive: { target: 10, max: 25, avgAmount: 5000000 } },
      junior: { base: 58000000, incentive: { target: 10, max: 25, avgAmount: 8000000 } },
      senior: { base: 78000000, incentive: { target: 12, max: 30, avgAmount: 14000000 } },
      lead: { base: 105000000, incentive: { target: 15, max: 35, avgAmount: 22000000 } },
      executive: { base: 185000000, incentive: { target: 25, max: 55, avgAmount: 55000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 44 }, vacation: { days: 20, usageRate: 75 }, remoteWork: { policy: "office", description: "강촌·서울 사옥 근무, 일부 유연근무 운영" } },
    benefits: [
      { category: "lifestyle", title: "강촌캠퍼스 인프라", description: "자연 친화적 강촌 사옥 및 복지 시설", value: 2000000 },
      { category: "growth", title: "ERP·클라우드 전문성", description: "기업용 SW·클라우드 직무 역량 성장", value: 3000000 },
    ],
    culture: { score: 7.7, keywords: ["ERP", "안정", "성장"], pros: ["국내 ERP 시장 1위의 안정적 사업", "클라우드·핀테크로의 확장성", "쾌적한 강촌캠퍼스 환경"], cons: ["대형 IT기업 대비 낮은 연봉 수준", "다소 보수적인 조직 문화"] },
    lastUpdated: "2026-05-15",
  },
  {
    id: "ahnlab",
    name: { ko: "안랩", en: "AhnLab" },
    industry: "IT Services",
    tier: "conglomerate",
    logo: "🛡️",
    description: "대한민국 대표 정보보안 기업. 안전한 디지털 세상을 만든다.",
    salary: {
      entry: { base: 48000000, incentive: { target: 10, max: 25, avgAmount: 5000000 } },
      junior: { base: 60000000, incentive: { target: 10, max: 25, avgAmount: 8000000 } },
      senior: { base: 80000000, incentive: { target: 12, max: 30, avgAmount: 14000000 } },
      lead: { base: 108000000, incentive: { target: 15, max: 35, avgAmount: 22000000 } },
      executive: { base: 190000000, incentive: { target: 25, max: 55, avgAmount: 55000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 43 }, vacation: { days: 20, usageRate: 85 }, remoteWork: { policy: "hybrid", description: "판교 본사 중심, 직무별 유연·재택 병행" } },
    benefits: [
      { category: "growth", title: "보안 전문성 / 교육", description: "정보보안 분야 전문 교육 및 자격 지원", value: 3000000 },
      { category: "lifestyle", title: "워라밸 / 복지포인트", description: "안정적 근무 환경 및 복지포인트 지급", value: 2000000 },
    ],
    culture: { score: 8.0, keywords: ["보안", "안정", "워라밸"], pros: ["국내 정보보안 1위 기업의 안정성", "보안 분야 전문성 성장에 유리", "양호한 워라밸과 근무 환경"], cons: ["대형 IT기업 대비 낮은 연봉", "보안업 특성상 정체된 성장성"] },
    lastUpdated: "2026-05-15",
  },

  // --- PLATFORM / COMMERCE ---
  {
    id: "daangn",
    name: { ko: "당근마켓", en: "Daangn (Karrot)" },
    industry: "Platform",
    tier: "unicorn",
    logo: "🥕",
    description: "당신 근처의 지역 생활 커뮤니티. 가깝고 따뜻한 동네 연결.",
    salary: {
      entry: { base: 60000000, incentive: { target: 0, max: 0, avgAmount: 0 } },
      junior: { base: 78000000, incentive: { target: 0, max: 0, avgAmount: 0 } },
      senior: { base: 105000000, incentive: { target: 0, max: 0, avgAmount: 0 } },
      lead: { base: 145000000, incentive: { target: 10, max: 25, avgAmount: 18000000 } },
      executive: { base: 230000000, incentive: { target: 20, max: 50, avgAmount: 70000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 43 }, vacation: { days: 20, usageRate: 90 }, remoteWork: { policy: "hybrid", description: "유연한 출퇴근과 자율적 재택 병행" } },
    benefits: [
      { category: "growth", title: "스톡옵션", description: "유니콘 성장 기반 스톡옵션 부여", value: 15000000 },
      { category: "lifestyle", title: "자율 근무 / 식대", description: "자율적 근무 문화 및 식대·복지 지원", value: 3000000 },
    ],
    culture: { score: 8.6, keywords: ["수평", "자율", "성장"], pros: ["수평적이고 자율적인 조직 문화", "1위 지역 커뮤니티 플랫폼", "흑자 전환으로 입증된 성장성"], cons: ["수익화 모델 확장에 대한 과제", "빠른 성장에 따른 잦은 조직 변화"] },
    lastUpdated: "2026-05-15",
  },
  {
    id: "musinsa",
    name: { ko: "무신사", en: "Musinsa" },
    industry: "Commerce",
    tier: "unicorn",
    logo: "🧥",
    description: "대한민국 No.1 패션 플랫폼. 다 무신사랑 해.",
    salary: {
      entry: { base: 50000000, incentive: { target: 10, max: 25, avgAmount: 5000000 } },
      junior: { base: 64000000, incentive: { target: 10, max: 25, avgAmount: 8000000 } },
      senior: { base: 88000000, incentive: { target: 12, max: 30, avgAmount: 15000000 } },
      lead: { base: 125000000, incentive: { target: 18, max: 40, avgAmount: 28000000 } },
      executive: { base: 220000000, incentive: { target: 30, max: 70, avgAmount: 80000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 47 }, vacation: { days: 15, usageRate: 75 }, remoteWork: { policy: "office", description: "성수동 사옥 출근 중심" } },
    benefits: [
      { category: "lifestyle", title: "임직원 패션 할인", description: "무신사 스토어 임직원 구매 할인 혜택", value: 3000000 },
      { category: "growth", title: "이커머스·패션 성장", description: "급성장 패션 플랫폼 직무 경험 축적", value: 4000000 },
    ],
    culture: { score: 7.8, keywords: ["패션", "성장", "스피드"], pros: ["국내 1위 패션 플랫폼의 성장세", "트렌디한 패션·브랜드 사업 경험", "임직원 패션 할인 등 업종 특화 복지"], cons: ["빠른 성장에 따른 높은 업무 강도", "잦은 조직 개편과 변화"] },
    lastUpdated: "2026-05-15",
  },
];
