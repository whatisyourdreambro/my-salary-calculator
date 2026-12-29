// src/lib/simpleCalculators/batch2.ts
// 부동산 10 + 보험 8 + 사업자 8 + 일상 14 + 건강 5 + 결혼육아 5 = 50개

import type { CalculatorDef } from "./types";
import { EMPLOYER_ONLY_RATES_2026, INSURANCE_RATES_2026, RENT_CREDIT_2026, calcIncomeTax2026 } from "@/lib/taxConstants2026";
import { UNEMPLOYMENT_BENEFIT_2026, unemploymentDailyLowerBound } from "@/config/unemploymentBenefit";
import { CUT_FROM, WITHHOLDING, grossFor, withheld, type WithholdingKind } from "@/lib/withholding";
// 이자율 0% 극한 처리 정본 (batch1 과 동일 사유 — i=0 에서 NaN 방지)
import { annuityPayment, annuityPrincipal, monthlyRate } from "./finance";

const REAL_ESTATE: CalculatorDef[] = [
 {
 slug: "mortgage-monthly-quick",
 title: "주택담보대출 월 상환",
 description: "원리금균등 방식 주담대 월 상환액",
 category: "real-estate",
 categoryLabel: "부동산",
 keywords: ["주담대", "주택담보대출 월"],
 // 사이트맵 lastmod(간이 계산기 유일한 날짜) — N2-simple-calc-01 사실 정정(보금자리론 11/9 공시)을 실제로 고친 날(KST). 화면에는 날짜가 없다.
 publishedAt: "2026-11-15",
 fields: [
 { name: "amount", label: "대출액", defaultValue: 300000000, suffix: "원" },
 { name: "rate", label: "금리", defaultValue: 4, suffix: "%" },
 { name: "years", label: "기간", defaultValue: 30, suffix: "년" },
 ],
 compute: ({ amount, rate, years }) => {
 // 기간 0년은 계산 불가(NaN) — 종전에는 총 이자 -300,000,000원이 정상 결과로 보였다(2026-11-15 감사 simple-calc-b01-F02).
 // batch1 의 대출 월 상환액·대출 총 이자와 같은 가드(46141dbea). 0.5년 같은 소수 기간은 그대로 계산한다.
 if (years <= 0) return { primary: { label: "월 상환액", value: NaN, suffix: "원" } };
 const n = years * 12;
 const monthly = annuityPayment(amount, monthlyRate(rate), n);
 return {
 primary: { label: "월 상환액", value: Math.round(monthly), suffix: "원" },
 secondary: [{ label: "총 이자", value: Math.round(monthly * n - amount), suffix: "원" }],
 };
 },
 },
 {
 slug: "jeonse-loan-cost",
 title: "전세대출 월 이자",
 description: "전세금 + 이자율 → 월 이자 부담",
 category: "real-estate",
 categoryLabel: "부동산",
 keywords: ["전세대출", "전세 이자"],
 fields: [
 { name: "amount", label: "전세대출", defaultValue: 200000000, suffix: "원" },
 { name: "rate", label: "금리", defaultValue: 3.5, suffix: "%" },
 ],
 compute: ({ amount, rate }) => {
 const monthly = (amount * rate) / 100 / 12;
 return {
 primary: { label: "월 이자", value: Math.round(monthly), suffix: "원" },
 secondary: [{ label: "연 이자", value: Math.round(monthly * 12), suffix: "원" }],
 };
 },
 },
 {
 slug: "monthly-rent-tax-credit-quick",
 title: "월세 세액공제 환급",
 description: "월세 × 12 × 17% (총급여 5,500만 이하 기준)",
 category: "real-estate",
 categoryLabel: "부동산",
 keywords: ["월세 세액공제", "월세 환급"],
 fields: [
 { name: "monthly", label: "월세", defaultValue: 600000, suffix: "원" },
 ],
 compute: ({ monthly }) => {
 // 조특법 §95의2 현행 — 한도 연 1,000만원 (RENT_CREDIT_2026 정본.
 // 2026-08 점검: 구법 750만 한도 잔재 정정)
 const yearly = monthly * 12;
 const cap = Math.min(yearly, RENT_CREDIT_2026.CAP);
 const credit = cap * RENT_CREDIT_2026.RATE_HIGH;
 return {
 primary: { label: "예상 환급액", value: Math.round(credit), suffix: "원" },
 secondary: [{ label: "공제 한도 적용", value: cap, suffix: "원" }],
 note: "무주택 세대, 2026년 낸 월세 한도 1,000만원. 총급여 5,500만 이하 17%, 8,000만 이하 15%(초과는 대상 아님).",
 };
 },
 },
 {
 slug: "housing-affordability-quick",
 title: "내가 살 수 있는 집값",
 description: "자기자본 + DSR 한도 → 매수 가능 가격",
 category: "real-estate",
 categoryLabel: "부동산",
 keywords: ["집값 한도", "내 연봉 집"],
 fields: [
 { name: "yearly", label: "연봉", defaultValue: 60000000, suffix: "원" },
 { name: "savings", label: "자기자본", defaultValue: 100000000, suffix: "원" },
 { name: "rate", label: "금리", defaultValue: 4, suffix: "%" },
 ],
 compute: ({ yearly, savings, rate }) => {
 const monthlyLimit = (yearly * 0.4) / 12;
 const n = 30 * 12;
 const loan = annuityPrincipal(monthlyLimit, monthlyRate(rate), n);
 const totalAffordable = loan + savings;
 return {
 primary: { label: "매수 가능 가격", value: Math.round(totalAffordable), suffix: "원" },
 secondary: [
 { label: "대출 한도 (DSR 40%)", value: Math.round(loan), suffix: "원" },
 { label: "자기자본", value: savings, suffix: "원" },
 ],
 };
 },
 },
 {
 slug: "rental-yield",
 title: "임대 수익률",
 description: "월세 × 12 ÷ 매수가 = 연 수익률",
 category: "real-estate",
 categoryLabel: "부동산",
 keywords: ["임대 수익률", "월세 수익률"],
 fields: [
 { name: "price", label: "매수가", defaultValue: 100000000, suffix: "원" },
 { name: "monthly", label: "월세", defaultValue: 500000, suffix: "원" },
 ],
 compute: ({ price, monthly }) => {
 const yearly = monthly * 12;
 const rate = (yearly / price) * 100;
 return {
 primary: { label: "연 임대 수익률", value: rate, suffix: "%" },
 secondary: [{ label: "연 월세 수입", value: yearly, suffix: "원" }],
 };
 },
 },
 {
 slug: "area-conversion",
 title: "평·제곱미터 변환",
 description: "1평 ≈ 3.3058㎡",
 category: "real-estate",
 categoryLabel: "부동산",
 keywords: ["평수 계산", "평 제곱미터"],
 fields: [{ name: "pyeong", label: "평", defaultValue: 25, suffix: "평" }],
 compute: ({ pyeong }) => {
 const sqm = pyeong * 3.3058;
 return {
 primary: { label: "제곱미터", value: sqm, suffix: "㎡" },
 secondary: [{ label: "1평", value: 3.3058, suffix: "㎡" }],
 };
 },
 },
 {
 slug: "moving-cost-quick",
 title: "이사 비용 추정",
 description: "거주 평수·평당 단가 → 이사비 추정",
 category: "real-estate",
 categoryLabel: "부동산",
 keywords: ["이사 비용", "이사 견적"],
 fields: [
 { name: "pyeong", label: "거주 평수", defaultValue: 25, suffix: "평" },
 { name: "perPyeong", label: "평당 이사비", defaultValue: 100000, suffix: "원" },
 ],
 compute: ({ pyeong, perPyeong }) => {
 const moving = pyeong * perPyeong;
 const cleaning = pyeong * 20000;
 return {
 primary: { label: "예상 총 비용", value: Math.round(moving + cleaning + 200000), suffix: "원" },
 secondary: [
 { label: "이사 (포장이사)", value: moving, suffix: "원" },
 { label: "입주 청소", value: cleaning, suffix: "원" },
 { label: "기타 (등기·인터넷 이전)", value: 200000, suffix: "원" },
 ],
 };
 },
 },
 {
 slug: "real-estate-flip-cost",
 title: "단기 매매 부대비용",
 description: "부동산 매매 시 발생하는 모든 부대비용 합산",
 category: "real-estate",
 categoryLabel: "부동산",
 keywords: ["부동산 부대비용", "취득세 등기"],
 fields: [
 { name: "price", label: "매수가", defaultValue: 500000000, suffix: "원" },
 ],
 compute: ({ price }) => {
 // 취득세 (1주택 유상취득 기준 구간식):
 // 6억 이하 1% / 6~9억 (가액(억)×2/3 − 3)% 슬라이딩 / 9억 초과 3%
 let acqRate = 0.01;
 if (price > 900000000) acqRate = 0.03;
 else if (price > 600000000) acqRate = Math.round(((price * 2) / 300000000 - 3) * 100) / 10000;
 const acquisitionTax = price * acqRate;
 const educationTax = acquisitionTax * 0.1; // 지방교육세 = 취득세율의 1/10
 // 중개보수 상한요율 구간식 (주택 매매, 절대 상한액 없음 — 구간별 한도만 존재)
 let brokerage = 0;
 if (price < 50000000) brokerage = Math.min(price * 0.006, 250000);
 else if (price < 200000000) brokerage = Math.min(price * 0.005, 800000);
 else if (price < 900000000) brokerage = price * 0.004;
 else if (price < 1200000000) brokerage = price * 0.005;
 else if (price < 1500000000) brokerage = price * 0.006;
 else brokerage = price * 0.007;
 const registration = price * 0.002;
 const total = acquisitionTax + educationTax + brokerage + registration + 1000000;
 return {
 primary: { label: "총 부대비용", value: Math.round(total), suffix: "원" },
 secondary: [
 { label: "취득세 (1주택 기준)", value: Math.round(acquisitionTax), suffix: "원" },
 { label: "지방교육세 (취득세율×1/10)", value: Math.round(educationTax), suffix: "원" },
 { label: "중개보수 (상한요율)", value: Math.round(brokerage), suffix: "원" },
 { label: "등기비용", value: Math.round(registration), suffix: "원" },
 ],
 note: "중개보수는 상한요율 기준(협의 가능). 전용 85㎡ 초과는 농어촌특별세 0.2% 별도, 다주택자는 취득세 중과.",
 };
 },
 },
 {
 slug: "jeonse-vs-monthly-cost",
 title: "전세 vs 월세 월 비용",
 description: "전세대출 이자 + 기회비용 vs 월세 비교",
 category: "real-estate",
 categoryLabel: "부동산",
 keywords: ["전세 월세 비교", "전세 vs 월세"],
 fields: [
 { name: "jeonse", label: "전세금", defaultValue: 200000000, suffix: "원" },
 { name: "loanRate", label: "전세대출 금리", defaultValue: 4, suffix: "%" },
 { name: "loanRatio", label: "대출 비율", defaultValue: 70, suffix: "%" },
 { name: "monthly", label: "월세 (비교)", defaultValue: 800000, suffix: "원" },
 ],
 compute: ({ jeonse, loanRate, loanRatio, monthly }) => {
 const loan = jeonse * (loanRatio / 100);
 const ownEquity = jeonse - loan;
 const interest = (loan * loanRate) / 100 / 12;
 const opportunity = (ownEquity * 5) / 100 / 12;
 const totalJeonse = interest + opportunity;
 return {
 primary: { label: "전세 월 실비용", value: Math.round(totalJeonse), suffix: "원" },
 secondary: [
 { label: "월세", value: monthly, suffix: "원" },
 { label: "전세가 유리한 차이", value: monthly - totalJeonse, suffix: "원" },
 ],
 note: "자기자본의 기회비용은 연 5%로 가정.",
 };
 },
 },
 {
 slug: "deposit-equivalent",
 title: "월세 → 전세금 환산",
 description: "월세를 전세로 바꾸면 보증금은 얼마?",
 category: "real-estate",
 categoryLabel: "부동산",
 keywords: ["월세 전세 환산", "전월세 변환"],
 fields: [
 { name: "monthly", label: "월세", defaultValue: 800000, suffix: "원" },
 { name: "deposit", label: "현재 보증금", defaultValue: 50000000, suffix: "원" },
 { name: "rate", label: "전월세 전환율", defaultValue: 5, suffix: "%" },
 ],
 compute: ({ monthly, deposit, rate }) => {
 const additionalJeonse = (monthly * 12) / (rate / 100);
 return {
 primary: { label: "환산 전세금", value: Math.round(deposit + additionalJeonse), suffix: "원" },
 secondary: [{ label: "월세 → 전세 추가분", value: Math.round(additionalJeonse), suffix: "원" }],
 note: "입력한 전월세 전환율로 환산한 산술값입니다. 기본값 5%는 계산 예시이며 계약 조건과 전환 방향별 적용 기준을 확인하세요.",
 };
 },
 },
];

const INSURANCE: CalculatorDef[] = [
 {
 slug: "auto-insurance-quick",
 title: "자동차보험 견적 추정",
 description: "차량가·운전자 나이 → 보험료 추정",
 category: "insurance",
 categoryLabel: "보험",
 keywords: ["자동차보험", "자동차 보험료"],
 fields: [
 { name: "carPrice", label: "차량가", defaultValue: 30000000, suffix: "원" },
 { name: "age", label: "운전자 나이", defaultValue: 35, suffix: "세" },
 ],
 compute: ({ carPrice, age }) => {
 const base = carPrice * 0.025;
 const ageFactor = age < 26 ? 1.6 : age < 30 ? 1.3 : age < 50 ? 1.0 : 1.1;
 const yearly = base * ageFactor;
 return {
 primary: { label: "예상 연 보험료", value: Math.round(yearly), suffix: "원" },
 secondary: [{ label: "월 환산", value: Math.round(yearly / 12), suffix: "원" }],
 note: "가정값 추정. 실제는 견적 확인.",
 };
 },
 },
 {
 slug: "life-insurance-needs",
 title: "생명보험 필요 보장액",
 description: "연 소득 70% × 부양 기간 = 보장액",
 category: "insurance",
 categoryLabel: "보험",
 keywords: ["생명보험", "사망보험금"],
 fields: [
 { name: "income", label: "연 소득", defaultValue: 60000000, suffix: "원" },
 { name: "years", label: "부양 기간", defaultValue: 10, suffix: "년" },
 ],
 compute: ({ income, years }) => {
 const target = income * 0.7 * years;
 return {
 primary: { label: "권장 보장액", value: Math.round(target), suffix: "원" },
 note: "소득의 70% × 부양 기간. 자녀 교육·주거비 별도 추가.",
 };
 },
 },
 {
 slug: "medical-expense-coverage",
 title: "실손보험 청구 가능액",
 description: "본인부담금 - 면책금 = 청구 가능액",
 category: "insurance",
 categoryLabel: "보험",
 keywords: ["실손보험 청구", "병원비 환급"],
 // 사이트맵 lastmod(간이 계산기 유일한 날짜) — R5 CALC2 사실 정정을 실제로 고친 날(KST). 화면에는 날짜가 없다.
 publishedAt: "2026-11-18",
 fields: [
 { name: "expense", label: "본인부담 의료비", defaultValue: 1000000, suffix: "원" },
 { name: "deductible", label: "면책금", defaultValue: 30000, suffix: "원" },
 { name: "coverage", label: "보장률", defaultValue: 90, suffix: "%" },
 ],
 compute: ({ expense, deductible, coverage }) => {
 const claimable = Math.max(0, (expense - deductible) * (coverage / 100));
 return {
 primary: { label: "예상 환급액", value: Math.round(claimable), suffix: "원" },
 };
 },
 },
 {
 slug: "cancer-insurance-needs",
 title: "암보험 권장 보장액",
 description: "암 진단·수술·항암치료 비용 추정",
 category: "insurance",
 categoryLabel: "보험",
 keywords: ["암보험", "암 진단 보장"],
 fields: [{ name: "monthly", label: "현재 월 생활비", defaultValue: 3000000, suffix: "원" }],
 compute: ({ monthly }) => {
 const target = monthly * 36 + 30000000;
 return {
 primary: { label: "권장 보장액", value: target, suffix: "원" },
 note: "치료기간 3년 생활비 + 의료비 3천만 가정.",
 };
 },
 },
 {
 slug: "fire-insurance-quick",
 title: "화재보험 보장 한도",
 description: "주택 가격 × 80% = 보장 한도",
 category: "insurance",
 categoryLabel: "보험",
 keywords: ["화재보험", "주택 화재"],
 fields: [{ name: "home", label: "주택 평가액", defaultValue: 500000000, suffix: "원" }],
 compute: ({ home }) => {
 const target = home * 0.8;
 const monthly = (target * 0.0008) / 12;
 return {
 primary: { label: "권장 보장액", value: Math.round(target), suffix: "원" },
 secondary: [{ label: "월 보험료 추정", value: Math.round(monthly), suffix: "원" }],
 };
 },
 },
 {
 slug: "travel-insurance-quick",
 title: "여행자 보험 권장",
 description: "여행 일수 × 1일 보험료 추정",
 category: "insurance",
 categoryLabel: "보험",
 keywords: ["여행자보험", "여행 보험"],
 fields: [
 { name: "days", label: "여행 일수", defaultValue: 7, suffix: "일" },
 { name: "rate", label: "1일 보험료", defaultValue: 3000, suffix: "원" },
 ],
 compute: ({ days, rate }) => {
 const total = days * rate;
 return {
 primary: { label: "예상 보험료", value: total, suffix: "원" },
 note: "선진국 일 1,500~3,000원, 위험국 5,000원+.",
 };
 },
 },
 {
 slug: "pet-insurance-quick",
 title: "반려동물 보험료",
 description: "강아지·고양이 보험 월 보험료 추정",
 category: "insurance",
 categoryLabel: "보험",
 keywords: ["반려동물 보험", "펫보험"],
 fields: [
 { name: "age", label: "반려동물 나이", defaultValue: 3, suffix: "세" },
 ],
 compute: ({ age }) => {
 const base = 30000;
 const ageFactor = age < 5 ? 1 : age < 10 ? 1.5 : 2.5;
 const monthly = base * ageFactor;
 return {
 primary: { label: "월 보험료 추정", value: Math.round(monthly), suffix: "원" },
 note: "보장 범위·동물 종류·과거 병력에 따라 차이 큼.",
 };
 },
 },
 {
 slug: "child-insurance-needs",
 title: "어린이보험 권장",
 description: "0~30세 보장 어린이종합보험 보험료 추정",
 category: "insurance",
 categoryLabel: "보험",
 keywords: ["어린이보험", "자녀 보험"],
 fields: [{ name: "age", label: "자녀 나이", defaultValue: 5, suffix: "세" }],
 compute: ({ age }) => {
 const monthly = age < 5 ? 70000 : age < 10 ? 80000 : 100000;
 return {
 primary: { label: "월 보험료 추정", value: monthly, suffix: "원" },
 note: "나이 구간별 가정값. 보장 범위에 따라 차이 큼.",
 };
 },
 },
];

const BUSINESS: CalculatorDef[] = [
 {
 slug: "business-margin-quick",
 title: "사업 마진율 계산",
 description: "(매출 - 원가) ÷ 매출 = 마진율",
 category: "business",
 categoryLabel: "사업자",
 keywords: ["마진율", "이익률"],
 fields: [
 { name: "revenue", label: "매출", defaultValue: 100000000, suffix: "원" },
 { name: "cost", label: "원가", defaultValue: 60000000, suffix: "원" },
 ],
 compute: ({ revenue, cost }) => {
 const profit = revenue - cost;
 const margin = (profit / revenue) * 100;
 return {
 primary: { label: "마진율", value: margin, suffix: "%" },
 secondary: [{ label: "순이익", value: profit, suffix: "원" }],
 };
 },
 },
 {
 slug: "hourly-billing-rate",
 title: "프리랜서 시간당 청구가",
 description: "목표 연봉 ÷ 가능 근무시간 = 시간당 단가",
 category: "business",
 categoryLabel: "사업자",
 keywords: ["프리랜서 시간당", "시급 청구"],
 fields: [
 { name: "target", label: "목표 연 수입", defaultValue: 80000000, suffix: "원" },
 { name: "hours", label: "주 가능 시간", defaultValue: 30, suffix: "시간", min: 1 },
 ],
 compute: ({ target, hours }) => {
 const yearlyHours = hours * 48;
 const rate = target / yearlyHours;
 return {
 primary: { label: "시간당 청구가", value: Math.round(rate), suffix: "원" },
 secondary: [{ label: "연 가능 작업시간", value: yearlyHours, suffix: "시간" }],
 note: "휴가·세금·운영비 등 30% 마진 추가 권장.",
 };
 },
 },
 {
 slug: "employee-cost-quick",
 title: "인건비 계산기",
 description: "월급 + 4대보험 회사 몫 + 퇴직금",
 lead: "직원 한 명에게 드는 한 달 인건비를 계산합니다.",
 seo: {
 title: "인건비 계산기 2026: 4대보험·퇴직금까지 회사 부담",
 description: "직원 월급을 넣으면 회사가 한 달에 쓰는 돈이 나옵니다. 월급에 국민연금·건강보험·고용보험·산재보험의 회사 몫과 퇴직금 적립액을 더합니다. 2026년 요율로 월급의 약 20%가 더 듭니다.",
 },
 category: "business",
 categoryLabel: "사업자",
 keywords: ["인건비 계산기", "인건비 계산", "직원 인건비", "4대보험 회사 부담금", "알바 인건비", "직원 비용"],
 publishedAt: "2026-11-17",
 modifiedAt: "2026-12-28",
 fields: [{ name: "monthly", label: "월 급여", defaultValue: 3000000, suffix: "원" }],
 compute: ({ monthly }) => {
 // 회사 부담 = 국민연금 + 건강보험(장기요양 포함) + 고용보험(실업급여 + 150인 미만 고용안정·직능개발) + 산재 평균 — 2026년 약 11.44%
 // 2026 요율 고정 — 설명·공식·FAQ·유의사항이 2026 값(약 11.4%·× 11.44%·국민연금 4.75%·건강 3.595%)을 적으므로 1/1 포인터(CURRENT_RATES_YEAR)를
 // 따르지 않는다. 2027 요율 확정 시 compute 와 문구를 한 번에 바꾼다(docs/next-upgrade-plan-2026-09-11.md §5, RL-44).
 const R = INSURANCE_RATES_2026;
 const employerRate = R.NATIONAL_PENSION + R.HEALTH_INSURANCE * (1 + R.LONG_TERM_CARE_RATIO) + R.EMPLOYMENT_INSURANCE
 + EMPLOYER_ONLY_RATES_2026.EMPLOYMENT_STABILITY_UNDER_150 + EMPLOYER_ONLY_RATES_2026.INDUSTRIAL_ACCIDENT_AVG;
 const insurance = monthly * employerRate;
 const severance = monthly / 12;
 const total = monthly + insurance + severance;
 return {
 primary: { label: "월 총 인건비", value: Math.round(total), suffix: "원" },
 secondary: [
 { label: "월 급여", value: monthly, suffix: "원" },
 { label: "4대보험 회사부담", value: Math.round(insurance), suffix: "원" },
 { label: "퇴직금 월 적립", value: Math.round(severance), suffix: "원" },
 ],
 };
 },
 },
 {
 slug: "business-cashflow-runway",
 title: "사업 자금 runway",
 description: "보유 자금 ÷ 월 지출 = 유지 개월수",
 category: "business",
 categoryLabel: "사업자",
 keywords: ["스타트업 runway", "자금 유지"],
 fields: [
 { name: "cash", label: "보유 현금", defaultValue: 50000000, suffix: "원" },
 { name: "burn", label: "월 지출", defaultValue: 5000000, suffix: "원" },
 ],
 compute: ({ cash, burn }) => {
 const months = cash / burn;
 return {
 primary: { label: "Runway", value: months, suffix: "개월" },
 note: "12개월+ 유지 권장. 6개월 이하면 긴급 자금 조달 필요.",
 };
 },
 },
 {
 // 2026-12-27: '프리랜서 연 수입 시뮬'(찾는 사람이 없던 이름)을 원천징수 계산기로 바꿨다. 셈과 근거는 lib/withholding.ts
 slug: "freelancer-yearly-quick",
 title: "3.3% 계산기",
 description: "프리랜서·알바 세금",
 lead: "3.3%(2027년 지급분부터 2.2%)를 떼고 받는 돈을 계산합니다.",
 seo: {
 title: "3.3% 계산기: 프리랜서·알바 세금, 2027년부터 2.2%",
 description: "금액을 넣으면 3.3%를 떼고 받는 돈과 소득세, 지방소득세가 나옵니다. 2027년 1월 1일 지급분부터는 2.2%, 강연료와 원고료는 8.8%입니다. 받을 돈에서 계약 금액을 거꾸로 구할 수도 있습니다.",
 },
 exact: true,
 category: "business",
 categoryLabel: "사업자",
 keywords: ["3.3% 계산기", "3.3 계산기", "프리랜서 3.3 계산기", "알바 세금 계산기", "원천징수 계산기", "사업소득세 계산기", "2.2% 계산기", "8.8% 계산기"],
 modifiedAt: "2026-12-28",
 fields: [
 { name: "amount", label: "금액", defaultValue: 1000000, suffix: "원", max: 1e12 },
 {
 name: "way", label: "넣은 금액", defaultValue: 0, beside: "amount",
 choices: [
 { value: 0, label: "세금 떼기 전", say: "금액으로 받는 돈 계산" },
 { value: 1, label: "통장에 받을 돈", say: "으로 계약 금액을 거꾸로 계산" },
 ],
 },
 {
 name: "rate", label: "떼는 세율", hint: "돈 받는 날 기준", defaultValue: 33, later: { from: CUT_FROM, value: 22 },
 choices: [
 { value: 33, label: "3.3%", caption: "2026년", say: "12월 31일까지 받는 대금" },
 { value: 22, label: "2.2%", caption: "2027년~", say: "1월 1일부터 받는 대금" },
 { value: 34, label: "3.3%", caption: "병원·보험", say: "의료보건, 보험모집, 방문판매, 음료 배달은 2027년에도 3.3%" },
 { value: 88, label: "8.8%", caption: "강연·원고", say: "강연료, 원고료 같은 기타소득" },
 ],
 },
 ],
 compute: ({ amount, way, rate }) => {
 const kind = (Object.hasOwn(WITHHOLDING, rate) ? rate : 33) as WithholdingKind;
 const cut = withheld(way === 1 ? grossFor(amount, kind) : amount, kind);
 const { percent } = WITHHOLDING[kind];
 // 8.8%: 한 번에 받는 돈이 12만 5,000원까지면 기타소득금액이 5만원 이하라 세금이 없다(소득세법 제84조)
 const free = kind === 88 && cut.gross > 0 && cut.tax === 0;
 return {
 primary: { label: way === 1 ? "계약할 금액 (세금 떼기 전)" : "통장에 들어오는 돈", value: way === 1 ? cut.gross : cut.net, suffix: "원" },
 secondary: [
 { label: free ? "소득세 (12만 5,000원까지 없음)" : `소득세 ${percent}%`, value: cut.income, suffix: "원" },
 { label: `지방소득세 ${percent / 10}%`, value: cut.local, suffix: "원" },
 { label: "1년(12번) 떼는 세금", value: cut.tax * 12, suffix: "원" },
 { label: "1년(12번) 받는 돈", value: cut.net * 12, suffix: "원" },
 ],
 };
 },
 },
 {
 slug: "simple-vs-general-vat",
 title: "간이과세자 vs 일반과세자",
 description: "매출별 부담 부가세 비교",
 category: "business",
 categoryLabel: "사업자",
 keywords: ["간이과세", "일반과세"],
 fields: [
 { name: "revenue", label: "연 매출", defaultValue: 60000000, suffix: "원" },
 { name: "purchase", label: "연 매입", defaultValue: 20000000, suffix: "원" },
 { name: "simpleRate", label: "간이세율 (업종)", defaultValue: 3, suffix: "%" },
 ],
 compute: ({ revenue, purchase, simpleRate }) => {
 // 간이과세자는 해당 과세기간 공급대가 합계가 4,800만원 미만이면 납부의무 면제(부가가치세법 제69조 제1항).
 // 종전에는 매출 4,000만원에도 간이 부가세 120만원을 표시했다 (2026-10-05 감사 code56-03). 기본값(6,000만원)은 그대로.
 const simpleExempt = revenue < 48_000_000;
 const simpleVat = simpleExempt ? 0 : revenue * (simpleRate / 100);
 const generalVat = revenue * 0.1 - purchase * 0.1;
 return {
 primary: { label: "간이 부가세", value: Math.round(simpleVat), suffix: "원" },
 secondary: [
 { label: "일반 부가세", value: Math.round(generalVat), suffix: "원" },
 { label: "간이 절감액", value: Math.round(generalVat - simpleVat), suffix: "원" },
 ],
 note: simpleExempt
 ? "연 공급대가 4,800만원 미만 간이과세자는 부가세 납부의무 면제(부가가치세법 69조). 일반과세자는 면제 없음."
 : "연 매출 1억 400만원 미만 간이과세 가능(2024-07 상향, 부동산임대·과세유흥업은 4,800만원). 매입 비중 작으면 간이가 유리.",
 };
 },
 },
 {
 slug: "corporate-tax-quick",
 title: "법인세 간편 계산",
 description: "2026.1.1. 이후 개시 사업연도 일반 영리법인 4단계 누진",
 category: "business",
 categoryLabel: "사업자",
 keywords: ["법인세", "법인세 계산"],
 fields: [{ name: "base", label: "과세표준", defaultValue: 100000000, suffix: "원" }],
 compute: ({ base }) => {
 let tax = 0;
 if (base <= 200000000) tax = base * 0.10;
 else if (base <= 20000000000) tax = 20000000 + (base - 200000000) * 0.20;
 else if (base <= 300000000000)
 tax = 20000000 + 19800000000 * 0.20 + (base - 20000000000) * 0.22;
 else tax = base * 0.25 - 9420000000;
 return {
 primary: { label: "법인세", value: Math.round(tax), suffix: "원" },
 secondary: [{ label: "지방소득세 추정 (법인세 × 10%)", value: Math.round(tax * 0.1), suffix: "원" }],
 };
 },
 },
 {
 slug: "side-business-net",
 title: "부업 순수입",
 description: "총수입 - 필요경비 - 종소세 = 순수입",
 category: "business",
 categoryLabel: "사업자",
 keywords: ["부업 순수입", "N잡 세후"],
 // 사이트맵 lastmod(간이 계산기 유일한 날짜) — R5 CALC2 사실 정정을 실제로 고친 날(KST). 화면에는 날짜가 없다.
 publishedAt: "2026-11-18",
 fields: [
 { name: "revenue", label: "연 부업 수입", defaultValue: 12000000, suffix: "원" },
 { name: "expense", label: "필요경비", defaultValue: 3000000, suffix: "원" },
 ],
 compute: ({ revenue, expense }) => {
 const taxable = Math.max(0, revenue - expense);
 // 부업 소득 단독 과세 가정 — 2026 누진세율 8구간(정본) 적용
 const tax = calcIncomeTax2026(taxable);
 return {
 primary: { label: "예상 순수입", value: Math.round(taxable - tax), suffix: "원" },
 secondary: [
 { label: "예상 세금", value: Math.round(Math.max(0, tax)), suffix: "원" },
 { label: "월 평균", value: Math.round((taxable - tax) / 12), suffix: "원" },
 ],
 note: "부업(사업소득)은 근로소득과 합산과세 — 본업이 있으면 실제로는 본업 한계세율(15~45%)이 적용되어 표시액보다 세금이 큼. 본 결과는 부업 소득 단독 과세 가정.",
 };
 },
 },
];

// 24시간제 시각 표기 — 시(정수)는 value, 분은 suffix 로 '23시 30분'. 종전에는 23.5 를 그대로 찍어 '23.5시'로 보였다
// (2026-11-15 감사 simple-calc-b01-F04). 60분으로 반올림되면 다음 시로 넘기고, 음수·24 이상은 0~23 으로 감는다.
// 정수 시각은 종전과 같은 'N시'.
const clockValue = (t: number): { value: number; suffix: string } => {
 const x = ((t % 24) + 24) % 24;
 let h = Math.floor(x);
 let m = Math.round((x - h) * 60);
 if (m === 60) {
 h = (h + 1) % 24;
 m = 0;
 }
 return { value: h, suffix: m ? `시 ${m}분` : "시" };
};

const LIFE: CalculatorDef[] = [
 {
 slug: "tip-calculator",
 title: "팁 계산기",
 description: "음식값 × 팁 비율",
 category: "life",
 categoryLabel: "생활",
 keywords: ["팁 계산", "tip"],
 fields: [
 { name: "bill", label: "음식값", defaultValue: 50000, suffix: "원" },
 { name: "tipPct", label: "팁 비율", defaultValue: 15, suffix: "%" },
 ],
 compute: ({ bill, tipPct }) => {
 const tip = bill * (tipPct / 100);
 return {
 primary: { label: "팁", value: Math.round(tip), suffix: "원" },
 secondary: [{ label: "총 결제", value: Math.round(bill + tip), suffix: "원" }],
 };
 },
 },
 {
 slug: "discount-percent",
 title: "할인율 계산",
 description: "원가 + 할인가 → 할인율 %",
 category: "life",
 categoryLabel: "생활",
 keywords: ["할인율 계산", "할인가"],
 fields: [
 { name: "original", label: "원가", defaultValue: 100000, suffix: "원" },
 { name: "discount", label: "할인가", defaultValue: 70000, suffix: "원" },
 ],
 compute: ({ original, discount }) => {
 const pct = ((original - discount) / original) * 100;
 return {
 primary: { label: "할인율", value: pct, suffix: "%" },
 secondary: [{ label: "할인 금액", value: original - discount, suffix: "원" }],
 };
 },
 },
 {
 slug: "split-bill",
 title: "더치페이",
 description: "총액 ÷ 인원 = 1인당",
 category: "life",
 categoryLabel: "생활",
 keywords: ["더치페이", "n분의 1"],
 // 사이트맵 lastmod(간이 계산기 유일한 날짜) — R5 CALC2 사실 정정을 실제로 고친 날(KST). 화면에는 날짜가 없다.
 publishedAt: "2026-11-18",
 fields: [
 { name: "total", label: "총 금액", defaultValue: 120000, suffix: "원" },
 { name: "people", label: "인원", defaultValue: 4, suffix: "명", min: 1 },
 ],
 compute: ({ total, people }) => {
 const each = total / people;
 return {
 primary: { label: "1인당", value: Math.round(each), suffix: "원" },
 };
 },
 },
 {
 slug: "currency-converter",
 title: "환율 환산",
 description: "원화 → USD (입력한 1USD당 환율 적용)",
 category: "currency",
 categoryLabel: "환율",
 keywords: ["환율 계산", "달러 환산"],
 fields: [
 { name: "krw", label: "원화", defaultValue: 1000000, suffix: "원" },
 { name: "rate", label: "환율 (1USD = ?원)", defaultValue: 1380, suffix: "원" },
 ],
 compute: ({ krw, rate }) => {
 const usd = krw / rate;
 return {
 primary: { label: "달러 환산", value: usd, suffix: "USD" },
 secondary: [{ label: "1 USD", value: rate, suffix: "원" }],
 };
 },
 },
 {
 slug: "fuel-cost-trip",
 title: "주유비 계산",
 description: "거리 ÷ 연비 × 유가",
 category: "life",
 categoryLabel: "생활",
 keywords: ["주유비", "기름값"],
 fields: [
 { name: "km", label: "주행 거리", defaultValue: 300, suffix: "km" },
 { name: "mileage", label: "연비 (km/L)", defaultValue: 12, suffix: "km/L" },
 { name: "price", label: "유가 (원/L)", defaultValue: 1700, suffix: "원" },
 ],
 compute: ({ km, mileage, price }) => {
 const liters = km / mileage;
 const cost = liters * price;
 return {
 primary: { label: "주유비", value: Math.round(cost), suffix: "원" },
 secondary: [{ label: "필요 연료", value: liters, suffix: "L" }],
 };
 },
 },
 {
 slug: "subscription-monthly",
 title: "구독 월 비용 합산",
 description: "여러 구독 월비 합계",
 category: "life",
 categoryLabel: "생활",
 keywords: ["구독료", "월 구독"],
 fields: [
 { name: "ott", label: "OTT (넷플릭스 등)", defaultValue: 17000, suffix: "원" },
 { name: "music", label: "음악 (멜론 등)", defaultValue: 10000, suffix: "원" },
 { name: "etc", label: "기타", defaultValue: 20000, suffix: "원" },
 ],
 compute: ({ ott, music, etc }) => {
 const monthly = ott + music + etc;
 return {
 primary: { label: "월 구독료", value: monthly, suffix: "원" },
 secondary: [{ label: "연 구독료", value: monthly * 12, suffix: "원" }],
 };
 },
 },
 {
 slug: "electricity-bill",
 title: "전기료 추정",
 description: "kWh × 요금 (누진제 단순)",
 category: "life",
 categoryLabel: "생활",
 keywords: ["전기료", "전기세"],
 // 사이트맵 lastmod(간이 계산기 유일한 날짜) — R5 CALC2 사실 정정을 실제로 고친 날(KST). 화면에는 날짜가 없다.
 publishedAt: "2026-11-18",
 fields: [{ name: "kwh", label: "월 사용량", defaultValue: 300, suffix: "kWh" }],
 compute: ({ kwh }) => {
 // 주택용 저압(기타계절) 누진 3구간 — 기본요금 910 / 1,600 / 7,300원, 전력량요금 120.0 / 214.6 / 307.3원/kWh
 // (법제처 찾기쉬운 생활법령 2026-10-15 기준). 부가가치세 10% + 전력산업기반기금 2.7%(전기사업법 시행령 제36조) = × 1.127.
 // 종전 계산(기금 3.7% 가정의 × 1.137, 정액 기본료 1,900원, 215·308원)을 바꿨다 (2026-11-01, a77e9b284 포팅).
 // 기후환경요금·연료비조정요금(유의사항 2번)과 7~8월 누진구간 완화(FAQ 3번)는 반영하지 않는다.
 let energy = 0;
 let base = 910;
 if (kwh <= 200) energy = kwh * 120;
 else if (kwh <= 400) {
 energy = 200 * 120 + (kwh - 200) * 214.6;
 base = 1600;
 } else {
 energy = 200 * 120 + 200 * 214.6 + (kwh - 400) * 307.3;
 base = 7300;
 }
 return {
 primary: { label: "예상 전기료", value: Math.round((energy + base) * 1.127), suffix: "원" },
 note: "한국전력 주택용 누진제 단순 적용. 계절·정확한 단가는 한전 공식 안내 확인.",
 };
 },
 },
 {
 slug: "water-bill",
 title: "수도료 추정",
 description: "월 사용량(㎥) × 단가",
 category: "life",
 categoryLabel: "생활",
 keywords: ["수도료", "수도세"],
 fields: [{ name: "cubic", label: "월 사용량", defaultValue: 20, suffix: "㎥" }],
 compute: ({ cubic }) => {
 const charge = cubic * 580 + 5000;
 return { primary: { label: "예상 수도료", value: charge, suffix: "원" } };
 },
 },
 {
 slug: "delivery-fee-split",
 title: "배달비 1인당",
 description: "주문금액 + 배달비를 인원으로 나누기",
 category: "life",
 categoryLabel: "생활",
 keywords: ["배달비", "더치페이"],
 fields: [
 { name: "order", label: "주문 금액", defaultValue: 30000, suffix: "원" },
 { name: "delivery", label: "배달비", defaultValue: 4000, suffix: "원" },
 { name: "people", label: "인원", defaultValue: 3, suffix: "명", min: 1 },
 ],
 compute: ({ order, delivery, people }) => {
 const each = (order + delivery) / people;
 return { primary: { label: "1인당", value: Math.round(each), suffix: "원" } };
 },
 },
 {
 slug: "time-zone-converter",
 title: "시차 계산기",
 description: "한국 시간 + 시차 → 현지 시간",
 category: "life",
 categoryLabel: "생활",
 keywords: ["시차", "타임존"],
 fields: [
 { name: "korea", label: "한국 시간 (24시간)", defaultValue: 14, suffix: "시" },
 { name: "diff", label: "시차 (한국 기준 ±)", defaultValue: -14, suffix: "시간" },
 ],
 compute: ({ korea, diff }) => ({ primary: { label: "현지 시간", ...clockValue(korea + diff) } }),
 },
 {
 slug: "percent-of",
 title: "X%의 N",
 description: "전체값의 X% 계산",
 category: "life",
 categoryLabel: "생활",
 keywords: ["퍼센트 계산", "비율"],
 fields: [
 { name: "value", label: "전체 값", defaultValue: 1000000, suffix: "" },
 { name: "pct", label: "비율", defaultValue: 30, suffix: "%" },
 ],
 compute: ({ value, pct }) => {
 const result = (value * pct) / 100;
 return { primary: { label: `${pct}%`, value: result, suffix: "" } };
 },
 },
 {
 slug: "what-percent",
 title: "A는 B의 몇 %?",
 description: "두 값 비율 계산",
 category: "life",
 categoryLabel: "생활",
 keywords: ["비율 계산", "퍼센트"],
 fields: [
 { name: "a", label: "분자 (A)", defaultValue: 30, suffix: "" },
 { name: "b", label: "분모 (B)", defaultValue: 100, suffix: "" },
 ],
 compute: ({ a, b }) => {
 const pct = (a / b) * 100;
 return { primary: { label: "비율", value: pct, suffix: "%" } };
 },
 },
 {
 slug: "increase-decrease-percent",
 title: "증감률 계산",
 description: "(신값 - 구값) ÷ 구값 = 증감률",
 category: "life",
 categoryLabel: "생활",
 keywords: ["증감률", "변동률"],
 fields: [
 { name: "old", label: "이전 값", defaultValue: 100, suffix: "" },
 { name: "newVal", label: "현재 값", defaultValue: 130, suffix: "" },
 ],
 compute: ({ old, newVal }) => {
 const change = ((newVal - old) / old) * 100;
 return { primary: { label: "증감률", value: change, suffix: "%" } };
 },
 },
 {
 slug: "unit-converter-length",
 title: "길이 단위 변환 (m·km·mi)",
 description: "기본 m → km/mi/yd 환산",
 category: "life",
 categoryLabel: "생활",
 keywords: ["단위 변환", "길이 변환"],
 fields: [{ name: "meters", label: "미터", defaultValue: 1000, suffix: "m" }],
 compute: ({ meters }) => {
 return {
 primary: { label: "킬로미터", value: meters / 1000, suffix: "km" },
 secondary: [
 { label: "마일", value: meters / 1609.34, suffix: "mi" },
 { label: "야드", value: meters / 0.9144, suffix: "yd" },
 ],
 };
 },
 },
];

const HEALTH: CalculatorDef[] = [
 {
 slug: "bmi-quick",
 title: "BMI 비만도",
 description: "체중(kg) ÷ 신장(m)² = BMI",
 category: "health",
 categoryLabel: "건강",
 keywords: ["BMI", "비만도"],
 fields: [
 { name: "weight", label: "체중", defaultValue: 70, suffix: "kg" },
 { name: "height", label: "신장", defaultValue: 170, suffix: "cm" },
 ],
 compute: ({ weight, height }) => {
 const bmi = weight / (height / 100) ** 2;
 const status =
 bmi < 18.5 ? "저체중" : bmi < 23 ? "정상" : bmi < 25 ? "과체중" : bmi < 30 ? "1단계 비만" : bmi < 35 ? "2단계 비만" : "고도비만";
 return {
 primary: { label: "BMI", value: bmi, suffix: "" },
 secondary: [{ label: `판정: ${status}`, value: Math.round(bmi * 10) / 10, suffix: "" }],
 };
 },
 },
 {
 slug: "bmr-quick",
 title: "기초대사량 (BMR)",
 description: "Mifflin-St Jeor 공식",
 category: "health",
 categoryLabel: "건강",
 keywords: ["BMR", "기초대사량"],
 fields: [
 { name: "weight", label: "체중", defaultValue: 70, suffix: "kg" },
 { name: "height", label: "신장", defaultValue: 170, suffix: "cm" },
 { name: "age", label: "나이", defaultValue: 30, suffix: "세" },
 ],
 compute: ({ weight, height, age }) => {
 const bmr = 10 * weight + 6.25 * height - 5 * age + 5;
 return {
 primary: { label: "BMR (남성)", value: Math.round(bmr), suffix: "kcal" },
 secondary: [{ label: "BMR (여성)", value: Math.round(bmr - 166), suffix: "kcal" }],
 };
 },
 },
 {
 slug: "daily-calorie-quick",
 title: "일일 권장 칼로리",
 description: "BMR × 활동지수",
 category: "health",
 categoryLabel: "건강",
 keywords: ["일일 칼로리", "TDEE"],
 fields: [
 { name: "bmr", label: "BMR", defaultValue: 1700, suffix: "kcal" },
 { name: "activity", label: "활동지수 (1.2~1.9)", defaultValue: 1.5, suffix: "" },
 ],
 compute: ({ bmr, activity }) => {
 const tdee = bmr * activity;
 return {
 primary: { label: "일일 권장", value: Math.round(tdee), suffix: "kcal" },
 secondary: [
 { label: "다이어트 (-500)", value: Math.round(tdee - 500), suffix: "kcal" },
 { label: "벌크업 (+500)", value: Math.round(tdee + 500), suffix: "kcal" },
 ],
 };
 },
 },
 {
 slug: "water-intake-quick",
 title: "권장 물 섭취량",
 description: "체중 × 30~35ml",
 category: "health",
 categoryLabel: "건강",
 keywords: ["물 섭취", "수분"],
 fields: [{ name: "weight", label: "체중", defaultValue: 70, suffix: "kg" }],
 compute: ({ weight }) => {
 const minWater = weight * 30;
 const maxWater = weight * 35;
 return {
 primary: { label: "일일 권장 (ml)", value: minWater, suffix: "ml" },
 secondary: [{ label: "최대 권장", value: maxWater, suffix: "ml" }],
 };
 },
 },
 {
 slug: "sleep-cycle-quick",
 title: "수면 주기 계산",
 description: "기상 시간 → 잠들 시간 추천",
 category: "health",
 categoryLabel: "건강",
 keywords: ["수면 주기", "잠자는 시간"],
 // 사이트맵 lastmod(간이 계산기 유일한 날짜) — R5 CALC2 사실 정정을 실제로 고친 날(KST). 화면에는 날짜가 없다.
 publishedAt: "2026-11-18",
 fields: [{ name: "wakeHour", label: "기상 시간", defaultValue: 7, suffix: "시" }],
 compute: ({ wakeHour }) => {
 const cycles = [4, 5, 6];
 return {
 primary: { label: "5사이클 (7.5시간)", ...clockValue(wakeHour - 7.5) },
 secondary: cycles.map((c) => ({
 label: `${c}사이클 (${c * 1.5}시간)`,
 ...clockValue(wakeHour - c * 1.5),
 })),
 note: "1사이클 = 90분. 사이클 끝에 깨면 개운함.",
 };
 },
 },
];

const FAMILY: CalculatorDef[] = [
 {
 slug: "wedding-cost-quick",
 title: "결혼 평균 비용",
 description: "예식·예단·신혼여행·신혼집 합산",
 category: "family",
 categoryLabel: "결혼육아",
 keywords: ["결혼 비용", "결혼식 비용"],
 // 사이트맵 lastmod(간이 계산기 유일한 날짜) — R5 CALC2 사실 정정을 실제로 고친 날(KST). 화면에는 날짜가 없다.
 publishedAt: "2026-11-18",
 fields: [
 { name: "wedding", label: "예식 비용", defaultValue: 30000000, suffix: "원" },
 { name: "honeymoon", label: "신혼여행", defaultValue: 5000000, suffix: "원" },
 { name: "home", label: "신혼집 비용", defaultValue: 200000000, suffix: "원" },
 ],
 compute: ({ wedding, honeymoon, home }) => {
 const total = wedding + honeymoon + home;
 return {
 primary: { label: "총 결혼 비용", value: total, suffix: "원" },
 note: "세 항목 단순 합산. 축의금 수입은 빼지 않음.",
 };
 },
 },
 {
 slug: "baby-yearly-cost",
 title: "자녀 양육비 1년차",
 description: "출산비·기저귀·분유·예방접종 합산",
 category: "family",
 categoryLabel: "결혼육아",
 keywords: ["육아 비용", "자녀 양육비"],
 fields: [{ name: "monthly", label: "월 평균 비용", defaultValue: 800000, suffix: "원" }],
 compute: ({ monthly }) => {
 const yearly = monthly * 12 + 3000000;
 return {
 primary: { label: "1년차 양육비", value: yearly, suffix: "원" },
 note: "월 비용 12개월분에 출산비 300만원을 더한 값.",
 };
 },
 },
 {
 slug: "education-cost-cumulative",
 title: "교육비 19년 누적",
 description: "유치원~대학 19년 교육비 누적",
 category: "family",
 categoryLabel: "결혼육아",
 keywords: ["교육비", "자녀 교육비"],
 fields: [
 { name: "kindergarten", label: "유치원/년", defaultValue: 3000000, suffix: "원" },
 { name: "elementary", label: "초등/년", defaultValue: 5000000, suffix: "원" },
 { name: "secondary", label: "중·고등/년", defaultValue: 8000000, suffix: "원" },
 { name: "college", label: "대학/년", defaultValue: 10000000, suffix: "원" },
 ],
 compute: ({ kindergarten, elementary, secondary, college }) => {
 const total = kindergarten * 3 + elementary * 6 + secondary * 6 + college * 4;
 return { primary: { label: "총 교육비 (자녀 1)", value: total, suffix: "원" } };
 },
 },
 {
 slug: "childcare-fee",
 title: "어린이집 보육료",
 description: "보육료 - 정부 지원금",
 category: "family",
 categoryLabel: "결혼육아",
 keywords: ["어린이집 비용", "보육료"],
 fields: [
 { name: "monthly", label: "월 보육료", defaultValue: 500000, suffix: "원" },
 { name: "subsidy", label: "정부 지원", defaultValue: 250000, suffix: "원" },
 ],
 compute: ({ monthly, subsidy }) => {
 const out = Math.max(0, monthly - subsidy);
 return {
 primary: { label: "본인 부담", value: out, suffix: "원" },
 secondary: [{ label: "정부 지원분", value: subsidy, suffix: "원" }],
 };
 },
 },
 {
 slug: "alimony-quick",
 title: "양육비 산정",
 description: "월 소득 × 나이별 가정 비율 예시 (법원 기준표 미적용)",
 category: "family",
 categoryLabel: "결혼육아",
 keywords: ["양육비", "이혼 양육비"],
 fields: [
 { name: "income", label: "비양육친 월 소득", defaultValue: 4000000, suffix: "원" },
 { name: "age", label: "자녀 평균 나이", defaultValue: 10, suffix: "세" },
 ],
 compute: ({ income, age }) => {
 const factor = age < 6 ? 0.18 : age < 12 ? 0.22 : age < 15 ? 0.25 : 0.28;
 const child = income * factor;
 return {
 primary: { label: "예상 월 양육비", value: Math.round(child), suffix: "원" },
 note: "법원 양육비 산정기준표를 적용한 결과가 아닙니다. 입력 월 소득에 계산기의 가정 비율만 곱한 예시이며 실제 양육비는 별도로 확인해야 합니다.",
 };
 },
 },
];

// ─── 실업급여 ───────────────────────────────────────────────
const UNEMPLOYMENT: CalculatorDef[] = [
 {
   slug: "unemployment-benefit",
   title: "실업급여 간편 계산기",
   description: "이직 전 평균임금·근무기간으로 구직급여 즉시 계산",
   category: "salary",
   categoryLabel: "연봉",
   keywords: ["실업급여", "구직급여", "실업급여 계산기", "실업급여 얼마"],
   // 사이트맵 lastmod(간이 계산기 유일한 날짜) — R5 CALC2 사실 정정을 실제로 고친 날(KST). 화면에는 날짜가 없다.
   publishedAt: "2026-11-18",
   fields: [
     {
       name: "avgMonthly",
       label: "이직 전 3개월 평균 월급",
       defaultValue: 3000000,
       suffix: "원",
       min: 500000,
       max: 10000000,
       hint: "세전 기본급 + 고정수당 기준",
     },
     {
       name: "workMonths",
       label: "근무 기간",
       defaultValue: 24,
       suffix: "개월",
       min: 1,
       max: 360,
       hint: "해당 사업장 근무 기간 (이직일 기준)",
     },
   ],
   compute: ({ avgMonthly, workMonths }) => {
     // 일일 평균임금
     const dailyAvg = avgMonthly / 30;
     // 구직급여 일액 = 일일 평균임금 × 60% (상한: 68,100원 — 2026년 이직자 기준,
     // 하한: 최저시급 × 80% × 8시간 = 66,048원)
     // 상·하한 정본: src/config/unemploymentBenefit.ts (상한 고시값 · 하한 최저시급 × 80% × 8시간)
     const UPPER_LIMIT = UNEMPLOYMENT_BENEFIT_2026.DAILY_UPPER;
     const LOWER_LIMIT = Math.round(unemploymentDailyLowerBound());
     // 하한을 마지막에 적용한다 — 고용보험법 제46조 제2항은 60% 금액이 최저구직급여일액보다 낮으면 최저액을 준다.
     // 2026년 값은 순서와 무관하지만, 2027년 이직자는 하한(68,480원)이 현행 상한(68,100원)보다 높다.
     const dailyBenefit = Math.max(LOWER_LIMIT, Math.min(UPPER_LIMIT, Math.round(dailyAvg * 0.6)));

     // 소정급여일수 — 현행 고용보험법 별표1 (50세 미만 기준)
     // 가입기간 1년 미만 120 / 1~3년 150 / 3~5년 180 / 5~10년 210 / 10년 이상 240
     let benefitDays = 120;
     if (workMonths < 12) benefitDays = 120;
     else if (workMonths < 36) benefitDays = 150;
     else if (workMonths < 60) benefitDays = 180;
     else if (workMonths < 120) benefitDays = 210;
     else benefitDays = 240;

     const totalBenefit = dailyBenefit * benefitDays;
     const monthlyBenefit = Math.round((dailyBenefit * 30));

     return {
       primary: { label: "예상 총 수급액", value: totalBenefit, suffix: "원" },
       secondary: [
         { label: "일일 구직급여", value: dailyBenefit, suffix: "원" },
         { label: "수급 가능 기간", value: benefitDays, suffix: "일" },
         { label: "월 환산 수급액", value: monthlyBenefit, suffix: "원" },
       ],
       note: `근무 ${workMonths}개월 기준 수급기간 ${benefitDays}일(50세 미만 기준). 50세 이상·장애인은 1년부터 +30일(최대 270일). 실제 수급은 고용24(고용센터) 수급자격 인정 후 지급됩니다.`,
     };
   },
   explanation:
     "실업급여(구직급여)는 고용보험 가입자가 비자발적으로 이직(권고사직·계약만료 등)했을 때 지급됩니다. 이직 전 18개월 중 피보험 단위기간이 180일 이상이어야 합니다.",
   formula:
     "구직급여 일액 = 이직 전 3개월 평균 일급 × 60% (2026년 이직: 상한 68,100원, 하한 66,048원)",
   faqs: [
     {
       q: "실업급여 신청 방법은 어떻게 되나요?",
       a: "이직 후 거주지 관할 고용센터를 방문하거나 고용24(work24.go.kr)에서 온라인으로 수급자격 인정을 신청하고, 인정 뒤에는 2~4주마다 구직활동을 보고하는 실업인정을 거쳐 지급받습니다. 고용보험법 제48조에 따라 이직일 다음 날부터 12개월이 지나면 남은 일수와 관계없이 지급이 끝나므로 이직 후 서둘러 신청하는 것이 유리합니다.",
     },
     {
       q: "자진 퇴사하면 실업급여를 못 받나요?",
       a: "원칙적으로 자발적 이직은 구직급여 대상이 아닙니다. 다만 임금 체불, 직장 내 괴롭힘, 채용 시 제시된 근로조건과 실제 조건의 현저한 차이, 질병·부상으로 업무 수행이 어려운 경우처럼 고용보험법령이 정한 정당한 이직 사유에 해당하면 자진 퇴사라도 수급이 가능하며, 사유 해당 여부는 고용센터가 증빙을 보고 심사합니다.",
     },
     {
       q: "실업급여 받는 동안 아르바이트를 할 수 있나요?",
       a: "수급 중 소득이 생기는 일을 하면 실업인정 때 반드시 신고해야 합니다. 신고한 근로일은 그날의 구직급여가 지급되지 않거나 조정되고, 신고 없이 일하다 적발되면 부정수급으로 받은 급여 반환에 추가 징수까지 될 수 있습니다. 주 15시간 이상 계속 근로처럼 취업으로 보는 경우에는 수급이 중단됩니다.",
     },
     {
       q: "실업급여는 한 달에 얼마나 받나요?",
       a: "구직급여는 1일 단위로 계산해 실업인정일마다 지급하므로 월 금액은 일액에 그 기간의 일수를 곱한 값입니다. 2026년 이직자는 일액이 하한 66,048원에서 상한 68,100원 사이로 정해져 평균 월급이 높아도 상한을 넘지 못하고, 이 계산기의 기본값(평균 월급 300만원)에서는 하한이 적용되어 30일 기준 월 환산 수급액이 1,981,440원입니다. 다만 월급 300만원이 모두 통상임금이면 하루 통상임금 114,832원(월급 ÷ 209시간 × 8시간)의 60%가 상한을 넘어 하루 68,100원을 받습니다(고용보험법 제45조 제2항). 2027년 1월 1일 이후 이직자는 하한이 1일 68,480원(8시간 근무 기준)이며, 상한은 하한의 103%로 바뀝니다(2026년 12월 29일 국무회의 의결).",
     },
   ],
   caveats: [
     "2026년 이직자 기준 상한 68,100원·하한 66,048원을 적용하며, 이직일이 다른 해면 그 해의 상·하한이 적용되어 결과가 달라집니다.",
     "소정급여일수는 50세 미만 기준 120~240일만 반영하고, 50세 이상·장애인의 30일 가산(최대 270일)은 넣지 않았습니다.",
     "이직 전 18개월 중 피보험 단위기간 180일 이상, 비자발적 이직 등 수급 요건 충족 여부는 판단하지 않으며 자발적 이직은 원칙적으로 대상이 아닙니다.",
     "통상임금이 평균임금보다 많으면 통상임금으로 계산하므로 실제 금액이 더 많을 수 있습니다(고용보험법 제45조).",
   ],
   relatedSlugs: ["severance-pay-quick", "annual-leave-pay-quick", "unpaid-leave-budget"],
   details:
     "고용보험 구직급여(실업급여)를 이직 전 3개월 평균 월급과 근무 기간만으로 어림하는 계산기입니다. 비자발적 이직을 앞두고 받을 금액의 규모를 먼저 보려는 근로자를 위한 것이며, 기본값은 평균 월급 300만원, 근무 24개월인 50세 미만 근로자의 경우입니다.\n\n기본값에서는 평균 월급 3,000,000원을 30일로 나눈 1일 평균임금의 60%가 2026년 하한액에 못 미쳐 일일 구직급여가 하한액인 66,048원으로 정해지고, 근무 24개월은 소정급여일수 150일 구간이라 예상 총 수급액은 9,907,200원, 월 환산 수급액은 1,981,440원입니다. 평균 월급이 더 높아 60% 금액이 상한을 넘으면 일액은 68,100원에서 멈춥니다.\n\n고용보험법 제46조(2026년 8월 20일 시행 기준)는 구직급여일액을 기초일액의 60%로 하되 제45조 제4항에 따른 경우 기초일액의 80%를 최저구직급여일액으로 두고 60% 금액이 그보다 낮으면 최저구직급여일액을 지급하도록 정하며, 제40조는 기준기간의 피보험 단위기간 합산 180일 이상을 수급 요건으로, 제48조는 이직일 다음 날부터 12개월 안에서 소정급여일수를 한도로 지급하도록 정합니다. 고용노동부는 2025년 12월 16일 보도자료에서 2026년 최저임금 인상으로 하한액이 상한액을 넘게 되어 기초일액 상한을 11만원에서 11만3,500원으로 올리고 구직급여 상한액을 66,000원에서 68,100원으로 인상한다고 밝혔습니다. 하한 66,048원은 2026년 최저임금 시급 10,320원(고용노동부 고시)의 80%에 1일 8시간을 곱한 값입니다.\n\n50세 이상·장애인의 소정급여일수 가산, 일용·예술인·노무제공자 특례, 자발적 이직의 예외 사유, 대기기간과 실업인정, 조기재취업수당은 계산하지 않습니다. 실제 수급 자격과 일수는 고용24(고용센터)의 수급자격 인정으로 정해지므로, 나이별 수급 기간과 상한 적용은 실업급여 계산기 상세 페이지에서, 퇴직금은 퇴직금 계산기에서 이어서 확인하세요.",
   sources: [
     { title: "고용노동부 — 고용보험법 시행령 개정안 국무회의 의결 보도자료, 구직급여 상한액 68,100원(2026)", url: "https://www.moel.go.kr/news/enews/report/enewsView.do?news_seq=18736" },
     { title: "법제처 국가법령정보센터 — 고용보험법 제46조 구직급여일액(2026)", url: "https://www.law.go.kr/법령/고용보험법/제46조" },
   ],
 },
];

export const batch2Calculators: CalculatorDef[] = [
 ...REAL_ESTATE,
 ...INSURANCE,
 ...BUSINESS,
 ...LIFE,
 ...HEALTH,
 ...FAMILY,
 ...UNEMPLOYMENT,
];
