// src/components/SalaryCalculator.tsx

"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import dynamic from "next/dynamic";
import Link from "@/components/AppLink";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
// 배지·공유 설명의 연도는 현행 요율 포인터 (2026-09-25 N3). 공유 payload 의 taxYear: 2026 은 형식 태그라 그대로.
import { CURRENT_RATES_AS_OF, CURRENT_RATES_YEAR } from "@/config/currentRates";
import { homePay, toAnnualPay, toMonthlyPay, type HomePay, type HomePayInput, type IncomeType, type PayBasis } from "@/lib/homePay";
import { ANNUAL_SCALE, MONTHLY_SCALE } from "@/lib/payScale";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { likelyManwon } from "@/lib/parseMoney";
import MoneyInput from "./ui/MoneyInput"; // New UI Component
import SalaryResultCard from "./SalaryResultCard"; // New UI Component
import Reels from "@/components/motion/Reels";
import PayPreview from "@/components/pay/PayPreview";
import StepRow from "@/components/pay/StepRow";
import { CheckCircle, Zap, Sparkles, ArrowRight } from "lucide-react";
import ResultSharePanel from "@/components/ResultSharePanel";
import { useCalculatorMeasurement } from "@/hooks/useCalculatorMeasurement";
import { useRest } from "@/hooks/useRest";
import { onPickSalary } from "@/lib/pickedSalary";
import { isValidCalculationNumber } from "@/lib/calculationMeasurement";
import { trackSavedSalaryRecalculate } from "@/lib/analytics";
import { canHandoffCurrentSalaryResult, writeOfferComparisonHandoff } from "@/lib/offerComparisonHandoff";
import { validateSalarySharePayload } from "@/lib/salarySharePayload";
import { isCurrentSalaryResult, mergeSalarySnapshot, parseSavedHomeInputs } from "@/lib/salaryResultSnapshot";
import { CURRENT_SALARY_BASIS_VERSION, FINANCIAL_DATA_KEY } from "@/lib/storedFinancialData";
import { consumeSavedSalaryRecalculationRequest, readSavedSalaryRecalculation, type SavedSalaryRecalculation } from "@/lib/savedSalaryRecalculation";
import type {
 SalaryInputOrigin,
 StoredSalaryData,
} from "@/app/types";
import { ResultAd } from "./AdPlacement";
import RelatedCalculators from "./RelatedCalculators";
import NextActions from "./NextActions";
import { nextActionHrefs } from "@/lib/nextActionLinks";
import { focusCalculationResult } from "@/lib/calculationResultFocus";
// 무거운 recharts 컴포넌트는 동적 로드 — 초기 번들 절감
const WealthChart = dynamic(() => import("./WealthChart"), {
 ssr: false,
 loading: () => (
 <div className="w-full h-[400px] bg-canvas-100 dark:bg-canvas-800 rounded-3xl animate-pulse" />
 ),
});
// DetailedAnalysis도 recharts 포함 — 결과 표시 후에만 렌더되므로 위 차트들과
// 동일하게 dynamic 분리 (정적 import 시 recharts가 첫 로드에 실림, 2026-07-06 감사)
const DetailedAnalysis = dynamic(() => import("./DetailedAnalysis"), {
 ssr: false,
 loading: () => (
 <div className="w-full h-[300px] bg-canvas-100 dark:bg-canvas-800 rounded-3xl animate-pulse" />
 ),
});
import SalaryTierCard from "./SalaryTierCard"; // New Import
import BottomSheet from "./BottomSheet";
import "./pay/looks.css";

const formatNumber = (num: number) => num.toLocaleString('ko-KR');
const parseNumber = (str: string) => Number(str.replace(/,/g, ""));

type Mood = "normal" | "happy" | "shocked" | "cool";

const NOTHING: HomePay = { monthlyNet: 0, totalDeduction: 0, pension: 0, health: 0, longTermCare: 0, employment: 0, incomeTax: 0, localTax: 0 };

/** 결과 옆 얼굴 — 종전 기준 그대로 */
const moodOf = ({ incomeType, annualSalary }: HomePayInput, pay: HomePay): Mood => {
 if (incomeType !== "regular") return pay.monthlyNet > 2_000_000 ? "happy" : "normal";
 if (annualSalary >= 100_000_000) return "cool";
 if (pay.totalDeduction / (annualSalary / 12) > 0.2) return "shocked";
 return pay.monthlyNet > 3_000_000 ? "happy" : "normal";
};

// 월급·월 소득 칸의 단추 — 연봉 칸의 +500만 은 한 달 금액에는 너무 크다
const MONTHLY_STEPS = [-10, 10, 50, 100];
const NON_TAXABLE_PRESETS = [
 { manwon: 0, label: "없음" },
 { manwon: 20, label: "식대 20만" },
 { manwon: 40, label: "+차량 40만" },
];

// --- Mung Mascot Component ---
const MungMascot = ({ mood }: { mood: Mood }) => {
 const getEmoji = () => {
 switch (mood) {
 case "happy": return "🥰"; // Loves money
 case "shocked": return "😱"; // High tax
 case "cool": return "😎"; // High income
 default: return "🥔"; // Normal Potato Mung
 }
 };

 const getColor = () => {
 switch (mood) {
 case "happy": return "bg-canvas border-primary";
 case "shocked": return "bg-canvas-deeper border-canvas";
 case "cool": return "bg-canvas-dark border-electric";
 default: return "bg-primary/5 border-primary";
 }
 };

 return (
 <div aria-hidden="true" className={`relative w-24 h-24 rounded-full border-4 flex items-center justify-center text-5xl shadow-lg transition-all duration-500 transform hover:scale-110 ${getColor()}`}>
 {getEmoji()}
 {mood === "shocked" && (
 <div className="absolute -top-2 -right-2 bg-canvas-deeper text-navy text-xs font-bold px-2 py-1 rounded-full">
 세금?!
 </div>
 )}
 {mood === "cool" && (
 <div className="absolute -bottom-2 -left-2 bg-primary text-white text-xs font-bold px-2 py-1 rounded-full">
 FLEX
 </div>
 )}
 </div>
 );
};

export default function SalaryCalculator() {
 const router = useRouter();
 const pathname = usePathname();
 const [offerHandoffError, setOfferHandoffError] = useState(false);
 const [incomeType, setIncomeType] = useState<IncomeType>("regular");
 const [payBasis, setPayBasis] = useState<PayBasis>("annual");
 const [severanceType] = useState<"separate" | "included">("separate");
 const [salaryInput, setSalaryInput] = useState("50,000,000");
 const [nonTaxableAmount, setNonTaxableAmount] = useState("200000");
 const [dependents, setDependents] = useState(1);
 const [children, setChildren] = useState(0);
 const [inputOrigin, setInputOrigin] = useState<SalaryInputOrigin>("default");
 const [pendingSavedSalary, setPendingSavedSalary] = useState<SavedSalaryRecalculation | null>(null);
 const [savedSalaryNotice, setSavedSalaryNotice] = useState("");
 const [monthlyExpenses] = useState("");

 const [showResult, setShowResult] = useState(false);
 const [resultRequest, setResultRequest] = useState(0);
 const resultRegionRef = useRef<HTMLDivElement>(null);
 const questionRef = useRef<HTMLDivElement>(null);

 const [result, setResult] = useState<HomePay>(NOTHING);

 // Mung's Mood State
 const [mungMood, setMungMood] = useState<Mood>("normal");

 // Load from Local Storage on Mount
 // getItem 자체도 try 안 — 프라이버시 모드/사이트 데이터 차단 브라우저는
 // localStorage 접근만으로 SecurityError 를 던진다 (FavoritesButton 패턴)
 useEffect(() => {
 try {
 const saved = localStorage.getItem("moneysalary-user-input");
 if (saved) {
 const parsed = parseSavedHomeInputs(saved);
 if (parsed) {
 setSalaryInput(parsed.salaryInput);
 setIncomeType(parsed.incomeType);
 setPayBasis(parsed.payBasis);
 setDependents(parsed.dependents);
 setChildren(parsed.children);
 setNonTaxableAmount(parsed.nonTaxableAmount);
 setInputOrigin("saved_input");
 }
 }
 } catch {
 // Saved input text and parser errors can contain financial values. Do not log them.
 }
 }, []);

 // A dashboard request offers a confirmation only. Saved results never change on arrival.
 useEffect(() => {
  if (pathname !== "/") return;
  try {
   if (!consumeSavedSalaryRecalculationRequest(window.sessionStorage)) return;
   const saved = readSavedSalaryRecalculation(localStorage.getItem(FINANCIAL_DATA_KEY));
   if (saved) setPendingSavedSalary(saved);
   else setSavedSalaryNotice("저장 조건을 안전하게 불러올 수 없습니다. 기존 저장 결과는 그대로입니다. 아래에 현재 조건을 직접 입력해 주세요.");
  } catch {
   setSavedSalaryNotice("브라우저에서 저장 조건을 읽지 못했습니다. 기존 결과를 변경하지 않았습니다. 아래에 직접 입력해 주세요.");
  }
 }, [pathname]);

 const applySavedSalary = () => {
  if (!pendingSavedSalary) return;
  trackSavedSalaryRecalculate("apply");
  setSalaryInput(pendingSavedSalary.salaryInput);
  setIncomeType("regular");
  setPayBasis(pendingSavedSalary.payBasis);
  setDependents(pendingSavedSalary.dependents);
  setChildren(pendingSavedSalary.children);
  setNonTaxableAmount(pendingSavedSalary.nonTaxableAmount);
  setInputOrigin("saved_salary");
  setShowResult(false);
  setCalculatedSnapshot(null);
  setPendingSavedSalary(null);
  setSavedSalaryNotice("저장 조건을 불러왔습니다. 입력값을 확인한 뒤 ‘결과 확인하기’를 눌러 현재 기준으로 계산해 주세요. 대시보드의 기존 결과는 저장하기를 누르기 전까지 유지됩니다.");
 };

 // 홈 첫 화면의 막대에서 고른 연봉을 이어받는다(직장인·연봉 기준)
 useEffect(() => onPickSalary((manwon) => {
 setSalaryInput(formatNumber(manwon * 10_000));
 setIncomeType("regular");
 setPayBasis("annual");
 setInputOrigin("user");
 }), []);

 // Save to Local Storage - DEBOUNCED to prevent constant write/re-render cycles
 useEffect(() => {
 const timer = setTimeout(() => {
 const dataToSave = {
 salaryInput,
 incomeType,
 payBasis,
 dependents,
 children,
 nonTaxableAmount,
 };
 try {
 localStorage.setItem("moneysalary-user-input", JSON.stringify(dataToSave));
 } catch {
 // 프라이버시 모드·용량 초과 등 저장 실패는 무시 (계산 기능과 무관)
 }
 }, 1000); // 1 second debounce
 return () => clearTimeout(timer);
 }, [salaryInput, incomeType, payBasis, dependents, children, nonTaxableAmount]);

 // 프리랜서/알바 입력은 월 소득(freelancerCalculator 기준) — 연 환산해야
 // NextActions(DSR 한도)·티어카드·공유 문구가 연봉으로 올바르게 표시된다
 const payInputFor = (amount: number): HomePayInput => {
 let annual = incomeType === "regular" && payBasis === "annual" ? amount : amount * 12;
 if (incomeType === "regular" && severanceType === "included" && annual > 0) annual = (annual / 13) * 12;
 return { incomeType, annualSalary: annual, monthlyIncome: amount, nonTaxableMonthly: parseNumber(nonTaxableAmount), dependents, children };
 };
 const amount = parseNumber(salaryInput);
 const annualBasis = incomeType === "regular" && payBasis === "annual";
 const payInput = payInputFor(amount);
 const { annualSalary } = payInput;
 // 치는 동안 고리와 제목 옆 금액이 따라온다. 결과 카드는 "결과 확인하기"를 눌러야 바뀐다
 const pay = homePay(payInput);
 const netInWords = formatManwonKorean(Math.round(pay.monthlyNet / 10_000));

 // Snapshot stays local: editing inputs must not count an old visible result as success.
 const snapshotOf = (salary: string) => JSON.stringify([salary, incomeType, payBasis, severanceType, nonTaxableAmount, dependents, children]);
 const inputSnapshot = snapshotOf(salaryInput);
 const [calculatedSnapshot, setCalculatedSnapshot] = useState<string | null>(null);
 // '결과 확인하기'를 눌렀는데 입력이 무효인 경우 — 종전에는 아무 반응이 없었다(안내문이 결과 뒤 비교기 블록 안에만 있어
 // 유효한 입력에서만 렌더되는 도달 불가 코드였음, 2026-09-11 감사). 클릭 이후에만 버튼 아래에 사유를 표시한다.
 const [invalidAttempt, setInvalidAttempt] = useState(false);
 const [invalidSubmission, setInvalidSubmission] = useState(0);
 const sharePayload = validateSalarySharePayload(incomeType === "regular"
 ? { v: 1, taxYear: 2026, incomeType, annualSalary, nonTaxableAmount: parseNumber(nonTaxableAmount), dependents, children }
 : { v: 1, taxYear: 2026, incomeType, monthlyIncome: parseNumber(salaryInput) });
 const inputsValid = isValidCalculationNumber(salaryInput, Number.MIN_VALUE) && Boolean(sharePayload) &&
 (incomeType !== "regular" || isValidCalculationNumber(nonTaxableAmount, 0));
 const currentResult = isCurrentSalaryResult({ showResult, isCalculating: false, inputsValid, calculatedSnapshot, inputSnapshot, result });
 const offerConditions = { annualGross: annualSalary, nonTaxableMonthly: parseNumber(nonTaxableAmount), dependents, children };
 const canHandoffOffer = canHandoffCurrentSalaryResult({ pathname, incomeType, severanceType,
 showResult, isCalculating: false, inputsValid, calculatedSnapshot, inputSnapshot, result, conditions: offerConditions });
 const handleOfferHandoff = () => {
 if (!canHandoffOffer) return;
 setOfferHandoffError(false);
 try {
 if (writeOfferComparisonHandoff(offerConditions, window.sessionStorage)) {
 router.push("/calc/offer-compare");
 return;
 }
 } catch { /* Accessing sessionStorage itself can fail in restricted browsers. */ }
 setOfferHandoffError(true);
 };
 const measurement = useCalculatorMeasurement({
 calcType: "salary",
 valid: currentResult,
 resultKey: result,
 });

 const salaryAmountInvalid = !isValidCalculationNumber(salaryInput, Number.MIN_VALUE) || !validateSalarySharePayload(incomeType === "regular"
 ? { v: 1, taxYear: 2026, incomeType, annualSalary, nonTaxableAmount: 0, dependents: 1, children: 0 }
 : { v: 1, taxYear: 2026, incomeType, monthlyIncome: parseNumber(salaryInput) });
 const nonTaxableInvalid = incomeType === "regular" && (!isValidCalculationNumber(nonTaxableAmount, 0) || parseNumber(nonTaxableAmount) > annualSalary / 12);
 /** 이보다 적은 연봉·월급은 만원 단위로 적은 것으로 보고 되묻는다 */
 const leastLikely = annualBasis ? 10_000_000 : 500_000;
 const meantAmount = likelyManwon(amount, leastLikely);
 const invalidReason = salaryAmountInvalid
 ? "소득 금액을 0보다 크게 입력해 주세요 (연 환산 1조 원 이하)."
 // "5000" 이라고 적으면 5,000원이 된다 — 비과세 이야기를 꺼내기 전에 단위부터 짚어 준다
 : meantAmount
 ? `지금은 ${formatNumber(amount)}원으로 적혀 있습니다. ${formatManwonKorean(meantAmount / 10_000)}이라면 금액 칸 위의 ‘바꾸기’를 눌러 주세요.`
 : incomeType === "regular" && parseNumber(nonTaxableAmount) > annualSalary / 12
 ? "월 비과세액이 세전 월급보다 클 수 없습니다. 비과세액을 줄여 주세요."
 : incomeType === "regular" && children > dependents - 1
 ? "자녀 수는 본인을 뺀 부양가족 수를 넘을 수 없습니다. 부양가족 수를 먼저 늘려 주세요."
 : "양수 소득(연 환산 1조 원 이하)을 입력해 주세요. 직장인은 월 비과세가 세전 월급 이하여야 하며, 공제 대상 자녀를 본인 포함 부양가족 수에도 포함해 주세요.";
 const handleCalculateClick = () => {
 if (!inputsValid) {
 setInvalidAttempt(true);
 // Replace only the alert on an explicit retry; the same boolean/text would leave its DOM unchanged.
 setInvalidSubmission((submission) => submission + 1);
 return;
 }
 setInvalidAttempt(false);
 setCalculatedSnapshot(inputSnapshot);
 setResult(pay);
 setMungMood(moodOf(payInput, pay));
 setShowResult(true);
 setResultRequest((request) => request + 1);
 };
 // "연봉 100만원 오르면" — 한 단계 올린 값을 넣는다. 지금 결과가 떠 있으면 그 결과도 같은 순간에 새 값이 된다
 // (한 번에 바꿔야 결과 아래 칸이 사라졌다 나타나지 않는다).
 const raiseWon = annualBasis ? 1_000_000 : 100_000;
 const raisedInput = payInputFor(amount + raiseWon);
 const raisedPay = homePay(raisedInput);
 const raiseLabel = annualBasis ? "연봉 100만원" : incomeType === "regular" ? "월급 10만원" : "월 소득 10만원";
 const handleRaise = () => {
 const next = formatNumber(amount + raiseWon);
 if (currentResult) {
 setCalculatedSnapshot(snapshotOf(next));
 setResult(raisedPay);
 setMungMood(moodOf(raisedInput, raisedPay));
 }
 setSalaryInput(next);
 setInputOrigin("user");
 };

 // 연봉 ↔ 월급, 직장인 ↔ 프리랜서·알바: 칸의 뜻이 한 해에서 한 달로 바뀌면 금액도 바꾼다(종전에는 "월급 5,000만원"이 됐다).
 // 바로 되돌아오면 반올림하지 않은 처음 금액을 되살린다.
 const converted = useRef<{ from: number; to: number } | null>(null);
 const switchIncome = (nextType: IncomeType, nextBasis: PayBasis) => {
 const toAnnual = nextType === "regular" && nextBasis === "annual";
 if (toAnnual !== annualBasis && amount > 0) {
 const back = converted.current?.to === amount ? converted.current.from : toAnnual ? toAnnualPay(amount) : toMonthlyPay(amount);
 converted.current = { from: amount, to: back };
 setSalaryInput(formatNumber(back));
 }
 setIncomeType(nextType);
 setPayBasis(nextBasis);
 setInputOrigin("user");
 };
 // 자녀는 부양가족 안에 든다 — 한쪽을 바꾸면 모자란 쪽을 함께 맞춘다(종전에는 결과 단추를 눌러야 틀렸다고 알려 줬다)
 const changeDependents = (next: number) => { setDependents(next); setChildren(Math.min(children, next - 1)); setInputOrigin("user"); };
 const changeChildren = (next: number) => { setChildren(next); setDependents(Math.max(dependents, next + 1)); setInputOrigin("user"); };

 const focusedRequest = useRef(0);
 useEffect(() => {
 if (!currentResult || resultRequest === focusedRequest.current) return;
 focusedRequest.current = resultRequest;
 focusCalculationResult(resultRegionRef.current?.querySelector<HTMLElement>("[data-salary-result-summary]") ?? null);
 }, [currentResult, resultRequest]);

 const handleSaveData = () => {
 if (!currentResult) {
 alert("입력값이 바뀌었거나 올바르지 않습니다. 다시 계산한 뒤 저장해 주세요.");
 return;
 }
 if (incomeType !== "regular") {
 alert("정규직 소득만 대시보드에 저장할 수 있습니다.");
 return;
 }
 try {
 const existingDataJSON = localStorage.getItem(FINANCIAL_DATA_KEY);
 const savedAt = new Date().toISOString();
 const existingData: unknown = existingDataJSON
 ? JSON.parse(existingDataJSON)
 : { lastUpdated: savedAt };
 const salaryDataToStore: StoredSalaryData = {
 annualSalary,
 monthlyNet: result.monthlyNet,
 payBasis,
 severanceType,
 nonTaxableAmount: parseNumber(nonTaxableAmount),
 dependents,
 children,
 savedAt,
 calculationBasisVersion: CURRENT_SALARY_BASIS_VERSION,
 incomeType: "regular",
 inputOrigin,
 };
 const updatedData = mergeSalarySnapshot(existingData, salaryDataToStore, savedAt);
 const savedJSON = JSON.stringify(updatedData);
 localStorage.setItem(FINANCIAL_DATA_KEY, savedJSON);
 if (localStorage.getItem(FINANCIAL_DATA_KEY) !== savedJSON) throw new Error("Storage verification failed");
 if (inputOrigin === "saved_salary") trackSavedSalaryRecalculate("saved");
 alert("연봉 정보가 대시보드에 저장되었습니다!");
 router.push("/dashboard");
 } catch {
 alert("저장 완료를 확인하지 못했습니다. 브라우저 저장소 설정과 대시보드의 기존 결과를 확인해 주세요.");
 }
 };

 // 결과 문구만 명시 승인 후 공유한다. 새 링크·원격 OG URL에는 개인 입력을 넣지 않는다.
 const shareMeta = useMemo(() => {
 const netManwon = Math.round(result.monthlyNet / 10000).toLocaleString("ko-KR");
 const annualManwon = Math.round(annualSalary / 10000).toLocaleString("ko-KR");
 return {
 title: `${incomeType === "regular" ? "연봉" : "월 소득의 연 환산"} ${annualManwon}만원 · 월 수령 추정 ${netManwon}만원`,
 description: incomeType === "freelancer" ? "월 사업소득 2.2% 원천징수 추정입니다. 최종 종합소득세와 다릅니다." : `${CURRENT_RATES_YEAR}년 계산 모델의 추정액입니다. 실제 급여명세서·최종 세액과 다를 수 있습니다.`,
 };
 }, [annualSalary, result.monthlyNet, incomeType]);

 const [activeSheet, setActiveSheet] = useState<"dependents" | "children" | "nonTaxable" | null>(null);
 useRest(questionRef);

 return (
 <div className="w-full space-y-6">
 {pendingSavedSalary && (
 <section aria-label="저장한 급여 조건 확인" className="rounded-2xl border border-primary/20 bg-white p-5 space-y-3">
  <h2 className="text-lg font-bold text-navy">이 저장 조건을 다시 계산할까요?</h2>
  <p className="text-sm text-muted-blue">직장인 · 퇴직금 별도 · 세전 연봉 {formatNumber(pendingSavedSalary.annualSalary)}원 · 월 비과세 {formatNumber(Number(pendingSavedSalary.nonTaxableAmount))}원 · 본인 포함 부양가족 {pendingSavedSalary.dependents}명 · 공제 대상 자녀 {pendingSavedSalary.children}명</p>
  {pendingSavedSalary.incomeTypeUnknown && <p className="text-sm text-muted-blue">이전 기록에는 소득 유형이 없습니다. 직장인 급여 조건이 맞는지 확인한 뒤 불러와 주세요.</p>}
  <p className="text-sm text-muted-blue">{CURRENT_RATES_YEAR}년 요율({CURRENT_RATES_AS_OF} 반영)로 계산할 조건입니다. 불러오기는 입력만 바꾸며 기존 저장 결과를 덮어쓰지 않습니다.</p>
  <div className="flex flex-wrap gap-3">
   <button type="button" onClick={applySavedSalary} className="min-h-11 rounded-xl bg-primary px-4 py-2 text-sm font-bold text-white">직장인 조건 확인 후 불러오기</button>
   <button type="button" onClick={() => setPendingSavedSalary(null)} className="min-h-11 rounded-xl border border-canvas px-4 py-2 text-sm font-semibold text-navy">불러오지 않기</button>
  </div>
 </section>
 )}
 {savedSalaryNotice && <p role="status" className="rounded-xl border border-canvas bg-white p-4 text-sm text-muted-blue">{savedSalaryNotice}</p>}

 {/* ── Row 1: 입력 + 실수령 결과 나란히 ──────────────────────── */}
 <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">

 {/* 왼쪽: 입력 패널 */}
 <div {...measurement.inputProps} data-ms-live="" className="bg-white rounded-3xl border border-canvas shadow-sm p-6 space-y-5">
 <div ref={questionRef} className="ms-big-wrap flex items-end justify-between gap-2">
 <div className="min-w-0">
 <div className="flex items-center gap-2 mb-1.5">
 <span className="bg-canvas text-primary text-xs font-bold px-3 py-1 rounded-full">{CURRENT_RATES_YEAR} 세법 적용</span>
 <Sparkles size={14} className="text-primary" />
 </div>
 <h2 className="whitespace-nowrap text-xl font-black text-navy tracking-tight">얼마나 받으시나요?</h2>
 </div>
 {/* 치거나 끄는 동안 바로 옆에서 답한다 — 고리가 아래에 있어 화면 밖일 때가 많은 폭에서만. 화면 읽기 도구에는 막대가 같은 금액을 읽어 준다. */}
 {inputsValid && (
 <p aria-hidden="true" className="shrink-0 whitespace-nowrap text-right lg:hidden">
 <span className="block text-xs font-medium text-faint-blue">한 달에 약</span>
 <Reels text={netInWords} className={cn("font-black tracking-tight text-link", netInWords.length > 7 ? "text-sm pay-min-344px-text-base" : netInWords.length > 5 ? "text-base min-[360px]:text-xl pay-min-390px-text-2xl" : "text-base pay-min-344px-text-xl")} />
 </p>
 )}
 </div>

 <MoneyInput
 label={incomeType === "regular" ? (payBasis === "annual" ? "계약 연봉" : "세전 월급") : "월 지급 총액"}
 value={salaryInput}
 onValueChange={(value) => { setSalaryInput(value); setInputOrigin("user"); }}
 scale={annualBasis ? ANNUAL_SCALE : MONTHLY_SCALE}
 steps={annualBasis ? undefined : MONTHLY_STEPS}
 sliderHint={inputsValid ? `한 달에 약 ${netInWords}` : undefined}
 note={inputOrigin === "saved_input" ? "지난번 입력" : undefined}
 leastLikely={leastLikely}
 onEnter={handleCalculateClick}
 aria-invalid={invalidAttempt && salaryAmountInvalid}
 aria-describedby={invalidAttempt && salaryAmountInvalid ? "salary-invalid-hint" : undefined}
 />

 {/* 직장인/프리랜서/알바 탭 */}
 <div className="p-0.5 bg-canvas-dark rounded-2xl flex">
 {(["regular", "freelancer", "part_time"] as const).map((type) => (
 <button
 key={type}
 type="button"
 aria-pressed={incomeType === type}
 onClick={() => switchIncome(type, payBasis)}
 className={cn(
 "min-h-11 flex-1 rounded-[0.875rem] text-sm font-bold transition-colors",
 incomeType === type ? "bg-white text-navy shadow-sm" : "text-faint-blue hover:text-muted-blue"
 )}
 >
 {type === "regular" ? "직장인" : type === "freelancer" ? "프리랜서" : "알바"}
 </button>
 ))}
 </div>

 {incomeType === "regular" && (
 <>
 <div className="ms-big-one grid grid-cols-2 gap-2">
 <div role="group" aria-label="급여 기준" className="flex h-[46px] rounded-xl bg-canvas-dark p-px">
 {(["annual", "monthly"] as const).map((basis) => (
 <button
 key={basis}
 type="button"
 aria-pressed={payBasis === basis}
 onClick={() => switchIncome("regular", basis)}
 className={cn(
 "min-h-11 flex-1 rounded-[0.6875rem] text-sm font-bold transition-colors",
 payBasis === basis ? "bg-white text-navy shadow-sm" : "text-faint-blue hover:text-muted-blue"
 )}
 >
 {basis === "annual" ? "연봉" : "월급"}
 </button>
 ))}
 </div>
 <button
 type="button"
 onClick={() => setActiveSheet("nonTaxable")}
 className="flex h-[46px] items-center justify-center gap-1.5 whitespace-nowrap bg-canvas border border-canvas rounded-xl text-sm font-bold text-muted-blue hover:border-primary hover:text-primary transition-colors"
 >
 <Zap size={15} className="text-primary max-[389px]:hidden" aria-hidden="true" />
 비과세 {formatNumber(parseNumber(nonTaxableAmount))}
 </button>
 </div>

 <div className="divide-y divide-border bg-canvas rounded-2xl px-4">
 <StepRow label="부양가족 수 (본인 포함)" name="부양가족 수" value={dependents} min={1} max={10} onChange={changeDependents} />
 <StepRow label="8세~20세 자녀" name="8세~20세 자녀 수" value={children} min={0} max={9} onChange={changeChildren} />
 </div>
 </>
 )}

 <button
 type="button"
 onClick={handleCalculateClick}
 aria-describedby={invalidAttempt && !inputsValid ? "salary-invalid-hint" : undefined}
 className="w-full py-3.5 bg-primary rounded-2xl text-base font-black hover:bg-primary/90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-md"
 >
 <Zap size={18} className="text-white" />
 <span className="text-white">결과 확인하기</span>
 </button>
 {invalidAttempt && !inputsValid && (
 <p key={invalidSubmission} id="salary-invalid-hint" role="alert" data-ms-enter="shake" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 dark:bg-red-950/40 dark:text-red-300">{invalidReason}</p>
 )}
 </div>

 {/* 오른쪽: 실수령액 결과. 누르기 전 고리 칸은 데스크톱에서 왼쪽 상자 높이만큼 채운다 */}
 <div className={showResult ? undefined : "lg:self-stretch"}>
 {!showResult ? (
 <PayPreview pay={pay} raiseLabel={raiseLabel} monthlyGain={raisedPay.monthlyNet - pay.monthlyNet} onRaise={handleRaise}
 invalidReason={inputsValid ? undefined : amount > 0 ? invalidReason : "금액을 넣으면 한 달에 얼마를 받는지 바로 보여 드려요."} />
 ) : (
 // [&>.ad-slot-result+*]:!mt-8 — 결과 광고(ResultAd) 바로 다음 형제만 광고 아래 32px(RL-37 C1: 2026-10-06 운영자 승인 C1 실측 추가,
 // 2026-11-13 재확인 B7, 광고 아래만). space-y-4(특이도 0,3,0)가 형제의 mt-8 을 16px 로 덮어 광고 바깥 여백 24px 와 병합돼
 // 다음 형제가 24px 에 붙었다(/calc/2026-year·홈). 다음 형제가 무엇이든(비교기 가져오기·월급 시계 카드) 같은 규칙이라 광고 위·광고 자체는 그대로.
 <div
 id="calculation-result"
 ref={resultRegionRef}
 className="space-y-4 [&>.ad-slot-result+*]:!mt-8"
 >
 {/* 마스코트 + 결과 카드 */}
 <div ref={measurement.resultRef} className="relative pt-10">
 <div data-ms-enter="pop" className="absolute top-0 right-5 z-20">
 <MungMascot mood={mungMood} />
 </div>
 {/* 이전 결과 안내는 카드 제목 자리에서 글자만 바꾼다(stale). 카드 위에 안내문을 따로 두면 입력을 고칠 때마다
 결과 광고 두 개(카드 안 InArticleAd, 아래 ResultAd)가 그 높이만큼 오르내렸다(IVT-03, 2026-11-01 승인 B07).
 카드 위로 되돌리지 말 것. */}
 <SalaryResultCard
 monthlyNet={result.monthlyNet}
 totalDeduction={result.totalDeduction}
 breakdown={{
 pension: result.pension,
 health: result.health,
 longTermCare: result.longTermCare,
 employment: result.employment,
 incomeTax: result.incomeTax,
 localTax: result.localTax,
 }}
 stale={!currentResult}
 raise={currentResult ? { label: raiseLabel, monthlyGain: raisedPay.monthlyNet - pay.monthlyNet, onRaise: handleRaise } : undefined}
 />
 </div>

 {/* 다음 액션 3 CTA — 결과 컨텍스트 인식형 */}
 <NextActions annualSalary={currentResult ? annualSalary : undefined} category="salary" incomeType={incomeType} />

 {/* 결과 직하 광고 — CTR 최고 구간 */}
 <ResultAd />

 {/* 비교기 가져오기 — 광고 아래(2026-09-26 승인 5번 A04·ADS-02). 입력을 고치면 사라졌다 재계산하면 다시 나타나는
 블록이라 광고 위에 두면 결과 광고가 약 130px 오르내리고 주 버튼이 광고 바로 위에 붙는다. 광고 위로 되돌리지 말 것. */}
 {canHandoffOffer && (
 <div className="rounded-2xl border border-canvas bg-white p-4">
 <button type="button" onClick={handleOfferHandoff} className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-white hover:bg-primary/90">
 현재 조건을 비교기에 가져오기 <ArrowRight size={16} aria-hidden="true" />
 </button>
 <p className="mt-2 text-xs text-faint-blue">현재 연봉·비과세·가족 조건을 같은 탭에서 한 번 전달합니다. 비교기에서 확인 후 적용할 수 있어요.</p>
 {offerHandoffError && <p role="alert" className="mt-2 text-sm text-red-700">브라우저에서 조건을 전달하지 못했습니다. <Link href="/calc/offer-compare" className="underline">비교기에 직접 입력하기</Link></p>}
 </div>
 )}

 <Link href="/work-clock" data-msy-module="salary-work-clock" className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5 text-foreground no-underline hover:border-electric/50">
 <span><span className="block font-semibold">이 월급, 오늘은 얼마나 벌었을까?</span><span className="mt-1 block text-sm text-muted-foreground">실시간 월급 시계에서 출퇴근과 휴식을 기록해 보세요.</span></span>
 <ArrowRight size={20} className="shrink-0 text-electric" aria-hidden="true" />
 </Link>

 {/* 관련 계산기 cross-link — 위 NextActions(salary 3종)와 같은 대상은 빼고 채움(4개 유지, S2-3) */}
 <RelatedCalculators currentPath="/" title="이런 계산기도 함께 보세요" exclude={nextActionHrefs("salary", undefined, incomeType)} />

 {/* 공유/저장 */}
 <div className="bg-white border border-canvas rounded-2xl p-4 flex flex-col items-center gap-3">
 <p className="text-sm font-bold text-muted-blue">결과 공유하기</p>
 {currentResult ? <ResultSharePanel
 resultKey={inputSnapshot}
 pageUrl="https://www.moneysalary.com/"
 pageTitle={`${CURRENT_RATES_YEAR} 연봉 실수령액 계산기 | 머니샐러리`}
 pageDescription="소득 조건을 직접 입력해 월 수령액을 계산해 보세요."
 previewDescription="아래 문구의 연봉 또는 연 환산 소득과 월 수령 추정액을 공개해도 되는지 확인해 주세요. 함께 보내는 링크와 링크 미리보기 이미지에는 개인 입력을 넣지 않으며, 받은 사람이 입력 조건을 복원할 수 없습니다."
 url="https://www.moneysalary.com/"
 title={shareMeta.title}
 description={shareMeta.description}
 contentType="salary_result"
 /> : <p role="status" className="text-sm text-muted-blue">현재 입력으로 다시 계산하면 결과 공유와 저장을 이용할 수 있습니다.</p>}
 <button onClick={handleSaveData} disabled={!currentResult || incomeType !== "regular"} className="w-full py-3 bg-white border border-canvas rounded-2xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-canvas active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
 <CheckCircle size={16} className="text-navy" />
 <span className="text-navy">대시보드에 저장하기</span>
 </button>
 <p className="text-xs text-faint-blue">정규직의 현재 계산만 이 브라우저에 저장합니다. 입력하지 않은 지출은 미입력으로 저장됩니다.</p>
 {/* 공유(비교 심리) 맥락과 이어지는 다음 행동 */}
 <Link
 href="/company/compare"
 className="inline-flex items-center gap-1 text-xs font-bold text-electric hover:underline"
 >
 친구 회사 연봉은? 두 회사 비교하기
 <ArrowRight size={12} aria-hidden />
 </Link>
 </div>
 </div>
 )}
 </div>
 </div>

 {/* ── Row 2+3: 보조 패널 (결과 있을 때만) ────────────────────── */}
 {currentResult && (
 <div className="space-y-5">
 {/* Row 2: 티어 카드(왼) + 자산 성장 시뮬레이션(오) */}
 <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
 {/* 연봉 티어 카드 */}
 <div className="bg-white rounded-3xl border border-canvas shadow-sm p-5">
 <SalaryTierCard annualSalary={annualSalary} />
 {/* 티어 확인 직후 — 상위 % 심리를 회사 DB·순위로 연결 */}
 <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
 <Link
 href="/salary-db/ranking"
 className="inline-flex items-center gap-1 text-xs font-bold text-electric hover:underline"
 >
 이 티어 연봉 주는 회사 보기
 <ArrowRight size={12} aria-hidden />
 </Link>
 <Link
 href="/fun/salary-rank"
 className="inline-flex items-center gap-1 text-xs font-bold text-electric hover:underline"
 >
 또래 중 내 연봉 순위는?
 <ArrowRight size={12} aria-hidden />
 </Link>
 </div>
 </div>

 {/* 자산 성장 시뮬레이션 */}
 <div className="bg-white rounded-3xl border border-canvas shadow-sm p-5">
 <p className="text-sm font-black text-navy mb-4 flex items-center gap-2">
 <span className="w-1.5 h-4 bg-primary rounded-full inline-block" />
 자산 성장 시뮬레이션
 </p>
 <WealthChart monthlyNetSalary={result.monthlyNet} />
 </div>
 </div>

 {/* Row 3: 월급 상세 분석 — 전체 너비 */}
 <div className="bg-white rounded-3xl border border-canvas shadow-sm p-6">
 <p className="text-sm font-black text-navy mb-4 flex items-center gap-2">
 <span className="w-1.5 h-4 bg-primary rounded-full inline-block" />
 월급 상세 분석
 </p>
 <DetailedAnalysis
 annualSalary={annualSalary}
 result={result}
 monthlyExpenses={parseNumber(monthlyExpenses)}
 />
 </div>
 </div>
 )}

 {/* Bottom Sheet: 비과세 설정 */}
 <BottomSheet isOpen={activeSheet === "nonTaxable"} onClose={() => setActiveSheet(null)} title="비과세액 설정">
 <div className="p-8 space-y-6">
 <MoneyInput label="월 비과세액" value={nonTaxableAmount} presets={NON_TAXABLE_PRESETS} leastLikely={50_000} onEnter={() => setActiveSheet(null)} onValueChange={(value) => { setNonTaxableAmount(value); setInputOrigin("user"); }} aria-invalid={nonTaxableInvalid} aria-describedby={nonTaxableInvalid ? "salary-nontaxable-hint" : undefined} />
 {nonTaxableInvalid && <p id="salary-nontaxable-hint" role="status" className="ms-status-error rounded-xl p-3 text-sm">월 비과세액은 0 이상이며 세전 월급 이하여야 합니다.</p>}
 <button onClick={() => setActiveSheet(null)} className="w-full py-4 bg-primary font-black rounded-2xl flex items-center justify-center">
 <span className="text-white">저장 후 닫기</span>
 </button>
 </div>
 </BottomSheet>
 </div>
 );
}
