"use client";

import { useState, useEffect, useRef } from "react";
import { Play, RotateCcw, Trophy } from "lucide-react";
import ResultSharePanel from "@/components/ResultSharePanel";
import styles from "@/components/play/play.module.css";
// Game Constants
const GRAVITY = 0.4; // Reduced from 0.6
const JUMP_STRENGTH = -8; // Reduced from -10 to match gravity
const OBSTACLE_SPEED = 3;
const OBSTACLE_SPAWN_RATE = 2500; // Slower spawn (was 2000)
const GAP_SIZE = 180; // Wider gap (was 150)

/** 구름 셋 — 천천히 흘러 앞으로 가는 느낌을 준다(부딪히지 않는 배경) */
const CLOUDS = [[60, 110, 1], [250, 210, 0.7], [380, 70, 0.55]] as const;

function drawSky(ctx: CanvasRenderingContext2D, width: number, height: number, time: number) {
 const sky = ctx.createLinearGradient(0, 0, 0, height);
 sky.addColorStop(0, "#0b3fc9");
 sky.addColorStop(1, "#4d86ff");
 ctx.fillStyle = sky;
 ctx.fillRect(0, 0, width, height);
 ctx.fillStyle = "rgba(255,255,255,0.22)";
 for (const [x, y, size] of CLOUDS) {
 const at = ((x - time * 0.02 * size) % (width + 120) + width + 120) % (width + 120) - 60;
 ctx.beginPath();
 ctx.arc(at, y, 18 * size, 0, Math.PI * 2);
 ctx.arc(at + 20 * size, y - 9 * size, 22 * size, 0, Math.PI * 2);
 ctx.arc(at + 44 * size, y, 17 * size, 0, Math.PI * 2);
 ctx.fill();
 }
}

/** 기둥 하나 — 무엇을 피하는지 글로 적는다 */
function drawPillar(ctx: CanvasRenderingContext2D, x: number, y: number, height: number, color: string, name: string, lipAtBottom: boolean) {
 ctx.fillStyle = color;
 ctx.fillRect(x, y, 50, height);
 ctx.fillStyle = "rgba(0,0,0,0.18)";
 ctx.fillRect(x, lipAtBottom ? y + height - 12 : y, 50, 12);
 if (height < 60) return;
 ctx.fillStyle = "#ffffff";
 ctx.font = "800 17px sans-serif";
 ctx.textAlign = "center";
 ctx.fillText(name, x + 25, lipAtBottom ? y + height - 26 : y + 38);
}

/** 날개 달린 직장인 — 오르면 위를, 떨어지면 아래를 본다 */
function drawHero(ctx: CanvasRenderingContext2D, bird: { y: number; velocity: number; size: number }, time: number) {
 const r = bird.size / 2;
 ctx.save();
 ctx.translate(50 + r, bird.y + r);
 ctx.rotate(Math.max(-0.45, Math.min(0.7, bird.velocity * 0.055)));
 const flap = bird.velocity < 0 ? Math.sin(time / 34) * 7 : 4;
 ctx.fillStyle = "#dbe7ff";
 ctx.beginPath();
 ctx.ellipse(-9, flap, 11, 6, -0.5, 0, Math.PI * 2);
 ctx.fill();
 ctx.fillStyle = "#ffc53d";
 ctx.beginPath();
 ctx.arc(0, 0, r, 0, Math.PI * 2);
 ctx.fill();
 ctx.fillStyle = "#14213d";
 ctx.beginPath();
 ctx.arc(5, -4, 2.6, 0, Math.PI * 2);
 ctx.fill();
 ctx.fillStyle = "#d32f2f";
 ctx.beginPath();
 ctx.moveTo(1, 5);
 ctx.lineTo(-3, 13);
 ctx.lineTo(1, 17);
 ctx.lineTo(5, 13);
 ctx.closePath();
 ctx.fill();
 ctx.restore();
}

export default function FlappyGamePage() {
 const [gameState, setGameState] = useState<"start" | "playing" | "gameover">("start");
 const [score, setScore] = useState(0);
 const [highScore, setHighScore] = useState(0);

 const canvasRef = useRef<HTMLCanvasElement>(null);
 const requestRef = useRef<number | undefined>(undefined);
 const gameStateRef = useRef<"start" | "playing" | "gameover">("start"); // Ref for loop access
 const birdRef = useRef({ x: 50, y: 300, velocity: 0, size: 30 });
 const obstaclesRef = useRef<{ x: number; topHeight: number; passed: boolean }[]>([]);
 const lastSpawnTime = useRef(0);
 const lastFrameTime = useRef(0);
 const scoreRef = useRef(0); // Ref for score to avoid closure issues in loop if needed
 // 최고점도 ref로 비교 — 스페이스바 핸들러(deps [])는 첫 렌더의 startGame→update→gameOver
 // 클로저를 쥐고 있어 state(highScore=0)로 비교하면 낮은 점수가 저장된 최고점을 덮어쓴다.
 const highScoreRef = useRef(0);

 // Sync ref with state
 useEffect(() => {
 gameStateRef.current = gameState;
 }, [gameState]);

 // Load high score
 useEffect(() => {
 try {
 const saved = parseInt(localStorage.getItem("flappyHighScore") ?? "", 10);
 if (Number.isFinite(saved) && saved > 0) {
 highScoreRef.current = saved;
 setHighScore(saved);
 }
 } catch {
 // 프라이버시 모드 등 localStorage 접근 불가 — 최고점 저장만 생략
 }
 }, []);

 // Game Loop
 const update = (time: number) => {
 if (gameStateRef.current !== "playing") return; // Stop if not playing

 const canvas = canvasRef.current;
 if (!canvas) return;
 const ctx = canvas.getContext("2d");
 if (!ctx) return;

 // 속도 상수는 60Hz 한 프레임 기준 — 120Hz 화면에서 두 배로 빨라지지 않게 지난 시간만큼 곱한다
 const frames = Math.min(Math.max(time - lastFrameTime.current, 0) / (1000 / 60), 3);
 lastFrameTime.current = time;

 // Clear canvas
 drawSky(ctx, canvas.width, canvas.height, time);

 // Update Bird
 birdRef.current.velocity += GRAVITY * frames;
 birdRef.current.y += birdRef.current.velocity * frames;

 // Spawn Obstacles
 if (time - lastSpawnTime.current > OBSTACLE_SPAWN_RATE) {
 const minHeight = 50;
 const maxHeight = canvas.height - GAP_SIZE - minHeight;
 const topHeight = Math.random() * (maxHeight - minHeight) + minHeight;

 obstaclesRef.current.push({
 x: canvas.width,
 topHeight,
 passed: false
 });
 lastSpawnTime.current = time;
 }

 // Update & Draw Obstacles
 obstaclesRef.current.forEach((obs) => {
 obs.x -= OBSTACLE_SPEED * frames;

 drawPillar(ctx, obs.x, 0, obs.topHeight, "#dc2626", "세금", true);
 drawPillar(ctx, obs.x, obs.topHeight + GAP_SIZE, canvas.height - (obs.topHeight + GAP_SIZE), "#c2410c", "물가", false);

 // Collision Detection (Forgiving Hitbox)
 const bird = birdRef.current;
 const hitboxPadding = 5; // Make hitbox smaller than visual size
 const birdLeft = bird.x + hitboxPadding;
 const birdRight = bird.x + bird.size - hitboxPadding;
 const birdTop = bird.y + hitboxPadding;
 const birdBottom = bird.y + bird.size - hitboxPadding;

 if (
 birdTop < obs.topHeight ||
 birdBottom > obs.topHeight + GAP_SIZE
 ) {
 if (birdRight > obs.x && birdLeft < obs.x + 50) {
 gameOver();
 }
 }

 // Score Update
 // Score when bird passes the obstacle safely
 // Bird is at 50. Obstacle passes when obs.x + 50 < 50.
 if (gameStateRef.current === "playing" && !obs.passed && obs.x + 50 < 50) {
 obs.passed = true;
 scoreRef.current += 1;
 setScore(scoreRef.current);
 }
 });

 // Remove off-screen obstacles
 obstaclesRef.current = obstaclesRef.current.filter(obs => obs.x > -50);

 drawHero(ctx, birdRef.current, time);

 // Floor/Ceiling Collision
 if (birdRef.current.y > canvas.height || birdRef.current.y < 0) {
 gameOver();
 }

 if (gameStateRef.current === "playing") {
 requestRef.current = requestAnimationFrame(update);
 }
 };

 const startGame = () => {
 setGameState("playing");
 gameStateRef.current = "playing"; // Immediate update for loop
 setScore(0);
 scoreRef.current = 0;
 birdRef.current = { x: 50, y: 300, velocity: 0, size: 30 };
 obstaclesRef.current = [];
 lastSpawnTime.current = performance.now();
 lastFrameTime.current = lastSpawnTime.current;
 requestRef.current = requestAnimationFrame(update);
 };

 const gameOver = () => {
 setGameState("gameover");
 gameStateRef.current = "gameover";
 if (requestRef.current) cancelAnimationFrame(requestRef.current);

 if (scoreRef.current > highScoreRef.current) {
 highScoreRef.current = scoreRef.current;
 setHighScore(scoreRef.current);
 try {
 localStorage.setItem("flappyHighScore", scoreRef.current.toString());
 } catch {
 // 저장 실패 무시 — 게임 진행과 무관
 }
 }
 };

 const jump = () => {
 if (gameStateRef.current === "playing") {
 birdRef.current.velocity = JUMP_STRENGTH;
 }
 };

 useEffect(() => {
 const handleKeyPress = (e: KeyboardEvent) => {
 if (e.code === "Space") {
 // 검색창 입력이나 링크·버튼 누르기까지 가로채지 않는다
 if (e.target instanceof HTMLElement && e.target.closest("a, button, input, textarea, select, summary, [contenteditable]")) return;
 e.preventDefault();
 if (e.repeat) return; // 길게 누르면 계속 뛰거나 끝나자마자 다시 시작되던 문제
 if (gameStateRef.current === "playing") {
 jump();
 } else {
 startGame();
 }
 }
 };
 window.addEventListener("keydown", handleKeyPress);
 return () => {
 window.removeEventListener("keydown", handleKeyPress);
 gameStateRef.current = "gameover";
 if (requestRef.current) cancelAnimationFrame(requestRef.current);
 };
 // 리스너는 한 번만 등록한다. 첫 렌더 클로저여도 게임 상태·점수·최고점을 모두 ref로 읽어 안전.
 // eslint-disable-next-line react-hooks/exhaustive-deps
 }, []);

 return (
 // 캔버스 아래 끝에서 fun/layout 공통 광고 라벨까지 152px 이상 — Google 권장 150px(OF4 A2, 운영자 결정).
 // 세로 가운데 정렬이라 남는 높이는 거리만 늘린다. 최소 = pb-32(128px)+광고 여백 24px. 줄이지 말 것.
 <main className="w-full min-h-screen bg-electric flex flex-col items-center justify-center px-4 pt-20 pb-32 overflow-hidden">
 {/* 제목이 고정 머리글 뒤에 숨어 위 여백을 64px 늘렸다. 늘린 만큼 제목을 한 줄로 줄이고 안내 글은 시작 화면 안으로 옮겨
     캔버스·광고 위치와 캔버스 ↔ 광고 거리(pb-32)는 그대로다 */}
 <div className="max-w-md w-full space-y-1">
 <div className="text-center">
 <h1 className="text-xl leading-7 font-black text-navy tracking-tight">
 FLAPPY <span className="text-electric">SALARYMAN</span>
 </h1>
 </div>

 <div className="relative bg-electric rounded-2xl overflow-hidden shadow-2xl border-4 border-canvas">
 <canvas
 ref={canvasRef}
 width={400}
 height={600}
 onPointerDown={jump}
 className="w-full h-auto cursor-pointer bg-electric touch-none"
 />

 {/* Score Overlay */}
 {gameState === "playing" && (
 <div className="pointer-events-none absolute inset-x-0 top-6 select-none text-center text-white">
 <p key={score} className={`text-6xl font-black ${styles.shout}`}>{score}</p>
 {score === 0 && <p className="text-base font-bold">톡톡 누르면 올라가요</p>}
 </div>
 )}

 {/* Start Screen */}
 {gameState === "start" && (
 <div className="absolute inset-0 bg-black/30 flex flex-col items-center justify-center text-white p-8 text-center">
 <Trophy className="w-16 h-16 text-yellow-300 mb-4" />
 <h2 className="text-2xl font-bold mb-2">준비되셨나요?</h2>
 <p className="mb-2 text-lg font-bold text-white">세금과 물가를 피해 월급을 지켜라!</p>
 <p className="mb-8 text-white">화면을 터치하거나 스페이스바를 눌러 점프하세요.</p>
 <button
 onClick={startGame}
 type="button"
 className="flex min-h-14 items-center gap-2 rounded-2xl bg-[#ffffff] px-8 text-xl font-black text-[#0b3fc9] shadow-lg transition active:scale-95"
 >
 <Play className="w-6 h-6 fill-current" />
 게임 시작
 </button>
 </div>
 )}

 {/* Game Over Screen */}
 {gameState === "gameover" && (
 <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white p-8 text-center backdrop-blur-sm">
 <div className={styles.face}>
 <h2 className="text-4xl font-black text-white mb-2">GAME OVER</h2>
 </div>
 <div className="bg-electric p-6 rounded-xl border border-canvas mb-6 w-full">
 <div className="flex justify-between items-center mb-2">
 <span className="font-bold text-white">이번 기록</span>
 <span className="text-2xl font-bold">{score}</span>
 </div>
 <div className="flex justify-between items-center">
 <span className="font-bold text-white">{score > 0 && score >= highScore ? "최고 기록을 세웠어요!" : "최고 기록"}</span>
 <span className="text-2xl font-bold text-yellow-300">{highScore}</span>
 </div>
 </div>

 <div className="flex gap-3 w-full">
 <button
 onClick={startGame}
 type="button"
 className="flex min-h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-[#ffffff] text-lg font-black text-[#0b3fc9] transition active:scale-95"
 >
 <RotateCcw aria-hidden className="w-5 h-5" />
 다시 하기
 </button>
 </div>

 <div className="flex flex-col items-center gap-2 mt-4">
 <p className="text-sm font-bold text-white">점수 공유하기</p>
 <ResultSharePanel resultKey={JSON.stringify([gameState, score])} title={`내 점수는 ${score}점! Flappy Salaryman으로 세금을 피해 월급을 지켰습니다.`} />
 </div>
 </div>
 )}
 </div>

 {/* 캔버스(탭=점프) 바로 아래에는 광고를 두지 않는다 — 연타 중 오클릭 방지(2026-11-01 운영자 승인 1번). 광고는 fun/layout 공통 슬롯만 */}
 </div>
 </main>
 );
}
