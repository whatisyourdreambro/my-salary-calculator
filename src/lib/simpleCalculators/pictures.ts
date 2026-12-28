// 간이 계산기 202종의 결과 그림 고르기 (2026-12-27, 구역 D) — 서버에서만 부른다(/calc/[slug]/page.tsx). 그리는 곳: components/calc/ResultPicture.tsx
//
// 적는 법 — 값의 이름은 셋이다: p 결과, s0·s1… 아래 줄(위에서부터), @칸이름 넣은 값. 붙여 쓴 + − 는 셈이다("s0-p").
//   "s0 = @amount 원금 + s1 이자"      나눈 막대. 등호 왼쪽은 합 — 화면에는 나오지 않고 시험이 언제나 맞는지 본다
//   "p 전세 | s0 월세"                  두 막대 견주기(같은 단위)
//   "~rate"                             그 칸을 바꾸면 결과가 어떻게 달라지는지 선으로. 적지 않은 계산기는 첫 칸
//   "14 저체중 18.5 정상 23 … 35 : p 나"   눈금 위의 자리(표시는 둘까지)
// 결과의 이름이 예시 때와 달라지면(조건이 바뀌어 다른 것을 답할 때) 화면은 스스로 선으로 바꿔 그린다.
import type { CalculatorDef } from "./types";

export type Picture =
  | { kind: "split" | "race"; parts: Array<{ k: string; l: string }> }
  | { kind: "gauge"; from: number; zones: Array<{ to: number; l: string }>; marks: Array<{ k: string; l: string }> }
  | { kind: "curve"; x: string };

export const PICTURES: Record<string, string> = {
  // ── 세금
  "inheritance-tax-sim": "@estate = @estate-p 남는 재산 + p 상속세",
  "gift-tax-quick": "@gift = @gift-p 남는 돈 + p 증여세",
  "retirement-income-tax-quick": "~years",
  "real-estate-capital-gains-quick": "s0 = s0-p 남는 차익 + p 양도세",
  "stock-capital-gains-quick": "s0 = s0-p 남는 차익 + p 양도세",
  "dividend-tax-quick": "@dividend = s0 받는 배당 + p 세금",
  "interest-tax-quick": "@interest = s0 받는 이자 + p 세금",
  "vat-quick": "s0 = @supply 공급가액 + p 부가세",
  "vat-reverse-quick": "@total = p 공급가액 + s0 부가세",
  "import-tax-quick": "@price+p = @price 물건값 + s0 관세 + s1 부가세",
  // ── 연봉·급여
  "hourly-to-yearly": "p+s2 = p+s2-s0-s1 일한 시간 + s0 주휴수당 + s1 야간수당",
  "overtime-pay-quick": "p = p-s0 기본 시급 + s0 더 받는 50%",
  "night-shift-pay-quick": "p = p-s0 그 시간 임금 + s0 더 받는 50%",
  "weekend-pay-quick": "~hours",
  "annual-leave-pay-quick": "~days",
  "severance-pay-quick": "p = s1 받는 돈 + s0 세금",
  "salary-purchasing-power": "@old 과거 월급 | p 지금 월급(과거 물가)",
  "commute-adjusted-offer": "s0 지금 회사 | s1 새 회사",
  "bonus-versus-raise": "@bonus 보너스 | s0 월급 인상 합계",
  "salary-raise-timing": "~start",
  "unemployment-benefit": "~workMonths",
  "unpaid-leave-budget": "@salary = p 받는 월급 + @salary-p 빠지는 돈",
  // ── 대출
  "loan-monthly-payment": "s0 = @amount 원금 + s1 이자",
  "loan-total-interest": "@amount+p = @amount 원금 + p 이자",
  "dsr-quick": "~rate",
  "ltv-quick": "@price = p 대출 + s0 내 돈",
  "level-principal-payment": "@amount+s1 = @amount 원금 + s1 이자",
  "bullet-loan": "s0+s1 = s1 원금 + s0 이자",
  "loan-affordability": "~rate",
  "prepayment-fee-quick": "~remaining",
  "loan-refinance-savings": "~newRate",
  "monthly-installment": "s0 = @amount 원금 + s1 수수료",
  "mortgage-monthly-quick": "@amount+s0 = @amount 원금 + s0 이자",
  "refinance-break-even": "@old 지금 월 납입 | @next 갈아탄 뒤",
  "extra-payment-term": "s0+p 지금대로 | s0 매달 더 갚으면",
  "lump-sum-prepayment-term": "p+s0 지금대로 | p 목돈을 갚으면",
  "loan-balance-after-payments": "~paid",
  "loan-interest-principal-split": "@pay = p 원금 + s0 이자",
  "payment-holiday-cost": "s1 = @p 원래 잔액 + s0 쌓인 이자",
  "variable-rate-stress": "s0-p 지금 월 상환 | s0 금리가 바뀌면",
  "loan-term-extension-cost": "s1+s0 지금 월 납입 | s1 기간을 늘리면",
  "debt-consolidation-payment": "s0+p 두 대출 합계 | s0 하나로 합치면",
  "debt-avalanche-vs-snowball": "s2 고금리부터 | s3 소액부터",
  "loan-cashflow-effective-rate": "@p = s0 실제 받는 돈 + @fee 수수료",
  // ── 저축·투자
  "compound-interest-quick": "~years",
  "simple-interest-quick": "s0 = @principal 원금 + p 이자",
  "cagr-quick": "~years",
  "savings-goal-time": "~monthly",
  "fire-target": "~withdrawRate",
  "dollar-cost-average": "p = s0 넣은 돈 + s1 불어난 돈",
  "real-return-quick": "~inflation",
  "inflation-impact-quick": "~years",
  "stock-pl-quick": "s1-p 산 금액 | s1 판 금액",
  "etf-fee-impact": "s0 수수료가 낮으면 | s1 수수료가 높으면",
  "bond-yield-quick": "~buy",
  "portfolio-allocation": "s0 = @stockPct 주식 + @bondPct 채권 + @cashPct 현금",
  "exchange-impact-quick": "s1-p 살 때 원화 | s1 지금 원화",
  "savings-required-monthly": "~months",
  "savings-start-delay": "p = s0 빠진 원금 + s1 놓친 수익",
  "savings-contribution-stepup": "p-s2 그대로 저축 | p 해마다 늘려 저축",
  "savings-contribution-pause": "s0+p 쉬지 않으면 | s0 쉬었다 내면",
  "savings-beginning-vs-end": "s0 월초에 넣기 | s1 월말에 넣기",
  "savings-rate-after-raise": "s2 지금 저축률 | p 월급이 오른 뒤",
  "emergency-fund-target": "@cash+p = @cash 가진 현금 + p 더 모을 돈",
  "emergency-fund-runway": "~bills",
  "sinking-fund-monthly": "p = s0 지출 A + s1 지출 B + s2 지출 C",
  "savings-ladder-cashflow": "p+s0 = p 그때 받는 돈 + s0 아직 묶인 돈",
  "deposit-break-switch": "s1 그대로 두기 | s0 갈아타기",
  "savings-tax-rate-compare": "s0 조건 A | s1 조건 B",
  "portfolio-rebalance-amount": "@a+@b+@c = @a 자산 A + @b 자산 B + @c 자산 C",
  "investment-drawdown-recovery": "@p = s0 남은 금액 + s1 되찾을 금액",
  "investment-fee-break-even": "@fixed 정액 수수료 | s0 정률 수수료",
  "systematic-withdrawal-runway": "~withdraw",
  "bonus-repayment-reserve": "@saved+p = @saved 모아 둔 돈 + p 더 모을 돈",
  "job-transition-cash-gap": "@cash+@income 가진 돈과 들어올 돈 | s0 필요한 돈",
  // ── 부동산·주거
  "housing-affordability-quick": "p = s0 대출 + s1 내 돈",
  "moving-cost-quick": "p = s0 이사 + s1 입주 청소 + s2 기타",
  "real-estate-flip-cost": "p = s0 취득세 + s1 지방교육세 + s2 중개보수 + s3 등기비용 + p-s0-s1-s2-s3 기타",
  "jeonse-vs-monthly-cost": "p 전세 | s0 월세",
  "deposit-equivalent": "p = @deposit 지금 보증금 + s0 월세를 바꾼 몫",
  "rent-free-effective-cost": "~free",
  "vacancy-carrying-cost": "s1 = p 나가는 유지비 + s0 못 받은 임대료",
  "home-maintenance-reserve": "@saved+s1 = @saved 모은 돈 + s1 더 모을 돈",
  "renovation-budget-buffer": "p = @base 기본 공사 + @extra 추가 공사 + s0 예비비",
  "roommate-utility-share": "p = s0 기본요금 몫 + s1 사용요금 몫",
  "rental-prorated-rent": "~used",
  // ── 보험
  "auto-insurance-quick": "~age",
  "life-insurance-needs": "~years",
  "medical-expense-coverage": "@expense = p 돌려받는 돈 + @expense-p 내가 내는 돈",
  "travel-insurance-quick": "~days",
  "family-insurance-premium-share": "@income = s0 보험료 + @income-s0 나머지 수입",
  // ── 사업
  "business-margin-quick": "@revenue = s0 순이익 + @cost 원가",
  "hourly-billing-rate": "~hours",
  "employee-cost-quick": "p = s0 월 급여 + s1 4대보험 + s2 퇴직금 적립",
  "business-cashflow-runway": "~burn",
  "freelancer-yearly-quick": "s3+s2 = s3 받는 돈 + s2 세금",
  "simple-vs-general-vat": "p 간이과세 | s0 일반과세",
  "side-business-net": "@revenue = p 남는 돈 + s0 세금 + @expense 경비",
  "operating-cashflow-plan": "@receipts 들어온 돈 | s1 나간 돈",
  "inventory-turnover-days": "~closing",
  "cash-conversion-cycle": "~payableDays",
  "advertising-profit-roas": "s0 지금 ROAS | s1 손익분기 ROAS",
  "customer-acquisition-payback": "@revenue = s1 공헌이익 + @cost 변동비",
  "online-order-profit": "s0 = p 남는 돈 + s2 비용",
  "break-even-order-count": "p 손익분기 주문 | @orders 예상 주문",
  "wholesale-price-target": "p = s0 원가 + p-s0 마진·수수료",
  "discount-volume-target": "@quantity 지금 판매량 | p 할인 뒤 필요한 판매량",
  "product-return-cost": "~returns",
  "invoice-early-payment": "s0 할인해 주는 돈 | s1 빌리면 드는 이자",
  "receivables-aging-loss": "s1 = p 받을 돈 + s0 못 받을 돈",
  "stock-reorder-point": "@stock 지금 재고 | p 다시 주문할 재고",
  "marketplace-settlement": "@sales = p 입금액 + s1 수수료 + @deduction+@hold 공제·보류 + @refund 환불",
  "project-budget-variance": "@budget 승인 예산 | s0 완료 때 비용",
  "equipment-lease-buy": "s0 사는 비용 | s1 빌리는 비용",
  // ── 생활
  "tip-calculator": "s0 = @bill 음식값 + p 팁",
  "discount-percent": "@original = @discount 내는 돈 + s0 깎인 돈",
  "split-bill": "~people",
  "subscription-monthly": "p = @ott OTT + @music 음악 + @etc 기타",
  "delivery-fee-split": "~people",
  "percent-of": "@value = p 구한 값 + @value-p 나머지",
  "what-percent": "@b = @a A + @b-@a 나머지",
  "increase-decrease-percent": "@old 이전 값 | @newVal 현재 값",
  "bmi-quick": "14 저체중 18.5 정상 23 과체중 25 비만 35 : p 내 BMI",
  "bmr-quick": "p 남성 | s0 여성",
  "sleep-cycle-quick": "0 밤 6 낮 18 밤 24 : p 잠들기 | @wakeHour 일어나기",
  "time-zone-converter": "0 밤 6 낮 18 밤 24 : @korea 한국 | p 현지",
  "wedding-cost-quick": "p = @wedding 예식 + @honeymoon 신혼여행 + @home 신혼집",
  "childcare-fee": "p+s0 = p 내가 내는 돈 + s0 정부 지원",
  "alimony-quick": "~age",
  "annual-plan-break-even": "s0 다달이 결제 | @annual 연간권",
  "appliance-energy-replacement": "~hours",
  "event-budget-headcount": "p 가능한 인원 | @invited 초대할 인원",
  "car-total-ownership": "p = s2 차값 차이 + s1 연료비 + p-s1-s2 보험·세금·정비",
  "ev-charge-vs-fuel": "s0 내연차 | s1 전기차",
  "commute-time-value": "~timeValue",
  "parking-pass-break-even": "s0 하루씩 결제 | @pass 정기권",
  "travel-shared-budget": "p = s0 함께 쓰는 돈 + s1 내가 쓰는 돈",
  "travel-luggage-shipping": "s0 비행기로 부치기 | s1 따로 보내기",
  "prepaid-pass-usage": "p 본전이 되는 횟수 | @planned 쓸 횟수",
  "bulk-unit-price-waste": "s0 대용량 | s1 소포장",
  "free-shipping-threshold": "s1 그대로 주문 | s2 무료배송 맞추기",
  "coupon-stack-savings": "s0 정액 쿠폰 먼저 | s1 정률 쿠폰 먼저",
  "return-or-exchange-cost": "@paid 처음 낸 돈 | s2 모두 더한 돈",
  "reusable-item-payback": "s2 일회용 | s1 다회용",
  "diy-service-time-cost": "s0+s2 직접(시간 포함) | @quote 맡기기",
  "data-plan-overage": "s0 지금 요금제 | s0-p 다른 요금제",
  "cloud-storage-growth": "~growth",
  // ── 가족
  "couple-expense-income-split": "@cost = p A의 몫 + s0 B의 몫",
  "parental-leave-household-gap": "s2 가계 수입 | @bills 월 지출",
  "childcare-work-return": "@income = p 남는 돈 + @care 보육비 + @commute 통근·식비 + @lost 줄어드는 지원",
  "education-savings-gap": "~until",
  "eldercare-family-budget": "s0+@support = s0 가족 부담 + @support 지원",
  "family-medical-budget": "@insurance+@support+@cash+p = @insurance 보험금 + @support 지원 + @cash 준비금 + p 더 준비할 돈",
  "allowance-growth-plan": "p = s2 쓰는 돈 + s0 모으는 돈",
  "family-event-fund": "@saved+@shared 모은 돈과 분담 | s0 목표",
  "shared-goal-contribution": "p+s0 = p A의 몫 + s0 B의 몫",
  "single-income-transition-budget": "@stay 전환 뒤 수입 | s0 전환 뒤 지출",
  "career-training-payback": "s1 = @train 교육 기간 + p 회수 기간",
  "flex-time-tradeoff": "@old 지금 수입 | @next 시간을 줄인 뒤",
  "irregular-income-baseline": "s1 세 달 평균 수입 | @bills 필수 지출",
  // ── 환전·해외
  "exchange-spread-cost": "s0+s1 우대 없이 | s0 우대 받은 수수료",
  "export-quote-break-even-rate": "p 손익분기 환율 | @exchange 비교할 환율",
  "leftover-currency-roundtrip": "s1 살 때 낸 원화 | s0 지금 받는 원화",
  "foreign-atm-cost": "p = p-s0 찾는 돈 + s0 수수료",
};

/** "s0-p 남는 차익" → { k: "s0-p", l: "남는 차익" } */
const item = (text: string) => { const at = text.indexOf(" "); return { k: text.slice(0, at), l: text.slice(at + 1) }; };

export function readPicture(note: string): Picture & { whole?: string } {
  if (note[0] === "~") return { kind: "curve", x: note.slice(1) };
  if (note.includes(" : ")) {
    const [rule, marks] = note.split(" : ");
    const cut = rule.split(" ");
    return { kind: "gauge", from: Number(cut[0]), zones: cut.flatMap((l, i) => (i % 2 ? [{ to: Number(cut[i + 1]), l }] : [])), marks: marks.split(" | ").map(item) };
  }
  if (note.includes(" | ")) return { kind: "race", parts: note.split(" | ").map(item) };
  const [whole, parts] = note.split(" = ");
  return { kind: "split", parts: parts.split(" + ").map(item), whole };
}

/** 그 계산기의 그림 — 화면에 보내는 것만(합의 이름은 시험에서만 쓴다) */
export function pictureOf(calc: Pick<CalculatorDef, "slug" | "fields">): Picture {
  const note = PICTURES[calc.slug];
  const picture = readPicture(note ?? `~${calc.fields[0].name}`);
  delete picture.whole;
  return picture;
}
