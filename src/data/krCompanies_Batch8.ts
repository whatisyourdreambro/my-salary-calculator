import { CompanyProfile } from "@/types/company";

export const krCompanies_Batch8: CompanyProfile[] = [
  // --- CONSTRUCTION ---
  {
    id: "gs-enc",
    name: { ko: "GS건설", en: "GS E&C" },
    industry: "Construction",
    tier: "conglomerate",
    logo: "🏗️",
    description: "자이(Xi). 사람과 자연을 생각하는 건설 명가.",
    // 2026-12-25: 11~15년차 1억4,700만원이 공시 평균(1억500만원, 근속 15.4년)의 1.48배라 사업보고서에 맞춰 다시 계산했다. 직원 대부분이 기술·사무직이다.
    //   2025년 남성 4,380명의 부문별 평균 급여를 인원으로 가중하면 1억1,100만원, 근속 16.0년(성과급 포함, 기간제 1,320명도 섞여 있다) https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260701000624
    //   신입 6,400만원(1.5년)과 이 값을 직선으로 이으면 한 해 약 324만원 → 4년 7,200만 · 8년 8,500만 · 13년 1억100만원. 성과급 비중은 신입과 같게 두었다.
    //   성과급은 2024년 미지급(https://mbiz.heraldcorp.com/article/3370347), 2025년에 다시 지급했지만 지급률 보도가 없다. 신입 초봉도 회사 이름이 있는 보도가 없어 그대로.
    salary: {
      entry: { base: 54000000, incentive: { target: 15, max: 30, avgAmount: 10000000 } },
      junior: { base: 61000000, incentive: { target: 15, max: 30, avgAmount: 11000000 } },
      senior: { base: 71500000, incentive: { target: 15, max: 30, avgAmount: 13500000 } },
      lead: { base: 85000000, incentive: { target: 15, max: 30, avgAmount: 16000000 } },
      executive: { base: 205000000, incentive: { target: 30, max: 60, avgAmount: 75000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 48 }, vacation: { days: 15, usageRate: 70 }, remoteWork: { policy: "office", description: "현장 중심 근무" } },
    benefits: [
      { category: "financial", title: "해외수당", description: "해외 현장 근무 시 가산", value: 15000000 },
      { category: "family", title: "자녀 학자금", description: "중·고·대학 전액 지원", value: 10000000 },
    ],
    culture: { score: 7.5, keywords: ["자이", "현장", "전통"], pros: ["자이 브랜드 파워와 주택 사업 경쟁력", "건설업계 상위권 연봉", "GS그룹 계열의 안정성"], cons: ["검단 사고 이후 다소 위축된 분위기", "현장 근무의 높은 강도"] },
    lastUpdated: "2026-12-25",
  },
  {
    id: "hdc-hyundai",
    name: { ko: "HDC현대산업개발", en: "HDC Hyundai Development" },
    industry: "Construction",
    tier: "conglomerate",
    logo: "🏢",
    description: "2026년 아이파크현대산업개발로 개명.",
    // 2026-12-25: 인센티브(연봉의 17~30%)를 실제 지급에 맞춰 낮췄다. 2023~2025년에는 성과급이 없었고 2026년 7월에 4년 만에 기본급·인정근로수당·직책급을 더한 금액의 50% 로 합의했다
    //   https://newsway.co.kr/news/view?ud=2026071615412155609 · https://www.sisajournal-e.com/news/articleView.html?idxno=403072 (2024년 미지급)
    //   → 한 달 치의 50% ÷ 12 = 연봉의 약 4.2%, 세 해 평균 1.4%. base 는 그대로 — 근속 10.9년 추정이 공시 평균 9,000만원의 1.40배 → 1.11배가 됐다.
    salary: {
      entry: { base: 53000000, incentive: { target: 15, max: 30, avgAmount: 500000 } },
      junior: { base: 65000000, incentive: { target: 15, max: 30, avgAmount: 1000000 } },
      senior: { base: 85000000, incentive: { target: 15, max: 30, avgAmount: 1000000 } },
      lead: { base: 108000000, incentive: { target: 15, max: 30, avgAmount: 1500000 } },
      executive: { base: 195000000, incentive: { target: 30, max: 60, avgAmount: 65000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 48 }, vacation: { days: 15, usageRate: 68 }, remoteWork: { policy: "office", description: "현장 중심 근무" } },
    benefits: [
      { category: "financial", title: "주택자금", description: "임직원 주택 구입 자금 대출", value: 5000000 },
      { category: "lifestyle", title: "복지포인트", description: "연간 복지포인트 지급", value: 1500000 },
    ],
    culture: { score: 7.0, keywords: ["디벨로퍼", "아이파크", "현장"], pros: ["디벨로퍼 사업 모델의 높은 수익성", "아이파크 브랜드", "용산 등 굵직한 개발 사업 경험"], cons: ["광주 붕괴 사고 이후 신뢰 회복 과제", "보수적이고 경직된 조직 문화"] },
    lastUpdated: "2026-12-25",
  },
  {
    id: "samsung-engineering",
    name: { ko: "삼성E&A (삼성엔지니어링)", en: "Samsung E&A" },
    industry: "Construction",
    tier: "conglomerate",
    logo: "🏭",
    description: "글로벌 EPC 기업. 플랜트 엔지니어링의 강자.",
    salary: {
      // 2026-12-25: OPI 상한은 연봉의 50%(아주경제 2026-11-10 https://www.ajunews.com/view/20261110155840823)라 max 를 40 에서 50 으로, target 은 신입 평균 비율(24%)로 맞췄다.
      entry: { base: 55000000, incentive: { target: 24, max: 50, avgAmount: 13000000 } },
      junior: { base: 68000000, incentive: { target: 24, max: 50, avgAmount: 18000000 } },
      senior: { base: 90000000, incentive: { target: 24, max: 50, avgAmount: 27000000 } },
      lead: { base: 118000000, incentive: { target: 24, max: 50, avgAmount: 38000000 } },
      // 임원 합계 4억3,500만원 = 2025년 사업보고서 미등기임원 1인평균(55명, rcpNo=20260311003927). 기본급은 추정, 나머지를 성과급 칸에 둔다
      executive: { base: 215000000, incentive: { target: 35, max: 70, avgAmount: 220000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 47 }, vacation: { days: 20, usageRate: 75 }, remoteWork: { policy: "office", description: "본사 및 해외 현장 근무" } },
    // 복지: 삼성 채용 홈페이지 https://www.samsungcareers.com/subsid/detail/D80 안내. 근거 없던 해외 수당 연 2,000만원·학자금 연 1,200만원은 뺐다(2026-12-25)
    benefits: [
      { category: "health", title: "건강검진·의료비", description: "본인·배우자 종합검진, 가족 실손의료비" },
      { category: "family", title: "자녀 학자금", description: "유치원~대학 학자금 지원" },
    ],
    culture: { score: 7.7, keywords: ["EPC", "삼성", "해외"], pros: ["삼성 계열의 안정적 처우와 시스템", "글로벌 플랜트 프로젝트 경험", "2026년 12월 격려금 지급"], cons: ["해외 현장 장기 파견 부담", "프로젝트 수주 사이클에 따른 변동성"] },
    lastUpdated: "2026-12-25",
  },

  // --- PUBLIC ENERGY ---
  {
    id: "kepco",
    // 알리오 2025년 결산 원문(2026-12-25). 상장사라 DART 에도 직원 급여가 있지만 기준이 달라(전년 대비 +1.9%, 알리오는 +8.5%) 카드에 함께 쓰지 않는다
    disclosed: {
      avgSalaryManwon: 9638,
      fiscalYear: "2025",
      avgTenureYears: 15.9,
      source:
        "알리오(공공기관 경영정보 공개시스템) 2025년 결산 직원 평균보수 공시 (기준일 2025-12-31, 2026-09-22 제출) — 원문 표 직접 확인",
      sourceUrl: "https://www.alio.go.kr/item/itemReportTerm.do?apbaId=C0247&reportFormRootNo=2060",
      note: "정규직 1인당 평균보수(성과상여금 2,391만원 포함 총액)로 2024년 8,884만원보다 8.5% 올랐습니다. 금감원 사업보고서(DART)의 평균은 산정 방식이 달라 이 값과 다릅니다. 신입 초임은 2025년 결산 4,721만원(기본급 4,051만원+수당, 성과급 제외)·2026년 예산 4,886만원.",
    },
    name: { ko: "한국전력공사", en: "KEPCO" },
    industry: "Energy",
    tier: "conglomerate",
    logo: "💡",
    description: "송배전과 전기 판매를 맡는 공기업.",
    // 직급별 연봉: 신입은 성과급까지 받는 2년차, 3~15년차는 공시 초임과 평균보수 사이를 근속으로 이은 추정, 임원은 상임이사 공시값 — 계산은 src/data/publicPay.ts publicPayEstimate.
    // target·max 는 2025년 평균 성과상여금 ÷ 평균 기본급(임원은 상임이사 성과급 ÷ 기본급), 화면에는 1인 평균 금액을 쓴다.
    salary: {
      entry: { base: 47300000, incentive: { target: 39, max: 39, avgAmount: 15700000 } },
      junior: { base: 50800000, incentive: { target: 39, max: 39, avgAmount: 16700000 } },
      senior: { base: 57900000, incentive: { target: 39, max: 39, avgAmount: 19100000 } },
      lead: { base: 66500000, incentive: { target: 39, max: 39, avgAmount: 22000000 } },
      executive: { base: 138340000, incentive: { target: 62, max: 62, avgAmount: 86070000 } },
    },
    // 2026-12-25 근무 형태·복지·장단점은 확인한 값만 — 연차는 법정 15일, 사용률·실근무시간은 출처가 없는 참고값이라 화면에 추정이라고 쓴다.
    // 유연근무·육아휴직 2025년: 사업보고서(2026-03-17 제출 — 쪽 맨 아래 표와 같은 값, 알리오 2140 은 세는 범위가 달라 선택근무 10,569명). 학자금 대부(이자 없음)와 상환금 지원(학기 최대 200만원)·사택·합숙소: 2080.
    // 경영평가 성과급 1인 평균 2023년 271만원 · 2025년 1,195만원: 경북매일 2026-09-30. 평가 등급 A(2024·2025년도): 재정경제부 2026-06-19
    workLife: {
      weeklyHours: { contract: 40, real: 42 },
      vacation: { days: 15, usageRate: 88 },
      remoteWork: { policy: "office", description: "선택근무 12,590명·재택 152명(2025년)" },
    },
    benefits: [
      { category: "family", title: "사택 및 기숙사", description: "전국 사업소 사택·합숙소 운영" },
      { category: "financial", title: "자녀 학자금", description: "대학생 자녀 무이자 대부" },
    ],
    culture: {
      score: 7.8,
      keywords: ["공기업", "안정", "복지"],
      pros: ["평균 근속 15.9년", "2년 연속 경영평가 우수(A)", "육아휴직 885명(2025년)"],
      cons: ["본사 전남 나주", "경영평가 성과급 변동(271만~1,195만원)"],
    },
    lastUpdated: "2026-12-25",
  },
  {
    id: "kogas",
    name: { ko: "한국가스공사", en: "KOGAS" },
    industry: "Energy",
    tier: "conglomerate",
    logo: "🔥",
    description: "친환경 에너지 기업. 천연가스로 여는 미래.",
    // 알리오 2025년 결산 공시 확정치 — careerLevels 공기업 확대 (2026-08-31, 적대적 재검증 통과)
    disclosed: {
      avgSalaryManwon: 10609,
      fiscalYear: "2025",
      avgTenureYears: 16.7,
      source:
        "알리오(공공기관 경영정보 공개시스템) 2025년 결산 직원 평균보수 공시 (기준일 2025-12-31, 2026-04 제출) — 원문 표 직접 확인",
      sourceUrl: "https://www.alio.go.kr/item/itemReportTerm.do?apbaId=C0147&reportFormRootNo=2060",
      note: "일반정규직 1인당 평균보수(성과상여금 1,847만원 포함 총액). 경영평가 등급에 따라 성과급이 크게 변동해 2024년 결산은 9,402만원. 신입 초임은 2025년 결산 5,085만원(기본급 3,454만원, 성과급 미포함).",
    },
    // 직급별 연봉 — 알리오 경영공시(평균보수·초임·임원연봉) 확정치만, 2026-08-31 원문 재검증 통과.
    // 중간 직급(과장·차장·부장)별 확정치는 공시·국감 어디에도 없어 미수록 (추정 금지).
    careerLevels: [
      {
        group: "신입 → 전 직원 평균 → 임원 (알리오 경영공시 확정치)",
        promotionNote:
          "중간 직급(과장·차장·부장급 등)별 평균연봉 확정치는 알리오 공시·국정감사 보도 어디에서도 공개되지 않아 수록하지 않음. 평균보수는 성과상여금·교대근무 수당 포함 총액 기준 — 2022년 억대연봉자 1,415명 중 577명이 24시간 가스공급을 위한 장기근속 교대근무자였음(노컷뉴스 2023-02-17). 경영평가 등급에 따라 성과급이 크게 출렁여 연도별 평균이 1,000만원 이상 변동(2024년 9,402만→2025년 1억 609만원).",
        steps: [
          {
            label: "신입사원 초임 (대졸 최하위 직급)",
            description:
              "1년차. 2025년 결산 5,085만원(기본급 3,454만원+고정·실적수당, 성과급 미포함) — 알리오 경영공시(기준일 2025-12-31, 2026-04 제출). 2026년 예산 기준은 5,263만원",
            baseManwon: 3454,
            totalManwon: 5085,
          },
          {
            label: "전 직원 평균 (직급 무관)",
            description:
              "평균 근속 16.7년(200개월) 시점의 일반정규직 전체 평균. 2025년 결산 1인당 평균보수 1억 609만원(성과상여금 1,847만원 포함 총액) — 알리오 경영공시 2026-04. 2024년 결산은 9,402만원으로 성과급 규모 따라 연도별 변동 큼",
            totalManwon: 10609,
          },
          {
            label: "상임이사 (임원)",
            description:
              "임원급. 2025년 결산 1억 8,583만원(기본급 1억 2,664만원+경영평가 성과급 5,919만원) — 알리오 임원연봉 공시 2026-04. 상임감사는 1억 7,597만원",
            baseManwon: 12664,
            totalManwon: 18583,
          },
          {
            label: "사장 (기관장)",
            description:
              "기관장. 2025년 결산 2억 5,079만원(기본급 1억 5,830만원+경영평가 성과급 9,248만원) — 알리오 임원연봉 공시 2026-04",
            baseManwon: 15830,
            totalManwon: 25079,
          },
        ],
      },
    ],
    // 2026-12-25 직급별 연봉은 알리오 공시(C0147)로 계산 — src/data/publicPay.ts publicPayEstimate. 임원은 상임이사 공시값
    salary: {
      entry: { base: 50900000, incentive: { target: 33, max: 33, avgAmount: 11600000 } },
      junior: { base: 56200000, incentive: { target: 33, max: 33, avgAmount: 11800000 } },
      senior: { base: 65700000, incentive: { target: 33, max: 33, avgAmount: 13800000 } },
      lead: { base: 77600000, incentive: { target: 33, max: 33, avgAmount: 16400000 } },
      executive: { base: 126640000, incentive: { target: 47, max: 47, avgAmount: 59190000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 42 }, vacation: { days: 21, usageRate: 87 }, remoteWork: { policy: "office", description: "선택근무 2,200명·시차출퇴근 685명(2025년)" } },
    benefits: [
      { category: "family", title: "사택 제공", description: "대구 본사 및 생산기지 사택 지원", value: 6000000 },
      { category: "financial", title: "자녀 학자금", description: "대학생 자녀 무이자 대부, 졸업 뒤 상환" }, // 알리오 2080: 졸업 뒤 3년 거치 3년 상환
    ],
    culture: { score: 7.9, keywords: ["공기업", "안정", "에너지"], pros: ["우수한 고용 안정성과 복지", "에너지 공기업 중 양호한 처우", "수도권 외 본사의 쾌적한 환경"], cons: ["대구 본사 이전에 따른 거주지 고민", "공기업 특유의 보수적 의사결정"] },
    lastUpdated: "2026-12-25",
  },

  // --- CHEMICAL ---
  {
    id: "lg-chem",
    disclosed: {
      avgSalaryManwon: 10700,
      fiscalYear: "2025",
      avgTenureYears: 14,
      source:
        "DART LG화학 사업보고서(2025.12) 직원 등 현황, 2026-03-13 제출",
      sourceUrl: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260313001195",
      note: "직원 1만2,869명, 연간 급여총액 1조4,201억원. 석유화학 불황으로 2022년(1억2,000만원) 대비 하락. 부문별: 석유화학 남 1억1,200만/여 7,800만, 첨단소재 남 1억1,000만/여 8,400만, 생명과학 남 1억800만/여 9,100만원.",
    },
    name: { ko: "LG화학", en: "LG Chem" },
    industry: "Chemical",
    tier: "conglomerate",
    logo: "⚗️",
    description: "석유화학·양극재·생명과학 기업.",
    // 2026-12-25: 11~15년차 1억7,000만원이 같은 쪽의 공시 평균 1억700만원(근속 14년)·2026년 성과급 0원과 어긋나 다시 맞췄다.
    // 신입 base = 보도된 대졸 초임 5,100만원(2023년, 아래 careerLevels 와 같은 값). 인센티브 = 연봉의 약 13.5%:
    //   경영성과급 평균 69%(기본급 기준) — 2024년 석유화학 46%·첨단소재 130%·생명과학 230%, 2025년 150만원(약 38%)·175%·188%, 2026년 전사 0원을 부문 인원으로 가중.
    //   여기에 고정 PI 200%(아래 careerLevels 의 2023년 보도)를 더해 ÷ 20(월 기본급 = 연봉의 1/20, 5,100만 → PI 포함 5,610만원이 그 비율이다).
    //   https://v.daum.net/v/3WnpHu6Fch?f=p · https://www.edaily.co.kr/News/Read?newsId=04395206642067896&mediaCodeNo=257 · https://www.dt.co.kr/article/12044235
    // 주니어~리드 총액은 신입과, 생산직이 적은 '공통부문 및 기타' 평균 1억677만원(1,773명, 근속 11.8년)을 연차로 고르게 이었다(한 해 약 474만원).
    //   https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260313001195 (남 1,216명 1억1,400만·12.3년, 여 557명 9,100만·10.8년)
    salary: {
      entry: { base: 51000000, incentive: { target: 20, max: 45, avgAmount: 7000000 } },
      junior: { base: 61500000, incentive: { target: 20, max: 45, avgAmount: 8500000 } },
      senior: { base: 78500000, incentive: { target: 20, max: 45, avgAmount: 10500000 } },
      lead: { base: 99000000, incentive: { target: 20, max: 45, avgAmount: 13500000 } },
      executive: { base: 240000000, incentive: { target: 40, max: 80, avgAmount: 100000000 } },
    },
    // 직급별 초임 — 핀포인트뉴스 2023-03 단독 보도(2023년 기준)·서울경제 2021-03 기반. 추정 창작 금지.
    // 2024년 이후 직급별 초임 보도 미확보 — '2023년 보도 기준' 명시 유지.
    careerLevels: [
      {
        group: "사원-선임-책임 3단계 (2023년 보도 초임 기준)",
        promotionNote:
          "직급 체계는 LG그룹 공통 사원-선임-책임 3단계. 아래는 2023년 보도 기준 초임 기본급 — 직급 내 연차·고과 인상분 미포함. 연간 고정 생산성격려금(PI) 기본급의 200%와 경영성과급 별도(2022년분은 기본급의 720~730%가 2023-02 지급된 호황기 값으로 변동 큼). 2023년 연봉인상은 일괄 6% + 고과등급별 4~6% 추가(핀포인트뉴스 2023-03).",
        steps: [
          {
            label: "사원",
            description:
              "1~4년차. 2023년 사원 초임 기본급 5,100만원(핀포인트뉴스 2023-03 단독, LG그룹 계열 초임 5,100만원 보도와 교차 일치). PI 연 200% 포함 시 실연봉 약 5,610만원(기사 명시값). 2021년 초임은 4,300→4,600만원 인상(서울경제 2021-03)",
            baseManwon: 5100,
            totalManwon: 5610,
          },
          {
            label: "선임",
            description:
              "5~8년차. 2023년 선임 초임 기본급 5,900만원(핀포인트뉴스 2023-03). 2021년에는 5,000→5,300만원 인상(서울경제 2021-03). 초임 기준이므로 선임 내 연차·고과 인상분 미포함. PI 연 200%·경영성과급 별도",
            baseManwon: 5900,
          },
          {
            label: "책임",
            description:
              "9년차 이상. 2023년 책임 초임 기본급 7,250만원(핀포인트뉴스 2023-03). 2021년에는 6,100→6,500만원 인상(서울경제 2021-03). 초임 기준 — 책임급 재직자 실연봉은 연차·고과에 따라 이보다 높음",
            baseManwon: 7250,
          },
        ],
      },
    ],
    workLife: { weeklyHours: { contract: 40, real: 44 }, vacation: { days: 20, usageRate: 85 }, remoteWork: { policy: "office", description: "선택근무 7,563명·시차출퇴근 6,542명(2025년)" } },
    benefits: [
      { category: "financial", title: "자녀 학자금", description: "대학 등록금 전액 지원", value: 12000000 },
      { category: "health", title: "종합건강검진", description: "본인 및 배우자 검진 지원", value: 1500000 },
    ],
    culture: { score: 8.3, keywords: ["화학", "성과급", "글로벌"], pros: ["국내 화학 산업 선두 기업", "높은 성과급과 체계적 처우", "LG 계열의 안정적 복지"], cons: ["석유화학 업황 변동에 따른 성과급 등락", "사업부별 분위기 편차"] },
    lastUpdated: "2026-12-25",
  },
  {
    id: "hanwha-solutions",
    name: { ko: "한화솔루션", en: "Hanwha Solutions" },
    industry: "Chemical",
    tier: "conglomerate",
    logo: "☀️",
    description: "케미칼과 신재생에너지를 아우르는 토탈 솔루션.",
    salary: {
      entry: { base: 55000000, incentive: { target: 20, max: 40, avgAmount: 13000000 } },
      junior: { base: 68000000, incentive: { target: 20, max: 40, avgAmount: 18000000 } },
      senior: { base: 90000000, incentive: { target: 20, max: 40, avgAmount: 28000000 } },
      lead: { base: 120000000, incentive: { target: 20, max: 40, avgAmount: 40000000 } },
      executive: { base: 220000000, incentive: { target: 38, max: 75, avgAmount: 85000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 44 }, vacation: { days: 20, usageRate: 83 }, remoteWork: { policy: "office", description: "시차출퇴근 837명·선택근무 20명(2025년)" } },
    benefits: [
      { category: "financial", title: "자녀 학자금", description: "중·고·대학 학자금 지원", value: 10000000 },
      { category: "lifestyle", title: "휴양 시설", description: "한화리조트 임직원 할인", value: 2000000 },
    ],
    culture: { score: 7.9, keywords: ["태양광", "케미칼", "한화"], pros: ["글로벌 태양광(큐셀) 사업의 성장성", "케미칼 부문의 안정적 수익 기반", "한화그룹 계열의 처우"], cons: ["태양광 업황에 따른 실적 변동", "사업 부문 간 문화 차이"] },
    lastUpdated: "2026-05-15",
  },
  {
    id: "lotte-chemical",
    name: { ko: "롯데케미칼", en: "Lotte Chemical" },
    industry: "Chemical",
    tier: "conglomerate",
    logo: "🧪",
    description: "기초소재·첨단소재 석유화학 기업.",
    salary: {
      entry: { base: 56000000, incentive: { target: 20, max: 45, avgAmount: 14000000 } },
      junior: { base: 69000000, incentive: { target: 20, max: 45, avgAmount: 19000000 } },
      senior: { base: 91000000, incentive: { target: 20, max: 45, avgAmount: 30000000 } },
      lead: { base: 122000000, incentive: { target: 20, max: 45, avgAmount: 42000000 } },
      executive: { base: 225000000, incentive: { target: 40, max: 80, avgAmount: 90000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 44 }, vacation: { days: 20, usageRate: 84 }, remoteWork: { policy: "office", description: "본사 및 사업장 근무" } },
    benefits: [
      { category: "financial", title: "자녀 학자금", description: "대학까지 학자금 전액 지원", value: 11000000 },
      { category: "lifestyle", title: "롯데 계열 할인", description: "백화점·마트·호텔 임직원 할인", value: 2000000 },
    ],
    culture: { score: 7.8, keywords: ["석유화학", "성과급", "롯데"], pros: ["국내 대표 석유화학 기업의 위상", "호황기 높은 성과급", "롯데그룹 계열 복지 혜택"], cons: ["석유화학 업황 부진 시 성과급 급감", "보수적인 제조업 문화"] },
    lastUpdated: "2026-05-15",
  },

  // --- RETAIL / LOGISTICS ---
  {
    id: "emart",
    name: { ko: "이마트", en: "E-Mart" },
    industry: "Retail",
    tier: "conglomerate",
    logo: "🛒",
    description: "대한민국 대표 대형마트. 일상의 가치를 더하다.",
    // 2026-12-25 검토: 연봉표는 그대로 둔다. 공시 평균 5,200만원(근속 13.9년)은 점포 직원이 대부분인 값이고, 사무직 초임·성과급 지급률 보도가 없다. https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260318001024
    salary: {
      entry: { base: 46000000, incentive: { target: 10, max: 20, avgAmount: 5000000 } },
      junior: { base: 55000000, incentive: { target: 10, max: 20, avgAmount: 7000000 } },
      senior: { base: 72000000, incentive: { target: 10, max: 20, avgAmount: 11000000 } },
      lead: { base: 95000000, incentive: { target: 10, max: 20, avgAmount: 16000000 } },
      executive: { base: 175000000, incentive: { target: 20, max: 40, avgAmount: 40000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 46 }, vacation: { days: 18, usageRate: 72 }, remoteWork: { policy: "office", description: "점포 현장 중심 근무" } },
    benefits: [
      { category: "lifestyle", title: "임직원 할인", description: "이마트·신세계 계열 구매 할인", value: 3000000 },
      { category: "family", title: "자녀 학자금", description: "중·고·대학 학자금 지원", value: 8000000 },
    ],
    culture: { score: 7.0, keywords: ["유통", "현장", "신세계"], pros: ["국내 1위 대형마트의 안정적 기반", "신세계그룹 계열 복지", "임직원 할인 혜택"], cons: ["주말·교대 근무 등 현장 강도", "이커머스 확산에 따른 성장 정체"] },
    lastUpdated: "2026-05-15",
  },
  {
    id: "cj-logistics",
    name: { ko: "CJ대한통운", en: "CJ Logistics" },
    industry: "Logistics",
    tier: "conglomerate",
    logo: "🚚",
    description: "글로벌 SCM 혁신 기업. 대한민국 물류의 표준.",
    salary: {
      entry: { base: 48000000, incentive: { target: 12, max: 25, avgAmount: 6000000 } },
      junior: { base: 58000000, incentive: { target: 12, max: 25, avgAmount: 9000000 } },
      senior: { base: 76000000, incentive: { target: 12, max: 25, avgAmount: 13000000 } },
      lead: { base: 100000000, incentive: { target: 12, max: 25, avgAmount: 18000000 } },
      executive: { base: 185000000, incentive: { target: 25, max: 50, avgAmount: 50000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 46 }, vacation: { days: 18, usageRate: 75 }, remoteWork: { policy: "office", description: "본사 및 물류 현장 근무" } },
    benefits: [
      { category: "lifestyle", title: "CJ 계열 할인", description: "CJ ONE 및 계열사 임직원 할인", value: 1500000 },
      { category: "family", title: "자녀 학자금", description: "중·고·대학 학자금 지원", value: 8000000 },
    ],
    culture: { score: 7.3, keywords: ["물류", "택배", "CJ"], pros: ["국내 1위 물류 기업의 시장 지배력", "글로벌 SCM 사업 확장", "CJ그룹 계열 복지"], cons: ["택배·물류 현장의 높은 업무 강도", "성수기 업무 부담 집중"] },
    lastUpdated: "2026-05-15",
  },

  // --- FOOD & BEVERAGE ---
  {
    id: "hitejinro",
    name: { ko: "하이트진로", en: "HiteJinro" },
    industry: "Food",
    tier: "conglomerate",
    logo: "🍺",
    description: "참이슬과 테라. 대한민국 대표 주류 기업.",
    salary: {
      entry: { base: 47000000, incentive: { target: 12, max: 25, avgAmount: 6000000 } },
      junior: { base: 57000000, incentive: { target: 12, max: 25, avgAmount: 9000000 } },
      senior: { base: 75000000, incentive: { target: 12, max: 25, avgAmount: 13000000 } },
      lead: { base: 98000000, incentive: { target: 12, max: 25, avgAmount: 18000000 } },
      executive: { base: 180000000, incentive: { target: 25, max: 45, avgAmount: 45000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 44 }, vacation: { days: 18, usageRate: 80 }, remoteWork: { policy: "office", description: "본사 및 영업 현장 근무" } },
    benefits: [
      { category: "family", title: "자녀 학자금", description: "중·고·대학 학자금 지원", value: 8000000 },
      { category: "lifestyle", title: "휴양소", description: "법인 콘도·휴양시설 이용", value: 1500000 },
    ],
    culture: { score: 7.4, keywords: ["주류", "참이슬", "안정"], pros: ["참이슬의 높은 시장 점유율", "주류 산업의 안정적 수요", "준수한 워라밸"], cons: ["영업 부문의 실적 압박", "보수적인 주류업계 문화"] },
    lastUpdated: "2026-05-15",
  },
  {
    id: "orion",
    name: { ko: "오리온", en: "Orion" },
    industry: "Food",
    tier: "conglomerate",
    logo: "🍫",
    description: "초코파이 정(情). 글로벌 종합 제과 기업.",
    salary: {
      entry: { base: 48000000, incentive: { target: 12, max: 25, avgAmount: 7000000 } },
      junior: { base: 58000000, incentive: { target: 12, max: 25, avgAmount: 10000000 } },
      senior: { base: 77000000, incentive: { target: 12, max: 25, avgAmount: 14000000 } },
      lead: { base: 100000000, incentive: { target: 12, max: 25, avgAmount: 19000000 } },
      executive: { base: 185000000, incentive: { target: 25, max: 45, avgAmount: 48000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 43 }, vacation: { days: 18, usageRate: 82 }, remoteWork: { policy: "office", description: "본사 근무 중심" } },
    benefits: [
      { category: "family", title: "자녀 학자금", description: "중·고·대학 학자금 지원", value: 8000000 },
      { category: "health", title: "종합건강검진", description: "임직원 정기 건강검진 지원", value: 1000000 },
    ],
    culture: { score: 7.7, keywords: ["제과", "글로벌", "안정"], pros: ["초코파이 등 강력한 브랜드 자산", "중국·베트남·러시아 등 해외 사업 성과", "식품업계 양호한 수익성"], cons: ["내수 제과 시장의 성장 한계", "보수적인 조직 문화"] },
    lastUpdated: "2026-05-15",
  },
  {
    id: "binggrae",
    name: { ko: "빙그레", en: "Binggrae" },
    industry: "Food",
    tier: "conglomerate",
    logo: "🍦",
    description: "바나나맛우유와 메로나. 대한민국 대표 빙과 기업.",
    salary: {
      entry: { base: 46000000, incentive: { target: 10, max: 22, avgAmount: 5500000 } },
      junior: { base: 56000000, incentive: { target: 10, max: 22, avgAmount: 8000000 } },
      senior: { base: 73000000, incentive: { target: 10, max: 22, avgAmount: 12000000 } },
      lead: { base: 95000000, incentive: { target: 10, max: 22, avgAmount: 16000000 } },
      executive: { base: 175000000, incentive: { target: 22, max: 42, avgAmount: 42000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 43 }, vacation: { days: 18, usageRate: 83 }, remoteWork: { policy: "office", description: "본사 근무 중심" } },
    benefits: [
      { category: "family", title: "자녀 학자금", description: "중·고·대학 학자금 지원", value: 7000000 },
      { category: "lifestyle", title: "휴양 시설", description: "법인 콘도 및 휴양소 이용", value: 1200000 },
    ],
    culture: { score: 7.6, keywords: ["빙과", "안정", "복지"], pros: ["바나나맛우유 등 스테디셀러 브랜드", "안정적인 빙과·유음료 사업", "준수한 워라밸과 고용 안정성"], cons: ["빙과 시장의 계절적 수요 편차", "보수적인 식품업계 문화"] },
    lastUpdated: "2026-05-15",
  },

  // --- CONSUMER / MEDIA ---
  {
    id: "coway",
    name: { ko: "코웨이", en: "Coway" },
    industry: "Retail",
    tier: "conglomerate",
    logo: "💧",
    description: "환경가전 렌탈 1위.",
    salary: {
      entry: { base: 49000000, incentive: { target: 15, max: 30, avgAmount: 8000000 } },
      junior: { base: 60000000, incentive: { target: 15, max: 30, avgAmount: 12000000 } },
      senior: { base: 80000000, incentive: { target: 15, max: 30, avgAmount: 18000000 } },
      lead: { base: 105000000, incentive: { target: 15, max: 30, avgAmount: 26000000 } },
      executive: { base: 190000000, incentive: { target: 30, max: 55, avgAmount: 55000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 43 }, vacation: { days: 20, usageRate: 85 }, remoteWork: { policy: "office", description: "시차출퇴근 687명·재택 44명(2025년)" } },
    benefits: [
      { category: "lifestyle", title: "제품 무상 렌탈", description: "정수기·공기청정기 임직원 무상 제공", value: 1500000 },
      { category: "financial", title: "자녀 학자금", description: "중·고·대학 학자금 지원", value: 8000000 },
    ],
    culture: { score: 7.8, keywords: ["렌탈", "구독", "안정"], pros: ["환경가전 렌탈 시장 1위", "구독 모델 기반의 안정적 매출", "넷마블 인수 후 처우 개선"], cons: ["방문판매(코디) 조직 관리 이슈", "정체된 국내 렌탈 시장"] },
    lastUpdated: "2026-05-15",
  },
  {
    id: "cj-enm",
    name: { ko: "CJ ENM", en: "CJ ENM" },
    industry: "Media",
    tier: "conglomerate",
    logo: "🎬",
    description: "K-컬처를 이끄는 글로벌 종합 콘텐츠 기업.",
    salary: {
      entry: { base: 50000000, incentive: { target: 15, max: 35, avgAmount: 8000000 } },
      junior: { base: 62000000, incentive: { target: 15, max: 35, avgAmount: 12000000 } },
      senior: { base: 83000000, incentive: { target: 15, max: 35, avgAmount: 20000000 } },
      lead: { base: 110000000, incentive: { target: 15, max: 35, avgAmount: 30000000 } },
      executive: { base: 195000000, incentive: { target: 30, max: 60, avgAmount: 60000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 47 }, vacation: { days: 20, usageRate: 78 }, remoteWork: { policy: "office", description: "선택근무 1,150명·시차출퇴근 262명(2025년)" } },
    benefits: [
      { category: "lifestyle", title: "CJ 계열 할인", description: "CJ ONE 포인트 및 계열사 할인", value: 1500000 },
      { category: "growth", title: "콘텐츠 역량 교육", description: "직무별 전문 교육 프로그램", value: 2000000 },
    ],
    culture: { score: 7.5, keywords: ["콘텐츠", "K컬처", "CJ"], pros: ["tvN·티빙 등 강력한 콘텐츠 IP", "K-컬처 글로벌 확장의 중심", "창의적이고 트렌디한 업무 환경"], cons: ["콘텐츠 흥행에 따른 실적 변동성", "프로젝트성 업무의 높은 강도"] },
    lastUpdated: "2026-05-15",
  },
];
