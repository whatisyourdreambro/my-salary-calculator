import { CompanyProfile } from "@/types/company";

export const krCompanies_Batch12: CompanyProfile[] = [
  {
    id: "korail",
    // SR 통합: 2026-08-31 기관 통합, 09-01 통합 운영 — https://eiec.kdi.re.kr/policy/materialView.do?num=286017
    // 열차 이용 혜택(직원 출퇴근 무임, 가족 50% 할인) — https://m.go.seoul.co.kr/news/2018/10/24/20181024500127 ·
    //   https://www.insight.co.kr/news/186027 (2018-10 보도라 연도를 함께 적는다)
    name: { ko: "한국철도공사", en: "KORAIL" },
    industry: "Transportation",
    tier: "public",
    logo: "🚆",
    description: "대한민국 철도망을 운영하는 공기업. KTX·SRT 등 운영, 2026년 SR 통합.",
    // 알리오 2025년 결산 공시 확정치 (2026-08-31 원문 재검증). 직급별(1~6급) 확정치는
    // 공시·국감 어디에도 없어 careerLevels 미수록 (추정 금지 — 플랫폼 추정치 배제).
    disclosed: {
      avgSalaryManwon: 7738,
      fiscalYear: "2025",
      avgTenureYears: 15.9,
      source:
        "알리오(공공기관 경영정보 공개시스템) 2025년 결산 직원 평균보수 공시 (기준일 2025-12-31, 2026-04-13 제출) — 원문 표 직접 확인",
      sourceUrl: "https://www.alio.go.kr/item/itemReportTerm.do?apbaId=C0268&reportFormRootNo=2060",
      note: "일반정규직 1인당 평균보수. 2024년 7,091만원보다 647만원 늘었는데 성과상여금이 362만원, 실적수당이 278만원 올랐습니다. 신입 초임은 2025년 결산 3,917만원(기본급 2,775만원+수당, 성과급 미포함)·2026년 예산 4,051만원.",
    },
    // 직급별 연봉: 신입은 성과급까지 받는 2년차, 3~15년차는 공시 초임과 평균보수 사이를 근속으로 이은 추정, 임원은 상임이사 공시값 — 계산은 src/data/publicPay.ts publicPayEstimate.
    // target·max 는 2025년 평균 성과상여금 ÷ 평균 기본급(임원은 상임이사 성과급 ÷ 기본급), 화면에는 1인 평균 금액을 쓴다.
    salary: {
      entry: { base: 39200000, incentive: { target: 25, max: 25, avgAmount: 6800000 } },
      junior: { base: 43600000, incentive: { target: 25, max: 25, avgAmount: 6900000 } },
      senior: { base: 50900000, incentive: { target: 25, max: 25, avgAmount: 8100000 } },
      lead: { base: 60400000, incentive: { target: 25, max: 25, avgAmount: 9600000 } },
      executive: { base: 109210000, incentive: { target: 15, max: 15, avgAmount: 15950000 } },
    },
    // 2026-12-25 근무 형태·복지·장단점은 확인한 값만 — 연차는 법정 15일, 사용률·실근무시간은 출처가 없는 참고값이라 화면에 추정이라고 쓴다.
    // 복지포인트: 알리오 복리후생비(C0268, 2080). 유연근무·육아휴직 2025년: 2140. 야간·휴일수당 1인 평균 387만원+306만원: 2060 세부수당 첨부.
    // 입사 뒤 10년 타 권역 전보 제한·첫 근무지 현장 발령: 2026년 하반기 채용공고(공고 제2026-17호)
    // 평균보수 2024→2025년: 성과상여금 6,947→10,562, 실적수당 9,283→12,060, 기본급 41,613→43,048천원
    workLife: {
      weeklyHours: { contract: 40, real: 42 },
      vacation: { days: 15, usageRate: 90 },
      remoteWork: { policy: "office", description: "시차출퇴근 5,029명·재택 없음(2025년)" },
    },
    benefits: [
      { category: "lifestyle", title: "철도 이용 지원", description: "출퇴근 무임·가족 반값(2018 보도)" },
      { category: "financial", title: "복지포인트", description: "전 직원 연 80만원" },
    ],
    culture: {
      score: 8.0,
      keywords: ["안정", "정년보장", "공기업", "현장직"],
      pros: ["입사 뒤 10년은 같은 권역 근무", "직원·가족 열차 이용 혜택", "육아휴직 1,150명 중 남성 748명"],
      cons: ["첫 근무지는 현장 발령이 원칙", "야간·휴일수당 1인 평균 693만원", "2023·2024년 경영평가 성과급 0원"],
    },
    lastUpdated: "2026-12-25",
  },
  {
    id: "incheon-airport",
    name: { ko: "인천국제공항공사", en: "Incheon International Airport Corporation" },
    industry: "Transportation",
    tier: "public",
    logo: "✈️",
    description: "세계 최고 수준의 인천국제공항을 운영·관리하는 공기업. 연간 7천만 명 이상의 여객을 처리.",
    // 알리오 2025년 결산 공시 + 보수규정 원문(제619호)·시행세칙(제153호) 확정치 —
    // careerLevels 공기업 확대 (2026-08-31, 적대적 재검증 통과: 별표1·별표4 원문 전수 대조)
    disclosed: {
      avgSalaryManwon: 9719,
      fiscalYear: "2025",
      avgTenureYears: 14.3,
      source:
        "알리오(공공기관 경영정보 공개시스템) 2025년 결산 직원 평균보수 공시 (기준일 2025-12-31, 2026-04-13 제출) — 원문 표 직접 확인",
      sourceUrl: "https://www.alio.go.kr/item/itemReportTerm.do?apbaId=C0105&reportFormRootNo=2060",
      note: "일반정규직 1인당 평균보수(성과상여금 2,002만원 포함 총액). 신입 초임은 2025년 결산 4,888만원(기본급 4,360만원+고정수당 529만원, 성과급 제외)·2026년 예산 5,041만원.",
    },
    // 직급별 기본급 상하한 — 보수규정 [별표1](규정 제619호, 2026-01-27 개정) + 직무급
    // [별표4](시행세칙 제153호, 2025-01-21 개정) 원문 확정치. 성과급·수당 제외 기본급 기준.
    careerLevels: [
      {
        group: "일반직 5급 → 1급 (보수규정 기본급 상하한표 + 직무급)",
        promotionNote:
          "직급 체계는 1급(본부장·처장)~7급이며 대졸 공채 신입의 기본급은 5급 하한과 일치(보수규정 제14조 제4항: 신규채용직원의 연간 기본급은 별표1 직급별 하한액 — 알리오 2025년 결산 초임 기본급 4,359.5만원과 별표1 5급 하한 43,595천원이 천원 단위까지 일치 확인). 아래 수치는 보수규정 [별표1] 연간 기본급 상하한표(규정 제619호, 2026-01-27 개정본 — 현행 값은 2025년 결산 초임과 일치)로 성과급·수당 제외 기본급 기준. 여기에 직무급(시행세칙 제153호 별표4, 2025-01-21 개정)이 더해짐 — 3급 이하는 월 69.9만~92.1만원 수준이지만 2급 팀장·처장은 월 245만~255.5만원, 1급 처장·본부장은 월 262만~278.5만원으로 간부급에서 급증. 경영평가성과급·내부평가급도 별도라 실제 총보수는 표보다 훨씬 높음(2025년 전직원 평균보수 9,719만원). 같은 별표1의 하위직급인 6급 3,814만~6,409만원, 7급 3,202만~5,973만원은 스텝에서 제외. 안전보안전문직은 S2~S7급 별도 테이블(별표1-1). 승진 소요연수는 공식 공시가 없어 표기하지 않음.",
        steps: [
          {
            label: "신입 (5급 초임)",
            description:
              "1년차. 2025년 결산 신입사원 초임 4,888만원(기본급 4,360만원+고정수당 529만원, 성과급 제외) — 알리오 직원 평균보수 공시(2026년 1분기, 기준일 2025-12-31). 2026년 예산 기준 5,041만원",
            totalManwon: 4888,
          },
          {
            label: "5급 (사원~대리급)",
            description:
              "연간 기본급 하한 4,360만~상한 6,830만원 — 보수규정 별표1(알리오 내부규정 공시, 2026-01-27 개정본). 직무급 월 69.9만~73.9만원(시행세칙 별표4, 2025-01-21 개정)과 성과급 별도",
            baseManwon: 4360,
          },
          {
            label: "4급",
            description:
              "연간 기본급 하한 5,965만~상한 8,377만원 — 보수규정 별표1(2026-01-27 개정본). 직무급 월 77.5만~81.5만원, 성과급 별도",
            baseManwon: 5965,
          },
          {
            label: "3급 (팀원·팀장)",
            description:
              "연간 기본급 하한 6,925만~상한 9,358만원 — 보수규정 별표1(2026-01-27 개정본). 직무급은 팀원 월 83.1만~87.1만, 팀장 월 88.1만~92.1만원(시행세칙 별표4), 성과급 별도",
            baseManwon: 6925,
          },
          {
            label: "2급 (팀장·처장)",
            description:
              "연간 기본급 하한 7,354만~상한 1억306만원 — 보수규정 별표1(2026-01-27 개정본). 직무급이 팀장 월 245만~249만, 처장 월 251.5만~255.5만원(연 3,000만원 안팎)으로 커서 실제 보수는 기본급+직무급+성과급 합산 기준",
            baseManwon: 7354,
          },
          {
            label: "1급 (처장·본부장)",
            description:
              "연간 기본급 하한 8,191만~상한 1억1,549만원 — 보수규정 별표1(2026-01-27 개정본). 직무급 처장 월 262만~266만, 본부장 월 274.5만~278.5만원(연 3,144만~3,342만원) 별도 — 기본급 상한+직무급만으로 1억4천만원대",
            baseManwon: 8191,
          },
        ],
      },
    ],
    // 2026-12-25 직급별 연봉은 알리오 공시(C0105)로 계산 — src/data/publicPay.ts publicPayEstimate. 임원은 상임이사 공시값
    salary: {
      entry: { base: 48900000, incentive: { target: 30, max: 30, avgAmount: 13100000 } },
      junior: { base: 53600000, incentive: { target: 30, max: 30, avgAmount: 13900000 } },
      senior: { base: 62300000, incentive: { target: 30, max: 30, avgAmount: 16200000 } },
      lead: { base: 73400000, incentive: { target: 30, max: 30, avgAmount: 19100000 } },
      executive: { base: 126640000, incentive: { target: 31, max: 31, avgAmount: 39460000 } },
    },
    workLife: {
      weeklyHours: { contract: 40, real: 42 },
      vacation: { days: 23, usageRate: 93 },
      remoteWork: { policy: "office", description: "공항 현장 및 본사 근무 중심" },
    },
    benefits: [
      { category: "lifestyle", title: "항공권 할인 혜택", description: "본인 및 가족 국내외 항공권 특별 할인", value: 4000000 },
      { category: "financial", title: "성과급 및 복지포인트", description: "업계 최고 수준 성과급 + 연 200만원 복지포인트", value: 2000000 },
    ],
    culture: {
      score: 9.0,
      keywords: ["안정", "고연봉", "공기업최고", "글로벌"],
      pros: ["공기업 중 높은 연봉", "세계 수준의 근무 환경", "항공 관련 다양한 복지 혜택"],
      cons: ["24시간 운영으로 교대 근무 부서 존재", "공항 인근 근무지 고정", "경쟁률이 매우 높은 채용"],
    },
    lastUpdated: "2026-12-25",
  },
  {
    id: "korea-airports",
    name: { ko: "한국공항공사", en: "Korea Airports Corporation" },
    industry: "Transportation",
    tier: "public",
    logo: "🛫",
    description: "김포·김해·제주 등 전국 14개 공항을 운영하는 공기업. 국내 항공 인프라의 핵심 운영 기관.",
    // 2026-12-25 직급별 연봉은 알리오 공시(C0157)로 계산 — src/data/publicPay.ts publicPayEstimate. 임원은 상임이사 공시값
    salary: {
      entry: { base: 40700000, incentive: { target: 26, max: 26, avgAmount: 10300000 } },
      junior: { base: 44200000, incentive: { target: 26, max: 26, avgAmount: 10800000 } },
      senior: { base: 50300000, incentive: { target: 26, max: 26, avgAmount: 12200000 } },
      lead: { base: 57900000, incentive: { target: 26, max: 26, avgAmount: 14100000 } },
      executive: { base: 115830000, incentive: { target: 16, max: 16, avgAmount: 18060000 } },
    },
    workLife: {
      weeklyHours: { contract: 40, real: 42 },
      vacation: { days: 22, usageRate: 91 },
      remoteWork: { policy: "office", description: "각 공항 현장 및 본사 근무" },
    },
    benefits: [
      { category: "lifestyle", title: "항공권 할인", description: "국내외 항공사 제휴 항공권 최대 50% 할인", value: 3000000 },
      { category: "financial", title: "복지포인트", description: "연 150만원 복지카드 지급", value: 1500000 },
    ],
    culture: {
      score: 8.5,
      keywords: ["안정", "항공복지", "워라밸", "정년보장"],
      pros: ["항공권 할인 등 특색 있는 복지", "안정적인 고용과 정년 보장", "국내 주요 공항 근무 기회"],
      cons: ["지방 공항 순환 근무 가능성", "보수적인 공기업 조직 문화", "인천공항공사 대비 낮은 연봉"],
    },
    lastUpdated: "2026-12-25",
  },
  {
    id: "lh",
    // 공공분양 우선 혜택은 사실이 아니라 뺐다 — LH 는 2022년 3월부터 임직원·배우자 등이 LH 가 분양·공급하는 토지와
    // 건물을 취득하지 못하게 한다(신규 취득 제한 지침). https://bizhankook.com/articles/31279.html (2026-01-22)
    name: { ko: "한국토지주택공사", en: "Korea Land and Housing Corporation" },
    industry: "Real Estate / Housing",
    tier: "public",
    logo: "🏠",
    description: "공공주택 건설·공급과 토지·도시 개발을 맡는 공기업. 본사는 경남 진주에 있습니다.",
    // 알리오 2025년 결산 공시 + 직원보수규정 원문(규정 제348호) 확정치 —
    // careerLevels 공기업 확대 (2026-08-31, 적대적 재검증 통과: 별표1·2·8 원 단위 대조)
    disclosed: {
      avgSalaryManwon: 8408,
      fiscalYear: "2025",
      avgTenureYears: 16.8,
      source:
        "알리오(공공기관 경영정보 공개시스템) 2025년 결산 직원 평균보수 공시 (기준일 2025-12-31, 2026-04-15 제출) — 원문 표 직접 확인",
      sourceUrl: "https://www.alio.go.kr/item/itemReportTerm.do?apbaId=C0396&reportFormRootNo=2060",
      note: "일반정규직 1인당 평균보수(성과상여금 1,769만원 포함 총액). 신입 초임은 2025년 결산 4,118만원(기본급 4,004만원+실적수당 115만원, 성과급 제외)·2026년 예산 4,218만원.",
    },
    // 직급별 기준연봉 — LH 직원보수규정(규정 제348호, 2025-12-19 개정, 별표1~3·8은
    // 2025-01-01 소급 시행) 원문 확정치. 성과상여금·직무급·수당 제외 기본급 성격.
    careerLevels: [
      {
        group: "일반직 5급 → 1급 (직원보수규정 기준연봉표)",
        promotionNote:
          "직급 사다리는 5급(대졸 신입) → 4급 → 3급 → 2급 → 1급. 아래 수치는 직원보수규정(알리오 내부규정 공시, 2025-12-19 개정 규정 제348호 — 부칙상 규정 본문은 2026-01-01 시행이나 기준연봉표 별표1~3·8은 2025-01-01 소급 시행)의 '기준연봉'으로 성과상여금·직무급·수당을 뺀 기본급 성격 — 실제 총연봉은 이보다 높다(2025년 결산 전직원 평균보수 8,408만원에는 성과상여금 1,769만원 포함). 3~6급은 1~20등급의 등급표, 1~2급은 상·하한 범위형 연봉제. 기준연봉 외에 직무급(별표8, 간부그룹 R1 연 최대 983만원)·성과급이 별도 지급된다. 6급(사무·기술직)은 2,961만~4,448만원. 신입=5급 1등급 배치는 2023년 알리오 초임 기본급(32,892천원)과 2023-12-27 개정판 별표2 5급 1등급(32,892,000원)이 원 단위까지 일치해 교차검증됨. 직급별 승진 소요연수는 공식 공시가 없어 표기하지 않음.",
        steps: [
          {
            label: "신입 (5급 초임)",
            description:
              "1년차. 2025년 결산 신입사원 초임 4,118만원(기본급 4,004만원+실적수당 115만원, 성과급 제외) — 알리오 직원 평균보수 공시(2026년 1분기, 기준일 2025-12-31). 2026년 예산 기준은 4,218만원",
            totalManwon: 4118,
          },
          {
            label: "5급 (사원급)",
            description:
              "기준연봉 3,494만원(1등급)~5,357만원(20등급) — 직원보수규정 별표2(알리오 내부규정 공시, 2025-12-19 개정·2025-01-01 소급 시행). 성과급·직무급·수당 제외 기본급 성격",
            baseManwon: 3494,
          },
          {
            label: "4급",
            description:
              "기준연봉 4,040만원(1등급)~6,271만원(20등급) — 직원보수규정 별표2(2025-12-19 개정·2025-01-01 소급 시행). 성과급·직무급·수당 제외",
            baseManwon: 4040,
          },
          {
            label: "3급",
            description:
              "기준연봉 4,829만원(1등급)~7,382만원(20등급) — 직원보수규정 별표2(2025-12-19 개정·2025-01-01 소급 시행). 성과급·직무급·수당 제외",
            baseManwon: 4829,
          },
          {
            label: "2급 (간부급)",
            description:
              "기준연봉 하한 5,571만~상한 1억156만원 범위형 연봉제 — 직원보수규정 별표1(2025-12-19 개정·2025-01-01 소급 시행). 성과급·직무급 별도",
            baseManwon: 5571,
          },
          {
            label: "1급 (최상위 직급)",
            description:
              "기준연봉 하한 6,715만~상한 1억1,204만원 범위형 연봉제 — 직원보수규정 별표1(2025-12-19 개정·2025-01-01 소급 시행). 성과급·직무급 별도",
            baseManwon: 6715,
          },
        ],
      },
    ],
    // 직급별 연봉: 신입은 성과급까지 받는 2년차, 3~15년차는 공시 초임과 평균보수 사이를 근속으로 이은 추정, 임원은 상임이사 공시값 — 계산은 src/data/publicPay.ts publicPayEstimate.
    // target·max 는 2025년 평균 성과상여금 ÷ 평균 기본급(임원은 상임이사 성과급 ÷ 기본급), 화면에는 1인 평균 금액을 쓴다.
    salary: {
      entry: { base: 41100000, incentive: { target: 28, max: 28, avgAmount: 11400000 } },
      junior: { base: 44600000, incentive: { target: 28, max: 28, avgAmount: 11900000 } },
      senior: { base: 51300000, incentive: { target: 28, max: 28, avgAmount: 13700000 } },
      lead: { base: 59600000, incentive: { target: 28, max: 28, avgAmount: 15900000 } },
      executive: { base: 113030000, incentive: { target: 47, max: 47, avgAmount: 52830000 } },
    },
    // 2026-12-25 근무 형태·복지·장단점은 확인한 값만 — 연차는 법정 15일, 사용률·실근무시간은 출처가 없는 참고값이라 화면에 추정이라고 쓴다.
    // 직원포인트(1년 이상 재직, 한도 60만원)·주택구입 대부 7,000만원·임차 9,000만원: 알리오 2080(C0396). 유연근무 2025년: 2140. 초임 36,634→41,184천원: 2060.
    // 조직 분리: 머니투데이 2026-12-23
    workLife: {
      weeklyHours: { contract: 40, real: 43 },
      vacation: { days: 15, usageRate: 88 },
      remoteWork: { policy: "hybrid", description: "재택 2,789명·선택근무 3,473명(2025년)" },
    },
    benefits: [
      { category: "financial", title: "복지포인트", description: "1년 이상 재직 연 최대 60만원" },
    ],
    culture: {
      score: 7.8,
      keywords: ["안정", "정년보장", "부동산", "공공주거"],
      pros: ["재택 2,789명·스마트워크 1,630명", "신입 초임 1년 새 12.4% 인상", "주택 구입·임차자금 대부"],
      cons: ["본사 경남 진주", "정부가 조직 분리 추진", "LH 주택·토지 취득 제한"],
    },
    lastUpdated: "2026-12-25",
  },
  {
    id: "k-water",
    name: { ko: "한국수자원공사", en: "K-water" },
    industry: "Utilities / Water",
    tier: "public",
    logo: "💧",
    description: "댐·광역상수도·하수도 등 물 관련 인프라를 건설·운영하는 공기업. 국민의 안정적 용수 공급을 책임짐.",
    // 알리오 2025년 결산 공시 확정치 — careerLevels 공기업 확대 (2026-08-31, 적대적 재검증 통과)
    disclosed: {
      avgSalaryManwon: 8229,
      fiscalYear: "2025",
      avgTenureYears: 13.1,
      source:
        "알리오(공공기관 경영정보 공개시스템) 2025년 결산 직원 평균보수 공시 (기준일 2025-12-31, 2026-04-10 제출) — 원문 표 직접 확인",
      sourceUrl: "https://www.alio.go.kr/item/itemReportTerm.do?apbaId=C0221&reportFormRootNo=2060",
      note: "일반정규직 1인당 평균보수(성과상여금 1,901만원 포함 총액). 무기계약직 평균은 5,174만원 별도. 경영평가 성과급 축소로 2023년 8,554만→2025년 8,229만원 감소 추세. 신입 초임은 2025년 결산 4,171만원(기본급 3,731만원+성과상여금 382만원 등).",
    },
    // 직급별 연봉 — 알리오 경영공시(평균보수·초임·임원연봉) 확정치만, 2026-08-31 원문 재검증 통과.
    // 직급별(1~5급) 금액 확정치는 공시·국감 어디에도 없어 미수록 (추정 금지).
    careerLevels: [
      {
        group: "신입 → 전 직원 평균 → 임원 (알리오 경영공시 확정치)",
        promotionNote:
          "공사 공식 인사제도 안내 기준 일반직 사다리는 5급 사원→4급 대리·과장→3급 차장→2급 부장→1급 처·실단장(그 아래 6~8급 사원급 별도, 2021년 채용자료 기준 2급은 갑·을 구분). 그러나 직급별(1급·2급 등) 평균연봉 확정치는 알리오·국정감사 보도 어디에도 공개된 바 없어 중간 직급 금액은 미수록(추정 금지 원칙). 평균보수는 성과상여금 포함 총액으로, 경영평가 성과급 축소로 2023년 8,554만→2025년 8,229만원 감소 추세(알리오 연도별 표 실측 확인). 2021년 기준 억대연봉자 1,443명(전체 6,408명의 22.5%) — 이주환 의원실 국정감사 자료(2022-09 보도).",
        steps: [
          {
            label: "신입사원 초임 (대졸 최하위 직급)",
            description:
              "1년차. 2025년 결산 4,171만원(기본급 3,731만원+성과상여금 382만원 등 포함) — 알리오 경영공시(기준일 2025-12-31, 2026-04-10 제출, 표 원문 확인). 2026년 예산 기준은 4,195만원(경영평가 성과급 미확정 0 처리)",
            baseManwon: 3731,
            totalManwon: 4171,
          },
          {
            label: "전 직원 평균 (일반정규직, 직급 무관)",
            description:
              "평균 근속 13.1년(157개월) 시점의 일반정규직 전체 평균. 2025년 결산 1인당 평균보수 8,229만원(성과상여금 1,901만원 포함 총액) — 알리오 경영공시(기준일 2025-12-31, 2026-04-10 제출). 무기계약직 평균은 5,174만원(동일 공시)",
            totalManwon: 8229,
          },
          {
            label: "상임이사 (임원)",
            description:
              "임원급. 2025년 결산 1억 4,610만원(기본급 1억 1,139만원+경영평가 성과급 3,471만원) — 알리오 임원연봉 공시(기준일 2025-12-31, 2026-04-10 제출). 상임감사는 1억 5,478만원",
            baseManwon: 11139,
            totalManwon: 14610,
          },
          {
            label: "사장 (기관장)",
            description:
              "기관장(알리오 표기 '상임기관장'). 2025년 결산 1억 9,348만원(기본급 1억 3,924만원+경영평가 성과급 5,423만원) — 알리오 임원연봉 공시(기준일 2025-12-31, 2026-04-10 제출). 중기성과급제 적용으로 공시액과 실지급액 간 차이가 있을 수 있음(알리오 기관 세부 작성기준)",
            baseManwon: 13924,
            totalManwon: 19348,
          },
        ],
      },
    ],
    // 직급별 연봉: 신입은 성과급까지 받는 2년차, 3~15년차는 공시 초임과 평균보수 사이를 근속으로 이은 추정, 임원은 상임이사 공시값 — 계산은 src/data/publicPay.ts publicPayEstimate.
    // target·max 는 2025년 평균 성과상여금 ÷ 평균 기본급(임원은 상임이사 성과급 ÷ 기본급), 화면에는 1인 평균 금액을 쓴다.
    salary: {
      entry: { base: 38100000, incentive: { target: 32, max: 32, avgAmount: 11900000 } },
      junior: { base: 42700000, incentive: { target: 32, max: 32, avgAmount: 12800000 } },
      senior: { base: 51100000, incentive: { target: 32, max: 32, avgAmount: 15400000 } },
      lead: { base: 61900000, incentive: { target: 32, max: 32, avgAmount: 18600000 } },
      executive: { base: 111390000, incentive: { target: 31, max: 31, avgAmount: 34710000 } },
    },
    // 2026-12-25 근무 형태·복지·장단점은 확인한 값만 — 연차는 법정 15일, 사용률·실근무시간은 출처가 없는 참고값이라 화면에 추정이라고 쓴다.
    // 검진비 26만원·복지포인트(50억 6,501만원 ÷ 6,307명 ≒ 80만원, 한도 210만 8천원)·주택구입 대출 한도 7,000만원: 알리오 2080(C0221). 가족 의료비 지원은 없다. 유연근무 2025년: 2140.
    // 유역 10년 근무 원칙: 2026년 상반기 2차 일반직 공고. 평균보수 85,541→83,533→82,288, 경영평가 성과급 10,896→7,251→5,548천원(2023~2025년): 2060
    workLife: {
      weeklyHours: { contract: 40, real: 42 },
      vacation: { days: 15, usageRate: 89 },
      remoteWork: { policy: "office", description: "선택근무 4,316명·재택 126명(2025년)" },
    },
    benefits: [
      { category: "health", title: "건강검진", description: "본인 검진비 연 26만원" },
      { category: "financial", title: "복지포인트", description: "1인 평균 약 80만원" },
    ],
    culture: {
      score: 8.0,
      keywords: ["안정", "물관리", "환경", "정년보장"],
      pros: ["평균 근속 13.1년", "선택근무 4,316명(2025년)", "주택 구입자금 대출 7,000만원"],
      cons: ["고른 유역에서 10년 근무 원칙", "평균보수 2년 연속 감소", "경영평가 성과급 2년 연속 감소"],
    },
    lastUpdated: "2026-12-25",
  },
  {
    id: "korea-highway",
    // 공사 자료 기준 2026년 고속도로 연장 4,483km — https://www.specialtimes.co.kr/news/articleView.html?idxno=469434
    // (5,000km 는 민자 구간을 더한 전국 연장, https://www.segye.com/newsView/20240609507387)
    name: { ko: "한국도로공사", en: "Korea Expressway Corporation" },
    industry: "Transportation / Infrastructure",
    tier: "public",
    logo: "🛣️",
    description: "전국 고속도로 건설·운영·관리를 담당하는 공기업. 총 4,400km 이상의 고속도로 네트워크를 관리.",
    // 중복 제거로 탈락하던 korea-expressway의 기존 공시를 정본으로 이전.
    // 알리오 2025년 결산 공시 확정치 (2026-08-31 원문 재검증). 직급별(1~5급) 확정치는
    // 공시·국감 어디에도 없어 careerLevels 미수록 (추정 금지 — 플랫폼 추정치 배제).
    disclosed: {
      avgSalaryManwon: 9069,
      fiscalYear: "2025",
      avgTenureYears: 16.7,
      source:
        "알리오(공공기관 경영정보 공개시스템) 2025년 결산 직원 평균보수 공시 (기준일 2025-12-31, 2026-04-08 제출) — 원문 표 직접 확인",
      sourceUrl: "https://www.alio.go.kr/item/itemReportTerm.do?apbaId=C0183&reportFormRootNo=2060",
      note: "일반정규직 1인당 평균보수(성과상여금 2,508만원 — 경영평가 성과급 868만원 포함 — 합산 총액). 무기계약직 평균 5,411만원 별도. 신입 초임은 2025년 결산 4,237만원(기본급 3,587만원+성과상여금 598만원 등)·2026년 예산 4,385만원.",
    },
    // 2026-12-25 직급별 연봉은 알리오 공시(C0183)로 계산 — src/data/publicPay.ts publicPayEstimate. 임원은 상임이사 공시값
    salary: {
      entry: { base: 36500000, incentive: { target: 42, max: 42, avgAmount: 15000000 } },
      junior: { base: 40900000, incentive: { target: 42, max: 42, avgAmount: 15600000 } },
      senior: { base: 48500000, incentive: { target: 42, max: 42, avgAmount: 18500000 } },
      lead: { base: 57900000, incentive: { target: 42, max: 42, avgAmount: 22100000 } },
      executive: { base: 111350000, incentive: { target: 47, max: 47, avgAmount: 52040000 } },
    },
    workLife: {
      weeklyHours: { contract: 40, real: 42 },
      vacation: { days: 21, usageRate: 90 },
      remoteWork: { policy: "office", description: "본사(김천) 및 고속도로 현장 근무" },
    },
    benefits: [
      { category: "lifestyle", title: "고속도로 통행료 면제", description: "본인 차량 고속도로 통행료 전액 면제", value: 2000000 },
      { category: "financial", title: "복지포인트", description: "연 120만원 복지카드 지급", value: 1200000 },
    ],
    culture: {
      score: 8.0,
      keywords: ["안정", "정년보장", "인프라", "현장직"],
      pros: ["통행료 면제 등 실생활에 유용한 복지", "안정적 고용과 정년 보장", "전국 도로 인프라 관리 전문성"],
      cons: ["본사 김천 이전으로 지방 근무 부담", "현장 순환 근무로 거주지 변동 가능", "보수적인 공기업 조직 문화"],
    },
    lastUpdated: "2026-12-25",
  },
  {
    id: "nhis",
    name: { ko: "국민건강보험공단", en: "National Health Insurance Service" },
    industry: "Public Health / Insurance",
    tier: "public",
    logo: "🏥",
    description: "전 국민 건강보험 운영·관리를 담당하는 공공기관. 보험료 부과·징수부터 건강검진·요양급여까지 총괄.",
    // 직급별 연봉: 신입은 성과급까지 받는 2년차, 3~15년차는 공시 초임과 평균보수 사이를 근속으로 이은 추정, 임원은 상임이사 공시값 — 계산은 src/data/publicPay.ts publicPayEstimate.
    // target·max 는 2025년 평균 성과상여금 ÷ 평균 기본급(임원은 상임이사 성과급 ÷ 기본급), 화면에는 1인 평균 금액을 쓴다.
    salary: {
      entry: { base: 43100000, incentive: { target: 11, max: 11, avgAmount: 3400000 } },
      junior: { base: 46600000, incentive: { target: 11, max: 11, avgAmount: 3900000 } },
      senior: { base: 54000000, incentive: { target: 11, max: 11, avgAmount: 4500000 } },
      lead: { base: 63700000, incentive: { target: 11, max: 11, avgAmount: 5300000 } },
      executive: { base: 126640000, incentive: { target: 41, max: 41, avgAmount: 51790000 } },
    },
    // 2026-12-25 근무 형태·복지·장단점은 확인한 값만 — 연차는 법정 15일, 사용률·실근무시간은 출처가 없는 참고값이라 화면에 추정이라고 쓴다.
    // 비연고지 거주자금(군 지역 5,000만원)·복지포인트(기본 52만원, 근속 1년마다 3천원): 알리오 2080(C0026). 건강검진비 지원은 "해당사항 없음". 유연근무·육아휴직 2025년: 2140.
    // 모집권역 5년: 2026년 하반기 채용공고. 신입 기본급 2,993만원(2023~2025년): 2060. 인건비 1,443억원 차감: 쿠키뉴스 2025-11-11
    workLife: {
      weeklyHours: { contract: 40, real: 41 },
      vacation: { days: 15, usageRate: 92 },
      remoteWork: { policy: "office", description: "시차출퇴근 655명·재택 없음(2025년)" },
    },
    benefits: [
      { category: "financial", title: "비연고지 거주자금", description: "무이자 최대 8,000만원 대여" },
      { category: "financial", title: "복지포인트", description: "기본 연 52만원" },
    ],
    culture: {
      score: 8.2,
      keywords: ["안정", "육아휴직", "민원", "정년보장"],
      pros: ["육아휴직 2,083명(2025년)", "입사 5년은 모집권역 안 근무", "비연고지 거주자금 무이자 대여"],
      cons: ["신입 기본급 3년째 2,993만원", "초과 인건비 1,443억원 분할 차감", "2025년도 경영평가 보통(C)"],
    },
    lastUpdated: "2026-12-25",
  },
  {
    id: "korea-post",
    name: { ko: "우정사업본부", en: "Korea Post" },
    industry: "Postal / Logistics",
    tier: "public",
    logo: "📮",
    description: "전국 우편·소포 배달 및 우체국 금융 서비스를 운영하는 정부 기관. 전국 3,000개 이상의 우체국 네트워크 보유.",
    salary: {
      entry: { base: 45000000, incentive: { target: 8, max: 18, avgAmount: 5000000 } },
      junior: { base: 54000000, incentive: { target: 8, max: 18, avgAmount: 6000000 } },
      senior: { base: 65000000, incentive: { target: 8, max: 18, avgAmount: 7500000 } },
      lead: { base: 83000000, incentive: { target: 8, max: 18, avgAmount: 9500000 } },
      executive: { base: 138000000, incentive: { target: 12, max: 25, avgAmount: 25000000 } },
    },
    workLife: {
      weeklyHours: { contract: 40, real: 41 },
      vacation: { days: 20, usageRate: 88 },
      remoteWork: { policy: "office", description: "우체국·집배 현장 근무 중심" },
    },
    benefits: [
      { category: "lifestyle", title: "우편·택배 서비스 할인", description: "본인 우편·소포 이용 할인 혜택", value: 500000 },
      { category: "financial", title: "복지포인트", description: "연 100만원 복지카드 지급", value: 1000000 },
    ],
    culture: {
      score: 7.5,
      keywords: ["안정", "정년보장", "전국네트워크", "공무직"],
      pros: ["공무원 중심의 강력한 고용 안정성", "전국 어디서나 근무 가능한 광범위한 지사", "정년까지 안정적인 경력 관리"],
      cons: ["공기업 중 상대적으로 낮은 연봉 수준", "집배원 등 현장직의 높은 육체적 업무 강도", "디지털 전환 시대 성장성 제한"],
    },
    lastUpdated: "2026-05-15",
  },
  {
    id: "khnp",
    name: { ko: "한국수력원자력", en: "Korea Hydro & Nuclear Power" },
    industry: "Energy / Nuclear",
    tier: "public",
    logo: "⚛️",
    description: "국내 원자력·수력 발전소를 운영하는 공기업. 2025년 한전이 사들인 전기의 31.6%를 공급했습니다.",
    // 알리오 2025년 결산 원문(2026-12-25). 평균 184개월 = 15.3년. 전력 공기업 7곳 비교는 매일경제 2026-05-06 https://v.daum.net/v/20260506150304666
    disclosed: {
      avgSalaryManwon: 10847,
      fiscalYear: "2025",
      avgTenureYears: 15.3,
      source:
        "알리오(공공기관 경영정보 공개시스템) 2025년 결산 직원 평균보수 공시 (기준일 2025-12-31, 2026-04-08 제출) — 원문 표 직접 확인",
      sourceUrl: "https://www.alio.go.kr/item/itemReportTerm.do?apbaId=C0220&reportFormRootNo=2060",
      note: "일반정규직 1인당 평균보수(성과상여금 2,276만원 포함 총액). 신입 초임은 2025년 결산 4,441만원(기본급 3,287만원+수당, 성과급 제외)·2026년 예산 4,596만원.",
    },
    // 직급별 연봉: 신입은 성과급까지 받는 2년차, 3~15년차는 공시 초임과 평균보수 사이를 근속으로 이은 추정, 임원은 상임이사 공시값 — 계산은 src/data/publicPay.ts publicPayEstimate.
    // target·max 는 2025년 평균 성과상여금 ÷ 평균 기본급(임원은 상임이사 성과급 ÷ 기본급), 화면에는 1인 평균 금액을 쓴다.
    salary: {
      entry: { base: 44400000, incentive: { target: 37, max: 37, avgAmount: 12100000 } },
      junior: { base: 50600000, incentive: { target: 37, max: 37, avgAmount: 13400000 } },
      senior: { base: 62400000, incentive: { target: 37, max: 37, avgAmount: 16600000 } },
      lead: { base: 77400000, incentive: { target: 37, max: 37, avgAmount: 20600000 } },
      executive: { base: 125530000, incentive: { target: 70, max: 70, avgAmount: 88000000 } },
    },
    // 2026-12-25 근무 형태·복지·장단점은 확인한 값만 — 연차는 법정 15일, 사용률·실근무시간은 출처가 없는 참고값이라 화면에 추정이라고 쓴다.
    // 학자금 대부·상환액 60% 지원, 출산축하금(첫째 100만원, 둘째 200만원, 셋째 300만원): 알리오 2080(C0220). 의료비 지원은 없고 건강검진비는 1인 9만원이다. 유연근무 2025년: 사업보고서(2026-03-31 제출 — 쪽 맨 아래 표와 같은 값).
    // 방사선 작업 수당은 보수규정·시행세칙(2026-11 개정)에 없어 뺐다. 교대근무: 보수규정시행세칙 통합직무급. 평균보수 순위: 매일경제 2026-05-06(전력 공기업 7곳)
    // 한전이 사들인 전력 가운데 한수원 31.6%(2025년): 이투데이 2026-06-16 https://www.etoday.co.kr/news/view/2594010
    workLife: {
      weeklyHours: { contract: 40, real: 43 },
      vacation: { days: 15, usageRate: 87 },
      remoteWork: { policy: "office", description: "선택근무 5,685명·재택 13명(2025년)" },
    },
    benefits: [
      { category: "financial", title: "대학생 자녀 학자금", description: "무이자 대부, 상환액 60% 지원" },
      { category: "family", title: "출산축하금", description: "첫째 100·둘째 200·셋째 300만원" },
    ],
    culture: {
      score: 8.5,
      keywords: ["고연봉", "원자력", "전문직", "에너지"],
      pros: ["전력 공기업 7곳 중 평균 1위", "3년 연속 경영평가 우수(A)", "학자금 상환액 60% 지원"],
      cons: ["본사 경주, 원전·수력 현장 근무", "발전소 교대근무 직무 있음", "성과급 변동 큼(843만~1,309만원)"],
    },
    lastUpdated: "2026-12-25",
  },
  {
    id: "korea-env-corp",
    name: { ko: "한국환경공단", en: "Korea Environment Corporation" },
    industry: "Environment",
    tier: "public",
    logo: "🌿",
    description: "환경오염 방지·자원순환·기후변화 대응을 총괄하는 정부 산하 공기업. 전국 환경 인프라 관리 담당.",
    // 2026-12-25 직급별 연봉은 알리오 공시(C0400)로 계산 — src/data/publicPay.ts publicPayEstimate. 임원은 상임이사 공시값
    salary: {
      entry: { base: 36800000, incentive: { target: 12, max: 12, avgAmount: 3200000 } },
      junior: { base: 40600000, incentive: { target: 12, max: 12, avgAmount: 3900000 } },
      senior: { base: 49300000, incentive: { target: 12, max: 12, avgAmount: 4700000 } },
      lead: { base: 59700000, incentive: { target: 12, max: 12, avgAmount: 5800000 } },
      executive: { base: 120690000, incentive: { target: 42, max: 42, avgAmount: 50690000 } },
    },
    workLife: {
      weeklyHours: { contract: 40, real: 42 },
      vacation: { days: 21, usageRate: 89 },
      remoteWork: { policy: "office", description: "본사(인천) 및 전국 환경 현장 근무" },
    },
    benefits: [
      { category: "growth", title: "환경 자격증 취득 지원", description: "환경 관련 자격증 응시료·교육비 전액 지원", value: 800000 },
      { category: "financial", title: "복지포인트", description: "연 110만원 복지카드 지급", value: 1100000 },
    ],
    culture: {
      score: 7.8,
      keywords: ["환경", "안정", "워라밸", "사회공헌"],
      pros: ["환경·ESG 분야 전문성 축적 기회", "안정적인 공기업 고용과 정년 보장", "합리적인 근무시간과 워라밸"],
      cons: ["타 공기업 대비 낮은 인지도와 연봉", "환경 현장 근무의 열악한 환경 가능성", "전문성 대비 제한적인 민간 이직 기회"],
    },
    lastUpdated: "2026-12-25",
  },
  {
    id: "knto",
    name: { ko: "한국관광공사", en: "Korea Tourism Organization" },
    industry: "Tourism",
    tier: "public",
    logo: "🗺️",
    description: "한국 관광 진흥과 해외 마케팅을 담당하는 문화체육관광부 산하 공기업. 해외 주요 도시에 지사를 운영.",
    // 2026-12-25 직급별 연봉은 알리오 공시(C0165)로 계산 — src/data/publicPay.ts publicPayEstimate. 임원은 상임이사 공시값
    salary: {
      entry: { base: 37900000, incentive: { target: 21, max: 21, avgAmount: 7600000 } },
      junior: { base: 42600000, incentive: { target: 21, max: 21, avgAmount: 7900000 } },
      senior: { base: 51900000, incentive: { target: 21, max: 21, avgAmount: 9600000 } },
      lead: { base: 62800000, incentive: { target: 21, max: 21, avgAmount: 11700000 } },
      executive: { base: 109010000, incentive: { target: 12, max: 12, avgAmount: 12740000 } },
    },
    workLife: {
      weeklyHours: { contract: 40, real: 42 },
      vacation: { days: 21, usageRate: 91 },
      remoteWork: { policy: "office", description: "원주 본사, 선택근무 709명·재택 91명(2025년)" },
    },
    benefits: [
      { category: "lifestyle", title: "해외 지사 파견 기회", description: "뉴욕·도쿄·파리 등 주요 도시 해외 근무 기회", value: 5000000 },
      { category: "financial", title: "복지포인트", description: "연 120만원 복지카드 지급", value: 1200000 },
    ],
    culture: {
      score: 8.3,
      keywords: ["글로벌", "관광", "안정", "워라밸"],
      pros: ["해외 지사 파견 등 글로벌 근무 기회", "관광·문화 분야 흥미로운 업무 환경", "합리적인 워라밸과 휴가 사용률"],
      cons: ["본사 원주 이전으로 지방 근무 부담", "관광산업 특성상 성수기 업무 집중", "공기업 특유의 보수적 의사결정 구조"],
    },
    lastUpdated: "2026-12-25",
  },
  {
    id: "kotra",
    name: { ko: "KOTRA", en: "Korea Trade-Investment Promotion Agency" },
    // 제목 승인 예외(운영자 2026-11-01 승인 목록 8번, B34) — <title> 만 '코트라 연봉 2026 (KOTRA) — 신입 초봉·직급별 연봉표'.
    // H1·본문·description·회사명은 그대로. 화면 별칭(aliases)에는 코트라·대한무역투자진흥공사를 넣지 않는다 — aliases 는
    // CompanyNarrative 본문 문단으로도 렌더돼 InArticleAd·HomeTopAd 위 줄이 늘어난다. 두 표기는 화면에 안 나오는
    // 검색 전용 별칭(src/data/companyAliases.ts companySearchAliases, 2026-11-02 RL-03)에만 둔다.
    // 수치를 빼는 이유: 아래 신입 추정(5,300만+800만)이 알리오 2025년 결산 신입사원 초임 3,817만원(38,173천원 =
    // 기본급 37,573+급여성 복리후생비 600, 성과급 없음)보다 높다. 같은 공시의 일반정규직 1인당 평균보수는 1억 940만원
    // (109,401천원, 평균근속 158개월). 기준일 2025-12-31, 2026-04-10 제출, 2026-11-01 원문 표 확인 —
    // https://www.alio.go.kr/item/itemReportTerm.do?apbaId=C0054&reportFormRootNo=2060
    // 공시 카드(disclosed)·추정치 교체는 보류: 카드가 GuideMidAd 위에 새로 생기고, 신입 총액이 /salary 정적 URL 집합과
    // 업종 평균·비슷한 연봉 회사 목록(다른 회사 페이지)까지 바꾼다 — 운영자 결정·실측 스윕 뒤에 한다.
    titleName: "코트라",
    titleFigures: false,
    industry: "Trade / Investment",
    tier: "public",
    logo: "🌐",
    description: "대한민국 무역투자진흥을 위해 해외 무역관을 운영하는 준정부기관. 전 세계 130여 개 도시에 무역관 보유.",
    salary: {
      entry: { base: 53000000, incentive: { target: 12, max: 25, avgAmount: 8000000 } },
      junior: { base: 64000000, incentive: { target: 12, max: 25, avgAmount: 9500000 } },
      senior: { base: 80000000, incentive: { target: 12, max: 25, avgAmount: 12000000 } },
      lead: { base: 102000000, incentive: { target: 12, max: 25, avgAmount: 15000000 } },
      executive: { base: 162000000, incentive: { target: 18, max: 35, avgAmount: 33000000 } },
    },
    workLife: {
      weeklyHours: { contract: 40, real: 43 },
      vacation: { days: 21, usageRate: 88 },
      remoteWork: { policy: "hybrid", daysPerWeek: 1, description: "서울 본사 및 해외 무역관 파견 근무" },
    },
    benefits: [
      { category: "lifestyle", title: "해외 무역관 파견 수당", description: "해외 파견 시 주거비·자녀교육비 등 풍부한 파견 지원", value: 15000000 },
      { category: "financial", title: "복지포인트", description: "연 150만원 복지카드 지급", value: 1500000 },
    ],
    culture: {
      score: 8.5,
      keywords: ["글로벌", "무역", "해외파견", "전문직"],
      pros: ["130개 해외 무역관 파견 등 글로벌 커리어 기회", "풍부한 해외 파견 지원(주거·교육비 등)", "무역·투자 분야 전문성 축적"],
      cons: ["해외 파견 시 가족 동반 이슈 발생 가능", "귀국 후 서울 집중 근무로 주거 부담", "연봉 성장 속도가 민간 대비 느린 편"],
    },
    lastUpdated: "2026-05-15",
  },
];
