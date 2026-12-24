"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, Search } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import ResultSharePanel from "@/components/ResultSharePanel";
import { InArticleAd } from "@/components/AdPlacement";

// 막대는 비율로 움직인다. 커피값부터 빌딩값까지 한 막대에 담으면 균등 간격은 한 칸이 수십만원이라 적은 예산을 고를 수 없다.
const MIN_BUDGET = 1_000;
const MAX_BUDGET = 5_000_000_000;
const SLIDER_STEPS = 150;
/** 막대 위치(0~150) → 예산(앞 두 자리만 남긴 금액) */
const positionToBudget = (position: number) => Number((MIN_BUDGET * (MAX_BUDGET / MIN_BUDGET) ** (position / SLIDER_STEPS)).toPrecision(2));
const budgetToPosition = (budget: number) => Math.round((SLIDER_STEPS * Math.log(budget / MIN_BUDGET)) / Math.log(MAX_BUDGET / MIN_BUDGET));

export default function WhatToBuyPage() {
 const [budget, setBudget] = useState(100000);
 const [result, setResult] = useState<{
 name: string;
 price: number;
 desc: string;
 quantity: number;
 budget: number;
 } | null>(null);
 const [isSearching, setIsSearching] = useState(false);

 // 가격 오름차순 유지 — search() 는 살 수 있는 항목 중 마지막(가장 비싼 것)을 고른다
 const ITEMS = [
 { name: "커피", price: 5000, desc: "스타벅스 아메리카노" },
 { name: "치킨", price: 20000, desc: "오늘 저녁은 치킨이닭!" },
 { name: "넷플릭스 1년 구독", price: 150000, desc: "1년간의 여가 보장" },
 { name: "아이패드", price: 1000000, desc: "생산성 향상을 위한 투자" },
 { name: "맥북 프로", price: 3000000, desc: "전문가를 위한 궁극의 머신" },
 { name: "롤렉스 시계", price: 15000000, desc: "시간 그 이상의 가치" },
 { name: "포르쉐 911", price: 200000000, desc: "드림카의 대명사" },
 { name: "강남 꼬마빌딩", price: 5000000000, desc: "이제 당신도 건물주!" },
 ];

 const addBudget = (amount: number) => setBudget(b => Math.min(MAX_BUDGET, b + amount));

 const search = () => {
 setIsSearching(true);
 setResult(null);

 setTimeout(() => {
 const affordable = ITEMS.filter(item => item.price <= budget);
 if (affordable.length > 0) {
 const item = affordable[affordable.length - 1];
 const quantity = Math.floor(budget / item.price);
 setResult({ ...item, quantity, budget });
 } else {
 setResult({ name: "아무것도 못 삼", price: 0, desc: "예산이 부족합니다.", quantity: 0, budget });
 }
 setIsSearching(false);
 }, 800);
 };

 return (
 <main className="w-full min-h-screen bg-white px-4 pt-28 pb-20 font-sans">
 <div className="text-center mb-12 border-b border-canvas pb-10">
 <ShoppingBag className="w-12 h-12 text-primary mx-auto mb-4" />
 <h1 className="text-3xl font-black tracking-tight text-navy mb-3">
 플렉스(FLEX) 계산기
 </h1>
 <p className="text-faint-blue font-medium">
 미리 정한 예시 가격으로 이 돈을 환산해보세요. 실제 판매가격과 구매 조건은 다를 수 있습니다.
 </p>
 </div>

 <div className="max-w-xl mx-auto space-y-6">
 <div className="duotone-card p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
 <div className="mb-8">
 <div className="flex justify-between items-baseline mb-4">
 <label id="budget-label" htmlFor="budget" onClick={() => document.getElementById("budget")?.focus()} className="text-sm font-bold text-faint-blue uppercase tracking-widest">
 예산
 </label>
 <span className="text-3xl font-black text-navy tabular-nums">
 {budget.toLocaleString('ko-KR')}<span className="text-lg text-faint-blue ml-1">원</span>
 </span>
 </div>
 <Slider
 id="budget"
 aria-labelledby="budget-label"
 aria-valuetext={`${budget.toLocaleString("ko-KR")}원`}
 min={0}
 max={SLIDER_STEPS}
 step={1}
 value={[budgetToPosition(budget)]}
 onValueChange={(v) => setBudget(positionToBudget(v[0]))}
 className="py-4"
 />
 </div>

 <div className="flex gap-4 mb-4">
 <button onClick={() => addBudget(10000)} className="flex-1 py-3 bg-canvas-dark text-muted-blue rounded-sm font-bold text-sm hover:bg-canvas-deeper transition-colors">+1만</button>
 <button onClick={() => addBudget(100000)} className="flex-1 py-3 bg-canvas-dark text-muted-blue rounded-sm font-bold text-sm hover:bg-canvas-deeper transition-colors">+10만</button>
 <button onClick={() => addBudget(1000000)} className="flex-1 py-3 bg-canvas-dark text-muted-blue rounded-sm font-bold text-sm hover:bg-canvas-deeper transition-colors">+100만</button>
 <button onClick={() => addBudget(10000000)} className="flex-1 py-3 bg-canvas-dark text-muted-blue rounded-sm font-bold text-sm hover:bg-canvas-deeper transition-colors">+1000만</button>
 </div>

 <button
 onClick={search}
 disabled={isSearching}
 className="w-full py-4 bg-primary hover:bg-primary/90 disabled:bg-canvas-deeper disabled:text-faint-blue text-white rounded-sm font-bold transition-colors flex items-center justify-center gap-2 shadow-sm"
 >
 <Search className={isSearching ? "animate-pulse" : ""} size={18} />
 {isSearching ? "계산 중..." : "무엇을 살 수 있을까?"}
 </button>
 </div>

 <AnimatePresence mode="wait">
 {result && (
 <motion.div
 key="result"
 initial={{ opacity: 0, y: 15 }}
 animate={{ opacity: 1, y: 0 }}
 className="duotone-card p-10 text-center border-t-4 border-t-primary shadow-[0_8px_30px_rgb(0,0,0,0.06)]"
 >
 <p className="text-xs font-bold text-faint-blue uppercase tracking-widest mb-6">구매 가능 품목</p>
 <h2 className="text-4xl font-black text-primary mb-2">
 {result.name}
 </h2>
 {result.quantity > 1 && (
 <p className="text-2xl font-bold text-navy mb-4 tabular-nums">
 무려 {result.quantity}개!
 </p>
 )}
 <p className="text-faint-blue font-medium">{result.desc}</p>

 {/* 결과 공유 */}
 <div className="flex flex-col items-center gap-2 mt-8">
 <p className="text-sm font-bold text-faint-blue">결과 공유하기</p>
 <ResultSharePanel resultKey={JSON.stringify([budget, result])} resultIsCurrent={result.budget === budget && !isSearching}
 title={result.quantity === 0
 ? `예산 ${result.budget.toLocaleString('ko-KR')}원으로는 아직 살 수 있는 것이 없어요`
 : `예산 ${result.budget.toLocaleString('ko-KR')}원으로 '${result.name}' ${result.quantity > 1 ? `${result.quantity.toLocaleString('ko-KR')}개 ` : ''}플렉스 가능!`}
 description="플렉스(FLEX) 계산기 - 이 예산으로 뭘 살 수 있을까?"
 />
 </div>
 </motion.div>
 )}
 </AnimatePresence>

 {/* 결과 화면 한정 광고 — fun/layout 슬롯과 무충돌 (운영자 일괄 승인 2026-08-23) */}
 {result && <InArticleAd />}

 </div>
 </main>
 );
}
