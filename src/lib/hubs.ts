// src/lib/hubs.ts
//
// 주제별 허브(필러) 페이지 데이터.
// 흩어진 계산기·도구·시즌 페이지를 주제별로 묶어 내부 링크 허브를 형성.
// 각 허브는 /hub/[id] 라우트로 정적 생성된다.
// 링크는 모두 실제 존재하는 경로만 사용 (계산기 slug·확인된 도구/페이지 경로).

import { JOB_COUNT, bonusCalcCountKo } from "@/config/site";

export interface HubLink {
  label: string;
  href: string;
  desc: string;
}

export interface HubSection {
  heading: string;
  links: HubLink[];
}

export interface Hub {
  /** /hub/[id] 의 id */
  id: string;
  /** 페이지 제목 / H1 */
  title: string;
  /** 짧은 부제 */
  tagline: string;
  /** 필러 본문 문단 */
  intro: string[];
  keywords: string[];
  sections: HubSection[];
  /**
   * 마지막 광고(MultiplexAd)·공유 버튼 뒤 '새로 추가된 계산기·안내' 블록(2026-11-18 R5 AFTERADS, RL-52 — 10월 MI-15 03c4cf6e0).
   * 섹션 배열은 광고 사이에 끼어 있어 늘리면 광고 위 높이가 커지므로 여기에만 둔다. 같은 허브의 TopicNextSteps 상자(topicNextSteps.ts)와
   * 섹션 링크에 이미 있는 목적지는 넣지 않는다(r5AfterAdsHubBlock.test.ts).
   */
  afterAdsLinks?: HubLink[];
}

export const hubs: Hub[] = [
  {
    id: "fire",
    title: "FIRE·조기은퇴 완벽 가이드 — 경제적 자유 로드맵",
    tagline: "은퇴 자산 목표부터 복리 시뮬레이션까지 한 곳에서",
    intro: [
      "FIRE(Financial Independence, Retire Early)는 자산으로 생활비를 마련해 노동 소득 의존도를 낮추려는 계획입니다. 연 생활비를 가정한 인출률로 나누어 목표 자산을 계산하지만, 이는 원금 유지나 은퇴 성공을 보장하지 않습니다. 수익률·물가·세금·의료비와 인출 기간을 바꾸어 여러 시나리오를 비교하세요.",
      "FIRE의 출발점은 두 가지 숫자입니다. 첫째, 은퇴 후 월 생활비 — 이것에 12를 곱하고 안전인출률로 나누면 목표 자산이 나옵니다. 둘째, 현재 저축 여력과 기대 수익률 — 이것으로 목표 도달까지 걸리는 시간을 계산할 수 있습니다. 아래 계산기로 두 숫자를 모두 확인해 보세요.",
      "조기은퇴의 진짜 엔진은 복리입니다. 같은 금액도 일찍 시작할수록, 수수료가 낮을수록, 인플레이션을 이긴 실질 수익률이 높을수록 자산은 기하급수적으로 커집니다.",
    ],
    keywords: ["FIRE", "조기은퇴", "경제적 자유", "은퇴 자산 계산", "파이어족", "안전인출률"],
    sections: [
      {
        heading: "1단계 — FIRE 목표 세우기",
        links: [
          { label: "FIRE 계산기", href: "/fire-calculator", desc: "은퇴 시점·필요 자산 종합 시뮬레이션" },
          { label: "FIRE 목표 자산", href: "/calc/fire-target", desc: "월 생활비로 은퇴 목표 자산 역산" },
          { label: "저축 목표 도달 시간", href: "/calc/savings-goal-time", desc: "월 저축액으로 목표까지 걸리는 기간" },
        ],
      },
      {
        heading: "2단계 — 복리의 힘 체험",
        links: [
          { label: "복리 계산기", href: "/calc/compound-interest-quick", desc: "원금+적립+수익률로 미래 자산 계산" },
          { label: "72의 법칙", href: "/calc/rule-of-72-quick", desc: "자산이 2배 되는 데 걸리는 시간" },
          { label: "적립식 투자 시뮬", href: "/calc/dollar-cost-average", desc: "매월 같은 금액 적립 시 자산 추정" },
          { label: "복리 이자 계산기", href: "/tools/finance/compound", desc: "예치·적립 복리 상세 계산" },
        ],
      },
      {
        heading: "3단계 — 수익률·물가 점검",
        links: [
          { label: "연평균 수익률(CAGR)", href: "/calc/cagr-quick", desc: "초기·최종 자산으로 연평균 수익률" },
          { label: "실질 수익률", href: "/calc/real-return-quick", desc: "인플레이션 차감 후 진짜 수익률" },
          { label: "인플레이션 영향", href: "/calc/inflation-impact-quick", desc: "물가가 자산 구매력에 미치는 영향" },
        ],
      },
      {
        heading: "다음 단계",
        links: [
          { label: "IRP 계산기", href: "/tools/finance/irp", desc: "절세하며 은퇴 자산 적립" },
          { label: "국민연금 예상수령액", href: "/national-pension-estimate-2026", desc: "가입기간별 월 수령액 추정" },
          { label: "적금·예금 이자 계산기", href: "/savings-interest-2026", desc: "단리/복리·세후 만기 원리금" },
          { label: "금융 가이드", href: "/guides", desc: "재테크·투자 심화 가이드 글" },
          { label: "금융 Q&A", href: "/qna", desc: "사회초년생·재테크 자주 묻는 질문" },
        ],
      },
    ],
  },
  {
    id: "invest",
    title: "주식·ETF 투자 완벽 가이드 — 수익률·세금 한눈에",
    tagline: "투자 손익·배당·세금 계산을 한 곳에서",
    intro: [
      "직장인 투자의 시작은 '내 손익을 정확히 아는 것'입니다. 매수가·매도가·수량만으로 손익과 수익률이 나오고, 장기 투자라면 연평균 수익률(CAGR)로 성과를 객관적으로 평가할 수 있습니다.",
      "투자에서 의외로 자주 놓치는 것이 세금과 수수료입니다. 국내 상장 ETF·해외주식 양도차익, 배당소득, 예금 이자에는 각각 다른 세율이 적용되며, 운용수수료 차이의 누적 영향도 투자금·기간·수익률 가정에 따라 달라집니다.",
      "아래 도구로 손익·세금·수수료를 모두 점검하고, 자산배분으로 리스크를 관리하세요.",
    ],
    keywords: ["주식 투자", "ETF 투자", "배당주", "주식 양도세", "투자 수익률", "자산배분"],
    sections: [
      {
        heading: "투자 손익 계산",
        links: [
          { label: "주식 손익 계산", href: "/calc/stock-pl-quick", desc: "매수·매도가로 손익과 수익률" },
          { label: "연평균 수익률(CAGR)", href: "/calc/cagr-quick", desc: "장기 투자 성과 객관 평가" },
          { label: "배당 수익률", href: "/calc/dividend-yield-quick", desc: "주가 대비 배당 수익률 계산" },
        ],
      },
      {
        heading: "투자 세금",
        links: [
          { label: "주식 양도세", href: "/calc/stock-capital-gains-quick", desc: "해외주식 양도차익 22% 계산" },
          { label: "배당소득세", href: "/calc/dividend-tax-quick", desc: "배당금 15.4% 분리과세 계산" },
          { label: "주식 세금 계산기", href: "/tools/finance/stock-tax", desc: "주식 양도소득세 상세 계산" },
          { label: "이자소득세", href: "/calc/interest-tax-quick", desc: "예금 이자 원천징수 후 실수령" },
        ],
      },
      {
        heading: "장기 투자 전략",
        links: [
          { label: "ETF 수수료 영향", href: "/calc/etf-fee-impact", desc: "수수료 차이의 30년 누적 손실" },
          { label: "포트폴리오 배분", href: "/calc/portfolio-allocation", desc: "주식·채권·현금 비중별 기대수익" },
          { label: "채권 수익률", href: "/calc/bond-yield-quick", desc: "액면가·쿠폰으로 만기수익률" },
          { label: "복리 계산기", href: "/calc/compound-interest-quick", desc: "장기 적립 투자 미래 자산" },
          { label: "단리 계산기", href: "/calc/simple-interest-quick", desc: "원금 × 이자율 × 기간" },
          { label: "환율 변동 자산 영향", href: "/calc/exchange-impact-quick", desc: "달러 자산의 원화 환산 손익" },
          { label: "적금·예금 이자 계산기", href: "/savings-interest-2026", desc: "정기적금/예금 만기 원리금" },
        ],
      },
      {
        heading: "더 알아보기",
        links: [
          { label: "금융 가이드", href: "/guides", desc: "주식·재테크 심화 가이드" },
          { label: "금융 용어 사전", href: "/glossary", desc: "투자 용어를 쉬운 비유로 설명" },
          { label: "FIRE 가이드", href: "/fire-calculator", desc: "투자로 경제적 자유 달성하기" },
        ],
      },
    ],
  },
  {
    id: "real-estate",
    title: "내 집 마련·부동산 완벽 가이드 — 대출부터 세금까지",
    tagline: "집값 한도·대출 상환·부동산 세금 총정리",
    intro: [
      "내 집 마련의 첫 질문은 '얼마짜리 집을 살 수 있나'입니다. 이는 자기자본과 대출 한도의 합으로 결정되며, 대출 한도는 다시 DSR(연소득 대비 원리금 비율)과 LTV(집값 대비 대출 비율) 규제로 정해집니다.",
      "집을 사면 매수 시 취득세, 보유 중 재산세·종합부동산세, 매도 시 양도소득세가 차례로 발생합니다. 전세·월세 거주자라면 전세대출 이자와 월세 세액공제가 핵심 변수입니다.",
      "아래 계산기로 매수 가능 가격, 월 상환액, 부동산 세금, 전월세 비교까지 단계별로 확인하세요.",
    ],
    keywords: ["내집마련", "주택담보대출", "DSR", "LTV", "부동산 세금", "전세 월세 비교"],
    sections: [
      {
        heading: "얼마짜리 집을 살 수 있나",
        links: [
          { label: "내가 살 수 있는 집값", href: "/calc/housing-affordability-quick", desc: "자기자본+DSR 한도로 매수 가능액" },
          { label: "DSR 한도 계산", href: "/calc/dsr-quick", desc: "연소득 기준 대출 한도 추정" },
          { label: "LTV 비율 계산", href: "/calc/ltv-quick", desc: "집값 대비 입력 대출액의 비율" },
          { label: "DSR 계산기", href: "/tools/real-estate/dsr", desc: "DSR 상세 계산" },
        ],
      },
      {
        heading: "대출 상환 계산",
        links: [
          { label: "주택담보대출 계산기", href: "/home-loan", desc: "주담대 월 상환액 종합 계산" },
          { label: "주담대 월 상환", href: "/calc/mortgage-monthly-quick", desc: "원리금균등 월 상환액 빠른 계산" },
          { label: "전세대출 월 이자", href: "/calc/jeonse-loan-cost", desc: "전세금·금리로 월 이자 부담" },
          { label: "대출 월 상환액", href: "/calc/loan-monthly-payment", desc: "일반 대출 원리금균등 상환" },
        ],
      },
      {
        heading: "부동산 세금",
        links: [
          { label: "취득세 계산기", href: "/tools/real-estate/acquisition-tax", desc: "주택 취득세 계산" },
          { label: "부동산 보유세 (재산세+종부세)", href: "/property-holding-tax-2026", desc: "7·9·12월 보유세 통합 산출", },
          { label: "부동산 양도세", href: "/calc/real-estate-capital-gains-quick", desc: "보유기간별 일반 양도세" },
          { label: "종합부동산세", href: "/calc/comprehensive-property-tax-quick", desc: "공시가 합계로 종부세 산출" },
          { label: "재산세 계산", href: "/calc/property-tax-quick", desc: "공시가격 기준 주택 재산세" },
        ],
      },
      {
        heading: "전세 vs 월세",
        links: [
          { label: "전세 vs 월세 비용", href: "/calc/jeonse-vs-monthly-cost", desc: "전세 이자+기회비용 vs 월세" },
          { label: "월세 세액공제 추정", href: "/calc/monthly-rent-tax-credit-quick", desc: "입력 요건에 따른 예상 공제액" },
          { label: "월세 → 전세금 환산", href: "/calc/deposit-equivalent", desc: "전월세 전환율로 보증금 환산" },
          { label: "임대 수익률", href: "/calc/rental-yield", desc: "월세 수익률 연 환산" },
        ],
      },
      {
        heading: "대출 이자·상환 전략",
        links: [
          { label: "대출 총 이자", href: "/calc/loan-total-interest", desc: "대출 기간 총 이자 합계" },
          { label: "원금균등 상환", href: "/calc/level-principal-payment", desc: "매월 원금 + 줄어드는 이자" },
          { label: "만기일시 상환", href: "/calc/bullet-loan", desc: "이자만 내다 만기 원금 상환" },
          { label: "내 연봉 가능 대출액", href: "/calc/loan-affordability", desc: "연봉+DSR 40% 최대 한도" },
          { label: "중도상환 수수료", href: "/calc/prepayment-fee-quick", desc: "조기 상환 수수료 계산" },
          { label: "대출 갈아타기 절감액", href: "/calc/loan-refinance-savings", desc: "금리 차이 누적 이자 절감" },
          { label: "할부 이자 계산", href: "/calc/monthly-installment", desc: "카드·캐피탈 할부 월 납부액" },
        ],
      },
      {
        heading: "이사·매매 부대비용",
        links: [
          { label: "이사 비용 추정", href: "/calc/moving-cost-quick", desc: "평수·평당 단가로 추정" },
          { label: "단기 매매 부대비용", href: "/calc/real-estate-flip-cost", desc: "매매 시 모든 부대비용 합산" },
          { label: "평·제곱미터 변환", href: "/calc/area-conversion", desc: "1평 ≈ 3.3058㎡ 환산" },
        ],
      },
    ],
  },
  {
    id: "tax-saving",
    title: "직장인 절세 완벽 가이드 — 연말정산·세금 줄이기",
    tagline: "내 세금 구조를 이해하고 합법적으로 줄이는 법",
    intro: [
      "절세의 출발은 '내 세금이 어떻게 계산되는지' 아는 것입니다. 연봉에서 각종 공제를 뺀 과세표준에 6~45% 누진세율이 적용되고, 여기에 지방소득세 10%가 더해집니다. 공제 항목을 빠짐없이 챙기는 것이 가장 확실한 절세입니다.",
      "직장인의 1년 절세 사이클은 연말정산입니다. 신용카드·현금영수증, 월세, 의료비·교육비, 연금저축·IRP 세액공제까지 — 미리 알고 준비하면 13월의 월급을 받을 수 있습니다.",
      "프리랜서·N잡러라면 종합소득세와 부가가치세 구조를 함께 이해해야 합니다. 아래 도구로 내 세금 구조를 점검하세요.",
    ],
    keywords: ["절세", "연말정산", "소득세", "세액공제", "직장인 세금", "종합소득세"],
    // RL-52(10월 MI-15) — 허브에 빠져 있던 8/23 이후 페이지. 마지막 광고 뒤 블록으로만 렌더. desc 는 목적지 설명 범위 안, 새 수치 없음.
    // /year-end-tax-2027 은 같은 쪽 TopicNextSteps 상자가 이미 링크해 뺐다.
    afterAdsLinks: [
      { label: "홈택스 연말정산 간소화 안내", href: "/guides/hometax-year-end-preview-2026", desc: "1월 15일 개통일과 이용 순서" },
      { label: "맞벌이 몰아주기 계산기", href: "/calc/dual-income-year-end", desc: "자녀공제·의료비 배분 비교" },
      { label: "부양가족 인적공제 판정기", href: "/calc/dependent-check", desc: "기본공제 대상 여부 판정" },
      { label: "자녀공제 계산기", href: "/calc/child-deduction", desc: "인적공제와 자녀세액공제 합산" },
      { label: "기부금 세액공제 계산기", href: "/donation-tax-credit-2026", desc: "기부 유형별 공제율·한도 판정" },
      { label: "중소기업 취업자 소득세 감면 계산기", href: "/calc/smb-income-tax-break", desc: "감면 대상 여부와 절감액 계산" },
    ],
    sections: [
      {
        heading: "연말정산 준비",
        links: [
          { label: "연말정산 계산기", href: "/year-end-tax", desc: "환급·추가납부 종합 계산" },
          { label: "연말정산 체크리스트", href: "/year-end-tax-checklist", desc: "회사 제출 전 40+ 항목 점검" },
          { label: "12월 연말정산 가이드", href: "/year-end-tax-settlement-2026", desc: "성과급 절세·시즌 전략" },
          { label: "중도퇴사 연말정산", href: "/year-end-tax-mid-resign", desc: "퇴사·이직자 정산 방법" },
          { label: "신용카드 공제 계산기", href: "/credit-card-deduction-2026", desc: "결제수단별 정밀 계산" },
          { label: "의료비 세액공제 계산기", href: "/medical-tax-credit-2026", desc: "3% 문턱·한도 자동 계산" },
          { label: "월세 세액공제 계산기", href: "/rent-tax-credit-2026", desc: "입력 요건 점검 + 예상 공제액" },
          // 슬러그 주의: /year-end-tax-2026 은 실제로는 5월 종합소득세(프리랜서)
          // 가이드 — 설명 오기 정정 (2026-08-23)
          { label: "프리랜서 5월 종합소득세", href: "/year-end-tax-2026", desc: "프리랜서·N잡러 신고 가이드" },
        ],
      },
      {
        heading: "내 세금 구조 파악",
        links: [
          { label: "종합소득세 계산기", href: "/income-tax-2026", desc: "8단계 누진세율 + 지방소득세" },
          { label: "성과급 세금 계산기", href: "/tools/finance/bonus", desc: "인센티브 연봉합산 세후 실수령" },
          { label: "삼성전자 성과급 계산기", href: "/calc/samsung-bonus", desc: "OPI·TAI 세후 + 절세 시뮬" },
          { label: "소득세 누진세율 시뮬", href: "/calc/income-tax-bracket-sim", desc: "과세표준별 산출세액 계산" },
          { label: "근로소득세 간편 계산", href: "/calc/earned-income-tax-quick", desc: "월급 기준 원천징수 추정" },
          { label: "건강보험료 계산기", href: "/health-insurance-fee-2026", desc: "직장/지역 가입자별 본인 부담" },
          { label: "자동차세 계산기", href: "/auto-tax-2026", desc: "6·12월 분납·연납 5% 공제" },
          { label: "2026 세율표", href: "/tax-rates-2026", desc: "소득세·4대보험 요율 정리" },
          { label: "2026 세법 개정", href: "/tax-changes-2026", desc: "바뀐 세법 핵심" },
        ],
      },
      {
        heading: "절세 계좌 활용",
        links: [
          { label: "IRP 계산기", href: "/tools/finance/irp", desc: "공제 대상 납입 한도·예상 세액공제" },
          { label: "퇴직소득세 계산", href: "/calc/retirement-income-tax-quick", desc: "퇴직금 환산급여 방식 세금" },
        ],
      },
      {
        heading: "증여·재산 세금",
        links: [
          { label: "증여세 간편 계산", href: "/calc/gift-tax-quick", desc: "관계별 공제한도 반영 증여세" },
          // F7·code55-01(10월 승인, 2026-11-15 RL-10 재착지): 매매·증여 등기는 취득세에 통합(지방세법 제23조 1호) — '추가 세금' 오기 정정, 한글 9·공백 3→2·가운뎃점 1
          { label: "등록면허세 계산", href: "/calc/registration-tax-quick", desc: "저당·전세권 등기 세금" },
          { label: "증여세 계산기", href: "/tools/real-estate/gift-tax", desc: "가족 간 증여 상세 계산" },
        ],
      },
      {
        heading: "프리랜서·N잡 세금",
        links: [
          { label: "프리랜서 세금 계산기", href: "/tools/finance/freelance-tax", desc: "3.3% 원천징수·종소세" },
          { label: "부업 순수입 계산", href: "/calc/side-business-net", desc: "필요경비·세금 차감 순수입" },
          { label: "부가가치세 계산", href: "/calc/vat-quick", desc: "공급가액 기준 VAT 10%" },
        ],
      },
    ],
  },
  {
    id: "career",
    title: "직장인 연봉·커리어 완벽 가이드 — 실수령액부터 이직까지",
    tagline: "내 연봉의 가치를 알고 다음 단계를 준비하세요",
    intro: [
      "커리어 관리의 기본은 내 연봉의 실제 가치를 아는 것입니다. 세전 연봉이 같아도 4대보험·세금 공제 후 실수령액은 부양가족·비과세 항목에 따라 달라집니다. 시급·주급·연봉을 자유롭게 환산하면 내 노동의 시간당 가치도 보입니다.",
      "연봉만큼 중요한 것이 수당과 퇴직금입니다. 시간외·야간·휴일 근로수당, 미사용 연차수당, 퇴직금은 모두 법으로 보장된 내 돈입니다. 제대로 계산해 빠짐없이 챙기세요.",
      "이직·연봉협상을 앞두고 있다면 동종업계·동급 회사의 연봉 데이터를 먼저 확인하는 것이 협상력의 출발점입니다.",
    ],
    keywords: ["연봉 실수령액", "연봉협상", "이직", "퇴직금", "근로수당", "커리어"],
    // RL-52(10월 MI-15) — 허브에 빠져 있던 8/23 이후 페이지. 마지막 광고 뒤 블록으로만 렌더. desc 는 목적지 설명 범위 안, 새 수치 없음.
    afterAdsLinks: [
      // 2026-12-26 통계로 새로 쓴 연봉 세 편(초봉은 아래 '이직·신입 준비'에 카드가 있다)
      { label: "중소·중견·대기업 평균 연봉", href: "/guides/big-corp-vs-mid-2026", desc: "나이·연차·직원 수별 평균" },
      { label: "직급별 연봉", href: "/guides/career-change-mid-level", desc: "사원부터 임원까지" },
      { label: "생산직·사무직 연봉", href: "/guides/industry-best-jobs-2026", desc: "경력별 평균과 공시한 회사" },
      { label: "공무원 월급 실수령액 계산기", href: "/calc/civil-servant-net-pay", desc: "기여금·건보·소득세 뺀 세후 월급" },
      { label: "통상임금 계산기", href: "/calc/ordinary-wage", desc: "통상임금과 수당 파급액 계산" },
      { label: "연차 개수 계산기", href: "/calc/annual-leave-days", desc: "입사일 기준 연도별 연차 발생" },
      { label: "이직 오퍼 비교", href: "/calc/offer-compare", desc: "두 회사 총보상·실수령 비교" },
      { label: "희망퇴직 위로금 실수령 계산기", href: "/calc/voluntary-retirement", desc: "위로금·퇴직금 합산 퇴직소득세" },
    ],
    sections: [
      {
        heading: "내 연봉 실수령액",
        links: [
          { label: "연봉 실수령액 계산기", href: "/", desc: "4대보험·소득세 자동 계산" },
          { label: "시급 → 연봉 환산", href: "/calc/hourly-to-yearly", desc: "시급·근무시간으로 연봉 환산" },
          { label: "연봉 → 시급 환산", href: "/calc/yearly-to-hourly", desc: "내 노동의 시간당 가치" },
          { label: "주급 계산", href: "/calc/weekly-pay", desc: "월급 → 주급 환산" },
          { label: "일급 계산", href: "/calc/daily-pay", desc: "월급·연봉 → 일급 환산" },
        ],
      },
      {
        heading: "수당·퇴직금 챙기기",
        links: [
          { label: "주휴수당 계산기", href: "/weekly-holiday-allowance-2026", desc: "주 15시간+ 알바 필수 수당" },
          { label: "주휴수당 간편 계산", href: "/calc/holiday-allowance-quick", desc: "시급 × 8시간 빠른 계산" },
          { label: "시간외 수당 계산", href: "/calc/overtime-pay-quick", desc: "8시간 초과 1.5배 수당" },
          { label: "야간 근로 수당", href: "/calc/night-shift-pay-quick", desc: "22시~06시 시급 1.5배" },
          { label: "휴일 근로 수당", href: "/calc/weekend-pay-quick", desc: "8시간 이내 1.5배·초과 2배" },
          { label: "연차수당 계산", href: "/calc/annual-leave-pay-quick", desc: "미사용 연차 × 통상임금" },
          { label: "퇴직금 간편 계산", href: "/calc/severance-pay-quick", desc: "평균임금 × 근속연수" },
          { label: "퇴직금 계산기", href: "/tools/finance/severance", desc: "퇴직금 상세 계산" },
        ],
      },
      {
        heading: "회사·연봉 비교",
        links: [
          { label: "회사 연봉 DB", href: "/salary-db", desc: "기업별 직급별 연봉 데이터" },
          { label: "직업별 연봉", href: "/job", desc: `${JOB_COUNT}개 직종 평균 연봉·실수령액` },
          { label: "업종별 연봉", href: "/industry", desc: "업계별 평균·회사 연봉 순위" },
          { label: "연봉 인상률 2027", href: "/salary-raise-2026", desc: "규모·업종별 평균 인상률" },
          { label: "커리어 패스 시뮬레이터", href: "/pro/career-planner", desc: "이직·승진 시나리오별 연봉 성장" },
          { label: "연령별 평균 연봉", href: "/career-stages-2026", desc: "나이별 평균·세후 월급" },
        ],
      },
      {
        heading: "이직·신입 준비",
        links: [
          { label: "삼성 연봉협상 가이드", href: "/samsung-negotiation-2026", desc: "대기업 연봉협상 전략" },
          { label: `성과급 계산기 ${bonusCalcCountKo} 모음`, href: "/calc/bonus-calculators", desc: "회사별 지급률·시즌 캘린더" },
          { label: "삼성전자 성과급 계산기", href: "/calc/samsung-bonus", desc: "OPI·TAI 세후 실수령" },
          { label: "신입 초봉 평균", href: "/new-employee-2026", desc: "회사 크기·학력별 초봉" },
          { label: "성과급 세금 계산기", href: "/tools/finance/bonus", desc: "성과급·인센티브 세금 계산" },
          { label: "실업급여 계산기", href: "/calc/unemployment-benefit", desc: "평균임금·근무기간별 구직급여" },
        ],
      },
    ],
  },
  {
    id: "insurance",
    title: "보험 점검 완벽 가이드 — 내게 맞는 보장액 계산",
    tagline: "과하지도 부족하지도 않은 보험, 숫자로 점검하세요",
    intro: [
      "보험은 '많이 들수록 좋은 것'이 아니라 '필요한 만큼만 드는 것'이 정답입니다. 기준은 간단합니다 — 내가 없을 때(또는 아플 때) 가족에게 필요한 돈에서, 이미 준비된 자산과 공적 보장을 뺀 금액이 민간 보험으로 채울 보장액입니다.",
      "생명보험은 남은 가족의 생활비·교육비·부채 상환액으로, 암보험은 진단·수술·항암 치료비와 소득 공백으로 계산합니다. 자동차·화재·여행자 보험 같은 재산 보험은 사고 시 손실액 대비 보험료가 합리적인지가 핵심입니다.",
      "아래 계산기로 보장액을 먼저 산출한 뒤 보험료 견적과 비교해 보세요. 직장인이라면 건강보험·4대보험 같은 공적 보장부터 확인하는 것이 순서입니다.",
    ],
    keywords: ["보험 점검", "생명보험 보장액", "암보험", "자동차보험", "어린이보험", "보험료 계산"],
    // RL-52(10월 MI-15) — 허브에 빠져 있던 8/23 이후 페이지. 마지막 광고 뒤 블록으로만 렌더. desc 는 목적지 설명 범위 안, 새 수치 없음.
    afterAdsLinks: [
      { label: "2027 4대보험 요율표", href: "/social-insurance-rates-2027", desc: "2027년 요율과 월 공제 변화" },
      { label: "국민연금 인상 계산기", href: "/calc/pension-hike-2027", desc: "2027 요율로 매달 더 내는 금액" },
      { label: "건강보험 피부양자 자격 판정기", href: "/health-insurance-dependent", desc: "소득·재산 요건 확인" },
    ],
    sections: [
      {
        heading: "보장성 보험 — 필요 보장액 계산",
        links: [
          { label: "생명보험 필요 보장액", href: "/calc/life-insurance-needs", desc: "연 소득·부양 기간으로 추정" },
          { label: "암보험 권장 보장액", href: "/calc/cancer-insurance-needs", desc: "진단·수술·항암 치료비 추정" },
          { label: "어린이보험 권장", href: "/calc/child-insurance-needs", desc: "0~30세 보장 어린이종합보험" },
        ],
      },
      {
        heading: "재산·일상 보험",
        links: [
          { label: "자동차보험 견적 추정", href: "/calc/auto-insurance-quick", desc: "차량가·운전자 나이로 추정" },
          { label: "화재보험 보장 한도", href: "/calc/fire-insurance-quick", desc: "주택 가격 기준 보장 한도" },
          { label: "여행자 보험 권장", href: "/calc/travel-insurance-quick", desc: "여행 일수 × 1일 보험료" },
          { label: "반려동물 보험료", href: "/calc/pet-insurance-quick", desc: "강아지·고양이 월 보험료 추정" },
        ],
      },
      {
        heading: "공적 보장 먼저 확인",
        links: [
          { label: "건강보험료 계산기", href: "/health-insurance-fee-2026", desc: "직장/지역 가입자 본인 부담" },
          { label: "국민연금 예상수령액", href: "/national-pension-estimate-2026", desc: "가입기간별 월 노령연금" },
          { label: "실업급여 계산기", href: "/calc/unemployment-benefit", desc: "구직급여 일액·수급 기간" },
          { label: "2026 건강검진 대상 확인", href: "/health-checkup-2026", desc: "출생연도별 무료 검진 항목" },
        ],
      },
      {
        heading: "더 알아보기",
        links: [
          { label: "금융 용어 사전", href: "/glossary", desc: "보험·연금 용어 쉬운 설명" },
          { label: "금융 Q&A", href: "/qna", desc: "4대보험·건강보험 자주 묻는 질문" },
          { label: "계산기 모음", href: "/calc", desc: "전체 계산기 모음" },
        ],
      },
    ],
  },
  {
    id: "business",
    title: "사장님·프리랜서 완벽 가이드 — 수익·인건비·세금 계산",
    tagline: "매출에서 내 손에 남는 돈까지, 사업의 숫자를 한 곳에서",
    intro: [
      "사업의 성패는 매출이 아니라 마진과 현금흐름이 결정합니다. 매출에서 원가를 뺀 마진율, 보유 자금으로 버틸 수 있는 개월 수(runway)를 정기적으로 점검하는 것이 사장님 재무 관리의 기본입니다.",
      "직원을 뽑는다면 급여 외에 4대보험 회사 부담분과 퇴직금 적립까지 더한 '진짜 인건비'로 판단해야 합니다. 프리랜서라면 목표 연봉을 실제 가능 근무시간으로 나눈 시간당 단가가 견적의 출발점입니다.",
      "세금은 간이과세자 vs 일반과세자 선택, 부가세 10%, 법인 전환 시 법인세 구조까지 미리 계산해 두면 연말에 놀랄 일이 없습니다.",
    ],
    keywords: ["사업자 계산기", "프리랜서 세금", "마진율", "인건비 계산", "부가세", "법인세"],
    sections: [
      {
        heading: "사업 수익 구조",
        links: [
          { label: "사업 마진율 계산", href: "/calc/business-margin-quick", desc: "매출·원가로 마진율 산출" },
          { label: "사업 자금 runway", href: "/calc/business-cashflow-runway", desc: "보유 자금으로 버티는 개월 수" },
          { label: "프리랜서 시간당 청구가", href: "/calc/hourly-billing-rate", desc: "목표 연봉 → 시간당 단가" },
          { label: "프리랜서 연 수입 시뮬", href: "/calc/freelancer-yearly-quick", desc: "월 수입 변동 → 연 평균" },
        ],
      },
      {
        heading: "직원·인건비",
        links: [
          { label: "직원 인건비 (회사 부담)", href: "/calc/employee-cost-quick", desc: "급여+4대보험+퇴직금 실부담" },
          { label: "연봉 실수령액 계산기", href: "/", desc: "직원 입장의 세후 월급" },
          { label: "퇴직금 계산기", href: "/tools/finance/severance", desc: "직원 퇴직금 적립 기준" },
        ],
      },
      {
        heading: "사업자 세금",
        links: [
          { label: "간이과세 vs 일반과세", href: "/calc/simple-vs-general-vat", desc: "매출별 부가세 부담 비교" },
          { label: "부가세 역산", href: "/calc/vat-reverse-quick", desc: "VAT 포함가 → 공급가 분리" },
          { label: "법인세 간편 계산", href: "/calc/corporate-tax-quick", desc: "과세표준 4단계 누진" },
          { label: "해외 직구 관세·부가세", href: "/calc/import-tax-quick", desc: "구매가+관세+VAT 총 세금" },
          { label: "프리랜서 종합소득세", href: "/tools/finance/freelance-tax", desc: "3.3% 원천징수·종소세 정산" },
          { label: "부업 순수입 계산", href: "/calc/side-business-net", desc: "필요경비·세금 차감 순수입" },
        ],
      },
      {
        heading: "더 알아보기",
        links: [
          { label: "종합소득세 계산기", href: "/income-tax-2026", desc: "8단계 누진세율 + 지방소득세" },
          { label: "금융 가이드", href: "/guides", desc: "사업·세금 심화 가이드" },
          { label: "절세 허브", href: "/hub/tax-saving", desc: "직장인·사업자 절세 전략" },
        ],
      },
    ],
  },
  {
    id: "daily-life",
    title: "생활비·건강·가족 계산기 모음 — 일상의 모든 숫자",
    tagline: "더치페이부터 양육비까지, 생활 속 계산을 3초 만에",
    intro: [
      "생활비 관리의 시작은 '보이지 않던 돈을 보이게 만드는 것'입니다. 매달 빠져나가는 구독료 합계, 전기·수도 요금, 주유비 — 항목별로 숫자를 확인하면 줄일 곳이 보입니다.",
      "건강도 숫자로 관리할 수 있습니다. BMI와 기초대사량(BMR)으로 내 몸의 기준선을 확인하고, 권장 칼로리·수분 섭취량·수면 주기로 일상 루틴을 설계해 보세요.",
      "결혼·출산·육아를 앞두고 있다면 평균 비용을 미리 아는 것이 재무 계획의 첫걸음입니다. 결혼 비용부터 자녀 양육비, 19년 교육비 누적까지 인생 이벤트별 비용을 확인하세요.",
    ],
    keywords: ["생활비 계산기", "더치페이", "구독료", "BMI 계산", "결혼 비용", "양육비 계산"],
    sections: [
      {
        heading: "모임·일상 계산",
        links: [
          { label: "더치페이", href: "/calc/split-bill", desc: "총액 ÷ 인원 1인당 금액" },
          { label: "배달비 1인당", href: "/calc/delivery-fee-split", desc: "주문금액+배달비 나누기" },
          { label: "팁 계산기", href: "/calc/tip-calculator", desc: "해외여행 팁 비율 계산" },
          { label: "할인율 계산", href: "/calc/discount-percent", desc: "원가·할인가로 할인율" },
          { label: "증감률 계산", href: "/calc/increase-decrease-percent", desc: "값 변화의 증감률 %" },
          { label: "X%의 N 계산", href: "/calc/percent-of", desc: "전체값의 X% 즉시 계산" },
          { label: "A는 B의 몇 %?", href: "/calc/what-percent", desc: "두 값의 비율 계산" },
        ],
      },
      {
        heading: "생활비 점검",
        links: [
          { label: "구독 월 비용 합산", href: "/calc/subscription-monthly", desc: "여러 구독료 월 합계" },
          { label: "전기료 추정", href: "/calc/electricity-bill", desc: "kWh 사용량별 요금" },
          { label: "수도료 추정", href: "/calc/water-bill", desc: "월 사용량 × 단가" },
          { label: "주유비 계산", href: "/calc/fuel-cost-trip", desc: "거리·연비·유가로 주유비" },
          { label: "환율 환산", href: "/calc/currency-converter", desc: "입력 환율로 원화 → USD 환산" },
          { label: "시차 계산기", href: "/calc/time-zone-converter", desc: "한국 시간 → 현지 시간" },
          { label: "길이 단위 변환", href: "/calc/unit-converter-length", desc: "m·km·마일 환산" },
        ],
      },
      {
        heading: "건강 숫자 관리",
        links: [
          { label: "BMI 비만도", href: "/calc/bmi-quick", desc: "체중·신장으로 비만도 판정" },
          { label: "기초대사량 (BMR)", href: "/calc/bmr-quick", desc: "Mifflin-St Jeor 공식" },
          { label: "일일 권장 칼로리", href: "/calc/daily-calorie-quick", desc: "BMR × 활동지수" },
          { label: "권장 물 섭취량", href: "/calc/water-intake-quick", desc: "체중 기준 하루 수분량" },
          { label: "수면 주기 계산", href: "/calc/sleep-cycle-quick", desc: "기상 시간별 취침 추천" },
        ],
      },
      {
        heading: "결혼·육아 비용",
        links: [
          { label: "결혼 평균 비용", href: "/calc/wedding-cost-quick", desc: "예식·예단·신혼집 합산" },
          { label: "자녀 양육비 1년차", href: "/calc/baby-yearly-cost", desc: "출산·기저귀·분유 합산" },
          { label: "교육비 19년 누적", href: "/calc/education-cost-cumulative", desc: "유치원~대학 누적 교육비" },
          { label: "어린이집 보육료", href: "/calc/childcare-fee", desc: "보육료 - 정부 지원금" },
          { label: "양육비 산정", href: "/calc/alimony-quick", desc: "자체 비율에 따른 참고 금액" },
          { label: "육아휴직 급여 계산기", href: "/parental-leave", desc: "월 급여별 육아휴직 수령액" },
        ],
      },
    ],
  },
];

export function getHubById(id: string): Hub | undefined {
  return hubs.find((h) => h.id === id);
}

export function getAllHubIds(): string[] {
  return hubs.map((h) => h.id);
}
