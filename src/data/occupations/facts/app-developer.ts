// 앱 개발자 — scripts/import-occupation-facts.ts 가 JSON 에서 옮긴 글. 고칠 때는 JSON 을 고치고 다시 옮긴다. 지문 9e8fd7a573fd
import type { OccupationFacts } from "../types";

export const facts: OccupationFacts = {
  "slug": "app-developer",
  "name": "앱 개발자",
  "checkedOn": "2026-12-26",
  "lead": "회사에 다니는 앱 개발자는 연봉을 받고, 내 앱을 직접 파는 개발자는 앱 마켓이 결제 금액의 15~30%를 떼고 남긴 돈을 받습니다. 회사가 셈하는 인건비 단가는 2026년에 응용SW 개발자가 하루 평균 37만8,250원입니다.",
  "blocks": [
    {
      "title": "내 앱을 팔 때 마켓이 떼는 몫(한국, 2026년 12월)",
      "text": [
        "한국에서는 앱에 다른 결제 수단을 붙일 수 있습니다. 이때 Google은 수수료를 4%포인트 낮춰 주고, Apple은 이용자가 낸 금액의 26%를 받습니다. 결제 대행사 수수료는 따로 냅니다."
      ],
      "rows": [
        [
          "Google Play, 한 해 100만 달러까지",
          "15%(등록한 개발자)"
        ],
        [
          "Google Play, 100만 달러를 넘는 부분",
          "30%"
        ],
        [
          "App Store, 전년 수익 100만 달러 이하",
          "15%(프로그램 가입)"
        ],
        [
          "App Store 구독, 첫해 → 1년 뒤",
          "30% → 15%"
        ]
      ]
    },
    {
      "title": "회사 앱을 만드는 일의 하루 인건비(2026년 적용)",
      "text": [
        "소프트웨어 사업비를 셈할 때 쓰는 응용SW 개발자의 단가이고, 앱 개발이 여기에 들어갑니다. 상여금과 퇴직금 적립액, 회사가 내는 4대 보험료까지 더한 값이라 통장에 들어오는 돈보다 큽니다."
      ],
      "rows": [
        [
          "하위 25%",
          "21만6,132원"
        ],
        [
          "평균",
          "37만8,250원"
        ],
        [
          "상위 25%",
          "49만2,325원"
        ]
      ]
    }
  ],
  "path": "꼭 있어야 하는 면허는 없습니다. 관련 자격인 정보처리 시험의 2025년 실기 합격률은 산업기사 43.9%, 기능사 41.2%, 기사 22.1%였고, 내 이름으로 앱을 올리려면 Google Play에 25달러를 한 번, Apple에 해마다 99달러를 냅니다.",
  "faq": [
    {
      "q": "앱 개발자 평균 연봉은 하루 인건비에 근무일을 곱하면 되나요?",
      "a": "안 됩니다. 앱 개발자가 들어가는 응용SW 개발자의 하루 평균 단가 37만8,250원(2026년)에는 퇴직금과 회사가 내는 보험료까지 들어 있습니다. 계약 연봉에 가까운 숫자는 앱 개발자에게 직접 물은 재직자 조사의 가운데 값 5,400만원입니다(2025년)."
    },
    {
      "q": "앱 개발자 신입 연봉은 채용 공고에 얼마로 나오나요?",
      "a": "2025년 고용24에 올라온 ‘소프트웨어 개발자’ 전체 공고는 월 252만원, 연으로 3,024만원을 제시했습니다. 앱 개발만 나눈 값은 없습니다. 회사마다 차이가 크니 모집 요강에서 계약 연봉과 성과급을 나눠 확인하세요."
    },
    {
      "q": "모바일 앱 개발자 연봉은 웹 개발자와 차이가 있나요?",
      "a": "2025년 재직자 조사의 가운데 값은 모바일앱개발자 5,400만원, 웹개발자 6,390만원으로 앱 쪽이 990만원 낮습니다. 상위 25% 선은 8,075만원과 8,000만원으로 거의 같습니다."
    }
  ],
  "links": [
    {
      "href": "/tools/finance/freelance-tax",
      "label": "앱 수입의 세금 어림하기"
    },
    {
      "href": "/job/frontend-developer",
      "label": "프론트엔드 개발자 연봉과 비교"
    },
    {
      "href": "/calc/offer-compare",
      "label": "개발자 이직 제안 두 곳 비교하기"
    }
  ],
  "sources": [
    {
      "label": "Google Play Console 고객센터 — 서비스 수수료(2026년 12월 확인)",
      "url": "https://support.google.com/googleplay/android-developer/answer/112622?hl=ko"
    },
    {
      "label": "Google Play Console 고객센터 — 개발자 등록 수수료",
      "url": "https://support.google.com/googleplay/android-developer/answer/6112435?hl=ko"
    },
    {
      "label": "Apple Developer — App Store Small Business Program",
      "url": "https://developer.apple.com/kr/app-store/small-business-program/"
    },
    {
      "label": "Apple Developer — 자동 갱신 구독의 수익 배분",
      "url": "https://developer.apple.com/kr/app-store/subscriptions/"
    },
    {
      "label": "Apple Developer — 대한민국 앱의 외부 결제 수수료",
      "url": "https://developer.apple.com/kr/support/storekit-external-entitlement-kr/"
    },
    {
      "label": "Apple Developer — 개발자 프로그램 회비",
      "url": "https://developer.apple.com/kr/programs/enroll/"
    },
    {
      "label": "한국인공지능·소프트웨어산업협회 — 2026년 적용 SW기술자 평균임금(2025년 12월 19일)",
      "url": "https://www.sw.or.kr/site/kipa/ex/board/View.do?cbIdx=304&bcIdx=64717"
    },
    {
      "label": "한국산업인력공단 — 2026 국가기술자격통계연보(정보처리 시험)",
      "url": "https://www.q-net.or.kr/qnet/images/banner/2026%20qualification%20statistical%20yearbook%28pdf%29.pdf"
    },
    {
      "label": "한국고용정보원 워크피디아 — 모바일앱개발자 임금(2025년 재직자 조사)",
      "url": "https://www.wagework.go.kr/pt/b/a/retrieveOccpNvgtDtal.do?konetOccpCd=K000001042"
    },
    {
      "label": "한국고용정보원 워크피디아 — 웹개발자 임금(2025년 재직자 조사)",
      "url": "https://www.wagework.go.kr/pt/b/a/retrieveOccpNvgtDtal.do?konetOccpCd=K000001106"
    }
  ]
};
