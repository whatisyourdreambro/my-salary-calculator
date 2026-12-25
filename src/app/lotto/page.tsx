// src/app/lotto/page.tsx
"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import {
 generateLottoSets,
 type GenerationStrategy,
} from "@/lib/lottoGenerator";
import PageFooterAds from "@/components/PageFooterAds";
import ToolExplainerSection from "@/components/ToolExplainerSection";
import { CalcResultAd } from "@/components/AdPlacement";
import { Settings, Sparkles, Loader, Clover, RefreshCw } from "lucide-react";

// 배경 장식. 렌더할 때 난수를 쓰면 서버 HTML 과 어긋나고 글자를 칠 때마다 다시 흩어진다.
const BACKGROUND_BLOBS = [
 { width: 180, height: 220, top: "6%", left: "4%" },
 { width: 140, height: 140, top: "18%", left: "78%" },
 { width: 230, height: 170, top: "41%", left: "52%" },
 { width: 120, height: 200, top: "58%", left: "12%" },
 { width: 200, height: 130, top: "76%", left: "70%" },
 { width: 160, height: 190, top: "88%", left: "30%" },
];

// 숫자 범위에 따라 색상 클래스를 반환하는 헬퍼 함수
const getNumberColorClass = (number: number): string => {
 if (number >= 1 && number <= 10)
 return "bg-primary text-primary-foreground shadow-inner shadow-black/20";
 if (number >= 11 && number <= 20)
 return "bg-primary text-white shadow-inner shadow-black/20";
 if (number >= 21 && number <= 30)
 return "bg-slate-500 text-white shadow-inner shadow-black/20";
 if (number >= 31 && number <= 40)
 return "bg-gray-600 text-white shadow-inner shadow-black/20";
 if (number >= 41 && number <= 45)
 return "bg-slate-700 text-white shadow-inner shadow-black/20";
 return "bg-canvas-deeper text-navy shadow-inner shadow-black/20";
};

type LottoSetAnalysis = {
 sum: number;
 oddCount: number;
 evenCount: number;
 highCount: number;
 lowCount: number;
};

type GeneratedSet = {
 numbers: number[];
 analysis: LottoSetAnalysis;
};

export default function LottoPage() {
 const [numberOfSets, setNumberOfSets] = useState(5);
 const [includeInput, setIncludeInput] = useState("");
 const [excludeInput, setExcludeInput] = useState("");
 const [strategy, setStrategy] = useState<GenerationStrategy>("random");
 const [generatedSets, setGeneratedSets] = useState<GeneratedSet[]>([]);
 const [isLoading, setIsLoading] = useState(false);
 const [showAdvanced, setShowAdvanced] = useState(false);
 const [revealedSets, setRevealedSets] = useState<GeneratedSet[]>([]);
 const generationEpoch = useRef(0);
 const generationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
 const revealTimers = useRef<ReturnType<typeof setTimeout>[]>([]);

 const cancelPending = () => {
 generationEpoch.current++;
 if (generationTimer.current !== null) clearTimeout(generationTimer.current);
 generationTimer.current = null;
 revealTimers.current.forEach(clearTimeout);
 revealTimers.current = [];
 };

 useEffect(() => () => {
 generationEpoch.current++;
 if (generationTimer.current !== null) clearTimeout(generationTimer.current);
 revealTimers.current.forEach(clearTimeout);
 }, []);

 const parseNumbers = (input: string) =>
 input
 .split(/[, ]+/)
 .map((n) => parseInt(n.trim(), 10))
 .filter((n) => !isNaN(n) && n >= 1 && n <= 45);

 const includeNumbers = useMemo(
 () => parseNumbers(includeInput),
 [includeInput]
 );
 const excludeNumbers = useMemo(
 () => parseNumbers(excludeInput),
 [excludeInput]
 );

 const handleGenerate = () => {
 cancelPending();
 const epoch = generationEpoch.current;
 setIsLoading(true);
 setGeneratedSets([]);
 setRevealedSets([]);

 generationTimer.current = setTimeout(() => {
 if (epoch !== generationEpoch.current) return;
 generationTimer.current = null;
 try {
 const sets = generateLottoSets(
 numberOfSets,
 includeNumbers,
 excludeNumbers,
 strategy
 );
 const analyzedSets = sets.map((set) => ({
 numbers: set,
 analysis: {
 sum: set.reduce((a, b) => a + b, 0),
 oddCount: set.filter((n) => n % 2 !== 0).length,
 evenCount: set.filter((n) => n % 2 === 0).length,
 highCount: set.filter((n) => n > 22).length,
 lowCount: set.filter((n) => n <= 22).length,
 },
 }));
 setGeneratedSets(analyzedSets);
 } catch (error) {
 if (error instanceof Error) {
 alert(error.message);
 }
 } finally {
 setIsLoading(false);
 }
 }, 1500); // 1.5초 동안 애니메이션 보여주기
 };

 useEffect(() => {
 if (generatedSets.length > 0) {
 const epoch = generationEpoch.current;
 let delay = 0;
 generatedSets.forEach((set) => {
 const timer = setTimeout(() => {
 if (epoch !== generationEpoch.current) return;
 setRevealedSets((prev) => [...prev, set]);
 }, delay);
 revealTimers.current.push(timer);
 delay += 500; // 각 세트가 0.5초 간격으로 나타남
 });
 return () => {
 revealTimers.current.forEach(clearTimeout);
 revealTimers.current = [];
 };
 }
 }, [generatedSets]);

 const handleReset = () => {
 cancelPending();
 setIsLoading(false);
 setNumberOfSets(5);
 setIncludeInput("");
 setExcludeInput("");
 setStrategy("random");
 setGeneratedSets([]);
 setRevealedSets([]);
 setShowAdvanced(false);
 };

 return (
 <main className="relative w-full min-h-screen bg-background text-foreground overflow-hidden pb-20">
 {/* Background Effects */}
 <div className="absolute inset-0 z-0 opacity-10 pointer-events-none">
 {BACKGROUND_BLOBS.map((style) => (
 <div key={style.top} className="absolute bg-primary/50 rounded-full blur-3xl" style={style} />
 ))}
 </div>

 <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-[84px] pb-12 sm:pt-[88px] sm:pb-16">
 {/* Header — 맨 위 그림이 고정 머리글 뒤에 숨던 것을 아래 여백에서 옮겨 와 보이게 했다(높이 합은 그대로) */}
 <div className="text-center mb-6">
 <div className="inline-block p-4 rounded-2xl bg-secondary mb-3 border border-border">
 <Clover className="w-10 h-10 text-primary" />
 </div>
 <h1 className="ms-title mx-auto mb-4 text-foreground">
 행운의 로또 생성기
 </h1>
 <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
 무작위 번호와 조건별 조합을 만들어 보세요.<br />
 번호 생성 방식은 당첨 확률을 높이지 않습니다.
 </p>
 </div>

 {/* Ad Unit: Top */}
 

 <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
 {/* Left Column: Controls */}
 <div className="lg:col-span-1 space-y-6">
 <div className="bg-card/50 backdrop-blur-xl p-6 rounded-3xl border border-border shadow-xl">
 <div className="space-y-6">
 <div>
 <label htmlFor="sets" className="block text-sm font-bold mb-2 text-foreground">
 생성할 게임 수
 </label>
 <select
 id="sets"
 value={numberOfSets}
 onChange={(e) => setNumberOfSets(Number(e.target.value))}
 className="w-full p-4 rounded-xl bg-background border-2 border-border focus:border-primary transition-colors font-medium"
 >
 {[1, 2, 3, 4, 5, 10].map((n) => (
 <option key={n} value={n}>
 {n}게임
 </option>
 ))}
 </select>
 </div>

 <div>
 <label htmlFor="strategy" className="block text-sm font-bold mb-2 text-foreground">
 생성 전략
 </label>
 <select
 id="strategy"
 value={strategy}
 onChange={(e) => setStrategy(e.target.value as GenerationStrategy)}
 className="w-full p-4 rounded-xl bg-background border-2 border-border focus:border-primary transition-colors font-medium"
 >
 <option value="random">🎲 완전 랜덤</option>
 <option value="balancedOddEven">⚖️ 홀짝 균형</option>
 <option value="balancedHighLow">📈 고저 균형</option>
 </select>
 </div>

 <button
 aria-expanded={showAdvanced}
 onClick={() => setShowAdvanced(!showAdvanced)}
 className="w-full py-3 px-4 rounded-xl border-2 border-dashed border-border hover:border-primary hover:text-primary transition-all flex items-center justify-center gap-2 text-sm font-bold text-muted-foreground"
 >
 <Settings size={16} />
 {showAdvanced ? "고급 설정 닫기" : "제외/포함 숫자 설정"}
 </button>

 {showAdvanced && (
 <div className="space-y-4 p-4 bg-secondary/30 rounded-xl animate-in slide-in-from-top-2">
 <div>
 <label htmlFor="lotto-include" className="block text-xs font-bold mb-1 text-muted-foreground">포함할 숫자 (최대 5개)</label>
 <input
 id="lotto-include"
 type="text"
 value={includeInput}
 onChange={(e) => setIncludeInput(e.target.value)}
 placeholder="예: 7, 15"
 className="w-full p-3 rounded-lg bg-background border border-border text-sm"
 />
 </div>
 <div>
 <label htmlFor="lotto-exclude" className="block text-xs font-bold mb-1 text-muted-foreground">제외할 숫자</label>
 <input
 id="lotto-exclude"
 type="text"
 value={excludeInput}
 onChange={(e) => setExcludeInput(e.target.value)}
 placeholder="예: 4, 44"
 className="w-full p-3 rounded-lg bg-background border border-border text-sm"
 />
 </div>
 </div>
 )}

 <div className="pt-4 flex gap-3">
 <button
 onClick={handleGenerate}
 disabled={isLoading}
 className="flex-1 py-4 bg-gradient-to-r from-green-500 to-primary/80 text-navy font-bold rounded-xl hover:brightness-110 transition-all shadow-lg shadow-green-500/20 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-95"
 >
 {isLoading ? <Loader className="animate-spin" /> : <Sparkles className="w-5 h-5" />}
 번호 생성
 </button>
 <button
 onClick={handleReset}
 className="p-4 bg-secondary text-secondary-foreground rounded-xl hover:bg-secondary/80 transition-colors"
 aria-label="초기화"
 >
 <RefreshCw size={20} />
 </button>
 </div>
 </div>
 </div>

 {/* 추천 조합 예시 (고정 샘플 — 실제 당첨 번호 아님) */}
 <div className="bg-card/50 backdrop-blur-xl p-6 rounded-3xl border border-border shadow-lg">
 <h3 className="text-sm font-bold text-muted-foreground mb-4 uppercase tracking-wider">조합 예시</h3>
 <div className="flex flex-wrap gap-1.5 justify-center">
 {[3, 11, 16, 24, 32, 45].map((num) => (
 <div key={num} className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${getNumberColorClass(num)}`}>
 {num}
 </div>
 ))}
 <div className="w-8 h-8 rounded-full bg-transparent border-2 border-dashed border-border flex items-center justify-center text-xs font-bold text-muted-foreground">
 +
 </div>
 <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${getNumberColorClass(7)}`}>
 7
 </div>
 </div>
 </div>
 </div>

 {/* Right Column: Results */}
 <div className="lg:col-span-2">
 <div className="bg-card/30 backdrop-blur-xl min-h-[600px] rounded-3xl border border-border p-6 sm:p-8 relative overflow-hidden">
 {/* Slot Machine Effect Container */}
 {isLoading ? (
 <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm z-20">
 <div className="relative w-32 h-32 mb-8">
 <div className="absolute inset-0 border-4 border-primary/30 border-t-green-500 rounded-full animate-spin" />
 <div className="absolute inset-0 flex items-center justify-center font-black text-2xl text-primary animate-pulse">
 LUCKY
 </div>
 </div>
 <p className="text-xl font-bold animate-pulse text-primary">행운을 모으는 중...</p>
 </div>
 ) : revealedSets.length > 0 ? (
 <div className="space-y-6">
 <div className="flex justify-between items-center mb-6">
 <h2 className="text-2xl font-bold flex items-center gap-2">
 <Sparkles className="text-primary" />
 생성 결과
 </h2>
 <span className="text-sm font-medium text-muted-foreground bg-secondary px-3 py-1 rounded-full">
 {new Date().toLocaleDateString('ko-KR')}
 </span>
 </div>

 {/* 결과 영역 광고 — 번호 그리드 위 배치 (그리드 아래는 PageFooterAds 와 연속이라 불가) */}
 <CalcResultAd />

 <div className="grid gap-4">
 {revealedSets.map((set, index) => (
 <div
 key={index}
 className="bg-background border border-border p-5 rounded-2xl shadow-sm hover:shadow-md transition-all animate-in slide-in-from-bottom-4 fade-in duration-500"
 style={{ animationDelay: `${index * 100}ms` }}
 >
 <div className="flex flex-col md:flex-row items-center gap-4 justify-between">
 <div className="flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row">
 <span className="font-black text-muted-foreground/50 text-2xl w-8 text-center">
 {String.fromCharCode(65 + index)}
 </span>
 <div className="grid w-full grid-cols-6 gap-1 sm:flex sm:w-auto sm:gap-2">
 {set.numbers.map((num) => (
 <div
 key={num}
 className={`aspect-square w-full min-w-0 sm:w-12 sm:h-12 rounded-full flex items-center justify-center font-black text-lg sm:text-xl shadow-lg transform transition-transform hover:scale-110 hover:-translate-y-1 ${getNumberColorClass(num)}`}
 >
 {num}
 </div>
 ))}
 </div>
 </div>

 <div className="flex gap-2 text-[10px] sm:text-xs font-bold uppercase text-muted-foreground bg-secondary/50 p-2 rounded-lg">
 <div className="flex flex-col items-center">
 <span>합계</span>
 <span className="text-foreground">{set.analysis.sum}</span>
 </div>
 <div className="w-px h-full bg-border" />
 <div className="flex flex-col items-center">
 <span>홀수</span>
 <span className="text-electric">{set.analysis.oddCount}</span>
 </div>
 <div className="w-px h-full bg-border" />
 <div className="flex flex-col items-center">
 <span>큰 수</span>
 <span className="text-electric">{set.analysis.highCount}</span>
 </div>
 </div>
 </div>
 </div>
 ))}
 </div>

 
 </div>
 ) : (
 <div className="h-full flex flex-col items-center justify-center text-center text-muted-foreground">
 <Clover className="w-24 h-24 mb-4 opacity-50" />
 <p className="text-xl font-medium">옵션을 선택하고<br />번호를 생성해보세요!</p>
 </div>
 )}
 </div>
 </div>
 </div>
 </div>
 <PageFooterAds maxWidth="4xl" />
 {/* lens-meta-F10 (2026-11-13): 설명 글은 마지막 광고(PageFooterAds) 아래 */}
 <ToolExplainerSection path="/lotto" />
 </main>
 );
}
