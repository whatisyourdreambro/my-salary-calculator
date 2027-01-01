import type { CompanyPayPart } from "./types";

const KFB_REPORT_URL = "https://www.kfb.or.kr/publicdata/business_open_report.php";

/** 은행 다섯 곳의 신입 초봉 보도 — 은행은 신입 초봉을 공시하지 않는다. https://www.mt.co.kr/finance/2026/03/24/2026032316465380462 · https://v.daum.net/v/20260505152332802 */
const BANK_ENTRY =
  "주요 시중은행의 신입 초봉은 6,000만~6,500만원 수준(머니투데이 2026-03-24), 성과급과 복지성 급여를 모두 더하면 6,500만~7,000만원 안팎(머니투데이 2026-05-05)으로 보도됐습니다.";

/** 은행 다섯 곳의 광고 아래 문단에 함께 쓰는 2026년 산별 협약 — 기업은행은 공공기관 총인건비 한도를 따라 쓰지 않는다 */
const BANK_DEAL_2026 =
  "금융 노사는 2026년 10월 6일 임금을 총액 기준 3.0% 올리기로 합의했고, 실제 인상률은 은행마다 노사가 따로 정합니다. 2027년 4월부터 영업점은 원칙적으로 오전 9시 30분에 엽니다.";
const BANK_DEAL_SOURCE = { label: "녹색경제신문 2026-10-07", url: "https://www.greened.kr/news/articleView.html?idxno=351538" };
const BANK_HIRING_SOURCE = { label: "헤럴드경제 2026-09-04", url: "https://v.daum.net/v/20260904094201902" };
const BANK_BELOW_TITLE = "신입 채용 인원과 2026년 임금 협약";

export const companyPayPart03: CompanyPayPart = {
  "hana-bank": {
    checkedOn: "2026-12-25",
    entry: BANK_ENTRY,
    points: [
      {
        title: "성과급 280%와 현금 200만원",
        text: "2026년 2월 보도된 2025년 임단협 합의이고, 280%는 기본급 기준입니다. 임금은 3.1% 올랐고 복지포인트가 50만원 늘었습니다. 결혼 경조금은 100만원에서 200만원이 됐습니다.",
      },
      {
        title: "직급별 평균 보수",
        text: "2025년 관리자 2억400만원, 책임자 1억4,500만원, 사원 8,900만원입니다.",
      },
      {
        title: "임원을 뺀 평균 1억1,984만원",
        text: "은행연합회에 낸 2025년 보고서의 1인당 금액으로, 5대 은행 가운데 가장 많았습니다. 사업보고서의 1억2,300만원과는 집계 방식이 다릅니다.",
      },
      {
        title: "만 40세부터 특별퇴직",
        text: "2026년 6월에는 만 15년 이상 일한 만 40세 이상 일반직원이 대상이었습니다. 평균임금으로 1971~1974년생은 최대 28개월치, 1975년 이후 출생자는 최대 24개월치입니다. 2025년 퇴직자 410명은 평균 3억8,723만원을 받았습니다.",
      },
      {
        title: "인천 청라 이전 지원금",
        text: "일부 부서가 이전 대상이었고, 옮긴 직원에게 월 20만원 수준의 지원금이 정해진 것으로 2026년 12월 보도됐습니다.",
      },
    ],
    sources: [
      { label: "연합뉴스 2026-02-01", url: "https://www.yna.co.kr/view/AKR20260131046200002" },
      { label: "은행연합회 지배구조공시 2026-04-14", url: "https://www.kfb.or.kr/publicdata/other_structure_domestic_view.php?idx=6151" },
      { label: "세계일보 2026-06-03", url: "https://www.segye.com/newsView/20260603503197" },
      { label: "연합뉴스 2026-06-23", url: "https://www.yna.co.kr/view/AKR20260623163200002" },
      { label: "뉴스저널리즘 2026-12-23", url: "https://www.ngetnews.com/news/articleView.html?idxno=557336" },
    ],
    below: {
      title: BANK_BELOW_TITLE,
      text: `신입행원을 2025년에 365명, 2026년 상반기에 180명 뽑았고, 하반기에는 신입과 경력을 합쳐 230여 명을 모집했습니다. ${BANK_DEAL_2026}`,
      sources: [BANK_HIRING_SOURCE, { label: "서울뉴스통신 2026-09-14", url: "https://www.snakorea.com/news/articleView.html?idxno=1050522" }, BANK_DEAL_SOURCE],
    },
  },
  ibk: {
    checkedOn: "2026-12-25",
    points: [
      {
        title: "공시된 신입 초임",
        text: "대졸 기준 2025년 결산 5,820만원, 2026년 예산 6,022만원입니다. 2024년은 5,465만원이었습니다.",
      },
      {
        title: "업적성과급은 등급으로 정한다",
        text: "국책은행 경영평가가 S등급이면 기본급의 200%, A 180%, B 150%, C 110%입니다. 2024년 평가는 B였고 2025년 평가는 A로 올랐다고 2026년 8월 보도됐습니다.",
      },
      {
        title: "직급별 평균 보수",
        text: "2025년 부점장급 이상 1억7,400만원, 4급~팀장 1억1,700만원, 행원 등 6,900만원입니다. 알리오의 일반정규직 평균은 1억1,544만원입니다.",
      },
      {
        title: "통상임금과 밀린 수당",
        text: "2026년 8월 서울고법이 정기상여금을 통상임금으로 인정했고, 노조가 집계한 승소액은 약 1,660억원입니다. 5월에는 미지급 수당 830억원이 따로 나왔습니다.",
      },
      {
        title: "2026년 임단협",
        text: "노조는 업적성과급 증액과 이익배분제를 요구했습니다. 쟁의행위 투표 찬성률은 91%였고, 12월 22일 보도 때까지 타결되지 않았습니다.",
      },
    ],
    sources: [
      { label: "알리오 2025년 결산", url: "https://www.alio.go.kr/item/itemReportTerm.do?apbaId=C0127&reportFormRootNo=2060" },
      { label: "은행연합회 지배구조공시 2026-03-03", url: "https://www.kfb.or.kr/publicdata/other_structure_domestic_view.php?idx=6008" },
      { label: "연합인포맥스 2026-08-03", url: "https://news.einfomax.co.kr/news/articleView.html?idxno=4428246" },
      { label: "블로터 2026-08-27", url: "https://www.bloter.net/news/articleView.html?idxno=671917" },
      { label: "딜사이트 2026-12-22", url: "https://dealsite.co.kr/articles/175049" },
    ],
    below: {
      title: "신입 채용 인원과 임금 인상 한도",
      text: "신입행원을 2025년에 350명 뽑았고, 2026년에는 상반기 160명과 하반기 175명을 모집했습니다. 임금은 공공기관 총인건비 인상률 안에서 오르고, 2026년 인상률은 3.5%로 정해졌습니다.",
      sources: [{ label: "SR타임스 2026-09-10", url: "https://www.srtimes.kr/news/articleView.html?idxno=212048" }, BANK_HIRING_SOURCE, { label: "머니투데이 2026-05-05", url: "https://v.daum.net/v/20260505152332802" }],
    },
  },
  "nh-bank": {
    checkedOn: "2027-01-02",
    entry: BANK_ENTRY,
    average: "2025년 직원 1인 평균 보수는 임원을 빼고 1억 1,692만원입니다(은행연합회 경영현황 보고서).",
    points: [
      {
        title: "특별성과급 200%와 500만원",
        text: "2026년 12월 28일 임금 3.0% 인상과 함께 합의한 금액입니다. 2025년에는 200%, 2024년에는 200%와 300만원이었습니다.",
      },
      {
        title: "2월과 8월 변동성과급",
        text: "각각 통상임금의 150%가 기준입니다. 업적평가에 따라 중앙본부 부서는 115~185%, 그 밖의 사무소는 90~210%를 받습니다.",
      },
      {
        title: "직원 평균 1억1,692만원",
        text: "임원을 뺀 2025년 1인당 금액입니다. 이 가운데 상여가 2,771만원입니다. 2024년 평균은 1억1,478만원이었습니다.",
      },
      {
        title: "만 40세부터 명예퇴직",
        text: "2026년 11월 신청 때 만 48~53세에게 40개월치 임금과 1,000만원을 제시했습니다. 2025년에 나간 443명은 평균 3억3,317만원을 받았습니다.",
      },
      {
        title: "직급별 평균 보수",
        text: "2025년 관리자 1억9,200만원, 책임자 1억5,200만원, 비정규직을 포함한 행원 7,700만원입니다.",
      },
    ],
    sources: [
      { label: "연합인포맥스 2026-12-29", url: "https://news.einfomax.co.kr/news/articleView.html?idxno=4451749" },
      { label: "연합뉴스 2026-02-01", url: "https://www.yna.co.kr/view/AKR20260131046200002" },
      { label: "은행연합회 2025년 경영현황 보고서", url: KFB_REPORT_URL },
      { label: "프레스나인 2026-11-20", url: "https://www.press9.kr/news/articleView.html?idxno=86768" },
      { label: "은행연합회 지배구조공시 2026-03-06", url: "https://www.kfb.or.kr/publicdata/other_structure_domestic_view.php?idx=6034" },
    ],
    below: {
      title: BANK_BELOW_TITLE,
      text: `2024년에 1,145명, 2025년에는 하반기에만 565명을 뽑았습니다. 2026년 하반기에는 5급 120여 명과 6급 380여 명을 따로 모집했습니다. ${BANK_DEAL_2026}`,
      sources: [BANK_HIRING_SOURCE, { label: "아웃소싱타임스 2026-09-10", url: "https://www.outsourcing.co.kr/news/articleView.html?idxno=203740" }, { label: "뉴시안 2026-10-02", url: "https://www.newsian.co.kr/news/articleView.html?idxno=96458" }, BANK_DEAL_SOURCE],
    },
  },
  "woori-bank": {
    checkedOn: "2026-12-25",
    entry: BANK_ENTRY,
    points: [
      {
        title: "경영성과급 233.5%",
        text: "2024년 실적 몫으로 2025년에 월 기본급의 233.5%, 1인당 평균 976만원이 나왔습니다. 2024년에 받은 금액은 평균 738만원이었습니다. 현금과 우리사주 비중은 직원이 고릅니다.",
      },
      {
        title: "직급별 평균 보수",
        text: "2025년 관리자급 이상 1억8,600만원, 책임자급 1억3,500만원, 행원급 이하 8,400만원입니다.",
      },
      {
        title: "복지카드 월 50만원",
        text: "2026년 2월 보도된 2025년 임단협에서 월 40만원이던 지원금을 올렸습니다. 금요일 1시간 조기 퇴근과 반반차, 생일 휴가도 새로 생겼습니다.",
      },
      {
        title: "임금피크 앞 현직 1년 연장",
        text: "정년 60세와 임금피크 4년은 그대로 두고, 1972년생부터 소속장급이 56세 말까지 현직에서 일하도록 노사가 합의했다고 2026년 12월 보도됐습니다.",
      },
      {
        title: "2026년 12월 희망퇴직",
        text: "1972년 이후 출생 대상자에게 기본급 31개월치를 특별퇴직금으로 제시했습니다.",
      },
    ],
    sources: [
      { label: "은행연합회 2025년 경영현황 보고서", url: KFB_REPORT_URL },
      { label: "이데일리 2026-03-07", url: "https://marketin.edaily.co.kr/News/ReadE?newsId=05910566645380696" },
      { label: "이데일리 2026-02-05", url: "https://marketin.edaily.co.kr/News/ReadE?newsId=04503446645347568" },
      { label: "뉴스웍스 2026-12-01", url: "https://www.newsworks.co.kr/news/articleView.html?idxno=905145" },
      { label: "연합뉴스 2026-12-17", url: "https://www.yna.co.kr/view/AKR20261217164600002" },
    ],
    below: {
      title: BANK_BELOW_TITLE,
      text: `신입행원을 2024년에 390명, 2025년에 385명 뽑았습니다. 2026년 상반기에는 지역인재·보훈·인턴을 합쳐 95명을 모집했고, 하반기 모집도 두 자릿수로 보도됐습니다. ${BANK_DEAL_2026}`,
      sources: [BANK_HIRING_SOURCE, { label: "뉴스웍스 2026-06-16", url: "https://www.newsworks.co.kr/news/articleView.html?idxno=844057" }, BANK_DEAL_SOURCE],
    },
  },
  "shinhan-bank": {
    checkedOn: "2026-12-29",
    entry: BANK_ENTRY,
    points: [
      {
        title: "성과급 합의안 가결",
        text: "2026년 12월 29일 가결됐고, 150%를 12월 30일에 먼저 받습니다. 350%+α이며, 2027년 3월 결산을 반영하면 최대 520%로 전망됩니다.",
      },
      {
        title: "2025년에 받은 경영성과급",
        text: "직원 1인당 평균 1,006만원으로 2024년보다 127만원 적었습니다. 이와 별도로 기타 성과보수가 평균 720만원이었습니다.",
      },
      {
        title: "직급별 평균 보수",
        text: "2025년 관리자 1억8,000만원, 책임자 1억3,500만원, 행원 등 6,800만원입니다. 부지점장급을 관리자로 셉니다.",
      },
      {
        title: "2026년 임단협 합의안",
        text: "임금은 일반직 3.0%, 사무직원 3.2% 올리고, 성과급의 20%는 퇴직연금이나 우리사주(4년 보유)로 받습니다.",
      },
      {
        title: "희망퇴직금",
        text: "2026년 12월에는 근속 15년 이상 가운데 직급·출생 연도 조건에 맞는 직원에게 월 기본급 3~31개월치를 제시했습니다. 2025년 퇴직자 541명은 평균 2억8,239만원을 받았습니다.",
      },
    ],
    sources: [
      { label: "은행연합회 2025년 경영현황 보고서", url: KFB_REPORT_URL },
      { label: "은행연합회 지배구조공시 2026-04-15", url: "https://www.kfb.or.kr/publicdata/other_structure_domestic_view.php?idx=6156" },
      { label: "연합뉴스 2026-12-29", url: "https://www.yna.co.kr/view/AKR20261229135800002" },
      { label: "이데일리 2026-12-28", url: "https://news.nate.com/view/20261228n27860" },
      { label: "연합뉴스 2026-12-11", url: "https://www.yna.co.kr/view/AKR20261211132000002" },
    ],
    below: {
      title: BANK_BELOW_TITLE,
      text: `신입행원을 2024년에 290여 명, 2025년에 240여 명 뽑았고, 2026년 하반기에는 회계사 특별채용을 포함해 130여 명을 모집했습니다. ${BANK_DEAL_2026}`,
      sources: [BANK_HIRING_SOURCE, { label: "SR타임스 2026-09-10", url: "https://www.srtimes.kr/news/articleView.html?idxno=212048" }, BANK_DEAL_SOURCE],
    },
  },
  "kb-bank": {
    checkedOn: "2026-12-25",
    entry: BANK_ENTRY,
    points: [
      {
        title: "성과급 300%와 700만원",
        text: "2025년 임단협의 이익배분 성과급과 특별격려금입니다. 임금은 3.1% 올랐습니다. 조합원 투표에서 두 번 부결됐지만 노조위원장이 2026년 2월 직권으로 합의했습니다.",
      },
      {
        title: "그 전 해 지급액",
        text: "2024년 실적 몫은 기준임금의 250%와 특별격려금 200만원이었습니다. 250%는 1인당 평균 836만원으로 2025년 1월에 나왔습니다.",
      },
      {
        title: "성과급 상한 폐지",
        text: "2026년 2월 합의안에는 이익배분 성과급의 상한을 없애고 그해 3분기 안에 제도를 다시 정한다는 내용도 있었습니다.",
      },
      {
        title: "직급별 평균 보수",
        text: "2025년 관리자 이상 1억8,900만원, 책임자 1억4,200만원, 행원 9,400만원, 계약직 5,300만원입니다.",
      },
      {
        title: "2025년 희망퇴직",
        text: "647명이 최대 31개월치 조건으로 퇴직했고 1인당 평균 3억8,500만원을 받았습니다.",
      },
    ],
    sources: [
      { label: "아주경제 2026-02-20", url: "https://www.ajunews.com/view/20260220062007969" },
      { label: "은행연합회 2025년 경영현황 보고서", url: KFB_REPORT_URL },
      { label: "은행연합회 지배구조공시 2026-04-15", url: "https://www.kfb.or.kr/publicdata/other_structure_domestic_view.php?idx=6155" },
      { label: "연합뉴스 2026-02-01", url: "https://www.yna.co.kr/view/AKR20260131046200002" },
      { label: "조선일보 2025-01-20", url: "https://v.daum.net/v/20250120170847518" },
    ],
    below: {
      title: BANK_BELOW_TITLE,
      text: `신입행원을 2025년에 290명, 2026년 상반기에 약 110명 뽑았고, 하반기에는 신입 160명과 경력 20명을 모집했습니다. ${BANK_DEAL_2026}`,
      sources: [BANK_HIRING_SOURCE, BANK_DEAL_SOURCE],
    },
  },
  kdb: {
    checkedOn: "2026-12-25",
    average: "2025년 일반정규직 1인 평균 보수는 1억 1,790만원입니다(알리오 2025년 결산).",
    points: [
      {
        title: "신입 초임 5,483만원",
        text: "알리오에 공시된 2025년 결산 대졸 초임이고 성과상여금 1,622만원이 들어 있습니다. 2026년 예산 기준은 5,675만원입니다.",
      },
      {
        title: "일반정규직 평균",
        text: "2025년 1억1,790만원 가운데 성과상여금이 3,998만원입니다. 2024년 평균은 1억1,466만원이었습니다.",
      },
      {
        title: "2025년 경영평가 S등급",
        text: "금융위원회 평가에서 2020년 이후 처음 받은 최고 등급입니다. 보도된 성과급 기준은 S등급이 기본급의 200%, 그 전까지 받던 A등급이 180%입니다.",
      },
      {
        title: "이직률 5.3%",
        text: "2021년 2.25%에서 2025년 5.3%로 높아졌습니다. 일반정규직 평균 근속은 같은 기간 199개월에서 185개월로 짧아졌습니다.",
      },
      {
        title: "본점은 서울에 남는다",
        text: "정부는 2026년 12월 23일 2차 공공기관 이전 계획에서 산업은행을 빼고, 2023년 이전 기관으로 지정한 고시도 폐지하겠다고 밝혔습니다.",
      },
    ],
    sources: [
      { label: "알리오 2025년 결산", url: "https://www.alio.go.kr/item/itemReportTerm.do?apbaId=C0210&reportFormRootNo=2060" },
      { label: "연합인포맥스 2026-08-03", url: "https://news.einfomax.co.kr/news/articleView.html?idxno=4428246" },
      { label: "매일경제 2026-05-20", url: "https://www.mk.co.kr/news/economy/12053680" },
      { label: "연합뉴스 2026-12-23", url: "https://www.yna.co.kr/view/AKR20261223061451003" },
    ],
  },
  "credit-guarantee": {
    checkedOn: "2026-12-25",
    average: "2025년 일반정규직 1인 평균 보수는 9,981만원입니다(알리오 2025년 결산).",
    points: [
      {
        title: "신입 초임 5,405만원",
        text: "알리오의 2025년 결산 대졸 초임입니다. 기본급 3,208만원에 고정수당 1,704만원이 붙습니다. 2026년 예산 기준은 5,584만원입니다.",
      },
      {
        title: "1인당 경영평가 성과급",
        text: "일반정규직 기준 2021년 304만원, 2022년 254만원, 2023년 231만원, 2024년 233만원, 2025년 199만원입니다.",
      },
      {
        title: "임금피크제 소송",
        text: "전·현직 241명이 보수 산정 기준을 다툰 소송에서 신보가 졌고, 차액을 2025년에 모두 지급했습니다. 이 돈이 총인건비에 들어가 성과급이 깎일 수 있다고 노조는 2026년 5월 반발했습니다.",
      },
      {
        title: "평균은 오르고 근속은 짧아졌다",
        text: "일반정규직 평균은 2021년 9,735만원에서 2025년 9,981만원이 됐습니다. 평균 근속은 182개월에서 160개월로 줄었습니다.",
      },
      {
        title: "2025년도 경영평가 보통(C)",
        text: "2026년 6월 19일 나온 결과로, 경영평가 성과급이 지급되는 가장 낮은 등급입니다. 미흡(D)부터는 받지 못합니다.",
      },
    ],
    sources: [
      { label: "알리오 2025년 결산", url: "https://www.alio.go.kr/item/itemReportTerm.do?apbaId=C0091&reportFormRootNo=2060" },
      { label: "매일노동뉴스 2026-05-14", url: "https://www.labortoday.co.kr/news/articleView.html?idxno=234275" },
      { label: "SR타임스 2026-06-19", url: "https://www.srtimes.kr/news/articleView.html?idxno=205677" },
      { label: "KDI 경제정책자료 2026-06-19", url: "https://eiec.kdi.re.kr/policy/materialView.do?num=282972" },
    ],
  },
  "toss-bank": {
    checkedOn: "2026-12-25",
    average: "2025년 직원 1인 평균 보수는 임원을 빼고 1억 931만원입니다(은행연합회 경영현황 보고서).",
    points: [
      {
        title: "직원 평균 1억931만원",
        text: "임원을 뺀 2025년 금액입니다. 급여 9,872만원에 경영성과급 1,024만원과 명절상여금이 더해졌습니다. 2024년은 1억913만원이었습니다.",
      },
      {
        title: "스톡옵션 23번째 부여",
        text: "2026년 11월 30일 주주총회에서 임직원 52명에게 17만6,500주를 주기로 했습니다. 행사가격은 5,000원이고 2028년 11월 30일부터 행사할 수 있습니다.",
      },
      {
        title: "보수에 언제 잡히나",
        text: "스톡옵션은 받은 해의 보수에는 들어가지 않고 행사할 때 이익이 들어갑니다. 2023~2025년 공시에는 직원의 행사이익이 없습니다.",
      },
      {
        title: "개별 연봉제와 비포괄임금제",
        text: "2025년 보고서를 보면 연봉은 사람마다 따로 정하고 시간외근로수당은 별도로 줍니다. 희망퇴직금 제도는 두지 않았습니다.",
      },
      {
        title: "직원이 늘고 있다",
        text: "임직원은 2024년 말 634명에서 2025년 말 747명이 됐습니다. 2025년 정규직 신규 채용은 157명입니다.",
      },
    ],
    sources: [
      { label: "은행연합회 2025년 경영현황 보고서", url: KFB_REPORT_URL },
      { label: "이투데이 2026-12-01", url: "https://www.etoday.co.kr/news/view/2655095" },
    ],
  },
  "nh-securities": {
    checkedOn: "2026-12-25",
    entry: "증권사 대졸 초임은 4,000만~6,000만원대이고 NH투자증권을 비롯한 자본 상위사가 높은 편이라고 보도됐습니다(머니투데이 2025-09-02). 성과급은 부서마다 크게 다릅니다.",
    points: [
      {
        title: "2026년 상반기 1억2,300만원",
        text: "6개월 동안 직원 한 명이 받은 평균 급여입니다. 2025년 상반기는 1억500만원이었습니다.",
      },
      {
        title: "임금은 7개 증권사가 공동 교섭",
        text: "2026년 교섭에서 사측은 3% 인상에 100만원을 얹은 안을, 노조는 총액 5% 이상을 내세웠습니다. 11월 9일 중앙노동위원회 조정에서도 합의하지 못했습니다.",
      },
      {
        title: "본사 영업은 절반이 기간제",
        text: "2025년 말 861명 가운데 438명입니다. WM사업부는 958명 중 171명, 본사 지원은 1,318명 중 326명입니다.",
      },
      {
        title: "출퇴근 시간 제도",
        text: "2025년에 시차출퇴근을 834명, 선택근무를 537명, 재택 등 원격근무를 526명이 썼습니다.",
      },
    ],
    sources: [
      { label: "조선비즈 2026-08-17", url: "https://biz.chosun.com/topics/topics_social/2026/08/17/OLLYSYX6BBBKVC32SQEUTKYJNE/" },
      { label: "청년일보 2026-11-11", url: "https://www.youthdaily.co.kr/news/article.html?no=229623" },
      { label: "DART 2025 사업보고서", url: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260313000771" },
    ],
  },
};
