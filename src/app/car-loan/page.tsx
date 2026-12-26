"use client";

import { useState, useMemo, useId, Fragment } from "react";
import PageFooterAds from "@/components/PageFooterAds";
import { SidebarAd, InArticleAd, GuideMidAd } from "@/components/AdPlacement";
import RelatedCalculators from "@/components/RelatedCalculators";
import JsonLd from "@/components/JsonLd";
import {
 autoBreadcrumbLd,
 faqLd,
 softwareApplicationLd,
} from "@/lib/structuredData";
import {
 Car as CarIcon,
 Truck,
 Gem,
 Rocket,
 Sparkles,
 Zap,
 Calculator,
 Gauge,
 Wallet,
 Wrench,
 TrendingUp,
 Fuel,
 ShieldCheck
} from "lucide-react";
import { motion } from "framer-motion";
import AnimatedNumber from "@/components/AnimatedNumber";
import {
 calculateCarLoan,
 recommendCarsBySalary,
} from "@/lib/carLoanCalculator";
import NumberInput from "@/components/NumberInput";
import { fill } from "@/components/motion/Meter";

// Currency Input Component
const CurrencyInput = ({
 label,
 value,
 onValueChange,
 quickAmounts,
}: {
 label: string;
 value: string;
 onValueChange: (val: string) => void;
 quickAmounts?: number[];
}) => {
 const fieldId = useId();
 const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
 const rawValue = e.target.value.replace(/,/g, "");
 if (!isNaN(Number(rawValue))) {
 onValueChange(Number(rawValue).toLocaleString('ko-KR'));
 }
 };

 return (
 <div className="space-y-2">
 <label htmlFor={fieldId} className="text-sm font-medium text-muted-foreground">{label}</label>
 <div className="relative">
 <NumberInput
 id={fieldId}
 type="text"
 inputMode="numeric"
 value={value}
 onChange={handleChange}
 className="w-full p-4 text-lg font-bold bg-background border border-border rounded-xl focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
 />
 <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
 원
 </span>
 </div>
 {quickAmounts && (
 <div className="flex gap-2 flex-wrap">
 {quickAmounts.map((amount) => (
 <button
 key={amount}
 type="button"
 aria-label={`${label} ${amount / 10000}만원 추가`}
 onClick={() => {
 const current = Number(value.replace(/,/g, "")) || 0;
 onValueChange((current + amount).toLocaleString('ko-KR'));
 }}
 className="px-3 py-1 text-xs font-medium bg-secondary text-secondary-foreground rounded-full hover:bg-secondary/80 transition-colors"
 >
 +{amount / 10000}만
 </button>
 ))}
 </div>
 )}
 </div>
 );
};

// 자동차 할부 FAQ — faqLd(JSON-LD) + 본문 아코디언 공용 (home-loan/page.tsx 패턴)
const FAQ_ITEMS = [
 {
 question: "자동차 할부 월 납부액은 어떻게 계산하나요?",
 answer:
 "원리금균등 상환 공식으로 계산합니다. 이 계산기는 선수금 없이 차량 가격 전액을 할부로 산다고 보고, 월 이자율과 할부 개월 수를 적용해 매월 같은 금액을 내는 조건입니다. 예를 들어 3,000만원을 연 5.5%, 60개월 할부로 사면 월 납부액은 약 57만원, 총 이자는 약 438만원입니다. 목록의 차량 가격은 비교용 참고값이라 트림·옵션에 따라 실제 견적과 다를 수 있습니다.",
 },
 {
 question: "연봉 대비 적정 차량 가격은 얼마인가요?",
 answer:
 "정해진 공식 기준은 없습니다. 이 계산기는 세전 연봉의 40~70%를 예산 참고 범위로 보여 주며, 연봉 5,000만원이면 2,000만~3,500만원입니다. 할부금에 입력한 주유(충전)비와 보험료를 더한 금액이 월 실수령액(세전의 85%로 가정)의 20%를 넘는 차량에는 '주의'를 표시합니다. 취득세·자동차세·정비비는 이 합계에 들어 있지 않으니 따로 더해 보세요.",
 },
 {
 question: "캐피탈 할부와 카드 할부, 어느 쪽이 유리한가요?",
 answer:
 "차종·기간·신용도와 할인 행사에 따라 달라서 어느 한쪽이 항상 유리하지는 않습니다. 금리만 보지 말고 할인·캐시백과 수수료까지 넣은 총 납부액으로 비교하세요. 3,000만원을 60개월로 갚는 경우 연 5.5%와 6.5%의 총 이자 차이는 약 84만원입니다. 여신금융회사별 자동차 할부 조건은 여신금융협회 공시정보포털에서 검색해 비교할 수 있습니다.",
 },
 {
 question: "선수금(선납금)을 늘리면 얼마나 이득인가요?",
 answer:
 "선수금을 늘리면 대출 원금이 줄어 월 납부액과 총 이자가 함께 감소합니다. 3,000만원 차량을 연 5.5% 60개월 할부로 살 때 선수금을 0원에서 1,000만원으로 늘리면 총 이자가 약 146만원 줄어듭니다. 이 계산기에는 선수금 입력란이 없어 목록의 월 할부금은 전액 할부 기준입니다. 다만 비상금까지 선수금에 넣는 것은 위험하므로, 생활비 3~6개월치는 남겨두는 것을 권장합니다.",
 },
 {
 question: "60개월 이상 장기 할부의 단점은 무엇인가요?",
 answer:
 "월 납부액은 가벼워지지만 이자를 내는 기간이 길어져 총 이자가 크게 늘어납니다. 또한 차량 감가상각이 빨라 할부 잔액이 차량 시세보다 큰 '깡통 구간'이 생길 수 있어, 중도 매각 시 추가 비용이 발생할 수 있습니다. 가급적 36~60개월 내에서 월 납부액이 감당되는 차량을 고르는 것이 안전합니다.",
 },
];

const categoryIcons: { [key: string]: React.ElementType } = {
 경차: CarIcon,
 소형: CarIcon,
 준중형: CarIcon,
 중형: CarIcon,
 준대형: CarIcon,
 "소형 SUV": Truck,
 "준중형 SUV": Truck,
 "중형 SUV": Truck,
 "대형 SUV": Truck,
 미니밴: Truck,
 "수입 소형": CarIcon,
 "수입 준중형": CarIcon,
 "수입 중형": CarIcon,
 "수입 준대형": CarIcon,
 "수입 소형 SUV": Truck,
 "수입 준중형 SUV": Truck,
 "수입 중형 SUV": Truck,
 "수입 대형 SUV": Truck,
 "수입 하이브리드": Zap,
 전기차: Zap,
 프리미엄: Gem,
 "프리미엄 SUV": Gem,
 "프리미엄 전기차": Gem,
 "수입 프리미엄": Gem,
 플래그십: Sparkles,
 스포츠카: Rocket,
 "스포츠 SUV": Rocket,
 슈퍼카: Rocket,
 "럭셔리 스포츠": Rocket,
 럭셔리: Sparkles,
};

export default function CarLoanPage() {
 const [annualSalary, setAnnualSalary] = useState("60,000,000");
 const [loanTerm, setLoanTerm] = useState(60); // Months
 const [interestRate, setInterestRate] = useState(5.5);
 const [fuelCost, setFuelCost] = useState("200,000"); // Monthly fuel
 const [insuranceCost, setInsuranceCost] = useState("1,000,000"); // Annual insurance

 const salaryNum = Number(annualSalary.replace(/,/g, ""));
 const monthlySalary = Math.floor(salaryNum / 12);
 const monthlyFuel = Number(fuelCost.replace(/,/g, ""));
 const monthlyInsurance = Math.floor(Number(insuranceCost.replace(/,/g, "")) / 12);

 const comparisonResults = useMemo(() => {
 const recommendedCars = recommendCarsBySalary(salaryNum);
 return recommendedCars.map((car) => {
 const loan = calculateCarLoan(car.price, {
 annualSalary: salaryNum,
 loanTerm: loanTerm / 12,
 interestRate,
 });
 return { car, loan };
 });
 }, [salaryNum, loanTerm, interestRate]);

 const groupedCars = useMemo(() => {
 return comparisonResults.reduce((acc, current) => {
 const category = current.car.category;
 if (!acc[category]) acc[category] = [];
 acc[category].push(current);
 return acc;
 }, {} as Record<string, typeof comparisonResults>);
 }, [comparisonResults]);

 // Opportunity Cost Calculation (Simple S&P 500 assumption: 8% annual return)
 const calculateOpportunityCost = (monthlyPayment: number) => {
 const rate = 0.08 / 12;
 const months = loanTerm;
 // Future Value of Annuity formula: PMT * ((1 + r)^n - 1) / r
 const futureValue = monthlyPayment * (Math.pow(1 + rate, months) - 1) / rate;
 const totalPrincipal = monthlyPayment * months;
 return futureValue - totalPrincipal;
 };

 return (
 <main className="w-full bg-background min-h-screen pb-20">
 <JsonLd
 data={[
 faqLd(FAQ_ITEMS),
 softwareApplicationLd({
 name: "자동차 할부 계산기",
 description:
 "연봉·할부 기간·이자율로 목록의 차량별 월 할부금과 유지비를 비교합니다. 차량 가격 전액을 할부로 가정하며 선납금·잔금은 반영하지 않습니다.",
 url: "/car-loan",
 }),
 autoBreadcrumbLd("/car-loan", { leafName: "자동차 할부 계산기" }),
 ]}
 />

 {/* Hero Section */}
 <section className="relative py-20 overflow-hidden bg-electric text-white">
 <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
 <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2" />

 <div className="relative z-10 max-w-7xl mx-auto px-4 text-center">
 {/* H1(LCP) 포함 hero — initial={false}로 SSR에서 바로 보이게 (opacity:0 전송 금지) */}
 <motion.div
 initial={false}
 animate={{ opacity: 1, y: 0 }}
 transition={{ duration: 0.6 }}
 >
 <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-primary-foreground font-medium text-sm mb-6">
 <CarIcon className="w-4 h-4" />
 <span>연봉 기반 차량 비교</span>
 </div>
 <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
 자동차 할부 계산기<span className="hidden sm:inline"> —</span><br className="sm:hidden" /> 내 연봉으로 살 수 있는 <br className="sm:hidden" />
 <span className="text-white">
 드림카는 무엇일까요?
 </span>
 </h1>
 <p className="text-lg text-white/90 max-w-2xl mx-auto">
 할부금뿐만 아니라 유지비, 기회비용까지 고려한 <br className="hidden sm:block" />
 가장 현실적이고 현명한 차량 구매 가이드를 제공합니다.
 </p>
 </motion.div>
 </div>
 </section>

 <div className="page-width -mt-10 relative z-20">
 <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
 {/* Left Panel: Inputs */}
 <div className="lg:col-span-4 space-y-6">
 <motion.div
 initial={{ opacity: 0, x: -20 }}
 animate={{ opacity: 1, x: 0 }}
 className="bg-card rounded-2xl shadow-xl border border-border p-6 sticky top-24"
 >
 <div className="flex items-center gap-2 mb-6">
 <Calculator className="w-5 h-5 text-primary" />
 <h2 className="text-xl font-bold">내 조건 입력</h2>
 </div>

 <div className="space-y-6">
 <CurrencyInput
 label="세전 연봉"
 value={annualSalary}
 onValueChange={setAnnualSalary}
 quickAmounts={[1000000, 5000000, 10000000]}
 />

 <div className="space-y-2">
 <div className="flex justify-between">
 <label htmlFor="ms-car-loan-field-0" className="text-sm font-medium text-muted-foreground">할부 기간</label>
 <span className="text-sm font-bold text-primary">{loanTerm}개월</span>
 </div>
 <input id="ms-car-loan-field-0"
 type="range"
 min="12"
 max="120"
 step="12"
 value={loanTerm}
 aria-valuetext={`${loanTerm}개월`}
 onChange={(e) => setLoanTerm(Number(e.target.value))}
 className="w-full accent-primary h-2 bg-secondary rounded-lg appearance-none cursor-pointer"
 />
 <div className="flex justify-between text-xs text-muted-foreground">
 <span>1년</span>
 <span>10년</span>
 </div>
 </div>

 <div className="space-y-2">
 <div className="flex justify-between">
 <label htmlFor="ms-car-loan-field-1" className="text-sm font-medium text-muted-foreground">이자율</label>
 <span className="text-sm font-bold text-primary">{interestRate}%</span>
 </div>
 <input id="ms-car-loan-field-1"
 type="range"
 min="0"
 max="20"
 step="0.1"
 value={interestRate}
 aria-valuetext={`연 ${interestRate}%`}
 onChange={(e) => setInterestRate(Number(e.target.value))}
 className="w-full accent-primary h-2 bg-secondary rounded-lg appearance-none cursor-pointer"
 />
 </div>

 <div className="pt-6 border-t border-border space-y-4">
 <h3 className="font-semibold flex items-center gap-2">
 <Wrench className="w-4 h-4 text-muted-foreground" />
 유지비 설정 (월 평균)
 </h3>
 <CurrencyInput
 label="예상 월 주유/충전비"
 value={fuelCost}
 onValueChange={setFuelCost}
 quickAmounts={[50000, 100000]}
 />
 <CurrencyInput
 label="연간 자동차 보험료"
 value={insuranceCost}
 onValueChange={setInsuranceCost}
 quickAmounts={[100000, 500000]}
 />
 </div>

 <div className="pt-6 border-t border-border">
 <div className="bg-primary/5 rounded-xl p-4">
 <div className="flex items-center gap-2 mb-2 text-primary">
 <Wallet className="w-4 h-4" />
 <span className="text-sm font-bold">월 예상 실수령액 (약)</span>
 </div>
 <p className="text-2xl font-bold text-foreground">
 <AnimatedNumber value={monthlySalary * 0.85} /> 원
 </p>
 <p className="text-xs text-muted-foreground mt-1">
 * 세금 및 공제 제외 (약 15% 공제 가정)
 </p>
 </div>
 </div>
 </div>
 </motion.div>

 {/* Sidebar Ad — 데스크톱 전용 (모바일은 인피드 광고로 충분) */}
 <div className="hidden lg:flex justify-center">
 <SidebarAd />
 </div>
 </div>

 {/* Right Panel: Results */}
 <div className="lg:col-span-8 space-y-8">
 {/* Analysis Card */}
 <motion.div
 initial={{ opacity: 0, y: 20 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ delay: 0.2 }}
 className="bg-gradient-to-br from-[#0145F2] to-primary/80 rounded-2xl shadow-xl p-6 text-white relative overflow-hidden"
 >
 <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

 <div className="relative z-10">
 <h3 className="text-lg font-medium opacity-90 mb-1">차량 구매 적정 예산</h3>
 {/* 원 단위 두 값은 휴대폰에서 뒷값이 잘렸다(24,000,000 원 ~ 42,00…) — 만원 단위로 한 줄에 */}
 <div className="flex flex-wrap items-baseline gap-x-1.5 sm:gap-x-2">
 <span className="text-2xl min-[380px]:text-3xl sm:text-4xl font-bold">
 <AnimatedNumber value={Math.round(salaryNum * 0.4 / 10000)} />
 </span>
 <span className="whitespace-nowrap text-base sm:text-xl">만원 ~</span>
 <span className="text-2xl min-[380px]:text-3xl sm:text-4xl font-bold">
 <AnimatedNumber value={Math.round(salaryNum * 0.7 / 10000)} />
 </span>
 <span className="whitespace-nowrap text-base sm:text-xl">만원</span>
 </div>
 <p className="mt-4 text-sm opacity-80 bg-white/10 inline-block px-3 py-1 rounded-full">
 💡 연봉의 40~70% 구간입니다.
 </p>
 </div>
 </motion.div>

 {/* Results Grid */}
 <div className="space-y-8">
 {Object.entries(groupedCars).map(([category, cars], idx) => {
 const Icon = categoryIcons[category] || CarIcon;
 return (
 <Fragment key={category}>
 <motion.div
 initial={{ opacity: 0, y: 20 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ delay: 0.3 + idx * 0.1 }}
 >
 <div className="flex items-center gap-3 mb-4">
 <div className="p-2 bg-secondary rounded-lg">
 <Icon className="w-6 h-6 text-foreground" />
 </div>
 <h3 className="text-xl font-bold">{category}</h3>
 </div>

 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
 {cars.map(({ car, loan }) => {
 const monthlyTotalCost = loan.monthlyPayment + monthlyFuel + monthlyInsurance;
 const monthlyPaymentRatio = (monthlyTotalCost / (monthlySalary * 0.85)) * 100;
 const isHighBurden = monthlyPaymentRatio > 20;
 const opportunityCost = calculateOpportunityCost(loan.monthlyPayment);

 return (
 <div
 key={car.name}
 className="group bg-card hover:bg-accent/50 border border-border rounded-xl p-5 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 relative overflow-hidden"
 >
 {isHighBurden && (
 <div className="absolute top-0 right-0 bg-red-500 text-white text-xs px-2 py-1 rounded-bl-lg z-10 font-bold">
 주의
 </div>
 )}

 <div className="flex justify-between items-start mb-4">
 <div>
 <h4 className="font-bold text-lg group-hover:text-primary transition-colors">
 {car.name}
 </h4>
 <p className="text-sm text-muted-foreground">
 {Number(car.price).toLocaleString('ko-KR')}원
 </p>
 </div>
 </div>

 <div className="space-y-4">
 <div className="flex justify-between items-center py-2 border-t border-border/50">
 <span className="text-sm text-muted-foreground">월 할부금</span>
 <span className="font-bold text-lg">
 <span>{loan.monthlyPayment.toLocaleString('ko-KR')}</span>원
 </span>
 </div>

 <div className="bg-secondary/30 p-3 rounded-lg space-y-2 text-sm">
 <div className="flex justify-between">
 <span className="text-muted-foreground flex items-center gap-1"><Fuel className="w-3 h-3" />유지비 합계</span>
 <span className="font-medium">+{Number(monthlyFuel + monthlyInsurance).toLocaleString('ko-KR')}원</span>
 </div>
 <div className="flex justify-between pt-2 border-t border-border/50">
 <span className="font-bold text-foreground">월 총 지출</span>
 <span className="font-bold text-primary">{Number(monthlyTotalCost).toLocaleString('ko-KR')}원</span>
 </div>
 </div>

 <div className="space-y-1">
 <div className="flex justify-between text-xs">
 <span className="text-muted-foreground">월 실수령액 대비 지출</span>
 {/* 고부담(실수령 20% 초과) 시 경고색으로 실제 구분 */}
 <span className={`font-bold ${isHighBurden ? "text-red-500" : "text-primary"}`}>
 {monthlyPaymentRatio.toFixed(1)}%
 </span>
 </div>
 <div className="h-2 bg-secondary rounded-full overflow-hidden">
 <div
 className={`ms-fill h-full rounded-full ${isHighBurden ? "bg-red-500" : "bg-primary/50"}`}
 data-ms-bar=""
 style={fill(monthlyPaymentRatio / 100)}
 />
 </div>
 </div>

 <div className="pt-2 border-t border-border/50">
 <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
 <TrendingUp className="w-3 h-3" />
 <span>기회비용 (연 8% 수익 가정)</span>
 </div>
 <p className="text-sm font-medium text-electric">
 +{Math.round(opportunityCost / 10000).toLocaleString('ko-KR')}만원 가정 수익
 </p>
 </div>
 </div>
 </div>
 );
 })}
 </div>
 </motion.div>

 {/* 카테고리 그룹 2~3개마다 인피드 광고 — InArticleAd 는 동일 슬롯 dedup 이라
 두 번째 위치는 GuideMidAd 사용 (페이지당 슬롯 1회 정책 준수) */}
 {idx === 1 && <InArticleAd />}
 {idx === 4 && <GuideMidAd />}
 </Fragment>
 );
 })}

 {comparisonResults.length === 0 && (
 <div className="text-center py-20 bg-card rounded-2xl border border-dashed border-border">
 <Gauge className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
 <p className="text-lg text-muted-foreground">
 추천할 수 있는 차량이 없습니다. <br />
 연봉을 조금 더 올려보세요!
 </p>
 </div>
 )}
 </div>

 </div>
 </div>

 {/* FAQ — faqLd JSON-LD 와 동일 데이터 (home-loan/page.tsx 패턴) */}
 <section className="mt-16 mb-4">
 <h2 className="text-2xl font-bold mb-5 flex items-center gap-2">
 <ShieldCheck className="w-6 h-6 text-primary" />
 자동차 할부, 자주 묻는 질문
 </h2>
 <div className="space-y-3">
 {FAQ_ITEMS.map((item, idx) => (
 <details
 key={idx}
 className="rounded-2xl bg-card border border-border p-5 group transition-shadow hover:shadow-md"
 >
 <summary className="cursor-pointer font-bold flex items-center justify-between gap-3">
 <span>{item.question}</span>
 <span className="text-primary group-open:rotate-180 transition-transform flex-shrink-0">
 ▾
 </span>
 </summary>
 <p className="mt-3 text-muted-foreground leading-relaxed text-sm">
 {item.answer}
 </p>
 </details>
 ))}
 </div>
 </section>

 {/* 관련 계산기 — 연봉·대출·DSR cross-link */}
 <RelatedCalculators currentPath="/car-loan" />
 </div>
 <PageFooterAds maxWidth="5xl" />
 </main>
 );
}

