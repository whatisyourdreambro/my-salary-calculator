"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Brain, CheckCircle2, RefreshCw, TrendingUp } from "lucide-react";
import ResultSharePanel from "@/components/ResultSharePanel";
import Link from "@/components/AppLink";
import Cheer from "@/components/play/Cheer";
import KeepPlace from "@/components/play/KeepPlace";
import Mark from "@/components/play/Mark";
import Trail from "@/components/play/Trail";
import styles from "@/components/play/play.module.css";
import { InArticleAd } from "@/components/AdPlacement";
import "./iq-test.css";

// 15 Logic Questions (Preserved)
const questions = [
 {
 id: 1,
 question: "다음 수열의 빈칸에 들어갈 숫자는? 2, 4, 8, 16, (?)",
 options: ["24", "30", "32", "64"],
 answer: 2,
 explanation: "이전 숫자에 2를 곱하는 규칙입니다."
 },
 {
 id: 2,
 question: "어제가 월요일이라면, 오늘은 무슨 요일인가?",
 options: ["월요일", "화요일", "수요일", "목요일"],
 answer: 1,
 explanation: "어제가 월요일이면 오늘은 화요일입니다."
 },
 {
 id: 3,
 question: "어떤 달에는 30일이 있고, 어떤 달에는 31일이 있다. 28일이 있는 달은 몇 개인가?",
 options: ["1개", "6개", "11개", "12개"],
 answer: 3,
 explanation: "모든 달에는 28일이 포함되어 있습니다."
 },
 {
 id: 4,
 question: "알약 3개를 지금 첫 번째부터 30분 간격으로 하나씩 먹는다고 가정하면, 세 번째까지 걸리는 시간은?",
 options: ["30분", "60분", "90분", "120분"],
 answer: 1,
 explanation: "0분(1개), 30분(2개), 60분(3개). 총 60분입니다."
 },
 {
 id: 5,
 question: "달리기 경주에서 2등을 추월했다. 당신의 등수는?",
 options: ["1등", "2등", "3등", "탈락"],
 answer: 1,
 explanation: "2등을 추월하면 당신이 2등이 됩니다."
 },
 {
 id: 6,
 question: "다음 중 성격이 다른 하나는?",
 options: ["사과", "배", "포도", "당근"],
 answer: 3,
 explanation: "당근은 채소이고 나머지는 과일입니다."
 },
 {
 id: 7,
 question: "1부터 100까지의 숫자에 9는 몇 번 들어가는가?",
 options: ["10번", "11번", "19번", "20번"],
 answer: 3,
 explanation: "9, 19... 89 (9개) + 90~99 (11개) = 20번."
 },
 {
 id: 8,
 question: "철수의 아빠에게 자녀가 모두 5명 있다. 그중 네 자녀의 이름은 일순, 이순, 삼순, 사순이다. 나머지 한 자녀의 이름은?",
 options: ["오순", "육순", "철수", "막순"],
 answer: 2,
 explanation: "철수의 아빠이므로 철수도 다섯 자녀 중 한 명입니다. 다른 네 자녀가 모두 제시되어 남은 이름은 철수입니다."
 },
 {
 id: 9,
 question: "정사각형의 한 꼭짓점에서 만나는 두 변을 직선으로 잘라 작은 삼각형만 떼어낸다면, 남은 도형의 변은 몇 개인가?",
 options: ["3개", "4개", "5개", "6개"],
 answer: 2,
 explanation: "직선으로 자르면 모서리가 하나 더 생깁니다."
 },
 {
 id: 10,
 question: "다음은 양방향 짝짓기 규칙입니다: 1↔5, 2↔25, 3↔125, 4↔625. 5의 짝은? (거듭제곱 수열 문제가 아닙니다.)",
 options: ["3125", "1", "5", "0"],
 answer: 1,
 explanation: "양방향 짝짓기에서 1과 5는 서로 짝이므로, 5의 짝은 1입니다."
 },
 {
 id: 11,
 question: "A>B, C>B, D>A, D<C. 가장 키가 작은 사람은?",
 options: ["A", "B", "C", "D"],
 answer: 1,
 explanation: "C > D > A > B 순서입니다."
 },
 {
 id: 12,
 question: "다음 단어들의 공통된 받침에 대한 설명은? (칼, 불, 물, 풀)",
 options: ["받침이 ㄹ이다", "위험하다", "자연물이다", "한 글자이다"],
 answer: 0,
 explanation: "모두 'ㄹ' 받침을 가지고 있습니다."
 },
 {
 id: 13,
 question: "A, C, F, J, O, (?)",
 options: ["S", "T", "U", "V"],
 answer: 2,
 explanation: "+2, +3, +4, +5 이므로 다음은 +6(U)입니다."
 },
 {
 id: 14,
 question: "성냥개비 6개로 정삼각형 4개를 만드는 방법은?",
 options: ["평면", "입체(피라미드)", "쪼개기", "불가능"],
 answer: 1,
 explanation: "정사면체(삼각뿔)를 만들면 됩니다."
 },
 {
 id: 15,
 question: "어두운 방, 성냥 1개. 양초/난로/버너 중 무엇을 먼저?",
 options: ["양초", "난로", "버너", "성냥"],
 answer: 3,
 explanation: "성냥을 켜야 불을 붙일 수 있습니다."
 }
];

export default function IQTestClient() {
 const [currentQuestion, setCurrentQuestion] = useState(0);
 const [answers, setAnswers] = useState<number[]>(Array(questions.length).fill(-1));
 const [showResult, setShowResult] = useState(false);
 const [score, setScore] = useState(0);
 const correct = answers.filter((answer, i) => answer === questions[i].answer).length;
 const [showAnswers, setShowAnswers] = useState(false);
 const [pending, setPending] = useState(false);
 const pendingRef = useRef(false);
 const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

 useEffect(() => () => {
 if (advanceTimer.current !== null) clearTimeout(advanceTimer.current);
 advanceTimer.current = null;
 pendingRef.current = false;
 }, []);

 const handleAnswer = (optionIndex: number) => {
 if (pendingRef.current || showResult) return;
 pendingRef.current = true;
 setPending(true);
 const newAnswers = [...answers];
 newAnswers[currentQuestion] = optionIndex;
 setAnswers(newAnswers);

 if (currentQuestion < questions.length - 1) {
 advanceTimer.current = setTimeout(() => {
 setCurrentQuestion(curr => curr + 1);
 advanceTimer.current = null;
 pendingRef.current = false;
 setPending(false);
 }, 300);
 } else {
 calculateResult(newAnswers);
 }
 };

 const calculateResult = (finalAnswers: number[]) => {
 let correctCount = 0;
 finalAnswers.forEach((ans, idx) => {
 if (ans === questions[idx].answer) correctCount++;
 });
 setScore(Math.round((correctCount / questions.length) * 100) + 50);
 setShowResult(true);
 };

 const resetTest = () => {
 if (advanceTimer.current !== null) clearTimeout(advanceTimer.current);
 advanceTimer.current = null;
 pendingRef.current = false;
 setPending(false);
 setCurrentQuestion(0);
 setAnswers(Array(questions.length).fill(-1));
 setShowResult(false);
 setShowAnswers(false);
 setScore(0);
 };

 return (
 <main className="w-full min-h-screen bg-canvas font-sans relative">

 {/* Hero Section */}
 <section className="relative pt-28 pb-14 text-center overflow-hidden">
 <div className="absolute inset-0 bg-gradient-to-br from-primary via-white to-primary/80 -z-10" />
 <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-primary/15 rounded-full blur-[120px] -z-10" />
 <div className="max-w-4xl mx-auto px-4">
 <div className="inline-flex items-center justify-center w-16 h-16 rounded-[20px] bg-primary/30 border iq-primary-50 text-primary mb-6 shadow-md">
 <Brain size={32} />
 </div>
 <h1 className="text-4xl font-black tracking-tight text-navy mb-4">
 직장인 <span className="text-primary">IQ 테스트</span>
 </h1>
 <p className="text-lg text-faint-blue font-medium">
 재미로 푸는 참고용 퀴즈입니다.<br />
 15개의 논리 문제가 당신을 기다립니다.
 </p>
 </div>
 </section>

 <div className="max-w-2xl mx-auto px-4 pb-20 relative z-10">
 {!showResult ? (
 <div key={"question-" + currentQuestion} className={`duotone-card p-6 sm:p-8 ${currentQuestion ? styles.next : ""}`}>
 <KeepPlace on={currentQuestion > 0} />
 <p className="mb-2 flex justify-between text-sm font-bold text-primary"><span>질문 {currentQuestion + 1}</span><span className="text-faint-blue">모두 {questions.length}개</span></p>
 <Trail step={currentQuestion} total={questions.length} />

 {/* Question */}
 <h2 className="mb-6 mt-7 min-h-[4.125rem] break-keep text-xl md:text-2xl font-bold text-navy leading-relaxed">
 {questions[currentQuestion].question}
 </h2>

 {/* Options */}
 <div className="space-y-3">
 {questions[currentQuestion].options.map((option, index) => (
 <button
 key={index}
 type="button"
 aria-pressed={answers[currentQuestion] === index}
 onClick={() => handleAnswer(index)}
 disabled={pending}
 className={styles.choice}
 style={{ "--i": index } as CSSProperties}
 >
 <span><span className="mr-3 inline-block h-6 w-6 rounded-full bg-secondary text-center text-xs leading-6 text-muted-blue">{String.fromCharCode(65 + index)}</span>{option}</span>
 <Mark />
 </button>
 ))}
 </div>
 </div>
 ) : (
 // 안에 광고가 있어 이 상자에는 등장 움직임을 두지 않는다 (BRAND-15) — 점수 카드만 움직인다
 <div key="result" className="relative overflow-hidden rounded-[2rem] border border-canvas-200 bg-white px-5 pb-8 pt-8 text-center shadow-xl dark:border-canvas-700 dark:bg-canvas-900">
 <KeepPlace on />
 <div className={styles.reveal}>
 <div className="relative mx-auto mb-4 h-48 w-48">
 <svg aria-hidden="true" viewBox="0 0 100 100" className={styles.ring} style={{ "--v": correct / questions.length } as CSSProperties}><circle cx="50" cy="50" r="44" pathLength="100" /><circle cx="50" cy="50" r="44" pathLength="100" /></svg>
 <p className={`absolute inset-0 grid place-content-center ${styles.face}`}>
 <span className="block text-sm font-bold text-faint-blue">퀴즈 참고 점수</span>
 <span className="block text-6xl font-black leading-none tracking-tighter text-primary">{score}</span>
 <span className="mt-1 block text-sm font-bold text-muted-blue">{questions.length}문제 중 {correct}개 정답</span>
 </p>
 <Cheer after={1000} reach={96} />
 </div>
 <p className="mb-2 inline-block rounded-full bg-primary px-4 py-1.5 text-sm font-bold text-white">
 {score > 130 ? "높은 퀴즈 점수" : score > 110 ? "좋은 퀴즈 점수" : "참고 점수"}
 </p>
 <h2 className="mb-1 text-2xl font-black tracking-tight text-navy md:text-3xl">
 퀴즈 결과
 </h2>
 <p className="mb-6 text-sm font-medium leading-6 text-faint-blue">
 표준화된 지능검사나 공식 IQ 결과가 아닙니다.
 </p>
 </div>

 {/* Action Buttons */}
 <div className="mx-auto mb-8 flex max-w-sm flex-col gap-3">
 <button
 type="button"
 onClick={resetTest}
 className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-canvas-200 bg-white font-bold text-navy transition-colors hover:border-primary"
 >
 <RefreshCw aria-hidden size={18} /> 다시 도전하기
 </button>
 {/* Fun Hub Link */}
 <Link
 href="/fun"
 className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary font-bold text-white transition-colors hover:bg-primary/90"
 >
 <TrendingUp aria-hidden size={18} /> 다른 테스트 하러가기
 </Link>
 </div>

 <div className="flex justify-center mb-12">
 <ResultSharePanel resultKey={JSON.stringify([answers, score])}
 title={`나의 논리 퀴즈 참고 점수: ${score}점`}
 description={`재미로 푸는 논리 퀴즈 #MoneySalary`}
 />
 </div>

 {/* 결과 인접 광고 */}
 <div className="mb-12">
 <InArticleAd />
 </div>

 {/* Answers Section */}
 <div className="text-left bg-secondary/60 p-5 rounded-3xl border border-border">
 <button
 type="button"
 aria-expanded={showAnswers}
 aria-controls="answers-list"
 onClick={() => setShowAnswers((open) => !open)}
 className="flex min-h-11 w-full items-center justify-between font-bold text-muted-blue"
 >
 <span className="flex items-center gap-2">
 <CheckCircle2 aria-hidden className="text-primary" size={20} /> 정답 및 해설 보기
 </span>
 <span className="text-xs text-muted-blue">{showAnswers ? "접기" : "펼치기"}</span>
 </button>

 <ol id="answers-list" className={`${showAnswers ? "" : "hidden "}space-y-5 mt-4 border-t border-border pt-5`}>
 {questions.map((q, idx) => {
 const right = answers[idx] === q.answer;
 return (
 <li key={q.id}>
 <p className="mb-1 text-sm font-bold text-navy">Q{idx + 1}. {q.question}</p>
 <p className={`text-sm font-bold ${right ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-300"}`}>{right ? "맞음" : "틀림"} · 내 답 {q.options[answers[idx]] ?? "없음"}{!right && ` · 정답 ${q.options[q.answer]}`}</p>
 <p className="mt-1 text-sm leading-6 text-muted-blue">{q.explanation}</p>
 </li>
 );
 })}
 </ol>
 </div>
 </div>
 )}

 
 </div>
 </main>
 );
}
