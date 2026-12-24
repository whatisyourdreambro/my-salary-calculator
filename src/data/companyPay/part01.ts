import type { CompanyPayPart } from "./types";

// 건설사 10곳. 부문별 금액은 DART 사업보고서 '직원 등 현황' 표의 1인 평균 급여액(기간제 포함)이다.
export const companyPayPart01: CompanyPayPart = {
  "dl-enc": {
    checkedOn: "2026-12-25",
    points: [
      {
        title: "사업부문별 2025년 평균 급여",
        text: "남성 기준 토목 1억1,100만원, 플랜트 1억700만원, 주택 9,700만원입니다. 여성은 플랜트 6,700만원, 주택 6,000만원입니다.",
      },
      {
        title: "평균은 오르고 직원은 줄었다",
        text: "공시 평균은 2024년 9,300만원에서 2025년 9,800만원이 됐습니다. 직원은 2024년 말 5,589명, 2025년 말 4,742명, 2026년 6월 말 4,344명입니다. 2026년 상반기 6개월분 평균은 5,000만원입니다.",
      },
      {
        title: "신입 채용 공백",
        text: "파이낸셜뉴스는 2026년 9월, 이 회사가 2023년 이후 신입 공채를 하지 않았고 채용 여부를 검토 중이라고 보도했습니다.",
      },
      {
        title: "단체협약은 맺지 못했다",
        text: "노조는 2020년 9월 생겼지만 2026년 12월 3일 보도 때까지 단체협약이 한 번도 체결되지 않았습니다.",
      },
    ],
    sources: [
      { label: "DART 2025 사업보고서(정정)", url: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260814003447" },
      { label: "DART 2026 반기보고서", url: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260814003712" },
      { label: "CEO스코어데일리 2026-04-16", url: "https://m.ceoscoredaily.com/page/view/2026041614431692886" },
      { label: "파이낸셜뉴스 2026-09-14", url: "https://www.fnnews.com/news/202609140943447037" },
      { label: "일요신문 2026-12-03", url: "https://www.ilyo.co.kr/?ac=article_view&entry_id=513903" },
    ],
  },
  "samsung-engineering": {
    checkedOn: "2026-12-25",
    points: [
      {
        title: "2026년 임금 4.1% 인상",
        text: "공통인상률 기준이며 5월 15일 끝난 조합원 투표에서 95.1%가 찬성했습니다. 목표인센티브(TAI)를 평균임금에 넣고 고정시간외 수당의 기준 시간을 줄이는 내용도 합의했습니다.",
      },
      {
        title: "연말 '한계돌파 격려금'",
        text: "삼성이 2026년 12월 24일 지급하기로 한 대상 6곳에 들었습니다. 이 회사 지급률은 '상여 기초'의 200%라는 보도와 월 기본급의 100~200%라는 보도가 있고, TAI와 별도입니다.",
      },
      {
        title: "OPI 절반까지 자사주 선택",
        text: "연봉의 최대 50%인 초과이익성과급(OPI) 가운데 절반까지를 10% 단위로 골라 주식으로 받는 제도를 도입하기로 했다고 2026년 11월 보도됐습니다. 주식을 고르면 자사주를 더 줍니다.",
      },
      {
        title: "사업별 2025년 평균 급여",
        text: "남성은 화공 1억4,000만원, 비화공 1억3,700만원이고 여성은 화공 1억1,300만원, 비화공 8,800만원입니다.",
      },
    ],
    sources: [
      { label: "뉴스핌 2026-05-19", url: "https://news.nate.com/view/20260519n30663" },
      { label: "글로벌이코노믹 2026-12-15", url: "https://www.g-enews.com/article/Economy/2026/12/202612151645475149139bf6e4b2_1" },
      { label: "서울경제TV 2026-12-16", url: "https://www.sentv.co.kr/article/view/sentv202612160011" },
      { label: "아주경제 2026-11-10", url: "https://www.ajunews.com/view/20261110155840823" },
      { label: "DART 2025 사업보고서", url: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260311003927" },
    ],
  },
  "samsung-cnt": {
    checkedOn: "2026-12-25",
    points: [
      {
        title: "건설부문 2026년 4.3% 인상",
        text: "기본급 기준이며 5월 22일 협약을 맺었습니다. 2025년 인상률은 3.0%였습니다. 고정 OT 14시간과 휴가 2일 추가도 합의에 들어갔습니다.",
      },
      {
        title: "보도된 성과급 지급률",
        text: "2026년 상반기 목표달성장려금(TAI)은 상한인 월 기본급의 100%로 7월에 보도됐습니다. 건설부문이 2024년 1월 받은 성과급은 연봉의 25~30%로 보도됐습니다.",
      },
      {
        title: "OPI를 주식으로 받을 때",
        text: "2026년 11월 보도된 개편안에서는 OPI의 최대 50%까지 자사주를 고를 수 있고, 1년간 팔지 않는 조건이면 고른 금액의 15%를 주식으로 더 줍니다.",
      },
      {
        title: "부문별 근속과 상반기 급여",
        text: "2026년 6월 말 남성 평균 근속은 리조트 17.6년, 건설 15.8년, 상사 14.8년, 패션 14.4년입니다. 2026년 상반기 6개월분 전사 평균은 5,300만원입니다.",
      },
    ],
    sources: [
      { label: "오피니언뉴스 2026-05-22", url: "https://www.opinionnews.co.kr/news/articleView.html?idxno=138883" },
      { label: "청년일보 2024-03-06", url: "https://www.youthdaily.co.kr/news/article.html?no=146907" },
      { label: "SBS Biz 2026-07-08", url: "https://biz.sbs.co.kr/amp/article/20000321264" },
      { label: "SBS Biz 2026-11-23", url: "https://biz.sbs.co.kr/amp/article/20000348174" },
      { label: "DART 2026 반기보고서", url: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260814002969" },
    ],
  },
  "hyundai-enc": {
    checkedOn: "2026-12-25",
    points: [
      {
        title: "2026년 연봉 평균 4.5% 인상",
        text: "이데일리 4월 30일 보도입니다. 인사평가 BB 등급은 4% 올랐고, 2025년 평균 인상률은 3%였습니다.",
      },
      {
        title: "2026년에 정한 성과급·격려금",
        text: "BB 등급 기준 성과급은 기본급의 7.8%(전 직군 평균)입니다. 건축 10.1%, 지원 7.8%, 토목 7.4%, 플랜트 5.7%로 다르고, 격려금은 똑같이 150만원입니다.",
      },
      {
        title: "사업부문별 2025년 평균 급여",
        text: "남성 기준 토목 1억3,200만원, 플랜트·뉴에너지 1억2,800만원, 건축 1억1,900만원, 주택 1억1,000만원입니다. 토목 남성은 평균 근속이 18.3년으로 가장 깁니다.",
      },
      {
        title: "정년 60세와 임금피크제",
        text: "2014년 노사는 2015년부터 정년을 만 58세에서 60세로 늘리고 임금피크제를 함께 시행하기로 합의했습니다.",
      },
    ],
    sources: [
      { label: "이데일리 2026-04-30", url: "https://edaily.co.kr/News/Read?mediaCodeNo=257&newsId=05530086645421368" },
      { label: "DART 2025 사업보고서", url: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260318001395" },
      { label: "브라보마이라이프 2014-06-17", url: "https://bravo.etoday.co.kr/view/atc_view/3200" },
    ],
  },
  "sk-ecoplant": {
    checkedOn: "2026-12-25",
    points: [
      {
        title: "2025년 공시 평균 9,300만원",
        text: "2024년과 같은 금액입니다. 남성은 하이테크 9,300만원, 솔루션 9,400만원이고 전체 평균 근속은 7.5년입니다. 2026년 상반기 6개월분 평균은 5,900만원입니다.",
      },
      {
        title: "반도체 공사 조직이 커졌다",
        text: "하이테크 부문 직원은 2025년 말 1,045명에서 2026년 6월 말 1,350명으로 늘었습니다. 전체 직원은 3,708명에서 4,055명이 됐습니다.",
      },
      {
        title: "신입 전형 '주니어 탤런트'",
        text: "2026년 6월 반도체 플랜트 설계·시공 직무를 뽑았습니다. 학사 이상이면 지원할 수 있고 실무 경력은 최대 2년까지 인정합니다. 발표 자료에 초봉은 없습니다.",
      },
      {
        title: "2024년 명예퇴직 조건",
        text: "50대 이상 직원이 대상이었고, 위로금은 최대 연봉 24개월분으로 보도됐습니다.",
      },
    ],
    sources: [
      { label: "DART 2025 사업보고서", url: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260331003895" },
      { label: "DART 2026 반기보고서", url: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260814002733" },
      { label: "DART 2024 사업보고서", url: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20250331003830" },
      { label: "SK에코플랜트 뉴스룸 2026-06-12", url: "https://news.skecoplant.com/board/19234" },
      { label: "글로벌이코노믹 2024-11-29", url: "https://www.g-enews.com/article/Real-Estate/2024/11/202411291040425325056c162803_1" },
    ],
  },
  "gs-enc": {
    checkedOn: "2026-12-25",
    points: [
      {
        title: "성과급이 끊겼다 돌아온 해",
        text: "2023년 적자로 성과급이 지급되지 않았고, 흑자로 돌아선 뒤 2025년에 다시 지급한다고 회사가 밝혔습니다. 공시 평균 급여도 2025년에 약 13% 올랐습니다.",
      },
      {
        title: "사업부문별 2025년 평균 급여",
        text: "남성 기준 인프라 1억2,200만원, 플랜트 1억1,400만원, 건축·주택 1억200만원입니다. 인프라 남성의 평균 근속은 19.2년입니다.",
      },
      {
        title: "2026년 상반기 6,100만원",
        text: "6개월분 1인 평균입니다. 남성은 인프라 7,100만원, 플랜트 6,400만원, 건축·주택 6,000만원입니다.",
      },
      {
        title: "직급은 없애고 '님'으로",
        text: "2019년 여섯 단계를 전임·책임 두 단계로 줄였고, 2024년 8월에는 그 둘도 없앴습니다. 팀장과 담당임원은 남아 있습니다.",
      },
    ],
    sources: [
      { label: "시대신문 2025-03-27", url: "https://www.sidae.com/article/2025032715444925315" },
      { label: "CEO스코어데일리 2026-04-16", url: "https://m.ceoscoredaily.com/page/view/2026041614431692886" },
      { label: "DART 2025 사업보고서(정정)", url: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260701000624" },
      { label: "DART 2026 반기보고서", url: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260814002722" },
      { label: "이데일리 2024-09-27", url: "https://m.edaily.co.kr/News/Read?mediaCodeNo=257&newsId=02040166639024384" },
    ],
  },
  "daewoo-enc": {
    checkedOn: "2026-12-25",
    points: [
      {
        title: "2025년 기본급 2.5% 인상",
        text: "노조는 8.6%, 회사는 1%를 내세우다 총파업 직전인 8월 6일 타결했습니다. 본사 근무자 교통비 월 10만원을 새로 만들고 7개 항목을 통상임금에 넣기로 했습니다.",
      },
      {
        title: "대졸 초임 5,000만원 돌파",
        text: "2022년 임금을 평균 10% 올리면서 그해 입사한 대졸 신입의 초임이 5,000만원을 넘었습니다.",
      },
      {
        title: "2025년 평균이 내린 이유",
        text: "2024년 1억100만원에서 9,900만원이 됐습니다. 영업손실 8,154억원을 낸 해로, 회사는 기본급은 올렸지만 실적 연동 보상이 달라졌다고 설명했습니다.",
      },
      {
        title: "사업본부별 2025년 평균 급여",
        text: "남성 기준 토목 1억900만원, 건축 1억600만원, 플랜트 9,300만원입니다. 토목 남성의 평균 근속은 19.3년입니다.",
      },
    ],
    sources: [
      { label: "스마트투데이 2025-08-06", url: "https://www.smarttoday.co.kr/ko-kr/articles/87800" },
      { label: "에너지경제 2025-08-07", url: "https://m.ekn.kr/view.php?key=20250807021414693" },
      { label: "서울경제 2022-05-12", url: "https://m.sedaily.com/article/13386642" },
      { label: "CEO스코어데일리 2026-04-16", url: "https://m.ceoscoredaily.com/page/view/2026041614431692886" },
      { label: "DART 2025 사업보고서", url: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260318001029" },
    ],
  },
  "posco-enc": {
    checkedOn: "2026-12-25",
    points: [
      {
        title: "2025년 성과금이 줄었다",
        text: "영업손실 4,515억원을 낸 해로, 회사는 성과금을 조정했다고 밝혔습니다. 공시 평균 급여는 2024년 1억300만원에서 2025년 9,700만원으로 내렸습니다.",
      },
      {
        title: "부문별 2025년 평균 급여",
        text: "남성은 플랜트 1억400만원, 건축 9,900만원, 스탭 9,800만원입니다. 여성은 스탭 7,100만원, 건축 6,700만원, 플랜트 5,800만원입니다.",
      },
      {
        title: "2026년 7월 희망퇴직",
        text: "만 50세 이상과 근속 10년 이상 직원에게 7월 20일까지 신청을 받았고, 퇴직 예정일은 12월 15일로 보도됐습니다.",
      },
      {
        title: "선택근무 143명에서 952명",
        text: "한 달 안에서 근무시간을 조절하는 제도를 쓴 직원이 2024년에서 2025년 사이 이만큼 늘었습니다. 시차출퇴근은 3,651명이 썼습니다.",
      },
    ],
    sources: [
      { label: "CEO스코어데일리 2026-04-16", url: "https://m.ceoscoredaily.com/page/view/2026041614431692886" },
      { label: "DART 2025 사업보고서", url: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260318001089" },
      { label: "MTN 2026-07-03", url: "https://news.mtn.co.kr/news-detail/2026070321080864172" },
    ],
  },
  "hyundai-engineering": {
    checkedOn: "2026-12-25",
    points: [
      {
        title: "2025년 공시 평균 1억300만원",
        text: "남성 기준 플랜트 1억2,000만원, 건축 1억900만원, 자산 7,500만원입니다. 전체 평균 근속은 10.8년이고, 2026년 상반기 6개월분 평균은 6,100만원입니다.",
      },
      {
        title: "2026년 2월 성과급 재개",
        text: "전 직원 150만원에 기본연봉의 5.5~9.7%를 더해 2월 12일 지급했다고 보도됐습니다. 인사고과 4등급 기준으로 건축 9.7%, 자산관리 8.5%, 플랜트 5.5%입니다. B등급 이상 직원의 2025년 임금은 2.7% 올랐습니다.",
      },
      {
        title: "창사 첫 희망퇴직",
        text: "2025년 12월 근속 5년 이상, 만 45세 이상 60세 미만이 대상이었습니다. 고를 수 있는 두 안 가운데 하나는 정년까지 남은 기간 기본연봉의 50%를 기준으로 최대 30개월분을 주는 것이었습니다.",
      },
      {
        title: "줄어든 직원 수",
        text: "2024년 말 7,405명에서 2025년 말 6,770명, 2026년 6월 말 6,257명이 됐습니다.",
      },
    ],
    sources: [
      { label: "DART 2025 사업보고서", url: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260331003081" },
      { label: "DART 2026 반기보고서", url: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260813001771" },
      { label: "SBS Biz 2026-02-13", url: "https://biz.sbs.co.kr/amp/article/20000291744" },
      { label: "이투데이 2025-06-11", url: "https://www.etoday.co.kr/news/view/2477731" },
      { label: "오피니언뉴스 2025-12-22", url: "https://www.opinionnews.co.kr/news/articleView.html?idxno=129973" },
    ],
  },
  "hdc-hyundai": {
    checkedOn: "2026-12-25",
    points: [
      {
        title: "4년 만에 나온 성과급 50%",
        text: "2026년 7월 16일 노사 합의로 기본급·인정근로수당·직책급을 더한 금액의 50%를 주기로 했습니다. 노조가 요구한 비율은 150%였습니다.",
      },
      {
        title: "2026년 임금은 등급별 차등",
        text: "S 8.5%, A 5.5%, B+ 4.0%, B 3.5%, C 2.5% 인상이고 D는 2.0% 삭감입니다. 1월 1일부터 소급합니다.",
      },
      {
        title: "직군별 2025년 평균 급여",
        text: "남성은 기술 9,700만원, 사무 9,100만원이고 여성은 기술 7,500만원, 사무 5,200만원입니다. 사무직 여성 209명 가운데 145명은 기간제입니다.",
      },
      {
        title: "연차를 쓰면 하루 더",
        text: "2026년 7월 합의에서 연차를 10일 이상 쓴 직원에게 '패밀리데이' 하루를 더 주기로 했습니다.",
      },
    ],
    sources: [
      { label: "뉴스웨이 2026-07-16", url: "https://newsway.co.kr/news/view?ud=2026071615412155609" },
      { label: "블로터 2026-07-17", url: "https://www.bloter.net/news/articleView.html?idxno=668316" },
      { label: "DART 2025 사업보고서", url: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260318001249" },
    ],
  },
};
