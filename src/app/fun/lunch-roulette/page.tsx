"use client";

// 점심 메뉴 추천기 — 메뉴가 적힌 드럼이 돌다가 하나에 선다 (2026-12-27).
//  - 드럼은 transform(translate) 하나만 움직인다. 고른 메뉴는 돌기 시작할 때 이미 정해져 있고, 도착하면 글로 읽어 준다.
//  - 먹기 싫은 메뉴는 빼고 돌릴 수 있다. 접어 둔 칸이라 펼치지 않으면 아래 광고의 자리는 종전 그대로다.
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Check, ChevronDown, RefreshCw, Utensils } from "lucide-react";
import Cheer from "@/components/play/Cheer";
import styles from "@/components/play/play.module.css";
import ResultSharePanel from "@/components/ResultSharePanel";
import { InArticleAd } from "@/components/AdPlacement";
// 처음 보이는 셋(국밥·제육볶음·돈까스)은 흔한 글자만 — 찌개·햄버거의 글자는 100KB 짜리 글꼴 파일을 하나 더 부른다
const MENUS = [
 "제육볶음", "돈까스", "김치찌개", "된장찌개", "햄버거",
 "짜장면", "짬뽕", "마라탕", "초밥", "샐러드", "샌드위치", "국밥"
];
/** 한 칸의 높이(rem)와 도는 바퀴 수, 걸리는 시간 */
const ROW = 3.5;
const TURNS = 4;
const SPIN_MS = 2400;

export default function LunchRoulettePage() {
 const [result, setResult] = useState<string | null>(null);
 const [isSpinning, setIsSpinning] = useState(false);
 const [skipped, setSkipped] = useState<string[]>([]);
 /** 드럼의 나머지 칸은 처음 만질 때 채운다 */
 const [full, setFull] = useState(false);
 const strip = useRef<HTMLDivElement>(null);
 const place = useRef(0);
 const spinTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
 const menus = MENUS.filter((menu) => !skipped.includes(menu));

 useEffect(() => () => clearTimeout(spinTimer.current), []);

 const spin = () => {
 const drum = strip.current;
 if (!drum || isSpinning) return;
 flushSync(() => setFull(true));
 const target = Math.floor(Math.random() * menus.length);
 const to = (row: number) => { drum.style.translate = `0 ${-row * ROW}rem`; };
 // 지금 서 있는 메뉴와 같은 첫 바퀴의 자리로 옮겨 두고(보이는 것은 그대로다) 거기서부터 돈다
 drum.style.transition = "none";
 to(place.current % menus.length);
 void drum.offsetHeight;
 const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 drum.style.transition = still ? "none" : `translate ${SPIN_MS}ms cubic-bezier(0.14, 0.7, 0.12, 1)`;
 place.current = menus.length * TURNS + target;
 to(place.current);
 setIsSpinning(true);
 setResult(null);
 spinTimer.current = setTimeout(() => {
 setResult(menus[target]);
 setIsSpinning(false);
 }, still ? 0 : SPIN_MS);
 };

 const toggle = (menu: string) => {
 const next = skipped.includes(menu) ? skipped.filter((name) => name !== menu) : [...skipped, menu];
 // 둘은 남아야 고를 맛이 난다
 if (MENUS.length - next.length < 2) return;
 setSkipped(next);
 setResult(null);
 place.current = 0;
 if (strip.current) { strip.current.style.transition = "none"; strip.current.style.translate = "0 0"; }
 };

 return (
 <main className="w-full min-h-screen bg-white px-4 pt-24 pb-20 font-sans">
 <div className="text-center mb-8 border-b border-canvas pb-7">
 <Utensils className="w-12 h-12 text-primary mx-auto mb-4" />
 <h1 className="text-3xl font-black tracking-tight text-navy mb-3">
 점심 메뉴 추천기
 </h1>
 <p className="text-faint-blue font-medium">
 직장인의 최대 난제, 오늘 점심 뭐 먹지?
 </p>
 </div>

 <div className="max-w-md mx-auto">
 <div className="duotone-card relative mb-4 border-t-4 border-t-primary px-6 py-3">
 {/* 드럼 — 가운데 칸에 선 것이 오늘의 메뉴. 그림이라 읽어 주지 않는다 */}
 <div aria-hidden="true" className={`${styles.drum} ${result ? styles.stopped : ""}`}>
 <div ref={strip}>
 {/* 맨 위 한 칸은 끝 메뉴 — 처음 서 있을 때도 위아래가 차 보인다 */}
 {[menus[menus.length - 1], ...(full ? Array.from({ length: TURNS + 2 }, () => menus).flat() : menus.slice(0, 2))].map((menu, i) => <p key={i}>{menu}</p>)}
 </div>
 </div>
 {result && <Cheer after={0} reach={110} />}
 <p role="status" className="sr-only">{result ? `오늘 점심은 ${result}` : isSpinning ? "메뉴를 고르는 중" : ""}</p>
 </div>

 <button
 type="button"
 onPointerDown={() => setFull(true)}
 onClick={spin}
 disabled={isSpinning}
 className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-primary text-lg font-bold text-white shadow-md transition hover:bg-primary/90 active:scale-[0.98] disabled:bg-canvas-deeper disabled:text-muted-blue"
 >
 <RefreshCw aria-hidden className={isSpinning ? "animate-spin" : ""} size={18} />
 {isSpinning ? "고르는 중..." : result ? "다시 고르기" : "메뉴 추천받기"}
 </button>
 <details className="group mb-4 mt-2">
 <summary className="flex min-h-11 cursor-pointer list-none items-center justify-center gap-1 text-sm font-bold text-muted-blue [&::-webkit-details-marker]:hidden">
 먹기 싫은 메뉴 빼기{skipped.length > 0 && ` (${skipped.length}개 뺌)`} <ChevronDown aria-hidden size={16} className="transition-transform group-open:rotate-180" />
 </summary>
 <div className="grid grid-cols-3 gap-2 pb-2 pt-1 min-[400px]:grid-cols-4">
 {MENUS.map((menu) => {
 const on = !skipped.includes(menu);
 return (
 <button key={menu} type="button" aria-pressed={on} disabled={isSpinning} onClick={() => toggle(menu)}
 className="inline-flex min-h-11 items-center justify-center gap-1 rounded-xl border border-canvas-200 text-sm font-bold text-faint-blue line-through transition-colors aria-pressed:border-primary aria-pressed:bg-primary/10 aria-pressed:text-primary aria-pressed:no-underline">
 {on && <Check aria-hidden size={14} />}{menu}
 </button>
 );
 })}
 </div>
 </details>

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
