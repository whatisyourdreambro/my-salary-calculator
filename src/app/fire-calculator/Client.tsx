"use client";

// FIRE 조기은퇴 계산기 (2026-12-27 다시 지음, 구역 D). 제목·설명·FAQ·광고는 page.tsx(서버)에 있다.
//
//  - 첫 화면부터 답이 있다: 두 막대를 밀면 은퇴 나이와 성장 곡선이 바로 바뀐다. "시뮬레이션 시작"은 같은 값을 더 자세히 고치는 길이다.
//  - 단계마다 맨 아래에 "지금 조건이면 51세에 은퇴"가 있고, 그 줄이 화면 아래에 있으면 머리글 밑에 뜬다(LiveAnswer).
//  - framer-motion 을 뺐다(-30KB): 단계는 data-ms-enter, 이벤트 줄은 flip, 숫자는 Reels·AnimatedNumber.
//  - 결과 상자 안에 광고(CalcResultAd)가 있어, 그 상자와 바깥 상자는 투명·이동 상태로 시작하지 않는다(BRAND-15).
import { useState, useMemo, useEffect, useRef, useId } from "react";
import { flushSync } from "react-dom";
import { CalcResultAd } from "@/components/AdPlacement";
import {
 PlusCircle,
 Trash2,
 TrendingUp,
 Shield,
 Rocket,
 ArrowRight,
 Coins,
 Coffee,
 Palmtree,
 Sparkles,
 PiggyBank,
 Download,
 CheckCheck,
 Flag,
} from "lucide-react";
import AnimatedNumber from "@/components/AnimatedNumber";
import LiveAnswer from "@/components/calc/LiveAnswer";
import Slider from "@/components/calc/Slider";
import { SplitBar } from "@/components/motion/Meter";
import Reels from "@/components/motion/Reels";
import NumberInput from "@/components/NumberInput";
import ResultSharePanel from "@/components/ResultSharePanel";
import { useShow } from "@/hooks/useShow";
import { flip } from "@/lib/motion/flip";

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
 line: [[parseNumber(currentSavings), targetAmount, parseNumber(currentSavings)]] as Array<[number, number, number]>,
 };
 }

 let futureValue = parseNumber(currentSavings);
 let currentMonthlySavings = parseNumber(monthlySavings);
 let totalContributions = parseNumber(currentSavings);
 let totalExpenses = 0;
 let years = 0;

 let currentTargetAmount = targetAmount;
 /** 해마다 [자산, 목표, 넣은 돈] — 성장 곡선에만 쓴다. 셈은 그대로다 */
 const line: Array<[number, number, number]> = [[futureValue, targetAmount, totalContributions]];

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
 line.push([futureValue, currentTargetAmount, totalContributions]);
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
 line,
 };
};

// --- Components ---

/** 12,300,000 → "1,230만원", 1,234,560,000 → "12억 3,456만원" */
const inKorean = (won: number) => {
 const man = Math.round(won / 10_000), eok = Math.floor(man / 10_000), rest = man % 10_000;
 return `${eok ? `${eok.toLocaleString("ko-KR")}억` : ""}${eok && rest ? " " : ""}${rest || !eok ? `${rest.toLocaleString("ko-KR")}만` : ""}원`;
};

const CurrencyInput = ({
 label,
 value,
 onValueChange,
 quickAmounts,
 max,
 step,
 icon: Icon
}: {
 label: string;
 value: string;
 onValueChange: (val: string) => void;
 quickAmounts?: number[];
 /** 막대의 오른쪽 끝과 한 눈금(원) */
 max: number;
 step: number;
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
 <div className="group">
 <label htmlFor={id} className="text-sm font-bold text-muted-blue flex items-center gap-2">
 {Icon && <Icon className="w-4 h-4 text-primary" />}
 {label}
 <span className="ml-auto text-[13px] font-semibold text-faint-blue">{inKorean(parseNumber(value))}</span>
 </label>
 <div className="relative">
 <NumberInput
 id={id}
 type="text"
 enterKeyHint="done"
 value={value}
 onChange={handleChange}
 className="w-full py-3 text-3xl font-sans font-bold bg-transparent border-b-2 border-canvas focus:border-primary transition-all text-foreground placeholder-stone-300 outline-none"
 />
 <span className="absolute right-0 top-1/2 -translate-y-1/2 text-faint-blue font-sans text-xl pointer-events-none group-focus-within:text-primary transition-colors">
 원
 </span>
 <Slider edge quiet label={label} value={parseNumber(value)} min={0} max={max} step={step} text="" onChange={(v) => onValueChange(v.toLocaleString("ko-KR"))} />
 </div>
 {quickAmounts && (
 <div className="mt-6 flex gap-2 flex-wrap">
 {quickAmounts.map((amount) => (
 <button
 key={amount}
 type="button"
 onClick={() => {
 const current = Number(value.replace(/,/g, "")) || 0;
 onValueChange((current + amount).toLocaleString('ko-KR'));
 }}
 className="min-h-11 px-4 text-[13px] font-bold bg-canvas-dark text-muted-blue rounded-full hover:text-primary transition-all"
 >
 +{(amount / 10000).toLocaleString("ko-KR")}만
 </button>
 ))}
 </div>
 )}
 </div>
 );
};

/** 지금부터 은퇴하는 해까지: 내가 넣은 돈 위에 불어난 돈이 쌓이고, 물가만큼 오르는 목표(점선)에 닿는 자리에 깃발이 선다 */
function GrowthCurve({ line, start, end, className = "h-36" }: { line: Array<[number, number, number]>; start: string; end: string; className?: string }) {
 const box = useRef<HTMLDivElement>(null);
 useShow(box, "");
 // 이미 목표를 넘었으면 한 점뿐이다 — 평평한 선으로 보인다
 const years = line.length > 1 ? line : [line[0], line[0]];
 const top = Math.max(...years.map(([a, t]) => Math.max(a, t))) * 1.04 || 1;
 const y = (v: number) => (100 - (Math.max(0, v) / top) * 100).toFixed(1);
 const path = (i: 0 | 1 | 2) => `M${years.map((row, n) => `${((n / (years.length - 1)) * 100).toFixed(1)} ${y(row[i])}`).join("L")}`;
 const last = years[years.length - 1];
 return (
 <div ref={box} data-html2canvas-ignore="" className="text-left">
 <div className={`relative ${className}`} aria-hidden="true">
 <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="ms-plot absolute inset-0 h-full w-full overflow-visible">
 <path d={`${path(0)}L100 100L0 100Z`} fill="hsl(var(--primary))" fillOpacity="0.16" />
 <path d={`${path(2)}L100 100L0 100Z`} fill="hsl(var(--primary))" fillOpacity="0.22" />
 <path d={path(1)} fill="none" stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" strokeDasharray="5 4" vectorEffect="non-scaling-stroke" />
 <path d={path(0)} fill="none" stroke="hsl(var(--primary))" strokeWidth="3" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
 </svg>
 <span className="ms-dot absolute inset-x-0 h-0" style={{ top: `${y(last[0])}%`, translate: "100% 0" }}><i /></span>
 <span className="absolute -top-1 left-0 text-xs text-faint">점선은 목표, 진한 곳은 내가 넣은 돈</span>
 </div>
 <p className="mt-2 flex justify-between gap-3 text-xs font-bold text-muted-blue"><span>{start}</span><span className="inline-flex items-center gap-1 text-primary"><Flag size={13} aria-hidden="true" />{end}</span></p>
 </div>
 );
}

/** 첫 화면의 막대 한 줄 */
const MoneyLine = ({ label, value, min, max, onChange }: { label: string; value: string; min: number; max: number; onChange: (value: string) => void }) => (
 <div>
 <p className="flex items-baseline justify-between gap-3 text-sm font-bold text-muted-blue">{label}<b className="text-lg font-black tabular-nums text-foreground">{inKorean(parseNumber(value))}</b></p>
 <Slider label={label} value={parseNumber(value)} min={min} max={max} step={100_000} text={inKorean(parseNumber(value))} onChange={(v) => onChange(v.toLocaleString("ko-KR"))} />
 </div>
);

const STEPS: CalculationStep[] = ["essentials", "investment", "events", "result"];
const STRATEGIES = [
 { id: "conservative", Icon: Shield, label: "안정형", return: 4, desc: "예금 위주" },
 { id: "balanced", Icon: TrendingUp, label: "균형형", return: 7, desc: "주식과 채권을 섞어서" },
 { id: "aggressive", Icon: Rocket, label: "공격형", return: 10, desc: "주식 위주" },
] as const;
/** 한 번 눌러 더하는 큰돈 */
const EVENT_IDEAS: Array<{ text: string; event: LifeEvent }> = [
 { text: "결혼", event: { year: 3, type: "oneTimeExpense", amount: "50,000,000", description: "결혼" } },
 { text: "집 사기", event: { year: 7, type: "oneTimeExpense", amount: "200,000,000", description: "집 사기" } },
 { text: "퇴직금", event: { year: 10, type: "oneTimeIncome", amount: "50,000,000", description: "퇴직금" } },
];

export default function FireCalculator() {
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
 const card = useRef<HTMLDivElement>(null);
 const eventList = useRef<HTMLDivElement>(null);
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
 line,
 } = result ?? { yearsToFire: Infinity, finalAge: 0, finalTargetAmount: 0, totalContributions: 0, totalReturns: 0, coastFireTarget: 0, baristaTargetAmount: 0, line: [] };
 /** 단계마다 같은 말로 답한다 */
 const answer = !result ? "입력값 확인" : yearsToFire === Infinity ? "아직 어려워요" : yearsToFire === 0 ? "지금 바로" : `${finalAge}세`;
 const curve = result && yearsToFire !== Infinity
 ? <GrowthCurve line={line} start={`지금 ${inputs.currentAge}세`} end={yearsToFire === 0 ? "이미 도착" : `${finalAge}세 은퇴`} />
 : <p className="flex h-[10.5rem] items-center justify-center rounded-2xl bg-canvas px-6 text-center text-sm leading-6 text-muted-blue">{result ? "지금 조건으로는 100년 안에 목표에 닿지 않아요. 모으는 돈을 늘리거나 생활비를 줄여 보세요." : "빈 칸이나 0원이 있는지 확인해 주세요."}</p>;

 /** 단계를 옮기면 새 단계의 첫머리가 보이게 — 긴 단계의 맨 아래 버튼을 누르고 나면 화면이 엉뚱한 곳에 남았다 */
 const go = (next: CalculationStep) => {
 setStep(next);
 requestAnimationFrame(() => {
 const top = card.current?.getBoundingClientRect().top ?? 0;
 if (top < 0) window.scrollBy({ top: top - 96, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
 });
 };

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
   setTimeout(() => setToast(null), 3000);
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

 const addLifeEvent = (event: LifeEvent = {
 year: 1,
 type: "oneTimeExpense",
 amount: "10,000,000",
 description: "이벤트",
 }) => setLifeEvents([...lifeEvents, event]);

 const updateLifeEvent = (
 index: number,
 field: keyof LifeEvent,
 value: string | number
 ) => {
 const newEvents = [...lifeEvents];
 newEvents[index] = { ...newEvents[index], [field]: value };
 setLifeEvents(newEvents);
 };

 // 지운 줄의 자리를 아래 줄들이 미끄러져 채운다
 const removeLifeEvent = (index: number) =>
 flip(eventList.current, () => flushSync(() => setLifeEvents(lifeEvents.filter((_, i) => i !== index))));


 /** 단계 맨 아래: 지금 조건의 답 */
 const live = (
 <>
 <div id="fire-answer" className="flex items-center justify-between gap-4 rounded-2xl border border-primary/20 bg-primary/5 px-5 py-4 text-left">
 <div>
 <p className="text-[13px] font-bold text-muted-blue">지금 조건이면</p>
 <p className="flex h-9 items-center whitespace-nowrap text-2xl font-black text-primary"><Reels text={answer} />{result && yearsToFire !== Infinity && yearsToFire !== 0 && <span className="ml-1.5 text-base font-bold text-foreground">에 은퇴</span>}</p>
 </div>
 {result && yearsToFire !== Infinity && yearsToFire !== 0 && <p className="text-right text-[13px] leading-5 text-muted-blue"><b className="text-foreground">{yearsToFire}년</b> 뒤<br />목표 {inKorean(finalTargetAmount)}</p>}
 </div>
 <LiveAnswer to="fire-answer" label="은퇴 나이" text={answer} />
 </>
 );
 const nextButton = "w-full min-h-14 py-4 bg-primary text-white font-sans font-bold rounded-xl text-lg hover:shadow-xl transition-all tracking-wide";

 return (
 <>
 {step === "intro" ? (
 <div
 key="intro"
 className="bg-white p-8 sm:p-20 rounded-[3rem] shadow-2xl border border-canvas text-center relative overflow-hidden group max-sm:!px-6 sm:!px-12 sm:!py-14"
 >
 {/* Decorative Elements */}
 <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none -translate-y-1/2 translate-x-1/2" />
 <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none translate-y-1/2 -translate-x-1/2" />

 <div className="mx-auto max-w-3xl space-y-7 relative z-10">
 <p className="text-lg sm:text-xl font-sans text-faint-blue leading-relaxed">
 &quot;Financial Independence, Retire Early&quot;<br />
 <span className="text-foreground font-medium">경제적 자유</span>를 향한 당신의 여정을 설계해드립니다.
 </p>

 {/* 첫 화면부터 답: 두 막대를 밀면 은퇴 나이와 곡선이 바로 바뀐다 */}
 <div className="grid gap-x-12 gap-y-5 text-left md:grid-cols-2 md:items-center">
 <div>
 <p className="text-sm text-muted-blue">{`${inputs.currentAge}세에 ${inKorean(parseNumber(inputs.currentSavings))}으로 시작하면`}</p>
 <p id="fire-first" className="flex h-14 items-center whitespace-nowrap text-[2.75rem] font-black leading-none text-primary"><Reels text={answer} />{yearsToFire !== Infinity && yearsToFire !== 0 && <span className="ml-2 text-2xl font-bold text-foreground">에 은퇴</span>}</p>
 <p className="text-sm text-muted-blue">{yearsToFire === Infinity || yearsToFire === 0 ? "조건을 바꿔 보세요" : <><b className="text-foreground">{yearsToFire}년</b>{` 뒤 · 목표 ${inKorean(finalTargetAmount)}`}</>}</p>
 <div className="mt-4 space-y-2">
 <MoneyLine label="매달 모으는 돈" value={inputs.monthlySavings} min={0} max={10_000_000} onChange={(v) => handleInputChange("monthlySavings", v)} />
 <MoneyLine label="은퇴 뒤 한 달 생활비" value={inputs.monthlySpending} min={500_000} max={10_000_000} onChange={(v) => handleInputChange("monthlySpending", v)} />
 </div>
 </div>
 {curve}
 </div>

 <button
 type="button"
 onClick={() => go("essentials")}
 className="group relative w-full max-w-sm mx-auto min-h-14 py-4 bg-primary text-white font-sans font-bold tracking-wider rounded-xl text-lg hover:shadow-xl hover:shadow-primary/20 transition-all flex items-center justify-center gap-3"
 >
 시뮬레이션 시작 <ArrowRight className="w-4 h-4" />
 </button>
 </div>
 </div>
 ) : (
 <div
 key="calculator"
 ref={card}
 className="bg-white rounded-[3rem] shadow-2xl border border-canvas overflow-hidden"
 >
 {/* Modern Step Indicator */}
 <div className="bg-canvas border-b border-canvas px-4 py-7 sm:px-8">
 <div className="max-w-3xl mx-auto relative">
 {/* Progress Line — 점의 가운데를 지난다 */}
 <div className="absolute left-[12.5%] right-[12.5%] top-[0.8125rem] h-0.5 bg-canvas-dark rounded-full">
 <div className="h-full origin-left bg-primary transition-transform duration-500" style={{ transform: `scaleX(${STEPS.indexOf(step) / 3})` }} />
 </div>

 <div className="grid grid-cols-4 relative z-10">
 {(["기본 정보", "투자 전략", "생애 이벤트", "결과 확인"] as const).map(
 (name, index) => {
 const currentIdx = STEPS.indexOf(step);
 const isActive = currentIdx >= index;
 const isCurrent = currentIdx === index;

 return (
 <button
 key={name}
 type="button"
 // 지난 단계만 누를 수 있다 — 결과를 본 뒤 입력을 고칠 길이 새로고침뿐이었다.
 disabled={index >= currentIdx}
 aria-current={isCurrent ? "step" : undefined}
 onClick={() => go(STEPS[index])}
 className="flex min-h-11 flex-col items-center gap-1.5"
 >
 <span className={`flex h-7 w-7 items-center justify-center rounded-full border-2 text-[13px] font-black transition-all duration-300 ${isActive ? "bg-primary border-primary text-white" : "bg-white border-canvas-deep text-faint-blue"} ${isCurrent ? "scale-110" : ""}`}>{index + 1}</span>
 <span className={`whitespace-nowrap text-xs font-bold sm:text-[13px] ${isActive ? "text-primary" : "text-faint-blue"}`}>
 {name}
 </span>
 </button>
 );
 }
 )}
 </div>
 </div>
 </div>

 <div className="px-6 py-8 sm:p-16 relative min-h-[600px] flex items-center">
 {step === "essentials" && (
 <div key="essentials" data-ms-enter="new" className="space-y-9 md:space-y-8 max-w-2xl mx-auto w-full">
 <div className="text-center">
 <h2 className="text-3xl font-sans font-bold text-foreground mb-2">현재 재무 상태</h2>
 <p className="text-muted-blue font-sans">칸에 치거나 아래 손잡이를 밀어 보세요.</p>
 </div>

 <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
 <div className="group">
 <label htmlFor="fire-age" className="block text-sm font-bold text-muted-blue">현재 나이</label>
 <div className="relative">
 <NumberInput
 id="fire-age"
 type="number"
 enterKeyHint="done"
 value={inputs.currentAge}
 onChange={(e) => handleInputChange("currentAge", e.target.value)}
 className="w-full py-3 text-3xl font-sans font-bold bg-transparent border-b-2 border-canvas focus:border-primary transition-all text-foreground outline-none"
 />
 <span className="absolute right-0 top-1/2 -translate-y-1/2 text-faint-blue font-sans text-xl pointer-events-none">세</span>
 <Slider edge quiet label="현재 나이" value={Number(inputs.currentAge)} min={20} max={70} step={1} text="" onChange={(v) => handleInputChange("currentAge", String(v))} />
 </div>
 </div>
 <CurrencyInput
 label="현재 순자산"
 value={inputs.currentSavings}
 onValueChange={(v) => handleInputChange("currentSavings", v)}
 quickAmounts={[10000000, 50000000]}
 max={1_000_000_000} step={5_000_000}
 icon={Coins}
 />
 <CurrencyInput
 label="월 저축/투자액"
 value={inputs.monthlySavings}
 onValueChange={(v) => handleInputChange("monthlySavings", v)}
 quickAmounts={[100000, 500000]}
 max={10_000_000} step={100_000}
 icon={PiggyBank}
 />
 <CurrencyInput
 label="은퇴 후 월 목표 생활비"
 value={inputs.monthlySpending}
 onValueChange={(v) => handleInputChange("monthlySpending", v)}
 quickAmounts={[100000, 500000]}
 max={10_000_000} step={100_000}
 icon={Coffee}
 />
 </div>

 <div className="space-y-4">
 {live}
 <button type="button" onClick={() => go("investment")} className={nextButton}>
 다음 단계
 </button>
 </div>
 </div>
 )}

 {step === "investment" && (
 <div key="investment" data-ms-enter="new" className="space-y-9 md:space-y-8 max-w-4xl mx-auto w-full">
 <div className="text-center">
 <h2 className="text-3xl font-sans font-bold text-foreground mb-2">투자 전략 선택</h2>
 <p className="text-muted-blue">한 해에 얼마나 불어날지 고르세요. 수익률이 높을수록 오르내림도 큽니다.</p>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-6">
 {STRATEGIES.map(({ id, Icon, label, return: returnValue, desc }) => {
 const chosen = inputs.investmentStrategy === id;
 return (
 <button
 key={id}
 type="button"
 aria-pressed={chosen}
 onClick={() => handleInputChange("investmentStrategy", id)}
 className={`grid grid-cols-[auto_1fr_auto] items-center gap-4 rounded-3xl border-2 p-4 text-left transition-all sm:block sm:space-y-4 sm:p-6 sm:text-center ${chosen
 ? "border-primary bg-primary/5"
 : "border-canvas bg-white hover:border-primary/40"
 }`}
 >
 <span className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full transition-all duration-300 sm:h-16 sm:w-16 ${chosen ? "bg-primary text-white shadow-lg" : "bg-canvas-dark text-faint-blue"}`}>
 <Icon className="w-6 h-6" />
 </span>
 <span className="block">
 <span className={`block font-bold text-lg ${chosen ? "text-primary" : "text-foreground"}`}>{label}</span>
 <span className="block text-[13px] text-muted-blue">{desc}</span>
 </span>
 <span className={`block whitespace-nowrap text-2xl font-black sm:text-3xl ${chosen ? "text-primary" : "text-faint-blue"}`}>
 연 {returnValue}%
 </span>
 </button>
 );
 })}
 </div>

 <div className="grid grid-cols-1 md:grid-cols-3 gap-x-10 gap-y-8 border-t border-canvas pt-8">
 <div>
 <label htmlFor="fire-growth" className="text-sm font-bold text-muted-blue block">소득 상승률 (%)</label>
 <div className="relative">
 <NumberInput
 id="fire-growth"
 type="number"
 enterKeyHint="done"
 value={inputs.salaryGrowthRate}
 onChange={(e) => handleInputChange("salaryGrowthRate", e.target.value)}
 className="w-full py-3 text-xl font-bold bg-transparent border-b border-canvas focus:border-primary outline-none"
 />
 <Slider edge quiet label="소득 상승률" value={Number(inputs.salaryGrowthRate)} min={0} max={15} step={0.5} text="" onChange={(v) => handleInputChange("salaryGrowthRate", String(v))} />
 </div>
 </div>
 <div>
 <label htmlFor="fire-pension" className="text-sm font-bold text-muted-blue flex justify-between gap-2">은퇴 후 추가 소득 (월)<span className="text-[13px] font-semibold text-faint-blue">{inKorean(parseNumber(inputs.retirementIncome))}</span></label>
 <div className="relative">
 <NumberInput
 id="fire-pension"
 type="text"
 enterKeyHint="done"
 value={inputs.retirementIncome}
 onChange={(e) => {
 const raw = e.target.value.replace(/[^0-9]/g, "");
 handleInputChange("retirementIncome", Number(raw).toLocaleString('ko-KR'))
 }}
 className="w-full py-3 text-xl font-bold bg-transparent border-b border-canvas focus:border-primary outline-none"
 />
 <Slider edge quiet label="은퇴 후 추가 소득" value={parseNumber(inputs.retirementIncome)} min={0} max={3_000_000} step={100_000} text="" onChange={(v) => handleInputChange("retirementIncome", v.toLocaleString("ko-KR"))} />
 </div>
 <p className="mt-6 text-[13px] leading-5 text-muted-blue">국민연금·임대료처럼 은퇴 뒤에도 들어오는 돈입니다.</p>
 </div>
 <div>
 <label htmlFor="fire-withdrawal" className="text-sm font-bold text-muted-blue block">4% 룰 (인출률, %)</label>
 <div className="relative">
 <NumberInput
 id="fire-withdrawal"
 type="number"
 enterKeyHint="done"
 value={inputs.withdrawalRate}
 onChange={(e) => handleInputChange("withdrawalRate", e.target.value)}
 className="w-full py-3 text-xl font-bold bg-transparent border-b border-canvas focus:border-primary outline-none"
 />
 <Slider edge quiet label="인출률" value={Number(inputs.withdrawalRate)} min={2} max={6} step={0.1} text="" onChange={(v) => handleInputChange("withdrawalRate", String(v))} />
 </div>
 <p className="mt-6 text-[13px] leading-5 text-muted-blue">은퇴 자금의 몇 %를 매년 꺼내 쓸지입니다. 낮을수록 안전합니다.</p>
 </div>
 </div>

 <div className="space-y-4">
 {live}
 <button type="button" onClick={() => go("events")} className={nextButton}>
 다음 단계
 </button>
 </div>
 </div>
 )}

 {step === "events" && (
 <div key="events" data-ms-enter="new" className="space-y-9 md:space-y-8 max-w-3xl mx-auto w-full">
 <div className="text-center">
 <h2 className="text-3xl font-sans font-bold text-foreground mb-2">생애 이벤트 계획</h2>
 <p className="text-muted-blue">결혼, 집 사기처럼 큰돈이 오갈 때를 넣어 보세요. 없으면 바로 결과로 가도 됩니다.</p>
 </div>

 <div className="space-y-4 min-h-[240px]">
 <div className="flex flex-wrap justify-center gap-2">
 {EVENT_IDEAS.map(({ text, event }) => (
 <button key={text} type="button" onClick={() => addLifeEvent(event)} className="min-h-11 rounded-full bg-canvas-dark px-4 text-[13px] font-bold text-muted-blue transition-colors hover:text-primary">
 {`${text} ${event.type === "oneTimeExpense" ? "−" : "+"}${inKorean(parseNumber(event.amount))}`}
 </button>
 ))}
 </div>
 <div ref={eventList} className="space-y-4">
 {lifeEvents.map((event, index) => (
 <div
 key={index}
 data-ms-enter="new"
 className="p-5 bg-canvas border border-canvas rounded-3xl flex items-center gap-x-6 gap-y-3 flex-wrap shadow-sm"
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
 <span className="text-[13px] text-muted-blue font-bold">년 후</span>
 </div>

 <input
 type="text"
 aria-label="이벤트명"
 placeholder="이벤트명 (예: 결혼)"
 value={event.description}
 onChange={(e) => updateLifeEvent(index, "description", e.target.value)}
 className="min-w-0 flex-1 basis-32 p-2 bg-transparent border-b border-canvas-deep focus:border-primary outline-none text-foreground placeholder:text-muted-foreground text-lg font-sans"
 />

 <select
 aria-label="이벤트 종류"
 value={event.type}
 onChange={(e) => updateLifeEvent(index, "type", e.target.value)}
 className="min-h-11 p-2 bg-transparent font-bold text-sm text-muted-blue focus:text-foreground outline-none cursor-pointer"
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
 className="w-36 text-right bg-transparent border-b border-canvas-deep focus:border-primary outline-none font-bold text-xl font-sans text-foreground"
 />
 <span className="text-sm text-muted-blue">원</span>
 </div>

 <button onClick={() => removeLifeEvent(index)} aria-label="이벤트 삭제" className="min-h-11 min-w-11 p-3 text-faint-blue hover:text-electric hover:bg-canvas-deeper rounded-full transition-all">
 <Trash2 size={18} />
 </button>
 </div>
 ))}
 </div>

 <button
 type="button"
 onClick={() => addLifeEvent()}
 className="w-full min-h-14 py-4 border-2 border-dashed border-canvas-deep rounded-3xl text-muted-blue hover:border-primary/50 hover:text-primary hover:bg-primary/5 transition-all flex items-center justify-center gap-3 font-bold text-sm"
 >
 <PlusCircle size={20} /> 이벤트 추가
 </button>
 </div>

 <div className="space-y-4">
 {live}
 <button type="button" onClick={() => go("result")} className={nextButton}>
 결과 보기
 </button>
 </div>
 </div>
 )}

 {step === "result" && !result && (
 <div className="w-full space-y-6 text-center" role="alert">
 <p className="text-lg font-bold text-navy">입력값을 확인해 주세요.</p>
 <p className="text-muted-blue">나이는 0~120세 정수, 금액은 0원 이상(목표 생활비는 0원 초과), 인출률은 0% 초과 100% 이하, 이벤트 시점은 1~100년 후로 입력해 주세요. 빈 항목이나 너무 큰 값은 계산할 수 없습니다.</p>
 <button type="button" onClick={() => setStep("essentials")} className="rounded-xl bg-primary px-6 py-3 font-bold text-white">입력 수정하기</button>
 </div>
 )}
 {step === "result" && result && (
 // 이 상자 안에 광고(CalcResultAd)가 있어 투명·이동 상태로 시작하지 않는다 (BRAND-15) — 움직임은 안쪽 카드에만
 <div key="result" className="space-y-12 w-full">
 <div ref={shareRef} className="space-y-8">
 <div className="text-center space-y-8">
 {yearsToFire === Infinity ? (
 <div className="p-12 bg-canvas-dark rounded-[3rem] border border-canvas">
 <h2 className="text-4xl font-sans font-bold text-faint-blue mb-4">목표 달성 불가</h2>
 <p className="text-faint-blue">현재 조건으로는 목표 달성이 어렵습니다. 투자 전략을 수정해보세요.</p>
 </div>
 ) : (
 <div data-ms-enter="new" className="relative px-5 py-8 sm:px-16 sm:py-9 bg-primary/5 rounded-[2.5rem] border border-primary/10 overflow-hidden">
 <div className="relative z-10">
 <p className="text-base text-primary font-bold mb-2">경제적 자유 달성</p>
 <h2 className="text-7xl sm:text-8xl font-sans font-bold text-foreground mb-4 tracking-tighter">
 <span data-export-value={yearsToFire}><AnimatedNumber value={yearsToFire} /></span>
 <span className="text-4xl sm:text-5xl text-faint-blue ml-3">년</span>
 </h2>
 <div data-export-retirement className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white border border-canvas text-lg sm:text-xl text-muted-blue shadow-lg">
 <span className="font-bold text-foreground">{finalAge}세</span>에 은퇴 가능합니다
 <Sparkles data-export-decoration className="w-5 h-5 text-primary fill-accent" />
 </div>
 <div className="mt-8">{curve}</div>
 </div>
 </div>
 )}
 </div>

 <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-8">
 {[
 { label: "FIRE 목표액", value: finalTargetAmount, color: "text-foreground" },
 { label: "총 투자 원금", value: totalContributions, color: "text-faint-blue" },
 { label: "총 수익", value: totalReturns, color: "text-primary" },
 ].map((item) => (
 <div
 key={item.label}
 className="bg-white px-5 py-4 md:p-8 rounded-2xl md:rounded-[2rem] text-center border border-canvas shadow-sm max-md:flex max-md:items-center max-md:justify-between"
 >
 <p className="text-sm text-muted-blue font-bold md:mb-3">{item.label}</p>
 <p className={`whitespace-nowrap text-xl md:text-2xl lg:text-3xl font-sans font-bold tabular-nums ${item.color}`}>
 <span data-export-value={Math.round(item.value).toLocaleString("ko-KR")}><AnimatedNumber value={item.value} /></span>원
 </p>
 </div>
 ))}
 </div>
 {/* 모인 돈 가운데 내가 넣은 돈과 불어난 돈 */}
 {yearsToFire !== Infinity && totalReturns > 0 && (
 <div data-html2canvas-ignore="">
 <SplitBar pour className="h-4" parts={[{ label: "내가 넣은 돈", value: totalContributions, color: "var(--pay-pension)" }, { label: "불어난 돈", value: totalReturns, color: "var(--pay-net)" }]} />
 <p aria-hidden="true" className="mt-2 flex justify-between gap-3 text-[13px] text-muted-blue"><span>내가 넣은 돈 <b className="text-foreground">{Math.round((totalContributions / (totalContributions + totalReturns)) * 100)}%</b></span><span>불어난 돈 <b className="text-foreground">{100 - Math.round((totalContributions / (totalContributions + totalReturns)) * 100)}%</b></span></p>
 </div>
 )}

 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
 {/* 구 팔레트(#cc9254/#26594c) → 브랜드 Electric Blue 계열 토큰 */}
 <div className="bg-primary/10 p-6 sm:p-10 rounded-[2.5rem] border border-primary/20 relative overflow-hidden group">
 <div data-export-decoration className="absolute -right-12 -top-12 text-primary/10 group-hover:text-primary/20 transition-colors duration-500">
 <Palmtree size={200} />
 </div>
 <div className="relative z-10">
 <div className="flex items-center gap-3 mb-3 sm:mb-6 text-primary">
 <div className="p-3 rounded-2xl bg-primary/20">
 <Palmtree className="w-6 h-6" />
 </div>
 <h3 className="font-sans font-bold text-2xl tracking-tight">Coast FIRE</h3>
 </div>
 <p className="text-sm text-faint-blue mb-4 sm:mb-8 leading-relaxed max-w-xs font-medium">
 지금 은퇴하진 않지만, <br />더 이상 노후 대비 저축을 하지 않아도 되는 상태
 </p>
 <p className="text-3xl sm:text-4xl font-sans font-bold tabular-nums text-foreground">
 <span data-export-value={Math.round(coastFireTarget).toLocaleString("ko-KR")}><AnimatedNumber value={coastFireTarget} /></span>원
 </p>
 <p className="text-[13px] text-muted-blue mt-2 font-bold">
 목표 원금
 </p>
 </div>
 </div>
 <div className="bg-[#0D5BFF]/10 p-6 sm:p-10 rounded-[2.5rem] border border-[#0D5BFF]/20 relative overflow-hidden group">
 <div data-export-decoration className="absolute -right-12 -top-12 text-[#0D5BFF]/10 group-hover:text-[#0D5BFF]/20 transition-colors duration-500">
 <Coffee size={200} />
 </div>
 <div className="relative z-10">
 <div className="flex items-center gap-3 mb-3 sm:mb-6 text-[#0D5BFF]">
 <div className="p-3 rounded-2xl bg-[#0D5BFF]/20">
 <Coffee className="w-6 h-6" />
 </div>
 <h3 className="font-sans font-bold text-2xl tracking-tight">Barista FIRE</h3>
 </div>
 <p className="text-sm text-faint-blue mb-4 sm:mb-8 leading-relaxed max-w-xs font-medium">
 생활비의 50%를 소일거리로 충당하며 <br />반은퇴 상태를 즐기는 목표액
 </p>
 <p className="text-3xl sm:text-4xl font-sans font-bold tabular-nums text-foreground">
 <span data-export-value={Math.round(baristaTargetAmount).toLocaleString("ko-KR")}><AnimatedNumber value={baristaTargetAmount} /></span>원
 </p>
 <p className="text-[13px] text-muted-blue mt-2 font-bold">
 목표 원금
 </p>
 </div>
 </div>
 </div>
 </div>

 {/* 결과 숫자 카드 아래 광고 — shareRef 밖이라 이미지 저장/공유 캡처에는 미포함 */}
 <CalcResultAd />

 {isFinite(yearsToFire) && (
 <div className="bg-white border border-canvas rounded-3xl p-6 shadow-sm">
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
 </div>
 )}
 </div>
 )}
 </div>
 </div>
 )}

 {toast && (
 <div role="status" data-ms-stay="" className="share-toast fixed bottom-20 left-1/2 -translate-x-1/2 bg-navy text-white px-6 py-3 rounded-full text-sm font-bold shadow-xl flex items-center gap-2 whitespace-nowrap z-50">
 <CheckCheck className="w-4 h-4 text-green-400" />
 {toast}
 </div>
 )}
 </>
 );
}
