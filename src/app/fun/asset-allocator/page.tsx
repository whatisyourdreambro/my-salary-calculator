"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Hand, Pause, Play, RotateCcw, Trophy } from "lucide-react";
import Cheer from "@/components/play/Cheer";
import styles from "@/components/play/play.module.css";
import ResultSharePanel from "@/components/ResultSharePanel";

// --- Game Constants & Types ---
const BASKET_WIDTH = 100;
const BASKET_HEIGHT = 80;
const ITEM_SIZE = 50;

type GameState = "start" | "playing" | "paused" | "gameover";

interface GameItem {
 id: number;
 x: number;
 y: number;
 type: "coin" | "diamond" | "bomb" | "goldbar";
 speed: number;
 rotation: number;
}

// --- Assets & Visuals ---
const ASSET_TYPES = {
 coin: { color: "#FFD700", score: 10, icon: "🪙" },
 goldbar: { color: "#CBA577", score: 30, icon: "🧈" },
 diamond: { color: "#5eead4", score: 50, icon: "💎" },
 bomb: { color: "#ef4444", score: -20, icon: "💣" },
};

export default function AssetAllocatorGame() {
 // --- State ---
 const canvasRef = useRef<HTMLCanvasElement>(null);
 const [gameState, setGameState] = useState<GameState>("start");
 // gameLoop 은 requestAnimationFrame 으로 다시 예약될 때 자기 렌더의 클로저를
 // 그대로 들고 간다. 종전에는 루프 재예약 조건이 클로저의 gameState 라
 // startGame(=="start" 렌더) 이 예약한 첫 프레임에서 조건이 false 가 되어
 // 루프가 1프레임 만에 멈췄다 — 60초 내내 화면이 정지한 채 0점 게임오버.
 // flappy/page.tsx 와 같은 방식으로 ref 를 두어 최신 상태를 읽는다.
 // (2026-09-06 전수검사)
 const gameStateRef = useRef<GameState>("start");
 const [score, setScore] = useState(0);
 const [timeLeft, setTimeLeft] = useState(60);
 const [highScore, setHighScore] = useState(0);

 // Game Loop Refs
 const requestRef = useRef<number | undefined>(undefined);
 const basketPos = useRef({ x: 0, y: 0 }); // y is fixed at bottom
 const items = useRef<GameItem[]>([]);
 const lastSpawn = useRef(0);
 const lastFrame = useRef(0);
 const scoreRef = useRef(0); // For sync inside loop
 /** 받은 자리에서 떠오르는 점수 글자 */
 const popups = useRef<{ x: number; y: number; text: string; life: number }[]>([]);

 // --- Controls ---
 useEffect(() => {
 const handleMouseMove = (e: MouseEvent) => {
 if (gameState !== "playing" || !canvasRef.current) return;
 const rect = canvasRef.current.getBoundingClientRect();
 const x = e.clientX - rect.left - BASKET_WIDTH / 2;
 // Clamp
 basketPos.current.x = Math.max(0, Math.min(x, canvasRef.current.width - BASKET_WIDTH));
 };

 const handleTouchMove = (e: TouchEvent) => {
 if (gameState !== "playing" || !canvasRef.current) return;
 const rect = canvasRef.current.getBoundingClientRect();
 const touch = e.touches[0];
 const x = touch.clientX - rect.left - BASKET_WIDTH / 2;
 basketPos.current.x = Math.max(0, Math.min(x, canvasRef.current.width - BASKET_WIDTH));
 };

 window.addEventListener("mousemove", handleMouseMove);
 window.addEventListener("touchmove", handleTouchMove, { passive: true });
 return () => {
 window.removeEventListener("mousemove", handleMouseMove);
 window.removeEventListener("touchmove", handleTouchMove);
 };
 }, [gameState]);

 // --- Game Loop ---
 const startGame = () => {
 if (requestRef.current !== undefined) cancelAnimationFrame(requestRef.current);
 setGameState("playing");
 gameStateRef.current = "playing";
 setScore(0);
 scoreRef.current = 0;
 setTimeLeft(60);
 items.current = [];
 popups.current = [];
 lastSpawn.current = performance.now();
 lastFrame.current = lastSpawn.current;

 if (canvasRef.current) {
 basketPos.current = { x: canvasRef.current.width / 2 - BASKET_WIDTH / 2, y: canvasRef.current.height - BASKET_HEIGHT - 20 };
 }

 requestRef.current = requestAnimationFrame(gameLoop);
 };

 // 멈추면 시계와 떨어지는 것이 함께 서고, 이어 하면 그 자리에서 다시 움직인다
 const pause = () => {
 if (gameStateRef.current !== "playing") return;
 gameStateRef.current = "paused";
 setGameState("paused");
 };
 const resume = () => {
 gameStateRef.current = "playing";
 setGameState("playing");
 lastFrame.current = performance.now();
 lastSpawn.current = lastFrame.current;
 requestRef.current = requestAnimationFrame(gameLoop);
 };

 const gameOver = useCallback(() => {
 if (gameStateRef.current !== "playing") return;
 setGameState("gameover");
 gameStateRef.current = "gameover";
 if (requestRef.current !== undefined) cancelAnimationFrame(requestRef.current);
 if (scoreRef.current > highScore) {
 setHighScore(scoreRef.current);
 try {
 localStorage.setItem("asset_allocator_highscore", scoreRef.current.toString());
 } catch {
 // 저장 실패 무시 — 게임 진행과 무관
 }
 }
 }, [highScore]);

 useEffect(() => {
 try {
 const saved = Number(localStorage.getItem("asset_allocator_highscore"));
 if (Number.isSafeInteger(saved) && saved > 0) setHighScore(saved);
 } catch {
 // 프라이버시 모드 등 localStorage 접근 불가 — 최고점 저장만 생략
 }
 }, []);

 // Timer
 useEffect(() => {
 if (gameState !== "playing") return;
 const timer = setInterval(() => {
 setTimeLeft((prev) => Math.max(0, prev - 1));
 }, 1000);
 return () => clearInterval(timer);
 }, [gameState]);

 // State updaters must remain pure: React may call them twice in Strict Mode.
 useEffect(() => {
 if (gameState === "playing" && timeLeft === 0) gameOver();
 }, [gameState, timeLeft, gameOver]);

 // 다른 탭이나 앱으로 가면 멈춰 둔다
 useEffect(() => {
 if (gameState !== "playing" || typeof document === "undefined" || !document.addEventListener) return;
 const leave = () => {
 if (!document.hidden) return;
 gameStateRef.current = "paused";
 setGameState("paused");
 };
 document.addEventListener("visibilitychange", leave);
 return () => document.removeEventListener("visibilitychange", leave);
 }, [gameState]);

 useEffect(() => () => {
 gameStateRef.current = "gameover";
 if (requestRef.current !== undefined) cancelAnimationFrame(requestRef.current);
 }, []);

 const gameLoop = (time: number) => {
 if (!canvasRef.current) return;
 const canvas = canvasRef.current;
 const ctx = canvas.getContext("2d");
 if (!ctx) return;

 // 낙하 속도는 60Hz 한 프레임 기준 — 120Hz 화면에서 두 배로 빨라지지 않게 지난 시간만큼 곱한다
 const frames = Math.min(Math.max(time - lastFrame.current, 0) / (1000 / 60), 3);
 lastFrame.current = time;

 // 1. Clear & Background (Luxury Felt)
 ctx.clearRect(0, 0, canvas.width, canvas.height);

 // 2. Spawn Items
 if (time - lastSpawn.current > 600) { // Spawn rate
 const width = canvas.width;
 const typeRand = Math.random();
 let type: "coin" | "diamond" | "bomb" | "goldbar" = "coin";

 if (typeRand > 0.9) type = "diamond";
 else if (typeRand > 0.8) type = "goldbar";
 else if (typeRand > 0.6) type = "bomb";

 items.current.push({
 id: Math.random(),
 x: Math.random() * (width - ITEM_SIZE),
 y: -ITEM_SIZE,
 type,
 speed: 3 + Math.random() * 3, // Random speed
 rotation: 0,
 });
 lastSpawn.current = time;
 }

 // 3. Update & Draw Items
 for (let i = items.current.length - 1; i >= 0; i--) {
 const item = items.current[i];
 item.y += item.speed * frames;
 item.rotation += 0.05 * frames;

 // Draw Item
 ctx.save();
 ctx.translate(item.x + ITEM_SIZE / 2, item.y + ITEM_SIZE / 2);
 ctx.rotate(item.rotation);
 ctx.font = "40px serif";
 ctx.textAlign = "center";
 ctx.textBaseline = "middle";
 // Glow effect for premium items — 그리기 전에 정해야 보인다
 if (item.type === 'diamond' || item.type === 'goldbar') {
 ctx.shadowColor = ASSET_TYPES[item.type].color;
 ctx.shadowBlur = 20;
 }
 ctx.fillText(ASSET_TYPES[item.type].icon, 0, 0);

 ctx.restore();

 // Collision Detection
 const buffer = 10; // Hitbox forgiveness
 if (
 item.y + ITEM_SIZE - buffer >= basketPos.current.y &&
 item.y + buffer <= basketPos.current.y + BASKET_HEIGHT &&
 item.x + ITEM_SIZE - buffer >= basketPos.current.x &&
 item.x + buffer <= basketPos.current.x + BASKET_WIDTH
 ) {
 // HIT
 scoreRef.current += ASSET_TYPES[item.type].score;
 setScore(scoreRef.current);
 const gained = ASSET_TYPES[item.type].score;
 popups.current.push({ x: item.x + ITEM_SIZE / 2, y: basketPos.current.y - 8, text: gained > 0 ? `+${gained}` : `${gained}`, life: 1 });
 items.current.splice(i, 1);
 continue;
 }

 // Missed / Out of bounds
 if (item.y > canvas.height) {
 items.current.splice(i, 1);
 }
 }

 // 4. Draw Basket (Luxury Briefcase)
 ctx.save();
 ctx.font = "80px serif";
 ctx.textAlign = "center";
 ctx.textBaseline = "top";
 ctx.shadowColor = "rgba(0,0,0,0.5)";
 ctx.shadowBlur = 15;
 ctx.shadowOffsetY = 10;
 ctx.fillText("💼", basketPos.current.x + BASKET_WIDTH / 2, basketPos.current.y);
 ctx.restore(); // 가방 그림자가 다음 프레임의 아이템에 남지 않게

 // 5. 받은 점수가 떠오르며 사라진다
 popups.current = popups.current.filter((popup) => (popup.life -= 0.024 * frames) > 0);
 for (const popup of popups.current) {
 ctx.globalAlpha = Math.min(1, popup.life * 1.6);
 ctx.font = "900 26px sans-serif";
 ctx.textAlign = "center";
 ctx.fillStyle = popup.text.startsWith("+") ? "#FDE68A" : "#fca5a5";
 ctx.fillText(popup.text, popup.x, popup.y - (1 - popup.life) * 46);
 }
 ctx.globalAlpha = 1;

 if (gameStateRef.current === "playing") {
 requestRef.current = requestAnimationFrame(gameLoop);
 }
 };

 // Resize Handler
 useEffect(() => {
 let lastWidth = -1;
 const handleResize = () => {
 // 휴대폰에서 스크롤하면 주소창이 접히며 높이만 바뀐다 — 그때마다 판 높이를 바꾸면 게임이 지워지고 아래 내용이 밀린다
 if (window.innerWidth === lastWidth) return;
 if (canvasRef.current) {
 lastWidth = window.innerWidth;
 canvasRef.current.width = window.innerWidth > 600 ? 600 : window.innerWidth - 32;
 canvasRef.current.height = window.innerHeight * 0.7;
 canvasRef.current.style.width = "auto";
 canvasRef.current.style.height = "auto";
 basketPos.current.x = Math.max(0, Math.min(basketPos.current.x, canvasRef.current.width - BASKET_WIDTH));
 basketPos.current.y = canvasRef.current.height - BASKET_HEIGHT - 20;
 }
 };
 window.addEventListener("resize", handleResize);
 handleResize();
 return () => window.removeEventListener("resize", handleResize);
 }, []);

 return (
 // 게임 영역(캔버스 판) 아래 끝에서 fun/layout 공통 광고 라벨까지 152px 이상 — Google 권장 150px(N2-app-tools-fun-11, 2026-11-17 운영자 승인).
 // 시작·게임오버: pb-32(128px)+광고 여백 24px. 플레이 중은 조작 안내 줄(gap 24+16px)만큼 더 멀다. 줄이지 말 것.
 <main className="min-h-screen bg-[#1c1917] flex flex-col items-center justify-center p-4 pb-32 relative overflow-hidden pt-28">
 {/* Background Gradient (외부 텍스처 제거 — CSS 그라데이션 대체) */}
 <div className="absolute inset-0 opacity-40 pointer-events-none"
 style={{ backgroundImage: `radial-gradient(circle at 50% 0%, rgba(203,165,119,0.12) 0%, transparent 55%), linear-gradient(180deg, #292524 0%, #1c1917 100%)` }} />

 {/* Gold Trim Border */}
 <div className="absolute inset-4 border-2 border-[#CBA577]/20 rounded-[3rem] pointer-events-none z-0" />

 <div className="relative z-10 w-full max-w-2xl flex flex-col items-center gap-6">

 {/* HUD */}
 <div className="w-full flex justify-between items-center px-6 py-4 bg-[#292524]/80 backdrop-blur-md rounded-2xl border border-[#CBA577]/30 shadow-2xl">
 <div className="flex flex-col">
 <span className="text-sm font-bold text-[#e0bf93]">모은 점수</span>
 <span className="text-3xl font-sans font-black text-white tabular-nums">
 {score.toLocaleString('ko-KR')}
 </span>
 </div>

 {/* 시계를 누르면 멈춘다 */}
 <button type="button" onClick={pause} disabled={gameState !== "playing"} aria-label={`멈추기. ${timeLeft}초 남음`} className="flex min-w-20 flex-col items-center rounded-xl px-2 transition enabled:hover:bg-white/10 enabled:active:scale-95">
 <span className={`text-4xl font-black leading-10 tabular-nums ${timeLeft <= 10 && gameState === "playing" ? "text-red-300" : "text-white"}`}>{timeLeft}</span>
 <span className="inline-flex items-center gap-1 text-xs font-bold leading-4 text-stone-200">{gameState === "playing" ? <><Pause aria-hidden className="h-3 w-3 fill-current" /> 멈추기</> : "남은 초"}</span>
 </button>

 <div className="flex flex-col items-end">
 <span className="text-sm font-bold text-[#e0bf93]">최고 기록</span>
 <span className="text-lg font-sans font-bold text-stone-300 tabular-nums">
 {highScore.toLocaleString('ko-KR')}
 </span>
 </div>
 </div>

 {/* Game Canvas Container */}
 <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-[#292524] bg-[#0c0a09]">
 {/* Canvas Background (Felt Table) */}
 <div className="absolute inset-0 bg-primary/20" />

 <canvas
 ref={canvasRef}
 // 크기 class 는 스크립트가 캔버스 크기를 정하기 전까지의 자리다(기본 300×150 → 화면 70% 로 커지며 첫 화면이 밀렸다, CLS 0.18).
 // 크기가 정해지면 handleResize 가 인라인 auto 로 풀어 종전과 같은 크기가 된다(2026-12-25).
 className="block relative z-10 touch-none cursor-none h-[70svh] w-[calc(100vw-32px)] min-[601px]:w-[600px]"
 />

 {/* Start Overlay */}
 {gameState === "start" && (
 <div className="absolute inset-0 z-20 bg-black/60 backdrop-blur-sm flex flex-col items-center overflow-y-auto p-8 text-center">
 {/* mt-auto·mb-auto: 낮은 화면에서 넘치면 위쪽이 잘리지 않고 스크롤된다 */}
 <h1 className="mt-auto text-4xl font-sans font-bold text-transparent bg-clip-text bg-gradient-to-b from-[#FDE68A] to-[#CBA577] mb-3 drop-shadow-sm">
 자산 배분 마스터
 </h1>
 <p className="text-stone-300 mb-8 font-sans text-base">
 떨어지는 금·다이아·동전은 받고 폭탄은 피하세요. 제한 시간은 60초입니다.
 </p>

 <div className="grid grid-cols-2 gap-4 mb-10 max-w-xs w-full">
 <div className="flex items-center gap-2 text-sm text-faint-blue">
 <span className="text-2xl">💎</span> <span className="font-bold text-white">+50</span>
 </div>
 <div className="flex items-center gap-2 text-sm text-faint-blue">
 <span className="text-2xl">🧈</span> <span className="font-bold text-white">+30</span>
 </div>
 <div className="flex items-center gap-2 text-sm text-faint-blue">
 <span className="text-2xl">🪙</span> <span className="font-bold text-white">+10</span>
 </div>
 <div className="flex items-center gap-2 text-sm text-faint-blue">
 <span className="text-2xl">💣</span> <span className="font-bold text-red-400">-20</span>
 </div>
 </div>

 <button
 onClick={startGame}
 className="mb-auto bg-[#CBA577] hover:bg-[#B59164] text-[#101216] font-bold text-xl px-12 py-6 rounded-full shadow-[0_0_30px_rgba(203,165,119,0.4)] transition-all hover:scale-105 flex items-center justify-center"
 >
 <Play aria-hidden className="fill-black mr-2 w-6 h-6" /> 게임 시작
 </button>
 </div>
 )}

 {/* 잠깐 멈춤 */}
 {gameState === "paused" && (
 <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/70 p-8 text-center">
 <p className="mb-6 text-3xl font-black text-white">잠깐 멈춤</p>
 <button type="button" onClick={resume} className="flex min-h-14 items-center gap-2 rounded-full bg-[#CBA577] px-8 text-xl font-bold text-black transition active:scale-95"><Play aria-hidden className="h-5 w-5 fill-black" /> 이어서 하기</button>
 </div>
 )}

 {/* Game Over Overlay */}
 {gameState === "gameover" && (
 <div className="absolute inset-0 z-20 bg-black/80 backdrop-blur-md flex flex-col items-center overflow-y-auto p-8 text-center">
 <div className={`relative mb-4 mt-auto shrink-0 ${styles.face}`}><Trophy aria-hidden className="h-20 w-20 text-[#CBA577]" /><Cheer after={500} reach={90} /></div>
 <h2 className="text-4xl font-sans font-bold text-white mb-1">SESSION CLOSED</h2>
 <p className="mb-4 text-sm font-bold text-stone-200">{score > 0 && score >= highScore ? "최고 기록이에요!" : "60초 동안 모은 점수"}</p>

 <div className="text-7xl font-sans font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-stone-400 mb-8">
 {score.toLocaleString('ko-KR')}
 </div>

 <div className="flex gap-4">
 <button
 onClick={startGame}
 type="button"
 className="flex min-h-12 items-center justify-center whitespace-nowrap rounded-full bg-[#CBA577] px-6 font-bold text-black transition hover:bg-[#B59164] active:scale-95"
 >
 <RotateCcw aria-hidden className="mr-2 h-5 w-5" /> 다시 하기
 </button>
 <button
 onClick={() => window.location.href = '/'}
 type="button"
 className="min-h-12 whitespace-nowrap rounded-full border border-white/30 px-6 font-bold text-stone-200 transition hover:bg-white/10"
 >
 홈으로
 </button>
 </div>

 {/* 점수 자랑 공유 — 바이럴 루프 */}
 <div className="mt-8 mb-auto flex flex-col items-center gap-3">
 <p className="text-sm font-bold text-white/85">
 내 자산 점수 자랑하기
 </p>
 <ResultSharePanel resultKey={JSON.stringify([gameState, score])}
 title={`자산 배분 게임에서 ${score.toLocaleString('ko-KR')}점 달성! | 머니샐러리`}
 description="떨어지는 자산을 받아 순자산을 불려보세요. 당신의 최고 기록은?"
 />
 </div>
 </div>
 )}
 </div>

 {/* Controls Hint */}
 {gameState === "playing" && (
 <div className="flex items-center gap-6 text-faint-blue text-xs font-bold leading-4">
 <p className="flex items-center gap-2 text-stone-200"><Hand aria-hidden className="h-4 w-4" /> 가방을 손가락이나 마우스로 끌어 받으세요</p>
 </div>
 )}

 {/* 게임 영역(드래그) 바로 아래에는 광고를 두지 않는다 — 드래그 중 오클릭 방지(2026-11-17 운영자 승인). 광고는 fun/layout 공통 슬롯만 */}
 </div>
 </main>
 );
}
