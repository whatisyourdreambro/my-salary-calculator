// src/app/mbti-salary/page.tsx
"use client";

import { useState, useRef, useEffect, type CSSProperties, type ElementType } from "react";
import dynamic from "next/dynamic";
import { questions, getResultType, SalaryMBTIType } from "@/lib/salaryMBTI";
import PageFooterAds from "@/components/PageFooterAds";
import ToolExplainerSection from "@/components/ToolExplainerSection";
import { GuideMidAd } from "@/components/AdPlacement";
import Link from "@/components/AppLink";
import Cheer from "@/components/play/Cheer";
import KeepPlace from "@/components/play/KeepPlace";
import Mark from "@/components/play/Mark";
import Trail from "@/components/play/Trail";
import styles from "@/components/play/play.module.css";
import {
 ArrowLeft,
 Download,
 RefreshCw,
 ArrowRight,
 BarChart2,
 BrainCircuit,
 Target,
} from "lucide-react";
import ResultSharePanel from "@/components/ResultSharePanel";
import { normalizeShareImageText } from "@/lib/shareImage";
import "./mbti-salary.css";

// 인생 연봉 그래프 차트(recharts)는 지연 로드 — recharts가 무거워 First Load 에서 제외.
const MbtiSalaryChart = dynamic(() => import("@/components/charts/MbtiSalaryChart"), {
 ssr: false,
 loading: () => <div className="h-full w-full animate-pulse rounded-xl bg-canvas-100" />,
});

export default function MbtiSalaryPage() {
 const [step, setStep] = useState<"intro" | "quiz" | "loading" | "result">(
 "intro"
 );
 const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
 const [answers, setAnswers] = useState<string[]>([]);
 const [back, setBack] = useState(false);
 const [result, setResult] = useState<SalaryMBTIType | null>(null);
 const resultRef = useRef<HTMLDivElement>(null);
 const resultTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

 // 결과를 준비하는 중에 다른 화면으로 가면 남은 타이머를 지운다
 useEffect(() => () => clearTimeout(resultTimer.current), []);

 const handleStart = () => {
 setStep("quiz");
 };

 const handleAnswer = (answer: string) => {
 // 앞 질문으로 돌아가 바꾼 답은 그 자리에 다시 적는다
 const newAnswers = Object.assign([...answers], { [currentQuestionIndex]: answer });
 setAnswers(newAnswers);
 setBack(false);

 if (currentQuestionIndex < questions.length - 1) {
 setCurrentQuestionIndex(currentQuestionIndex + 1);
 } else {
 setStep("loading");
 resultTimer.current = setTimeout(() => {
 const resultType = getResultType(newAnswers);
 setResult(resultType);
 setStep("result");
 }, 1100); // 그래프 한 줄이 그어지는 동안
 }
 };

 const goBack = () => {
 setBack(true);
 setCurrentQuestionIndex(currentQuestionIndex - 1);
 };

 const handleReset = () => {
 setCurrentQuestionIndex(0);
 setAnswers([]);
 setResult(null);
 setStep("intro");
 };

 // 이미지 저장과 공유가 같은 그림을 쓴다
 const renderResultCanvas = async (): Promise<HTMLCanvasElement | null> => {
 if (!resultRef.current) return null;
 const { default: html2canvas } = await import("@/lib/captureElement");
 return html2canvas(resultRef.current, {
 backgroundColor: null, // 투명 배경 유지
 scale: 2, // 고해상도 이미지 생성
 onclone: (_document, element) => normalizeShareImageText(element, "#0145F2"),
 });
 };

 const captureResultImage = async (): Promise<Blob | null> => {
 const canvas = await renderResultCanvas();
 if (!canvas) return null;
 return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
 };

 const handleDownload = async () => {
 try {
 const canvas = await renderResultCanvas();
 if (!canvas) return;
 const link = document.createElement("a");
 link.download = `내 인생 연봉 그래프_${result?.title}_Moneysalary.png`;
 link.href = canvas.toDataURL("image/png");
 link.click();
 } catch (error) {
 console.error("mbti-salary image save failed", error);
 window.alert("이미지를 만들지 못했습니다. 잠시 뒤 다시 누르거나 화면을 캡처해 주세요.");
 }
 };

 // 아이콘과 스텝을 매핑하여 동적으로 렌더링
 const iconMap: { [key: number]: ElementType } = {
 1: Target,
 2: BrainCircuit,
 3: BarChart2,
 };

 return (
 <main className="w-full min-h-screen bg-background text-foreground overflow-hidden relative">
 {/* pt-20: 결과 카드의 첫 줄이 고정된 머리(68px) 뒤로 들어가지 않게. 늘어난 만큼 그래프를 낮춰 아래 광고는 그대로다 */}
 <div className="relative z-10 flex items-center justify-center min-h-screen p-4 pt-20">
 {step === "intro" && (
 <div className="text-center">
 <h1 className="text-4xl sm:text-6xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary mbti-3d7ff5">
 당신의 부(富)는
 <br />
 어떤 모습일까요?
 </h1>
 <p className="mt-6 max-w-2xl mx-auto text-lg sm:text-xl text-muted-foreground">
 5가지 질문에 답하고, 재미로 보는 캐릭터와
 <br />
 가상의 인생 연봉 그래프를 확인해보세요.
 </p>
 <button
 onClick={handleStart}
 type="button"
 className="mt-10 rounded-full bg-electric px-12 py-4 text-lg font-bold text-white shadow-lg mbti-shadow-blue-500-30 transition-transform hover:scale-105 active:scale-95"
 >
 운명 확인하기
 </button>
 </div>
 )}

 {step === "quiz" && (
 <div key={currentQuestionIndex} className={`w-full max-w-2xl rounded-2xl border border-canvas bg-card/80 p-6 shadow-2xl sm:p-10 ${back ? styles.prev : styles.next}`}>
 <KeepPlace on />
 <p className="mb-2 text-sm font-bold text-electric">질문 {currentQuestionIndex + 1} / {questions.length}</p>
 <Trail step={currentQuestionIndex} total={questions.length} />
 <h2 className="mb-7 mt-8 min-h-16 break-keep text-2xl font-bold sm:text-3xl">
 {questions[currentQuestionIndex].question}
 </h2>
 <div className="space-y-3">
 {questions[currentQuestionIndex].options.map((option, index) => (
 <button
 key={index}
 type="button"
 aria-pressed={answers[currentQuestionIndex] === option.type}
 // 빠르게 두 번 누른 두 번째 클릭이 아직 읽지 않은 다음 질문의 답이 되지 않게 한다
 onClick={(event) => {
 if (event.detail <= 1) handleAnswer(option.type);
 }}
 className={styles.choice}
 style={{ "--i": index } as CSSProperties}
 >
 {option.text}
 <Mark />
 </button>
 ))}
 </div>
 {currentQuestionIndex > 0 && (
 <button type="button" onClick={goBack} className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-muted-foreground">
 <ArrowLeft aria-hidden size={16} /> 앞 질문으로
 </button>
 )}
 </div>
 )}

 {step === "loading" && (
 <div role="status" className="text-center">
 <svg aria-hidden="true" viewBox="0 0 240 110" className={`mx-auto w-60 text-electric ${styles.line}`}>
 <path d="M6 104h228" className="mbti-canvas-200" /><path pathLength="100" d="M8 96c40-4 52-10 78-28s38-8 62-30 44-26 84-32" />
 </svg>
 <h2 className="mt-6 text-2xl font-bold">
 재미용 캐릭터 결과를 준비하는 중...
 </h2>
 <p className="mt-1 text-muted-blue ">
 운명의 그래프가 그려지고 있습니다.
 </p>
 </div>
 )}

 {step === "result" && result && (
 // 이 상자는 아래 GuideMidAd 를 감싼다 — 광고가 투명하거나 밀린 상자 안에서 열리지 않게 등장 효과를 두지 않는다
 <div className="w-full max-w-4xl">
 <KeepPlace on />
 {/* [바이럴 핵심] 공유/저장될 결과 리포트 영역 */}
 <div
 ref={resultRef}
 className={`bg-gray-100 p-8 rounded-2xl shadow-2xl border border-canvas ${styles.reveal}`}
 >
 <p className="text-center font-semibold text-primary">
 캐릭터의 가상 연봉 그래프는...
 </p>
 <h2 className="text-4xl font-bold text-center my-2 bg-clip-text text-transparent bg-gradient-to-r from-primary mbti-3d7ff5">
 {result.title} <span className="text-3xl">{result.icon}</span>
 </h2>
 <span className="relative mx-auto block h-0 w-0"><Cheer after={560} reach={120} /></span>
 <p className="text-center text-muted-foreground max-w-md mx-auto">
 {result.description}
 </p>
 <div className="flex justify-center gap-2 my-4">
 {result.keywords.map((tag) => (
 <span
 key={tag}
 className="bg-canvas-deeper text-xs px-2 py-1 rounded-full"
 >
 {tag}
 </span>
 ))}
 </div>

 {/* 범례 글자색을 카드의 밝은·어두운 테마에 맞춘다 */}
 <div className="h-60 w-full my-3 mbti-recharts-legend-item-t">
 <MbtiSalaryChart data={result.data} />
 </div>

 {/* [가치 증대] 개인 맞춤형 분석 추가 */}
 <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
 <div className="mbti-border-50 p-4 rounded-lg">
 <h4 className="font-bold text-lg text-primary ">
 Financial DNA: 강점
 </h4>
 <p className="text-sm mt-2">{result.dna.strength}</p>
 </div>
 <div className="mbti-border-50 p-4 rounded-lg">
 <h4 className="font-bold text-lg text-electric ">
 Financial DNA: 약점
 </h4>
 <p className="text-sm mt-2">{result.dna.weakness}</p>
 </div>
 </div>
 </div>

 {/* 본문 중간 광고 — 결과 리포트(이미지 캡처 영역 밖)와 성장 플랜 사이,
 하단 PageFooterAds 와는 성장 플랜·버튼 섹션으로 간격 확보 */}
 <GuideMidAd />

 {/* [유입 유도] 개인 맞춤형 성장 플랜 및 내부 링크 강화 */}
 <div className="mt-8">
 <h3 className="text-2xl font-bold text-center mb-6">
 🚀 당신을 위한 성장 플랜
 </h3>
 <div className="space-y-4">
 {result.growthPlan.map((plan) => {
 const Icon =
 iconMap[plan.step as keyof typeof iconMap] || Target;
 return (
 <div
 key={plan.step}
 className="p-4 border border-canvas rounded-xl bg-white/5 hover:bg-canvas-dark transition-colors"
 >
 <div className="flex items-start gap-4">
 <div className="bg-primary/20 text-primary p-3 rounded-full">
 <Icon className="w-6 h-6" />
 </div>
 <div>
 <p className="font-semibold text-faint-blue ">
 STEP {plan.step}
 </p>
 <h4 className="font-bold text-lg mt-1">
 {plan.title}
 </h4>
 <p className="text-sm text-muted-foreground mt-2">
 {plan.description}
 </p>
 <Link
 href={plan.link}
 className="inline-flex items-center gap-2 mt-3 text-sm font-bold text-primary hover:underline"
 >
 {plan.linkText} <ArrowRight size={16} />
 </Link>
 </div>
 </div>
 </div>
 );
 })}
 </div>
 </div>

 <div className="mt-8">
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 <button
 onClick={handleDownload}
 className="w-full py-3 bg-canvas-deeper font-semibold rounded-lg flex items-center justify-center gap-2 hover:opacity-80 transition"
 >
 <Download size={18} />
 이미지 저장
 </button>
 <button
 onClick={handleReset}
 className="w-full py-3 bg-canvas-deeper font-semibold rounded-lg flex items-center justify-center gap-2 hover:opacity-80 transition"
 >
 <RefreshCw size={18} />
 다시하기
 </button>
 </div>
 <ResultSharePanel resultKey={JSON.stringify([answers, result])}
 title={`재미용 캐릭터 '${result.title}'의 가상 연봉 그래프`}
 description="미리 정한 가상 그래프이며 실제 연봉 예측이나 공식 MBTI 검사 결과가 아닙니다."
 getShareImage={captureResultImage}
 className="justify-center mt-4"
 />
 </div>
 </div>
 )}
 </div>
 <PageFooterAds maxWidth="3xl" />
 {/* lens-meta-F10 (2026-11-13): 설명 글은 마지막 광고(PageFooterAds) 아래 */}
 <ToolExplainerSection path="/mbti-salary" />
 </main>
 );
}
