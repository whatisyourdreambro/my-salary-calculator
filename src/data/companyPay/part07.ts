import type { CompanyPayPart } from "./types";

// 회계법인 4곳·전략 컨설팅 3곳·병원 2곳·근로복지공단.
// 회계법인의 부문별 평균은 사업보고서 "사업부문별 인원 및 보수" 표의 보수를 연말 인원으로 나눈 값이다(파트너 포함).
// 컨설팅 회사는 한국 사무소 연봉을 공시하지 않아, 미국 금액은 미국이라고 밝혀 적는다.
export const companyPayPart07: CompanyPayPart = {
  "pwc-korea": {
    checkedOn: "2026-12-25",
    average: "1인당 평균 보수는 2025년 7월~2026년 6월 사업연도에 1억 9,024만원입니다(파트너 포함, 사업보고서).",
    entry: "대형 회계법인 수습 회계사의 2025년 연봉은 6,000만~7,000만원대로 보도됐습니다(택스워치 2026-10-28).",
    points: [
      {
        title: "1인당 평균 보수 1억9,024만원",
        text: "삼일회계법인의 2025년 7월~2026년 6월 사업연도 기준으로, 직전 연도보다 1.9% 올랐습니다. 파트너 보수까지 합친 총액 8,137억원을 4,277명으로 나눈 값입니다.",
      },
      {
        title: "세무·자문·감사 부문별 차이",
        text: "사업보고서의 부문별 보수를 인원으로 나누면 세무자문 2억2,895만원, 경영자문 2억881만원, 회계감사 1억7,192만원입니다.",
      },
      {
        title: "2026년 신입 회계사 315명",
        text: "뉴스1이 집계한 채용 인원으로, 4대 회계법인 가운데 가장 많습니다. 2025년에는 272명이었습니다.",
      },
      {
        title: "회계사 절반가량이 경력 5년 미만",
        text: "소속 공인회계사 2,784명 중 1,369명입니다. 1년 미만은 284명, 15년 이상은 461명입니다.",
      },
      {
        title: "5억원 이상 받은 이사 85명",
        text: "제56기 사업보고서에 실린 인원이며, 퇴직소득이 함께 잡힌 사람도 있습니다. 대표이사 보수는 31억8,600만원입니다.",
      },
    ],
    sources: [
      { label: "삼일회계법인 제56기 사업보고서", url: "https://www.pwc.com/kr/ko/aboutus/samilpwc_business-report_56th.pdf" },
      { label: "뉴스1 2026-10-01", url: "https://www.news1.kr/finance/general-stock/6306563" },
      { label: "뉴시스 2025-09-25", url: "https://mobile.newsis.com/view/NISX20250925_0003344574" },
      { label: "뉴스1 2026-11-27", url: "https://www.news1.kr/finance/general-stock/6367660" },
    ],
  },
  "ey-hanyoung": {
    checkedOn: "2026-12-25",
    average: "1인당 평균 연봉은 한영회계법인 기준 2025년 7월~2026년 6월 1억 2,990만원입니다(뉴스1 2026-10-01).",
    entry: "대형 회계법인 수습 회계사의 2025년 연봉은 6,000만~7,000만원대로 보도됐습니다(택스워치 2026-10-28).",
    points: [
      {
        title: "1인당 인건비 1억3,500만원",
        text: "컨설팅 법인 등을 합친 EY한영의 2025년 7월~2026년 6월 평균으로, 직전 연도보다 6.0% 올랐습니다. 임직원 상여금은 약 16.4% 늘었습니다.",
      },
      {
        title: "회계법인만 보면 1억2,990만원",
        text: "한영회계법인의 같은 기간 평균 연봉입니다. 직전 연도에는 1억2,968만원이었고 경영자문 1억3,126만원, 감사 1억3,031만원, 세무자문 1억2,378만원이었습니다.",
      },
      {
        title: "2026년 신입 회계사 170명",
        text: "뉴스1이 집계한 4대 회계법인 채용 917명 가운데 한영이 뽑은 인원입니다. 2026년 투명성보고서의 소속 공인회계사 1,287명 중 450명이 경력 3년 미만입니다.",
      },
      {
        title: "5억원 이상 받은 이사 18명",
        text: "2025년 7월~2026년 6월 보수 기준이고, 퇴직소득이 더해진 사람도 있습니다. 대표이사 보수는 21억4,300만원입니다.",
      },
    ],
    sources: [
      { label: "EY한영 보도자료 2026-09-30", url: "https://www.ey.com/ko_kr/newsroom/2026/09/ey-korea-news-release-2026-09-30" },
      { label: "뉴스1 2026-11-27", url: "https://www.news1.kr/finance/general-stock/6367660" },
      { label: "한영회계법인 제46기 투명성보고서", url: "https://www.ey.com/content/dam/ey-unified-site/ey-com/ko-kr/legal-and-privacy/transparency-report/ey-transparency-report-for-fy2026.pdf" },
      { label: "뉴스1 2026-10-01", url: "https://www.news1.kr/finance/general-stock/6306563" },
      { label: "뉴시스 2025-10-05", url: "https://www.newsis.com/view/NISX20251002_0003353751" },
    ],
  },
  "kpmg-korea": {
    checkedOn: "2026-12-25",
    average: "1인당 평균 연봉은 2025년 4월~2026년 3월 사업연도에 1억 3,873만원입니다(뉴스1 2026-10-01).",
    entry: "대형 회계법인 수습 회계사의 2025년 연봉은 6,000만~7,000만원대로 보도됐습니다(택스워치 2026-10-28).",
    points: [
      {
        title: "1인당 평균 연봉 1억3,873만원",
        text: "삼정회계법인의 2025년 4월~2026년 3월 사업연도 금액입니다. 직전 사업연도는 1억2,681만원이었습니다.",
      },
      {
        title: "부문별 평균 보수",
        text: "2024년 4월~2025년 3월 기준 세무자문 1억4,460만원, 경영자문 1억3,258만원, 감사 1억1,894만원입니다.",
      },
      {
        title: "2026년 신입 330명",
        text: "2026년 10월 신입 회계사 282명과 신입 컨설턴트 48명이 입문 교육을 받았습니다. 2025년에 뽑은 신입 회계사는 244명이었습니다.",
      },
      {
        title: "회계사 10명 중 4명이 경력 3년 미만",
        text: "2026년 투명성보고서의 소속 공인회계사 2,320명 가운데 907명입니다. 감사 부문이 1,638명으로 가장 많습니다.",
      },
      {
        title: "5억원 이상 받은 이사 30명",
        text: "같은 보고서의 2025년 4월~2026년 3월 보수 기준이며, 퇴직소득이 포함된 사람도 있습니다. 대표이사 보수는 27억800만원입니다.",
      },
    ],
    sources: [
      { label: "뉴스1 2026-10-01", url: "https://www.news1.kr/finance/general-stock/6306563" },
      { label: "뉴시스 2025-10-05", url: "https://www.newsis.com/view/NISX20251002_0003353751" },
      { label: "삼정KPMG 뉴스레터 2026년 11월", url: "https://kpmg.com/kr/ko/media/newsletter/202611/people-first-1.html" },
      { label: "삼정 투명성보고서 2026-06-29", url: "https://assets.kpmg.com/content/dam/kpmgsites/kr/pdf/transparency-report/%EA%B5%AD%EB%82%B4%EB%B2%95%EC%83%81-%ED%88%AC%EB%AA%85%EC%84%B1%EB%B3%B4%EA%B3%A0%EC%84%9C/FY2025-%ED%88%AC%EB%AA%85%EC%84%B1%EB%B3%B4%EA%B3%A0%EC%84%9C-20260629.pdf.coredownload.inline.pdf" },
      { label: "뉴시스 2025-09-25", url: "https://mobile.newsis.com/view/NISX20250925_0003344574" },
    ],
  },
  "deloitte-anjin": {
    checkedOn: "2026-12-25",
    entry: "대형 회계법인 수습 회계사의 2025년 연봉은 6,000만~7,000만원대로 보도됐습니다(택스워치 2026-10-28).",
    points: [
      {
        title: "1인당 평균 보수 1억1,510만원",
        text: "안진회계법인의 2025년 6월~2026년 5월 사업연도 기준으로, 직전 연도 1억1,711만원보다 1.7% 줄었습니다. 보수 총액 2,952억원을 파트너를 포함한 2,565명으로 나눈 값입니다.",
      },
      {
        title: "세무자문이 감사보다 높다",
        text: "사업보고서로 계산한 부문별 평균은 세무자문 1억1,865만원, 경영자문 1억955만원, 회계감사 1억480만원입니다.",
      },
      {
        title: "경영자문 인원 116명 감소",
        text: "1년 사이 791명에서 675명으로 줄었습니다. 이 부문 평균 보수도 1억1,841만원에서 내려갔습니다.",
      },
      {
        title: "2026년 신입 회계사 150명",
        text: "뉴스1이 집계한 채용 인원이며, 2025년 130명보다 20명 많습니다. 소속 공인회계사 1,198명 중 경력 1년 미만은 108명입니다.",
      },
    ],
    sources: [
      { label: "안진회계법인 제41기 사업보고서", url: "https://www.deloitte.com/content/dam/assets-zone1/kr/ko/docs/about/2026/kr-about-deloitte-business-report-2026.pdf" },
      { label: "뉴스1 2026-10-01", url: "https://www.news1.kr/finance/general-stock/6306563" },
      { label: "뉴시스 2025-09-25", url: "https://mobile.newsis.com/view/NISX20250925_0003344574" },
    ],
  },
  "mckinsey-korea": {
    checkedOn: "2026-12-25",
    points: [
      {
        title: "미국 초봉은 12만·20만달러",
        text: "2027년 입사자의 미국 기본급 기준입니다. 학부·석사 출신 비즈니스 애널리스트는 11만2,000달러에서, MBA 출신은 19만2,000달러에서 오릅니다. 입사 제안서로 확인한 조사업체 자료이며 한국 사무소 금액은 없습니다.",
      },
      {
        title: "한국오피스 파트너 승진",
        text: "2025년 11월 부파트너 3명, 2024년 11월 2명이 파트너가 됐습니다. 2025년 승진자 중 한 명은 국내 대기업을 거쳐 2018년에 입사했습니다.",
      },
      {
        title: "전 세계 인원 18개월 새 10% 감소",
        text: "2023년 말 약 4만5,100명에서 2025년 5월 약 4만명으로 줄었다고 포천이 보도했습니다. 한국 사무소 인원은 따로 나오지 않습니다.",
      },
    ],
    sources: [
      { label: "Poets&Quants 2026-10-27", url: "https://poetsandquants.com/2026/10/27/report-mckinsey-bain-bcg-are-actually-boosting-starting-mba-pay/" },
      { label: "헤럴드경제 2025-11-20", url: "https://www.heraldk.com/article/2025111915303344194" },
      { label: "아시아경제 2024-11-01", url: "https://view.asiae.co.kr/en/article/2024110109205436911" },
      { label: "Fortune 2025-05-29", url: "https://dc.fortune.com/2025/05/29/mckinsey-headcount-down-more-than-10-percent" },
    ],
  },
  "bcg-korea": {
    checkedOn: "2026-12-25",
    points: [
      {
        title: "학생 리서처 일급 16만2,000원",
        text: "서울에서 뽑는 단기직 Student Researcher의 2026년 급여입니다. 2026년 9월 공고의 근무 기간은 9월 29일~12월 26일이고, 근무 중에는 4대 보험에 가입합니다.",
      },
      {
        title: "미국 초봉 1만달러 인상",
        text: "2027년 입사자의 미국 기본급이 학부·석사 출신은 11만달러에서 12만달러, MBA 출신은 19만달러에서 20만달러가 된다고 2026년 10월 보도됐습니다. 성과급과 입사 보너스는 별도입니다.",
      },
      {
        title: "국내 인력 약 400명",
        text: "2026년 7월 보도에 나온 전문 인력 수입니다. 파트너 경영진은 대표 파트너 9명과 MD 파트너 21명, 모두 30명입니다.",
      },
      {
        title: "2026년 승진 인사",
        text: "1월에 파트너 2명이 MD 파트너로, 7월에는 MD 파트너 2명이 대표 파트너로, 파트너 1명이 MD 파트너로 올랐습니다.",
      },
    ],
    sources: [
      { label: "BCG 채용공고(고려대 경영대 게재 2026-09-18)", url: "https://biz.korea.ac.kr/cdc/recruitment/recruitment_view?no=14697" },
      { label: "Poets&Quants 2026-10-27", url: "https://poetsandquants.com/2026/10/27/report-mckinsey-bain-bcg-are-actually-boosting-starting-mba-pay/" },
      { label: "헤럴드경제 2026-07-07", url: "https://www.heraldk.com/article/2026070618435393192" },
      { label: "헤럴드경제 2026-01-20", url: "https://www.heraldk.com/article/2026011916265008106" },
    ],
  },
  "bain-korea": {
    checkedOn: "2026-12-25",
    points: [
      {
        title: "미국 AC 초봉 12만달러",
        text: "2027년 입사자 기본급으로 종전은 11만2,000달러입니다. MBA 출신은 20만달러라고 2026년 10월 보도됐고, 서울 금액은 공고와 보도에 나오지 않습니다.",
      },
      {
        title: "서울 신입 컨설턴트(AC) 채용",
        text: "베인 안내문에 따르면 서울 사무소는 상반기와 하반기에 한 번씩 뽑습니다. 2025년 11월 공고는 학사·석사 졸업(예정)자와 정규직 경력 3년 미만을 받았습니다. 온라인 시험은 약 52분, 사례 면접은 세 차례입니다.",
      },
      {
        title: "인턴(ACT)은 최소 2~3개월",
        text: "2026년 9~12월에 연속으로 일할 사람을 8월 7일까지 모집했습니다. 전공·학년 제한이 없고 졸업생도 지원할 수 있었습니다.",
      },
      {
        title: "39세·41세 파트너 선임",
        text: "2026년 7월 1일자로 서울 사무소의 부파트너 2명이 파트너로 승진했습니다.",
      },
    ],
    sources: [
      { label: "베인 채용공고(고려대 경영대 게재 2025-11-21)", url: "https://biz.korea.ac.kr/cdc/recruitment/recruitment_view?no=13874" },
      { label: "같은 곳 2026-07-29", url: "https://biz.korea.ac.kr/cdc/recruitment/recruitment_view?no=14432" },
      { label: "Poets&Quants 2026-10-27", url: "https://poetsandquants.com/2026/10/27/report-mckinsey-bain-bcg-are-actually-boosting-starting-mba-pay/" },
      { label: "베인 2026-06-25", url: "https://www.bain.com/ko/about-bain/media-center/bain-in-the-news/korea/2026/changmin-and-jaemyung-partner-promotions-seoul/" },
      { label: "베인 서울 AC 채용 안내(2026년 상반기)", url: "https://www.bain.com/contentassets/5439dff63ba449c9b2ebcee47eb214bb/seoul-2026-1h-ac-recruiting-faqs_vfff.pdf" },
    ],
  },
  "samsung-seoul-hospital": {
    checkedOn: "2026-12-25",
    entry: "뉴스투데이는 2017년 5월 삼성·아산·세브란스 등 서울 대형병원 간호사 초임을 4,000만~4,400만원으로 보도했습니다. 그 뒤 이 병원의 초봉을 밝힌 보도는 찾지 못했습니다.", // https://cp.news.search.daum.net/p/56488486
    points: [
      {
        title: "2026년 연말 특별 격려금",
        text: "삼성이 12월 24일 '한계돌파 격려금'을 주기로 한 6곳에 병원으로는 유일하게 들었습니다. 이 병원 지급률은 월 기본급의 100~200%이고 정기 성과급과 별도라고 서울경제TV가 보도했습니다.",
      },
      {
        title: "과거 연말 성과급",
        text: "데일리메디 보도로는 2022년 12월 변동성과급 100%, 2021년에는 특별성과급 100%를 더한 200%였습니다. 비율을 곱하는 기준 금액은 기사에 없습니다.",
      },
      {
        title: "간호사 3교대 대신 4가지 근무",
        text: "2021년부터 고정 근무, 두 시간대 교대, 야간 전담, 12시간 2교대 중에서 고르게 했습니다. 2023년에는 교대 부서 55곳이 모두 참여했습니다.",
      },
      {
        title: "2025년 인력비용 9,484억원",
        text: "병원을 운영하는 삼성생명공익재단 전체 금액으로, 2024년보다 약 732억원 늘었습니다. 병원 의료수입은 1조9,107억원입니다.",
      },
    ],
    sources: [
      { label: "서울경제TV 2026-12-16", url: "https://www.sentv.co.kr/article/view/sentv202612160011" },
      { label: "데일리메디 2023-01-02", url: "https://www.dailymedi.com/news/news_view.php?wr_id=892748" },
      { label: "메디칼타임즈 2021-06-08", url: "https://medicaltimes.com/Main/News/NewsView.html?ID=1141016" },
      { label: "데일리메디 2023-09-20", url: "https://dailymedi.com/news/news_view.php?wr_id=902403" },
      { label: "데일리메디 2026-05-19", url: "https://www.dailymedi.com/news/news_view.php?wr_id=936533" },
    ],
  },
  "asan-medical-center": {
    checkedOn: "2026-12-25",
    points: [
      {
        title: "진료교수 평균 2억원",
        text: "병원이 2026년 12월 채용 공고에 적은 금액입니다. 임상강사 2년을 마친 사람 기준이며 기본급·수당·성과급을 합한 값입니다.",
      },
      {
        title: "입원전담전문의 2억~2억2,000만원",
        text: "1·2형은 평균 2억원, 3형은 2억2,000만원입니다. 실제 금액은 근무 형태와 전문의 경력에 따라 달라집니다.",
      },
      {
        title: "2022년 직원 연말 성과급 160%",
        text: "그해 12월에 기본급과 고정수당을 합한 금액의 160%를 줬다고 데일리메디가 보도했습니다. 2021년은 140%였고, 2022년 임금은 총액 기준 4.02% 올랐습니다.",
      },
      {
        title: "2025년 의료이익 흑자 전환",
        text: "2024년 560억원 적자에서 474억원 흑자가 됐습니다. 이 병원은 한 해 의료수익 등 실적을 보고 연말 성과급 규모를 정합니다.",
      },
    ],
    sources: [
      { label: "서울아산병원 진료교수 공고", url: "https://recruit.amc.seoul.kr/recruit/career/view.do?seq=5594&scheduleno=20260475" },
      { label: "입원전담전문의 공고", url: "https://recruit.amc.seoul.kr/recruit/career/view.do?seq=5595&scheduleno=20260474" },
      { label: "데일리메디 2023-01-02", url: "https://www.dailymedi.com/news/news_view.php?wr_id=892748" },
      { label: "데일리팜 2026-10-08", url: "https://m.dailypharm.com/user/news/343216" },
    ],
  },
  kcomwel: {
    checkedOn: "2026-12-25",
    average: "2025년 일반정규직 1인 평균 보수는 산재병원 의사직을 포함해 6,828만원입니다(알리오 2025년 결산).",
    points: [
      {
        title: "신입 초임 3,664만원",
        text: "알리오 2025년 결산의 대졸 사무직·무경력 기준으로, 2024년 3,444만원보다 올랐습니다. 경영평가 성과급은 빠진 금액이고, 이 글 앞부분의 신입 금액은 공시가 아닌 어림값입니다. 국민연금공단보다 441만원, 건강보험공단보다 657만원 적습니다.",
      },
      {
        title: "일반정규직 평균 6,828만원",
        text: "산재병원 의사직을 빼면 6,269만원입니다. 남성 7,798만원, 여성 6,229만원이고 평균 근속은 14년 10개월입니다.",
      },
      {
        title: "경영평가 성과급",
        text: "1인당 지급액은 2024년 94만원에서 2025년 174만원이 됐습니다. 평가 등급은 2023년도 C, 2024년도 B, 2025년도 A로 올랐습니다.",
      },
      {
        title: "2026년 임금 4.0% 범위 인상",
        text: "호봉승급분을 포함한 총인건비 기준입니다. 총파업을 하루 앞둔 2026년 12월 7일 잠정합의했고, 조합원 투표로 확정하는 안입니다.",
      },
    ],
    sources: [
      { label: "알리오 2025년 결산", url: "https://www.alio.go.kr/item/itemReportTerm.do?apbaId=C0035&reportFormRootNo=2060" },
      { label: "헤럴드경제 2026-11-04", url: "https://www.heraldk.com/article/2026110316083479341" },
      { label: "데일리안 2026-06-23", url: "https://www.dailian.co.kr/news/view/1658984" },
      { label: "헤럴드경제 2026-12-07", url: "https://www.heraldk.com/article/2026120704400325840" },
    ],
  },
};
