import { CompanyProfile } from "@/types/company";

export const krCompanies_Batch9: CompanyProfile[] = [
  // --- BANKING ---
  {
    id: "shinhan-bank",
    disclosed: {
      avgSalaryManwon: 12300,
      fiscalYear: "2025",
      avgTenureYears: 15.4,
      source: "DART 2025 사업보고서 직원 현황 합계(근속 15년 5개월)",
      sourceUrl: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260318001285",
      note: "남성 평균 1억4,400만원으로 4대 은행 중 남성 최고.",
    },
    name: { ko: "신한은행", en: "Shinhan Bank" },
    industry: "Banking",
    tier: "conglomerate",
    logo: "🏦",
    // 상반기 = 1~6월 여섯 달 합계 7,500만원(2026년 반기보고서 직원 현황 합계, rcpNo=20261007000174)
    description: "2025년 평균 연봉 1억 2,300만원, 2026년은 6월까지 7,500만원(공시).",
    // 2026-12-25: 11~15년차 1억6,000만원이 같은 쪽에 있는 책임자 평균 1억3,500만원(2025년, 성과급 포함)보다 높아 그 평균으로 맞췄다.
    //   은행연합회 지배구조공시 2026-04-15 https://www.kfb.or.kr/publicdata/other_structure_domestic_view.php?idx=6156 — 관리자 1억8,000만 · 책임자 1억3,500만 · 행원 등 6,800만원.
    //   행원 등 평균에는 다른 직군이 섞여 있어 신입~10년차 총액의 근거로 쓰지 않고 총액을 그대로 둔다.
    // 인센티브 = 같은 지배구조공시의 직급별 성과보수 비중: 책임자 11.4%(2024) · 11.1%(2025), 행원 등 11.3% · 12.6%.
    //   전 직원 평균(경영성과급 1,006만+기타 성과보수 720만원, 보수의 15%)은 관리자 몫(20%)이 커서 쓰지 않았다. 3~5년차는 신입보다 작지 않게 두었다.
    //   경영성과급은 2024년 281%(https://www.nocutnews.co.kr/news/6078686) · 2025년 280%였고, 2026년 지급분은 350%라 2026년 금액은 이보다 많을 수 있다
    //   (https://www.yna.co.kr/view/AKR20260131046200002).
    // 최대 비율 = 2022년분 361%(연합뉴스 2024-01-28 https://v.daum.net/v/20240128060116983)를 2024 · 2025년 평균 280%에 비례로 대 본 값 — 신입은 기본급의 24%다.
    // 임원 합계 4억5,800만원 = 2025년 사업보고서 미등기임원 1인평균(rcpNo=20260318001285). 기본급은 추정, 나머지를 성과급 칸에 둔다.
    incentiveCard: { sub: "연봉 대비 추정" },
    salary: {
      entry: { base: 54000000, incentive: { target: 19, max: 24, avgAmount: 10000000 } },
      junior: { base: 72000000, incentive: { target: 14, max: 18, avgAmount: 10000000 } },
      senior: { base: 99500000, incentive: { target: 15, max: 19, avgAmount: 14500000 } },
      lead: { base: 120000000, incentive: { target: 13, max: 16, avgAmount: 15000000 } },
      executive: { base: 230000000, incentive: { target: 99, max: 99, avgAmount: 228000000 } },
    },
    // 직급별 평균 — 은행연합회 지배구조공시 2026-04-15(2025년 확정분). 부지점장(Ma)부터 관리자로 센다. 종전 표는 2024년 값이었고 관리자 남성 1억7,700만원을
    //   1억7,000만원으로 적었다. 신입 초봉은 은행이 공시하지 않는다 — 주요 시중은행 6,500만~7,000만원(머니투데이 2026-05-05 https://v.daum.net/v/20260505152332802).
    careerLevels: [
      {
        group: "행원 → 책임자 → 관리자 (2025년 공시 기준)",
        sourceUrl: "https://www.kfb.or.kr/publicdata/other_structure_domestic_view.php?idx=6156",
        promotionNote:
          "행원 등에는 다른 직군도 들어 있어 정규 행원만의 평균보다 낮을 수 있습니다. 신입 초봉은 따로 공시하지 않습니다. 2026년 5월 보도된 주요 시중은행 초봉은 성과급과 복지성 급여를 포함해 6,500만~7,000만원 안팎입니다.",
        steps: [
          { label: "행원 등", description: "남 7,900만원, 여 6,300만원", totalManwon: 6800 },
          { label: "책임자 (과장·차장)", description: "남 1억3,800만원, 여 1억3,000만원", totalManwon: 13500 },
          { label: "관리자 (부지점장부터)", description: "남녀 모두 1억8,000만원", totalManwon: 18000 },
        ],
      },
    ],
    workLife: { weeklyHours: { contract: 40, real: 44 }, vacation: { days: 15, usageRate: 80 }, remoteWork: { policy: "office", description: "영업점 중심 근무, 시차출퇴근 9,722명(2025년)" } },
    // 복지: 출산 경조금(서울경제 2025-07-03 https://v.daum.net/v/20250703124432696), 난임 치료비·4시간 근무(파이낸셜뉴스 2024-07-02
    //   https://v.daum.net/v/20240702144213083). '학자금 전액 지원'·'저금리 사내대출'과 연 1,700만원은 근거가 없어 뺐다.
    // '리딩뱅크'는 해마다 바뀐다(2025년 순이익 1위는 국민은행, 2026년 1~3분기 누적은 신한은행 — 뉴스1 2026-11-05 https://v.daum.net/v/20261105094711982).
    benefits: [{ category: "family", title: "출산 경조금", description: "첫째 1,000만원, 둘째 2,000만원, 셋째부터 3,000만원" }, { category: "health", title: "난임·육아 지원", description: "난임 치료비 최대 1,000만원, 초3 이하 하루 4시간 근무" }],
    culture: { score: 8.3, keywords: ["시중은행", "안정", "성과급"], pros: ["2025년 임단협 성과급 350%", "높은 고용 안정성", "자녀 학자금·의료비 지원"], cons: ["영업점 실적 압박", "보수적인 조직 문화"] },
    lastUpdated: "2026-12-25",
  },
  {
    id: "kb-bank",
    disclosed: {
      avgSalaryManwon: 12300,
      fiscalYear: "2025",
      avgTenureYears: 17.3,
      source: "DART 2025 사업보고서 직원 현황 합계(근속 17년 3개월, 4대 은행 중 최장)",
      sourceUrl: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260814002787",
    },
    name: { ko: "KB국민은행", en: "KB Kookmin Bank" },
    industry: "Banking",
    tier: "conglomerate",
    logo: "🏦",
    // 상반기 = 1~6월 여섯 달 합계 6,900만원(2026년 반기보고서 직원 현황 합계, rcpNo=20260814004191)
    description: "2025년 평균 연봉 1억 2,300만원, 2026년은 6월까지 6,900만원(공시).",
    // 2026-12-25: 11~15년차 1억6,300만원이 같은 쪽에 있는 책임자 평균 1억4,200만원(2025년, 성과급 포함)보다 높아 그 평균으로 맞췄다.
    //   은행연합회 지배구조공시 2026-04-15 https://www.kfb.or.kr/publicdata/other_structure_domestic_view.php?idx=6155 — 관리자 이상 1억8,900만 · 책임자 1억4,200만 · 행원 9,400만원.
    // 6~10년차 1억1,600만원은 행원과 책임자 평균의 가운데(1억1,800만원)와 가까워 신입~10년차 총액은 그대로 둔다.
    // 인센티브 = 2024년 230%, 2025년 250%+200만원, 2026년 300%+700만원의 평균(260%+300만원). 250%가 1인당 836만원이었으므로 평균은 1,169만원이고
    //   2024년 1인당 보수 1억1,821만원의 9.9%다. 책임자는 이 비율(1억4,200만원의 9.9%), 3~5년차는 신입보다 작지 않게 두었다.
    //   종전 설명의 '2025년 300%(우리사주 50% 포함)+200만원'은 틀렸다. 타결된 것은 250%+200만원이다(조선일보 2025-01-20 https://v.daum.net/v/20250120170847518).
    // 최대 비율 = 2026년에 준 300%+700만원(1,703만원)을 위 평균 1,169만원에 비례로 대 본 값 — 신입은 기본급의 28%다.
    //   지배구조공시의 책임자 성과보수 비중 18.7%에는 부점성과에 따른 변동성과급도 들어 있다. 이 표에서는 그 몫을 기본급에 넣었다.
    //   https://www.nocutnews.co.kr/news/6078686 · https://www.smarttoday.co.kr/ko-kr/articles/70511 · https://www.ajunews.com/view/20260220062007969
    // 임원 합계 6억1,800만원 = 2025년 사업보고서 미등기임원 1인평균(29명, rcpNo=20260814002787). 기본급은 추정, 나머지(주가에 연동하는 장기성과급 포함)를 성과급 칸에 둔다.
    incentiveCard: { sub: "연봉 대비 추정" },
    salary: {
      entry: { base: 54000000, incentive: { target: 19, max: 28, avgAmount: 10500000 } },
      junior: { base: 73000000, incentive: { target: 14, max: 21, avgAmount: 10500000 } },
      senior: { base: 104000000, incentive: { target: 12, max: 17, avgAmount: 12000000 } },
      lead: { base: 128000000, incentive: { target: 11, max: 16, avgAmount: 14000000 } },
      executive: { base: 235000000, incentive: { target: 163, max: 163, avgAmount: 383000000 } },
    },
    // 직급별 평균 — 은행연합회 지배구조공시 2026-04-15(2025년 확정분). 종전 표는 2026년 3월에 예상치로 낸 값(책임자 1억4,000만·1억3,800만원 등)이라 같은 쪽의
    //   '책임자 1억4,200만원'과 어긋났다. L1~L4 이름은 헤럴드경제 2019-01-09 https://v.daum.net/v/20190109114731830 .
    //   신입 초봉은 은행이 공시하지 않는다 — 주요 시중은행 6,500만~7,000만원(머니투데이 2026-05-05 https://v.daum.net/v/20260505152332802).
    careerLevels: [
      {
        group: "L1 행원 → L2 책임자 → L3·L4 관리자 (2025년 공시 기준)",
        sourceUrl: "https://www.kfb.or.kr/publicdata/other_structure_domestic_view.php?idx=6155",
        promotionNote:
          "대리 L1, 과장·차장 L2, 수석차장·팀장·부지점장 L3, 고참 지점장 L4이고 창구·사무직은 L0입니다(2019년 보도). 계약직(평균 5,300만원)은 따로 셉니다. 신입 초봉은 공시하지 않고, 주요 시중은행은 성과급과 복지성 급여를 합쳐 6,500만~7,000만원 안팎이라고 2026년 5월 보도됐습니다.",
        steps: [
          { label: "행원 (L0·L1)", description: "남 9,000만원, 여 9,500만원", totalManwon: 9400 },
          { label: "책임자 (L2, 과장·차장)", description: "남 1억4,500만원, 여 1억3,900만원", totalManwon: 14200 },
          { label: "관리자 이상 (L3·L4)", description: "남 1억9,300만원, 여 1억8,200만원", totalManwon: 18900 },
        ],
      },
    ],
    workLife: { weeklyHours: { contract: 40, real: 44 }, vacation: { days: 15, usageRate: 78 }, remoteWork: { policy: "office", description: "영업점 중심 근무, 시차출퇴근 1,005명(2025년)" } },
    // 복지: 출산 장려금(뉴스1 2025-01-31 https://v.daum.net/v/20250131062013052), 의료비·학자금·복지카드 = 은행연합회 2025년 경영현황 보고서 28쪽의
    //   '기타 근로소득(복리후생 지원금액)' 직원 1인당 1,087만원. '대학까지 전액'·'배우자 검진 연 150만원'은 근거가 없어 뺐다.
    // 순이익 1위는 해마다 바뀌어 '1등은행'을 뺐다(2026년 1~3분기 누적은 신한은행이 앞선다 — 뉴스1 2026-11-05 https://v.daum.net/v/20261105094711982).
    benefits: [{ category: "family", title: "출산 장려금", description: "첫째 1,000만원, 둘째 1,500만원, 셋째 2,000만원" }, { category: "financial", title: "의료비·학자금·복지카드", description: "2025년 직원 1인당 평균 1,087만원" }],
    culture: { score: 8.2, keywords: ["장기근속", "안정", "복지"], pros: ["대형 은행의 규모와 안정성", "평균 근속 4대 은행 최장", "다양한 직무 경험 기회"], cons: ["조직 규모가 커 의사결정이 느림", "영업 실적 부담"] },
    lastUpdated: "2026-12-25",
  },
  {
    id: "woori-bank",
    disclosed: {
      avgSalaryManwon: 12200,
      fiscalYear: "2025",
      // 합계 행 근속은 16.4(년)이다. 종전 16.3년은 보도가 이 숫자를 '16년 4개월'로 읽은 값이었다.
      avgTenureYears: 16.4,
      source: "DART 2025 사업보고서 직원 현황 합계(근속 16.4년)",
      sourceUrl: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260313000815",
      note: "4대 은행 중 유일한 1억2,200만원(나머지 3사는 1억2,300만원).",
    },
    name: { ko: "우리은행", en: "Woori Bank" },
    industry: "Banking",
    tier: "conglomerate",
    logo: "🏦",
    // 상반기 = 1~6월 여섯 달 합계 7,100만원(2026년 반기보고서 직원 현황 합계, rcpNo=20260814003574)
    description: "2025년 평균 연봉 1억 2,200만원, 2026년은 6월까지 7,100만원(공시).",
    // 2026-12-25: 11~15년차 1억5,200만원이 같은 쪽 직급표의 책임자급 평균 1억3,500만원(2025년, 성과급 포함)보다 높아 그 평균으로 맞췄다.
    //   관리자급 이상 1억8,600만 · 책임자급 1억3,500만 · 행원급 이하 8,400만원 — 이데일리 2026-03-07 https://marketin.edaily.co.kr/News/ReadE?newsId=05910566645380696
    // 6~10년차 1억900만원은 행원급과 책임자급 평균의 가운데(1억950만원)라 신입~10년차 총액은 그대로 둔다.
    // 인센티브 = 1인당 평균 경영성과급 738만(2024) · 976만원(2025, 월 기본급의 233.5%) — 직원 평균의 약 7% — 과 현금성 포인트 200만 · 300만원.
    //   3~5년차는 신입보다 작지 않게 두었다. 지배구조공시(2026-02-27 https://www.kfb.or.kr/publicdata/other_structure_domestic_view.php?idx=6002)의
    //   책임자급 성과보상 비중 22%에는 경영성과급이 아닌 상여도 들어 있다. 이 표에서는 그 몫을 기본급에 넣었다.
    //   https://www.kfb.or.kr/publicdata/business_open_report.php · https://www.hankyung.com/article/2025011332541
    // 최대 비율 = 2022년분 292.6%(연합뉴스 2024-01-28 https://v.daum.net/v/20240128060116983)를 233.5%의 1인당 976만원에 비례로 대고 포인트 300만원을 더한 1,523만원을
    //   위 평균(경영성과급 857만 + 포인트 250만원)과 견준 값 — 신입은 기본급의 24%다.
    // 임원 합계 3억8,600만원 = 2025년 사업보고서 미등기임원 1인평균(20명, rcpNo=20260313000815). 기본급은 추정, 나머지를 성과급 칸에 둔다.
    incentiveCard: { sub: "연봉 대비 추정" },
    salary: {
      entry: { base: 52000000, incentive: { target: 17, max: 24, avgAmount: 9000000 } },
      junior: { base: 70000000, incentive: { target: 13, max: 18, avgAmount: 9000000 } },
      senior: { base: 98500000, incentive: { target: 11, max: 15, avgAmount: 10500000 } },
      lead: { base: 123000000, incentive: { target: 10, max: 13, avgAmount: 12000000 } },
      executive: { base: 220000000, incentive: { target: 75, max: 75, avgAmount: 166000000 } },
    },
    // 직급별 평균 — 은행연합회 지배구조공시 2026-02-27(2025년, 194쪽). 1억8,600만원은 남녀 값의 단순평균이 아니라 공시된 전체 평균이다.
    //   직급 이름은 연합뉴스 2026-12-17 https://www.yna.co.kr/view/AKR20261217164600002 (소속장 = 지점장·부장, 관리자 = 부지점장·부부장, 책임자 = 차장·과장, 행원 = 대리·계장).
    //   신입 초봉은 은행이 공시하지 않는다 — 주요 시중은행 6,500만~7,000만원(머니투데이 2026-05-05 https://v.daum.net/v/20260505152332802).
    careerLevels: [
      {
        group: "행원급 → 책임자급 → 관리자급 (2025년 공시 기준)",
        sourceUrl: "https://www.kfb.or.kr/publicdata/other_structure_domestic_view.php?idx=6002",
        promotionNote:
          "신입 초봉은 공시되지 않습니다. 성과급과 복지성 급여를 더한 주요 시중은행 신입 첫해 보수는 2026년 5월 6,500만~7,000만원 안팎으로 보도됐습니다.",
        steps: [
          { label: "행원급 (계장·대리)", description: "남 8,300만원, 여 8,400만원", totalManwon: 8400 },
          { label: "책임자급 (과장·차장)", description: "남녀 모두 1억3,500만원", totalManwon: 13500 },
          { label: "관리자급 이상 (부지점장~부장)", description: "남 1억8,300만원, 여 1억9,200만원", totalManwon: 18600 },
        ],
      },
    ],
    workLife: { weeklyHours: { contract: 40, real: 45 }, vacation: { days: 15, usageRate: 76 }, remoteWork: { policy: "office", description: "영업점 중심 근무, 시차출퇴근 12,557명(2025년)" } },
    // 복지: 복지카드(이데일리 2026-02-05), 개인연금 월 25만원(연합뉴스 2025-01-13 https://v.daum.net/v/20250113060306929), 출산 경조금·양육비(서울경제 2025-07-03
    //   https://v.daum.net/v/20250703124432696). '학자금 전액 지원 연 1,100만원'·'제휴 콘도'·'공채 기수 문화'·'4대 은행 중 보수적인 편'은 근거가 없어 뺐다.
    benefits: [{ category: "financial", title: "복지카드·개인연금", description: "복지카드 월 50만원, 개인연금 월 25만원 지원" }, { category: "family", title: "출산 경조금", description: "자녀당 500만원, 취학 전 월 25만원씩 36회" }],
    culture: { score: 7.9, keywords: ["전통", "안정", "보수적"], pros: ["1899년 세운 시중은행의 안정성", "자녀 학자금·의료비 지원", "여성 평균 근속 17.8년"], cons: ["4대 은행 중 평균 연봉 4위", "영업점 실적 압박"] },
    lastUpdated: "2026-12-25",
  },
  {
    id: "kbank",
    name: { ko: "케이뱅크", en: "Kbank" },
    industry: "Banking",
    tier: "unicorn",
    logo: "💜",
    description: "대한민국 1호 인터넷전문은행.",
    salary: {
      entry: { base: 50000000, incentive: { target: 15, max: 35, avgAmount: 8000000 } },
      junior: { base: 64000000, incentive: { target: 15, max: 35, avgAmount: 12000000 } },
      senior: { base: 87000000, incentive: { target: 15, max: 40, avgAmount: 20000000 } },
      lead: { base: 118000000, incentive: { target: 20, max: 45, avgAmount: 32000000 } },
      executive: { base: 200000000, incentive: { target: 35, max: 70, avgAmount: 75000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 44 }, vacation: { days: 20, usageRate: 82 }, remoteWork: { policy: "office", description: "선택근무 602명·시차출퇴근 19명(2025년)" } },
    benefits: [{ category: "growth", title: "자기계발비", description: "직무 교육·도서 지원", value: 1500000 }, { category: "lifestyle", title: "복지포인트", description: "연 복지포인트 지급", value: 1500000 }],
    culture: { score: 7.8, keywords: ["인터넷은행", "성장", "디지털"], pros: ["1호 인터넷은행의 빠른 디지털 환경", "전통 은행 대비 수평적인 문화", "성장 국면의 사업 확장 기회"], cons: ["경쟁사 대비 낮은 인지도와 규모", "조직·시스템이 아직 정비 중"] },
    lastUpdated: "2026-05-15",
  },

  // --- FINTECH ---
  {
    id: "kakaopay",
    name: { ko: "카카오페이", en: "Kakao Pay" },
    industry: "Fintech",
    tier: "unicorn",
    logo: "💛",
    description: "일상을 바꾸는 금융. 누구나 쉬운 금융 생활.",
    salary: {
      entry: { base: 55000000, incentive: { target: 10, max: 25, avgAmount: 6000000 } },
      junior: { base: 70000000, incentive: { target: 10, max: 25, avgAmount: 10000000 } },
      senior: { base: 96000000, incentive: { target: 15, max: 30, avgAmount: 18000000 } },
      lead: { base: 132000000, incentive: { target: 15, max: 35, avgAmount: 30000000 } },
      executive: { base: 210000000, incentive: { target: 30, max: 60, avgAmount: 70000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 43 }, vacation: { days: 20, usageRate: 88 }, remoteWork: { policy: "hybrid", description: "월 3회까지 재택(2025년 6월부터)" } },
    benefits: [{ category: "financial", title: "스톡옵션", description: "핵심 인재 대상 부여", value: 10000000 }, { category: "lifestyle", title: "복지포인트", description: "연 복지포인트 지급", value: 2000000 }],
    culture: { score: 8.0, keywords: ["핀테크", "수평", "디지털"], pros: ["수평적이고 자율적인 IT 문화", "카카오 생태계 기반 성장성", "유연한 하이브리드 근무"], cons: ["주가 변동에 따른 보상 불확실성", "규제 환경 변화 리스크"] },
    lastUpdated: "2026-05-15",
  },
  {
    id: "shinhan-card",
    name: { ko: "신한카드", en: "Shinhan Card" },
    industry: "Fintech",
    tier: "conglomerate",
    logo: "💳",
    description: "업계 1위 카드사.",
    salary: {
      entry: { base: 53000000, incentive: { target: 15, max: 30, avgAmount: 11000000 } },
      junior: { base: 67000000, incentive: { target: 15, max: 30, avgAmount: 15000000 } },
      senior: { base: 91000000, incentive: { target: 15, max: 35, avgAmount: 22000000 } },
      lead: { base: 122000000, incentive: { target: 20, max: 40, avgAmount: 34000000 } },
      executive: { base: 215000000, incentive: { target: 35, max: 65, avgAmount: 80000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 43 }, vacation: { days: 20, usageRate: 83 }, remoteWork: { policy: "office", description: "시차출퇴근 1,822명·재택 217명(2025년)" } },
    benefits: [{ category: "financial", title: "자녀 학자금", description: "대학까지 전액 지원", value: 11000000 }, { category: "health", title: "종합건강검진", description: "본인·배우자 검진 지원", value: 1500000 }],
    culture: { score: 8.1, keywords: ["1위카드사", "안정", "데이터"], pros: ["카드업계 1위의 안정성과 보상", "신한금융 계열의 탄탄한 복지", "데이터 기반 사업 역량"], cons: ["가맹점 수수료 규제 부담", "영업 실적 압박"] },
    lastUpdated: "2026-05-15",
  },

  // --- SECURITIES ---
  {
    id: "toss-securities",
    name: { ko: "토스증권", en: "Toss Securities" },
    industry: "Securities",
    tier: "unicorn",
    logo: "🔵",
    description: "누구나 쉽게, 토스로 시작하는 투자.",
    salary: {
      entry: { base: 58000000, incentive: { target: 10, max: 30, avgAmount: 8000000 } },
      junior: { base: 74000000, incentive: { target: 10, max: 30, avgAmount: 13000000 } },
      senior: { base: 100000000, incentive: { target: 15, max: 35, avgAmount: 22000000 } },
      lead: { base: 140000000, incentive: { target: 15, max: 40, avgAmount: 38000000 } },
      executive: { base: 230000000, incentive: { target: 30, max: 70, avgAmount: 85000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 46 }, vacation: { days: 20, usageRate: 80 }, remoteWork: { policy: "office", description: "본사 집중 근무" } },
    benefits: [{ category: "financial", title: "스톡옵션", description: "전직원 대상 부여", value: 15000000 }, { category: "lifestyle", title: "점심·간식 지원", description: "사내 식사·스낵바 제공", value: 2000000 }],
    culture: { score: 8.2, keywords: ["토스", "성장", "주도성"], pros: ["MTS 혁신을 이끈 빠른 성장세", "강한 주도성과 자율 문화", "전직원 스톡옵션 보상"], cons: ["높은 업무 강도와 성과 압박", "잦은 조직·우선순위 변화"] },
    lastUpdated: "2026-05-15",
  },
  {
    id: "nh-securities",
    // 사업보고서 합계 행의 1인평균급여액 184백만원·근속 13.8년. 자동으로 넣던 1억8,500만원은 부문별 값을 인원으로 가중한 근사치라 공시된 합계와 100만원 달랐다(2026-12-25).
    disclosed: {
      avgSalaryManwon: 18400,
      fiscalYear: "2025",
      avgTenureYears: 13.8,
      source: "금융감독원 전자공시(DART) 사업보고서(2025 사업연도) '직원 등의 현황'",
      sourceUrl: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260313000771",
      note: "직원 3,137명 기준. 사업보고서 합계 행의 1인평균급여액(미등기임원 포함, 등기임원 제외).",
    },
    name: { ko: "NH투자증권", en: "NH Investment & Securities" },
    industry: "Securities",
    tier: "conglomerate",
    logo: "📈",
    // 상반기 = 1~6월 여섯 달 합계 1억2,300만원(2026년 반기보고서 직원 현황 합계, rcpNo=20260814002484)
    description: "2025년 평균 연봉 1억 8,400만원, 2026년은 6월까지 1억 2,300만원(공시).",
    // 임원 합계 5억3,000만원 = 2025년 사업보고서 미등기임원 1인평균(49명, rcpNo=20260313000771). 기본급은 추정, 나머지를 성과급 칸에 둔다.
    // 신입 기본급 5,600만원은 보도된 증권사 대졸 초임 4,000만~6,000만원대(성과급 별도, 자본 상위사가 높은 편 — 머니투데이 2025-09-02 https://v.daum.net/v/20250902050125574) 안이다.
    incentiveCard: { sub: "연봉 대비 추정" },
    salary: {
      entry: { base: 56000000, incentive: { target: 36, max: 60, avgAmount: 20000000 } },
      junior: { base: 72000000, incentive: { target: 20, max: 60, avgAmount: 28000000 } },
      senior: { base: 100000000, incentive: { target: 25, max: 80, avgAmount: 45000000 } },
      lead: { base: 140000000, incentive: { target: 30, max: 100, avgAmount: 65000000 } },
      executive: { base: 260000000, incentive: { target: 104, max: 150, avgAmount: 270000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 47 }, vacation: { days: 15, usageRate: 72 }, remoteWork: { policy: "office", description: "본사·지점 근무, 원격근무 526명(2025년)" } },
    // 복지: 육아휴직 2년(서울신문 2024-04-23 https://v.daum.net/v/20240423050207781), 미혼 직원 지원금(데일리팝 2026-11-27 https://cp.news.search.daum.net/p/184893789).
    //   '학자금 전액 지원 연 1,200만원'·'검진 연 150만원'은 근거가 없어 뺐다. IMA 사업자 지정은 2026년 3월(https://cp.news.search.daum.net/p/185950396).
    benefits: [{ category: "family", title: "육아휴직 2년", description: "2024년에 1년에서 2년으로 늘림" }, { category: "financial", title: "미혼 직원 지원금", description: "만 45세부터 월 기본급의 100%" }],
    culture: { score: 8.0, keywords: ["초대형IB", "성과급", "IMA"], pros: ["2026년 3월 IMA 사업자 지정", "농협금융 계열의 안정성", "다양한 IB·WM 직무 경험"], cons: ["부서별 성과 편차가 큰 변동성", "직원 셋 중 하나꼴인 기간제"] },
    lastUpdated: "2026-12-25",
  },
  {
    id: "samsung-securities",
    name: { ko: "삼성증권", en: "Samsung Securities" },
    industry: "Securities",
    tier: "conglomerate",
    logo: "📊",
    description: "자산관리에 강한 증권사.",
    salary: {
      entry: { base: 58000000, incentive: { target: 20, max: 60, avgAmount: 22000000 } },
      junior: { base: 74000000, incentive: { target: 20, max: 60, avgAmount: 30000000 } },
      senior: { base: 102000000, incentive: { target: 25, max: 80, avgAmount: 48000000 } },
      lead: { base: 145000000, incentive: { target: 30, max: 100, avgAmount: 68000000 } },
      executive: { base: 270000000, incentive: { target: 50, max: 150, avgAmount: 135000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 46 }, vacation: { days: 20, usageRate: 75 }, remoteWork: { policy: "office", description: "본사·지점 근무" } },
    benefits: [{ category: "financial", title: "자녀 학자금", description: "대학까지 전액 지원", value: 12000000 }, { category: "health", title: "종합건강검진", description: "삼성서울병원 검진 지원", value: 2000000 }],
    culture: { score: 8.3, keywords: ["삼성", "자산관리", "성과주의"], pros: ["삼성 브랜드의 자산관리 위상", "업계에서 높은 보상", "체계적인 교육과 시스템"], cons: ["강한 성과주의와 실적 압박", "삼성 특유의 엄격한 조직 문화"] },
    lastUpdated: "2026-05-15",
  },
  {
    id: "kb-securities",
    name: { ko: "KB증권", en: "KB Securities" },
    industry: "Securities",
    tier: "conglomerate",
    logo: "📈",
    description: "KB금융의 초대형 종합증권사.",
    salary: {
      entry: { base: 56000000, incentive: { target: 20, max: 55, avgAmount: 19000000 } },
      junior: { base: 71000000, incentive: { target: 20, max: 55, avgAmount: 26000000 } },
      senior: { base: 98000000, incentive: { target: 25, max: 75, avgAmount: 43000000 } },
      lead: { base: 138000000, incentive: { target: 30, max: 95, avgAmount: 62000000 } },
      executive: { base: 255000000, incentive: { target: 50, max: 140, avgAmount: 125000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 46 }, vacation: { days: 20, usageRate: 74 }, remoteWork: { policy: "office", description: "본사·지점 근무" } },
    benefits: [{ category: "financial", title: "자녀 학자금", description: "대학까지 전액 지원", value: 11000000 }, { category: "financial", title: "사내대출", description: "저금리 주택자금 대출", value: 5000000 }],
    culture: { score: 8.0, keywords: ["KB금융", "초대형IB", "안정"], pros: ["KB금융 계열의 안정적인 기반", "초대형 IB의 성과급 잠재력", "리테일·IB 균형 잡힌 사업 구조"], cons: ["부서별 성과·강도 편차", "보수적인 금융지주 문화"] },
    lastUpdated: "2026-05-15",
  },
  {
    id: "meritz-securities",
    name: { ko: "메리츠증권", en: "Meritz Securities" },
    industry: "Securities",
    tier: "conglomerate",
    logo: "🟠",
    description: "강한 성과주의로 압축 성장한 증권사.",
    salary: {
      entry: { base: 57000000, incentive: { target: 25, max: 80, avgAmount: 25000000 } },
      junior: { base: 73000000, incentive: { target: 25, max: 80, avgAmount: 35000000 } },
      senior: { base: 105000000, incentive: { target: 30, max: 100, avgAmount: 55000000 } },
      lead: { base: 150000000, incentive: { target: 40, max: 130, avgAmount: 85000000 } },
      executive: { base: 290000000, incentive: { target: 60, max: 200, avgAmount: 170000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 50 }, vacation: { days: 20, usageRate: 60 }, remoteWork: { policy: "hybrid", description: "재택 794명·선택근무 1,533명(2025년)" } },
    benefits: [{ category: "financial", title: "성과 인센티브", description: "업계 최고 수준 성과급", value: 20000000 }, { category: "health", title: "종합건강검진", description: "본인 건강검진 지원", value: 1000000 }],
    culture: { score: 7.7, keywords: ["성과주의", "고강도", "보상"], pros: ["업계에서 가장 강력한 성과 보상", "성과를 내면 빠른 승진과 고연봉", "수익성 중심의 명확한 평가"], cons: ["매우 높은 업무 강도와 긴 근무시간", "성과 미달 시 강한 압박"] },
    lastUpdated: "2026-05-15",
  },

  // --- INSURANCE ---
  {
    id: "db-insurance",
    // DART 2025 사업보고서(rcpNo 20260331003904) 직원 등의 현황 원문 값 — 2026-10-06 OpenDART 재확인(A5, 운영자 10/5 승인).
    // 남 2,033명(1인평균 1억4,226만원·근속 13년6월)·여 2,683명(7,450만원·12년4월), 연간급여총액 489,059,308,000원
    // ÷ 4,716명 = 1억370만원. 근속 12.8년은 남녀 인원 가중 평균(dart-etl 과 같은 산식). 종전 수기 1억3,700만원
    // (뉴스투데이 인용)은 원문 어느 행에도 없는 값이고, note 의 전년 1억1,800만원도 2024 원문(8,982만원)과 달랐다.
    // 카드 모양(배지·이력 표 없음)과 meta description 은 DISCLOSED_CORRECTION_HOLD_IDS 로 종전대로 둔다.
    disclosed: {
      avgSalaryManwon: 10370,
      fiscalYear: "2025",
      avgTenureYears: 12.8,
      source:
        "금융감독원 전자공시(DART) 2025 사업보고서 직원 현황 — 4,716명 급여총액÷인원, 근속은 남녀 가중 평균",
      sourceUrl: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260331003904",
      note: "전년 8,982만원 대비 15.5% 상승(2024 사업보고서 급여총액÷인원).",
    },
    name: { ko: "DB손해보험", en: "DB Insurance" },
    industry: "Insurance",
    tier: "conglomerate",
    logo: "🛡️",
    description: "고객의 일상을 지키는 손해보험 리딩 컴퍼니.",
    salary: {
      entry: { base: 53000000, incentive: { target: 15, max: 35, avgAmount: 11000000 } },
      junior: { base: 67000000, incentive: { target: 15, max: 35, avgAmount: 15000000 } },
      senior: { base: 90000000, incentive: { target: 15, max: 40, avgAmount: 22000000 } },
      lead: { base: 122000000, incentive: { target: 20, max: 45, avgAmount: 34000000 } },
      executive: { base: 220000000, incentive: { target: 35, max: 70, avgAmount: 85000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 43 }, vacation: { days: 20, usageRate: 82 }, remoteWork: { policy: "office", description: "본사·지점 근무" } },
    benefits: [{ category: "financial", title: "자녀 학자금", description: "대학까지 전액 지원", value: 11000000 }, { category: "health", title: "종합건강검진", description: "본인·배우자 검진 지원", value: 1500000 }],
    culture: { score: 8.1, keywords: ["손보강자", "안정", "성과급"], pros: ["손해보험 상위권의 견고한 실적", "높은 성과급과 안정적인 고용", "탄탄한 학자금 복지"], cons: ["보수적인 보험업 조직 문화", "영업·실적 부서의 압박"] },
    lastUpdated: "2026-05-15",
  },
  {
    id: "hyundai-marine",
    name: { ko: "현대해상", en: "Hyundai Marine & Fire Insurance" },
    industry: "Insurance",
    tier: "conglomerate",
    logo: "🌊",
    // 상반기 = 1~6월 여섯 달 합계 5,700만원(2026년 반기보고서 직원 현황 합계, rcpNo=20260814003474)
    description: "2025년 평균 연봉 1억 200만원, 2026년은 6월까지 5,700만원(공시).",
    // 2026-12-25: 인센티브를 실제 지급률의 평균으로 바로잡았다 — 2024년 연봉의 17%, 2025년 2월 7일 17%, 2026년 없음 → 11.3%. 종전 값은 19~27%였다.
    //   신입 최대 30% = 2023년 3월 지급률(시대 2025-02-12, 아래 첫 링크). 임원 합계 3억4,600만원 = 2025년 사업보고서 미등기임원 1인평균(50명, rcpNo=20260312001448).
    //   https://www.sidae.com/article/2025021209135329625 · https://www.mt.co.kr/finance/2026/02/13/2026021316131692634
    // base 는 그대로 — 공시 평균(남 1억3,100만원·17.3년, 여 7,600만원·13.4년)은 직군이 나뉘어 있지 않다.
    //   신입 5,200만원은 보도된 대형 보험사 초봉 '4,000만원 후반에서 5,000만원 초반'과 맞는다(머니투데이 2026-03-24 https://www.mt.co.kr/finance/2026/03/24/2026032316465380462).
    incentiveCard: { sub: "2022년분 지급 기준" },
    salary: {
      entry: { base: 52000000, incentive: { target: 17, max: 30, avgAmount: 6000000 } },
      junior: { base: 66000000, incentive: { target: 17, max: 30, avgAmount: 7500000 } },
      senior: { base: 89000000, incentive: { target: 17, max: 30, avgAmount: 10000000 } },
      lead: { base: 120000000, incentive: { target: 17, max: 30, avgAmount: 13500000 } },
      executive: { base: 215000000, incentive: { target: 61, max: 70, avgAmount: 131000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 43 }, vacation: { days: 15, usageRate: 83 }, remoteWork: { policy: "office", description: "본사·지점 근무, 시차출퇴근 486명(2025년)" } },
    // 복지: 뉴스투데이 2024-10-19 https://www.news2day.co.kr/article/20241008500235 (직장 어린이집·학자금, 의료비·검진, 체력단련휴가 5일, 복지카드, 호텔·콘도 제휴 할인, PC On/Off).
    //   '학자금 전액 지원 연 1,100만원'·'준수한 워라밸'은 근거가 없어 뺐다.
    benefits: [{ category: "family", title: "직장 어린이집·학자금", description: "의료비와 건강검진도 지원" }, { category: "lifestyle", title: "체력단련휴가 5일", description: "복지카드, 호텔·콘도 제휴 할인" }],
    culture: { score: 8.0, keywords: ["손보", "안정", "보수적"], pros: ["손해보험 상위권의 안정적 기반", "PC 온오프제와 시차출퇴근", "직장 어린이집·학자금 지원"], cons: ["2026년 초 성과급 미지급", "영업 부서의 실적 압박"] },
    lastUpdated: "2026-12-25",
  },
  {
    id: "hanwha-life",
    name: { ko: "한화생명", en: "Hanwha Life" },
    industry: "Insurance",
    tier: "conglomerate",
    logo: "🧡",
    description: "라이프플러스. 고객의 삶에 플러스를 더하다.",
    salary: {
      entry: { base: 51000000, incentive: { target: 15, max: 30, avgAmount: 9000000 } },
      junior: { base: 64000000, incentive: { target: 15, max: 30, avgAmount: 12000000 } },
      senior: { base: 86000000, incentive: { target: 15, max: 35, avgAmount: 19000000 } },
      lead: { base: 116000000, incentive: { target: 20, max: 40, avgAmount: 30000000 } },
      executive: { base: 210000000, incentive: { target: 35, max: 65, avgAmount: 78000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 44 }, vacation: { days: 20, usageRate: 80 }, remoteWork: { policy: "office", description: "본사·지점 근무" } },
    benefits: [{ category: "financial", title: "자녀 학자금", description: "대학까지 전액 지원", value: 10000000 }, { category: "health", title: "종합건강검진", description: "본인·배우자 검진 지원", value: 1500000 }],
    culture: { score: 7.8, keywords: ["생보대형사", "안정", "보수적"], pros: ["생명보험 대형사의 안정적 고용", "한화그룹 계열의 복지 기반", "63빌딩 본사 등 우수한 근무 환경"], cons: ["저성장 생보업 특유의 정체감", "보수적이고 위계적인 조직 문화"] },
    lastUpdated: "2026-05-15",
  },
  {
    id: "kyobo-life",
    name: { ko: "교보생명", en: "Kyobo Life" },
    industry: "Insurance",
    tier: "conglomerate",
    logo: "📖",
    description: "고객 보장 중심의 생명보험.",
    salary: {
      entry: { base: 51000000, incentive: { target: 15, max: 30, avgAmount: 9000000 } },
      junior: { base: 64000000, incentive: { target: 15, max: 30, avgAmount: 12500000 } },
      senior: { base: 87000000, incentive: { target: 15, max: 35, avgAmount: 19500000 } },
      lead: { base: 117000000, incentive: { target: 20, max: 40, avgAmount: 31000000 } },
      executive: { base: 210000000, incentive: { target: 35, max: 65, avgAmount: 79000000 } },
    },
    workLife: { weeklyHours: { contract: 40, real: 43 }, vacation: { days: 20, usageRate: 84 }, remoteWork: { policy: "office", description: "본사·지점 근무" } },
    benefits: [{ category: "financial", title: "자녀 학자금", description: "대학까지 전액 지원", value: 10000000 }, { category: "growth", title: "도서·자기계발 지원", description: "교보문고 연계 도서 지원", value: 1000000 }],
    culture: { score: 8.0, keywords: ["생보대형사", "안정", "사람중심"], pros: ["생명보험 대형 3사의 안정성", "사람 중심의 비교적 온건한 문화", "준수한 워라밸과 휴가 사용률"], cons: ["저성장 생보업의 한계", "보수적인 의사결정 구조"] },
    lastUpdated: "2026-05-15",
  },
];
