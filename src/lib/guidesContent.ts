// src/lib/guidesContent.ts
//
// 가이드 "본문 포함 정본" — 30여 개 본문 모듈을 모두 import 해 guides(본문 포함)
// 배열을 만든다 (2026-08-26 Phase 4: 구 guidesData.ts 에서 물리 분리).
// ★이 모듈을 import 하면 본문 전체(~1.5MB)가 해당 청크에 실린다 —
//   본문이 필요한 서버 소비처(상세 페이지·rss.xml·sitemap·relatedGuides·
//   gen-* 빌드 스크립트)에서만 import 할 것.
// 목록·홈·검색 등 카드 메타만 필요한 곳은 guidesData.ts(koGuideCards 등)를 사용.
// 카드 메타 산출물(guidesMeta.generated.ts)은 scripts/gen-guides-meta.ts 가
// 이 모듈에서 추출한다 — 가이드 추가·수정은 여기(정본)에만 하면 된다.
import type { Guide, GuideLang } from "./guidesData";

import { taxDeepdiveGuides } from "@/lib/guides/tax-deepdive";
import { negotiationGuides } from "@/lib/guides/negotiation-deepdive";
import { financeGuides } from "@/lib/guides/finance-deepdive";
import { companyRealEstateGuides } from "@/lib/guides/company-realestate-deepdive";
import { lifecycleGuides } from "@/lib/guides/lifecycle-deepdive";
import { insuranceInvestmentGuides } from "@/lib/guides/insurance-investment-deepdive";
import { stockDeepdiveGuides } from "@/lib/guides/stock-deepdive";
import { stockDeepdiveGuidesEn } from "@/lib/guides/stock-deepdive-en";
import { semiconductorDeepdiveGuides } from "@/lib/guides/semiconductor-deepdive";
import { season2026Guides } from "@/lib/guides/2026-season-deepdive";
import { bonusDeepdiveGuides } from "@/lib/guides/bonus-deepdive";
import { hotKeywordsGuides } from "@/lib/guides/hot-keywords-deepdive";
import { hotKeywordsGuidesEn } from "@/lib/guides/hot-keywords-deepdive-en";
import { hotNewsMay2026 } from "@/lib/guides/hot-news-2026-may";
import { hotNewsExtended } from "@/lib/guides/hot-news-2026-extended";
import { hotNewsDeepDive } from "@/lib/guides/hot-news-2026-deep-dive";
import { hotBonusTaxComplete } from "@/lib/guides/hot-bonus-tax-complete";
import { autumn2026Guides } from "@/lib/guides/autumn-2026-season";
import { companySalaryDeepdive2026 } from "@/lib/guides/company-salary-deepdive-2026";
import { jobSalaryDeepdive2026 } from "@/lib/guides/job-salary-deepdive-2026";
import { financeRpm2026Guides } from "@/lib/guides/finance-rpm-2026";
import { semiconductorBonusNews202609Guides } from "@/lib/guides/semiconductor-bonus-news-2026-09";
import { semiconductorBonusNews202610Guides } from "@/lib/guides/semiconductor-bonus-news-2026-10";
import { legacyRewrite1 } from "@/lib/guides/legacy-rewrite-1";
import { legacyRewrite2 } from "@/lib/guides/legacy-rewrite-2";
import { legacyRewrite3 } from "@/lib/guides/legacy-rewrite-3";
import { legacyRewrite4 } from "@/lib/guides/legacy-rewrite-4";
import { legacyRewrite5 } from "@/lib/guides/legacy-rewrite-5";
import { legacyRewrite6 } from "@/lib/guides/legacy-rewrite-6";
import { legacyRewrite7 } from "@/lib/guides/legacy-rewrite-7";
import { legacyRewrite8 } from "@/lib/guides/legacy-rewrite-8";
import { legacyRewrite9 } from "@/lib/guides/legacy-rewrite-9";
import { legacyRewrite10 } from "@/lib/guides/legacy-rewrite-10";
import { trendBriefGuides } from "@/lib/guides/trend-briefs";
// 검색 전용 설명(META-07 2차)의 최저임금·구직급여 금액은 정본 상수에서 (verify:tax 감시 리터럴을 이 파일에 쓰지 않는다)
import { MINIMUM_WAGE_2026, MINIMUM_WAGE_2027 } from "@/config/minimumWage";
import { UNEMPLOYMENT_BENEFIT_2026, UNEMPLOYMENT_BENEFIT_2027, unemploymentDailyLowerBound } from "@/config/unemploymentBenefit";
import { GRADE_PAY_2024, JOBKOREA_COMPANY_PAY, OCCUPATION_PAY_2025 } from "@/data/payStats2026";
import { formatManwonKorean } from "@/lib/manwonFormat";

// 레거시 rawGuides 50편의 고유 본문 (2026-08-15 재작성 — 전편 출처 검증).
// (구 generateExpertContent 템플릿 본문을 대체 — 템플릿은 2026-08 점검에서 제거됨)
const legacyRewriteContent: Record<string, string> = {
  ...legacyRewrite1,
  ...legacyRewrite2,
  ...legacyRewrite3,
  ...legacyRewrite4,
  ...legacyRewrite5,
  ...legacyRewrite6,
  ...legacyRewrite7,
  ...legacyRewrite8,
  ...legacyRewrite9,
  ...legacyRewrite10,
};

// 레거시 50편 가이드 메타 (본문은 legacyRewriteContent 에서 주입)
const rawGuides = [
 // --- 연봉 (Salary) : 10 items ---
 {
 slug: "salary-guide-2026",
 title: "2027년 연봉 실수령액표: 연봉별 세후",
 description: "연봉 1억이면 월 얼마? 2027년 세율과 4대보험 요율을 반영한 구간별 실수령액 총정리!",
 category: "연봉",
 tags: ["연봉", "실수령액", "2027년", "월급"],
 level: "초급",
 // 2026-11-01은 미래 날짜 오기(誤記)였음 — JSON-LD·sitemap·화면 표시일이 전부
 // 미래로 나가 신뢰 신호를 깎아 실제 갱신일로 정정 (2026-07-06 감사)
 publishedDate: "2026-07-06",
 // 실수령액표를 간이세액표 기준 엔진으로 재산출 (2026-09-25 A17)
 modifiedDate: "2026-09-25",
 views: 150234,
 },
 {
 slug: "salary-negotiation-secret",
 title: "연봉 동결·삭감, 어디까지 되고 언제 안 되나",
 description: "동결은 불법이 아닙니다. 계약한 연봉을 깎으려면 본인 동의가 있어야 하는 것이 원칙입니다.",
 category: "연봉",
 tags: ["연봉협상", "커리어", "처우협의"],
 level: "중급",
 publishedDate: "2025-10-28",
 views: 98500,
 },
 {
 slug: "nekarakubae-salary-truth",
 title: "네카라쿠배 개발자 초봉 1억의 진실 💻",
 description: "소문난 IT 대기업 연봉, 과연 진짜일까? 계약 연봉부터 사이닝 보너스, 스톡옵션(RSU)까지 낱낱이 파헤칩니다.",
 category: "연봉",
 tags: ["개발자", "IT", "네카라쿠배", "스톡옵션"],
 level: "중급",
 publishedDate: "2025-10-15",
 views: 120000,
 },
 {
 slug: "minimum-wage-2026",
 title: "2027년 최저임금 확정! 내 월급은 얼마나 오를까?",
 description: "최저임금 인상이 내 연봉에 미치는 영향 분석. 주휴수당 포함 시급과 월급 환산액까지 한눈에 확인하세요.",
 category: "연봉",
 tags: ["최저임금", "2027년", "급여인상"],
 level: "초급",
 publishedDate: "2025-11-10",
 views: 85000,
 },
 {
 slug: "severance-pay-guide",
 title: "퇴직금, 퇴직연금(DC/DB) 완벽 가이드: 나갈 때 챙겨야 할 돈 💰",
 description: "퇴직금 계산법부터 IRP 계좌 이전, 세금 절약 팁까지. 회사를 떠날 때 1원도 손해 보지 않는 방법.",
 category: "연봉",
 tags: ["퇴직금", "퇴직연금", "IRP"],
 level: "중급",
 publishedDate: "2025-09-20",
 views: 76000,
 },
 {
 slug: "overtime-pay-calculation",
 title: "야근수당, 주말수당 계산법: '포괄임금제'의 함정 탈출하기 🌙",
 description: "내 야근비가 0원? 포괄임금제의 진실과 통상임금 계산법, 그리고 정당한 수당을 요구하는 법.",
 category: "연봉",
 tags: ["수당", "포괄임금제", "야근"],
 level: "중급",
 publishedDate: "2025-08-15",
 views: 64000,
 },
 {
 slug: "annual-leave-allowance",
 title: "연차수당 계산기: 안 쓴 연차, 돈으로 받으면 얼마? 🏖️",
 description: "연차 사용 촉진 제도와 미사용 연차 수당 계산법. 휴가 대신 돈으로 받는 게 이득일까?",
 category: "연봉",
 tags: ["연차", "수당", "휴가"],
 level: "초급",
 publishedDate: "2025-11-05",
 views: 55000,
 },
 {
 slug: "bonus-tax-rate",
 title: "상여금 세금 폭탄? 보너스 실수령액 미리 계산하기 🎁",
 description: "기분 좋은 성과급, 세금 떼고 나면 허무하다? 상여금에 적용되는 세율과 절세 전략.",
 category: "연봉",
 tags: ["상여금", "보너스", "세금"],
 level: "중급",
 publishedDate: "2025-01-10",
 // 예시의 계산 기준(비과세 식대 월 20만원)을 명시 — 수치는 간이세액표 엔진으로 재확인 (2026-09-25 A17)
 modifiedDate: "2026-09-25",
 views: 92000,
 },
 {
 slug: "nurse-salary",
 title: "간호사 연봉 2026: 신규·5년차·수간호사 월급 실수령액 표 💉",
 description: "간호사 평균 연봉과 신규 초봉, 5년차·10년차·수간호사 월급을 한눈에. 대학병원 3교대 나이트·오프 수당을 포함한 '진짜' 실수령액을 2026년 기준으로 정리했습니다.",
 category: "연봉",
 tags: ["간호사 연봉", "수간호사", "간호사 5년차", "간호사 월급", "3교대", "대학병원"],
 level: "중급",
 publishedDate: "2025-11-15",
 // 실수령액 표·명세서 예시·보강 섹션을 간이세액표 기준 엔진으로 재산출 (2026-09-25 A17)
 modifiedDate: "2026-09-25",
 views: 185000,
 },
 {
 slug: "salary-peak-system",
 title: "임금피크제란? 정년 연장과 월급 삭감의 딜레마 📉",
 description: "임금피크제 적용 대상과 감액률, 그리고 이에 대응하는 직장인의 생존 전략.",
 category: "연봉",
 tags: ["임금피크제", "정년", "노후"],
 level: "고급",
 publishedDate: "2025-06-30",
 // 감액률 시나리오 표를 간이세액표 기준 엔진으로 재산출 (2026-09-25 A17)
 modifiedDate: "2026-09-25",
 views: 32000,
 },

 // --- 세금 (Tax) : 10 items ---
 {
 slug: "year-end-tax-2026",
 // 2026-12-26 1월에 찾는 글로 다시 씀 — 한도표가 맨 앞, 그다음 1월에 할 일과 간소화에 빠진 서류(본문은 legacy-rewrite-3.ts).
 title: "2026년 귀속 연말정산 공제 한도표와 1월에 할 일",
 description: "항목별 공제 한도와 공제율, 1월에 할 일, 간소화에 빠진 서류를 정리했습니다.",
 category: "세금",
 tags: ["연말정산", "환급", "절세"],
 level: "초급",
 publishedDate: "2025-12-01",
    modifiedDate: "2026-10-03",
 views: 200000,
 },
 {
 slug: "comprehensive-income-tax",
 title: "N잡러 필수! 5월 종합소득세 신고 A to Z 🚨",
 description: "유튜버, 배달, 스마트스토어... 부수입이 있다면 필수! 가산세 피하고 절세하는 신고 노하우.",
 category: "세금",
 tags: ["종합소득세", "N잡", "프리랜서"],
 level: "중급",
 publishedDate: "2025-04-20",
 views: 110000,
 },
 {
 slug: "gift-tax-exemption",
 title: "자녀에게 1억 증여해도 세금 0원? 증여세 면제 한도 총정리 🎁",
 description: "10년 주기 증여 플랜으로 상속세까지 아끼는 부자들의 절세 시크릿.",
 category: "세금",
 tags: ["증여세", "상속세", "절세"],
 level: "고급",
 publishedDate: "2025-03-15", modifiedDate: "2026-10-03",
 views: 89000,
 },
 {
 slug: "capital-gains-tax-stock",
 title: "해외주식 양도소득세: 250만원 공제와 절세 매도 타이밍 🇺🇸",
 description: "서학개미 필독! 테슬라, 엔비디아 수익 실현 전 꼭 알아야 할 세금 계산법.",
 category: "세금",
 tags: ["해외주식", "양도세", "주식"],
 level: "중급",
 publishedDate: "2025-11-20",
 views: 75000,
 },
 { slug: "monthly-rent-tax-credit", title: "월세 세액공제: 집주인 동의 없이 신청하기 🏠", description: "낸 월세의 최대 17%를 돌려받는 효자 공제 항목. 신청 방법과 필수 서류.", category: "세금", tags: ["월세", "세액공제", "연말정산"], level: "초급", publishedDate: "2025-11-15", views: 60000 },
 { slug: "cash-receipt-guide", title: "현금영수증: 연말정산의 숨은 1인치 🧾", description: "소득공제율 30%, 신용카드보다 2배 높은 혜택 챙기기. 발급 거부 시 대처법까지.", category: "세금", tags: ["현금영수증", "소득공제", "절세"], level: "초급", publishedDate: "2025-10-05", views: 45000 },
 { slug: "car-tax-annual-payment", title: "자동차세 연납 신청: 1월에 5% 공제", description: "1월에 미리 내면 세금이 줄어든다? 위택스 신청 방법과 카드 무이자 할부 팁.", category: "세금", tags: ["자동차세", "연납", "절세"], level: "초급", publishedDate: "2025-01-05", views: 52000 },
 { slug: "real-estate-tax-comprehensive", title: "종합부동산세: 1주택자 공제 한도 상향 🏘️", description: "부자세? 이제는 중산층도 알아야 할 종부세 계산 구조와 절세 전략.", category: "세금", tags: ["종부세", "부동산", "세금"], level: "고급", publishedDate: "2025-11-25", views: 38000 },
 { slug: "financial-income-tax", title: "금융소득 종합과세: 이자만 2천만원? 💰", description: "예금 이자와 배당금 합계 2천만원 초과 시 세금 폭탄 피하기.", category: "세금", tags: ["금융소득", "이자", "배당"], level: "고급", publishedDate: "2025-05-10", views: 29000 },
 { slug: "donation-tax-credit", title: "기부금 세액공제: 기부하고 세금 환급 ❤️", description: "기부금 공제율·한도 정리. 환급 전 남은 세액을 확인하세요.", category: "세금", tags: ["기부금", "세액공제", "환급"], level: "초급", publishedDate: "2025-12-10", views: 41000 },

 // --- 투자 (Investment) : 10 items ---
 {
 slug: "isa-account-guide",
 title: "만능통장 ISA: 3년 만기 활용 1억 로드맵 💎",
 description: "비과세 혜택 끝판왕 ISA 계좌 활용법. 중개형 vs 신탁형 비교부터 추천 포트폴리오까지.",
 category: "투자",
 tags: ["ISA", "비과세", "목돈마련"],
 level: "초급",
 publishedDate: "2025-02-10", modifiedDate: "2026-10-03",
 views: 130000,
 },
 {
 slug: "etf-investment-starter",
 title: "주식 초보를 위한 ETF 투자 가이드: 워렌 버핏도 추천했다 📊",
 description: "개별 종목 분석 없이 시장 전체에 투자하는 법. S&P500, 나스닥100 적립식 투자의 기적.",
 category: "투자",
 tags: ["ETF", "주식초보", "적립식투자"],
 level: "초급",
 publishedDate: "2025-01-05",
 views: 95000,
 },
 { slug: "bitcoin-halving-strategy", title: "비트코인 반감기 투자 전략: 4년의 사이클 🪙", description: "4년마다 오는 기회, 반감기 사이클 분석과 매수 적기.", category: "투자", tags: ["비트코인", "가상화폐", "반감기"], level: "고급", publishedDate: "2025-03-20", views: 110000 },
 { slug: "us-treasury-bond", title: "미국 국채 투자: 안전자산의 매력 🇺🇸", description: "금리 변동 시기, 채권으로 시세차익과 이자 두 마리 토끼 잡기.", category: "투자", tags: ["채권", "미국국채", "안전자산"], level: "중급", publishedDate: "2025-06-15",
    modifiedDate: "2026-10-03", views: 67000 },
 { slug: "gold-investment-methods", title: "금 투자 방법: 골드바 vs KRX 금시장 🥇", description: "전쟁과 인플레를 이기는 불변의 자산, 금 싸게 사는 법.", category: "투자", tags: ["금", "원자재", "안전자산"], level: "초급", publishedDate: "2025-08-20", views: 54000 },
 { slug: "dollar-investment", title: "달러 환테크: 환율 변동성 활용하기 💵", description: "엔저, 강달러 시대의 똑똑한 외화 투자 전략.", category: "투자", tags: ["달러", "환테크", "환율"], level: "중급", publishedDate: "2025-09-05", views: 49000 },
 { slug: "reits-investment", title: "리츠(REITs): 커피 한 잔 값으로 건물주 되기 🏢", description: "소액으로 강남 빌딩에 투자하고 매달 월세 배당 받는 법.", category: "투자", tags: ["리츠", "부동산", "배당주"], level: "중급", publishedDate: "2025-04-10",
    modifiedDate: "2026-10-03", views: 62000 },
 { slug: "ipo-strategy", title: "공모주 청약: 따상 노리는 실전 팁 📈", description: "균등배정 vs 비례배정, 마이너스 통장 써도 이득일까?", category: "투자", tags: ["공모주", "청약", "주식"], level: "초급", publishedDate: "2025-02-25", views: 88000 },
 { slug: "robo-advisor", title: "로보어드바이저: AI에게 내 돈 맡겨도 될까? 🤖", description: "핀트, 파운트 등 AI 투자 서비스 수익률 비교 분석.", category: "투자", tags: ["AI투자", "로보어드바이저", "핀테크"], level: "초급", publishedDate: "2025-07-15", views: 43000 },
 { slug: "pension-savings-fund", title: "연금저축펀드 vs IRP: 나에게 맞는 계좌는? 👴", description: "세액공제 한도와 운용 가능 상품 차이점 완벽 정리.", category: "투자", tags: ["연금저축", "IRP", "노후준비"], level: "중급", publishedDate: "2025-11-30", modifiedDate: "2026-10-03", views: 71000 },

 // --- 부동산 (Real Estate) : 8 items ---
 {
 slug: "jeonse-scam-prevention",
 title: "전세사기 예방 가이드: 내 보증금 지키는 7가지 체크리스트 🏠",
 description: "등기부등본 보는 법부터 전세보증보험 가입까지. 깡통전세 피하는 안전 장치 완벽 분석.",
 category: "부동산",
 tags: ["전세", "부동산", "사기예방"],
 level: "초급",
 publishedDate: "2025-08-01",
 views: 160000,
 },
 {
 slug: "first-home-buyer-loan",
 title: "생애최초 주택구입 대출 2026 — 디딤돌·보금자리론 조건과 한도",
 description: "생애최초 주택구입 대출의 소득·주택 조건과 디딤돌·보금자리론 한도를 비교합니다. 지역별 LTV, 신청 시점의 금리 확인 방법과 월 상환액 계산을 안내합니다.",
 category: "부동산",
 tags: ["대출", "내집마련", "청약"],
 level: "중급",
 publishedDate: "2025-09-10",
 modifiedDate: "2026-09-19",
 views: 145000,
 },
 { slug: "subscription-account-tips", title: "청약 통장: 1순위 조건 만들기 🏗️", description: "납입 인정 금액 상향! 당첨 확률 높이는 청약 통장 관리법.", category: "부동산", tags: ["청약", "아파트", "분양"], level: "초급", publishedDate: "2025-04-05", views: 98000 },
 { slug: "reconstruction-redevelopment", title: "재건축 vs 재개발: 투자의 차이점 🚧", description: "헌 집 줄게 새 집 다오, 정비사업 단계별 투자 포인트.", category: "부동산", tags: ["재건축", "재개발", "투자"], level: "고급", publishedDate: "2025-10-20", views: 56000 },
 { slug: "officetel-investment", title: "오피스텔 투자: 주택수 포함 여부 확인 🏢", description: "취득세 중과 피하고 월세 수익 내는 오피스텔 투자법.", category: "부동산", tags: ["오피스텔", "월세", "투자"], level: "중급", publishedDate: "2025-06-25", views: 42000 },
 { slug: "happy-housing-qualifications", title: "행복주택 입주 자격: 대학생, 사회초년생 🏘️", description: "시세의 60% 수준! 청년들을 위한 공공임대주택 활용법.", category: "부동산", tags: ["행복주택", "임대주택", "청년"], level: "초급", publishedDate: "2025-03-01", views: 81000 },
 { slug: "youth-housing-station", title: "역세권 청년주택: 서울 역세권에 내 집? 🚇", description: "교통 편리한 곳에 저렴하게 사는 법, 입주 자격 총정리.", category: "부동산", tags: ["청년주택", "서울", "역세권"], level: "초급", publishedDate: "2025-05-15", views: 77000 },
 { slug: "gap-investment-risk", title: "갭투자: 전세 끼고 아파트 사기 📉", description: "소액으로 아파트 매수? 깡통전세 리스크 관리와 갭투자 원칙.", category: "부동산", tags: ["갭투자", "아파트", "투자"], level: "고급", publishedDate: "2025-11-10", views: 65000 },

 // --- 커리어 (Career) : 7 items ---
 {
 slug: "resume-writing-tips",
 title: "광탈을 부르는 이력서 vs 합격을 부르는 이력서 📝",
 description: "인사담당자가 뽑고 싶게 만드는 경력기술서 작성법. 성과를 숫자로 증명하라!",
 category: "커리어",
 tags: ["이력서", "취업", "이직"],
 level: "초급",
 publishedDate: "2025-06-15",
 views: 88000,
 },
 {
 slug: "linkedin-networking",
 title: "링크드인으로 해외 취업 제안 받는 프로필 세팅법 🌏",
 description: "글로벌 헤드헌터들이 검색하는 키워드는 따로 있다? 영문 이력서 없이 기회를 잡는 퍼스널 브랜딩.",
 category: "커리어",
 tags: ["링크드인", "해외취업", "네트워킹"],
 level: "고급",
 publishedDate: "2025-07-01",
 views: 72000,
 },
 { slug: "burnout-syndrome", title: "번아웃 증후군: 직장인 마음 챙김 🤯", description: "일이 재미없고 무기력하다면? 번아웃 자가진단과 극복법.", category: "커리어", tags: ["번아웃", "멘탈관리", "직장생활"], level: "초급", publishedDate: "2025-09-30", views: 46000 },
 { slug: "side-project-income", title: "사이드 프로젝트: 월급 외 수익 파이프라인 🚀", description: "퇴근 후 2시간, 내 재능으로 부수입 만드는 현실적 방법.", category: "커리어", tags: ["부업", "사이드프로젝트", "N잡"], level: "중급", publishedDate: "2025-08-10", views: 59000 },
 { slug: "remote-work-tools", title: "재택근무 효율 높이는 툴 추천 💻", description: "노션, 슬랙, 줌... 프로 일잘러들의 생산성 도구 모음.", category: "커리어", tags: ["재택근무", "생산성", "툴"], level: "초급", publishedDate: "2025-04-25", views: 35000 },
 { slug: "interview-questions-100", title: "면접 예상 질문 리스트 100 🎤", description: "자기소개부터 마지막 할 말까지, 면접관을 사로잡는 답변.", category: "커리어", tags: ["면접", "취업", "이직"], level: "중급", publishedDate: "2025-02-15", views: 91000 },
 { slug: "mbti-work-style", title: "MBTI별 업무 스타일과 추천 직무 🧠", description: "나는 계획형 J일까 즉흥형 P일까? 성향에 맞는 일 찾기.", category: "커리어", tags: ["MBTI", "적성", "직무"], level: "초급", publishedDate: "2025-01-20", views: 105000 },

 // --- 기초 (Basics) : 5 items ---
 {
 slug: "credit-score-management",
 title: "신용점수 900점 넘기기: 대출 금리가 달라지는 신용 관리법 💳",
 description: "신용카드 사용법부터 연체 관리까지. 떨어지긴 쉬워도 올리긴 어려운 신용점수 심폐소생술.",
 category: "기초",
 tags: ["신용점수", "대출", "금융상식"],
 level: "초급",
 publishedDate: "2025-05-05",
 views: 60000,
 },
 { slug: "economic-freedom-fire", title: "경제적 자유(FIRE): 4%의 법칙 🔥", description: "얼마가 있어야 은퇴할까? 파이어족의 자산 인출 전략.", category: "기초", tags: ["파이어족", "은퇴", "재무설계"], level: "고급", publishedDate: "2025-12-20", views: 78000 },
 { slug: "rule-of-72", title: "72의 법칙: 자산이 2배 되는 시간 ⏳", description: "복리의 마법을 암산하는 공식. 수익률 10%면 7.2년 걸린다.", category: "기초", tags: ["복리", "투자상식", "수학"], level: "초급", publishedDate: "2025-03-10", views: 41000 },
 { slug: "split-accounts", title: "통장 쪼개기: 월급 관리의 기본 🏦", description: "급여, 소비, 비상금, 투자. 4개의 통장으로 돈의 흐름 잡기.", category: "기초", tags: ["재테크", "월급관리", "저축"], level: "초급", publishedDate: "2025-01-15", views: 85000 },
 { slug: "household-ledger-tips", title: "가계부 작성 팁: 뱅크샐러드 vs 엑셀 📒", description: "작심삼일 가계부는 그만! 자동으로 기록하고 소비 분석하기.", category: "기초", tags: ["가계부", "절약", "앱추천"], level: "초급", publishedDate: "2025-02-01", views: 53000 },
];

// 모든 raw 가이드 통합 (legacy + 신규 unique 본문)
const allRawGuides = [
 ...rawGuides,
 ...taxDeepdiveGuides,
 ...negotiationGuides,
 ...financeGuides,
 ...companyRealEstateGuides,
 ...lifecycleGuides,
 ...insuranceInvestmentGuides,
 ...stockDeepdiveGuides,
 ...stockDeepdiveGuidesEn,
 ...semiconductorDeepdiveGuides,
 ...season2026Guides,
 ...hotKeywordsGuides,
 // GSC 404 복구(7차): /en/guides/* 5개 영문 가이드 (loan-types/health-insurance/four-major-insurance/year-end-tax/earned-income-credit)
 ...hotKeywordsGuidesEn,
 // 10차 점검 — 삼성 임금협상 현황 + 금융 핫이슈 30개 (SEO 폭발 노림)
 ...hotNewsMay2026,
 // 11차 — 청년·신혼/부동산 심화/직장인 세부 절세/투자 재테크/직업 이직 5개 카테고리 50편
 ...hotNewsExtended,
 // 12차 — 세금 심화/건강 의료/자산 노후/법률 실용/2026 정책 5개 카테고리 50편 (누적 131편)
 ...hotNewsDeepDive,
 // 13차 — 성과급 종류·소득세·4대보험·절세 심화·시점 실전 5개 영역 50편 (누적 181편)
 ...hotBonusTaxComplete,
 // 14차 — 성과급 시의성 종합(2026 실제 지급액 + 통상임금 대법 판결 + 세금/4대보험 + 계산기 연결)
 ...bonusDeepdiveGuides,
 // 15차 (2026-08-09) — 게시글 17편: 가을 시즌 4(추석 상여·미리보기·OPI/PS 전망) +
 // GSC 30~60위 확인 키워드 저격 10(회사 5·직업 5) + 고RPM 금융 3. 전부 출처 검증 콘텐츠.
 ...autumn2026Guides,
 ...companySalaryDeepdive2026,
 ...jobSalaryDeepdive2026,
 ...financeRpm2026Guides,
 // 17차 (2026-10-09) — 삼성전자 DS 특별성과급 세부안 소식 1편(10/7 언론 보도·10/8 3분기 잠정실적, 공개 출처만).
 // 기존 쪽 자동 목록에는 guideReleaseHoldback.ts 로 넣지 않는다(광고 위 높이 불변).
 ...semiconductorBonusNews202610Guides,
 // 16차 (2026-09-03) — 삼성전자·SK하이닉스 성과급 뉴스 5편.
 // SK하이닉스 8/25 총투표 부결 이후 재협상 국면(9/2 소통행사까지)과
 // 삼성전자 8/21 이사회 임직원 보상용 자사주 15조 매입 의결이 축.
 // 확정/보도/전망을 본문에서 구분 표기 — 전망은 "확정 아님" 명시.
 ...semiconductorBonusNews202609Guides,
 ...trendBriefGuides,
];

// META-07 2차(2026-11-15 SEASONC) 금액이 든 검색 설명 — 정본 상수에서 만든다. 맵 값에 템플릿 리터럴을 직접 두면
// guideSpec 의 원본 소스 탐색기가 슬러그 뒤 백틱을 본문 레코드로 오인한다(legacy-rewrite 레코드와 같은 꼴).
const wonKo = (n: number) => n.toLocaleString("ko-KR");
const META_MINIMUM_WAGE_2026 = `2027년 최저임금은 시급 ${wonKo(MINIMUM_WAGE_2027.hourly)}원, 주휴 포함 월 ${wonKo(MINIMUM_WAGE_2027.monthly)}원입니다. 2026년은 시급 ${wonKo(MINIMUM_WAGE_2026.hourly)}원(월 ${wonKo(MINIMUM_WAGE_2026.monthly)}원)이었습니다. 산입범위·수습 감액·미달 시 대응을 정리했습니다.`;
const META_MINIMUM_WAGE_IMPACT_2026 = `내 월급이 최저임금 미달인지는 월급을 209시간으로 나눠 2027년 시급 ${wonKo(MINIMUM_WAGE_2027.hourly)}원과 비교하면 됩니다. 2026년 12월까지 일한 몫은 ${wonKo(MINIMUM_WAGE_2026.hourly)}원이 기준이며, 미달 시 차액 청구 방법을 정리했습니다.`;
const META_UNEMPLOYMENT_2026 = `실업급여는 하루(8시간) 2026년 이직자 ${wonKo(unemploymentDailyLowerBound())}~${wonKo(UNEMPLOYMENT_BENEFIT_2026.DAILY_UPPER)}원, 2027년 이직자 ${wonKo(unemploymentDailyLowerBound(8, MINIMUM_WAGE_2027))}~${wonKo(UNEMPLOYMENT_BENEFIT_2027.DAILY_UPPER)}원입니다. 가입기간·나이별 120~270일 수급 기간, 자진퇴사 인정 사유, 고용24 신청 절차입니다.`;
// 2026-12-26 연봉 통계 세 편 — 금액은 표와 같은 정본(src/data/payStats2026.ts)에서 온다. 화면 요약(description)은 카드 줄 수 때문에 더 짧다.
const [GRADE_1, GRADE_2, GRADE_3, GRADE_4] = GRADE_PAY_2024.office.map(([mean]) => formatManwonKorean(mean));
const META_PAY_BY_SIZE = `대기업 평균 연봉은 ${formatManwonKorean(JOBKOREA_COMPANY_PAY.big.mean)}, 중견기업 ${formatManwonKorean(JOBKOREA_COMPANY_PAY.mid.mean)}, 중소기업 ${formatManwonKorean(JOBKOREA_COMPANY_PAY.small.mean)}입니다(잡코리아 2026년 11월). 정부 통계의 월급을 나이별, 근속별, 직원 수별로 나누고 세후 월급을 함께 적었습니다.`;
const META_PAY_BY_GRADE = `사무직 평균 연봉은 사원급 ${GRADE_1}, 대리급 ${GRADE_2}, 과장·차장급 ${GRADE_3}, 부장급 ${GRADE_4}으로 추정됩니다(고용노동부 2024년). 대기업·중소기업·은행의 직급별 연봉과 임원 보수도 있습니다.`;
const META_PAY_BY_WORK = `2025년 평균 연봉은 사무직 ${formatManwonKorean(OCCUPATION_PAY_2025[1][1])}, 생산직 ${formatManwonKorean(OCCUPATION_PAY_2025[2][1])}입니다(고용노동부). 고졸·전문대졸 생산직과 사무직 비교, 경력별 연봉, 대기업 생산직 공시 금액과 초봉, 세후 월급을 정리했습니다.`;

// 검색 결과(meta description) 전용 설명 — META-07 (2026-09-25 감사).
// 설명이 50자 미만이던 39편만 80~120자로 보강한다: 검색 구절로 시작, 구체 수치 1개, 이모지 없음.
// ★화면의 TL;DR·카드·RSS 는 기존 description 을 그대로 쓴다 — 본문 광고(GuideMidAd) 위 높이를
//   바꾸지 않기 위해 이 값은 guides/[slug] generateMetadata 에서만 쓰인다.
// 수치는 각 글 본문(2026-08-15 재작성·출처 검증분)과 공식 출처로 재확인한 것만 사용.
const guideMetaDescriptions: Record<string, string> = {
 "dollar-investment": "달러 환테크 방법 4가지 비교 — 외화예금·증권사 달러 RP는 환차익 비과세, 국내상장 달러 ETF는 매매차익 15.4% 과세입니다. 환전 스프레드·우대율과 초보 실수를 정리했습니다.",
 "pension-savings-fund": "연금저축펀드 vs IRP 차이 — 세액공제 한도는 연금저축 600만원, IRP 합산 900만원이고 최대 148만5천원이 환급됩니다. 중도 인출 규칙과 담을 수 있는 상품까지 표로 비교합니다.",
 "officetel-investment": "오피스텔 투자 세금 — 취득세는 용도와 관계없이 4.6%지만, 주거용으로 쓰면 다른 주택을 살 때 주택 수에 포함될 수 있습니다. 소형 신축 특례와 월세 수익률 계산법을 정리했습니다.",
 "economic-freedom-fire": "경제적 자유(FIRE) 목표 자산은 연간 생활비의 25배(4% 법칙)입니다. 월 250만원이면 7억 5천만원. 4% 법칙의 출처와 한국에 적용할 때의 보정, 보수적 3% 기준까지 계산합니다.",
 "bitcoin-halving-strategy": "비트코인 반감기는 21만 블록(약 4년)마다 채굴 보상이 절반이 되는 이벤트로, 현재 블록 보상은 3.125BTC입니다. 네 차례 사이클 기록과 과거 패턴의 한계를 정리했습니다.",
 "ipo-strategy": "공모주 청약 전략 — 2023년 6월부터 상장 첫날 가격 범위가 공모가의 60~400%로 바뀌었습니다. 균등·비례배정 구조와 청약 전 지표 3가지, 마이너스통장 증거금 손익 계산법을 정리했습니다.",
 "robo-advisor": "로보어드바이저 수익률은 광고가 아니라 코스콤 RA 테스트베드 공시로 같은 위험등급끼리 비교해야 합니다. 핀트·파운트 등 서비스의 작동 원리와 맡기기 전 체크리스트를 정리했습니다.",
 "burnout-syndrome": "번아웃 증후군 자가진단 — WHO가 2019년 ICD-11에 직업적 현상으로 등재한 번아웃은 탈진·냉소·효능감 저하 3가지 축으로 봅니다. 축별 신호와 단계별 회복 전략을 정리했습니다.",
 "gold-investment-methods": "금 투자 방법 5가지를 비용으로 비교합니다. 골드바는 부가세 10%를 얹고 사지만 KRX 금시장은 증권 계좌에서 1g 단위로 거래됩니다. 금통장·금 ETF·해외 금 ETF 세금 차이도 정리했습니다.",
 "reits-investment": "리츠(REITs) 투자 가이드 — 위탁관리 리츠는 이익의 90% 이상을 배당해야 해 소액으로 임대료 배당을 받습니다. 배당소득세 15.4% 구조와 배당수익률에 속지 않는 종목 선택법을 정리했습니다.",
 "reconstruction-redevelopment": "재건축 vs 재개발 차이 — 대상 주택, 재건축진단, 조합원 자격, 지위 양도 제한이 다릅니다. 정비구역 지정부터 입주까지 7단계별 투자 포인트와 최근 바뀐 규제를 정리했습니다.",
 "happy-housing-qualifications": "행복주택 입주 자격 — 임대료는 주변 시세의 60~80% 수준이고 대학생·청년·신혼부부 등 계층별로 소득·자산 기준이 다릅니다. 2026년 기준 계층별 요건과 신청 전 확인할 점을 정리했습니다.",
 "youth-housing-station": "역세권 청년주택(청년안심주택) 입주 자격 — 만 19~39세 무주택 청년이 대상이고 민간임대 일반공급 임대료는 시세의 약 85%입니다. 공공·민간임대 차이와 2026년 소득 기준을 정리했습니다.",
 "interview-questions-100": "면접 예상 질문 100개를 10개 유형으로 묶어 유형별 답변 뼈대를 정리했습니다. 두괄식·STAR 답변 프레임과 면접관이 평가하는 3가지(능력·동기·적합성)까지 한 번에 준비하세요.",
 "side-project-income": "사이드 프로젝트로 월급 외 수입 만들기 — 퇴근 후 2시간 안에서 시간형·콘텐츠형·자산형·판매형 4가지 파이프라인을 비교하고, 겸업 규정과 부업 소득 세금 신고까지 정리했습니다.",
 "remote-work-tools": "재택근무 툴 추천 — 메신저·화상회의·문서·작업 관리·집중 5개 카테고리별 대표 툴(슬랙·줌·노션 등)과 일 잘하는 팀의 사용 규칙, 툴 선택 3원칙을 정리했습니다.",
 "mbti-work-style": "MBTI별 업무 스타일 — E/I·S/N·T/F·J/P 4가지 지표를 업무 언어로 풀고 16유형별 일하는 방식과 어울리는 직무 방향을 정리했습니다. MBTI의 한계와 하지 말아야 할 사용법도 다룹니다.",
 "household-ledger-tips": "가계부 작성법 — 2022년 마이데이터 전면 시행 이후 기록은 앱이 자동으로 하고, 사람은 월말 30분 분석만 하면 됩니다. 자동 가계부 앱과 엑셀의 차이, 작심삼일을 막는 5단계를 정리했습니다.",
 "subscription-account-tips": "청약통장 1순위 조건과 납입 전략 — 2024년 11월 월 납입 인정액이 25만원으로 올랐고, 무주택 세대주는 연 최대 120만원 소득공제를 받습니다. 지역별 1순위 요건과 예치금을 정리했습니다.",
 "gap-investment-risk": "갭투자 구조와 위험 — 매매 6억·전세 4억8천 아파트는 1억2천으로 살 수 있지만 집값이 10% 내리면 투입금의 약 50%를 잃습니다. 깡통전세 기준과 2025~2026년 규제 환경을 정리했습니다.",
 "financial-income-tax": "금융소득 종합과세 기준은 이자·배당 합계 1인당 연 2,000만원입니다. 넘으면 초과분이 근로소득과 합산돼 6~45% 누진세율로 다시 계산되고 건강보험료도 오를 수 있습니다. 절세법을 정리했습니다.",
 "donation-tax-credit": "기부금 세액공제율 — 정치자금·고향사랑기부 10만원은 공제 가능한 세액이 남아 있으면 전액 공제됩니다. 일반기부금은 1천만원까지 15%·초과분 30%이며 종교단체 10% 한도와 실제 환급 조건을 정리했습니다.",
 "us-treasury-bond": "미국 국채 투자 전 알아야 할 금리·가격 원리 — 듀레이션 17년 안팎의 30년물은 금리 1%p 변동에 가격이 약 17% 움직입니다. 2026년 금리 국면과 세금 구조, 만기별 전략을 정리했습니다.",
 "rule-of-72": "72의 법칙은 72를 연 수익률로 나눠 원금이 2배 되는 기간을 구하는 공식입니다. 수익률 10%면 7.2년, 3%면 24년. 실제 복리와의 오차와 인플레이션·114의 법칙 응용까지 정리했습니다.",
 "split-accounts": "통장 쪼개기 방법 — 급여·소비·비상금·투자 4개 통장을 자동이체로 연결해 선저축 후지출 구조를 만듭니다. 비상금은 생활비 3~6개월분이 권장선이며, 통장별 추천 상품과 운영 원칙을 정리했습니다.",
 "gift-tax-exemption": "증여세 면제 한도 — 성년 자녀는 10년간 5,000만원, 혼인·출산 시 1억원이 추가로 공제됩니다. 관계별 공제표와 10~50% 세율, 10년 주기 증여 플랜과 상속세 절감 효과를 정리했습니다.",
 "real-estate-tax-comprehensive": "종합부동산세 계산법 — 2026년분은 1세대 1주택자 12억원, 그 외 9억원을 공제하고 공정시장가액비율 60%를 곱합니다. 2027년분부터 실거주 1주택은 14억원을 공제합니다. 세액공제도 정리했습니다.",
 "salary-peak-system": "임금피크제 감액 시 세후 영향 — 연봉 8,000만원이 30% 감액되면 월 실수령액은 약 27% 줄어듭니다. 정년연장형·정년보장형 차이, 2022년 대법원 무효 기준, 대응 전략을 정리했습니다.",
 "capital-gains-tax-stock": "해외주식 양도소득세는 연간 순이익에서 250만원을 공제한 뒤 22%(지방세 포함)가 부과되고 다음 해 5월 직접 신고합니다. 손익통산과 연도 분할 매도 등 절세 매도 타이밍을 정리했습니다.",
 "monthly-rent-tax-credit": "월세 세액공제는 집주인 동의 없이 신청할 수 있고, 총급여 5,500만원 이하면 월세의 17%(연 1,000만원 한도)를 돌려받습니다. 2027년에 낸 월세부터 한도는 1,400만원입니다. 자격 요건 정리.",
 "car-tax-annual-payment": "자동차세 연납은 1월 16~31일에 신청·납부하면 2~12월분 세액의 5%가 공제돼 연세액 기준 약 4.6% 할인됩니다. 배기량별 세액 계산, 위택스 신청 방법, 차를 팔 때의 환급까지 정리했습니다.",
 "bonus-tax-rate": "상여금 세금은 별도 세율 없이 근로소득으로 합산돼 6~45% 누진세율이 적용됩니다. 과세표준 8,800만원 초과분은 35% 구간. 상여 달 원천징수가 많아 보이는 이유와 연말정산 구조를 정리했습니다.",
 "cash-receipt-guide": "현금영수증 소득공제율은 30%로 신용카드(15%)의 2배입니다. 총급여 25% 초과 사용분부터 공제되며, 홈택스 번호 등록법과 발급 거부 시 신고 방법까지 2026년 기준으로 정리했습니다.",
 "jeonse-scam-prevention": "전세사기 예방 체크리스트 7가지 — 등기부등본 두 번 열람, 전세가율 확인, 체납 조회, 안전 특약, 전입신고·확정일자, 전세보증보험까지 계약 전후 순서대로 정리했습니다.",
 "resume-writing-tips": "이력서 작성법 — 리크루터가 이력서를 처음 훑는 시간은 평균 7.4초(The Ladders, 2018)입니다. 상단 요약 3줄 구조, 성과를 숫자로 쓰는 문장 변환 예시, 광탈 패턴을 정리했습니다.",
 "annual-leave-allowance": "연차수당 계산법 — 1년 80% 이상 출근하면 15일, 근속 3년부터 2년마다 1일씩 늘어 최대 25일입니다. 미사용 연차 1일 수당 계산식과 사용 촉진으로 수당이 0원이 되는 경우를 정리했습니다.",
 "credit-score-management": "신용점수 올리는 법 — 2021년부터 1~1,000점 점수제로 바뀌어 점수 몇십 점이 대출 금리를 가릅니다. NICE·KCB 평가 영역, 연체 등록 기준, 조회해도 점수가 안 깎이는 이유를 정리했습니다.",
 "semiconductor-cycle-2026": "반도체 사이클 2026 — 메모리 업황은 약 3~4년 주기로 회복·확장·정점·조정을 반복합니다. 정점 구간의 자사주 비중·PS 활용·고정비 관리 원칙과 조정기 대응법을 정리했습니다.",
 "kospi-leader-stock-strategy": "삼성전자·SK하이닉스 적립식 vs 일시매수 — 월급의 5~10%를 자동이체로 적립하고 두 종목 합산 비중이 금융자산의 30%를 넘으면 추가 매수를 멈추는 원칙을 정리했습니다.",
 // 연말정산 기둥 글(W3-A 2026-09-26, 1월판 2026-12-26) — 수치는 legacy-rewrite-3 본문과 같은 값만 사용
 "year-end-tax-2026": "2026년 귀속 연말정산 공제 한도를 표 하나로 봅니다. 연금계좌 900만원, 월세 1,000만원, 카드 300만원과 공제율, 2027년 1월 15일 간소화가 열린 뒤 할 일과 따로 챙길 서류까지 정리했습니다.",
 // 연말정산 간소화 글(2026-12-26) — 화면 요약은 뒤 문장을 줄여 쓴다(autumn-2026-season.ts 주석). 날짜는 제목과 리드에 있다
 "hometax-year-end-preview-2026": "연말정산 간소화는 2027년 1월 15일(금)에 열리고 일괄제공 동의는 19일(화)까지입니다. 이직, 퇴사, 부모님 자료처럼 경우별로 할 일과 동의 순서를 정리했습니다.",
 // 연봉협상 철 글 네 편(2026-12-26) — 화면 요약은 카드 폭과 태그 목록 때문에 짧게 두고, 퇴사·실업급여 같은 찾는 말은 검색 설명에만 쓴다.
 // 숫자는 본문·src/data/payRaiseStats.ts 와 같다(y27RaisePages.test.ts)
 "job-change-salary-jump-2026": "이직 연봉 인상률의 공식 평균은 없습니다. 2024년에 회사를 옮긴 직장인의 57.8%는 월급이 올랐고 41.3%는 줄었습니다. 나이, 금액, 옮기기 전 월급별 표와 처우를 정할 때 확인할 것을 정리했습니다.",
 "salary-negotiation-real-scripts-2026": "연봉협상이 결렬돼도 새로 합의할 때까지 작년 연봉이 이어지는 것이 원칙입니다. 결렬만으로는 실업급여를 받을 수 없고 계약직은 기준이 다릅니다. 퇴사 전에 볼 표와 다시 협상할 때 쓸 말을 정리했습니다.",
 "salary-negotiation-secret": "연봉 동결은 불법이 아니지만, 계약한 연봉을 깎으려면 본인 동의가 있어야 하는 것이 원칙입니다. 서명 없이 깎이는 예외 세 가지, 통보를 받았을 때 할 일, 퇴사와 실업급여의 20% 기준을 정리했습니다.",
 "work-contract-check-7-2026": "연봉 계약서와 근로계약서의 차이를 표로 정리했습니다. 연봉계약서는 임금만 따로 적은 문서입니다. 사인하지 않아도 정규직은 저절로 해고되지 않습니다. 서명 전에 볼 다섯 줄과 계약서를 못 받았을 때 할 일도 있습니다.",
 // 2026-12-27 처우협의·연봉협상 메일과 연차수당 세금 — 카드 요약에 넣으면 태그 목록이 바뀌는 말(월급·입사·퇴사)을 여기에
 "salary-negotiation-script-2026": "처우협의 메일 답장부터 연봉협상 메일, 오퍼레터 수락과 거절, 입사 포기, 연봉 인상 요청까지 괄호만 채워 보내는 예시 8가지입니다. 합격한 뒤 취소되거나 포기할 때의 법도 정리했습니다.",
 "annual-leave-refund-2026": "연차수당에서도 소득세와 4대보험료를 뗍니다. 월급 300만원이면 10일치 약 115만원에서 88만원쯤 남습니다. 퇴사하면 14일 안에 받습니다. 1년 미만 지급 시기, 안 줄 때 할 일, 촉진 날짜도 있습니다.",
 // 2026-12-27 청년미래적금(가입이 끝난 청년도약계좌 글을 새로 씀) — '2027'은 카드에 넣으면 /guides 의 #2027 태그 목록에 한 장이 늘어 그 아래 광고가 내려가므로 여기와 검색 제목에.
 // 금액은 youthSavingsFigures2027.ts 의 값(y27YouthSavings.test.ts 가 견준다). 3차 모집 날짜가 나오면 카드 요약과 함께 고친다
 "youth-jump-account-2026": "청년미래적금은 2027년부터 소득 조건 없이 19~34세면 가입합니다. 3차 신청기간은 1분기 예정(날짜 미정). 월 50만원 3년이면 일반형 2,055만, 우대형 2,230만, 지방 중소기업 2,423만원입니다.",
 // 2026-12-27 근로장려금(신청기간·지급일로 새로 씀) — '2027'은 카드에 넣으면 #2027 태그 목록에 한 장이 늘어 그 아래 광고가 내려가므로 여기와 검색 제목에
 "earned-income-credit-2026": "2027년 근로장려금은 3월 1~15일, 5월 1~31일, 9월 1~17일에 신청합니다. 3월은 6월, 5월은 8월 말~9월, 9월은 12월에 들어옵니다. 놓쳤을 때, 재산, 적게 나온 이유, 자녀장려금도 있습니다.",
 // META-07 2차 (2026-11-15 SEASONC, lib ideas[2]) — 설명이 70자 미만이던 옛 글 중 시즌 글 14편(최저임금·퇴직금·4대보험·
 // 연말정산·성과급 순). 답으로 시작, 수치는 오늘 본문(보강 포함)에 있는 값만 쓰고 공식 출처로 재확인(최저임금 고시 2026-08-05,
 // 구직급여 상한 고용노동부 2025-12-16, 소득세법 제59조의3·제59조의4, 근로기준법 제56조, 근로자퇴직급여 보장법 제8·9조).
 // 화면 카드·TL;DR·RSS 는 description 그대로 — 이 값은 guides/[slug] generateMetadata 에서만 쓰인다(광고 위 높이 불변).
 "minimum-wage-2026": META_MINIMUM_WAGE_2026,
 "minimum-wage-impact-2026": META_MINIMUM_WAGE_IMPACT_2026,
 "severance-pay-guide": "퇴직금은 1일 평균임금 × 30일 × (재직일수 ÷ 365)로 계산하고 퇴직일부터 14일 안에 받아야 합니다. DB·DC·IRP 차이와 퇴직소득세 예시, IRP 연금 수령 시 30% 감면을 정리했습니다.",
 "salary-guide-2026": "연봉 1억원의 2027년 월 실수령액은 약 650만원입니다(1인 가구, 비과세 식대 월 20만원). 연봉 구간별 실수령액표와 공제 구조, 2027년 5.0%로 오른 국민연금 근로자 요율을 정리했습니다.",
 "social-insurance-reduction": "4대보험료는 비과세 급여를 뺀 보수에 매겨져 식대 월 20만원, 자가운전보조금 월 20만원 같은 비과세 항목이 보험료를 줄입니다. 근로자 부담 약 10.1% 구조와 합법적 방법 7가지를 정리했습니다.",
 "unemployment-insurance-2026": META_UNEMPLOYMENT_2026,
 "tax-refund-mistakes-2026": "연말정산에서 자주 놓치는 공제는 산후조리원비(출산 1회 200만원), 안경·렌즈(1인 연 50만원), 교복비(연 50만원), 월세 세액공제 등입니다. 놓친 공제는 5년 안에 경정청구로 되찾을 수 있습니다.",
 "isa-vs-pension-savings": "연금저축은 연 600만원, IRP를 더하면 연 900만원까지 13.2~16.5% 세액공제를 받고 ISA는 한도 안의 이자·배당이 비과세입니다. 세 계좌의 한도·의무 보유·인출 조건과 연봉별 조합을 비교했습니다.",
 "child-education-tax-strategy": "자녀 교육비 세액공제는 15%로 취학 전·초중고 1인당 연 300만원 한도이고 교복비 50만원, 체험학습비 30만원도 들어갑니다. 초중고 학원비가 원칙적으로 빠지는 점과 학자금 마련 5단계를 정리했습니다.",
 "semiconductor-performance-bonus-tax": "OPI·PS·PI·TAI 성과급은 모두 근로소득(상여)이라 연봉과 합산해 6~45% 누진세율로 과세되고 별도 우대세율은 없습니다. 연금저축·IRP 900만원 세액공제 등 절세법 4가지를 정리했습니다.",
 "bonus-split-payout-1000-saving-2026": "성과급 1억원을 2년에 나눠 받아도 세금이 자동으로 줄지는 않습니다. 소득 귀속연도와 두 해의 과세표준에 따라 달라지므로 연봉 8,000만원 예시로 일시·분할 비교법과 협상 때 확인할 조건을 정리했습니다.",
 "retention-bonus-3year-split-2026": "리텐션 보너스 1억원을 3년에 나눠 받을 때 세금이 얼마나 줄지는 매년 급여·공제와 귀속연도에 달려 한계세율로 단정할 수 없습니다. 같은 총액으로 비교하는 법과 근속·반환 조건 확인 항목을 정리했습니다.",
 "stock-option-with-bonus-2026": "일반 스톡옵션 행사이익은 근로소득이라 같은 해 성과급과 합산 과세되고, 벤처기업 적격 스톡옵션은 요건을 채우면 행사 때 과세하지 않고 매도 때 양도소득세로 냅니다. 적격 요건과 과세 시점을 비교했습니다.",
 "overtime-pay-calculation": "5인 이상 사업장의 연장·야간근로와 8시간 이내 휴일근로는 통상임금의 50%, 휴일 8시간 초과분은 100%를 더해 받습니다. 포괄임금제여도 법정 수당보다 적으면 차액 청구가 가능하며 통상시급 계산법을 정리했습니다.",
};

// 검색어 복원 검색 전용 설명 — code51-01 (2026-10-06).
// 10/4 배포가 아래 글들의 TL;DR(description)을 바꾸면서 검색 결과 설명에서 빠진 검색어를 검색 전용 설명으로만 되살린다.
// 9/27 문구(10/4 숫자 정정 반영)를 그대로 쓰고, 80자에 못 미치면 10/4 TL;DR 의 전제·조건 문구를 덧붙여 80~120자로 맞췄다.
// ★화면 TL;DR·카드·RSS 는 10/4 description 그대로 — 9/27 문구를 화면에 되살리면 1,123폭 스윕에서
//   본문 광고(GuideMidAd 등)·관련 글 카드 아래 광고가 내려가는 폭이 생겼다(운영 대비 광고 위치 변경 0 원칙).
// META-07 과 같이 guides/[slug] generateMetadata 에서만 쓰인다. guideSpec.test.ts (6) 이 이 맵의 편수를 고정한다.
// + temp-two-home-3year-rule-2026 (2026-11-01, STR-07 — 운영자 답 3 G2 2단계 T2 대안): 조정대상지역 두 주택 2년 기한
//   (소득세법 시행령 제155조 제1항 제1호, 대통령령 제36737호 2026-10-01 시행)을 검색 설명에 — T2 를 화면 TL;DR 에 넣으면
//   347px 에서 한 줄 늘어 GuideMidAd 이하 광고가 26px 내려갔다(1,123폭 스윕). 그래서 11/1 에는 화면 TL;DR 을 운영 문구로 두었다.
//   2026-11-02 OF3 C2(11/1 결정을 바꾸는 운영자 결정): 화면 TL;DR·카드 설명은 운영 문구보다 좁은 '신규 취득 후 2·3년 내 …
//   초과 시 …'(어느 폭에서도 줄이 늘지 않음). 조정 두 채 조건과 적용 시점은 검색 결과에선 이 검색 설명에, 화면에선 마지막
//   광고 아래 보강(supplements-two-home-law.ts)에 있다.
//   검색 설명은 T2 문구 + 적용 시점 한 문장(META-07 규칙 80~120자, guideFactCorrections.test).
const guideKeywordMetaDescriptions: Record<string, string> = {
 // 2026-12-26 출처 없는 옛 글을 통계로 새로 쓴 세 편 — 화면 요약은 옛 요약보다 길어지지 않게 줄이고 나머지 금액은 여기에
 "big-corp-vs-mid-2026": META_PAY_BY_SIZE,
 "career-change-mid-level": META_PAY_BY_GRADE,
 "industry-best-jobs-2026": META_PAY_BY_WORK,
 // 2026-12-26 사업부·계열사 표로 다시 쓴 글
 "samsung-opi-forecast-2027": "삼성 OPI 2026년분은 2027년 1월 말 지급 예정으로 보도됐습니다. 삼성전자 사업부별 예상·확정 지급률 2년치와 디스플레이·전기·SDI·생명·중공업 등 계열사 표, 연봉별 세후 금액을 모았습니다.",
 "child-fund-gift-strategy-2026": "자녀 0세에 2,000만원 비과세 증여 → 연 7% 운용 가정 → 18세 6,760만원. 부모 종합소득과 분리, 세대 간 자산 이전. 세금·수수료 전 금액이며 수익률은 보장되지 않습니다.",
 "credit-score-850-strategy-2026": "카드 사용액 한도 30% 이하·통신비·건보료 납부 실적 제출·카뱅/토스 신용관리·마통 자제·카드론 즉시 정리. 750점 → 900점 시 이자 절감액은 금융사·상품별 상이.",
 "business-trip-expense-tax-2026": "실비 영수증 출장비 비과세. 일비 국내 2만원·해외 5만원 한도 오해. 정액 일비는 근로소득 과세. 출장비의 실비변상 성격과 지급 규정·증빙으로 비과세 여부를 확인합니다.",
 "health-insurance-continue-after-retire-2026": "퇴직 후 임의계속가입은 최초 지역보험료 납부기한에서 2개월이 지나기 전 신청. 직장가입자 시절 보험료 기준 본인 부담. 지역가입자 보험료와 가입 조건 비교.",
 "gift-vs-transfer-asset-2026": "10억 주택 단순 증여 2.25억(성인 자녀·신고공제 전) vs 부담부증여 약 1.4억(10년 전 5억에 산 집). 현금은 증여, 부동산은 부담부증여, 주식은 저평가 시기 증여.",
 "one-home-capital-gains-12eok-2026": "1세대 1주택 + 보유 2년 + 거주 2년(조정) + 12억 이하 = 양도세 0원. 15억 매도 시 초과 비율 과세, 장기보유공제 36% 적용 시 약 1,666만원. 10년+10년 시 80% 공제.",
 // 2026-11-15 N2-lib-01(lib-b04-F01 검색 쪽): 정부기여금은 2025년 1월 납입분부터 월 최대 3.3만원(5년 최대 198만원, 금융위원회
 //   2024-12-26 발표·기존 가입자 포함) — 144만원은 그 전 값. 화면 제목·본문(GuideMidAd 위)은 N2-lib-06 스윕 뒤에 고친다.
 "youth-leap-account-2026": "2025-12-31 신규 가입 종료(청년미래적금 참고). 월 70만원 × 5년 = 원금 4,200만원 + 정부기여금 최대 198만원(2025년 납입분부터 월 최대 3.3만원, 소득별 상이) + 이자 비과세.",
 "parcel-vs-occupancy-right-tax-2026": "분양권 양도세 1년 미만 70%·그 외 60%, 승계 입주권은 원조합원 기간 미합산. 8억 입주권 매도 세금 계산법. 승계취득 입주권의 보유기간·공제 차이를 확인합니다.",
 "individual-vs-corporate-tax": "개인사업자 종합소득세(누진 6~45%) vs 법인세(10~25%). 매출 기준 전환 시점 단정 불가. 4대보험·대표급여 비교. 세금은 대표 급여·배당·공제에 따라 달라집니다.",
 "newlywed-loan-limit-2x-2026": "부부 합산 DSR 40% + LTV 70%. 부부 연 1.2억 시 8.38억 대출 예시(30년·4% 가정). 규제·심사 별도. 공동 채무자 리스크 점검 필수.",
 "retirement-planning-30s": "30대부터 매달 50만 적립 + ETF 운용 시 60세 6억 시뮬(연 7% 가정). 국민연금·퇴직연금·개인연금 3층 보장 활용법과 적립액별 60세 자산 비교.",
 "temp-two-home-3year-rule-2026": "신규 취득 후 3년, 조정 두 채는 2년 내 종전 주택 매도 시 비과세 12억. 기한 초과면 다주택자 분류 양도세 폭탄. 2년 기한은 2026년 8월 4일 이후 조정대상지역 신규 취득분부터 적용.",
 // 2026-11-13 lens-meta-F02: 화면 TL;DR 이 교섭 진행 중·폐지 전 상태로 남은 4편 — 검색 설명만 현재 상태로(80~120자).
 //   화면 TL;DR·카드·RSS·Article 설명은 GuideMidAd 위라 그대로 둔다. 근거: 삼성 5/27 투표 찬성 73.7%·평균 6.2%(보도),
 //   SK하이닉스 9/16 수정안 가결·현금 50%+자사주 50%(보도), 2025년분 PS 2,964%(보도), 삼성 3분기 확정 영업이익 107.4조(10/29).
 "samsung-wage-negotiation-2026": "삼성전자 2026년 임금협약은 5월 27일 조합원 투표(찬성 73.7%)로 타결됐습니다. 평균 6.2% 인상(기본 4.1%+성과 2.1%)과 합의 결과·연봉별 인상폭, 소급분 준비를 정리했습니다.",
 "sk-hynix-wage-2026": "SK하이닉스 2026년 임금협상은 9월 16일 총투표 가결로 타결됐습니다. 2025년 실적분 PS 2,964%, 2026년분부터 현금 50%+자사주 50% 지급 방식과 PS를 받은 뒤 할 3가지를 정리했습니다.",
 "samsung-special-bonus-q3-preview-2027": "삼성전자 DS부문 특별경영성과급: 재원은 DS부문 영업이익의 10.5%, 첫 지급은 2027년 3월 말~4월 초(보도), 3분기 영업이익 107.4조원. 본문 표는 회사 전체 영업이익 가정이며 확정이 아닙니다.",
 // 2026-11-15 N2-lib-01(lib-b04-F02): 청년내일채움공제는 2024년'부터' 신규 가입 종료(고용노동부 설명 15560) — 2024년에 끝난 것이 아니다.
 "youth-benefits-2026": "2026년 청년 지원 정책 총정리. 청년 월세 지원, 중소기업 취업 청년 소득세 감면, 청년 전용 대출, 청년미래적금까지. 청년도약계좌는 2025년 말에, 청년내일채움공제는 2024년부터 신규 가입이 중단됐습니다.",
 // 2026-11-15 N2-lib-01: 검색 설명만 고치는 3편 — 화면 제목·TL;DR·카드·RSS 는 GuideMidAd 위라 그대로 둔다.
 //   tax-amnesty-self-report-2026(lib-b05-F04): 국세기본법 제48조②1 가~바목 감면 단계(1년 6개월 20%, 2년 10%) — 화면 표는
 //     한 줄이 늘어 운영자 질문 1 뒤(N2-lib-12). wage-delayed-claim-2026(lib-b05-F05): 추석 한시 지원 기한이 지나 검색 설명이
 //     본문의 상시 절차부터 말하게. low-income-support-4benefits-2026(lib-b05-F02 검색 쪽): 2026 생계급여 선정기준
 //     (보건복지부 고시 제2025-135호, 기준중위소득 4인 6,494,738원의 32%) — 화면 195만원은 N2-lib-06 스윕 뒤에 고친다.
 "tax-amnesty-self-report-2026": "법정신고기한 후 1개월 내 수정신고하면 과소신고가산세 90%, 3개월 75%, 6개월 50%, 1년 30%, 1년 6개월 20%, 2년 10% 감면. 무신고 20%·부정 40%·역외 60% 가산세.",
 "wage-delayed-claim-2026": "임금체불은 노동포털 진정, 근로복지공단 대지급금, 생계비 융자가 서로 다른 절차입니다. 지연이자 20%와 최대 3배 손해배상, 임금채권 3년 시효, 신청 순서와 준비할 자료를 정리했습니다.",
 "low-income-support-4benefits-2026": "2027년 4인 가구 생계급여 선정기준은 월 2,217,563원(기준중위소득 32%)입니다. 생계·의료·주거·교육 4종 급여와 주민센터·복지로 신청 방법을 정리했습니다.",
 // 2026-11-18 N2-guides-content-02(guides-content-b04-M03, 검색 설명만): 화면 TL;DR 의 '직장인 한계세율 35%+ 점프'는 10/4 본문에서 지운
 //   주장(352451886)이라 검색 설명만 법 문구로 — 금융소득 2,000만원 초과분만 다른 종합소득과 합산(소득세법 제14조·제62조 비교과세).
 //   화면 TL;DR·카드(GuideMidAd 위)는 R7 의 N2-guides-content-04 가 스윕과 함께 고친다. 수정 칩(2026.10.03)은 그대로.
 "comprehensive-financial-income-2000-2026": "이자·배당 금융소득이 연 2,000만원을 넘으면 초과분만 근로소득 등과 합산해 6~45% 누진세율로 과세합니다(소득세법 제14조·제62조). 부부 분산, ISA, 연금계좌로 줄이는 방법을 정리했습니다.",
};

// 검색 결과 제목(<title>·OG) 전용 — 화면 제목·카드·RSS 는 title 그대로(guidesData.ts metaTitle 주석).
// 한글 34자까지, 찾는 말로 시작한다. 여기에 없는 글은 title 을 쓴다.
const guideMetaTitles: Record<string, string> = {
 "job-change-salary-jump-2026": "이직 연봉 인상률 평균: 열에 여섯은 오르고 넷은 줄었다",
 "salary-negotiation-real-scripts-2026": "연봉협상 결렬: 퇴사하면 실업급여 받을 수 있나",
 "salary-negotiation-secret": "연봉 동결·삭감: 불법인 경우, 거부, 퇴사, 실업급여",
 "salary-negotiation-script-2026": "처우협의 메일 답장 예시: 연봉협상, 수락, 거절, 입사 포기",
 "annual-leave-refund-2026": "연차수당 세금 얼마 떼나: 실수령 표, 퇴사 정산, 지급 시기",
 "youth-jump-account-2026": "청년미래적금 2027: 3차 신청기간, 조건, 만기 수령액",
 "earned-income-credit-2026": "근로장려금 2027 신청기간, 지급일, 조건, 놓쳤을 때",
};

// Generate the final guides array with content
// — guide.content가 명시되어 있으면 그걸 우선 사용 (unique 콘텐츠)
// — 없으면 legacyRewriteContent(2026-08-15 재작성 본문) 사용
// — 2026-08 점검: generateExpertContent 템플릿 fallback 제거. 342편 전편이 고유
//   본문 보유 실측(템플릿 사용 0건) — 본문 없는 가이드는 thin content로 배포되기
//   전에 빌드 타임에 실패시킨다.
// — 재작성 본문 사용 시 publishedDate 를 실제 갱신일로 정정 (repo 관행:
//   발행일 = 실제 갱신일. salary-guide-2026 의 2026-07-06 정정 선례)
// — lang 미지정 가이드는 'ko'로 정규화 (기존 50개 호환)
// allRawGuides 원소 타입: content(레거시 50편)·lang(ko 기본) 이 아직 없을 수 있는 Guide
type RawGuide = Omit<Guide, 'content' | 'lang'> & { content?: string; lang?: GuideLang };
export const guides: Guide[] = (allRawGuides as RawGuide[]).map(guide => {
 const rewritten = !guide.content && legacyRewriteContent[guide.slug];
 const content = guide.content || legacyRewriteContent[guide.slug];
 if (!content) {
 throw new Error(
 `[guidesContent] 본문 없는 가이드: ${guide.slug} — content 또는 legacy-rewrite 본문을 추가해야 빌드됩니다`
 );
 }
 return {
 ...guide,
 lang: (guide.lang as GuideLang | undefined) ?? 'ko',
 content,
 ...(rewritten ? { publishedDate: "2026-08-15" } : {}),
 // 한국어 글만 — 같은 슬러그의 영문판(/en/guides)에 한국어 메타가 섞이지 않게
 ...((guide.lang ?? 'ko') === 'ko' && (guideMetaDescriptions[guide.slug] ?? guideKeywordMetaDescriptions[guide.slug])
 ? { metaDescription: guideMetaDescriptions[guide.slug] ?? guideKeywordMetaDescriptions[guide.slug] }
 : {}),
 ...((guide.lang ?? 'ko') === 'ko' && guideMetaTitles[guide.slug] ? { metaTitle: guideMetaTitles[guide.slug] } : {}),
 };
});

/** 한국어 가이드만 (기존 /guides 라우트용) */
export const koGuides: Guide[] = guides.filter(g => g.lang === 'ko');
/** 영어 가이드만 (/en/guides 라우트용) */
export const enGuides: Guide[] = guides.filter(g => g.lang === 'en');

// 카드 메타(본문 제외)는 이 모듈에서 직접 export 하지 않는다 —
// scripts/gen-guides-meta.ts 가 추출해 guidesMeta.generated.ts 로 생성하고,
// guidesData.ts 가 그것을 koGuideCards/enGuideCards 로 노출한다.
