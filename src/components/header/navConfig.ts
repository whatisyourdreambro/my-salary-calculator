// src/components/header/navConfig.ts
//
// 헤더 네비게이션 설정 데이터.
// 6개 카테고리로 통합. 메가 메뉴 스타일 — 항목별 description + badge 지원.
// 컴포넌트 로직과 분리하여 메뉴 구조 변경 시 이 파일만 수정.
// 카운트 문자열(회사 수·계산기 수 등)은 src/config/site 에서 파생 — 하드코딩 금지.
// 시즌 드롭다운 항목은 src/config/seasonLinks 단일 소스에서 파생 (푸터와 공유).

import {
  INDUSTRY_COUNT,
  JOB_COUNT,
  SIMPLE_CALC_COUNT,
  TOOL_COUNT,
  bonusCalcCountKo,
  companyCountPlus,
  guideCountPlus,
  regionLabel,
  simpleCalcCountPlus,
} from "@/config/site";
import { headerSeasonItems } from "@/config/seasonLinks";

export type Badge = "HOT" | "NEW" | "SEASON" | "MUST";

export type LinkItem = {
 name: string;
 href: string;
 type: "link";
 badge?: Badge;
 featured?: boolean;
};

export type DropdownSubItem = {
 name: string;
 href: string;
 /** 메가 메뉴 부연 설명 (1줄, 25자 이내 권장) */
 description?: string;
 /** 우측 상단 뱃지 */
 badge?: Badge;
};

export type DropdownItem = {
 name: string;
 type: "dropdown";
 /** 메가 메뉴 헤더 부연 설명 (선택) */
 description?: string;
 items: DropdownSubItem[];
};

export type NavItem = LinkItem | DropdownItem;

export const navConfig: NavItem[] = [
 { name: "내 돈 체크", href: "/money-check", type: "link", featured: true, badge: "NEW" },
 { name: "월급 시계", href: "/work-clock", type: "link", badge: "NEW" },
 // ─── 성과급 카테고리 ────────────────────────────────────
 // 회사별 성과급 계산기를 별도 메가 메뉴로 묶어 검색 사용자가 빠르게 찾도록.
 // 시즌(1·6·12월 OPI/PS 지급) 수요 대응.
 {
  name: "성과급",
  type: "dropdown",
  description: `삼성·SK하이닉스 등 회사별 성과급 계산기 ${bonusCalcCountKo}`,
  items: [
   { name: `성과급 계산기 전체 보기 (${bonusCalcCountKo})`, href: "/calc/bonus-calculators", description: "회사별 지급률·시즌 캘린더 허브", badge: "MUST" },
   { name: "삼성전자 성과급 시뮬레이터", href: "/calc/samsung-bonus", description: "OPI + TAI 사업부별 분배 + 다년도 RSU", badge: "HOT" },
   { name: "SK하이닉스 PS·PI 계산기", href: "/calc/sk-hynix-bonus", description: "PS(영업이익 10%) + PI(반기 150%)", badge: "HOT" },
   // 현대차·기아 2026 임협 타결 반영 (운영자 승인 2026-09-03) — 매년 8~9월 타결 시 갱신
   { name: "현대차 성과급 계산기", href: "/calc/hyundai-bonus", description: "2026 타결 400% + 1,270만 + 주식 15주", badge: "HOT" },
   { name: "기아 성과급 계산기", href: "/calc/kia-bonus", description: "2026 타결 400% + 1,270만 + 자사주 47주" },
   { name: "LG에너지솔루션 성과급", href: "/calc/lg-energy-bonus", description: "배터리 사이클 50~900%" },
   { name: "HD현대중공업 성과급", href: "/calc/hd-hyundai-bonus", description: "조선 슈퍼사이클 600%+" },
   { name: "포스코 성과급", href: "/calc/posco-bonus", description: "철강 사이클 PI + PS 100~1,000%" },
   { name: "삼성SDI 성과급", href: "/calc/samsung-sdi-bonus", description: "OPI 0~48% + TAI (배터리 캐즘 반영)" },
   { name: "LG화학 성과급", href: "/calc/lg-chem-bonus", description: "PS(0~850%) + PI(고정 200%)" },
   { name: "네이버 성과급·RSU", href: "/calc/naver-bonus", description: "PI 10~40% + 자사주 RSU" },
   { name: "카카오 성과급·RSU", href: "/calc/kakao-bonus", description: "PI · RSU 47만주 · 격려금 300만" },
   { name: "셀트리온 성과급", href: "/calc/celltrion-bonus", description: "연봉의 최대 50~53% 시나리오" },
   { name: "현대로템 성과급", href: "/calc/hyundai-rotem-bonus", description: "450% + 1,620만 타결안 계산" },
   { name: "일반 성과급 세금 계산기", href: "/tools/finance/bonus", description: "회사 무관 보너스 세후 실수령", badge: "MUST" },
  ],
 },
 {
  name: "계산기",
  type: "dropdown",
  description: `직장인 필수 ${simpleCalcCountPlus} 계산기 모음`,
  items: [
   { name: `${SIMPLE_CALC_COUNT}가지 계산기 한눈에`, href: "/calc", description: "모든 금융 계산기 인덱스", badge: "MUST" },
   { name: "종합 연봉 실수령액", href: "/?tab=salary", description: "2026 세후 월급·4대보험" },
   { name: "실시간 월급 시계", href: "/work-clock", description: "오늘 번 돈·휴식·월별 근무 기록", badge: "NEW" },
   { name: "퇴직금 계산기", href: "/?tab=severance", description: "30일분 평균임금 자동" },
   { name: "프리랜서·알바", href: "/?tab=freelancer", description: "3.3% 원천징수 후 수령액" },
   { name: "연말정산 계산기", href: "/year-end-tax", description: "환급금 미리보기", badge: "SEASON" },
   { name: "FIRE 은퇴 계산기", href: "/fire-calculator", description: "조기 은퇴 자산 시뮬" },
   { name: "성과급 세금", href: "/tools/finance/bonus", description: "보너스 실수령액", badge: "HOT" },
   { name: "삼성전자 성과급 시뮬레이터", href: "/calc/samsung-bonus", description: "OPI + TAI 사업부별 분배", badge: "HOT" },
   { name: "SK하이닉스 PS·PI 계산기", href: "/calc/sk-hynix-bonus", description: "PS(영업이익 10%) + PI(반기 150%)", badge: "HOT" },
   // 성과급 메뉴와 중복이던 회사별 8종을 빼고, 헤더 어디에도 없던 8/30~31 신설 계산기 6종으로 교체 — 전면 최적화 (운영자 지시 2026-09-02)
   { name: "통상임금 계산기", href: "/calc/ordinary-wage", description: "시간급·수당 파급액 (2024 전합 판결)", badge: "NEW" },
   { name: "연차 개수 계산기", href: "/calc/annual-leave-days", description: "입사일 기준 연도별 발생 연차", badge: "NEW" },
   { name: "희망퇴직 위로금 실수령", href: "/calc/voluntary-retirement", description: "위로금+퇴직금 퇴직소득세 합산", badge: "NEW" },
   { name: "이직 오퍼 실수령 비교", href: "/calc/offer-compare", description: "오퍼 최대 10개 세후 월급 순위", badge: "NEW" },
   { name: "부양가족 인적공제 판정기", href: "/calc/dependent-check", description: "부모님·형제 기본공제 가능 여부", badge: "NEW" },
   { name: "중소기업 취업자 소득세 감면", href: "/calc/smb-income-tax-break", description: "청년 90% 감면·5년 절감액", badge: "NEW" },
   { name: "연봉 인상 협상 시뮬", href: "/salary-raise-2026", description: "인상률 + 세후 + 5년 누적" },
   { name: "종합소득세 계산기", href: "/income-tax-2026", description: "8단계 누진세율 + 지방세" },
   { name: "건강보험료 계산기", href: "/health-insurance-fee-2026", description: "직장·지역 가입자 본인 부담" },
   { name: "주휴수당 계산기", href: "/weekly-holiday-allowance-2026", description: "주 15시간+ 알바 필수" },
   { name: "국민연금 예상수령액", href: "/national-pension-estimate-2026", description: "가입기간별 월 노령연금" },
   { name: "적금·예금 이자 계산기", href: "/savings-interest-2026", description: "단리/복리·세후 만기" },
   { name: "복리 계산기", href: "/tools/finance/compound", description: "장기 자산 시뮬" },
   { name: "주식 양도소득세", href: "/tools/finance/stock-tax", description: "주식 매도 시 세금" },
   { name: "취득세 계산기", href: "/tools/real-estate/acquisition-tax", description: "주택 매수 세금" },
   { name: "증여세 계산기", href: "/tools/real-estate/gift-tax", description: "증여 한도 시뮬" },
   { name: "프리랜서 종합소득세", href: "/tools/finance/freelance-tax", description: "5월 종소세 신고" },
   { name: "IRP·연금저축", href: "/tools/finance/irp", description: "납입액별 예상 세액공제액", badge: "HOT" },
   { name: "신용카드 소득공제 계산기", href: "/credit-card-deduction-2026", description: "25% 문턱·한도 자동 계산" },
   { name: "월세 세액공제 계산기", href: "/rent-tax-credit-2026", description: "15~17% 예상 공제액·세액 조건 확인" },
   { name: "의료비 세액공제 계산기", href: "/medical-tax-credit-2026", description: "3% 문턱·실손 차감 반영" },
   { name: "실업급여 계산기", href: "/unemployment-benefit", description: "수령액·기간 즉시 계산", badge: "HOT" },
   { name: "근로장려금 계산기", href: "/earned-income-credit", description: "단독·홑벌이·맞벌이", badge: "HOT" },
   { name: "육아휴직 급여 계산기", href: "/parental-leave", description: "6+6 부모 육아휴직" },
   { name: `전체 ${TOOL_COUNT}종 도구`, href: "/tools", description: "마이너 계산기까지" },
  ],
 },
 {
  name: "연봉DB",
  type: "dropdown",
  description: "공시와 자체 추정 연봉 정보",
  items: [
   { name: "기업별 연봉 DB", href: "/salary-db", description: `${companyCountPlus}개 기업 직급별 추정 연봉`, badge: "MUST" },
   { name: "공기업·공공기관 연봉 계산기", href: "/public-institutions", description: "공시 기준 확인·내 연봉으로 계산", badge: "NEW" },
   { name: "직업별 연봉", href: "/job", description: `${JOB_COUNT}개 직종 연봉 비교` },
   { name: "산업별 연봉", href: "/industry", description: `${INDUSTRY_COUNT}개 산업군 연봉 현황` },
   { name: "지역별 연봉", href: "/region", description: regionLabel },
   // 봉급표 버티컬 (2026-08-30 운영자 승인 — 헤더 노출 지시)
   { name: "공무원 봉급표 2026", href: "/civil-servant-pay-2026", description: "9~5급 호봉별 월급", badge: "HOT" },
   { name: "군인 월급 2026", href: "/military-pay-2026", description: "병사 봉급·적금 매칭 계산", badge: "NEW" },
   { name: "교사 호봉표 2026", href: "/teacher-pay-2026", description: "유·초·중등 호봉별 월급", badge: "NEW" },
   { name: "경찰 봉급표 2026", href: "/police-pay-2026", description: "순경~경감 계급×호봉", badge: "NEW" },
   { name: "소방 봉급표 2026", href: "/firefighter-pay-2026", description: "소방사~소방경 계급×호봉", badge: "NEW" },
   // 2027 직렬별 봉급표 (2026-12-26 공개) — 일반직 2027 은 시즌 메뉴에 있다. 설명은 봉급표 공포 전후 모두 맞는 말만.
   { name: "2027 교사 봉급표", href: "/teacher-pay-2027", description: "호봉별 월급·2026년 대비", badge: "NEW" },
   { name: "2027 경찰 봉급표", href: "/police-pay-2027", description: "계급별 월급·수당 개정안", badge: "NEW" },
   { name: "2027 소방 봉급표", href: "/firefighter-pay-2027", description: "계급별 월급·수당 개정안", badge: "NEW" },
   { name: "2026 연봉 실수령액 표", href: "/table/2026/annual", description: "1천만~2억 한눈" },
   { name: "2026 월급 실수령액 표", href: "/table/2026/monthly", description: "월급 기준 조회" },
   { name: "2027 연봉 실수령액 표", href: "/table/2027/annual", description: "연금 5% 인상 선반영", badge: "NEW" },
   { name: "직장인 단계별 자산", href: "/career-stages-2026", description: "20~50대 연봉·자산" },
   { name: "커리어 플래너", href: "/pro/career-planner", description: "이직·승진 시뮬레이션" },
   { name: "내 연봉 리포트", href: "/report", description: "저장한 결과 시각화" },
  ],
 },
 {
  name: "시즌",
  type: "dropdown",
  description: "2026 월별 핫스팟 가이드·정보",
  // 항목은 src/config/seasonLinks 단일 소스에서 파생 — 푸터와 공유 (여기 직접 추가 금지)
  items: headerSeasonItems,
 },
 {
  name: "가이드",
  type: "dropdown",
  description: "직장인 절세·투자·재테크 가이드",
  items: [
   { name: `전체 가이드 (${guideCountPlus}편)`, href: "/guides", description: "절세·투자·커리어", badge: "MUST" },
   { name: "Q&A 자주 묻는 질문", href: "/qna", description: "직장인 금융 답변" },
   { name: "금융 용어 사전", href: "/glossary", description: "쉽게 풀어쓴 용어" },
   { name: "직장인 꿀팁 모음", href: "/tips", description: "실전 노하우" },
   { name: "주제별 종합 가이드", href: "/hub", description: "FIRE·투자·부동산·절세·커리어" },
   { name: "연말정산 환급 200만원", href: "/guides/year-end-tax-refund-secrets-2026", description: "7가지 비밀", badge: "SEASON" },
   { name: "IRP vs 연금저축 vs ISA", href: "/guides/irp-pension-isa-comparison-2026", description: "최적 조합 전략" },
   { name: "연봉 협상 실전 시나리오", href: "/guides/salary-negotiation-real-scripts-2026", description: "+18% 인상 스크립트" },
   { name: "신혼부부 세금 혜택", href: "/guides/newlywed-tax-benefits-2026", description: "결혼 1년 13가지" },
   { name: "직장인 부업 + 종소세", href: "/guides/side-hustle-tax-2026", description: "월 100만원 부업" },
   { name: "주식 가이드 모음", href: "/guides/category/stock", description: "삼성·하이닉스·반도체" },
   { name: "삼성전자 2026 주가", href: "/guides/samsung-electronics-stock-2026", description: "전망·시나리오" },
   { name: "SK하이닉스 주가 분석", href: "/guides/sk-hynix-stock-2026", description: "AI 메모리 사이클" },
   { name: "반도체 주식 절세", href: "/guides/chip-stock-tax-guide", description: "RSU·자사주 절세" },
  ],
 },
 {
  name: "생활금융",
  type: "dropdown",
  description: "금융·부동산·생활 계산기 모음",
  items: [
   // 섹션 허브 3종 (2026-09-01 신설) — 하위 도구 26종의 발견성 확보용 최상단 배치.
   // 종전 6개 중 /about(푸터 중복)·/mbti-salary(Fun 성격)를 빼고 실제 생활금융 도구로 채웠다.
   { name: "금융 계산기 모음", href: "/tools/finance", description: "세금·투자·대출 13종", badge: "NEW" },
   { name: "부동산 계산기 모음", href: "/tools/real-estate", description: "취득세·DSR·전세 13종", badge: "NEW" },
   { name: "생활 계산기 모음", href: "/tools/life", description: "N빵·유류비·나이 10종", badge: "NEW" },
   { name: "주택담보대출 계산", href: "/home-loan", description: "DSR·LTV·월 상환액", badge: "HOT" },
   { name: "자동차 구매·할부", href: "/car-loan", description: "내 연봉 드림카" },
   { name: "대출 이자 계산기", href: "/tools/loan", description: "원리금·원금균등상환" },
   { name: "DSR 한도 계산기", href: "/tools/real-estate/dsr", description: "총부채원리금상환비율" },
   { name: "취득세 계산기", href: "/tools/real-estate/acquisition-tax", description: "주택·토지 취득세" },
   { name: "증여세 계산기", href: "/tools/real-estate/gift-tax", description: "가족 간 공제한도" },
   { name: "예적금 만기 계산기", href: "/tools/deposit", description: "이자·세후 수령액" },
   { name: "배당소득세 계산기", href: "/tools/finance/dividend-tax", description: "금융소득 2천만원 기준", badge: "NEW" },
   { name: "FIRE 조기은퇴", href: "/fire-calculator", description: "은퇴 자산 시뮬" },
   { name: "해외 연봉 비교", href: "/global", description: "한국 vs 일본·미국" },
  ],
 },
 {
  name: "Fun",
  type: "dropdown",
  description: "직장인 심심풀이 테스트·게임",
  items: [
   { name: "Fun 전체 보기", href: "/fun", description: "20+ 게임·테스트 모음" },
   { name: "금융 MBTI 테스트", href: "/fun/financial-mbti", description: "16가지 투자 성향", badge: "HOT" },
   { name: "부자 DNA 테스트", href: "/fun/rich-dna-test", description: "재미용 투자 취향" },
   { name: "IQ 테스트", href: "/fun/iq-test", description: "재미용 논리 퀴즈" },
   { name: "연봉 배틀", href: "/fun/salary-battle", description: "친구와 연봉 대결" },
   { name: "연봉 랭킹", href: "/fun/salary-rank", description: "자체 참고표 연봉 티어" },
   { name: "MBTI 연봉 분석", href: "/mbti-salary", description: "성격 유형별 연봉" },
   { name: "탈출 계획", href: "/fun/escape-plan", description: "노비 탈출 시기" },
   { name: "자산 배분 마스터", href: "/fun/asset-allocator", description: "60초 투자 게임" },
   { name: "지출 성향 테스트", href: "/fun/spending-test", description: "나의 소비 패턴" },
   { name: "환생 시뮬레이터", href: "/fun/reincarnation", description: "다음 생 시뮬" },
   { name: "월급 명세서 생성", href: "/fun/salary-slip", description: "재미용 명세서" },
   { name: "점심 룰렛", href: "/fun/lunch-roulette", description: "오늘 뭐 먹지?" },
   { name: "월드컵 토너먼트", href: "/fun/worldcup", description: "최고의 직장 뽑기" },
   { name: "2026 재물운 사주", href: "/fortune-2026", description: "올해 재물운" },
   { name: "로또 번호 생성", href: "/lotto", description: "조건별 무작위 번호" },
  ],
 },
];
