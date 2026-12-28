"use client";

import { useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, Castle, Rocket, Factory, Gem, RefreshCw, TrendingUp } from "lucide-react";
import Link from "@/components/AppLink";
import Cheer from "@/components/play/Cheer";
import KeepPlace from "@/components/play/KeepPlace";
import Mark from "@/components/play/Mark";
import Trail from "@/components/play/Trail";
import styles from "@/components/play/play.module.css";
import ResultSharePanel from "@/components/ResultSharePanel";
import { InArticleAd } from "@/components/AdPlacement";
import "./rich-dna-test.css";

const questions = [
 {
 question: "1억의 여유자금이 생겼다. 당신의 선택은?",
 answers: [
 { text: "안전한 우량주에 장기 투자한다", type: "buffett" },
 { text: "미래를 바꿀 혁신 기술 스타트업에 과감히 베팅한다", type: "musk" },
 { text: "안정적인 현금 흐름을 위해 부동산(상가)을 알아본다", type: "rockefeller" },
 { text: "아무도 모르는 숨겨진 가치주(보석)를 찾아 나선다", type: "templeton" },
 ],
 },
 {
 question: "시장이 50% 폭락했을 때, 당신의 행동은?",
 answers: [
 { text: "'지금이 기회다' 여유 현금으로 추가 매수한다", type: "buffett" },
 { text: "두렵지만, 나의 선택을 믿고 묵묵히 버틴다", type: "musk" },
 { text: "일단 현금화하고, 시장이 안정될 때까지 기다린다", type: "rockefeller" },
 { text: "남들이 주목하지 않는 다른 나라, 다른 자산에서 기회를 찾는다", type: "templeton" },
 ],
 },
 {
 question: "투자에 있어 당신에게 가장 중요한 원칙은?",
 answers: [
 { text: "'잃지 않는 투자' 원금 보존이 최우선이다", type: "buffett" },
 { text: "'세상을 바꾸는 기술' 미래에 대한 비전과 믿음이다", type: "musk" },
 { text: "'독점적 지위' 경쟁자가 없는 강력한 해자를 구축하는 것이다", type: "rockefeller" },
 { text: "'역발상 투자' 위기 속에서 기회를 포착하는 것이다", type: "templeton" },
 ],
 },
 {
 question: "부를 이룬 후, 당신의 최종 목표는?",
 answers: [
 { text: "'조용한 기부' 부의 대부분을 사회에 환원한다", type: "buffett" },
 { text: "'인류의 발전' 화성 개척, 뇌 과학 등 인류의 미래에 투자한다", type: "musk" },
 { text: "'지속가능한 유산' 후대가 이어갈 수 있는 거대한 시스템을 구축한다", type: "rockefeller" },
 { text: "'새로운 지평' 아무도 가보지 못한 새로운 투자 영역을 개척한다", type: "templeton" },
 ],
 },
];

const resultTypes = {
 buffett: {
 title: "워렌 버핏",
 subtitle: "가치 투자의 현인",
 icon: Castle,
 description: "당신은 기업의 내재 가치를 보고, 시장의 소음에도 흔들리지 않는 강철 멘탈의 소유자입니다. '복리'라는 눈덩이를 굴려 거대한 부를 쌓을 '시간의 마법사' 타입입니다.",
 color: "text-electric",
 borderColor: "border-electric/30",
 },
 musk: {
 title: "일론 머스크",
 subtitle: "미래의 설계자",
 icon: Rocket,
 description: "당신은 리스크를 두려워하지 않으며, 미래에 대한 확신과 대담한 상상력으로 세상을 놀라게 합니다. 불가능에 도전하여 인류의 역사를 바꿀 '혁신가' 타입입니다.",
 color: "text-primary",
 borderColor: "border-primary/30",
 },
 rockefeller: {
 title: "존 D. 록펠러",
 subtitle: "시스템의 지배자",
 icon: Factory,
 description: "당신은 압도적인 시장 지배력과 독점적 지위를 통해 부를 축적하는 능력이 탁월합니다. 경쟁자를 압도하고, 거대한 부의 제국을 건설할 '제국 건설자' 타입입니다.",
 color: "text-primary",
 borderColor: "border-primary/30",
 },
 templeton: {
 title: "존 템플턴",
 subtitle: "역발상의 대가",
 icon: Gem,
 description: "당신은 비관론이 극에 달했을 때가 최고의 기회임을 알고 있습니다. 남들이 공포에 떨 때 과감히 투자하고, 위기 속에서 숨겨진 보석을 찾아내는 '영적 투자자' 타입입니다.",
 color: "text-primary",
 borderColor: "border-primary/30",
 },
};

type Rich = keyof typeof resultTypes;

export default function RichDNAClient() {
 const [step, setStep] = useState(0);
 const activeStepRef = useRef(0);
 // 질문마다 고른 답 — 앞 질문으로 돌아가 바꿀 수 있어 점수는 여기서 센다
 const [picked, setPicked] = useState<number[]>([]);
 const [back, setBack] = useState(false);
 const [showResult, setShowResult] = useState(false);

 const scores = { buffett: 0, musk: 0, rockefeller: 0, templeton: 0 };
 picked.forEach((answer, i) => { scores[questions[i].answers[answer].type as Rich] += 1; });

 const handleAnswer = (index: number) => {
  if (step !== activeStepRef.current || step >= questions.length) return;
  activeStepRef.current = step + 1;
 setPicked(Object.assign([...picked], { [step]: index }));
 setBack(false);

 if (step < questions.length - 1) {
 setStep(step + 1);
 } else {
 setShowResult(true);
 }
 };

 const goBack = () => {
  activeStepRef.current = step - 1;
 setBack(true);
 setStep(step - 1);
 };

 const getResultType = () => {
 const maxScore = Math.max(...Object.values(scores));
 return (Object.keys(scores) as Rich[]).find(key => scores[key] === maxScore) || 'buffett';
 };

 const resetTest = () => {
  activeStepRef.current = 0;
 setStep(0);
 setPicked([]);
 setBack(true);
 setShowResult(false);
 };

 const resultKey = getResultType();
 const result = resultTypes[resultKey];
 const ResultIcon = result.icon;

 return (
 <main className="w-full min-h-screen bg-canvas font-sans relative overflow-hidden">

 {/* Hero Section */}
 <section className="relative pt-28 pb-14 text-center overflow-hidden">
 <div className="absolute inset-0 bg-gradient-to-br from-primary via-white to-primary/80 -z-10" />
 <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-primary/15 rounded-full blur-[120px] -z-10" />

 <div className="max-w-4xl mx-auto px-4">
 <div className="inline-flex items-center justify-center w-20 h-20 rounded-[24px] bg-primary/30 border dna-primary-50 mb-6 shadow-md">
 <Gem className="w-10 h-10 text-primary" />
 </div>
 <h1 className="text-4xl font-black tracking-tight text-navy sm:text-6xl mb-4">
 부자 DNA <span className="text-primary">테스트</span>
 </h1>
 <p className="text-xl text-faint-blue max-w-2xl mx-auto font-medium">
 당신 안에 잠든 억만장자의 본능을 깨우세요. 재미로 보는 투자 취향 캐릭터 테스트입니다.<br />
 세계적인 부호들과 당신의 싱크로율은?
 </p>
 </div>
 </section>

 <div className="max-w-4xl mx-auto px-4 pb-20 relative z-10">
 <div className="max-w-3xl mx-auto relative min-h-[500px]">
 {!showResult ? (
 <div key={"question-" + step} className={`duotone-card p-6 sm:p-10 ${back ? styles.prev : step ? styles.next : ""}`}>
 <KeepPlace on={back || step > 0} />
 <p className="mb-2 text-sm font-bold text-primary">질문 {step + 1} / {questions.length}</p>
 <Trail step={step} total={questions.length} />

 <h2 className="mb-7 mt-8 min-h-[4.5rem] break-keep text-2xl font-bold leading-9 text-navy sm:text-4xl sm:leading-tight">
 {questions[step].question}
 </h2>

 <div className="grid gap-3">
 {questions[step].answers.map((answer, idx) => (
 <button
 key={idx}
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
 <button type="button" onClick={goBack} className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-muted-blue">
 <ArrowLeft aria-hidden size={16} /> 앞 질문으로
 </button>
 )}
 </div>
 ) : (
 // 안에 광고가 있어 이 상자에는 등장 움직임을 두지 않는다 (BRAND-15) — 결과 카드만 움직인다
 <div key="result" className="space-y-8">
 <KeepPlace on />
 <div className={`duotone-card relative border-2 p-6 text-center sm:p-12 ${result.borderColor} ${styles.reveal}`}>
 <p className="mb-4 text-sm font-bold text-muted-blue">나와 닮은 부자는</p>
 <div className={`relative mx-auto mb-5 grid h-24 w-24 place-items-center rounded-full bg-primary/10 ${styles.face}`}>
 <ResultIcon aria-hidden className={`h-12 w-12 ${result.color}`} />
 <Cheer after={640} />
 </div>
 <h2 className={`mb-1 text-4xl font-black tracking-tight sm:text-6xl ${result.color}`}>
 {result.title}
 </h2>
 <p className="mb-6 text-lg font-bold text-muted-blue">{result.subtitle}</p>
 <p className="mb-7 break-keep rounded-2xl bg-canvas p-5 text-left text-base font-medium leading-7 text-muted-blue sm:text-lg">
 {result.description}
 </p>
 {/* 네 사람 가운데 누구의 답을 몇 번 골랐는지 */}
 <ul className="space-y-3 text-left text-primary">
 {(Object.keys(scores) as Rich[]).map((key, i) => (
 <li key={key} style={{ "--i": i, "--v": scores[key] / questions.length } as CSSProperties}>
 <span className="mb-1 flex justify-between text-sm font-bold text-navy"><span>{resultTypes[key].title}</span><span>{scores[key]}개</span></span>
 <span aria-hidden="true" className={styles.score}><i /></span>
 </li>
 ))}
 </ul>
 </div>

 {/* 결과 인접 광고 */}
 <InArticleAd />

 {/* Action Buttons */}
 <div className="flex flex-col gap-4 max-w-sm mx-auto">
 <button
 type="button"
 onClick={resetTest}
 className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-canvas-200 bg-white font-bold text-navy transition-colors hover:border-primary"
 >
 <RefreshCw aria-hidden size={18} /> 다시 테스트하기
 </button>
 <div className="flex flex-col items-center gap-2 py-1">
 <p className="text-sm font-bold text-faint-blue">결과 공유하기</p>
 <ResultSharePanel resultKey={JSON.stringify([scores, result])} title={`나의 부자 DNA는 '${result.title}' 타입! 당신의 DNA도 확인해보세요!`} />
 </div>
 {/* Fun Hub Link */}
 <Link
 href="/fun"
 className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-canvas-200 bg-white font-bold text-muted-blue transition-colors hover:border-primary/30 hover:text-primary"
 >
 <TrendingUp aria-hidden size={18} /> 다른 테스트 보러가기
 </Link>
 </div>
 </div>
 )}
 </div>
 </div>
 </main>
 );
}
