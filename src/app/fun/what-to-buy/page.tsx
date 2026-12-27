"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import Slider from "@/components/calc/Slider";
import Cheer from "@/components/play/Cheer";
import styles from "@/components/play/play.module.css";
import ResultSharePanel from "@/components/ResultSharePanel";
import { InArticleAd } from "@/components/AdPlacement";

// 막대는 비율로 움직인다. 커피값부터 빌딩값까지 한 막대에 담으면 균등 간격은 한 칸이 수십만원이라 적은 예산을 고를 수 없다.
const MIN_BUDGET = 1_000;
const MAX_BUDGET = 5_000_000_000;
const SLIDER_STEPS = 150;
/** 막대 위치(0~150) → 예산(앞 두 자리만 남긴 금액) */
const positionToBudget = (position: number) => Number((MIN_BUDGET * (MAX_BUDGET / MIN_BUDGET) ** (position / SLIDER_STEPS)).toPrecision(2));
const budgetToPosition = (budget: number) => Math.round((SLIDER_STEPS * Math.log(budget / MIN_BUDGET)) / Math.log(MAX_BUDGET / MIN_BUDGET));

/** 진열장의 그림과 짧은 이름 — ITEMS 의 이름으로 찾는다 */
const SHELF: Record<string, readonly [picture: string, short: string]> = {
 "커피": ["☕", "커피"], "치킨": ["🍗", "치킨"], "넷플릭스 1년 구독": ["📺", "넷플릭스"], "아이패드": ["📱", "아이패드"],
 "맥북 프로": ["💻", "맥북"], "롤렉스 시계": ["⌚", "롤렉스"], "포르쉐 911": ["🏎️", "포르쉐"], "강남 꼬마빌딩": ["🏢", "꼬마빌딩"],
};
const countText = (count: number) => (count >= 10_000 ? `${Math.floor(count / 10_000).toLocaleString("ko-KR")}만 개` : `${count.toLocaleString("ko-KR")}개`);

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
 }, 300);
 };
 /** 지금 예산으로 살 수 있는 가장 비싼 것 — 단추를 누르면 이것이 답이 된다 */
 const best = ITEMS.filter((item) => item.price <= budget).pop()?.name;

 return (
 <main className="w-full min-h-screen bg-white px-4 pt-24 pb-20 font-sans">
 <div className="text-center mb-8 border-b border-canvas pb-7">
 <h1 className="text-3xl font-black tracking-tight text-navy mb-3">
 플렉스(FLEX) 계산기
 </h1>
 <p className="text-faint-blue font-medium">
 미리 정한 예시 가격으로 이 돈을 환산해보세요. 실제 판매가격과 구매 조건은 다를 수 있습니다.
 </p>
 </div>

 <div className="max-w-xl mx-auto space-y-6">
 <div className="duotone-card p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] sm:px-7">
 <div className="flex items-baseline justify-between">
 <label htmlFor="budget" className="text-sm font-bold text-muted-blue">예산</label>
 <span aria-hidden="true" className="text-3xl font-black text-navy tabular-nums">
 {budget.toLocaleString('ko-KR')}<span className="text-lg text-faint-blue ml-1">원</span>
 </span>
 </div>
 <Slider id="budget" label="예산" min={0} max={SLIDER_STEPS} step={1} value={budgetToPosition(budget)} text={`${budget.toLocaleString("ko-KR")}원`} onChange={(position) => setBudget(positionToBudget(position))} />

 {/* 진열장 — 살 수 있게 된 물건에 불이 켜지고 몇 개인지 적힌다 */}
 <ul aria-label="지금 예산으로 살 수 있는 것" className="mb-3 mt-2 grid grid-cols-4 gap-2 text-center">
 {ITEMS.map(({ name, price }) => {
 const count = Math.floor(budget / price);
 const [picture, short] = SHELF[name];
 return (
 <li key={name} data-on={count > 0 ? "" : undefined} data-best={name === best ? "" : undefined} className={styles.goods}>
 <span key={count > 0 ? "on" : "off"} aria-hidden="true" className="block text-2xl leading-8">{picture}</span>
 <span className="block truncate text-xs leading-4">{short}</span>
 <b className="block text-xs leading-4">{count > 0 ? countText(count) : <span className="font-medium">아직</span>}</b>
 </li>
 );
 })}
 </ul>

 <div className="mb-3 grid grid-cols-4 gap-2">
 <button onClick={() => addBudget(10000)} type="button" className="min-h-11 rounded-xl bg-canvas-dark text-xs font-bold min-[360px]:text-sm text-muted-blue transition hover:bg-canvas-deeper active:scale-95">+1만</button>
 <button onClick={() => addBudget(100000)} type="button" className="min-h-11 rounded-xl bg-canvas-dark text-xs font-bold min-[360px]:text-sm text-muted-blue transition hover:bg-canvas-deeper active:scale-95">+10만</button>
 <button onClick={() => addBudget(1000000)} type="button" className="min-h-11 rounded-xl bg-canvas-dark text-xs font-bold min-[360px]:text-sm text-muted-blue transition hover:bg-canvas-deeper active:scale-95">+100만</button>
 <button onClick={() => addBudget(10000000)} type="button" className="min-h-11 rounded-xl bg-canvas-dark text-xs font-bold min-[360px]:text-sm text-muted-blue transition hover:bg-canvas-deeper active:scale-95">+1000만</button>
 </div>

 <button
 onClick={search}
 disabled={isSearching}
 type="button"
 className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-primary text-lg font-bold text-white shadow-sm transition hover:bg-primary/90 active:scale-[0.98] disabled:opacity-60"
 >
 <Search className={isSearching ? "animate-pulse" : ""} size={18} />
 {isSearching ? "계산 중..." : "무엇을 살 수 있을까?"}
 </button>
 </div>

 {result && (
 <div key={`${result.name}-${result.budget}`} className={`duotone-card border-t-4 border-t-primary p-5 text-center shadow-[0_8px_30px_rgb(0,0,0,0.06)] sm:p-6 ${styles.reveal}`}>
 <p className="mb-1 text-sm font-bold text-muted-blue">이 예산으로 살 수 있는 가장 비싼 것</p>
 <p aria-hidden="true" className={`relative mx-auto w-24 text-6xl leading-[1.25] ${styles.face}`}>{SHELF[result.name]?.[0] ?? "🥲"}{result.quantity > 0 && <Cheer after={640} />}</p>
 <h2 className="text-4xl font-black text-primary mb-1">
 {result.name}
 </h2>
 {result.quantity > 1 && (
 <p className="mb-1 text-2xl font-bold text-navy tabular-nums">
 무려 {result.quantity.toLocaleString("ko-KR")}개!
 </p>
 )}
 <p className="text-faint-blue font-medium">{result.desc}</p>

 {/* 결과 공유 */}
 <div className="flex flex-col items-center gap-2 mt-6">
 <p className="text-sm font-bold text-faint-blue">결과 공유하기</p>
 <ResultSharePanel resultKey={JSON.stringify([budget, result])} resultIsCurrent={result.budget === budget && !isSearching}
 title={result.quantity === 0
 ? `예산 ${result.budget.toLocaleString('ko-KR')}원으로는 아직 살 수 있는 것이 없어요`
 : `예산 ${result.budget.toLocaleString('ko-KR')}원으로 '${result.name}' ${result.quantity > 1 ? `${result.quantity.toLocaleString('ko-KR')}개 ` : ''}플렉스 가능!`}
 description="플렉스(FLEX) 계산기 - 이 예산으로 뭘 살 수 있을까?"
 />
 </div>
 </div>
 )}

 {/* 결과 화면 한정 광고 — fun/layout 슬롯과 무충돌 (운영자 일괄 승인 2026-08-23) */}
 {result && <InArticleAd />}

 </div>
 </main>
 );
}
