// 자동차 정비사 — scripts/import-occupation-facts.ts 가 JSON 에서 옮긴 글. 고칠 때는 JSON 을 고치고 다시 옮긴다. 지문 484ae008a3df
import type { OccupationFacts } from "../types";

export const facts: OccupationFacts = {
  "slug": "auto-mechanic",
  "name": "자동차 정비사",
  "checkedOn": "2026-12-26",
  "lead": "완성차 회사의 직영 센터 정비사는 그 회사의 임금 합의를 따르고, 가맹점과 동네 정비소는 가게 주인이 급여를 정합니다. 직영 정비사가 속한 현대차의 직원 평균은 2025년 1억3,100만원이었고, 정비사만 물은 재직자 조사의 가운데 값은 4,650만원이었습니다.",
  "blocks": [
    {
      "title": "어디에서 일하느냐에 따른 차이",
      "text": [
        "현대차 평균 1억3,100만원은 생산직과 사무직까지 7만2,598명을 합친 값이고 평균 근속이 15.8년입니다. 처음 들어간 정비사가 받는 금액이 아닙니다.",
        "현대차 노사는 2026년에 기본급 10만원 인상, 성과금 400%와 1,270만원, 주식 15주에 합의했습니다."
      ],
      "rows": [
        [
          "현대차 하이테크센터(전국 22곳)",
          "현대차 정규직"
        ],
        [
          "블루핸즈",
          "가맹점 주인이 고용하고 급여를 정함"
        ],
        [
          "벤츠 딜러 한성자동차",
          "2026년 평가 등급별 1.8~4.2% 인상(11월 잠정 합의)"
        ]
      ]
    },
    {
      "title": "정비소 매출을 정하는 시간당 공임",
      "text": [
        "사고차를 많이 고치는 정비소는 이 공임이 매출을 좌우합니다. 2026년 8월 보도에 따르면 공임을 셈할 연구용역이 시작되지 못해, 다음 공임도 보험업계와 정비업계가 협의해 정할 가능성이 큽니다."
      ],
      "rows": [
        [
          "보험 수리비 계산",
          "시간당 공임 × 표준작업시간"
        ],
        [
          "2026년 시간당 공임",
          "한 해 전보다 2.7% 인상"
        ],
        [
          "10년 동안의 시간당 공임",
          "41.2% 상승(보험연구원, 2025년)"
        ]
      ]
    }
  ],
  "path": "관련 국가자격의 첫 단계는 자동차정비기능사이고 2025년 합격률은 필기 42.9%, 실기 67.2%였습니다. 정비소마다 두어야 하는 정비책임자는 산업기사 이상이거나, 기능사를 딴 뒤 정비나 검사 일을 3년 이상 한 사람이어야 합니다.",
  "faq": [
    {
      "q": "동네 정비소 자동차 정비사 평균 월급은 얼마인가요?",
      "a": "동네 정비소만 따로 낸 값은 없습니다. 직영과 가맹점, 동네 정비소를 나누지 않은 재직자 조사에서 가운데 값이 세전 월 388만원쯤이고, 네 명 가운데 한 명은 월 290만원을 넘지 못했습니다(2025년)."
    },
    {
      "q": "현대자동차 정비사 연봉은 얼마인가요?",
      "a": "정비사만 따로 공시하지 않습니다. 하이테크센터 정비사는 현대차 직원이라 회사 임금 합의를 그대로 따르고, 2025년 직원 1인 평균 급여는 1억3,100만원이었습니다. 2026년 11월에는 인턴십을 거쳐 정규직으로 뽑는 하이테크 탤런트 트랙으로 새 정비사를 모집했습니다."
    },
    {
      "q": "일본·미국·캐나다 자동차 정비사 연봉은 얼마인가요?",
      "a": "일본은 한 해 평균 503만8천엔을 받습니다(2025년 정부 조사, 평균 40.6세). 미국은 가운데 값이 50,620달러이고 자동차 대리점에서 일하면 59,920달러입니다(2025년 5월). 캐나다는 시급의 가운데 값이 30.77캐나다달러, 높은 쪽이 45캐나다달러입니다."
    }
  ],
  "links": [
    {
      "href": "/salary-db/hyundai",
      "label": "현대자동차 연봉 자세히 보기"
    },
    {
      "href": "/calc/hyundai-bonus",
      "label": "현대차 성과금 계산하기"
    }
  ],
  "sources": [
    {
      "label": "금융감독원 전자공시 — 현대자동차 2025년 사업보고서(직원 등의 현황)",
      "url": "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260318001394"
    },
    {
      "label": "파이낸셜포스트 — 현대차 하이테크 탤런트 트랙 채용(2026년 11월 11일)",
      "url": "https://www.financialpost.co.kr/news/articleView.html?idxno=286091"
    },
    {
      "label": "한경비즈니스 — 현대차 2026년 임금협상 가결(2026년 9월 1일)",
      "url": "https://magazine.hankyung.com/business/article/202609015147b"
    },
    {
      "label": "스페셜경제 — 블루핸즈 가맹점 금융지원 협약",
      "url": "https://www.speconomy.com/news/articleView.html?idxno=400310"
    },
    {
      "label": "FETV — 한성자동차 노사 2026년 임금 잠정 합의(2026년 11월 6일)",
      "url": "https://www.fetv.co.kr/news/articleView.html?idxno=313234"
    },
    {
      "label": "보험저널 — 2026년 자동차보험 시간당 정비공임 2.7% 인상(2026년 2월)",
      "url": "https://www.insjournal.co.kr/news/articleView.html?idxno=30270"
    },
    {
      "label": "MTN — 보험연구원 자동차 수리비 보고서(2025년 12월 11일)",
      "url": "https://news.mtn.co.kr/news-detail/2025121017182799283"
    },
    {
      "label": "한국금융신문 — 2026년 자동차보험정비협의회(2026년 8월 26일)",
      "url": "https://www.fntimes.com/html/view.php?ud=202608260558586858a55064dd1_18"
    },
    {
      "label": "국가법령정보센터 — 자동차관리법 시행규칙(정비책임자의 자격)",
      "url": "https://www.law.go.kr/법령/자동차관리법시행규칙"
    },
    {
      "label": "한국산업인력공단 — 2026 국가기술자격통계연보(2025년 시험 결과)",
      "url": "https://www.q-net.or.kr/qnet/images/banner/2026%20qualification%20statistical%20yearbook%28pdf%29.pdf"
    },
    {
      "label": "일본 정부 통계 e-Stat — 2025년 임금구조기본통계조사 직종별 임금",
      "url": "https://www.e-stat.go.jp/stat-search/files?stat_infid=000040421116"
    },
    {
      "label": "미국 노동통계국 — 자동차 정비사 임금(2025년 5월)",
      "url": "https://www.bls.gov/ooh/installation-maintenance-and-repair/automotive-service-technicians-and-mechanics.htm"
    },
    {
      "label": "캐나다 정부 Job Bank — 자동차 정비사 시급(2026년 11월 18일 갱신)",
      "url": "https://www.jobbank.gc.ca/marketreport/wages-occupation/14799/ca"
    },
    {
      "label": "한국고용정보원 워크피디아 — 자동차 정비원 임금(2025년 재직자 조사)",
      "url": "https://www.wagework.go.kr/pt/b/a/retrieveOccpNvgtDtal.do?konetOccpCd=K000001070"
    }
  ]
};
