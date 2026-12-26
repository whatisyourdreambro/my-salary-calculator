// 경매사 — scripts/import-occupation-facts.ts 가 JSON 에서 옮긴 글. 고칠 때는 JSON 을 고치고 다시 옮긴다. 지문 1cec7cf4b59f
import type { OccupationFacts } from "../types";

export const facts: OccupationFacts = {
  "slug": "auctioneer",
  "name": "경매사",
  "checkedOn": "2026-12-26",
  "lead": "경매사가 일하는 곳은 농산물 도매시장, 수협 위판장, 미술품 경매회사로 나뉘고 급여도 저마다 다릅니다. 농산물 도매시장 회사들은 2026년 말 공고에서 경력 경매사에게 연봉 3,500만~4,800만원 선을 제시했고, 미술품 경매회사 서울옥션의 2025년 직원 1인 평균 급여는 4,888만원이었습니다.",
  "blocks": [
    {
      "title": "농산물 도매시장이 공고에 적은 연봉(고용24, 2026년 10~12월)",
      "text": [
        "여섯 곳 모두 주 6일 일합니다. 부평농산은 새벽 1시, 창원청과시장은 새벽 3시에 시작하고, 부평농산의 연봉에는 야간·연장수당이 이미 들어 있습니다."
      ],
      "rows": [
        [
          "순천남도청과 과일 경매사, 경력 5년 이상",
          "4,800만원 이상"
        ],
        [
          "부평농산 청과 경매사, 경력 2년 이상",
          "4,000만~4,700만원 + 상여 300%"
        ],
        [
          "청주청과시장 경매사·보조원",
          "4,100만~4,200만원"
        ],
        [
          "마산청과시장 경매 파트 신입",
          "4,020만원"
        ],
        [
          "대양청과 경매 지원직 신입",
          "3,900만원 이상"
        ],
        [
          "창원청과시장 경매사, 경력 1년 이상",
          "3,500만원 이상 + 성과급"
        ]
      ]
    },
    {
      "title": "수협 위판장과 미술품 경매회사",
      "text": [
        "수협 두 곳은 경매사로 임명되는 자리가 아니라 위판 업무를 돕는 자리입니다. 경매회사 두 곳은 경매사만 나누지 않은 전체 직원의 값입니다."
      ],
      "rows": [
        [
          "울진죽변수협 경매보조 등 신입(1년 계약, 2026년 12월 공고)",
          "월 290만원"
        ],
        [
          "강진군수협 위판장·금융 업무(1년 계약, 2026년 12월 공고)",
          "월 230만원 이상"
        ],
        [
          "서울옥션 직원 평균(2025년, 105명)",
          "4,888만원"
        ],
        [
          "케이옥션 직원 평균(2025년, 97명)",
          "4,900만원"
        ]
      ]
    }
  ],
  "path": "도매시장법인은 경매사 국가시험에 합격한 사람 중에서만 경매사를 임명할 수 있고, 응시자격 제한은 없습니다. 2027년에는 청과와 수산 두 부류만 시험이 있으며 원서는 2월 1~5일, 1차는 3월 6일, 2차는 6월 19일입니다. 축산·화훼·약용·양곡은 다음 시험이 2028년입니다.",
  "faq": [
    {
      "q": "농산물(청과) 경매사 연봉은 얼마인가요?",
      "a": "2026년 말 고용24 공고에서 신입·보조직은 대양청과 3,900만원 이상, 마산청과시장 4,020만원이었고, 경력 2년 이상은 부평농산 최고 4,700만원, 5년 이상은 순천남도청과 4,800만원 이상이었습니다. 상품중개인을 함께 물은 2025년 재직자 조사(워크피디아)의 가운데 연봉은 3,900만원, 상위 25%는 5,000만원입니다."
    },
    {
      "q": "미술품 경매사 연봉은 얼마인가요?",
      "a": "경매사만의 급여를 공개한 곳은 없습니다. 2025년 직원 1인 평균 급여는 서울옥션이 남성 4,970만원·여성 4,807만원, 케이옥션이 남성 6,000만원·여성 4,400만원입니다. 국가자격인 경매사는 농수산물 부류만 있어서 미술품 경매사가 되는 데 필요한 국가시험은 없습니다."
    },
    {
      "q": "부동산 경매사 연봉은 얼마인가요?",
      "a": "국가자격인 경매사에 부동산 부류는 없습니다. 법원 경매에서 손님 대신 입찰하는 일은 법무사나 법원에 등록한 공인중개사가 건마다 보수를 받고 합니다. 법무사 보수기준은 낙찰되면 감정가의 1% 또는 최저매각가의 1.5% 안에서, 낙찰되지 않으면 50만원 안에서 기본보수를 정하도록 합니다."
    }
  ],
  "links": [
    {
      "href": "/job/judicial-scrivener",
      "label": "법무사 보수와 수입 보기"
    },
    {
      "href": "/job/appraiser",
      "label": "감정평가사 연봉 보기"
    },
    {
      "href": "/salary/40000000",
      "label": "연봉 4,000만원 실수령액 보기"
    }
  ],
  "sources": [
    {
      "label": "고용24 — 부평농산 경매사(경력직) 채용 공고(2026년 12월 8일)",
      "url": "https://www.work24.go.kr/wk/a/b/1500/empDetailAuthView.do?wantedAuthNo=K150112612080024&infoTypeCd=VALIDATION&infoTypeGroup=tb_workinfoworknet"
    },
    {
      "label": "고용24 — 순천남도청과 경매사(과일) 채용 공고(2026년 10월 29일)",
      "url": "https://www.work24.go.kr/wk/a/b/1500/empDetailAuthView.do?wantedAuthNo=K162212610290010&infoTypeCd=VALIDATION&infoTypeGroup=tb_workinfoworknet"
    },
    {
      "label": "고용24 — 청주청과시장 농산물 경매사 채용 공고(2026년 12월 7일)",
      "url": "https://www.work24.go.kr/wk/a/b/1500/empDetailAuthView.do?wantedAuthNo=K171112612070034&infoTypeCd=VALIDATION&infoTypeGroup=tb_workinfoworknet"
    },
    {
      "label": "고용24 — 마산청과시장 경매 파트 신입 채용 공고(2026년 12월 10일)",
      "url": "https://www.work24.go.kr/wk/a/b/1500/empDetailAuthView.do?wantedAuthNo=K131112612100033&infoTypeCd=VALIDATION&infoTypeGroup=tb_workinfoworknet"
    },
    {
      "label": "고용24 — 대양청과 농산물 경매 지원직 채용 공고(2026년 12월 7일)",
      "url": "https://www.work24.go.kr/wk/a/b/1500/empDetailAuthView.do?wantedAuthNo=K140142612070030&infoTypeCd=VALIDATION&infoTypeGroup=tb_workinfoworknet"
    },
    {
      "label": "고용24 — 창원청과시장 경력직 경매사 채용 공고(2026년 11월 2일)",
      "url": "https://www.work24.go.kr/wk/a/b/1500/empDetailAuthView.do?wantedAuthNo=K131132611020024&infoTypeCd=VALIDATION&infoTypeGroup=tb_workinfoworknet"
    },
    {
      "label": "고용24 — 울진죽변수협 신입직원 채용 공고(2026년 12월 23일)",
      "url": "https://www.work24.go.kr/wk/a/b/1500/empDetailAuthView.do?wantedAuthNo=K141112612230008&infoTypeCd=VALIDATION&infoTypeGroup=tb_workinfoworknet"
    },
    {
      "label": "고용24 — 강진군수협 계약직 채용 공고(2026년 12월 14일)",
      "url": "https://www.work24.go.kr/wk/a/b/1500/empDetailAuthView.do?wantedAuthNo=K162142612140017&infoTypeCd=VALIDATION&infoTypeGroup=tb_workinfoworknet"
    },
    {
      "label": "한국산업인력공단 큐넷 — 2027년 제25회 경매사 국가자격시험 시행계획(2026년 12월 4일)",
      "url": "https://www.q-net.or.kr/man001.do?gSite=L&gId=46"
    },
    {
      "label": "국가법령정보센터 — 농수산물 유통 및 가격안정에 관한 법률 제27조(경매사의 임면)",
      "url": "https://www.law.go.kr/법령/농수산물유통및가격안정에관한법률"
    },
    {
      "label": "금융감독원 전자공시 — 서울옥션 2025년 사업보고서(직원 등의 현황)",
      "url": "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260320001058"
    },
    {
      "label": "금융감독원 전자공시 — 케이옥션 2025년 사업보고서(직원 등의 현황)",
      "url": "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260323000638"
    },
    {
      "label": "대한법무사협회 — 법무사 보수기준 제21조(매수신청대리, 신우법무사 게시본)",
      "url": "https://korea.legal/wp-content/uploads/2026/10/%EB%B2%95%EB%AC%B4%EC%82%AC%EB%B3%B4%EC%88%98%EA%B8%B0%EC%A4%802026.8.20.pdf"
    },
    {
      "label": "국가법령정보센터 — 공인중개사법 제14조(경매 매수신청 대리)",
      "url": "https://www.law.go.kr/법령/공인중개사법"
    },
    {
      "label": "한국고용정보원 워크피디아 — 상품중개인 및 경매사 임금(2025년 재직자 조사)",
      "url": "https://www.wagework.go.kr/pt/b/a/retrieveOccpNvgtDtal.do?konetOccpCd=K000001195"
    }
  ]
};
