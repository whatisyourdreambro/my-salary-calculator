// src/lib/relatedCalculators.ts
//
// 페이지 간 cross-link 매핑.
// 사용자가 한 계산기를 끝낸 후 자연스럽게 이동할 다음 도구 추천.
// 내부 링크 강화로 SEO + 평균 페이지뷰/세션 개선.

import { bonusCalcCountKo, companyCountPlus } from "@/config/site";

export interface RelatedItem {
 path: string;
 title: string;
 description: string;
 icon?: string; // lucide icon name
}

/**
 * 카테고리별 추천 카탈로그 (RelatedCalculators.tsx에서 fallback으로 사용).
 */
export const CATEGORY_RECOMMENDATIONS: Record<string, RelatedItem[]> = {
 salary: [
 { path: "/", title: "연봉 실수령액 계산기", description: "4대보험·세금 자동 공제", icon: "Calculator" },
 { path: "/calc/samsung-bonus", title: "삼성전자 성과급 계산기", description: "OPI·TAI 세후 실수령 시뮬", icon: "Gift" },
 { path: "/weekly-holiday-allowance-2026", title: "주휴수당 계산기", description: "주 15시간+ 알바 필수", icon: "Calendar" },
 // 2026-08-31 — 8/30 신설 근로기준 페어 추천망 편입 (배포 점검 후속)
 { path: "/calc/ordinary-wage", title: "통상임금 계산기", description: "2024 전합 판결 반영 — 수당 파급액", icon: "Scale" },
 { path: "/year-end-tax", title: "연말정산 계산기", description: "13월의 월급 미리 계산", icon: "Receipt" },
 { path: "/tools/finance/severance", title: "퇴직금 계산기", description: "환산급여 방식 정확 계산", icon: "Briefcase" },
 { path: "/salary-db", title: "회사별 연봉", description: "동급 회사 평균 비교", icon: "Building2" },
 { path: "/calc/annual-leave-days", title: "연차 개수 계산기", description: "입사일 기준 연도별 연차 발생", icon: "Calendar" },
 ],
 // 회사 성과급 계산기 클러스터 전용 — 수익 #1(/calc/samsung-bonus) 방문자를
 // 수익 #3(홈 계산기)·#2(/salary-db)와 절세·순위 도구로 순환시키는 동선
 // 회사·직업·업종·지역 페이지 전용 — "{회사명} 연봉" 방문자의 다음 질문 순서:
 // 그 연봉의 실수령 → 연말정산 → 퇴직금 → 오퍼 비교 → 성과급 (2026-09-11 NAV-03)
 company: [
 { path: "/", title: "연봉 실수령액 계산기", description: "이 연봉이면 세후 월급은 얼마?", icon: "Calculator" },
 { path: "/year-end-tax", title: "연말정산 계산기", description: "13월의 월급 미리 계산", icon: "Receipt" },
 { path: "/tools/finance/severance", title: "퇴직금 계산기", description: "환산급여 방식 정확 계산", icon: "Briefcase" },
 { path: "/calc/offer-compare", title: "이직 오퍼 비교", description: "두 회사 총보상·실수령 비교", icon: "Scale" },
 { path: "/calc/bonus-calculators", title: `성과급 계산기 ${bonusCalcCountKo} 모음`, description: "회사별 지급률·세후 실수령", icon: "Gift" },
 { path: "/salary-db/ranking", title: "회사 연봉 순위", description: "업종별 평균 연봉 랭킹", icon: "TrendingUp" },
 ],
 bonus: [
 { path: "/calc/bonus-calculators", title: `성과급 계산기 ${bonusCalcCountKo} 모음`, description: "회사별 최신 지급률·시즌 캘린더 한눈에", icon: "Gift" },
 { path: "/", title: "연봉 실수령액 계산기", description: "성과급 합산 연봉 세후 계산", icon: "Calculator" },
 { path: "/calc/samsung-bonus", title: "삼성전자 성과급 계산기", description: "OPI·TAI 세후 실수령 시뮬", icon: "Gift" },
 { path: "/salary-db", title: "회사별 연봉 데이터베이스", description: `${companyCountPlus} 기업 평균 연봉·복지 비교`, icon: "Building2" },
 { path: "/tools/finance/irp", title: "IRP·연금저축 절세", description: "성과급 세액공제 환급 극대화", icon: "PiggyBank" },
 { path: "/fun/salary-rank", title: "연봉 순위 계산기", description: "내 연봉+성과급 상위 몇 %?", icon: "TrendingUp" },
 { path: "/tools/finance/bonus", title: "성과급 세금 계산기", description: "회사 무관 일반 성과급 세후", icon: "Gift" },
 ],
 loan: [
 { path: "/tools/real-estate/dsr", title: "DSR 계산기", description: "총부채원리금상환비율", icon: "Percent" },
 { path: "/tools/real-estate/ltv", title: "LTV 담보인정비율", description: "주택담보대출 한도", icon: "Scale" },
 { path: "/savings-interest-2026", title: "적금·예금 이자 계산기", description: "정기적금/예금 만기 원리금", icon: "PiggyBank" },
 { path: "/tools/finance/installment", title: "할부 이자 계산기", description: "신용카드 할부·카드론", icon: "CreditCard" },
 { path: "/", title: "연봉 실수령액", description: "내 월급 정확히 계산", icon: "Calculator" },
 ],
 tax: [
 { path: "/income-tax-2026", title: "종합소득세 계산기", description: "8단계 누진세율 + 지방소득세", icon: "Receipt" },
 { path: "/health-insurance-fee-2026", title: "건강보험료 계산기", description: "본인부담 3.595% + 장기요양 합산 약 4.07%", icon: "Heart" },
 { path: "/year-end-tax", title: "연말정산 계산기", description: "환급액 미리 계산", icon: "Receipt" },
 { path: "/tools/finance/bonus", title: "성과급 세금 계산기", description: "2027 연봉합산 세율", icon: "Gift" },
 { path: "/tools/finance/freelance-tax", title: "프리랜서 종합소득세", description: "사업소득 계산", icon: "Laptop" },
 { path: "/tools/finance/irp", title: "IRP·연금저축 절세", description: "최대 900만원 공제", icon: "Building2" },
 // 2026-08-31 — 8/30 신설 연금 인상 계산기 추천망 편입
 { path: "/calc/pension-hike-2027", title: "국민연금 인상 계산기", description: "2027 요율 10% — 매달 더 내는 금액", icon: "TrendingUp" },
 ],
 // 2026-09-05 — L14' 연말정산 클러스터 전용 카테고리. tax 배열 뒤에 append 하면 limit=4 규칙상
 // 어떤 페이지에서도 도달하지 않는다(리뷰 실측) — 허브·공제 계산기·R2 3종만 이 카테고리를 우선 소비하고
 // 나머지 tax 우선 페이지 20여 곳의 추천 4종은 그대로 둔다.
 yearEnd: [
 { path: "/year-end-tax", title: "연말정산 계산기", description: "환급액 미리 계산", icon: "Receipt" },
 { path: "/credit-card-deduction-2026", title: "신용카드 공제 계산기", description: "결제수단별 공제액·한도 계산", icon: "CreditCard" },
 { path: "/rent-tax-credit-2026", title: "월세 세액공제 계산기", description: "요건 판정 + 15%·17% 환급액", icon: "Home" },
 { path: "/medical-tax-credit-2026", title: "의료비 세액공제 계산기", description: "총급여 3% 문턱·실손 차감 계산", icon: "Heart" },
 { path: "/donation-tax-credit-2026", title: "기부금 세액공제 계산기", description: "15%·30% 유형별 한도 자동 판정", icon: "Gift" },
 { path: "/calc/dual-income-year-end", title: "맞벌이 몰아주기 계산기", description: "자녀공제·의료비 최적 배분 비교", icon: "Users" },
 { path: "/calc/dependent-check", title: "부양가족 인적공제 판정기", description: "기본공제 150만원 가능 여부 즉시 판정", icon: "Users" },
 { path: "/calc/child-deduction", title: "자녀공제 계산기", description: "인적공제 + 자녀세액공제 합산", icon: "Heart" },
 ],
 investment: [
 { path: "/savings-interest-2026", title: "적금·예금 이자 계산기", description: "정기적금/예금 단리·복리", icon: "PiggyBank" },
 { path: "/national-pension-estimate-2026", title: "국민연금 예상수령액", description: "가입기간별 월 노령연금", icon: "Building2" },
 { path: "/tools/finance/compound", title: "복리 계산기", description: "적립식 자산 시뮬", icon: "Zap" },
 { path: "/tools/finance/cagr", title: "CAGR 연평균 수익률", description: "투자 기간별 수익률", icon: "TrendingUp" },
 { path: "/fire-calculator", title: "FIRE 조기은퇴", description: "경제적 자유 시뮬", icon: "Flame" },
 ],
 realEstate: [
 { path: "/property-holding-tax-2026", title: "부동산 보유세 계산기", description: "재산세 + 종부세 통합 산출", icon: "Home" },
 { path: "/tools/real-estate/acquisition-tax", title: "취득세 계산기", description: "주택·토지 취득세", icon: "Home" },
 { path: "/auto-tax-2026", title: "자동차세 계산기", description: "배기량·차령·연납 5% 공제", icon: "Calculator" },
 { path: "/tools/real-estate/gift-tax", title: "증여세 계산기", description: "가족 간 증여 한도", icon: "Heart" },
 { path: "/home-loan", title: "주택담보대출", description: "모기지 시뮬레이션", icon: "Home" },
 { path: "/tools/real-estate/dsr", title: "DSR", description: "총부채원리금상환비율", icon: "Percent" },
 ],
 life: [
 { path: "/hub/daily-life", title: "생활·건강·가족 허브", description: "생활비·건강·육아 계산기 모음", icon: "Users" },
 { path: "/tools/life/dutch-pay", title: "더치페이 계산기", description: "인원별 금액 분배", icon: "Users" },
 { path: "/tools/life/fuel-cost", title: "연비·유류비", description: "주유비용 계산", icon: "Fuel" },
 { path: "/tools/life/subscription", title: "구독 비용", description: "월 총 구독료 분석", icon: "CreditCard" },
 { path: "/tools/life/unit-converter", title: "단위 변환기", description: "길이·무게·온도", icon: "RefreshCw" },
 ],
 insurance: [
 { path: "/hub/insurance", title: "보험 점검 허브", description: "보장액·보험료 계산기 모음", icon: "Heart" },
 { path: "/calc/life-insurance-needs", title: "생명보험 필요 보장액", description: "연 소득 × 부양 기간", icon: "Heart" },
 { path: "/calc/auto-insurance-quick", title: "자동차보험 견적", description: "차량가·나이로 추정", icon: "Calculator" },
 { path: "/health-insurance-fee-2026", title: "건강보험료 계산기", description: "직장/지역 가입자 본인 부담", icon: "Heart" },
 { path: "/health-insurance-2026", title: "건강보험료 정산 안내", description: "4월 추가납부·환급 이해", icon: "Heart" },
 ],
 business: [
 { path: "/hub/business", title: "사장님·프리랜서 허브", description: "수익·인건비·세금 계산 모음", icon: "Briefcase" },
 { path: "/calc/business-margin-quick", title: "사업 마진율", description: "매출·원가로 마진율 산출", icon: "TrendingUp" },
 { path: "/calc/employee-cost-quick", title: "직원 인건비", description: "4대보험 포함 회사 실부담", icon: "Users" },
 { path: "/tools/finance/freelance-tax", title: "프리랜서 종합소득세", description: "원천징수·종소세", icon: "Laptop" },
 ],
 health: [
 { path: "/hub/daily-life", title: "생활·건강·가족 허브", description: "건강·생활비 계산기 모음", icon: "Heart" },
 { path: "/calc/bmi-quick", title: "BMI 비만도", description: "체중·신장으로 비만도 판정", icon: "Heart" },
 { path: "/calc/daily-calorie-quick", title: "일일 권장 칼로리", description: "BMR × 활동지수", icon: "Zap" },
 { path: "/tools/health/bmi", title: "BMI 상세 계산기", description: "성인 비만도 기준표", icon: "Heart" },
 ],
 // 2026-11-15 RL-09 (10월 dfcb3db24 PT-09 재착지) — 공무원 봉급 묶음. 교사·경찰·소방·군인 봉급표 4쪽이 salary 폴백
 // (홈·삼성 성과급·주휴수당·통상임금)을 추천하던 문맥 불일치 해소. 2027 봉급표·실수령 계산기를 앞에 둬 각 페이지에
 // 새 내부 링크가 생기게 한다. 2027 카드 설명은 봉급표 공포 전후 모두 맞는 말만 쓴다.
 publicPay: [
 { path: "/civil-servant-pay-2027", title: "2027 공무원 봉급표", description: "9급~5급 호봉별 월급·확정 일정", icon: "TrendingUp" },
 { path: "/calc/civil-servant-net-pay", title: "공무원 월급 실수령액 계산기", description: "기여금·건보·소득세 뺀 세후 월급", icon: "Calculator" },
 { path: "/teacher-pay-2026", title: "교사 호봉표 2026", description: "유·초·중등 교원 호봉별 월급", icon: "Users" },
 { path: "/police-pay-2026", title: "경찰 봉급표 2026", description: "순경~경감 계급·호봉별 월급", icon: "Briefcase" },
 { path: "/firefighter-pay-2026", title: "소방 봉급표 2026", description: "소방사~소방경 계급별 월급", icon: "Flame" },
 { path: "/military-pay-2026", title: "군인 월급 2026", description: "병 봉급표·장병내일준비적금", icon: "PiggyBank" },
 { path: "/civil-servant-pay-2026", title: "공무원 봉급표 2026", description: "일반직 9~5급 호봉별 월급", icon: "Building2" },
 ],
 // 2027 직렬별 봉급표 3종 (2026-12-26 공개) — 같은 직렬 2026 쪽의 첫 카드와 2027 쪽끼리의 카드로만 쓴다(모두 마지막 본문 광고 아래).
 teacherPay2027: [
 { path: "/teacher-pay-2027", title: "2027 교사 봉급표", description: "교원 호봉별 월급·2026년 대비", icon: "Users" },
 ],
 policePay2027: [
 { path: "/police-pay-2027", title: "2027 경찰 봉급표", description: "순경~경정 월급·수당 개정", icon: "Briefcase" },
 ],
 firePay2027: [
 { path: "/firefighter-pay-2027", title: "2027 소방 봉급표", description: "소방사~소방령 월급·수당 개정", icon: "Flame" },
 ],
 // 2026-11-18 R5 CALC2 RL-27 (10월 769045393542 SE-05 재착지) — 시즌 성과급 세금 계산기 4쪽(명절·연말 보너스·성과급 세금·인센티브)의
 // 관련 카드. 종전엔 PATH 키가 없어 salary 폴백(홈·삼성 성과급·주휴수당·통상임금)을 받았다. 카드 4장·높이 불변(광고 위 블록 —
 // 각 쪽 InArticleAd 아래, calc/layout 의 InArticleAd·CoupangBanner·HomeTopAd 위): 문구 폭을 폴백 4장의 줄 수와 같게 맞췄다(10월
 // related-sim·1,123폭 스윕 0, 2026-11-18 서브셋 글꼴 모형 재측정 — 카드 안쪽 폭 104px(320px 화면) 이상에서 행 높이 증가 0).
 // 문구를 고치면 같은 줄 수가 유지되는지 다시 재야 한다(src/lib/__tests__/r5Calc2BonusTaxRelated.test.ts 가 문자열을 고정).
 bonusTax: [
 { path: "/calc/bonus-calculators", title: "대기업별 성과급 계산기", description: "OPI·TAI 등 회사별 실수령", icon: "Gift" },
 { path: "/calc/year-end-bonus-tax", title: "연말보너스 세금 계산기", description: "12월·1월 수령 세후 비교", icon: "Receipt" },
 { path: "/calc/year-end-bonus", title: "성과급 세금 계산기", description: "연봉·성과급 세후 비교", icon: "Calculator" },
 { path: "/calc/incentive-tax", title: "인센티브 분리과세", description: "인센티브 — 벤처 스톡옵션 특례 비교", icon: "TrendingUp" },
 { path: "/calc/holiday-bonus", title: "명절 상여금 계산기", description: "설과 추석 상여금 — 세금과 실수령액", icon: "Gift" },
 { path: "/tools/finance/bonus", title: "성과급 세금 계산기", description: "회사 무관 일반 성과급 세후", icon: "Gift" },
 ],
 // 성과급 퇴직연금(DC) 계산기(2026-12-26 신설) 전용 — 회사별 성과급 → 퇴직연금 비교 → 퇴직금 → IRP 순. 다른 쪽은 쓰지 않는다.
 bonusPension: [
 { path: "/calc/bonus-calculators", title: "대기업별 성과급 계산기", description: "OPI·TAI 등 회사별 실수령", icon: "Gift" },
 { path: "/calc/severance-vs-pension", title: "퇴직금 vs 퇴직연금", description: "DB·DC·IRP 세후 비교", icon: "Scale" },
 { path: "/tools/finance/severance", title: "퇴직금 계산기", description: "환산급여 방식 정확 계산", icon: "Briefcase" },
 { path: "/tools/finance/irp", title: "IRP·연금저축 절세", description: "최대 900만원 공제", icon: "PiggyBank" },
 ],
 family: [
 { path: "/hub/daily-life", title: "생활·건강·가족 허브", description: "결혼·육아 비용 계산 모음", icon: "Users" },
 { path: "/calc/baby-yearly-cost", title: "자녀 양육비 1년차", description: "출산·기저귀·분유 합산", icon: "Heart" },
 { path: "/calc/education-cost-cumulative", title: "교육비 누적", description: "유치원~대학 누적 교육비", icon: "TrendingUp" },
 { path: "/parental-leave", title: "육아휴직 급여", description: "월 급여별 수령액 계산", icon: "Calendar" },
 ],
};

/**
 * /calc/[slug] 동적 계산기의 데이터 category → 추천 카탈로그 키 매핑.
 * 계산기 데이터 전체를 클라이언트 번들에 싣지 않도록, 페이지(서버)에서
 * calc.category 문자열만 prop으로 내려받아 여기서 변환한다.
 * 목적: calc 클러스터 내부 순환 링크 형성 (GSC 발견됨-미색인 해소).
 */
const CALC_DATA_CATEGORY_MAP: Record<string, string[]> = {
 salary: ["salary"],
 tax: ["tax"],
 loan: ["loan"],
 investment: ["investment"],
 "real-estate": ["realEstate", "loan"],
 insurance: ["insurance"],
 business: ["business", "tax"],
 life: ["life"],
 currency: ["life", "investment"],
 health: ["health"],
 family: ["family"],
 career: ["salary", "investment"],
};

/**
 * 경로별 명시적 추천 매핑.
 * 카테고리보다 더 구체적인 cross-link 제공.
 */
const PATH_RECOMMENDATIONS: Record<string, string[]> = {
 "/": ["salary"],
 "/home-loan": ["loan", "realEstate"],
 "/car-loan": ["loan"],
 // 2026-09-05 — L14' 연말정산 클러스터: yearEnd 카테고리 우선(공제 계산기·R2 3종 순환), 부족분 tax
 "/year-end-tax": ["yearEnd", "tax"],
 "/year-end-tax-2027": ["yearEnd", "tax"],
 "/fire-calculator": ["investment", "salary"],
 "/calc/2026-year": ["salary", "tax"],
 // 회사별 성과급 계산기 — bonus 카테고리 우선 (홈 계산기·salary-db·절세로 순환)
 "/calc/samsung-bonus": ["bonus", "tax"],
 "/calc/sk-hynix-bonus": ["bonus", "tax"],
 "/calc/hyundai-bonus": ["bonus", "tax"],
 "/calc/kia-bonus": ["bonus", "tax"],
 "/calc/lg-energy-bonus": ["bonus", "tax"],
 "/calc/hd-hyundai-bonus": ["bonus", "tax"],
 "/calc/naver-bonus": ["bonus", "tax"],
 "/calc/kakao-bonus": ["bonus", "tax"],
 "/calc/posco-bonus": ["bonus", "tax"],
 "/calc/samsung-sdi-bonus": ["bonus", "tax"],
 "/calc/lg-chem-bonus": ["bonus", "tax"],
 "/calc/celltrion-bonus": ["bonus", "tax"],
 "/calc/hyundai-rotem-bonus": ["bonus", "tax"],
 // 확장 10종 (2026-08-15 Phase 3) — 2026-08-23 클러스터 순환 링크 보강
 "/calc/samsung-display-bonus": ["bonus", "tax"],
 "/calc/samsung-biologics-bonus": ["bonus", "tax"],
 "/calc/lg-display-bonus": ["bonus", "tax"],
 "/calc/sk-innovation-bonus": ["bonus", "tax"],
 "/calc/s-oil-bonus": ["bonus", "tax"],
 "/calc/gs-caltex-bonus": ["bonus", "tax"],
 "/calc/doosan-enerbility-bonus": ["bonus", "tax"],
 "/calc/hyundai-mobis-bonus": ["bonus", "tax"],
 "/calc/hanwha-aerospace-bonus": ["bonus", "tax"],
 "/calc/kepco-bonus": ["bonus", "tax"],
 // 성과급 허브 자신의 하단 추천
 "/calc/bonus-calculators": ["bonus", "salary"],
 "/salary-raise-2026": ["salary", "tax"],
 "/tools": ["salary", "loan", "tax"],
 "/tools/loan": ["loan"],
 "/tools/deposit": ["investment"],
 "/tools/finance/bonus": ["tax", "salary"],
 "/tools/finance/severance": ["salary", "tax"],
 "/tools/finance/freelance-tax": ["tax"],
 "/tools/finance/stock-tax": ["tax", "investment"],
 "/tools/finance/cagr": ["investment"],
 "/tools/finance/compound": ["investment"],
 "/tools/finance/installment": ["loan"],
 "/tools/finance/irp": ["tax", "investment"],
 "/tools/finance/vat": ["tax"],
 "/tools/real-estate/acquisition-tax": ["realEstate", "tax"],
 "/tools/real-estate/gift-tax": ["realEstate", "tax"],
 "/tools/real-estate/dsr": ["realEstate", "loan"],
 "/tools/real-estate/ltv": ["realEstate", "loan"],
 "/tools/life/dutch-pay": ["life"],
 "/tools/life/fuel-cost": ["life"],
 "/tools/life/subscription": ["life"],
 "/tools/life/unit-converter": ["life"],
 "/dashboard": ["salary"],
 // 회사 페이지: 회사명 검색 사용자는 본인 연봉 시뮬레이션·연말정산·퇴직금에 관심 높음.
 // 2026-09-11: ["salary","tax"] 는 salary 8종이 limit 4 를 먼저 채워 모든 회사·직업 페이지가
 // [홈, 삼성 성과급, 주휴수당, 통상임금] 동일 4종을 받았다 → 회사 맥락 전용 세트(company)로 교체.
 "/salary-db": ["company", "tax"],
 // 비교 페이지: 두 회사 비교 후 본인 연봉 분석으로 이동 동선
 "/salary-db/compare": ["salary", "tax"],
 // 직업·산업·지역 페이지: 본인 연봉 시뮬레이션/세금 계산기로의 cross-link (세션당 PV ↑)
 "/job": ["company", "tax"],
 "/industry": ["company", "tax"],
 "/region": ["company", "salary"],
 // 2026-09-11 dead-end 해소: 헤더 HOT 계산기 2종이 본문 내 관련 링크 0건이었다
 "/unemployment-benefit": ["salary", "tax"],
 "/parental-leave": ["family", "salary"],
 // 14차 — 7차/11차 신설 시즌 계산기 dead-end 차단
 "/auto-tax-2026": ["realEstate", "tax"],
 "/weekly-holiday-allowance-2026": ["salary"],
 "/income-tax-2026": ["tax", "salary"],
 "/property-holding-tax-2026": ["realEstate", "tax"],
 "/health-insurance-fee-2026": ["tax", "salary"],
 // 건보 정산 가이드 — tax 2순위가 건보료 계산기라 주제 정합 추천이 자동 노출
 "/health-insurance-2026": ["tax", "salary"],
 "/national-pension-estimate-2026": ["investment", "tax"],
 "/savings-interest-2026": ["investment", "loan"],
 // 2026-07-16 — 7월 시즌 신설 페이지 dead-end 차단
 "/minimum-wage-2026": ["salary", "tax"],
 "/minimum-wage-2027": ["salary", "tax"],
 "/tax-reform-2026": ["tax", "realEstate"],
 // 2026-08-08 — 연말정산 롱테일 계산기 3종
 // 2026-09-05 L14' — 공제 계산기 3종은 연말정산 클러스터(yearEnd) 우선, 부족분은 종전 카테고리
 "/credit-card-deduction-2026": ["yearEnd", "tax"],
 "/rent-tax-credit-2026": ["yearEnd", "realEstate"],
 "/medical-tax-credit-2026": ["yearEnd", "tax"],
 // 2026-08-31 — 8/30 신설 정적 계산기 dead-end 차단 (배포 점검 후속)
 "/calc/vacation-pay": ["salary", "tax"],
 "/calc/ordinary-wage": ["salary", "tax"],
 "/calc/annual-leave-days": ["salary"],
 "/calc/pension-hike-2027": ["tax", "investment"],
 // 2026-09-27 — 성과급 내 집 마련 계산기(신설): 성과급 클러스터 → 부동산(취득세·주담대·DSR) 순
 "/calc/bonus-home-plan": ["bonus", "realEstate"],
 "/calc/bonus-dc-pension": ["bonusPension"],
 // 2026-11-18 R5 CALC2 RL-27 (10월 SE-05) — 시즌 성과급 세금 계산기 4쪽은 같은 주제(bonusTax) 순환 우선, 부족분 bonus(limit 4 라 도달 안 함).
 // /calc/january-bonus·/year-end-tax-checklist·/year-end-tax-mid-resign 을 yearEnd 로 돌리는 안은
 // yearEnd 카드 문구가 폴백 4장과 줄 수가 달라 광고 위 높이가 바뀌어 싣지 않는다(10월 판정서: 움직이는 쪽은 매핑만 뺀다).
 // 2026-12-27: /year-end-tax-settlement-2026 은 새로 쓰며 광고 위가 짧아져 yearEnd 로 돌렸다(1px 씩 재서 내려간 광고 0).
 "/year-end-tax-settlement-2026": ["yearEnd", "tax"],
 "/calc/holiday-bonus": ["bonusTax", "bonus"],
 "/calc/year-end-bonus": ["bonusTax", "bonus"],
 "/calc/year-end-bonus-tax": ["bonusTax", "bonus"],
 "/calc/incentive-tax": ["bonusTax", "bonus"],
 // 2026-08-31 — R2 신규 8종 dead-end 차단
 "/calc/dual-income-year-end": ["yearEnd", "tax"],
 "/calc/voluntary-retirement": ["salary", "tax"],
 "/calc/dependent-check": ["yearEnd", "family"],
 // 자녀공제 계산기 — 키 부재로 salary 폴백(홈·삼성·주휴)이 추천되던 문맥 불일치 해소 (2026-09-05 L14')
 "/calc/child-deduction": ["yearEnd", "family"],
 "/calc/smb-income-tax-break": ["tax", "salary"],
 "/calc/offer-compare": ["salary", "tax"],
 "/donation-tax-credit-2026": ["yearEnd", "tax"],
 "/health-insurance-dependent": ["tax", "salary"],
 "/social-insurance-rates-2027": ["tax", "salary"],
 // 2026-09-27 — 공무원 월급 실수령액 계산기 (카테고리 배열은 그대로, 경로 매핑만 추가)
 "/calc/civil-servant-net-pay": ["salary", "tax"],
 // 2026-11-15 RL-09 (dfcb3db24 PT-09) — 봉급표 4쪽은 공무원 봉급 묶음 우선 (limit 4 그대로, /civil-servant-pay-2026·2027 은 매핑 없음)
 // 2027-01 — 교사·경찰·소방은 같은 직렬의 2027 쪽을 첫 카드로
 "/teacher-pay-2026": ["teacherPay2027", "publicPay", "salary"],
 "/police-pay-2026": ["policePay2027", "publicPay", "salary"],
 "/firefighter-pay-2026": ["firePay2027", "publicPay", "salary"],
 "/military-pay-2026": ["publicPay", "salary"],
 "/teacher-pay-2027": ["policePay2027", "firePay2027", "publicPay", "salary"],
 "/police-pay-2027": ["firePay2027", "teacherPay2027", "publicPay", "salary"],
 "/firefighter-pay-2027": ["policePay2027", "teacherPay2027", "publicPay", "salary"],
};

/**
 * 주어진 경로에 대해 추천할 다른 계산기 N개 반환.
 * 우선순위: PATH_RECOMMENDATIONS → category fallback → salary 기본값.
 * 자기 자신(currentPath)은 자동 제외.
 *
 * exclude(2026-09-12 S2-3): 같은 페이지의 위 블록(NextActions·/calc 결과 핀)이 이미 보여준 href.
 * 제외된 자리는 아래 salary 폴백이 다시 채워 반환 개수가 limit 그대로다 — "제외 + 채움"만 허용.
 * 블록 개수가 줄면 그 아래 광고의 위치가 올라가므로(2026-08-16 규칙) exclude 로 개수를 줄이지 말 것.
 * 게이트: src/lib/__tests__/nextLinkDedup.test.ts (표본 페이지 전부 length 4 유지).
 */
export function getRelatedCalculators(
 currentPath: string,
 limit = 4,
 calcCategory?: string,
 exclude?: readonly string[]
): RelatedItem[] {
 // /salary/[amount] 같은 동적 경로 처리
 const normalizedPath = currentPath.startsWith("/salary/")
 ? "/"
 : currentPath.startsWith("/salary-db/compare/")
 ? "/salary-db/compare"
 : currentPath.startsWith("/salary-db/")
 ? "/salary-db"
 : currentPath.startsWith("/job/")
 ? "/job"
 : currentPath.startsWith("/industry/")
 ? "/industry"
 : currentPath.startsWith("/region/")
 ? "/region"
 : currentPath;

 // /calc/[slug]: 명시 매핑이 없으면 계산기 데이터 category 기반으로 같은
 // 클러스터(허브+형제 계산기)를 추천 — 이전엔 전부 salary 폴백이라 calc
 // 내부 순환 링크가 0이었음.
 const calcClusterCategories =
 !PATH_RECOMMENDATIONS[normalizedPath] &&
 normalizedPath.startsWith("/calc/") &&
 calcCategory
 ? CALC_DATA_CATEGORY_MAP[calcCategory]
 : undefined;

 const categories =
 PATH_RECOMMENDATIONS[normalizedPath] || calcClusterCategories || ["salary"];
 const seen = new Set<string>([currentPath, normalizedPath, ...(exclude ?? [])]);
 const items: RelatedItem[] = [];

 for (const category of categories) {
 const recs = CATEGORY_RECOMMENDATIONS[category] || [];
 for (const item of recs) {
 if (seen.has(item.path) || items.length >= limit) continue;
 items.push(item);
 seen.add(item.path);
 }
 if (items.length >= limit) break;
 }

 // 부족하면 salary로 채움
 if (items.length < limit) {
 const fallback = CATEGORY_RECOMMENDATIONS.salary || [];
 for (const item of fallback) {
 if (seen.has(item.path) || items.length >= limit) continue;
 items.push(item);
 seen.add(item.path);
 }
 }

 return items.slice(0, limit);
}
