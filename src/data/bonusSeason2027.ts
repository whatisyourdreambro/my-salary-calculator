// 회사별 성과급 한 표(/insights/bonus-payout-history-2026) — 회사마다 가장 최근에 준 비율·기준·날짜와 2027년 발표 상황(2026-12-26, 마지막으로 고친 날 2027-01-02).
// ★ 새 발표가 보도되면: 그 줄의 rate·paid·net·sourceUrl·sourceLabel·status 를 바꾸고 BONUS_SEASON_NEWS 맨 위에 한 줄을 더한 뒤(다섯 줄 유지)
//   BONUS_SEASON_UPDATED 를 올린다. 같은 날 그 회사 계산기와 회사 쪽(src/data/companyBonusLines.ts)도 고친다.
// 매체 이름이 있는 보도와 공시만 쓴다. 노조가 밝힌 값·전망·증권사 추산은 비율 칸에 넣지 않는다.
// 세후는 적어 두지 않는다 — 세전(원)만 두고 화면이 calcBonusNet(연봉 6,000만원, 2027년 요율)으로 셈한다.

export interface BonusSeasonRow {
  /** 표의 묶음 */
  group: (typeof BONUS_SEASON_GROUPS)[number];
  /** 회사 쪽(/salary-db/[id]) — 여럿이면 이름마다 하나 */
  companies: readonly (readonly [id: string, name: string])[];
  /** 회사 이름 뒤에 붙는 성과급 이름 */
  scheme?: string;
  /** 받은 비율과 무엇의 %인지 */
  rate: string;
  /** 받은 날(2026년). '보도'가 붙으면 기사에 지급일이 없어 보도된 날 */
  paid: string;
  sourceUrl: string;
  sourceLabel: string;
  /** 세후 칸 — [이름표, 세전(원)] 목록이면 셈하고, convert 는 환산표, calc 는 그 회사 계산기, none 은 기준을 알 수 없음, zero 는 지급 없음 */
  net: readonly (readonly [label: string, gross: number])[] | "convert" | "none" | "zero" | { calc: string };
  /** 2027년 발표 상황 */
  status: string;
}

export const BONUS_SEASON_UPDATED = "2027-01-02";
export const BONUS_SEASON_ANNUAL = 60_000_000;
export const BONUS_SEASON_GROUPS = ["1월 말", "2월", "3~5월", "타결 뒤와 연말"] as const;

/** 최근에 바뀐 다섯 줄 — 새것이 위 */
export const BONUS_SEASON_NEWS: readonly { date: string; text: string; url: string; source: string }[] = [
  { date: "12월 31일", text: "HD현대중공업 2026년분 성과급 763% 지급, 연봉제는 2월", url: "https://www.ddaily.co.kr/page/view/2026123015594780071", source: "디지털데일리 12/30" },
  { date: "12월 30일", text: "삼성SDS 2026년분 OPI 연봉의 2~3% 예상, 1월 말 지급 예정", url: "https://www.bloter.net/news/articleView.html?idxno=682971", source: "블로터 12/31" },
  { date: "12월 29일", text: "신한은행 성과급 안 가결, 350%+α이고 결산 뒤 최대 520% 전망", url: "https://www.yna.co.kr/view/AKR20261229135800002", source: "연합뉴스 12/29" },
  { date: "12월 28일", text: "농협 8개 법인 임단협 타결, 특별성과급 200%와 500만원", url: "https://www.fetimes.co.kr/news/articleView.html?idxno=129681", source: "금융경제신문 12/30" },
  { date: "12월 22일", text: "삼성전자 하반기 TAI 발표(메모리 100%, 생활가전 12.5%), OPI는 2027년 1월 말에 지급할 예정", url: "https://v.daum.net/v/20261222194005769", source: "대한경제 12/22" },
];

export const BONUS_SEASON_ROWS: readonly BonusSeasonRow[] = [
  { group: "1월 말", companies: [["samsung-electronics", "삼성전자"]], scheme: "OPI", rate: "연봉의 47%(반도체)·50%(모바일)·12%(TV·가전)", paid: "1/30", net: [["47%", 28200000], ["12%", 7200000]], status: "1월 말 지급 예정, 비율 보도 전", sourceLabel: "연합뉴스 2026-01-16", sourceUrl: "https://v.daum.net/v/20260116150127303" },
  { group: "1월 말", companies: [["samsung-display", "삼성디스플레이"]], scheme: "OPI", rate: "연봉의 36%", paid: "1/30", net: [["", 21600000]], status: "보도 전", sourceLabel: "연합뉴스 2026-01-28", sourceUrl: "https://v.daum.net/v/20260128110453266" },
  { group: "1월 말", companies: [["samsung-electro-mechanics", "삼성전기"]], scheme: "OPI", rate: "연봉의 5~6%", paid: "1/30", net: [["6%", 3600000]], status: "보도 전(재원 영업이익 10%)", sourceLabel: "아주경제 2026-01-28", sourceUrl: "https://v.daum.net/v/K7nxowoMTv" },
  { group: "1월 말", companies: [["samsung-sdi", "삼성SDI"]], scheme: "OPI", rate: "0%", paid: "지급 없음", net: "zero", status: "1/29, 비율 보도 전", sourceLabel: "연합뉴스 2026-01-28", sourceUrl: "https://v.daum.net/v/20260128110453266" },
  // 두 회사를 한 줄로(2027-01-02) — 비율과 때가 같고 한 기사에 함께 실렸다. 줄 하나를 아래 삼성SDS 에 내주어 표의 높이가 늘지 않는다
  { group: "1월 말", companies: [["samsung-biologics", "삼성바이오로직스"], ["samsung-bioepis", "에피스"]], scheme: "OPI", rate: "연봉의 50%", paid: "1월 말", net: [["", 30000000]], status: "보도 전", sourceLabel: "데일리메디 2026-02-02", sourceUrl: "https://www.dailymedi.com/news/news_view.php?wr_id=933534" },
  // 8%는 2025년분, 2026년분 2~3%는 회사가 2026-12-30 에 직원에게 안내한 예상값(노조가 밝혔고 조선비즈·블로터·재경일보가 2026-12-31 보도). 확정되면 rate·paid 를 바꾼다
  { group: "1월 말", companies: [["samsung-sds", "삼성SDS"]], scheme: "OPI", rate: "연봉의 8%", paid: "12/31 보도", net: [["", 4800000]], status: "1월 말, 2~3% 예상", sourceLabel: "블로터 2026-12-31", sourceUrl: "https://www.bloter.net/news/articleView.html?idxno=682971" },
  { group: "1월 말", companies: [["samsung-heavy", "삼성중공업"]], scheme: "OPI", rate: "상여 기초액의 208%", paid: "1/30", net: "convert", status: "보도 전(재원 영업이익 10%)", sourceLabel: "지디넷코리아 2026-01-28", sourceUrl: "https://zdnet.co.kr/view/?no=20260128162556" },
  { group: "1월 말", companies: [["samsung-life", "삼성생명"]], scheme: "OPI", rate: "연봉의 41%", paid: "1월 말", net: [["", 24600000]], status: "보도 전", sourceLabel: "글로벌에픽 2026-01-12", sourceUrl: "https://www.globalepic.co.kr/view.php?ud=2026011208565633237cc35ccc5c_29" },
  { group: "1월 말", companies: [["samsung-fire", "삼성화재"]], scheme: "OPI", rate: "연봉의 50% 수준", paid: "1월 말", net: [["", 30000000]], status: "보도 전", sourceLabel: "머니투데이 2026-02-13", sourceUrl: "https://v.daum.net/v/20260213162838507" },
  { group: "1월 말", companies: [["sk-hynix", "SK하이닉스"]], scheme: "PI", rate: "기본급(연봉÷20)의 150%", paid: "1/30", net: [["", 4500000]], status: "보도 전", sourceLabel: "SBS Biz 2026-01-26", sourceUrl: "https://v.daum.net/v/20260126183002029" },
  { group: "1월 말", companies: [["lg-cns", "LG CNS"]], rate: "월 기본급의 188%", paid: "1월", net: "convert", status: "보도 전", sourceLabel: "뉴스1 2026-01-30", sourceUrl: "https://v.daum.net/v/20260130095103776" },
  { group: "1월 말", companies: [["celltrion", "셀트리온"]], rate: "연봉의 약 43% 먼저, 나머지는 3월 평가 뒤", paid: "1월", net: [["43%", 25800000]], status: "보도 전", sourceLabel: "데일리메디 2026-02-02", sourceUrl: "https://www.dailymedi.com/news/news_view.php?wr_id=933534" },
  { group: "2월", companies: [["sk-hynix", "SK하이닉스"]], scheme: "PS", rate: "기본급(연봉÷20)의 2,964%", paid: "2/5·9/22", net: [["", 88920000]], status: "보도 전(현금 50%·주식 30% 먼저)", sourceLabel: "매일경제 2026-02-04", sourceUrl: "https://v.daum.net/v/20260204171507706" },
  { group: "2월", companies: [["lgensol", "LG에너지솔루션"]], rate: "기본급의 75%", paid: "2/6", net: { calc: "/calc/lg-energy-bonus" }, status: "보도 전", sourceLabel: "이데일리 2026-02-04", sourceUrl: "https://v.daum.net/v/20260204113942193" },
  { group: "2월", companies: [["lg-innotek", "LG이노텍"]], rate: "기본급의 325~523%(사업부별)", paid: "2/6", net: "convert", status: "보도 전", sourceLabel: "이투데이 2026-02-02", sourceUrl: "https://v.daum.net/v/20260202151003482" },
  { group: "2월", companies: [["lgelectronics", "LG전자"]], rate: "기본급(연봉÷20)의 47%(TV)~539%(전장)", paid: "2/10", net: [["47%", 1410000], ["539%", 16170000]], status: "보도 전", sourceLabel: "조선일보 2026-01-30", sourceUrl: "https://v.daum.net/v/20260130173037421" },
  { group: "2월", companies: [["hyundai-engineering", "현대엔지니어링"]], rate: "기본연봉의 5.5~9.7% + 150만원", paid: "2/12", net: [["5.5%", 4800000], ["9.7%", 7320000]], status: "보도 전", sourceLabel: "SBS Biz 2026-02-13", sourceUrl: "https://biz.sbs.co.kr/amp/article/20000291744" },
  { group: "2월", companies: [["hanwha-aerospace", "한화에어로스페이스"]], rate: "월 기본급의 494.8~725% + 400만원", paid: "2/13", net: { calc: "/calc/hanwha-aerospace-bonus" }, status: "보도 전", sourceLabel: "한국경제TV 2026-02-13", sourceUrl: "https://v.daum.net/v/20260213114704129" },
  { group: "2월", companies: [["hanwha-ocean", "한화오션"]], rate: "월 기본급의 400%", paid: "2/13", net: "convert", status: "보도 전", sourceLabel: "아주경제 2026-02-12", sourceUrl: "https://v.daum.net/v/20260212193523962" },
  { group: "2월", companies: [["hanwha-systems", "한화시스템"]], rate: "계약연봉의 13.1%(방산)·20%(ICT)", paid: "2/13", net: [["13.1%", 7860000], ["20%", 12000000]], status: "보도 전", sourceLabel: "더팩트 2026-02-25", sourceUrl: "https://v.daum.net/v/20260225104025762" },
  { group: "2월", companies: [["lg-uplus", "LG유플러스"]], rate: "기본급의 429%(평가 A·B등급)", paid: "2/13", net: "convert", status: "보도 전", sourceLabel: "뉴스1 2026-02-12", sourceUrl: "https://v.daum.net/v/20260212081617848" },
  { group: "2월", companies: [["lg-display", "LG디스플레이"]], rate: "기본급의 150%", paid: "2월", net: { calc: "/calc/lg-display-bonus" }, status: "보도 전", sourceLabel: "연합뉴스 2026-01-29", sourceUrl: "https://v.daum.net/v/20260129103324781" },
  { group: "2월", companies: [["ls-electric", "LS ELECTRIC"]], rate: "기준급여의 1,180%", paid: "2월 중순", net: "none", status: "보도 전", sourceLabel: "파이낸셜뉴스 2026-02-24", sourceUrl: "https://v.daum.net/v/20260224155911551" },
  { group: "2월", companies: [["hyosung-heavy", "효성중공업(전력)"]], rate: "월 급여의 300% 수준", paid: "2월", net: [["월 급여 500만원", 15000000]], status: "보도 전", sourceLabel: "지디넷코리아 2026-09-20", sourceUrl: "https://zdnet.co.kr/view/?no=20260919120318" },
  { group: "2월", companies: [["naver", "네이버"]], rate: "연봉의 9.6~40%(A등급 16%)", paid: "설 연휴 무렵", net: [["16%", 9600000]], status: "보도 전", sourceLabel: "뉴스1 2026-03-10", sourceUrl: "https://v.daum.net/v/20260310060236913" },
  { group: "2월", companies: [["shinhan-bank", "신한은행"]], rate: "기본급의 350% + 네이버페이 100만P", paid: "2/1 보도", net: "convert", status: "12/29 가결, 최대 520%", sourceLabel: "연합뉴스 2026-02-01", sourceUrl: "https://www.yna.co.kr/view/AKR20260131046200002" },
  { group: "2월", companies: [["hana-bank", "하나은행"]], rate: "기본급의 280% + 200만원", paid: "2/3 보도", net: "convert", status: "임단협 타결 보도 전", sourceLabel: "중앙일보 2026-02-03", sourceUrl: "https://v.daum.net/v/20260203171236325" },
  { group: "2월", companies: [["kb-bank", "KB국민은행"]], rate: "기준임금의 300% + 700만원", paid: "2월", net: "convert", status: "임단협 타결 보도 전", sourceLabel: "아주경제 2026-02-20", sourceUrl: "https://www.ajunews.com/view/20260220062007969" },
  { group: "2월", companies: [["gs-caltex", "GS칼텍스"]], rate: "기본연봉의 25%", paid: "2/22 보도", net: [["", 15000000]], status: "보도 전(11/30 특별격려금 400%)", sourceLabel: "SBS Biz 2026-02-22", sourceUrl: "https://biz.sbs.co.kr/amp/article/20000292681" },
  { group: "2월", companies: [["hd-hyundai-oilbank", "HD현대오일뱅크"]], rate: "기본급의 472%", paid: "2/22 보도", net: "convert", status: "보도 전", sourceLabel: "SBS Biz 2026-02-22", sourceUrl: "https://biz.sbs.co.kr/amp/article/20000292681" },
  { group: "2월", companies: [["hd-ksoe", "HD한국조선해양"]], rate: "기본급의 600~800%", paid: "2/9 설명회", net: "convert", status: "보도 전", sourceLabel: "대한경제 2026-02-09", sourceUrl: "https://www.dnews.co.kr/uhtml/view.jsp?idxno=202602091543476930292" },
  { group: "2월", companies: [["posco", "포스코"]], scheme: "PI", rate: "1인 평균 약 70만원", paid: "2/5 보도", net: [["", 700000]], status: "보도 전", sourceLabel: "시사저널 2026-02-05", sourceUrl: "https://v.daum.net/v/20260205140324890" },
  { group: "2월", companies: [["lg-chem", "LG화학"], ["sk-on", "SK온"], ["lotte-chemical", "롯데케미칼"]], rate: "0원", paid: "지급 없음", net: "zero", status: "보도 전", sourceLabel: "SBS Biz 2026-02-22", sourceUrl: "https://biz.sbs.co.kr/amp/article/20000292681" },
  { group: "2월", companies: [["hyundai-marine", "현대해상"]], rate: "0원, 3월에 한 달 치 자사주 격려금 결정", paid: "지급 없음", net: "zero", status: "보도 전(새 기준 마련 중)", sourceLabel: "스마트투데이 2026-03-13", sourceUrl: "https://www.smarttoday.co.kr/ko-kr/articles/104899" },
  { group: "3~5월", companies: [["meritz-fire", "메리츠화재"]], rate: "본봉의 50% 수준", paid: "3/3 보도", net: [["연 본봉 6,000만원", 30000000]], status: "보도 전", sourceLabel: "보험매일 2026-03-03", sourceUrl: "https://www.fins.co.kr/news/articleView.html?idxno=107695" },
  { group: "3~5월", companies: [["kiwoom", "키움증권"]], rate: "월급의 800% 수준(본사 관리직)", paid: "3/10 보도", net: [["월급 500만원", 40000000]], status: "보도 전", sourceLabel: "인베스트조선 2026-03-10", sourceUrl: "https://www.investchosun.com/site/data/html_dir/2026/03/09/2026030980188.html" },
  { group: "3~5월", companies: [["korean-air", "대한항공"]], rate: "월 기본급의 평균 393%", paid: "3/26 주총 뒤", net: "convert", status: "보도 전", sourceLabel: "조선비즈 2026-03-05", sourceUrl: "https://news.nate.com/view/20260305n15951" },
  { group: "3~5월", companies: [["kb-insurance", "KB손해보험"]], rate: "상여 기준 400% + 390만원", paid: "4/14 타결", net: "convert", status: "보도 전", sourceLabel: "청년일보 2026-04-14", sourceUrl: "https://www.youthdaily.co.kr/news/article.html?no=217369" },
  { group: "3~5월", companies: [["hyundai-enc", "현대건설"]], rate: "기본급의 평균 7.8% + 150만원", paid: "4/30 보도", net: "none", status: "보도 전", sourceLabel: "이데일리 2026-04-30", sourceUrl: "https://edaily.co.kr/News/Read?mediaCodeNo=257&newsId=05530086645421368" },
  { group: "3~5월", companies: [["hmm", "HMM"]], scheme: "육상직", rate: "격려금 450만원", paid: "5월", net: [["", 4500000]], status: "보도 전", sourceLabel: "디지털데일리 2026-05-11", sourceUrl: "https://www.ddaily.co.kr/page/view/2026051118335888235" },
  { group: "타결 뒤와 연말", companies: [["hdc-hyundai", "HDC현대산업개발"]], rate: "기본급·인정근로수당·직책급의 50%", paid: "7/16 합의", net: "convert", status: "2027년 교섭 전", sourceLabel: "뉴스웨이 2026-07-16", sourceUrl: "https://newsway.co.kr/news/view?ud=2026071615412155609" },
  { group: "타결 뒤와 연말", companies: [["hyundai-steel", "현대제철"]], rate: "300% + 500만원", paid: "8/5 타결", net: "convert", status: "2027년 교섭 전", sourceLabel: "철강금속신문 2026-08-05", sourceUrl: "https://www.snmnews.com/news/articleView.html?idxno=572945" },
  { group: "타결 뒤와 연말", companies: [["kakao", "카카오"]], rate: "격려금 300만원", paid: "8/7 타결", net: [["", 3000000]], status: "2027년 교섭 전", sourceLabel: "아이뉴스24 2026-08-07", sourceUrl: "https://www.inews24.com/view/1993056" },
  { group: "타결 뒤와 연말", companies: [["kia", "기아"]], rate: "400% + 1,270만원 + 자사주 47주", paid: "8/28 타결", net: { calc: "/calc/kia-bonus" }, status: "2027년 교섭 전", sourceLabel: "MTN 2026-08-28", sourceUrl: "https://news.mtn.co.kr/news-detail/2026082817455756278" },
  { group: "타결 뒤와 연말", companies: [["hyundai", "현대자동차"]], rate: "기본급의 400% + 1,270만원 + 15주", paid: "8/31 가결", net: { calc: "/calc/hyundai-bonus" }, status: "2027년 교섭 전", sourceLabel: "경북매일 2026-09-01", sourceUrl: "https://www.kbmaeil.com/article/20260901500012" },
  { group: "타결 뒤와 연말", companies: [["hyundai-mobis", "현대모비스"]], rate: "400% + 1,320만원 + 8주", paid: "8/26 합의", net: { calc: "/calc/hyundai-mobis-bonus" }, status: "2027년 교섭 전", sourceLabel: "더팩트 2026-08-26", sourceUrl: "https://v.daum.net/v/20260826202451241" },
  { group: "타결 뒤와 연말", companies: [["hyundai-rotem", "현대로템"]], rate: "400% + 1,550만원 + 30주(잠정합의)", paid: "9/3 합의", net: { calc: "/calc/hyundai-rotem-bonus" }, status: "2027년 교섭 전", sourceLabel: "브릿지경제 2026-09-03", sourceUrl: "https://v.daum.net/v/20260903181840504" },
  { group: "타결 뒤와 연말", companies: [["kt", "KT"]], scheme: "성과배분금", rate: "1인당 841만원(2026년 1차분)", paid: "11월 말", net: [["", 8410750]], status: "2차분 2027년 4월 초 예정", sourceLabel: "시사저널e 2026-12-15", sourceUrl: "https://v.daum.net/v/20261215150532956" },
  { group: "타결 뒤와 연말", companies: [["posco", "포스코"]], scheme: "타결금", rate: "격려금 350만원 + 타결금 220만원", paid: "11/28 가결", net: [["", 5700000]], status: "2027년 교섭 전", sourceLabel: "뉴시스 2026-11-29", sourceUrl: "https://v.daum.net/v/20261129145319894" },
  { group: "타결 뒤와 연말", companies: [["s-oil", "S-OIL"]], rate: "타결금·축하금 400%(기준은 기사에 없음)", paid: "11/30", net: { calc: "/calc/s-oil-bonus" }, status: "성과급 보도 전", sourceLabel: "아주경제 2026-12-02", sourceUrl: "https://www.ajunews.com/view/20261202165643139" },
  { group: "타결 뒤와 연말", companies: [["sk-innovation", "SK이노베이션"]], rate: "연말 격려금, 기본급의 200% 수준", paid: "12/15 보도", net: { calc: "/calc/sk-innovation-bonus" }, status: "경영성과급 협의 중(12/15)", sourceLabel: "뉴스웨이 2026-12-15", sourceUrl: "https://newsway.co.kr/news/view?ud=2026121516023853892" },
  { group: "타결 뒤와 연말", companies: [["nh-bank", "NH농협은행"]], rate: "기본급 200%+500만원", paid: "12/30 예정", net: "convert", status: "12/28 타결", sourceLabel: "금융경제신문 2026-12-30", sourceUrl: "https://www.fetimes.co.kr/news/articleView.html?idxno=129681" },
  { group: "타결 뒤와 연말", companies: [["hd-hyundai-electric", "HD현대일렉트릭"]], rate: "약정임금(기본급+고정수당)의 1,195%", paid: "2025년 12/31", net: "convert", status: "보도 전", sourceLabel: "뉴스1 2025-12-30", sourceUrl: "https://v.daum.net/v/20251230162234137" },
  { group: "타결 뒤와 연말", companies: [["hd-hyundai-heavy", "HD현대중공업"]], rate: "기준임금의 763%", paid: "12/31", net: { calc: "/calc/hd-hyundai-bonus" }, status: "연봉제 2월 예정", sourceLabel: "디지털데일리 2026-12-30", sourceUrl: "https://www.ddaily.co.kr/page/view/2026123015594780071" },
];

/** 공공기관 — 알리오에 공시된 1인당 경영평가 성과급(원, 결산)과 재정경제부가 2026년 6월 19일에 낸 2025년도 경영평가 등급 */
export const PUBLIC_BONUS_ROWS: readonly { id: string; name: string; paid2025: number; paid2024: number; grade: "S" | "A" | "B" | "C" | "D" | "E" }[] = [
  { id: "korea-south-east-power", name: "한국남동발전", paid2025: 13097000, paid2024: 11535000, grade: "A" },
  { id: "khnp", name: "한국수력원자력", paid2025: 13092000, paid2024: 11415000, grade: "A" },
  { id: "kepco", name: "한국전력공사", paid2025: 11947000, paid2024: 7348000, grade: "A" },
  { id: "korea-east-west-power", name: "한국동서발전", paid2025: 11716000, paid2024: 8689000, grade: "C" },
  { id: "korea-southern-power", name: "한국남부발전", paid2025: 11454000, paid2024: 11056000, grade: "A" },
  { id: "korea-midland-power", name: "한국중부발전", paid2025: 10350000, paid2024: 7387000, grade: "B" },
  { id: "kepco-engineering", name: "한국전력기술", paid2025: 10038000, paid2024: 8415000, grade: "C" },
  { id: "kepco-kps", name: "한전KPS", paid2025: 8977000, paid2024: 10167000, grade: "B" },
  { id: "korea-highway", name: "한국도로공사", paid2025: 8676000, paid2024: 8518000, grade: "B" },
  { id: "kepco-kdn", name: "한전KDN", paid2025: 8584000, paid2024: 5391000, grade: "A" },
  { id: "korea-western-power", name: "한국서부발전", paid2025: 8573000, paid2024: 2964000, grade: "C" },
  { id: "lh", name: "한국토지주택공사", paid2025: 8360000, paid2024: 3530000, grade: "B" },
  { id: "kogas", name: "한국가스공사", paid2025: 6398000, paid2024: 0, grade: "C" },
  { id: "k-water", name: "한국수자원공사", paid2025: 5548000, paid2024: 7251000, grade: "B" },
  { id: "incheon-airport", name: "인천국제공항공사", paid2025: 5367000, paid2024: 8825000, grade: "B" },
  { id: "nps", name: "국민연금공단", paid2025: 4569000, paid2024: 4381000, grade: "A" },
  { id: "kamco", name: "한국자산관리공사", paid2025: 2772000, paid2024: 1558000, grade: "D" },
  { id: "korail", name: "한국철도공사", paid2025: 2583000, paid2024: 0, grade: "C" },
  { id: "krc", name: "한국농어촌공사", paid2025: 2342000, paid2024: 2283000, grade: "C" },
  { id: "hira", name: "건강보험심사평가원", paid2025: 2274000, paid2024: 1922000, grade: "A" },
  { id: "credit-guarantee", name: "신용보증기금", paid2025: 1992000, paid2024: 2332000, grade: "C" },
  { id: "nhis", name: "국민건강보험공단", paid2025: 1865000, paid2024: 540000, grade: "C" },
  { id: "kcomwel", name: "근로복지공단", paid2025: 1735000, paid2024: 936000, grade: "A" },
];
