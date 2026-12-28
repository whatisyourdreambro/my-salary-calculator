// src/lib/simpleCalculators/batch1.ts
// 세금 15 + 연봉 10 + 대출 10 + 투자 15 = 50개

import type { CalculatorDef } from "./types";
import { calculateSeveranceTax } from "@/lib/severanceCalculator";
import { calcIncomeTax2026 } from "@/lib/taxConstants2026";
// 근로소득세 간편 계산 — 홈 연봉 계산기와 같은 2026 간이세액표(별표2) 엔진 (2026-11-15 simple-calc-b01-F01)
import { withholdingIncomeTax2026 } from "@/lib/withholdingTaxTable2026";
import { CURRENT_INSURANCE_RATES, pctLabel } from "@/config/currentRates";
import { MINIMUM_WAGE_2026, MINIMUM_WAGE_2027, MONTHLY_HOURS } from "@/config/minimumWage";
import { MONTHLY_FROM, dayLabour, ordinaryHourly } from "@/lib/extraPay";
import { hourlyPay } from "@/lib/hourlyPay";
// 이자율 0%(무이자 할부·0% 프로모션·수익률 0 가정)에서도 정의된 값을 내는
// 연금·복리 공식 정본. 인라인 P·i/(1-(1+i)^-n) 은 i=0 에서 NaN 이 된다.
import {
 annuityPayment,
 annuityPrincipal,
 futureValue,
 monthlyRate,
 monthsToGoal,
} from "./finance";

// ─── 세금 (Tax) 15개 ───────────────────────────────────────
const TAX: CalculatorDef[] = [
 {
 slug: "income-tax-bracket-sim",
 title: "소득세 누진세율 시뮬레이터",
 description: "과세표준 입력 → 2026 누진세율 적용 산출세액 즉시 계산",
 category: "tax",
 categoryLabel: "세금",
 keywords: ["소득세 시뮬", "누진세율", "산출세액"],
 fields: [{ name: "base", label: "과세표준", defaultValue: 50000000, suffix: "원" }],
 compute: ({ base }) => {
 // 2026 누진세율 정본(calcIncomeTax2026) 사용 — 인라인 세율표 중복 제거
 const tax = calcIncomeTax2026(base);
 const local = tax * 0.1;
 return {
 primary: { label: "산출세액", value: Math.round(tax), suffix: "원" },
 secondary: [
 { label: "지방소득세 (10%)", value: Math.round(local), suffix: "원" },
 { label: "총 부담 세액", value: Math.round(tax + local), suffix: "원" },
 { label: "실효세율", value: ((tax + local) / base) * 100, suffix: "%" },
 ],
 };
 },
 // explanation 은 enrichments.ts 의 216자 설명을 쓴다 (batch 값이 우선돼 38자 한 줄이 노출되던 문제, 2026-09-11)
 },
 {
 slug: "inheritance-tax-sim",
 title: "상속세 시뮬레이터",
 description: "상속재산·공제 입력 → 누진세율 적용 상속세 즉시 계산",
 category: "tax",
 categoryLabel: "세금",
 keywords: ["상속세 시뮬", "상속세 계산"],
 fields: [
 { name: "estate", label: "상속재산 총액", defaultValue: 2000000000, suffix: "원" },
 { name: "deduction", label: "공제 합계 (일괄+배우자 등)", defaultValue: 500000000, suffix: "원" },
 ],
 compute: ({ estate, deduction }) => {
 const base = Math.max(0, estate - deduction);
 let tax = 0;
 if (base <= 100000000) tax = base * 0.1;
 else if (base <= 500000000) tax = base * 0.2 - 10000000;
 else if (base <= 1000000000) tax = base * 0.3 - 60000000;
 else if (base <= 3000000000) tax = base * 0.4 - 160000000;
 else tax = base * 0.5 - 460000000;
 return {
 primary: { label: "예상 상속세", value: Math.round(Math.max(0, tax)), suffix: "원" },
 secondary: [
 { label: "과세표준", value: base, suffix: "원" },
 { label: "공제 적용 후 비율", value: (base / Math.max(1, estate)) * 100, suffix: "%" },
 ],
 note: "사전 증여 + 배우자 공제(최대 30억) 활용 시 큰 절세 가능. 정확한 계산은 세무사 상담 필수.",
 };
 },
 },
 {
 slug: "gift-tax-quick",
 title: "증여세 간편 계산",
 description: "증여재산·관계별 공제한도 → 즉시 증여세 산출",
 category: "tax",
 categoryLabel: "세금",
 keywords: ["증여세 계산", "증여세 시뮬"],
 fields: [
 { name: "gift", label: "증여재산", defaultValue: 200000000, suffix: "원" },
 { name: "deduction", label: "공제 한도", defaultValue: 50000000, suffix: "원", hint: "배우자 6억, 직계비속 5천만(미성년 2천만)" },
 ],
 compute: ({ gift, deduction }) => {
 const base = Math.max(0, gift - deduction);
 let tax = 0;
 if (base <= 100000000) tax = base * 0.1;
 else if (base <= 500000000) tax = base * 0.2 - 10000000;
 else if (base <= 1000000000) tax = base * 0.3 - 60000000;
 else if (base <= 3000000000) tax = base * 0.4 - 160000000;
 else tax = base * 0.5 - 460000000;
 return {
 primary: { label: "예상 증여세", value: Math.round(Math.max(0, tax)), suffix: "원" },
 secondary: [{ label: "과세표준", value: base, suffix: "원" }],
 };
 },
 },
 {
 slug: "property-tax-quick",
 title: "재산세 간편 계산",
 description: "공시가격 기준 주택 재산세 즉시 산출",
 category: "tax",
 categoryLabel: "세금",
 keywords: ["재산세", "주택 재산세"],
 // 사이트맵 lastmod(간이 계산기 유일한 날짜) — RL-10 사실 정정을 실제로 고친 날(KST). 화면에는 날짜가 없다.
 publishedAt: "2026-11-15",
 fields: [
 { name: "value", label: "공시가격", defaultValue: 500000000, suffix: "원" },
 ],
 compute: ({ value }) => {
 const base = value * 0.6; // 공정시장가액비율
 let tax = 0;
 if (base <= 60000000) tax = base * 0.001;
 else if (base <= 150000000) tax = 60000 + (base - 60000000) * 0.0015;
 else if (base <= 300000000) tax = 195000 + (base - 150000000) * 0.0025;
 else tax = 570000 + (base - 300000000) * 0.004;
 return {
 primary: { label: "재산세 (연)", value: Math.round(tax), suffix: "원" },
 secondary: [
 { label: "과세표준 (60% 적용)", value: Math.round(base), suffix: "원" },
 { label: "도시지역분 추가 (0.14%)", value: Math.round(base * 0.0014), suffix: "원" },
 ],
 };
 },
 },
 {
 slug: "comprehensive-property-tax-quick",
 title: "종합부동산세 간편 계산",
 description: "공시가 합계 → 1주택자 종부세 산출",
 category: "tax",
 categoryLabel: "세금",
 keywords: ["종부세", "종합부동산세"],
 fields: [
 { name: "value", label: "주택 공시가격 합계", defaultValue: 1500000000, suffix: "원" },
 ],
 compute: ({ value }) => {
 const threshold = 1200000000; // 1주택자 12억 공제
 const base = Math.max(0, (value - threshold) * 0.6);
 // 1주택자(2주택 이하) 세율 — 12억 초과 구간은 과표×세율−누진공제 방식 (현행 7단계)
 let tax = 0;
 if (base <= 300000000) tax = base * 0.005;
 else if (base <= 600000000) tax = 1500000 + (base - 300000000) * 0.007;
 else if (base <= 1200000000) tax = 3600000 + (base - 600000000) * 0.01;
 else if (base <= 2500000000) tax = base * 0.013 - 6000000;
 else if (base <= 5000000000) tax = base * 0.015 - 11000000;
 else if (base <= 9400000000) tax = base * 0.02 - 36000000;
 else tax = base * 0.027 - 101800000;
 return {
 primary: { label: "종부세 (연)", value: Math.round(tax), suffix: "원" },
 secondary: [{ label: "과세표준", value: Math.round(base), suffix: "원" }],
 note: "2026년 1주택자 12억 공제 기준. 2주택 이상은 공제 9억.",
 };
 },
 },
 {
 slug: "registration-tax-quick",
 title: "등록면허세 계산",
 // F7·code55-01(10월 승인, 2026-11-15 RL-10 재착지): 매매·증여 등기는 취득세에 통합돼 등록면허세를 따로 내지 않는다(지방세법 제23조 1호).
 // 종전 '주택 매매·증여 시 취득세에 추가되는' 오기 정정 — H1 아래 문구(CalcResultAd 위)라 한글 22→21·공백 6·가운뎃점 1 로 같거나 짧게.
 description: "저당권·전세권 설정 등 등기에 붙는 등록면허세 계산",
 category: "tax",
 categoryLabel: "세금",
 keywords: ["등록면허세", "등록세"],
 // 사이트맵 lastmod(간이 계산기 유일한 날짜) — RL-10 사실 정정을 실제로 고친 날(KST). 화면에는 날짜가 없다.
 // 2026-11-18: n2 최종 수리로 설명문(enrichments.ts)을 운영 문구보다 짧게 다시 고친 날(504·505·583px 줄 수 복구).
 publishedAt: "2026-11-18",
 fields: [
 { name: "price", label: "취득가액", defaultValue: 500000000, suffix: "원" },
 { name: "rate", label: "등록세율", defaultValue: 0.8, suffix: "%", hint: "보존·상속 0.8%, 저당 0.2%" },
 ],
 compute: ({ price, rate }) => {
 const tax = price * (rate / 100);
 return {
 primary: { label: "등록면허세", value: Math.round(tax), suffix: "원" },
 secondary: [{ label: "지방교육세 (20%)", value: Math.round(tax * 0.2), suffix: "원" }],
 };
 },
 },
 {
 slug: "earned-income-tax-quick",
 title: "근로소득세 계산기",
 description: "월급에서 떼는 세금, 간이세액표",
 lead: "간이세액표로 월급에서 떼는 근로소득세를 봅니다.",
 exact: true,
 seo: {
 // 계산에 쓰는 표가 2026년 3월 1일 지급분부터의 간이세액표다 — 새 표로 바꾸는 커밋에서 함께 고친다
 title: "근로소득세 계산기 2026: 간이세액표 월급별 세금",
 description: "월급과 부양가족 수를 넣으면 간이세액표대로 매달 떼는 근로소득세와 지방소득세가 나옵니다. 월급 300만원, 1인이면 소득세 74,350원처럼 표의 금액을 그대로 씁니다. 80%·120% 선택도 설명합니다.",
 },
 category: "tax",
 categoryLabel: "세금",
 keywords: ["근로소득세 계산기", "간이세액표", "근로소득 간이세액표 계산기", "월급 세금 계산", "갑근세 계산기", "근로소득세"],
 publishedAt: "2026-11-15",
 modifiedAt: "2026-12-28",
 fields: [
 { name: "monthly", label: "월 급여", defaultValue: 4000000, suffix: "원" },
 { name: "dependents", label: "부양가족 수", defaultValue: 1, suffix: "명" },
 ],
 compute: ({ monthly, dependents }) => {
 // 2026-11-15 simple-calc-b01-F01: 종전에는 근로소득공제·인적공제·연금·특별공제를 자체 근사로 다시 계산해
 // 별표2 표 금액과 최대 23% 어긋났다(300만원·2인 43,537원 vs 표 56,850원). 이제 소득세법 시행령 별표2
 // <개정 2026. 2. 27.>(2026-03-01 지급분부터)를 재현하는 withholdingIncomeTax2026(7,117칸 대조 테스트)을 그대로 쓴다.
 // 8~20세 자녀 감액(비고 3)과 80%/120% 선택은 입력이 없어 반영하지 않는다(자녀 0명 = 표 금액 그대로).
 const fam = Math.max(1, Math.round(dependents)); // 본인 포함 공제대상 가족 수
 const monthlyTax = withholdingIncomeTax2026(monthly, fam, 0);
 const local = Math.floor(monthlyTax / 100) * 10; // 지방소득세도 10원 미만은 버린다(지방회계법 제55조)
 return {
 primary: { label: "한 달 근로소득세", value: monthlyTax, suffix: "원" },
 secondary: [
 // 라벨에 기간을 명시 — 월 지방소득세가 연 금액의 10%로 오독되지 않게 한다. 라벨은 종전과 같거나 짧게(결과 칸, CalcResultAd 위).
 // 2026-12-28: "(소득세의 10%)"는 월급 1,000만원부터 320~332px 에서 금액과 한 줄에 들어가지 않아 광고가 24px 내려갔다
 { label: "월 지방소득세 (10%)", value: local, suffix: "원" },
 { label: "연 원천징수 합계", value: monthlyTax * 12, suffix: "원" },
 { label: "연 지방소득세 합계", value: local * 12, suffix: "원" },
 { label: "월 세금 합계", value: monthlyTax + local, suffix: "원" },
 ],
 note: "2026년 근로소득 간이세액표(100%) 금액. 8~20세 자녀 감액·80%/120% 선택은 반영하지 않습니다.",
 };
 },
 },
 {
 slug: "retirement-income-tax-quick",
 title: "퇴직소득세 간편 계산",
 description: "퇴직금 + 근속연수 → 환산급여 방식 퇴직소득세",
 category: "tax",
 categoryLabel: "세금",
 keywords: ["퇴직소득세", "퇴직금 세금"],
 // 사이트맵 lastmod(간이 계산기 유일한 날짜) — 접힌 FAQ 에 1억원·20년 예시를 실제로 더한 날(KST). 화면에는 날짜가 없다.
 publishedAt: "2026-11-15",
 fields: [
 { name: "severance", label: "퇴직금", defaultValue: 50000000, suffix: "원" },
 { name: "years", label: "근속연수", defaultValue: 10, suffix: "년" },
 ],
 compute: ({ severance, years }) => {
 // 정식 산식 재사용 (severanceCalculator.ts calculateSeveranceTax):
 // 근속연수공제 → 환산급여 → 환산급여공제 → 누진세율 → ÷12 × 근속연수.
 // 근속 1년 미만은 1년으로 본다(세법 관행). 표기는 기존 관행대로 소득세만(지방소득세 별도).
 const totalDays = Math.max(365, Math.ceil(years * 365));
 const { incomeTax, details } = calculateSeveranceTax(severance, totalDays);
 // 공제가 퇴직금 이상이면 정식 함수가 details를 0으로 반환 → 0원 공제 오표시 방지
 if (incomeTax === 0 && details.taxBase === 0) {
 return {
 primary: { label: "예상 퇴직소득세", value: 0, suffix: "원" },
 note: "근속연수공제·환산급여공제가 퇴직금 이상이라 납부할 퇴직소득세가 없습니다.",
 };
 }
 return {
 primary: { label: "예상 퇴직소득세", value: incomeTax, suffix: "원" },
 secondary: [
 { label: "근속연수공제", value: details.serviceYearDeduction, suffix: "원" },
 { label: "환산급여", value: details.convertedSalary, suffix: "원" },
 { label: "환산급여공제", value: details.convertedSalaryDeduction, suffix: "원" },
 ],
 note: "정식 환산급여 산식 적용(지방소득세 10% 별도). 정확한 계산은 국세청 홈택스 모의계산 권장.",
 };
 },
 },
 {
 slug: "real-estate-capital-gains-quick",
 title: "부동산 양도세 간편 계산",
 description: "매수·매도가와 보유기간 → 양도세",
 category: "tax",
 categoryLabel: "세금",
 keywords: ["양도소득세", "부동산 양도세"],
 // 사이트맵 lastmod(간이 계산기 유일한 날짜) — R5 CALC2 사실 정정을 실제로 고친 날(KST). 화면에는 날짜가 없다.
 publishedAt: "2026-11-18",
 fields: [
 { name: "buy", label: "매수가", defaultValue: 500000000, suffix: "원" },
 { name: "sell", label: "매도가", defaultValue: 800000000, suffix: "원" },
 { name: "years", label: "보유기간", defaultValue: 5, suffix: "년" },
 ],
 compute: ({ buy, sell, years }) => {
 const gain = sell - buy;
 const longTerm = years >= 3 ? 0.06 + Math.min(years - 3, 12) * 0.02 : 0;
 const adjustedGain = gain * (1 - Math.min(longTerm, 0.3));
 // 양도소득 기본공제 250만 차감 후 2026 누진세율 8구간(정본) 적용
 const taxBase = Math.max(0, adjustedGain - 2500000);
 const tax = calcIncomeTax2026(taxBase);
 return {
 primary: { label: "예상 양도세", value: Math.round(Math.max(0, tax * 1.1)), suffix: "원" },
 secondary: [
 { label: "양도차익", value: gain, suffix: "원" },
 { label: "장기보유특별공제율", value: longTerm * 100, suffix: "%" },
 { label: "과세표준 (기본공제 250만 차감)", value: Math.round(taxBase), suffix: "원" },
 ],
 note: "지방소득세 10% 포함 추정. 1세대 1주택 12억 비과세 미반영. 정확 계산은 세무사 상담 필수.",
 };
 },
 },
 {
 slug: "stock-capital-gains-quick",
 title: "주식 양도세 간편 계산",
 description: "해외주식 양도차익 → 250만 공제 후 22% 적용",
 category: "tax",
 categoryLabel: "세금",
 keywords: ["주식 양도세", "해외주식 세금"],
 // 사이트맵 lastmod(간이 계산기 유일한 날짜) — 접힌 FAQ 에 연말 결제일 기준 문장을 실제로 더한 날(KST). 화면에는 날짜가 없다.
 publishedAt: "2026-11-15",
 fields: [
 { name: "buy", label: "매수가 합계", defaultValue: 10000000, suffix: "원" },
 { name: "sell", label: "매도가 합계", defaultValue: 15000000, suffix: "원" },
 ],
 compute: ({ buy, sell }) => {
 const gain = sell - buy;
 const taxable = Math.max(0, gain - 2500000);
 const tax = taxable * 0.22;
 return {
 primary: { label: "예상 양도세 (22%)", value: Math.round(tax), suffix: "원" },
 secondary: [
 { label: "양도차익", value: gain, suffix: "원" },
 { label: "기본공제 250만 차감", value: taxable, suffix: "원" },
 ],
 };
 },
 },
 {
 slug: "dividend-tax-quick",
 title: "배당소득세 계산",
 description: "배당금 → 15.4% 원천징수 세금·실수령액",
 category: "tax",
 categoryLabel: "세금",
 keywords: ["배당소득세", "배당금 세금"],
 // 사이트맵 lastmod(간이 계산기 유일한 날짜) — R5 CALC2 사실 정정을 실제로 고친 날(KST). 화면에는 날짜가 없다.
 publishedAt: "2026-11-18",
 fields: [{ name: "dividend", label: "연 배당금 합계", defaultValue: 5000000, suffix: "원" }],
 compute: ({ dividend }) => {
 const separate = dividend * 0.154;
 return {
 primary: { label: "분리과세 (15.4%)", value: Math.round(separate), suffix: "원" },
 secondary: [
 { label: "실수령 배당", value: Math.round(dividend - separate), suffix: "원" },
 ],
 note: "이자·배당 합계 2,000만 초과 시 종합과세 합산. 본업 연봉 + 배당으로 누진세율 상승 가능.",
 };
 },
 },
 {
 slug: "interest-tax-quick",
 title: "이자소득세 계산",
 description: "예금 이자 → 15.4% 원천징수 후 실수령액",
 category: "tax",
 categoryLabel: "세금",
 keywords: ["이자소득세", "예금 이자세"],
 // 사이트맵 lastmod(간이 계산기 유일한 날짜) — R5 CALC2 사실 정정을 실제로 고친 날(KST). 화면에는 날짜가 없다.
 publishedAt: "2026-11-18",
 fields: [{ name: "interest", label: "이자 수령액", defaultValue: 1000000, suffix: "원" }],
 compute: ({ interest }) => {
 const tax = interest * 0.154;
 return {
 primary: { label: "원천징수세", value: Math.round(tax), suffix: "원" },
 secondary: [{ label: "실수령 이자", value: Math.round(interest - tax), suffix: "원" }],
 };
 },
 },
 {
 slug: "vat-quick",
 title: "부가가치세(VAT) 계산",
 description: "공급가액 → VAT 10%·총 청구액",
 category: "tax",
 categoryLabel: "세금",
 keywords: ["부가세", "VAT"],
 // 사이트맵 lastmod(간이 계산기 유일한 날짜) — N2-simple-calc-01 사실 정정을 실제로 고친 날(KST). 화면에는 날짜가 없다.
 publishedAt: "2026-11-15",
 fields: [{ name: "supply", label: "공급가액", defaultValue: 1000000, suffix: "원" }],
 compute: ({ supply }) => {
 const vat = supply * 0.1;
 return {
 primary: { label: "VAT 10%", value: Math.round(vat), suffix: "원" },
 secondary: [{ label: "총 청구액 (공급+VAT)", value: Math.round(supply + vat), suffix: "원" }],
 };
 },
 },
 {
 slug: "vat-reverse-quick",
 title: "부가세 역산 (VAT 포함가 → 공급가)",
 description: "VAT 포함된 가격에서 공급가·부가세 분리",
 category: "tax",
 categoryLabel: "세금",
 keywords: ["부가세 역산", "VAT 분리"],
 fields: [{ name: "total", label: "VAT 포함 총액", defaultValue: 1100000, suffix: "원" }],
 compute: ({ total }) => {
 const supply = total / 1.1;
 const vat = total - supply;
 return {
 primary: { label: "공급가액", value: Math.round(supply), suffix: "원" },
 secondary: [{ label: "부가세 (10%)", value: Math.round(vat), suffix: "원" }],
 };
 },
 },
 {
 slug: "import-tax-quick",
 title: "해외 직구 관세·부가세 계산",
 description: "해외 구매가 + 관세 + VAT → 총 세금",
 category: "tax",
 categoryLabel: "세금",
 keywords: ["해외 직구 세금", "관세"],
 fields: [
 { name: "price", label: "물품가 + 운송비 (CIF)", defaultValue: 200000, suffix: "원" },
 { name: "duty", label: "관세율", defaultValue: 8, suffix: "%" },
 ],
 compute: ({ price, duty }) => {
 const customs = price * (duty / 100);
 const vat = (price + customs) * 0.1;
 return {
 primary: { label: "총 세금 (관세+VAT)", value: Math.round(customs + vat), suffix: "원" },
 secondary: [
 { label: "관세", value: Math.round(customs), suffix: "원" },
 { label: "부가세", value: Math.round(vat), suffix: "원" },
 ],
 note: "150 USD 이하 면세 (미국 200 USD). 통관 절차·품목별 관세율은 관세청 확인.",
 };
 },
 },
];

// ─── 연봉 (Salary) 10개 ──────────────────────────────────────
const SALARY: CalculatorDef[] = [
 {
 // 2026-12-27: '시급 → 연봉 환산'에 주휴수당·야간수당·떼는 세금을 더해 시급 계산기로 바꿨다. 셈과 근거는 lib/hourlyPay.ts
 slug: "hourly-to-yearly",
 title: "시급 계산기",
 description: "월급·주휴수당·세금까지",
 lead: "시급으로 받는 알바 월급에 주휴수당과 야간수당을 더해 계산합니다.",
 seo: {
 title: "시급 계산기 {year}: 알바 월급, 주휴수당, 3.3% 세금",
 description: `시급과 주 근무시간을 넣으면 알바 월급이 나옵니다. 주 15시간부터 붙는 주휴수당과 야간수당을 더하고 3.3%·2.2%나 4대보험을 뗀 금액도 봅니다. 최저시급은 2026년 ${MINIMUM_WAGE_2026.hourly.toLocaleString("ko-KR")}원, 2027년 ${MINIMUM_WAGE_2027.hourly.toLocaleString("ko-KR")}원입니다.`,
 },
 exact: true,
 category: "salary",
 categoryLabel: "연봉",
 keywords: ["시급 계산기", "시급 계산", "알바 월급 계산기", "주휴수당 포함 시급", "시급 연봉 환산", "시급 월급 계산", "최저시급 계산기"],
 modifiedAt: "2026-12-28",
 fields: [
 { name: "hourly", label: "시급", defaultValue: MINIMUM_WAGE_2026.hourly, later: { from: "2027-01-01", value: MINIMUM_WAGE_2027.hourly }, suffix: "원", half: true },
 { name: "weekHours", label: "주 근무시간", defaultValue: 40, suffix: "시간", min: 1, max: 168, half: true },
 { name: "night", label: "그중 밤 10시~6시", defaultValue: 0, suffix: "시간", max: 56, half: true },
 {
 name: "cut", label: "떼는 것", defaultValue: 0, half: true,
 choices: [
 { value: 0, label: "없음", caption: "세전" },
 { value: 33, label: "3.3%", caption: "2026" },
 { value: 22, label: "2.2%", caption: "2027~" },
 { value: 4, label: "4대보험" },
 ],
 },
 ],
 compute: ({ hourly, weekHours, night, cut }) => {
 const pay = hourlyPay(hourly, weekHours, night, cut === 33 || cut === 22 || cut === 4 ? cut : 0);
 return {
 primary: { label: `한 달에 받는 돈 (${Math.round(pay.hours * 10) / 10}시간)`, value: pay.net, suffix: "원" },
 secondary: [
 { label: "주휴수당 (주 15시간부터)", value: Math.round(pay.holiday), suffix: "원" },
 { label: "야간수당 (50% 더)", value: Math.round(pay.nightPay), suffix: "원" },
 { label: cut === 4 ? (pay.short ? "고용보험료만 (월 60시간 미만)" : "떼는 4대보험·소득세") : "떼는 세금", value: pay.deduction, suffix: "원" },
 { label: "1년이면 (세전)", value: pay.yearly, suffix: "원" },
 ],
 };
 },
 },
 {
 slug: "yearly-to-hourly",
 title: "연봉 → 시급 환산",
 description: "연봉 + 주 근무시간 → 시급 역산",
 category: "salary",
 categoryLabel: "연봉",
 keywords: ["연봉 시급 환산", "연봉 시급"],
 // 사이트맵 lastmod(간이 계산기 유일한 날짜) — RL-10 사실 정정을 실제로 고친 날(KST). 화면에는 날짜가 없다.
 publishedAt: "2026-11-15",
 fields: [
 { name: "yearly", label: "연봉", defaultValue: 50000000, suffix: "원" },
 { name: "weekHours", label: "주 근무시간", defaultValue: 40, suffix: "시간", min: 1 },
 ],
 compute: ({ yearly, weekHours }) => {
 const monthly = yearly / 12;
 const weekly = monthly / (MONTHLY_HOURS / 48); // 월 209시간 ÷ 주 48시간 ≈ 4.354주
 const hourly = weekly / weekHours;
 return {
 primary: { label: "환산 시급", value: Math.round(hourly), suffix: "원" },
 secondary: [
 { label: "주급", value: Math.round(weekly), suffix: "원" },
 { label: "월급", value: Math.round(monthly), suffix: "원" },
 ],
 };
 },
 },
 {
 slug: "weekly-pay",
 title: "주급 계산",
 description: "월급 → 주급 환산 (주 5일 기준)",
 category: "salary",
 categoryLabel: "연봉",
 keywords: ["주급 계산", "주급"],
 // 사이트맵 lastmod(간이 계산기 유일한 날짜) — RL-10 사실 정정을 실제로 고친 날(KST). 화면에는 날짜가 없다.
 publishedAt: "2026-11-15",
 fields: [{ name: "monthly", label: "월급", defaultValue: 3000000, suffix: "원" }],
 compute: ({ monthly }) => {
 const weekly = monthly / (MONTHLY_HOURS / 48); // 월 209시간 ÷ 주 48시간 ≈ 4.354주
 const daily = weekly / 5;
 return {
 primary: { label: "주급", value: Math.round(weekly), suffix: "원" },
 secondary: [{ label: "일급 (주 5일)", value: Math.round(daily), suffix: "원" }],
 };
 },
 },
 {
 // 2026-12-27: '연봉 → 일급'에 일용직 일당의 세금을 더해 일당 계산기로 바꿨다. 셈과 근거는 lib/extraPay.ts
 slug: "daily-pay",
 title: "일당 계산",
 heading: "일당 계산기",
 description: "세금 떼고 받는 돈",
 lead: "일용직 일당에서 세금을 떼면 얼마인지, 연봉은 하루 얼마인지 봅니다.",
 seo: {
 title: "일당 계산기 {year}: 일용직 세금, 연봉 → 일당",
 description: "일당을 넣으면 일용직 소득세와 고용보험료를 떼고 받는 돈이 나옵니다. 하루 15만원까지는 소득세가 없습니다. 월급이나 연봉을 넣으면 하루 일당과 통상임금 1일분으로 바꿔 줍니다.",
 },
 exact: true,
 category: "salary",
 categoryLabel: "연봉",
 keywords: ["일당 계산기", "일급 계산기", "일용직 세금 계산기", "일당 세금", "연봉 일당", "하루 임금"],
 publishedAt: "2026-11-18",
 modifiedAt: "2026-12-28",
 fields: [
 { name: "amount", label: "금액", defaultValue: 200000, suffix: "원", half: true },
 { name: "kind", label: "어떤 돈인가요?", defaultValue: 1, half: true, choices: [
 { value: 1, label: "일당", example: { amount: 200000 } },
 { value: 2, label: "월급", example: { amount: 3000000 } },
 { value: 3, label: "연봉", example: { amount: 50000000 } },
 ] },
 ],
 compute: ({ amount, kind }) => {
 if (kind === 2 || kind === 3) {
 const monthly = kind === 3 ? amount / 12 : amount, hourly = monthly / MONTHLY_HOURS;
 return {
 primary: { label: "일하는 날 하루치 (연 250일)", value: Math.round((monthly * 12) / 250), suffix: "원" },
 secondary: [
 { label: "통상임금 1일분 (8시간)", value: Math.round(hourly * 8), suffix: "원" },
 { label: "달력 하루치 (연 365일)", value: Math.round((monthly * 12) / 365), suffix: "원" },
 { label: "통상시급 (월 209시간)", value: Math.round(hourly), suffix: "원" },
 ],
 };
 }
 const cut = dayLabour(amount);
 return {
 primary: { label: "하루에 받는 돈", value: cut.net, suffix: "원" },
 secondary: [
 { label: "소득세·지방소득세", value: cut.tax, suffix: "원" },
 { label: `고용보험료 (${pctLabel(CURRENT_INSURANCE_RATES.EMPLOYMENT_INSURANCE)})`, value: cut.employment, suffix: "원" },
 { label: "한 달 20일이면", value: cut.net * 20, suffix: "원" },
 ],
 };
 },
 },
 {
 slug: "holiday-allowance-quick",
 title: "주휴수당 계산",
 description: "시급 × 8시간 = 주휴수당. 주 15시간+ 근무자 의무 지급",
 category: "salary",
 categoryLabel: "연봉",
 keywords: ["주휴수당", "주휴수당 계산"],
 // 사이트맵 lastmod(간이 계산기 유일한 날짜) — N2-simple-calc-01 사실 정정을 실제로 고친 날(KST). 화면에는 날짜가 없다.
 publishedAt: "2026-11-15",
 fields: [{ name: "hourly", label: "시급", defaultValue: MINIMUM_WAGE_2026.hourly, suffix: "원" }],
 compute: ({ hourly }) => {
 const weekly = hourly * 8;
 return {
 primary: { label: "주 1회 주휴수당", value: Math.round(weekly), suffix: "원" },
 secondary: [
 { label: "월 환산분 (209시간 기준)", value: Math.round((weekly * MONTHLY_HOURS) / 48), suffix: "원" },
 ],
 note: "주 15시간 이상 일한 근로자에게 주 1일 추가 임금 지급 의무 (근로기준법).",
 };
 },
 },
 {
 slug: "overtime-pay-quick",
 title: "야근수당 계산기",
 description: "연장근로 시급의 1.5배",
 lead: "하루 8시간이나 주 40시간을 넘긴 시간의 야근수당을 계산합니다.",
 seo: {
 title: "야근수당·시간외수당 계산기 {year}: 월급으로 계산",
 description: "시급이나 월급과 야근한 시간을 넣으면 연장근로수당이 나옵니다. 하루 8시간이나 주 40시간을 넘긴 시간은 시급의 1.5배, 밤 10시 뒤와 겹치면 2배입니다. 월급은 209시간으로 나눠 통상시급을 구합니다.",
 },
 exact: true,
 category: "salary",
 categoryLabel: "연봉",
 keywords: ["야근수당 계산기", "시간외수당 계산기", "연장근로수당 계산기", "초과근무수당 계산기", "연장수당", "월급 야근수당"],
 modifiedAt: "2026-12-28",
 fields: [
 { name: "hourly", label: "시급 또는 월급", defaultValue: 15000, suffix: "원", half: true },
 { name: "hours", label: "야근한 시간", defaultValue: 10, suffix: "시간", half: true },
 ],
 compute: ({ hourly: wage, hours }) => {
 const hourly = ordinaryHourly(wage);
 return {
 primary: { label: "야근수당 (1.5배)", value: Math.round(hourly * 1.5 * hours), suffix: "원" },
 secondary: [
 { label: "그중 가산분 (50%)", value: Math.round(hourly * 0.5 * hours), suffix: "원" },
 { label: "밤 10시 뒤라면 (2배)", value: Math.round(hourly * 2 * hours), suffix: "원" },
 { label: "통상시급", value: Math.round(hourly), suffix: "원" },
 ],
 };
 },
 },
 {
 slug: "night-shift-pay-quick",
 title: "야간수당 계산기",
 description: "밤 10시~6시 시급의 1.5배",
 lead: "밤 10시부터 아침 6시까지 일한 시간의 야간수당을 계산합니다.",
 seo: {
 title: "야간수당 계산기 {year}: 월급·시급, 밤 10시~6시",
 description: "시급이나 월급과 밤에 일한 시간을 넣으면 야간수당이 나옵니다. 밤 10시부터 아침 6시까지는 시급의 50%를 더 받고, 하루 8시간을 넘긴 시간과 겹치면 2배입니다. 5명 미만인 곳은 의무가 아닙니다.",
 },
 exact: true,
 category: "salary",
 categoryLabel: "연봉",
 keywords: ["야간수당 계산기", "야간근로수당 계산기", "야간수당", "심야수당", "야간 시급", "월급 야간수당"],
 modifiedAt: "2026-12-28",
 fields: [
 { name: "hourly", label: "시급 또는 월급", defaultValue: 15000, suffix: "원", half: true },
 { name: "hours", label: "밤에 일한 시간", defaultValue: 5, suffix: "시간", half: true },
 ],
 compute: ({ hourly: wage, hours }) => {
 const hourly = ordinaryHourly(wage), all = Math.round(hourly * 1.5 * hours), more = Math.round(hourly * 0.5 * hours);
 // 월급을 받는 사람은 그 시간의 임금(1배)을 이미 월급으로 받았다 — 더 받는 50% 가 답이다
 const salaried = wage >= MONTHLY_FROM;
 return {
 primary: { label: salaried ? "월급에 더 받는 야간수당" : "야간수당 (임금까지 1.5배)", value: salaried ? more : all, suffix: "원" },
 secondary: [
 { label: salaried ? "임금까지 (1.5배)" : "그중 더 받는 몫 (50%)", value: salaried ? all : more, suffix: "원" },
 { label: "연장근로와 겹치면 (2배)", value: Math.round(hourly * 2 * hours), suffix: "원" },
 { label: "통상시급", value: Math.round(hourly), suffix: "원" },
 ],
 };
 },
 },
 {
 slug: "weekend-pay-quick",
 title: "휴일근무수당",
 heading: "휴일근무수당 계산기",
 description: "8시간까지 1.5배, 넘으면 2배",
 lead: "쉬는 날과 공휴일에 일한 시간의 휴일근무수당을 계산합니다.",
 seo: {
 title: "휴일근무수당 계산기 {year}: 주말·공휴일 1.5배, 2배",
 description: "시급이나 월급과 휴일에 일한 시간을 넣으면 휴일근로수당이 나옵니다. 8시간까지는 시급의 1.5배, 넘긴 시간은 2배입니다. 토요일이 휴일인지 쉬는 날인지에 따라 계산이 달라집니다.",
 },
 exact: true,
 category: "salary",
 categoryLabel: "연봉",
 keywords: ["휴일근무수당 계산기", "휴일근로수당 계산기", "휴일수당", "주말수당", "공휴일 근무수당", "일요일 근무수당"],
 modifiedAt: "2026-12-28",
 fields: [
 { name: "hourly", label: "시급 또는 월급", defaultValue: 15000, suffix: "원", half: true },
 { name: "hours", label: "휴일에 일한 시간", defaultValue: 8, suffix: "시간", half: true },
 ],
 compute: ({ hourly: wage, hours }) => {
 const hourly = ordinaryHourly(wage);
 const within = Math.min(hours, 8) * hourly * 1.5;
 const beyond = Math.max(0, hours - 8) * hourly * 2;
 return {
 primary: { label: "휴일근무수당", value: Math.round(within + beyond), suffix: "원" },
 secondary: [
 { label: "8시간 이내 (1.5배)", value: Math.round(within), suffix: "원" },
 { label: "8시간 초과 (2배)", value: Math.round(beyond), suffix: "원" },
 { label: "통상시급", value: Math.round(hourly), suffix: "원" },
 ],
 };
 },
 },
 {
 slug: "annual-leave-pay-quick",
 title: "연차수당 계산",
 description: "남은 연차 × 일급 = 미사용 연차수당",
 category: "salary",
 categoryLabel: "연봉",
 keywords: ["연차수당", "연차 계산"],
 // 사이트맵 lastmod(간이 계산기 유일한 날짜) — N2-simple-calc-01 사실 정정을 실제로 고친 날(KST). 화면에는 날짜가 없다.
 publishedAt: "2026-11-15",
 fields: [
 { name: "monthly", label: "월급", defaultValue: 3000000, suffix: "원" },
 { name: "days", label: "남은 연차일수", defaultValue: 5, suffix: "일" },
 ],
 compute: ({ monthly, days }) => {
 const daily = monthly / MONTHLY_HOURS * 8;
 const total = daily * days;
 return {
 primary: { label: "연차수당", value: Math.round(total), suffix: "원" },
 secondary: [{ label: "1일 통상임금", value: Math.round(daily), suffix: "원" }],
 };
 },
 },
 {
 slug: "severance-pay-quick",
 title: "퇴직금 계산기",
 description: "월급 × 근속, 세금 뗀 금액",
 lead: "월급과 다닌 햇수로 퇴직금과 세후 금액을 계산합니다.",
 seo: {
 title: "퇴직금 계산기 {year}: 세금 떼고 받는 금액까지",
 description: "최근 3개월 평균 월급과 다닌 햇수를 넣으면 퇴직금이 나옵니다. 퇴직소득세와 지방소득세를 뗀 금액, 1년에 쌓이는 금액도 함께 봅니다. 1년 이상, 주 15시간 이상 일했다면 받을 수 있습니다.",
 },
 exact: true,
 category: "salary",
 categoryLabel: "연봉",
 keywords: ["퇴직금 계산기", "퇴직금 계산", "퇴직금 세금", "퇴직금 실수령액", "알바 퇴직금", "1년 퇴직금"],
 modifiedAt: "2026-12-28",
 fields: [
 { name: "monthly", label: "3개월 평균 월급", defaultValue: 3500000, suffix: "원", half: true },
 { name: "years", label: "다닌 햇수", defaultValue: 5, suffix: "년", half: true },
 ],
 compute: ({ monthly, years }) => {
 // 1년이 안 되면 줄 의무가 없다(근로자퇴직급여 보장법 제4조 제1항)
 const due = years >= 1, severance = due ? Math.round(monthly * years) : 0;
 const { incomeTax } = calculateSeveranceTax(severance, Math.max(365, Math.ceil(years * 365)));
 // 퇴직소득세와 지방소득세(10%) — 10원 미만은 버린다
 const national = Math.floor(incomeTax / 10) * 10, tax = national + Math.floor(national / 100) * 10;
 return {
 // 햇수를 지운 동안(0)에는 까닭을 말하지 않는다
 primary: { label: due || !years ? "예상 퇴직금 (세전)" : "1년이 안 되면 퇴직금이 없습니다", value: severance, suffix: "원" },
 secondary: [
 { label: "퇴직소득세·지방소득세", value: tax, suffix: "원" },
 { label: "세금 떼고 받는 돈", value: severance - tax, suffix: "원" },
 { label: "1년에 쌓이는 퇴직금", value: Math.round(monthly), suffix: "원" },
 ],
 };
 },
 },
];

// ─── 대출 (Loan) 10개 ───────────────────────────────────────
const LOAN: CalculatorDef[] = [
 {
 slug: "loan-monthly-payment",
 title: "대출 월 상환액 계산",
 description: "원리금균등 방식 월 상환액",
 category: "loan",
 categoryLabel: "대출",
 keywords: ["대출 월 상환", "원리금균등"],
 fields: [
 { name: "amount", label: "대출액", defaultValue: 100000000, suffix: "원" },
 { name: "rate", label: "연이자율", defaultValue: 4, suffix: "%" },
 { name: "years", label: "기간", defaultValue: 10, suffix: "년" },
 ],
 compute: ({ amount, rate, years }) => {
 // 기간 0년은 계산 불가(NaN) — 종전에는 총 이자 -1억원 같은 음수가 정상 결과로 보였다(2026-11-15 감사 simple-calc-b01-F02).
 // 화면은 0 입력 안내를 높이 고정 결과 칸 안에 보여 주고 공유는 막는다. 0.5년(6개월) 같은 소수 기간은 그대로 계산.
 if (years <= 0) return { primary: { label: "월 상환액", value: NaN, suffix: "원" } };
 const n = years * 12;
 const monthly = annuityPayment(amount, monthlyRate(rate), n);
 const total = monthly * n;
 return {
 primary: { label: "월 상환액", value: Math.round(monthly), suffix: "원" },
 secondary: [
 { label: "총 상환액", value: Math.round(total), suffix: "원" },
 { label: "총 이자", value: Math.round(total - amount), suffix: "원" },
 ],
 };
 },
 },
 {
 slug: "loan-total-interest",
 title: "대출 총 이자 계산",
 description: "대출 기간 동안 부담할 총 이자 합계",
 category: "loan",
 categoryLabel: "대출",
 keywords: ["대출 이자", "총 이자"],
 fields: [
 { name: "amount", label: "대출액", defaultValue: 100000000, suffix: "원" },
 { name: "rate", label: "연이자율", defaultValue: 4, suffix: "%" },
 { name: "years", label: "기간", defaultValue: 30, suffix: "년" },
 ],
 compute: ({ amount, rate, years }) => {
 // 기간 0년 가드 — 위 대출 월 상환액과 같은 이유(simple-calc-b01-F02).
 if (years <= 0) return { primary: { label: "총 이자", value: NaN, suffix: "원" } };
 const n = years * 12;
 const monthly = annuityPayment(amount, monthlyRate(rate), n);
 const total = monthly * n;
 const interest = total - amount;
 return {
 primary: { label: "총 이자", value: Math.round(interest), suffix: "원" },
 secondary: [{ label: "원금 대비 비율", value: (interest / amount) * 100, suffix: "%" }],
 };
 },
 },
 {
 slug: "dsr-quick",
 title: "DSR 한도 계산",
 description: "연소득 × 40% = DSR 한도 → 가능 대출액 추정",
 category: "loan",
 categoryLabel: "대출",
 keywords: ["DSR", "대출 한도"],
 fields: [
 { name: "yearly", label: "연소득", defaultValue: 50000000, suffix: "원" },
 { name: "rate", label: "이자율", defaultValue: 4, suffix: "%" },
 { name: "years", label: "기간", defaultValue: 30, suffix: "년" },
 ],
 compute: ({ yearly, rate, years }) => {
 const annualLimit = yearly * 0.4;
 const monthlyLimit = annualLimit / 12;
 const n = years * 12;
 const principal = annuityPrincipal(monthlyLimit, monthlyRate(rate), n);
 return {
 primary: { label: "DSR 한도 대출액", value: Math.round(principal), suffix: "원" },
 secondary: [
 { label: "연 원리금 한도", value: Math.round(annualLimit), suffix: "원" },
 { label: "월 한도", value: Math.round(monthlyLimit), suffix: "원" },
 ],
 };
 },
 },
 {
 slug: "ltv-quick",
 title: "LTV 한도 계산",
 description: "주택가격 × LTV 비율 = 가능 대출액",
 category: "loan",
 categoryLabel: "대출",
 keywords: ["LTV", "주담대 한도"],
 fields: [
 { name: "price", label: "주택가격", defaultValue: 500000000, suffix: "원" },
 { name: "ltv", label: "LTV 비율", defaultValue: 60, suffix: "%" },
 ],
 compute: ({ price, ltv }) => {
 const limit = price * (ltv / 100);
 return {
 primary: { label: "LTV 한도 대출액", value: Math.round(limit), suffix: "원" },
 secondary: [{ label: "본인 자기자본 필요", value: Math.round(price - limit), suffix: "원" }],
 };
 },
 },
 {
 slug: "level-principal-payment",
 title: "원금균등 상환 계산",
 description: "매월 원금 + 줄어드는 이자",
 category: "loan",
 categoryLabel: "대출",
 keywords: ["원금균등", "원금균등상환"],
 fields: [
 { name: "amount", label: "대출액", defaultValue: 100000000, suffix: "원" },
 { name: "rate", label: "연이자율", defaultValue: 4, suffix: "%" },
 { name: "years", label: "기간", defaultValue: 10, suffix: "년" },
 ],
 compute: ({ amount, rate, years }) => {
 const n = years * 12;
 const monthlyPrincipal = amount / n;
 const firstInterest = (amount * rate) / 100 / 12;
 const totalInterest = (firstInterest * (n + 1)) / 2;
 return {
 primary: { label: "초기 월 상환액", value: Math.round(monthlyPrincipal + firstInterest), suffix: "원" },
 secondary: [
 { label: "월 원금", value: Math.round(monthlyPrincipal), suffix: "원" },
 { label: "총 이자", value: Math.round(totalInterest), suffix: "원" },
 ],
 note: "원금균등은 초기 상환 부담이 크지만 총 이자가 적습니다. 원리금균등과의 차이는 금리·기간에 따라 달라집니다.",
 };
 },
 },
 {
 slug: "bullet-loan",
 title: "만기일시 상환 계산",
 description: "기간 중 이자만 → 만기에 원금 전액 상환",
 category: "loan",
 categoryLabel: "대출",
 keywords: ["만기일시", "이자만 상환"],
 fields: [
 { name: "amount", label: "대출액", defaultValue: 100000000, suffix: "원" },
 { name: "rate", label: "연이자율", defaultValue: 4, suffix: "%" },
 { name: "years", label: "기간", defaultValue: 5, suffix: "년" },
 ],
 compute: ({ amount, rate, years }) => {
 const monthly = (amount * rate) / 100 / 12;
 const total = monthly * years * 12;
 return {
 primary: { label: "월 이자", value: Math.round(monthly), suffix: "원" },
 secondary: [
 { label: "총 이자", value: Math.round(total), suffix: "원" },
 { label: "만기 시 원금 상환", value: amount, suffix: "원" },
 ],
 note: "만기에 원금 전액 일시 상환. 단기 자금이나 부동산 임대 수익 활용 시 적합.",
 };
 },
 },
 {
 slug: "loan-affordability",
 title: "내 연봉 가능 대출액",
 description: "연봉 + DSR 40% + 기간 → 최대 대출 가능액",
 category: "loan",
 categoryLabel: "대출",
 keywords: ["연봉 대출 한도", "내 연봉 대출"],
 // 사이트맵 lastmod(간이 계산기 유일한 날짜) — N2-simple-calc-01 사실 정정을 실제로 고친 날(KST). 화면에는 날짜가 없다.
 publishedAt: "2026-11-15",
 fields: [
 { name: "yearly", label: "연봉", defaultValue: 50000000, suffix: "원" },
 { name: "rate", label: "예상 금리", defaultValue: 4, suffix: "%" },
 ],
 compute: ({ yearly, rate }) => {
 const monthlyLimit = (yearly * 0.4) / 12;
 const n = 30 * 12;
 const principal = annuityPrincipal(monthlyLimit, monthlyRate(rate), n);
 return {
 primary: { label: "30년 만기 가능 대출액", value: Math.round(principal), suffix: "원" },
 secondary: [{ label: "월 상환 한도", value: Math.round(monthlyLimit), suffix: "원" }],
 };
 },
 },
 {
 slug: "prepayment-fee-quick",
 title: "중도상환 수수료 계산",
 description: "중도상환액 × 수수료율 × 잔여기간 비율",
 category: "loan",
 categoryLabel: "대출",
 keywords: ["중도상환수수료", "대출 갈아타기"],
 fields: [
 { name: "amount", label: "중도상환액", defaultValue: 30000000, suffix: "원" },
 { name: "rate", label: "수수료율", defaultValue: 1.5, suffix: "%" },
 { name: "remaining", label: "잔여기간 비율", defaultValue: 70, suffix: "%" },
 ],
 compute: ({ amount, rate, remaining }) => {
 const fee = amount * (rate / 100) * (remaining / 100);
 return {
 primary: { label: "중도상환 수수료", value: Math.round(fee), suffix: "원" },
 note: "보통 3년 이내 상환 시 수수료 발생. 갈아타기 전 절감액과 비교 필수.",
 };
 },
 },
 {
 slug: "loan-refinance-savings",
 title: "대출 갈아타기 절감액",
 description: "기존 vs 신규 금리 차이 누적 이자 절감",
 category: "loan",
 categoryLabel: "대출",
 keywords: ["대출 갈아타기", "리파이낸싱"],
 fields: [
 { name: "amount", label: "잔여 원금", defaultValue: 200000000, suffix: "원" },
 { name: "oldRate", label: "기존 금리", defaultValue: 5, suffix: "%" },
 { name: "newRate", label: "신규 금리", defaultValue: 3.5, suffix: "%" },
 { name: "years", label: "잔여기간", defaultValue: 20, suffix: "년" },
 ],
 compute: ({ amount, oldRate, newRate, years }) => {
 const calc = (rate: number) =>
 annuityPayment(amount, monthlyRate(rate), years * 12) * (years * 12) - amount;
 const saving = calc(oldRate) - calc(newRate);
 return {
 primary: { label: "총 이자 절감", value: Math.round(saving), suffix: "원" },
 secondary: [{ label: "월 절감", value: Math.round(saving / (years * 12)), suffix: "원" }],
 note: "중도상환 수수료·대환 비용을 뺀 순절감액으로 판단하세요.",
 };
 },
 },
 {
 slug: "monthly-installment",
 title: "할부 이자 계산",
 description: "신용카드/캐피탈 할부 월 납부액",
 category: "loan",
 categoryLabel: "대출",
 keywords: ["할부 이자", "카드 할부"],
 fields: [
 { name: "amount", label: "할부 원금", defaultValue: 5000000, suffix: "원" },
 { name: "rate", label: "할부 수수료율", defaultValue: 12, suffix: "%" },
 { name: "months", label: "할부 개월", defaultValue: 12, suffix: "개월", min: 1 },
 ],
 compute: ({ amount, rate, months }) => {
 const r = rate / 100 / 12;
 // 무이자(수수료율 0%) 가드 — 공식 분모 0 → NaN 방지, 균등분할
 const monthly =
 r === 0
 ? amount / months
 : (amount * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
 const total = monthly * months;
 return {
 primary: { label: "월 납부액", value: Math.round(monthly), suffix: "원" },
 secondary: [
 { label: "총 납부액", value: Math.round(total), suffix: "원" },
 { label: "총 수수료(이자)", value: Math.round(total - amount), suffix: "원" },
 ],
 };
 },
 },
];

// ─── 투자 (Investment) 15개 ───────────────────────────────────
const INVESTMENT: CalculatorDef[] = [
 {
 slug: "compound-interest-quick",
 title: "복리 간편 계산기",
 description: "원금 + 매월 적립 + 연 수익률 → 미래가치",
 category: "investment",
 categoryLabel: "투자",
 keywords: ["복리 계산", "복리"],
 // 사이트맵 lastmod(간이 계산기 유일한 날짜) — N2-simple-calc-01 사실 정정을 실제로 고친 날(KST). 화면에는 날짜가 없다.
 publishedAt: "2026-11-15",
 fields: [
 { name: "principal", label: "초기 원금", defaultValue: 10000000, suffix: "원" },
 { name: "monthly", label: "월 적립금", defaultValue: 500000, suffix: "원" },
 { name: "rate", label: "연 수익률", defaultValue: 7, suffix: "%" },
 { name: "years", label: "기간", defaultValue: 20, suffix: "년" },
 ],
 compute: ({ principal, monthly, rate, years }) => {
 const n = years * 12;
 const future = futureValue(principal, monthly, monthlyRate(rate), n);
 const totalInvested = principal + monthly * n;
 return {
 primary: { label: "미래 자산", value: Math.round(future), suffix: "원" },
 secondary: [
 { label: "총 투자 원금", value: Math.round(totalInvested), suffix: "원" },
 { label: "수익", value: Math.round(future - totalInvested), suffix: "원" },
 ],
 };
 },
 },
 {
 slug: "simple-interest-quick",
 title: "단리 계산기",
 description: "원금 × 이자율 × 기간 (단리)",
 category: "investment",
 categoryLabel: "투자",
 keywords: ["단리 계산", "단리"],
 fields: [
 { name: "principal", label: "원금", defaultValue: 10000000, suffix: "원" },
 { name: "rate", label: "연 이자율", defaultValue: 4, suffix: "%" },
 { name: "years", label: "기간", defaultValue: 5, suffix: "년" },
 ],
 compute: ({ principal, rate, years }) => {
 const interest = principal * (rate / 100) * years;
 return {
 primary: { label: "총 이자", value: Math.round(interest), suffix: "원" },
 secondary: [{ label: "만기 자산", value: Math.round(principal + interest), suffix: "원" }],
 };
 },
 },
 {
 slug: "cagr-quick",
 title: "연평균 수익률 (CAGR)",
 description: "초기/최종 자산 → 연평균 복리 수익률",
 category: "investment",
 categoryLabel: "투자",
 keywords: ["CAGR", "연평균 수익률"],
 fields: [
 { name: "initial", label: "초기 자산", defaultValue: 10000000, suffix: "원" },
 { name: "final", label: "최종 자산", defaultValue: 30000000, suffix: "원" },
 { name: "years", label: "기간", defaultValue: 10, suffix: "년" },
 ],
 compute: ({ initial, final, years }) => {
 if (years <= 0) {
 return {
 primary: { label: "CAGR", value: NaN, suffix: "%" },
 note: "기간은 1년 이상이어야 연평균 수익률을 계산할 수 있습니다.",
 };
 }
 const cagr = (Math.pow(final / initial, 1 / years) - 1) * 100;
 return {
 primary: { label: "CAGR", value: cagr, suffix: "%" },
 secondary: [{ label: "총 수익률", value: ((final - initial) / initial) * 100, suffix: "%" }],
 };
 },
 },
 {
 slug: "rule-of-72-quick",
 title: "72의 법칙 — 자산 2배 시간",
 description: "72 ÷ 수익률 = 자산 2배 되는 연수",
 category: "investment",
 categoryLabel: "투자",
 keywords: ["72의 법칙", "복리"],
 fields: [{ name: "rate", label: "연 수익률", defaultValue: 7, suffix: "%" }],
 compute: ({ rate }) => {
 if (rate <= 0) {
 return {
 primary: { label: "자산 2배 되는 시간", value: NaN, suffix: "년" },
 note: "수익률이 0% 이하이면 자산은 2배가 되지 않습니다. 양수 수익률을 입력하세요.",
 };
 }
 const years = 72 / rate;
 return {
 primary: { label: "자산 2배 되는 시간", value: years, suffix: "년" },
 note: "복리의 마법. 7% 수익률이면 약 10년에 자산 2배.",
 };
 },
 },
 {
 slug: "savings-goal-time",
 title: "저축 목표 도달 시간",
 description: "월 저축액 + 목표 → 도달 시간",
 category: "investment",
 categoryLabel: "투자",
 keywords: ["저축 목표", "목돈 만들기"],
 fields: [
 { name: "goal", label: "목표 자산", defaultValue: 100000000, suffix: "원" },
 { name: "monthly", label: "월 저축", defaultValue: 1000000, suffix: "원" },
 { name: "rate", label: "연 수익률", defaultValue: 5, suffix: "%" },
 ],
 compute: ({ goal, monthly, rate }) => {
 const months = monthsToGoal(goal, monthly, monthlyRate(rate));
 return {
 primary: { label: "예상 달성 기간", value: months / 12, suffix: "년" },
 secondary: [{ label: "달성 납입 개월수 (올림)", value: Math.ceil(months), suffix: "개월" }],
 };
 },
 },
 {
 slug: "fire-target",
 title: "FIRE 목표 자산",
 description: "월 생활비 × 12 ÷ 3.5% = 은퇴 자산",
 category: "investment",
 categoryLabel: "투자",
 keywords: ["FIRE", "은퇴 자산"],
 fields: [
 { name: "monthly", label: "은퇴 후 월 생활비", defaultValue: 3000000, suffix: "원" },
 { name: "withdrawRate", label: "안전 인출률", defaultValue: 3.5, suffix: "%" },
 ],
 compute: ({ monthly, withdrawRate }) => {
 const yearly = monthly * 12;
 const target = yearly / (withdrawRate / 100);
 return {
 primary: { label: "FIRE 목표 자산", value: Math.round(target), suffix: "원" },
 secondary: [{ label: "연 인출 가능액", value: yearly, suffix: "원" }],
 note: "한국형은 3~3.5% 룰 권장 (인플레이션·의료비 고려).",
 };
 },
 },
 {
 slug: "dollar-cost-average",
 title: "적립식 투자 시뮬",
 description: "매월 같은 금액 적립 + 평균 수익률",
 category: "investment",
 categoryLabel: "투자",
 keywords: ["적립식", "DCA"],
 fields: [
 { name: "monthly", label: "월 매수액", defaultValue: 500000, suffix: "원" },
 { name: "rate", label: "연 평균 수익률", defaultValue: 8, suffix: "%" },
 { name: "years", label: "기간", defaultValue: 10, suffix: "년" },
 ],
 compute: ({ monthly, rate, years }) => {
 const n = years * 12;
 const future = futureValue(0, monthly, monthlyRate(rate), n);
 const invested = monthly * n;
 return {
 primary: { label: "최종 자산", value: Math.round(future), suffix: "원" },
 secondary: [
 { label: "총 투자", value: invested, suffix: "원" },
 { label: "수익", value: Math.round(future - invested), suffix: "원" },
 ],
 };
 },
 },
 {
 slug: "dividend-yield-quick",
 title: "배당 수익률 계산",
 description: "주가 + 연 배당금 → 배당 수익률",
 category: "investment",
 categoryLabel: "투자",
 keywords: ["배당 수익률", "배당주"],
 // 사이트맵 lastmod(간이 계산기 유일한 날짜) — R5 CALC2 사실 정정을 실제로 고친 날(KST). 화면에는 날짜가 없다.
 publishedAt: "2026-11-18",
 fields: [
 { name: "price", label: "주가", defaultValue: 50000, suffix: "원" },
 { name: "dividend", label: "연 배당금", defaultValue: 2000, suffix: "원" },
 ],
 compute: ({ price, dividend }) => {
 const yieldRate = (dividend / price) * 100;
 return {
 primary: { label: "배당 수익률", value: yieldRate, suffix: "%" },
 secondary: [{ label: "100주 매수 시 연 배당", value: dividend * 100, suffix: "원" }],
 };
 },
 },
 {
 slug: "real-return-quick",
 title: "실질 수익률 (인플레이션 차감)",
 description: "명목 수익률 - 인플레이션 = 실질",
 category: "investment",
 categoryLabel: "투자",
 keywords: ["실질 수익률", "인플레이션"],
 fields: [
 { name: "nominal", label: "명목 수익률", defaultValue: 7, suffix: "%" },
 { name: "inflation", label: "인플레이션율", defaultValue: 3, suffix: "%" },
 ],
 compute: ({ nominal, inflation }) => {
 const real = ((1 + nominal / 100) / (1 + inflation / 100) - 1) * 100;
 return {
 primary: { label: "실질 수익률", value: real, suffix: "%" },
 note: "인플레이션 고려한 진짜 수익. 예금 이자가 인플레보다 낮으면 실질 마이너스.",
 };
 },
 },
 {
 slug: "inflation-impact-quick",
 title: "인플레이션 구매력 영향",
 description: "현재 가치 → N년 후 실질 가치",
 category: "investment",
 categoryLabel: "투자",
 keywords: ["인플레이션", "구매력"],
 fields: [
 { name: "value", label: "현재 자산", defaultValue: 100000000, suffix: "원" },
 { name: "inflation", label: "연 인플레이션", defaultValue: 3, suffix: "%" },
 { name: "years", label: "기간", defaultValue: 20, suffix: "년" },
 ],
 compute: ({ value, inflation, years }) => {
 const future = value / Math.pow(1 + inflation / 100, years);
 return {
 // 라벨을 입력 기간에서 생성 — 종전에는 "20년 후"가 하드코딩돼 30년을 입력해도
 // 값만 바뀌고 라벨은 20년이라 사용자가 결과를 잘못 인용하게 됐다.
 primary: {
 label: `${Math.round(years)}년 후 실질 가치`,
 value: Math.round(future),
 suffix: "원",
 },
 secondary: [{ label: "구매력 감소", value: ((value - future) / value) * 100, suffix: "%" }],
 note: "이자·수익 없이 그대로 둔 돈의 구매력만 계산합니다.",
 };
 },
 },
 {
 slug: "stock-pl-quick",
 title: "주식 손익 계산",
 description: "매수가·매도가·수량 → 손익",
 category: "investment",
 categoryLabel: "투자",
 keywords: ["주식 손익", "주식 수익"],
 fields: [
 { name: "buy", label: "매수가", defaultValue: 50000, suffix: "원" },
 { name: "sell", label: "매도가", defaultValue: 60000, suffix: "원" },
 { name: "quantity", label: "수량", defaultValue: 100, suffix: "주" },
 ],
 compute: ({ buy, sell, quantity }) => {
 const pl = (sell - buy) * quantity;
 const pct = ((sell - buy) / buy) * 100;
 return {
 primary: { label: "손익", value: Math.round(pl), suffix: "원" },
 secondary: [
 { label: "수익률", value: pct, suffix: "%" },
 { label: "총 매도금", value: sell * quantity, suffix: "원" },
 ],
 };
 },
 },
 {
 slug: "etf-fee-impact",
 title: "ETF 운용수수료 누적 영향",
 description: "수수료 차이 0.3% vs 1.5% → 30년 후 자산 차이",
 category: "investment",
 categoryLabel: "투자",
 keywords: ["ETF 수수료", "펀드 수수료"],
 fields: [
 { name: "monthly", label: "월 적립", defaultValue: 500000, suffix: "원" },
 { name: "years", label: "기간", defaultValue: 30, suffix: "년" },
 { name: "rate", label: "기본 수익률", defaultValue: 7, suffix: "%" },
 { name: "feeDiff", label: "수수료 차이 (%p)", defaultValue: 1.2, suffix: "%p" },
 ],
 compute: ({ monthly, years, rate, feeDiff }) => {
 const calc = (effectiveRate: number) =>
 futureValue(0, monthly, monthlyRate(effectiveRate), years * 12);
 const high = calc(rate);
 const low = calc(rate - feeDiff);
 return {
 primary: { label: "수수료 누적 손실", value: Math.round(high - low), suffix: "원" },
 secondary: [
 { label: "저수수료 자산", value: Math.round(high), suffix: "원" },
 { label: "고수수료 자산", value: Math.round(low), suffix: "원" },
 ],
 note: "입력한 수수료 차이만 반영. 기간이 길수록 차이가 커집니다.",
 };
 },
 },
 {
 slug: "bond-yield-quick",
 title: "채권 수익률 계산",
 description: "액면가·쿠폰·매수가 → 만기 수익률",
 category: "investment",
 categoryLabel: "투자",
 keywords: ["채권 수익률", "YTM"],
 fields: [
 { name: "face", label: "액면가", defaultValue: 10000, suffix: "원" },
 { name: "buy", label: "매수가", defaultValue: 9500, suffix: "원" },
 { name: "coupon", label: "연 쿠폰 (이자)", defaultValue: 400, suffix: "원" },
 { name: "years", label: "잔여기간", defaultValue: 5, suffix: "년" },
 ],
 compute: ({ face, buy, coupon, years }) => {
 const ytm = ((coupon + (face - buy) / years) / ((face + buy) / 2)) * 100;
 return {
 primary: { label: "만기수익률 (YTM)", value: ytm, suffix: "%" },
 secondary: [
 { label: "쿠폰 수익률", value: (coupon / buy) * 100, suffix: "%" },
 { label: "자본 수익", value: face - buy, suffix: "원" },
 ],
 };
 },
 },
 {
 slug: "portfolio-allocation",
 title: "포트폴리오 배분 시뮬",
 description: "주식·채권·현금 비중 → 평균 수익률 추정",
 category: "investment",
 categoryLabel: "투자",
 keywords: ["포트폴리오", "자산배분"],
 fields: [
 { name: "stockPct", label: "주식 비중", defaultValue: 60, suffix: "%" },
 { name: "bondPct", label: "채권 비중", defaultValue: 30, suffix: "%" },
 { name: "cashPct", label: "현금 비중", defaultValue: 10, suffix: "%" },
 ],
 compute: ({ stockPct, bondPct, cashPct }) => {
 const total = stockPct + bondPct + cashPct;
 if (total === 0) return {
 primary: { label: "예상 연 수익률", value: 0, suffix: "%" },
 secondary: [{ label: "총 비중 합계", value: 0, suffix: "%" }, { label: "주식 가정 수익률 기여분", value: 0, suffix: "%" }],
 status: "invalid",
 note: "비중 합계가 0입니다. 비중을 입력해 주세요.",
 };
 const expected = (stockPct * 8 + bondPct * 4 + cashPct * 2.5) / total;
 return {
 primary: { label: "예상 연 수익률", value: expected, suffix: "%" },
 secondary: [
 { label: "총 비중 합계", value: total, suffix: "%" },
 { label: "주식 가정 수익률 기여분", value: (stockPct * 8) / total, suffix: "%" },
 ],
 note: "주식 8%·채권 4%·현금 2.5% 가정. 비중 100% 합계가 되도록 조정.",
 };
 },
 },
 {
 slug: "exchange-impact-quick",
 title: "환율 변동 자산 영향",
 description: "달러 자산 + 환율 변동 → 원화 환산 손익",
 category: "investment",
 categoryLabel: "투자",
 keywords: ["환율 영향", "환테크"],
 fields: [
 { name: "usd", label: "달러 자산", defaultValue: 10000, suffix: "USD" },
 { name: "buyRate", label: "매수 환율", defaultValue: 1300, suffix: "원" },
 { name: "currentRate", label: "현재 환율", defaultValue: 1400, suffix: "원" },
 ],
 compute: ({ usd, buyRate, currentRate }) => {
 const buyKrw = usd * buyRate;
 const currentKrw = usd * currentRate;
 return {
 primary: { label: "환차익", value: currentKrw - buyKrw, suffix: "원" },
 secondary: [
 { label: "환율 변동", value: ((currentRate - buyRate) / buyRate) * 100, suffix: "%" },
 { label: "현재 원화 가치", value: currentKrw, suffix: "원" },
 ],
 };
 },
 },
];

export const batch1Calculators: CalculatorDef[] = [...TAX, ...SALARY, ...LOAN, ...INVESTMENT];
