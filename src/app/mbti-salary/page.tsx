// src/app/mbti-salary/page.tsx
"use client";

import { useState, useRef, useEffect, ElementType } from "react";
import dynamic from "next/dynamic";
import { questions, getResultType, SalaryMBTIType } from "@/lib/salaryMBTI";
import PageFooterAds from "@/components/PageFooterAds";
import ToolExplainerSection from "@/components/ToolExplainerSection";
import { GuideMidAd } from "@/components/AdPlacement";
import Link from "@/components/AppLink";
import {
 Download,
 RefreshCw,
 ArrowRight,
 BarChart2,
 BrainCircuit,
 Target,
} from "lucide-react";
import ResultSharePanel from "@/components/ResultSharePanel";
import { normalizeShareImageText } from "@/lib/shareImage";

// 인생 연봉 그래프 차트(recharts)는 지연 로드 — recharts가 무거워 First Load 에서 제외.
const MbtiSalaryChart = dynamic(() => import("@/components/charts/MbtiSalaryChart"), {
 ssr: false,
 loading: () => <div className="h-full w-full animate-pulse rounded-xl bg-canvas-100" />,
});

// 배경의 점 50개. 난수를 쓰면 서버 HTML 과 어긋나고 질문 글자가 찍힐 때마다 점이 흩어지므로 자리를 고정한다.
const BACKGROUND_DOTS = Array.from({ length: 50 }, (_, i) => {
 const size = 1 + (i % 3);
 return {
 width: size,
 height: size,
 top: `${(i * 37 + i * i) % 100}%`,
 left: `${(i * 61) % 100}%`,
 animationDelay: `${i % 5}s`,
 animationDuration: `${2 + (i % 4)}s`,
 };
});

// 질문 글자를 한 자씩 보여 주는 훅. 움직임 줄이기 설정이면 처음부터 전체를 보여 준다.
const useTypingEffect = (text: string, speed = 50) => {
 const [displayedText, setDisplayedText] = useState("");

 useEffect(() => {
 if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
 setDisplayedText(text);
 return;
 }
 setDisplayedText(""); // 텍스트가 바뀔 때마다 초기화
 if (text) {
 let i = 0;
 const intervalId = setInterval(() => {
 if (i >= text.length) {
 clearInterval(intervalId);
 } else {
 i++;
 setDisplayedText(text.slice(0, i));
 }
 }, speed);
 return () => clearInterval(intervalId);
 }
 }, [text, speed]);

 return displayedText;
};

export default function MbtiSalaryPage() {
 const [step, setStep] = useState<"intro" | "quiz" | "loading" | "result">(
 "intro"
 );
 const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
 const [answers, setAnswers] = useState<string[]>([]);
 const [result, setResult] = useState<SalaryMBTIType | null>(null);
 const resultRef = useRef<HTMLDivElement>(null);
 const resultTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

 // 결과를 준비하는 중에 다른 화면으로 가면 남은 타이머를 지운다
 useEffect(() => () => clearTimeout(resultTimer.current), []);

 const displayedQuestion = useTypingEffect(
 step === "quiz" ? questions[currentQuestionIndex].question : ""
 );

 const handleStart = () => {
 setStep("quiz");
 };

 const handleAnswer = (answer: string) => {
 const newAnswers = [...answers, answer];
 setAnswers(newAnswers);

 if (currentQuestionIndex < questions.length - 1) {
 setCurrentQuestionIndex(currentQuestionIndex + 1);
 } else {
 setStep("loading");
 resultTimer.current = setTimeout(() => {
 const resultType = getResultType(newAnswers);
 setResult(resultType);
 setStep("result");
 }, 2000); // 로딩 애니메이션으로 기대감 증폭
 }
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
 {/* [UX 강화] 몰입감을 높이는 동적 배경 애니메이션 */}
 <div className="absolute inset-0 z-0 opacity-10" aria-hidden="true">
 {BACKGROUND_DOTS.map((dot, i) => (
 <div
 key={i}
 className="absolute bg-gray-500 rounded-full animate-pulse"
 style={dot}
 />
 ))}
 <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-t from-background via-transparent to-transparent" />
 <div className="absolute top-1/2 left-1/2 w-[200%] h-[200%] -translate-x-1/2 -translate-y-1/2 bg-gradient-radial from-primary/10 via-transparent to-transparent animate-spin-slow" />
 </div>

 <div className="relative z-10 flex items-center justify-center min-h-screen p-4">
 {step === "intro" && (
 <div className="text-center animate-fade-in-up">
 <h1 className="text-4xl sm:text-6xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-[#3D7FF5] 300">
 당신의 부(富)는
 <br />
 어떤 모습일까요?
 </h1>
 <p className="mt-6 max-w-2xl mx-auto text-lg sm:text-xl text-light-text-secondary 100">
 5가지 질문에 답하고, 재미로 보는 캐릭터와
 <br />
 가상의 인생 연봉 그래프를 확인해보세요.
 </p>
 <button
 onClick={handleStart}
 className="mt-10 px-12 py-4 bg-electric text-white font-bold rounded-full text-lg hover:bg-electric transition-transform transform hover:scale-105 shadow-lg shadow-violet-500/30"
 >
 운명 확인하기
 </button>
 </div>
 )}

 {step === "quiz" && (
 <div className="w-full max-w-2xl bg-card/80 backdrop-blur-md p-6 sm:p-10 rounded-2xl shadow-2xl border border-canvas animate-fade-in-up">
 <div
 role="progressbar"
 aria-label="질문 진행"
 aria-valuemin={0}
 aria-valuemax={questions.length}
 aria-valuenow={currentQuestionIndex + 1}
 className="w-full bg-canvas-deeper rounded-full h-2.5 mb-8"
 >
 <div
 className="bg-gradient-to-r from-primary to-[#3D7FF5] h-2.5 rounded-full transition-all duration-500"
 style={{
 width: `${((currentQuestionIndex + 1) / questions.length) * 100
 }%`,
 }}
 ></div>
 </div>
 <div className="text-center py-4">
 <p className="text-sm font-semibold text-faint-blue ">
 Q{currentQuestionIndex + 1}.
 </p>
 <h2 className="text-2xl sm:text-3xl font-bold my-4 min-h-[3rem] sm:min-h-[4.5rem]">
 <span className="sr-only">{questions[currentQuestionIndex].question}</span>
 <span aria-hidden="true">{displayedQuestion}</span>
 </h2>
 </div>
 <div className="mt-8 space-y-4 max-w-md mx-auto">
 {questions[currentQuestionIndex].options.map((option, index) => (
 <button
 key={index}
 // 빠르게 두 번 누른 두 번째 클릭이 아직 읽지 않은 다음 질문의 답이 되지 않게 한다
 onClick={(event) => {
 if (event.detail <= 1) handleAnswer(option.type);
 }}
 className="w-full text-left p-5 border-2 border-canvas rounded-lg bg-canvas-dark/50 hover:border-primary hover:bg-primary/10 transition-all transform hover:scale-105"
 >
 <p className="text-lg font-semibold">{option.text}</p>
 </button>
 ))}
 </div>
 </div>
 )}

 {step === "loading" && (
 <div role="status" className="text-center animate-fade-in-up">
 <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-primary mx-auto"></div>
 <h2 className="mt-8 text-2xl font-bold">
 재미용 캐릭터 결과를 준비하는 중...
 </h2>
 <p className="text-muted-blue ">
 운명의 그래프가 그려지고 있습니다.
 </p>
 </div>
 )}

 {step === "result" && result && (
 // 이 상자는 아래 GuideMidAd 를 감싼다 — 광고가 투명하거나 밀린 상자 안에서 열리지 않게 등장 효과를 두지 않는다
 <div className="w-full max-w-4xl">
 {/* [바이럴 핵심] 공유/저장될 결과 리포트 영역 */}
 <div
 ref={resultRef}
 className="bg-gray-100 p-8 rounded-2xl shadow-2xl border border-canvas"
 >
 <p className="text-center font-semibold text-primary 300">
 캐릭터의 가상 연봉 그래프는...
 </p>
 <h2 className="text-4xl font-bold text-center my-2 bg-clip-text text-transparent bg-gradient-to-r from-primary to-[#3D7FF5] 300">
 {result.title} <span className="text-3xl">{result.icon}</span>
 </h2>
 <p className="text-center text-light-text-secondary 300 max-w-md mx-auto">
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
 <div className="h-72 w-full my-6 [&_.recharts-legend-item-text_span]:!text-muted-foreground">
 <MbtiSalaryChart data={result.data} />
 </div>

 {/* [가치 증대] 개인 맞춤형 분석 추가 */}
 <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
 <div className="bg-canvas-deeper/50 p-4 rounded-lg">
 <h4 className="font-bold text-lg text-primary ">
 Financial DNA: 강점
 </h4>
 <p className="text-sm mt-2">{result.dna.strength}</p>
 </div>
 <div className="bg-canvas-deeper/50 p-4 rounded-lg">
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
 <p className="text-sm text-light-text-secondary 300 mt-2">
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
