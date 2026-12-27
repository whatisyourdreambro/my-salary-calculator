// src/app/fun/spending-test/page.tsx
"use client";

import { useState, useRef, type CSSProperties } from "react";
import Link from "@/components/AppLink";
import { ArrowLeft, Download, RefreshCw, TrendingUp } from "lucide-react";
import Cheer from "@/components/play/Cheer";
import KeepPlace from "@/components/play/KeepPlace";
import Mark from "@/components/play/Mark";
import Toast from "@/components/play/Toast";
import Trail from "@/components/play/Trail";
import styles from "@/components/play/play.module.css";
import ResultSharePanel from "@/components/ResultSharePanel";
import { InArticleAd } from "@/components/AdPlacement";

const questions = [
  {
    question: "월급날, 가장 먼저 하는 일은?",
    answers: [
      { text: "고생한 나를 위한 선물! 바로 쇼핑한다", type: "yolo" },
      { text: "각종 공과금, 카드값을 먼저 이체한다", type: "plan" },
      { text: "적금, 투자 계좌에 먼저 돈을 넣는다", type: "save" },
      { text: "친구들과의 약속을 잡는다", type: "social" },
    ],
  },
  {
    question: "갖고 싶던 비싼 물건이 세일한다면?",
    answers: [
      { text: "이건 못 참지! 바로 구매한다", type: "yolo" },
      { text: "계획에 없던 지출은 하지 않는다", type: "plan" },
      { text: "더 싼 곳이 있는지 가격 비교부터 한다", type: "save" },
      { text: "친구에게 이 소식을 알리고 같이 사자고 한다", type: "social" },
    ],
  },
  {
    question: "친구의 갑작스러운 여행 제안, 당신의 반응은?",
    answers: [
      { text: "'어디로?' 당장 짐부터 싼다", type: "yolo" },
      { text: "'음...' 예산을 먼저 계산해본다", type: "plan" },
      { text: "'돈 없는데...' 일단 거절한다", type: "save" },
      { text: "'콜!' 다른 친구들도 모아보자고 한다", type: "social" },
    ],
  },
  {
    question: "당신에게 '돈'이란?",
    answers: [
      { text: "인생을 즐기기 위한 수단", type: "yolo" },
      { text: "미래를 위한 안정적인 계획", type: "plan" },
      { text: "차곡차곡 모으는 재미", type: "save" },
      { text: "함께 나눌 때 더 커지는 행복", type: "social" },
    ],
  },
];

const resultTypes = {
  yolo: {
    title: "욜로족 사자",
    emoji: "🦁",
    description:
      "'인생은 한 번뿐!' 현재의 행복을 가장 중시하는 당신. 화끈한 소비로 스트레스를 풀지만, 가끔은 텅장이 될 수 있어요. 멋진 인생을 살지만, 작은 계획이라도 세워보면 어떨까요?",
    gradient: "from-orange-500 to-pink-500",
    bg: "bg-orange-500/10",
    border: "border-orange-500/30",
    textColor: "text-orange-400",
    tip: "💡 TIP: 월급의 10%만 자동이체 저축해도 연간 큰 돈이 모여요!",
  },
  plan: {
    title: "계획적인 거북이",
    emoji: "🐢",
    description:
      "한 걸음 한 걸음, 목표를 향해 나아가는 당신. 모든 소비는 계획 안에서 이루어져야 직성이 풀립니다. 안정적인 미래를 준비하는 데 도움이 될 수 있지만, 가끔은 즉흥적인 소비로 작은 행복을 느껴보는 것도 좋아요!",
    gradient: "from-emerald-500 to-teal-500",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/30",
    textColor: "text-emerald-400",
    tip: "💡 TIP: 계획된 '용돈' 항목을 만들어 죄책감 없이 쓰는 돈을 확보하세요!",
  },
  save: {
    title: "알뜰살뜰 다람쥐",
    emoji: "🐿️",
    description:
      "도토리를 모으듯 차곡차곡 쌓이는 통장 잔고를 보며 행복을 느끼는 당신. 절약과 저축의 신이지만, 가끔은 모은 돈으로 자신에게 큰 선물을 해주는 건 어떨까요?",
    gradient: "from-sky-500 to-indigo-500",
    bg: "bg-sky-500/10",
    border: "border-sky-500/30",
    textColor: "text-sky-400",
    tip: "💡 TIP: ETF도 원금 손실 위험이 있으니, 저축과 투자 선택은 기간·목표·감당할 수 있는 위험을 함께 살펴보세요.",
  },
  social: {
    title: "인싸 토끼",
    emoji: "🐰",
    description:
      "혼자보다는 함께일 때 더 큰 행복을 느끼는 당신. 주변 사람들을 챙기느라 지출이 많지만, 그만큼 행복한 추억도 많아요. 하지만 나의 재무 상태도 잊지 말고 챙겨주세요!",
    gradient: "from-violet-500 to-pink-500",
    bg: "bg-violet-500/10",
    border: "border-violet-500/30",
    textColor: "text-violet-400",
    tip: "💡 TIP: 더치페이 문화를 도입하면 관계는 유지하면서 지출을 줄일 수 있어요!",
  },
};

type Animal = keyof typeof resultTypes;

export default function SpendingTestPage() {
  const [step, setStep] = useState(0);
  const activeStepRef = useRef(0);
  // 질문마다 고른 답 — 앞 질문으로 돌아가 바꿀 수 있어 점수는 여기서 센다
  const [picked, setPicked] = useState<number[]>([]);
  const [back, setBack] = useState(false);
  const scores = { yolo: 0, plan: 0, save: 0, social: 0 };
  picked.forEach((answer, i) => { scores[questions[i].answers[answer].type as Animal] += 1; });
  const [toast, setToast] = useState<string | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const handleAnswer = (index: number) => {
   if (step !== activeStepRef.current || step >= questions.length) return;
   activeStepRef.current = step + 1;
    setPicked(Object.assign([...picked], { [step]: index }));
    setBack(false);
    setStep(step + 1);
  };

  const goBack = () => {
   activeStepRef.current = step - 1;
    setBack(true);
    setStep(step - 1);
  };

  const getResultType = () => {
    const maxScore = Math.max(...Object.values(scores));
    return (Object.keys(scores) as Animal[]).find(k => scores[k] === maxScore) || "plan";
  };

  const resetTest = () => {
   activeStepRef.current = 0;
    setStep(0);
    setPicked([]);
    setBack(true);
  };

  const result = step === questions.length ? resultTypes[getResultType()] : null;

  const captureResultImage = async (): Promise<Blob | null> => {
    if (!resultRef.current) return null;
    const { default: html2canvas } = await import("@/lib/captureElement");
    const canvas = await html2canvas(resultRef.current, { backgroundColor: "#0D1117", scale: 2 });
    return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  };

  const handleSaveImage = async () => {
    if (!resultRef.current) return;
    showToast("📸 이미지 저장 중...");
    try {
      const { default: html2canvas } = await import("@/lib/captureElement");
      const canvas = await html2canvas(resultRef.current, { backgroundColor: "#0D1117", scale: 2 });
      const link = document.createElement("a");
      link.download = `소비성향_${result?.title ?? "결과"}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      showToast("✅ 이미지가 저장됐어요!");
    } catch {
      showToast("이미지 저장에 실패했습니다.");
    }
  };

  return (
    <main className="w-full min-h-screen bg-[#0D1117] pb-20 relative">
      {/* Grid background */}
      <div className="fixed inset-0 pointer-events-none opacity-5"
        style={{ backgroundImage: "linear-gradient(#8b5cf6 1px, transparent 1px), linear-gradient(90deg, #8b5cf6 1px, transparent 1px)", backgroundSize: "50px 50px" }}
      />

      {/* Hero */}
      <section className="relative pt-24 pb-10 px-4 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-violet-900/20 to-transparent pointer-events-none" />
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/30 text-violet-400 text-xs font-bold mb-4">
          🐾 소비 성향 분석
        </div>
        <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white mb-3">
          소비 성향 테스트
        </h1>
        <p className="text-lg text-gray-400 max-w-xl mx-auto">
          나의 소비 습관은 어떤 동물과 닮았을까요?
        </p>
      </section>

      {/* 이 쪽은 늘 어두운 바탕이라 카드의 색을 여기서 정한다 */}
      <div className="max-w-2xl mx-auto px-4 relative min-h-[436px]" style={{ "--card": "222 16% 15%", "--foreground": "220 20% 94%", "--border": "220 12% 34%", "--muted-foreground": "220 12% 72%", "--link": "255 92% 76%" } as CSSProperties}>
          {step < questions.length ? (
            <div key={step} className={`rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl sm:p-8 ${back ? styles.prev : step ? styles.next : ""}`}>
              <KeepPlace on={back || step > 0} />
              <p className="mb-2 text-sm font-bold text-violet-300">질문 {step + 1} / {questions.length}</p>
              <Trail step={step} total={questions.length} />

              <h2 className="text-2xl sm:text-3xl font-bold mb-6 leading-tight text-white mt-6 min-h-[3.75rem] break-keep">
                {questions[step].question}
              </h2>

              <div className="space-y-3">
                {questions[step].answers.map((answer, idx) => (
                  <button
                    key={answer.text}
                    type="button"
                    aria-pressed={picked[step] === idx}
                    onClick={() => handleAnswer(idx)}
                    className={styles.choice}
                    style={{ "--i": idx } as CSSProperties}
                  >
                    {answer.text}
                    <Mark />
                  </button>
                ))}
              </div>
              {step > 0 && (
                <button type="button" onClick={goBack} className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-gray-300">
                  <ArrowLeft aria-hidden size={16} /> 앞 질문으로
                </button>
              )}
            </div>
          ) : (
            result && (
              // 안에 광고가 있어 이 상자에는 등장 움직임을 두지 않는다 (BRAND-15) — 결과 카드만 움직인다
              <div key="result">
                <KeepPlace on />
                {/* Capture target */}
                <div ref={resultRef} data-share-color-scope className={`text-white bg-[#0D1117] rounded-3xl border border-white/10 p-5 sm:p-6 mb-4 ${styles.reveal}`}>
                  <p className="text-center text-sm font-bold text-gray-400 mb-3">나의 소비 성향</p>

                  <div className={`relative w-24 h-24 mx-auto mb-4 rounded-full flex items-center justify-center bg-gradient-to-br ${result.gradient} shadow-2xl ${styles.face}`}>
                    <span className="text-5xl">{result.emoji}</span>
                    <Cheer after={700} />
                  </div>

                  <h2 className={`text-3xl sm:text-4xl font-black mb-4 text-center ${result.textColor}`}>
                    {result.title}
                  </h2>

                  <div className={`${result.bg} border ${result.border} rounded-2xl p-4 mb-4`}>
                    <p className="text-base leading-relaxed text-gray-300 text-center break-keep">
                      {result.description}
                    </p>
                  </div>

                  {/* 네 동물 가운데 누구의 답을 몇 번 골랐는지 */}
                  <ul className="mb-4 grid grid-cols-4 gap-2 text-center text-sm font-bold">
                    {(Object.keys(scores) as Animal[]).map((key) => (
                      <li key={key} className={`rounded-xl border py-1.5 ${scores[key] ? "border-white/30 bg-white/10 text-white" : "border-white/10 text-gray-500"}`}>
                        <span aria-hidden="true" className="block text-2xl leading-7">{resultTypes[key].emoji}</span>
                        <span className="sr-only">{resultTypes[key].title} </span>{scores[key]}개
                      </li>
                    ))}
                  </ul>

                  <div className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-gray-400 text-center break-keep">
                    {result.tip}
                  </div>
                </div>

                {/* 결과 인접 광고 */}
                <div className="mb-4">
                  <InArticleAd />
                </div>

                {/* Share buttons — mt-8: 위 결과 인접 광고 아래 32px(2026-10-05 운영자 승인 #5, 광고 아래만) */}
                <div className="mt-8 mb-4">
                  <button
                    type="button"
                    onClick={handleSaveImage}
                    className={`w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-bold text-black bg-gradient-to-r ${result.gradient} shadow-lg transition-transform active:scale-[0.98]`}
                  >
                    <Download size={18} /> 이미지 저장
                  </button>
                  <ResultSharePanel resultKey={JSON.stringify([scores, result])}
                    title={`나의 소비 성향은 '${result.title}' ${result.emoji}`}
                    description="소비 성향 테스트 - 나의 소비 습관은 어떤 동물과 닮았을까?"
                    getShareImage={captureResultImage}
                    className="justify-center mt-4"
                  />
                </div>

                <button
                  type="button"
                  onClick={resetTest}
                  className="flex min-h-14 w-full items-center justify-center gap-2 bg-white/10 border border-white/20 hover:bg-white/15 rounded-2xl font-bold text-gray-200 transition-colors"
                >
                  <RefreshCw aria-hidden size={18} /> 다시하기
                </button>

                {/* 다음 콘텐츠 유도: MBTI 연봉 분석 */}
                <Link
                  href="/mbti-salary"
                  className="mt-4 w-full py-4 bg-violet-500/10 border border-violet-500/30 hover:bg-violet-500/20 rounded-2xl font-bold text-violet-300 transition-colors flex items-center justify-center gap-2"
                >
                  <TrendingUp size={18} /> MBTI별 인생 연봉 그래프도 보러가기
                </Link>
              </div>
            )
          )}
      </div>

      <Toast text={toast} />
    </main>
  );
}
