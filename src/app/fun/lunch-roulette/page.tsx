"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Utensils, RefreshCw } from "lucide-react";
import ResultSharePanel from "@/components/ResultSharePanel";
import { InArticleAd } from "@/components/AdPlacement";
const MENUS = [
 "김치찌개", "된장찌개", "제육볶음", "돈까스", "햄버거", 
 "짜장면", "짬뽕", "마라탕", "초밥", "국밥", "샐러드", "샌드위치"
];

export default function LunchRoulettePage() {
 const [result, setResult] = useState<string | null>(null);
 const [isSpinning, setIsSpinning] = useState(false);
 const spinTimer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

 useEffect(() => () => clearInterval(spinTimer.current), []);

 const spin = () => {
 setIsSpinning(true);
 setResult(null);

 let count = 0;
 spinTimer.current = setInterval(() => {
 setResult(MENUS[Math.floor(Math.random() * MENUS.length)]);
 count++;
 if (count > 20) {
 clearInterval(spinTimer.current);
 setResult(MENUS[Math.floor(Math.random() * MENUS.length)]);
 setIsSpinning(false);
 }
 }, 50);
 };

 return (
 <main className="w-full min-h-screen bg-white px-4 pt-28 pb-20 font-sans">
 <div className="text-center mb-12 border-b border-canvas pb-10">
 <Utensils className="w-12 h-12 text-primary mx-auto mb-4" />
 <h1 className="text-3xl font-black tracking-tight text-navy mb-3">
 점심 메뉴 추천기
 </h1>
 <p className="text-faint-blue font-medium">
 직장인의 최대 난제, 오늘 점심 뭐 먹지?
 </p>
 </div>

 <div className="max-w-md mx-auto">
 <div className="duotone-card p-10 text-center mb-6 min-h-[250px] flex flex-col items-center justify-center border-t-4 border-t-primary">
 <motion.div
 key={result || "empty"}
 initial={{ opacity: 0, scale: 0.8 }}
 animate={{ opacity: 1, scale: 1 }}
 className="w-full"
 >
 {result ? (
 <>
 <p className="text-sm font-bold text-faint-blue uppercase tracking-widest mb-4">RECOMMENDED MENU</p>
 <h2 className={`text-4xl font-black ${isSpinning ? 'text-faint-blue' : 'text-primary'}`}>
 {result}
 </h2>
 </>
 ) : (
 <p className="text-xl font-medium text-faint-blue">버튼을 눌러 추천을 받아보세요.</p>
 )}
 </motion.div>
 </div>

 <div className="mb-4">
 <button
 onClick={spin}
 disabled={isSpinning}
 className="w-full py-4 bg-primary hover:bg-primary/90 disabled:bg-canvas-deeper disabled:text-faint-blue text-white rounded-sm font-bold transition-colors flex items-center justify-center gap-2 shadow-md"
 >
 <RefreshCw className={isSpinning ? "animate-spin" : ""} size={18} />
 {isSpinning ? "추천 중..." : "메뉴 추천받기"}
 </button>
 </div>

 {result && !isSpinning && (
 <div className="flex flex-col items-center gap-2 mb-8">
 <p className="text-sm font-bold text-faint-blue">메뉴 공유하기</p>
 <ResultSharePanel resultKey={JSON.stringify([result, isSpinning])} title={"오늘 점심은 " + result + " 어때요? 점심 메뉴 추천기"} />
 </div>
 )}

 {/* 결과 화면 한정 광고 — fun/layout 슬롯과 무충돌 (운영자 일괄 승인 2026-08-23) */}
 {result && !isSpinning && <InArticleAd />}

 </div>
 </main>
 );
}