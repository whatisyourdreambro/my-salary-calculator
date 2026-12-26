"use client";

import { useState, useMemo, useEffect, useRef, useId } from "react";
import PageFooterAds from "@/components/PageFooterAds";
import { CalcResultAd, GuideMidAd } from "@/components/AdPlacement";
import RelatedCalculators from "@/components/RelatedCalculators";
import JsonLd from "@/components/JsonLd";
import {
 autoBreadcrumbLd,
 faqLd,
 softwareApplicationLd,
} from "@/lib/structuredData";
import {
 PlusCircle,
 Trash2,
 TrendingUp,
 Shield,
 Rocket,
 ArrowRight,
 Target,
 Coins,
 Coffee,
 Palmtree,
 Info,
 Sparkles,
 PiggyBank,
 Landmark,
 Gem,
 Download,
 CheckCheck,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import AnimatedNumber from "@/components/AnimatedNumber";
import ResultSharePanel from "@/components/ResultSharePanel";
import NumberInput from "@/components/NumberInput";

// --- Types & Utilities ---

const formatNumber = (num: number) => num.toLocaleString('ko-KR');
const parseNumber = (str: string) => Number(str.replace(/,/g, ""));

type CalculationStep =
 | "intro"
 | "essentials"
 | "investment"
 | "events"
 | "result";
type InvestmentStrategy = "conservative" | "balanced" | "aggressive";

interface LifeEvent {
 year: number;
 type: "oneTimeExpense" | "oneTimeIncome";
 amount: string;
 description: string;
}

interface FireInputs {
 currentAge: string;
 monthlySpending: string;
 currentSavings: string;
 monthlySavings: string;
 salaryGrowthRate: string;
 investmentStrategy: InvestmentStrategy;
 customReturn: string;
 retirementIncome: string;
 withdrawalRate: string;
}

const strategyReturns = {
 conservative: 4,
 balanced: 7,
 aggressive: 10,
};

// FIRE FAQ — faqLd(JSON-LD) + 본문 아코디언 공용 (home-loan/page.tsx 패턴)
const FAQ_ITEMS = [
 {
 question: "4% 룰은 어떤 근거가 있나요?",
 answer:
 "미국 트리니티 대학 연구(Trinity Study)에서 나온 경험칙으로, 주식·채권 혼합 포트폴리오에서 은퇴 자산의 4%를 첫해에 인출하고 이후 물가상승률만큼 늘려 인출해도 30년 이상 자산이 유지될 확률이 높았다는 결과에 기반합니다. 거꾸로 계산하면 '연 생활비 × 25배'가 FIRE 목표액이 됩니다. 다만 미국 시장 과거 데이터 기반이므로, 보수적으로 3~3.5% 인출률을 쓰는 경우도 많습니다.",
 },
 {
 question: "Coast FIRE와 Barista FIRE는 무엇이 다른가요?",
 answer:
 "Coast FIRE는 지금까지 모은 자산만으로도 복리 성장을 통해 65세에 은퇴 목표액에 도달할 수 있어, 더 이상 노후 대비 저축을 하지 않아도 되는 상태입니다(일은 계속하되 저축 압박에서 해방). Barista FIRE는 생활비의 절반 정도를 파트타임 소득으로 충당하면서 반은퇴 상태로 사는 전략이라, 필요한 목표 자산이 완전 은퇴 대비 크게 줄어듭니다.",
 },
 {
 question: "은퇴 후 자산을 인출할 때 세금은 어떻게 되나요?",
 answer:
 "한국 기준으로 이자·배당소득에는 15.4% 원천징수가 적용되고, 금융소득이 연 2,000만원을 초과하면 금융소득종합과세 대상이 됩니다. 연금저축·IRP 같은 연금계좌에서 연금으로 수령하면 3.3~5.5%의 낮은 연금소득세가 적용되고, ISA 계좌는 비과세·분리과세 혜택이 있습니다. 인출 단계의 세금 설계에 따라 실제 필요 자산이 달라지므로 절세 계좌를 우선 활용하는 것이 유리합니다.",
 },
 {
 question: "이 계산기는 물가상승률을 반영하나요?",
 answer:
 "네. 목표 금액이 연 2% 물가상승률만큼 매년 늘어나는 것으로 가정해, 달성 시점의 목표액이 현재 가치 기준보다 커지도록 설계되어 있습니다. 입력하는 수익률은 세전 명목 수익률 기준이며, 실제 수익률·물가에 따라 결과는 달라질 수 있습니다.",
 },
];

// --- Calculation Logic ---

const calculateFireDate = (inputs: FireInputs, lifeEvents: LifeEvent[]) => {
 const {
 currentAge,
 currentSavings,
 monthlySavings,
 salaryGrowthRate,
 investmentStrategy,
 customReturn,
 monthlySpending,
 retirementIncome,
 withdrawalRate,
 } = inputs;

 const inflationRate = 0.02; // 2%
 const annualReturnRate =
 (customReturn.trim() === "" ? strategyReturns[investmentStrategy] : Number(customReturn)) / 100;
 const annualSalaryGrowth = parseFloat(salaryGrowthRate) / 100;
 const safeWithdrawalRate = parseFloat(withdrawalRate) / 100;
 const age = Number(currentAge);
 const moneyInputs = [currentSavings, monthlySavings, monthlySpending, retirementIncome];
 if (!currentAge.trim() || !Number.isInteger(age) || age < 0 || age > 120
   || !Number.isFinite(annualReturnRate) || annualReturnRate <= -1
   || !Number.isFinite(annualSalaryGrowth) || annualSalaryGrowth < -1
   || !Number.isFinite(safeWithdrawalRate) || safeWithdrawalRate <= 0 || safeWithdrawalRate > 1
   || moneyInputs.some(value => !value.trim() || !Number.isFinite(parseNumber(value)) || parseNumber(value) < 0)
   || parseNumber(monthlySpending) === 0 // 생활비를 비우면 목표액 0원 = '0년, 은퇴 가능'으로 나왔다
   || lifeEvents.some(event => !Number.isInteger(event.year) || event.year < 1 || event.year > 100
     || !event.amount.trim() || !Number.isFinite(parseNumber(event.amount)) || parseNumber(event.amount) < 0)) return null;

 // Target Amount = (Annual Spending - Annual Pension) / Withdrawal Rate
 const annualSpending = parseNumber(monthlySpending) * 12;
 const annualPension = parseNumber(retirementIncome) * 12;
 const targetAmount = Math.max(0, annualSpending - annualPension) / safeWithdrawalRate;

 // Coast FIRE Target: Amount needed NOW to grow to Target Amount by age 65 without further contributions
 // 목표액은 65세 시점 기준이어야 한다 — 메인 루프가 매년 currentTargetAmount 를
 // 물가상승률만큼 올리는 것과 같은 가정(:170). 2026-09-06 전수검사 정정 전에는
 // 오늘 기준 목표액을 그대로 할인해 기본 입력(30세·월 300만·인출률 4%·7%)에서
 // 84,296,645원 — 인플레이션을 반영한 값(≈1.68억)의 절반으로 표시됐다.
 const yearsTo65 = Math.max(0, 65 - parseInt(currentAge, 10));
 const targetAmountAt65 = targetAmount * Math.pow(1 + inflationRate, yearsTo65);
 const coastFireTarget = targetAmountAt65 / Math.pow(1 + annualReturnRate, yearsTo65);

 // Barista FIRE Target: Target Amount if you cover 50% of expenses with part-time work
 const baristaTargetAmount = Math.max(0, annualSpending * 0.5 - annualPension) / safeWithdrawalRate;
 if (![targetAmount, coastFireTarget, baristaTargetAmount].every(Number.isFinite)) return null;

 if (parseNumber(currentSavings) >= targetAmount) {
 return {
 yearsToFire: 0,
 finalAge: parseInt(currentAge, 10),
 finalTargetAmount: targetAmount,
 totalContributions: parseNumber(currentSavings),
 totalReturns: 0,
 coastFireTarget,
 baristaTargetAmount,
 };
 }

 let futureValue = parseNumber(currentSavings);
 let currentMonthlySavings = parseNumber(monthlySavings);
 let totalContributions = parseNumber(currentSavings);
 let totalExpenses = 0;
 let years = 0;

 let currentTargetAmount = targetAmount;

 while (futureValue < currentTargetAmount && years < 100) {
 years++;
 // 1년차는 입력한 월 저축액 그대로 — 연봉 상승은 그해 저축 뒤(연말)에 반영한다 (2026-10-05 감사 code10-05:
 // 종전에는 1년차부터 상승분을 먼저 곱해 입력값이 한 번도 쓰이지 않았고, 기본값에서 21년이 20년으로 나왔다)
 totalContributions += currentMonthlySavings * 12;

 futureValue = futureValue * (1 + annualReturnRate);
 futureValue += currentMonthlySavings * 12;

 currentMonthlySavings *= 1 + annualSalaryGrowth;

 const eventsForYear = lifeEvents.filter((e) => e.year === years);
 for (const eventForYear of eventsForYear) {
 const eventAmount = parseNumber(eventForYear.amount);
 if (eventForYear.type === "oneTimeExpense") {
 futureValue -= eventAmount;
 totalExpenses += eventAmount;
 } else {
 futureValue += eventAmount;
 totalContributions += eventAmount;
 }
 }

 currentTargetAmount *= 1 + inflationRate; // Target grows with inflation
 }

 if (![futureValue, currentTargetAmount, totalContributions, coastFireTarget, baristaTargetAmount].every(Number.isFinite)) return null;
 const finalYears = futureValue < currentTargetAmount ? Infinity : years;
 return {
 yearsToFire: finalYears,
 finalAge: finalYears === Infinity ? Infinity : age + finalYears,
 finalTargetAmount: Math.round(currentTargetAmount),
 totalContributions: Math.round(totalContributions),
 // 이벤트로 쓴 돈은 투자 손실이 아니다 — 더해 두지 않으면 지출 이벤트만큼 '총 수익'이 작게(음수로도) 나온다
 totalReturns: Math.round(futureValue + totalExpenses - totalContributions),
 coastFireTarget: Math.round(coastFireTarget),
 baristaTargetAmount: Math.round(baristaTargetAmount),
 };
};

// --- Components ---

const CurrencyInput = ({
 label,
 value,
 onValueChange,
 quickAmounts,
 icon: Icon
}: {
 label: string;
 value: string;
 onValueChange: (val: string) => void;
 quickAmounts?: number[];
 icon?: React.ElementType;
}) => {
 const id = useId();
 const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
 const rawValue = e.target.value.replace(/,/g, "");
 if (!isNaN(Number(rawValue))) {
 onValueChange(Number(rawValue).toLocaleString('ko-KR'));
 }
 };

 return (
 <div className="space-y-4 group">
 <label htmlFor={id} className="text-xs font-bold text-faint-blue uppercase tracking-widest flex items-center gap-2">
 {Icon && <Icon className="w-4 h-4 text-primary" />}
 {label}
 </label>
 <div className="relative">
 <NumberInput
 id={id}
 type="text"
 value={value}
 onChange={handleChange}
 className="w-full py-4 text-3xl font-sans font-bold bg-transparent border-b-2 border-canvas focus:border-primary transition-all text-foreground placeholder-stone-300 outline-none"
 />
 <span className="absolute right-0 top-1/2 -translate-y-1/2 text-faint-blue font-sans text-xl pointer-events-none group-focus-within:text-primary transition-colors">
 원
 </span>
 </div>
 {quickAmounts && (
 <div className="flex gap-2 flex-wrap">
 {quickAmounts.map((amount) => (
 <button
 key={amount}
 onClick={() => {
 const current = Number(value.replace(/,/g, "")) || 0;
 onValueChange((current + amount).toLocaleString('ko-KR'));
 }}
 className="px-4 py-2 text-xs font-bold bg-canvas-dark text-faint-blue rounded-full hover:bg-canvas-dark hover:text-primary transition-all uppercase tracking-wider"
 >
 +{amount / 10000}만
 </button>
 ))}
 </div>
 )}
 </div>
 );
};

export default function FireCalculatorPage() {
 const [step, setStep] = useState<CalculationStep>("intro");
 const [inputs, setInputs] = useState<FireInputs>({
 currentAge: "30",
 monthlySpending: "3,000,000",
 currentSavings: "50,000,000",
 monthlySavings: "1,500,000",
 salaryGrowthRate: "5",
 investmentStrategy: "balanced",
 customReturn: "",
 retirementIncome: "0",
 withdrawalRate: "4",
 });
 const [lifeEvents, setLifeEvents] = useState<LifeEvent[]>([]);
 const shareRef = useRef<HTMLDivElement>(null);
 const [toast, setToast] = useState<string | null>(null);

 const handleInputChange = (
 field: keyof FireInputs,
 value: string | InvestmentStrategy
 ) => {
 setInputs((prev) => ({ ...prev, [field]: value as FireInputs[typeof field] }));
 };

 const result = useMemo(() => calculateFireDate(inputs, lifeEvents), [inputs, lifeEvents]);
 const {
 yearsToFire,
 finalAge,
 finalTargetAmount,
 totalContributions,
 totalReturns,
 coastFireTarget,
 baristaTargetAmount,
 } = result ?? { yearsToFire: Infinity, finalAge: 0, finalTargetAmount: 0, totalContributions: 0, totalReturns: 0, coastFireTarget: 0, baristaTargetAmount: 0 };

 useEffect(() => {
 if (step === 'result' && yearsToFire !== Infinity) {
 import("canvas-confetti").then(({ default: confetti }) => {
 confetti({
 disableForReducedMotion: true,
 particleCount: 150,
 spread: 70,
 origin: { y: 0.6 },
 colors: ['#0145F2', '#0D5BFF', '#EDF1F5'] // 브랜드 Electric Blue 계열
 });
 });
 }
 }, [step, yearsToFire]);

 const showToast = (msg: string) => {
   setToast(msg);
   setTimeout(() => setToast(null), 2500);
 };

 const shareTitle = () =>
   yearsToFire === 0
     ? "🔥 나의 FIRE 계획: 이미 경제적 자유 달성!"
     : isFinite(yearsToFire)
       ? `🔥 나의 FIRE 계획: ${yearsToFire}년 후 (${finalAge}세) 은퇴!`
       : "🔥 나의 FIRE 계획 세우기";

 const captureResultCanvas = async () => {
   if (!shareRef.current) return null;
   const { default: html2canvas } = await import("@/lib/captureElement");
   return html2canvas(shareRef.current, {
     scale: 2, useCORS: true, logging: false, windowWidth: 1024,
     onclone: (_document, element) => {
       // Export only: keep the live calculator, responsive layout and ads unchanged.
       element.style.width = "720px";
       element.style.maxWidth = "none";
       element.style.padding = "24px";
       element.style.backgroundColor = "#ffffff";
       element.querySelectorAll<HTMLElement>(".grid").forEach((grid) => {
         // Keep long currency values inside their own card at every source viewport.
         grid.style.gridTemplateColumns = "minmax(0, 1fr)";
       });
       element.querySelectorAll("[data-export-decoration]").forEach((node) => node.remove());
       const retirement = element.querySelector<HTMLElement>("[data-export-retirement]");
       if (retirement) {
         retirement.style.display = "block";
         retirement.style.whiteSpace = "normal";
         retirement.style.fontSize = "24px";
         retirement.style.lineHeight = "1.5";
       }
       element.querySelectorAll<HTMLElement>("[data-export-value]").forEach((node) => {
         node.textContent = node.dataset.exportValue ?? "";
       });
     },
   });
 };

 const captureResultImage = async (): Promise<Blob | null> => {
   const canvas = await captureResultCanvas();
   return canvas ? new Promise((resolve) => canvas.toBlob(resolve, "image/png")) : null;
 };

 const handleSaveImage = async () => {
   try {
     const canvas = await captureResultCanvas();
     if (!canvas) return;
     const a = document.createElement("a");
     a.download = "my-fire-plan.png";
     a.href = canvas.toDataURL("image/png");
     a.click();
     showToast("이미지를 저장했어요!");
   } catch {
     showToast("이미지 저장에 실패했습니다.");
   }
 };

 const addLifeEvent = () =>
 setLifeEvents([
 ...lifeEvents,
 {
 year: 1,
 type: "oneTimeExpense",
 amount: "10,000,000",
 description: "이벤트",
 },
 ]);

 const updateLifeEvent = (
 index: number,
 field: keyof LifeEvent,
 value: string | number
 ) => {
 const newEvents = [...lifeEvents];
 newEvents[index] = { ...newEvents[index], [field]: value };
 setLifeEvents(newEvents);
 };

 const removeLifeEvent = (index: number) =>
 setLifeEvents(lifeEvents.filter((_, i) => i !== index));

 return (
 <main className="w-full min-h-screen bg-white pb-20">
 <JsonLd
 data={[
 faqLd(FAQ_ITEMS),
 softwareApplicationLd({
 name: "FIRE 조기은퇴 계산기",
 description:
 "현재 자산, 월 저축액, 목표 생활비를 입력하면 조기은퇴(FIRE) 가능 시점을 시뮬레이션합니다. 4% 룰 기반 은퇴 자산 목표와 Coast·Barista FIRE 목표액까지 무료로 보여 줍니다.",
 url: "/fire-calculator",
 }),
 autoBreadcrumbLd("/fire-calculator", { leafName: "FIRE 조기은퇴 계산기" }),
 ]}
 />

 {/* Top accent line */}
 <div className="fixed top-0 left-0 w-full h-1 bg-primary z-50" />

 {/* Content Wrapper */}
 <div className="relative z-10 w-full pt-[84px]">
 {/* Header Logo Area */}
 <div className="text-center mb-6">
 {/* 배지가 고정 머리글 뒤에 반쯤 숨던 것 — 아래 여백 36px 를 위로 옮겼다(높이 합은 그대로) */}
 <div className="inline-flex items-center gap-2 px-6 py-2 rounded-full border border-canvas bg-card/60 backdrop-blur-sm text-faint-blue font-sans text-sm tracking-widest uppercase mb-3 shadow-sm">
 <Landmark className="w-4 h-4" />
 <span>파이어 계산기</span>
 </div>
 <h1 className="text-5xl sm:text-6xl font-sans font-medium text-foreground tracking-tight">
 FIRE 조기은퇴 계산기
 </h1>
 </div>

 <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative">
 {/* initial={false}: 첫 화면은 서버 HTML 에서 바로 보이게 — 단계 전환 움직임은 유지 */}
 <AnimatePresence mode="wait" initial={false}>
 {step === "intro" ? (
 <motion.div
 key="intro"
 initial={{ opacity: 0, scale: 0.95, y: 20 }}
 animate={{ opacity: 1, scale: 1, y: 0 }}
 exit={{ opacity: 0, scale: 1.05, filter: "blur(10px)" }}
 transition={{ duration: 0.8, ease: "easeOut" }}
 className="bg-white p-8 sm:p-20 rounded-[3rem] shadow-2xl border border-canvas text-center relative overflow-hidden group"
 >
 {/* Decorative Elements */}
 <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none -translate-y-1/2 translate-x-1/2" />
 <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none translate-y-1/2 -translate-x-1/2" />

 <div className="max-w-xl mx-auto space-y-16 relative z-10">
 <div className="space-y-6">
 <p className="text-xl sm:text-2xl font-sans text-faint-blue leading-relaxed">
 &quot;Financial Independence, Retire Early&quot;<br />
 <span className="text-foreground font-medium">경제적 자유</span>를 향한 당신의 여정을 설계해드립니다.
 </p>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
 {[
 { icon: Target, label: "GOAL", desc: "명확한 목표 설정" },
 { icon: TrendingUp, label: "STRATEGY", desc: "맞춤형 투자 전략" },
 { icon: Gem, label: "FREEDOM", desc: "진정한 자유 달성" },
 ].map(({ icon: Icon, label, desc }, i) => (
 <motion.div
 key={label}
 initial={{ opacity: 0, y: 20 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ delay: 0.2 + (i * 0.1) }}
 className="flex flex-col items-center gap-4 group/item"
 >
 <div className="w-16 h-16 rounded-2xl bg-canvas border border-canvas flex items-center justify-center text-faint-blue group-hover/item:text-primary group-hover/item:border-primary/30 transition-all duration-500 shadow-sm group-hover/item:shadow-lg">
 <Icon className="w-6 h-6" />
 </div>
 <div>
 <span className="block font-bold font-sans text-foreground text-lg mb-1">{label}</span>
 <span className="text-xs text-faint-blue font-bold tracking-widest uppercase">{desc}</span>
 </div>
 </motion.div>
 ))}
 </div>

 <motion.button
 layoutId="next-button"
 onClick={() => setStep("essentials")}
 whileHover={{ scale: 1.02 }}
 whileTap={{ scale: 0.98 }}
 className="group relative w-full max-w-sm mx-auto py-6 bg-primary text-white font-sans font-bold tracking-wider rounded-xl text-lg hover:shadow-xl hover:shadow-primary/20 transition-all overflow-hidden"
 >
 <span className="relative z-10 flex items-center justify-center gap-3">
 시뮬레이션 시작 <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
 </span>
 <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out" />
 </motion.button>
 </div>
 </motion.div>
 ) : (
 <motion.div
 key="calculator"
 initial={{ opacity: 0, y: 40 }}
 animate={{ opacity: 1, y: 0 }}
 className="bg-white rounded-[3rem] shadow-2xl border border-canvas overflow-hidden"
 >
 {/* Modern Step Indicator */}
 <div className="bg-canvas border-b border-canvas px-8 py-10">
 <div className="max-w-3xl mx-auto relative">
 {/* Progress Line */}
 <div className="absolute top-1/2 left-0 w-full h-0.5 bg-canvas-dark -translate-y-1/2 rounded-full overflow-hidden">
 <motion.div
 className="h-full bg-primary"
 initial={{ width: "0%" }}
 animate={{ width: `${(['essentials', 'investment', 'events', 'result'].indexOf(step) / 3) * 100}%` }}
 transition={{ duration: 0.8, ease: "easeInOut" }}
 />
 </div>

 <div className="flex justify-between relative z-10">
 {(["기본 정보", "투자 전략", "생애 이벤트", "결과 확인"] as const).map(
 (name, index) => {
 const stepOrder: CalculationStep[] = [
 "essentials",
 "investment",
 "events",
 "result",
 ];
 const currentIdx = stepOrder.indexOf(step);
 const isActive = currentIdx >= index;
 const isCurrent = currentIdx === index;

 return (
 <button
 key={name}
 type="button"
 // 지난 단계만 누를 수 있다 — 결과를 본 뒤 입력을 고칠 길이 새로고침뿐이었다. 모양·크기는 그대로.
 disabled={index >= currentIdx}
 aria-current={isCurrent ? "step" : undefined}
 onClick={() => setStep(stepOrder[index])}
 className="flex flex-col items-center gap-4"
 >
 <motion.span
 animate={{
 scale: isCurrent ? 1.2 : 1,
 backgroundColor: isActive ? "hsl(var(--primary))" : "hsl(var(--card))",
 borderColor: isActive ? "hsl(var(--primary))" : "hsl(var(--border))"
 }}
 className={`w-4 h-4 rounded-full border-2 transition-colors duration-500 ${isActive ? "bg-primary border-primary" : "bg-canvas-dark border-canvas"}`}
 />
 <span className={`text-[10px] font-bold tracking-widest uppercase ${isActive ? "text-primary" : "text-faint-blue"}`}>
 {name}
 </span>
 </button>
 );
 }
 )}
 </div>
 </div>
 </div>

 <div className="p-8 sm:p-16 relative min-h-[600px] flex items-center">
 {step === "essentials" && (
 <motion.div
 initial={{ opacity: 0, x: 20 }}
 animate={{ opacity: 1, x: 0 }}
 exit={{ opacity: 0, x: -20 }}
 className="space-y-16 max-w-2xl mx-auto w-full"
 >
 <div className="text-center">
 <h2 className="text-3xl font-sans font-bold text-foreground mb-4">현재 재무 상태</h2>
 <p className="text-faint-blue font-sans">현재의 재무 상태를 입력해주세요.</p>
 </div>

 <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
 <div className="space-y-4 group">
 <label htmlFor="fire-age" className="text-xs font-bold text-faint-blue uppercase tracking-widest">현재 나이</label>
 <NumberInput
 id="fire-age"
 type="number"
 value={inputs.currentAge}
 onChange={(e) => handleInputChange("currentAge", e.target.value)}
 className="w-full py-4 text-3xl font-sans font-bold bg-transparent border-b-2 border-canvas focus:border-primary transition-all text-foreground outline-none"
 />
 </div>
 <CurrencyInput
 label="현재 순자산"
 value={inputs.currentSavings}
 onValueChange={(v) => handleInputChange("currentSavings", v)}
 quickAmounts={[10000000, 50000000]}
 icon={Coins}
 />
 <CurrencyInput
 label="월 저축/투자액"
 value={inputs.monthlySavings}
 onValueChange={(v) => handleInputChange("monthlySavings", v)}
 quickAmounts={[100000, 500000]}
 icon={PiggyBank}
 />
 <CurrencyInput
 label="은퇴 후 월 목표 생활비"
 value={inputs.monthlySpending}
 onValueChange={(v) => handleInputChange("monthlySpending", v)}
 quickAmounts={[100000, 500000]}
 icon={Coffee}
 />
 </div>

 <motion.button
 layoutId="next-button"
 onClick={() => setStep("investment")}
 className="w-full py-5 bg-primary text-white font-sans font-bold rounded-xl text-lg hover:shadow-xl transition-all mt-8 tracking-wide"
 >
 다음 단계
 </motion.button>
 </motion.div>
 )}

 {step === "investment" && (
 <motion.div
 initial={{ opacity: 0, x: 20 }}
 animate={{ opacity: 1, x: 0 }}
 exit={{ opacity: 0, x: -20 }}
 className="space-y-16 max-w-4xl mx-auto w-full"
 >
 <div className="text-center">
 <h2 className="text-3xl font-sans font-bold text-foreground mb-4">투자 전략 선택</h2>
 <p className="text-faint-blue">투자 성향에 따른 포트폴리오 전략을 선택하세요.</p>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
 {[
 { id: "conservative", Icon: Shield, label: "CONSERVATIVE", return: 4, desc: "안정 추구형 (예금 위주)" },
 { id: "balanced", Icon: TrendingUp, label: "BALANCED", return: 7, desc: "시장 수익형 (주식+채권)" },
 { id: "aggressive", Icon: Rocket, label: "AGGRESSIVE", return: 10, desc: "고수익 추구형 (주식 위주)" },
 ].map(({ id, Icon, label, return: returnValue, desc }) => (
 <button
 key={id}
 type="button"
 aria-pressed={inputs.investmentStrategy === id}
 onClick={() => handleInputChange("investmentStrategy", id as InvestmentStrategy)}
 className={`group relative p-8 rounded-[2rem] border transition-all text-center space-y-6 overflow-hidden ${inputs.investmentStrategy === id
 ? "border-primary bg-primary/5 ring-1 ring-primary/20"
 : "border-canvas bg-white hover:border-canvas"
 }`}
 >
 <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center transition-all duration-500 ${inputs.investmentStrategy === id ? "bg-primary text-white shadow-lg" : "bg-canvas-dark text-faint-blue group-hover:bg-canvas-deeper"}`}>

 <Icon className="w-6 h-6" />
 </div>

 <div className="relative z-10">
 <p className={`font-sans font-bold text-base mb-2 tracking-widest ${inputs.investmentStrategy === id ? "text-primary" : "text-faint-blue"}`}>{label}</p>
 <p className="text-xs text-faint-blue leading-relaxed font-sans">{desc}</p>
 </div>
 <div className={`text-3xl font-sans font-black ${inputs.investmentStrategy === id ? "text-primary" : "text-faint-blue"}`}>
 {returnValue}%
 </div>
 </button>
 ))}
 </div>

 <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pt-10 border-t border-canvas ">
 <div className="space-y-4">
 <label htmlFor="fire-growth" className="text-xs font-bold text-faint-blue uppercase tracking-widest block">소득 상승률 (%)</label>
 <NumberInput
 id="fire-growth"
 type="number"
 value={inputs.salaryGrowthRate}
 onChange={(e) => handleInputChange("salaryGrowthRate", e.target.value)}
 className="w-full py-3 text-xl font-bold bg-transparent border-b border-canvas focus:border-primary outline-none"
 />
 </div>
 <div className="space-y-1">
 <label htmlFor="fire-pension" className="text-xs font-bold text-faint-blue uppercase tracking-widest block mb-3">은퇴 후 추가 소득 (월)</label>
 <NumberInput
 id="fire-pension"
 type="text"
 value={inputs.retirementIncome}
 onChange={(e) => {
 const raw = e.target.value.replace(/[^0-9]/g, "");
 handleInputChange("retirementIncome", Number(raw).toLocaleString('ko-KR'))
 }}
 className="w-full py-3 text-xl font-bold bg-transparent border-b border-canvas focus:border-primary outline-none"
 />
 </div>
 <div className="space-y-4">
 <label htmlFor="fire-withdrawal" className="text-xs font-bold text-faint-blue uppercase tracking-widest flex items-center gap-2">
 4% 룰 (인출률)
 <div className="group relative">
 <Info className="w-3 h-3 text-faint-blue cursor-help" />
 <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 p-3 bg-stone-900 text-stone-200 text-xs rounded-lg shadow-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-300 font-sans z-50">
 은퇴 자금의 몇 %를 매년 꺼내 쓸지 결정합니다. 낮을수록 안전합니다.
 </div>
 </div>
 </label>
 <div className="flex items-center gap-2">
 <NumberInput
 id="fire-withdrawal"
 type="number"
 value={inputs.withdrawalRate}
 onChange={(e) => handleInputChange("withdrawalRate", e.target.value)}
 className="w-full py-3 text-xl font-bold bg-transparent border-b border-canvas focus:border-primary outline-none"
 />
 <span className="font-bold text-faint-blue font-sans">%</span>
 </div>
 </div>
 </div>

 <motion.button
 layoutId="next-button"
 onClick={() => setStep("events")}
 className="w-full py-5 bg-primary text-white font-sans font-bold rounded-xl text-lg hover:shadow-xl transition-all mt-8 tracking-wide"
 >
 다음 단계
 </motion.button>
 </motion.div>
 )}

 {step === "events" && (
 <motion.div
 initial={{ opacity: 0, x: 20 }}
 animate={{ opacity: 1, x: 0 }}
 exit={{ opacity: 0, x: -20 }}
 className="space-y-16 max-w-3xl mx-auto w-full"
 >
 <div className="text-center">
 <h2 className="text-3xl font-sans font-bold text-foreground mb-4">생애 이벤트 계획</h2>
 <p className="text-faint-blue">결혼, 주택 구입 등 큰 자금의 흐름을 미리 계획하세요.</p>
 </div>

 <div className="space-y-4 min-h-[300px]">
 <AnimatePresence>
 {lifeEvents.map((event, index) => (
 <motion.div
 key={index}
 initial={{ opacity: 0, height: 0 }}
 animate={{ opacity: 1, height: "auto" }}
 exit={{ opacity: 0, height: 0 }}
 className="p-6 bg-canvas border border-canvas rounded-3xl flex items-center gap-6 flex-wrap shadow-sm"
 >
 <div className="flex items-center gap-2 bg-white p-3 rounded-xl border border-canvas shadow-inner">
 <input data-number-format="calendar"
 type="number"
 aria-label="이벤트 시점 (몇 년 후)"
 min={1}
 max={100}
 value={event.year || ""}
 onChange={(e) => updateLifeEvent(index, "year", Number(e.target.value))}
 className="w-12 text-center bg-transparent font-bold outline-none text-foreground border-none p-0"
 />
 <span className="text-xs text-faint-blue font-bold uppercase tracking-wider">년 후</span>
 </div>

 <input
 type="text"
 aria-label="이벤트명"
 placeholder="이벤트명 (예: 결혼)"
 value={event.description}
 onChange={(e) => updateLifeEvent(index, "description", e.target.value)}
 className="flex-grow p-2 bg-transparent border-b border-canvas focus:border-primary outline-none text-foreground placeholder:text-muted-foreground text-lg font-sans"
 />

 <select
 aria-label="이벤트 종류"
 value={event.type}
 onChange={(e) => updateLifeEvent(index, "type", e.target.value)}
 className="p-2 bg-transparent font-bold text-sm text-faint-blue focus:text-foreground outline-none cursor-pointer"
 >
 <option value="oneTimeExpense">지출 (-)</option>
 <option value="oneTimeIncome">수입 (+)</option>
 </select>

 <div className="flex items-center gap-2 ml-auto">
 <NumberInput
 type="text"
 aria-label="이벤트 금액 (원)"
 value={formatNumber(parseNumber(event.amount))}
 onChange={(e) => updateLifeEvent(index, "amount", e.target.value.replace(/[^0-9]/g, "") || "0")}
 className="w-32 text-right bg-transparent border-b border-canvas focus:border-primary outline-none font-bold text-xl font-sans text-foreground"
 />
 <span className="text-sm text-faint-blue">원</span>
 </div>

 <button onClick={() => removeLifeEvent(index)} aria-label="이벤트 삭제" className="p-3 text-faint-blue hover:text-electric hover:bg-canvas-deeper rounded-full transition-all">
 <Trash2 size={18} />
 </button>
 </motion.div>
 ))}
 </AnimatePresence>

 <button
 onClick={addLifeEvent}
 className="w-full py-6 border-2 border-dashed border-canvas rounded-3xl text-faint-blue hover:border-primary/50 hover:text-primary hover:bg-primary/5 transition-all flex items-center justify-center gap-3 font-bold uppercase tracking-wider text-sm"
 >
 <PlusCircle size={20} /> 이벤트 추가
 </button>
 </div>

 <motion.button
 layoutId="next-button"
 onClick={() => setStep("result")}
 className="w-full py-5 bg-primary text-white font-sans font-bold rounded-xl text-lg hover:shadow-xl hover:shadow-primary/20 transition-all tracking-wide"
 >
 결과 보기
 </motion.button>
 </motion.div>
 )}

 {step === "result" && !result && (
 <div className="w-full space-y-6 text-center" role="alert">
 <p className="text-lg font-bold text-navy">입력값을 확인해 주세요.</p>
 <p className="text-muted-blue">나이는 0~120세 정수, 금액은 0원 이상(목표 생활비는 0원 초과), 인출률은 0% 초과 100% 이하, 이벤트 시점은 1~100년 후로 입력해 주세요. 빈 항목이나 너무 큰 값은 계산할 수 없습니다.</p>
 <button type="button" onClick={() => setStep("essentials")} className="rounded-xl bg-primary px-6 py-3 font-bold text-white">입력 수정하기</button>
 </div>
 )}
 {step === "result" && result && (
 // initial={false}: 이 상자 안에 광고(CalcResultAd)가 있어 투명·축소 상태로 시작하지 않는다 (BRAND-15)
 <motion.div
 initial={false}
 animate={{ opacity: 1, scale: 1 }}
 className="space-y-16 w-full"
 >
 <div ref={shareRef} className="space-y-16">
 <div className="text-center space-y-8">
 {yearsToFire === Infinity ? (
 <div className="p-12 bg-canvas-dark rounded-[3rem] border border-canvas">
 <h2 className="text-4xl font-sans font-bold text-faint-blue mb-4">목표 달성 불가</h2>
 <p className="text-faint-blue">현재 조건으로는 목표 달성이 어렵습니다. 투자 전략을 수정해보세요.</p>
 </div>
 ) : (
 <div className="relative p-12 sm:p-20 bg-primary/5 rounded-[3rem] border border-primary/10 overflow-hidden">
 <div className="relative z-10">
 <p className="text-sm text-primary font-bold mb-6 uppercase tracking-[0.2em]">경제적 자유 달성</p>
 <h2 className="text-7xl sm:text-9xl font-sans font-medium text-foreground mb-8 tracking-tighter">
 <span data-export-value={yearsToFire}><AnimatedNumber value={yearsToFire} /></span>
 <span className="text-4xl sm:text-6xl text-faint-blue ml-4 italic">년</span>
 </h2>
 <div data-export-retirement className="inline-flex items-center gap-4 px-8 py-4 rounded-full bg-white border border-canvas text-2xl text-faint-blue shadow-xl">
 <span className="font-bold text-foreground">{finalAge}세</span>에 은퇴 가능합니다
 <Sparkles data-export-decoration className="w-5 h-5 text-primary fill-accent" />
 </div>
 </div>
 </div>
 )}
 </div>

 <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
 {[
 { label: "FIRE 목표액", value: finalTargetAmount, color: "text-foreground" },
 { label: "총 투자 원금", value: totalContributions, color: "text-faint-blue" },
 { label: "총 수익", value: totalReturns, color: "text-primary" },
 ].map((item, i) => (
 <motion.div
 key={item.label}
 initial={{ opacity: 0, y: 20 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ delay: 0.3 + (i * 0.1) }}
 className="bg-white p-8 rounded-[2rem] text-center border border-canvas shadow-sm hover:shadow-md transition-all"
 >
 <p className="text-xs text-faint-blue font-bold mb-4 uppercase tracking-[0.15em]">{item.label}</p>
 <p className={`text-3xl font-sans font-bold ${item.color}`}>
 <span data-export-value={Math.round(item.value).toLocaleString("ko-KR")}><AnimatedNumber value={item.value} /></span>원
 </p>
 </motion.div>
 ))}
 </div>

 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
 {/* 구 팔레트(#cc9254/#26594c) → 브랜드 Electric Blue 계열 토큰 */}
 <div className="bg-primary/10 p-10 rounded-[2.5rem] border border-primary/20 relative overflow-hidden group">
 <div data-export-decoration className="absolute -right-12 -top-12 text-primary/10 group-hover:text-primary/20 transition-colors duration-500">
 <Palmtree size={200} />
 </div>
 <div className="relative z-10">
 <div className="flex items-center gap-4 mb-6 text-primary">
 <div className="p-3 rounded-2xl bg-primary/20">
 <Palmtree className="w-6 h-6" />
 </div>
 <h3 className="font-sans font-bold text-2xl tracking-tight">Coast FIRE</h3>
 </div>
 <p className="text-sm text-faint-blue mb-8 leading-relaxed max-w-xs font-medium">
 지금 은퇴하진 않지만, <br />더 이상 노후 대비 저축을 하지 않아도 되는 상태
 </p>
 <p className="text-4xl font-sans font-bold text-foreground">
 <span data-export-value={Math.round(coastFireTarget).toLocaleString("ko-KR")}><AnimatedNumber value={coastFireTarget} /></span>원
 </p>
 <p className="text-xs text-faint-blue mt-3 font-bold uppercase tracking-wider">
 목표 원금
 </p>
 </div>
 </div>
 <div className="bg-[#0D5BFF]/10 p-10 rounded-[2.5rem] border border-[#0D5BFF]/20 relative overflow-hidden group">
 <div data-export-decoration className="absolute -right-12 -top-12 text-[#0D5BFF]/10 group-hover:text-[#0D5BFF]/20 transition-colors duration-500">
 <Coffee size={200} />
 </div>
 <div className="relative z-10">
 <div className="flex items-center gap-4 mb-6 text-[#0D5BFF]">
 <div className="p-3 rounded-2xl bg-[#0D5BFF]/20">
 <Coffee className="w-6 h-6" />
 </div>
 <h3 className="font-sans font-bold text-2xl tracking-tight">Barista FIRE</h3>
 </div>
 <p className="text-sm text-faint-blue mb-8 leading-relaxed max-w-xs font-medium">
 생활비의 50%를 소일거리로 충당하며 <br />반은퇴 상태를 즐기는 목표액
 </p>
 <p className="text-4xl font-sans font-bold text-foreground">
 <span data-export-value={Math.round(baristaTargetAmount).toLocaleString("ko-KR")}><AnimatedNumber value={baristaTargetAmount} /></span>원
 </p>
 <p className="text-xs text-faint-blue mt-3 font-bold uppercase tracking-wider">
 목표 원금
 </p>
 </div>
 </div>
 </div>
 </div>

 {/* 결과 숫자 카드 아래 광고 — shareRef 밖이라 이미지 저장/공유 캡처에는 미포함 */}
 <CalcResultAd />

 {isFinite(yearsToFire) && (
 <motion.div
 initial={{ opacity: 0, y: 10 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ delay: 0.4 }}
 className="bg-white border border-canvas rounded-3xl p-6 shadow-sm"
 >
 <p className="text-sm font-bold text-navy mb-1 text-center">🚀 친구에게 공유하기</p>
 <p className="text-xs text-faint-blue text-center mb-4">당신의 FIRE 계획을 자랑해보세요!</p>
 <button onClick={handleSaveImage} className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-canvas-dark hover:bg-primary/10 hover:text-primary text-muted-blue transition-all text-sm font-bold">
 <Download className="w-5 h-5" />
 이미지 저장
 </button>
 <ResultSharePanel resultKey={JSON.stringify([inputs, lifeEvents, yearsToFire, finalAge, finalTargetAmount])}
 title={shareTitle()}
 description="경제적 자유를 향한 여정을 설계하는 FIRE 계산기"
 getShareImage={captureResultImage}
 className="justify-center mt-4"
 />
 </motion.div>
 )}
 </motion.div>
 )}
 </div>
 </motion.div>
 )}
 </AnimatePresence>
 </div>

 {/* ── FIRE 개념 설명 + FAQ — 검색 유입용 본문 콘텐츠 ───────────── */}
 <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-20 space-y-10">
 <section className="bg-canvas rounded-3xl p-8 border border-canvas">
 <h2 className="text-2xl font-bold text-navy mb-4">4% 룰이란?</h2>
 <p className="text-sm text-muted-blue leading-relaxed">
 은퇴 자산에서 <strong className="text-navy">매년 4%씩 인출해도 30년 이상 자산이 유지될 확률이 높다</strong>는
 경험칙입니다(트리니티 연구). 거꾸로 계산하면 <strong className="text-navy">연 생활비 × 25배</strong>가
 FIRE 목표 자산이 됩니다. 예를 들어 월 생활비 300만원(연 3,600만원)이면 목표액은 9억원입니다.
 시장 변동성에 대비해 인출률을 3~3.5%로 낮춰 잡으면 더 보수적인 계획이 됩니다.
 본 계산기에서는 인출률을 직접 조절해 목표액 변화를 확인할 수 있습니다.
 </p>
 </section>

 <section className="bg-canvas rounded-3xl p-8 border border-canvas">
 <h2 className="text-2xl font-bold text-navy mb-4">Coast FIRE vs Barista FIRE</h2>
 <p className="text-sm text-muted-blue leading-relaxed mb-3">
 <strong className="text-navy">Coast FIRE</strong>는 지금까지 모은 자산이 복리로 불어나
 65세에 은퇴 목표액에 도달하는 상태입니다. 일은 계속하더라도 더 이상 노후 대비
 저축을 하지 않아도 되므로, 소비·커리어 선택의 자유가 커집니다.
 </p>
 <p className="text-sm text-muted-blue leading-relaxed">
 <strong className="text-navy">Barista FIRE</strong>는 생활비의 절반 정도를 파트타임
 소득으로 충당하며 반은퇴 상태를 즐기는 전략입니다. 필요한 목표 자산이 완전 은퇴
 대비 절반 수준으로 줄어, 더 이른 시점에 실행할 수 있습니다. 결과 화면의 두 카드에서
 본인의 Coast·Barista 목표 원금을 확인하세요.
 </p>
 </section>

 <section className="bg-canvas rounded-3xl p-8 border border-canvas">
 <h2 className="text-2xl font-bold text-navy mb-4">세금까지 고려하세요</h2>
 <p className="text-sm text-muted-blue leading-relaxed">
 이자·배당소득에는 15.4% 원천징수가 적용되고, 금융소득이 연 2,000만원을 넘으면
 금융소득종합과세 대상이 됩니다. 연금저축·IRP는 연금 수령 시 3.3~5.5%의 낮은
 연금소득세가 적용되고 ISA는 비과세·분리과세 혜택이 있어, <strong className="text-navy">절세
 계좌를 먼저 채우는 순서</strong>만으로도 같은 자산에서 실수령 현금흐름이 달라집니다.
 본 계산기의 수익률은 세전 기준이므로 인출 단계 세금은 별도로 감안하세요.
 </p>
 </section>

 {/* 개념 설명·FAQ 섹션 경계 광고 — 전면 최적화 (운영자 지시 2026-09-02) */}
 <GuideMidAd />

 {/* FAQ — faqLd JSON-LD 와 동일 데이터 */}
 <section>
 <h2 className="text-2xl font-bold text-navy mb-5">자주 묻는 질문</h2>
 <div className="space-y-3">
 {FAQ_ITEMS.map((item, idx) => (
 <details
 key={idx}
 className="rounded-2xl bg-white border border-canvas p-5 group transition-shadow hover:shadow-md"
 >
 <summary className="cursor-pointer font-bold text-navy flex items-center justify-between gap-3">
 <span>{item.question}</span>
 <span className="text-primary group-open:rotate-180 transition-transform flex-shrink-0">
 ▾
 </span>
 </summary>
 <p className="mt-3 text-muted-blue leading-relaxed text-sm">
 {item.answer}
 </p>
 </details>
 ))}
 </div>
 </section>

 {/* 관련 계산기 cross-link */}
 <RelatedCalculators currentPath="/fire-calculator" />
 </div>
 </div>
 <PageFooterAds maxWidth="4xl" />

 <AnimatePresence>
 {toast && (
 <motion.div
 initial={{ opacity: 0, y: 20, x: "-50%" }}
 animate={{ opacity: 1, y: 0, x: "-50%" }}
 exit={{ opacity: 0, y: 20, x: "-50%" }}
 className="fixed bottom-8 left-1/2 bg-navy text-white px-6 py-3 rounded-full text-sm font-bold shadow-xl flex items-center gap-2 z-50"
 >
 <CheckCheck className="w-4 h-4 text-green-400" />
 {toast}
 </motion.div>
 )}
 </AnimatePresence>
 </main>
 );
}
