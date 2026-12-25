import type { CompanyPayPart } from "./types";

// 보험·증권·운용 9곳과 캠코. 남녀·부문별 평균과 근속은 DART 보고서 '직원 등 현황' 표의 1인 평균 급여액·평균 근속연수다.
// 상반기 평균은 1~6월 여섯 달 합계라 1년 평균과 바로 견주지 않는다.
export const companyPayPart08: CompanyPayPart = {
  "hyundai-marine": {
    checkedOn: "2026-12-25",
    entry: "대형 보험사의 신입 초봉은 4,000만원 후반에서 5,000만원 초반으로 보도됐습니다(머니투데이 2026-03-24).",
    points: [
      {
        title: "2025년 몫 경영성과급 없음",
        text: "사업보고서에 2025년 경영성과급은 발생하지 않았다고 적혀 있습니다. 대신 2026년 3월 한 달 치 월급 수준의 격려금을 자사주로 주기로 했다고 보도됐습니다. 2024년과 2025년 초에는 연봉의 17%씩 나왔습니다.",
      },
      {
        title: "가장 많을 때는 716%",
        text: "2018년 3월에 준 비율이고 기준월봉에 곱합니다. 2006년과 2007년에는 당기순이익이 기준에 못 미쳐 나오지 않았습니다.",
      },
      {
        title: "성과급은 임금이 아니라는 판결",
        text: "전·현직 411명이 퇴직연금 부담금에 성과급도 넣어 달라고 낸 소송에서 대법원은 임금으로 볼 수 없다며 서울고법으로 돌려보냈습니다. 2026년 4월 8일 보도된 판결입니다.",
      },
      {
        title: "남녀 평균과 근속",
        text: "2025년 남성은 1억3,100만원(17년 3개월), 여성은 7,600만원(13년 5개월)입니다.",
      },
      {
        title: "성과급 기준 개편",
        text: "당기순이익에 자본건전성까지 반영하는 지급 기준을 마련하고 있다고 2026년 11월 23일 보도됐습니다. 2026년 1~3분기 순이익은 7,808억원으로 23.1% 늘었습니다.",
      },
    ],
    sources: [
      { label: "스마트투데이 2026-03-13", url: "https://www.smarttoday.co.kr/ko-kr/articles/104899" },
      { label: "DART 2025 사업보고서", url: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260312001448" },
      { label: "MTN 2025-02-05", url: "https://news.mtn.co.kr/news-detail/2025020514101298038" },
      { label: "뉴시스 2026-04-08", url: "https://mobile.newsis.com/view/NISX20260407_0003581690" },
      { label: "MTN 2026-11-23", url: "https://news.mtn.co.kr/article/2026112308540113657" },
    ],
  },
  "samsung-life": {
    checkedOn: "2026-12-25",
    points: [
      {
        title: "OPI는 연봉의 41%",
        text: "2025년 실적으로 2026년 초에 정한 초과이익성과급 비율입니다. 2025년에 받은 비율은 38%였습니다.",
      },
      {
        title: "2026년 임금 평균 6.2% 인상",
        text: "기본급 인상 4.8%와 성과 인상 1.4%를 더한 값으로, 6월 초 타결됐습니다. 건강증진·AI 활용 복지포인트도 추가로 주기로 했습니다.",
      },
      {
        title: "성과급 퇴직금 소송 1심은 직원 패소",
        text: "직원들이 낸 소송에서 서울중앙지법은 2026년 8월 27일 목표·성과 인센티브가 평균임금에 들어가지 않는다고 판결했습니다. 직원들은 항소할 예정이라고 보도됐습니다.",
      },
      {
        title: "남녀 평균과 근속",
        text: "2025년 남성은 1억8,200만원(16.3년), 여성은 1억2,500만원(18.5년)입니다.",
      },
      {
        title: "상반기보다 하반기 금액이 크다",
        text: "2025년 상반기 평균은 5,700만원인데 1년 평균은 1억5,500만원이었습니다. 2026년 상반기는 5,900만원입니다.",
      },
    ],
    sources: [
      { label: "머니투데이 2026-02-13", url: "https://www.mt.co.kr/finance/2026/02/13/2026021316131692634" },
      { label: "SBS Biz 2026-06-24", url: "https://biz.sbs.co.kr/amp/article/20000318590" },
      { label: "한국경제 2026-09-08", url: "https://www.hankyung.com/article/2026090820721" },
      { label: "DART 2025 사업보고서", url: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260331004244" },
      { label: "CEO스코어데일리 2026-09-07", url: "https://ceoscoredaily.com/page/view/2026090114230959737" },
    ],
  },
  "samsung-fire": {
    checkedOn: "2026-12-25",
    points: [
      {
        title: "OPI는 연봉의 50% 수준",
        text: "2025년 실적 몫으로 2026년 초에 지급한 비율이라고 2월과 3월에 보도됐습니다. 본부별로 차이를 둬 자동차보험 쪽은 평균보다 적었습니다.",
      },
      {
        title: "2022·2023년 실적 몫 OPI",
        text: "2023년 실적 몫은 상한인 연봉의 50%, 2022년 실적 몫은 47%였습니다.",
      },
      {
        title: "남녀 평균과 근속",
        text: "2025년 남성은 1억8,574만원(16.5년), 여성은 1억2,635만원(15.2년)입니다.",
      },
      {
        title: "2026년 상반기 5,356만원",
        text: "여섯 달 동안 받은 평균입니다. 남성은 6,239만원, 여성은 4,326만원입니다.",
      },
      {
        title: "선택근무는 많고 재택은 드물다",
        text: "2025년 직원 5,535명 가운데 5,348명이 선택근무제를 썼습니다. 재택을 포함한 원격근무는 2024년 173명에서 2025년 40명으로 줄었습니다.",
      },
    ],
    sources: [
      { label: "보험매일 2026-03-03", url: "https://www.fins.co.kr/news/articleView.html?idxno=107695" },
      { label: "머니투데이 2026-02-13", url: "https://www.mt.co.kr/finance/2026/02/13/2026021316131692634" },
      { label: "뉴데일리 2024-02-05", url: "https://biz.newdaily.co.kr/site/data/html/2024/02/05/2024020500170.html" },
      { label: "DART 2025 사업보고서", url: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260312001399" },
      { label: "DART 2026 반기보고서", url: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260814003992" },
    ],
  },
  "samsung-asset": {
    checkedOn: "2026-12-25",
    average: "2025년 임직원 1인 평균 보수는 임원을 포함해 1억 5,800만원입니다(보수체계 연차보고서).",
    points: [
      {
        title: "2025년 평균 1억5,800만원",
        text: "보수체계 연차보고서에 나온 임직원 484명의 평균입니다. 2024년 1억3,900만원보다 13.67% 올라, 비교한 운용사 10곳 가운데 상승 폭이 가장 컸습니다.",
      },
      {
        title: "임원만 보면 4억6,300만원",
        text: "2025년 1인당 평균이며 10곳 중 가장 많습니다. 임직원 평균에는 이 금액도 섞여 있습니다.",
      },
      {
        title: "성과급은 보통 2월",
        text: "2025년 1월 보도에 나온 지급 시기입니다. 삼성의 반기 성과급 TAI 대상은 아니고 연봉의 최대 50%인 OPI만 받는 것으로 2022년 12월 보도됐습니다.",
      },
      {
        title: "금융투자업무담당자 성과보수",
        text: "2024년분은 6명에게 모두 8억2,000만원, 1인당 약 1억3,700만원이었습니다. 2023년분은 1인당 1억3,500만원이었습니다.",
      },
    ],
    sources: [
      { label: "뉴데일리 2026-04-29", url: "https://biz.newdaily.co.kr/site/data/html/2026/04/29/2026042900116.html" },
      { label: "인베스트조선 2025-01-16", url: "https://www.investchosun.com/site/data/html_dir/2025/01/16/2025011680125.html" },
      { label: "비즈워치 2022-12-26", url: "https://news.bizwatch.co.kr/article/finance/2022/12/26/0023" },
      { label: "뉴스웨이 2025-03-20", url: "https://www.newsway.co.kr/news/view?ud=2025032016035239502" },
    ],
  },
  "samsung-securities": {
    checkedOn: "2026-12-25",
    points: [
      {
        title: "2026년 상반기 1억900만원",
        text: "직원 한 명이 여섯 달 동안 받은 평균이고 2025년 상반기는 8,600만원이었습니다. 위탁매매만 보면 남성 1억4,500만원, 여성 1억1,800만원입니다.",
      },
      {
        title: "부문별 2025년 평균",
        text: "위탁매매는 남성 2억2,200만원·여성 1억7,800만원, 기업금융은 남성 1억6,900만원·여성 1억1,700만원, 자기매매는 남성 2억1,000만원·여성 1억1,300만원입니다.",
      },
      {
        title: "TAI는 없고 OPI만",
        text: "생명·화재·카드가 받는 TAI 대상이 아니고, 삼성그룹 성과급 가운데 연봉의 최대 50%까지 나오는 OPI만 받는 것으로 2022년 12월 보도됐습니다.",
      },
      {
        title: "기업금융은 넷 중 셋이 기간제",
        text: "2025년 말 240명 가운데 180명입니다. 위탁매매는 756명 중 9명뿐입니다.",
      },
      {
        title: "두 노조와 따로 임금 교섭",
        text: "2024년 7월에 맺은 협약에서 임금을 4.9% 올리고 임신기 단축근무의 유급 기간을 늘렸습니다.",
      },
    ],
    sources: [
      { label: "DART 2026 반기보고서", url: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20261119000345" },
      { label: "DART 2025 반기보고서", url: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20250814002844" },
      { label: "DART 2025 사업보고서", url: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260312001379" },
      { label: "비즈워치 2022-12-26", url: "https://news.bizwatch.co.kr/article/finance/2022/12/26/0023" },
      { label: "이투데이 2024-07-10", url: "https://www.etoday.co.kr/news/view/2378831" },
    ],
  },
  "kb-insurance": {
    checkedOn: "2026-12-25",
    points: [
      {
        title: "성과급 400%와 390만원",
        text: "2026년 4월 맺은 2025년 임단협의 보로금과 특별격려금입니다. 비율은 상여 기준이고, 2024년 임단협 때는 750%였습니다.",
      },
      {
        title: "기본급 3.6% 인상",
        text: "4~6급 주임과 직무급제 직원은 4.1% 올랐습니다. 중식대도 2만5,000원 늘었고 우리사주 100만원과 복지포인트가 붙었습니다.",
      },
      {
        title: "2026년 상반기 7,100만원",
        text: "여섯 달 평균이며 2025년 상반기 4,900만원보다 44.9% 많습니다. 2025년 1년 평균은 남성 1억4,000만원, 여성 9,300만원입니다.",
      },
      {
        title: "출산축하금 1,000만원부터",
        text: "첫째 1,000만원, 둘째 1,500만원, 셋째부터 2,000만원입니다. 이 내용이 든 2024년 임단협은 2025년 7월 찬성 50.6%로 통과했습니다.",
      },
      {
        title: "2026년 노조 요구안",
        text: "임금 6.4% 인상과 당기순이익의 10%를 성과급 재원으로 쓰는 안이라고 9월 2일 보도됐습니다.",
      },
    ],
    sources: [
      { label: "청년일보 2026-04-14", url: "https://www.youthdaily.co.kr/news/article.html?no=217369" },
      { label: "중앙이코노미뉴스 2025-07-28", url: "https://www.joongangenews.com/news/articleView.html?idxno=438186" },
      { label: "CEO스코어데일리 2026-09-07", url: "https://ceoscoredaily.com/page/view/2026090114230959737" },
      { label: "DART 2025 사업보고서", url: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260331003209" },
      { label: "청년일보 2026-09-02", url: "https://www.youthdaily.co.kr/news/article.html?no=226171" },
    ],
  },
  "shinhan-life": {
    checkedOn: "2026-12-25",
    average: "2025년 직원 1인 평균 급여는 1억 2,700만원입니다(사업보고서, 평균 근속 15.5년).",
    points: [
      {
        title: "2025년 평균 1억2,700만원",
        text: "2024년 1억1,600만원에서 올랐습니다. 남성은 1억4,400만원(근속 13.9년), 여성은 1억1,400만원(근속 16.7년)입니다.",
      },
      {
        title: "2026년 상반기 7,800만원",
        text: "여섯 달 평균으로, 2025년 상반기 7,600만원보다 2.6% 늘었습니다.",
      },
      {
        title: "2026년 임단협은 12월에 끝났다",
        text: "노사가 12월 18일 합의안을 가결했다고 22일 보도됐습니다. 인상률과 성과급은 기사에 나오지 않았습니다.",
      },
      {
        title: "두 노조가 하나로",
        text: "신한생명과 오렌지라이프 시절의 노조가 2025년 통합됐습니다. 첫 집행부 임기는 2027년 12월 31일까지입니다.",
      },
      {
        title: "시차출퇴근이 기본",
        text: "2025년 말 1,279명이 시차출퇴근, 227명이 선택근무를 했습니다. 재택은 승인을 받아야 하고 한 해 동안 쓴 사람은 13명입니다.",
      },
    ],
    sources: [
      { label: "DART 2025 사업보고서", url: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260331004136" },
      { label: "EBN 2025-04-07", url: "https://www.ebn.co.kr/news/articleView.html?idxno=1658161" },
      { label: "CEO스코어데일리 2026-09-07", url: "https://ceoscoredaily.com/page/view/2026090114230959737" },
      { label: "뉴스저널리즘 2026-12-22", url: "https://www.ngetnews.com/news/articleView.html?idxno=557283" },
      { label: "헤럴드경제 2025-03-26", url: "https://mbiz.heraldcorp.com/article/10450695" },
    ],
  },
  "meritz-fire": {
    checkedOn: "2026-12-25",
    points: [
      {
        title: "성과급 62%에서 50% 수준으로",
        text: "2025년 실적 몫은 본봉의 50% 수준으로 지급됐다고 2026년 3월 3일 보도됐습니다. 그 전해에 준 비율은 62% 수준이었습니다.",
      },
      {
        title: "2026년 상반기 9,188만원",
        text: "여섯 달 평균입니다. 2025년 상반기도 9,223만원으로, 그해 1년 평균 1억4,397만원의 절반을 넘었습니다.",
      },
      {
        title: "남녀 평균 차이",
        text: "2025년 남성은 1억7,572만원, 여성은 1억209만원이고 상담직과 단순계약직은 뺀 금액입니다. 이들까지 센 기간제는 남성 1,216명 중 132명, 여성 1,811명 중 570명입니다.",
      },
      {
        title: "임원 평균 7억6,000만원",
        text: "보수체계 연차보고서의 2025년 금액입니다. 임원 전체 성과급은 252억3,000만원이었습니다.",
      },
      {
        title: "2024년 희망퇴직",
        text: "30세 이상이 대상이었고 최대 38개월치 특별퇴직금과 자녀 학자금을 제시했습니다. 200여 명이 신청한 것으로 보도됐습니다.",
      },
    ],
    sources: [
      { label: "보험매일 2026-03-03", url: "https://www.fins.co.kr/news/articleView.html?idxno=107695" },
      { label: "CEO스코어데일리 2026-09-07", url: "https://ceoscoredaily.com/page/view/2026090114230959737" },
      { label: "DART 2025 사업보고서", url: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260331003916" },
      { label: "시대신문 2026-03-17", url: "https://v.daum.net/v/20260317111145400" },
      { label: "뉴스토마토 2024-07-26", url: "https://www.newstomato.com/ReadNews.aspx?no=1236269" },
    ],
  },
  "korea-investment": {
    checkedOn: "2026-12-25",
    points: [
      {
        title: "사업보고서 평균 1억9,322만원",
        text: "2025년 1인 평균으로 적힌 금액입니다. 급여 총액을 연말 인원으로 나누면 1억8,407만원이 됩니다. 2024년은 1억4,900만원이었습니다.",
      },
      {
        title: "Retail영업은 여성 평균이 높다",
        text: "2025년 여성은 2억7,377만원(근속 22.7년), 남성은 2억4,229만원(14년)입니다. 본사영업은 남성 2억3,894만원, 여성 1억3,705만원입니다.",
      },
      {
        title: "2026년 상반기 1억6,200만원",
        text: "여섯 달 평균이며 2025년 상반기는 1억2,901만원이었습니다.",
      },
      {
        title: "임단협은 단독 교섭",
        text: "2021년부터 증권업 통일교섭과 따로 협상합니다. 2026년에는 20차례 넘게 만났지만 8월 7일 보도 때까지 타결되지 않았습니다.",
      },
      {
        title: "본사영업은 기간제가 절반 이상",
        text: "운영·리서치 인력이 여기에 들고, 2025년 말 730명 중 429명이 기간제입니다.",
      },
    ],
    sources: [
      { label: "DART 2025 사업보고서", url: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260515000880" },
      { label: "녹색경제신문 2026-04-02", url: "https://www.greened.kr/news/articleView.html?idxno=338786" },
      { label: "CEO스코어데일리 2026-08-28", url: "https://ceoscoredaily.com/page/view/2026082615425594897" },
      { label: "머니투데이 2025-09-02", url: "https://www.mt.co.kr/stock/2025/09/02/2025090116334132595" },
      { label: "뉴스토마토 2026-08-07", url: "https://www.newstomato.com/ReadNews.aspx?no=1309585" },
    ],
  },
  kamco: {
    checkedOn: "2026-12-25",
    average: "2025년 일반정규직 1인 평균 보수는 9,204만원입니다(알리오 2025년 결산).",
    points: [
      {
        title: "신입 초임 4,866만원",
        text: "알리오에 공시된 2025년 결산 대졸 초임이고 성과상여금 703만원이 들어 있습니다. 2026년 예산은 5,036만원입니다.",
      },
      {
        title: "경영평가 B에서 D로",
        text: "2026년 6월 나온 2025년도 결과입니다. 경영평가 성과급은 C 이상만 받습니다. 2025년 결산에서 일반정규직 1인당 경영평가 성과급은 277만원이었습니다.",
      },
      {
        title: "일반정규직과 무기계약직",
        text: "2025년 평균은 일반정규직 9,204만원, 무기계약직 4,028만원입니다. 일반정규직 근속은 평균 160개월입니다.",
      },
      {
        title: "총인건비를 둘러싼 이견",
        text: "금융노조는 하위 직급 적체를 풀려고 2023~2024년 승인받은 인력 계획이 나중에 총인건비 초과로 최하점을 받았다고 2026년 6월 주장했습니다.",
      },
      {
        title: "일반정규직 신규채용",
        text: "2024년 104명, 2025년 111명이고 2026년은 9월까지 104명입니다.",
      },
    ],
    sources: [
      { label: "알리오 2025년 결산", url: "https://www.alio.go.kr/item/itemReportTerm.do?apbaId=C0240&reportFormRootNo=2060" },
      { label: "이투데이 2026-06-23", url: "https://www.etoday.co.kr/news/view/2596074" },
      { label: "KDI 경제정책자료 2026-06-19", url: "https://eiec.kdi.re.kr/policy/materialView.do?num=282972" },
      { label: "헤럴드경제 2026-06-26", url: "https://biz.heraldcorp.com/article/10789039" },
      { label: "알리오 신규채용 2026년 3분기", url: "https://www.alio.go.kr/item/itemReportTerm.do?apbaId=C0240&reportFormRootNo=2040" },
    ],
  },
};
