"use client";

import { useRef, useState, type CSSProperties } from "react";
import Link from "@/components/AppLink";
import { ArrowLeft, RefreshCw, Target, TrendingUp } from "lucide-react";
import Cheer from "@/components/play/Cheer";
import KeepPlace from "@/components/play/KeepPlace";
import Mark from "@/components/play/Mark";
import Trail from "@/components/play/Trail";
import styles from "@/components/play/play.module.css";
import ResultSharePanel from "@/components/ResultSharePanel";
import { InArticleAd } from "@/components/AdPlacement";
const questions = [
 {
 axis: 'EI',
 question: "금융 정보를 주로 어디서 얻나요?",
 answers: [
 { text: "전문가 또는 타인과의 정보 교류", value: 'E' },
 { text: "독자적인 리포트 분석 및 리서치", value: 'I' },
 ],
 },
 {
 axis: 'SN',
 question: "새로운 투자 상품을 마주했을 때, 당신의 판단 기준은?",
 answers: [
 { text: "과거 실적 데이터 및 구체적인 수치", value: 'S' },
 { text: "미래 성장 가능성 및 거시경제 흐름", value: 'N' },
 ],
 },
 {
 axis: 'TF',
 question: "투자 결정을 내릴 때 가장 중요하게 생각하는 것은?",
 answers: [
 { text: "논리적 분석과 객관적 모델링", value: 'T' },
 { text: "기업의 사회적 영향과 개인의 가치관", value: 'F' },
 ],
 },
 {
 axis: 'JP',
 question: "투자 포트폴리오를 구성할 때 당신의 스타일은?",
 answers: [
 { text: "사전 계획에 따른 체계적인 자산 배분", value: 'J' },
 { text: "시장 상황에 따른 유연한 투자 비중 조절", value: 'P' },
 ],
 },
];

const MBTI_RESULTS: Record<string, { title: string; desc: string; strategy: string; }> = {
 ENTJ: { title: "공격적 성장 투자자", desc: "대담하고 진취적인 전략가입니다.", strategy: "성장주, 나스닥 ETF, 혁신 기술 섹터" },
 INTJ: { title: "퀀트 전략가", desc: "정밀한 데이터로 시장을 개척합니다.", strategy: "팩터 투자, 알고리즘 매매, 섹터 ETF" },
 ENTP: { title: "트렌드 선도 투자자", desc: "새로운 시장 기회를 가장 먼저 포착합니다.", strategy: "이머징 테크, 암호화폐, 신규 상장주" },
 INTP: { title: "가치 분석 투자자", desc: "합리적 가치와 내재적 성장을 중시합니다.", strategy: "가치주, 저평가 우량주 발굴" },
 ESTJ: { title: "안정 추구 투자자", desc: "안전하고 체계적으로 자산을 축적합니다.", strategy: "우량 배당주, 안정형 펀드, 국채" },
 ISTJ: { title: "장기 적립식 투자자", desc: "꾸준한 복리의 마법을 신뢰합니다.", strategy: "S&P500 중심의 인덱스 펀드" },
 ESFJ: { title: "사회적 가치 투자자", desc: "사회적 책임을 다하는 기업에 투자합니다.", strategy: "ESG 펀드, 친환경 에너지 섹터" },
 ISFJ: { title: "보수적 자산 보호자", desc: "자산의 변동성을 최소화하고 가치를 보존합니다.", strategy: "금, 우량 채권, 부동산 리츠" },
 ENFJ: { title: "임팩트 투자자", desc: "세상의 긍정적 변화를 주도하는 투자자입니다.", strategy: "스타트업 펀드, 글로벌 임팩트 투자" },
 INFJ: { title: "철학적 가치 투자자", desc: "본인의 확고한 신념에 부합하는 자산에 투자합니다.", strategy: "윤리적 투자, 친환경 우량 기업" },
 ENFP: { title: "테마 투자 선구자", desc: "패러다임의 변화를 읽어내는 통찰력을 지녔습니다.", strategy: "미래 지향적 테마 ETF, AI" },
 INFP: { title: "의미 중심 투자자", desc: "가치와 의미를 부여할 수 있는 투자처를 찾습니다.", strategy: "장기 비전 기반의 포트폴리오 다각화" },
 ESTP: { title: "단기 모멘텀 투자자", desc: "빠른 판단으로 단기적 시장 차익을 극대화합니다.", strategy: "단기 스윙 매매, 추세 추종" },
 ISTP: { title: "기술적 분석 투자자", desc: "정교한 차트 분석을 통한 기술적 우위를 점합니다.", strategy: "시스템 트레이딩, 고빈도 매매" },
 ESFP: { title: "트렌드 소비 투자자", desc: "라이프스타일과 소비 트렌드를 투자와 접목합니다.", strategy: "글로벌 소비재, K-테크, 엔터테인먼트" },
 ISFP: { title: "대체 자산 투자자", desc: "전통적 자산을 넘어 아름다움과 희소성에 투자합니다.", strategy: "아트, 명품 등 실물 기반 자산" },
};

/** 글자마다 무엇을 고른 것인지 — 질문의 답을 줄인 말 */
const LETTERS: Record<string, string> = { E: "교류", I: "혼자 분석", S: "실적·숫자", N: "성장·흐름", T: "논리", F: "가치관", J: "계획", P: "유연함" };

export default function FinancialMBTIPage() {
 const [step, setStep] = useState(0);
 const activeStepRef = useRef(0);
 const [answers, setAnswers] = useState<Record<string, string>>({});
 const [result, setResult] = useState<string | null>(null);

 const [back, setBack] = useState(false);

 const handleAnswer = (axis: string, value: string) => {
  if (step !== activeStepRef.current || step >= questions.length) return;
  activeStepRef.current = step + 1;
 const newAnswers = { ...answers, [axis]: value };
 setAnswers(newAnswers);
 setBack(false);
 if (step < questions.length - 1) {
 setStep(step + 1);
 } else {
 const mbti = 
 (newAnswers.EI || 'E') + 
 (newAnswers.SN || 'S') + 
 (newAnswers.TF || 'T') + 
 (newAnswers.JP || 'J');
 setResult(mbti);
 }
 };

 // 잘못 눌렀을 때 — 앞 질문으로 돌아가면 고른 답이 표시되어 있다
 const goBack = () => {
  activeStepRef.current = step - 1;
 setBack(true);
 setStep(step - 1);
 };

 const reset = () => {
  activeStepRef.current = 0;
 setStep(0);
 setAnswers({});
 setBack(true);
 setResult(null);
 };

 const resultData = result ? (MBTI_RESULTS[result] || MBTI_RESULTS.INTJ) : null;

 return (
 <main className="w-full min-h-screen bg-white px-4 pt-28 pb-20 font-sans">
 <div className="text-center mb-12 border-b border-canvas pb-10">
 <Target className="w-12 h-12 text-primary mx-auto mb-4" />
 <h1 className="text-3xl font-black tracking-tight text-navy mb-3">
 투자 성향 분석 (MBTI)
 </h1>
 <p className="text-faint-blue font-medium">
 4가지 질문으로 재미있게 살펴보는 투자 취향 캐릭터 테스트입니다. 공식 MBTI 검사나 금융상품 적합성 평가가 아닙니다.
 </p>
 </div>

 <div className="max-w-3xl mx-auto relative min-h-[500px]">
 {!result ? (
 // 처음 여는 질문은 움직이지 않는다(글이 바로 보인다)
 <div key={"question-" + step} className={`duotone-card p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] sm:p-10 ${back ? styles.prev : step ? styles.next : ""}`}>
 <KeepPlace on={back || step > 0} />
 <p className="mb-2 text-sm font-bold text-primary">질문 {step + 1} / {questions.length}</p>
 <Trail step={step} total={questions.length} />

 <h2 className="mb-7 mt-8 min-h-16 break-keep text-2xl font-bold leading-8 text-navy">
 {questions[step].question}
 </h2>

 <div className="grid gap-3">
 {questions[step].answers.map((answer, idx) => (
 <button
 key={idx}
 type="button"
 aria-pressed={answers[questions[step].axis] === answer.value}
 onClick={() => handleAnswer(questions[step].axis, answer.value)}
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
 <div key="result" className="space-y-6">
 <KeepPlace on />
 <div className={`duotone-card relative border-t-4 border-t-primary px-6 py-5 text-center shadow-[0_8px_30px_rgb(0,0,0,0.04)] ${styles.reveal}`}>
 <p className="mb-2 text-sm font-bold text-muted-blue">나의 투자 성향</p>
 <p className="relative mx-auto mb-4 grid max-w-xs grid-cols-4 gap-2" aria-label={`${result} 유형`}>
 {Array.from(result, (letter, i) => (
 <span key={i} aria-hidden="true" className={`rounded-xl bg-primary py-2 text-white ${styles.tile}`} style={{ "--i": i } as CSSProperties}>
 <span className="block text-3xl font-black leading-10">{letter}</span>
 <span className="block text-xs font-semibold">{LETTERS[letter]}</span>
 </span>
 ))}
 <Cheer after={820} />
 </p>
 <h2 className="text-3xl font-black mb-1 text-primary">{resultData?.title}</h2>
 <p className="text-muted-blue text-lg mb-4 font-medium break-keep">{resultData?.desc}</p>
 <div className="bg-canvas rounded-xl p-4 text-left border border-canvas ">
 <p className="text-xs font-bold text-faint-blue mb-2">캐릭터의 관심 분야 예시 (투자 권유 아님)</p>
 <p className="font-bold text-navy ">{resultData?.strategy}</p>
 </div>
 </div>

 <button type="button" onClick={reset} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-canvas-200 bg-white font-bold text-navy transition-colors hover:border-primary">
 <RefreshCw aria-hidden size={18} /> 다시 해 보기
 </button>

 {/* 다음 콘텐츠 유도: MBTI 연봉 분석 */}
 <Link
 href="/mbti-salary"
 className="w-full py-4 bg-primary hover:bg-primary/90 text-white rounded-xl font-bold transition-colors flex items-center justify-center gap-2"
 >
 <TrendingUp size={18} /> {result} 유형의 인생 연봉 그래프 보러가기
 </Link>

 <div className="flex flex-col items-center gap-2 pt-2">
 <p className="text-sm font-bold text-faint-blue">결과 공유하기</p>
 <ResultSharePanel resultKey={JSON.stringify([answers, result])} title={"나의 투자 성향은 " + result + "! 투자 성향 MBTI 테스트"} />
 </div>

 {/* 결과 화면 한정 광고 — fun/layout(CALC_RESULT·쿠팡·HOME_TOP)과 무충돌.
 결과·공유 아래 배치 (운영자 일괄 승인 2026-08-23) */}
 <InArticleAd />

 </div>
 )}
 </div>
 </main>
 );
}