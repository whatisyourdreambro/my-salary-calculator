"use client";

import { useState, useEffect, useRef } from "react";
import { Play, RotateCcw, Trophy } from "lucide-react";
import ResultSharePanel from "@/components/ResultSharePanel";
// Game Constants
const GRAVITY = 0.4; // Reduced from 0.6
const JUMP_STRENGTH = -8; // Reduced from -10 to match gravity
const OBSTACLE_SPEED = 3;
const OBSTACLE_SPAWN_RATE = 2500; // Slower spawn (was 2000)
const GAP_SIZE = 180; // Wider gap (was 150)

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
 ctx.clearRect(0, 0, canvas.width, canvas.height);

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

 // Draw Top Obstacle (Tax Bill)
 ctx.fillStyle = "#ef4444"; // Red-500
 ctx.fillRect(obs.x, 0, 50, obs.topHeight);

 // Draw Bottom Obstacle (Inflation)
 ctx.fillStyle = "#f97316"; // Orange-500
 ctx.fillRect(obs.x, obs.topHeight + GAP_SIZE, 50, canvas.height - (obs.topHeight + GAP_SIZE));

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

 // Draw Bird (Salaryman)
 ctx.fillStyle = "#3b82f6"; // Blue-500
 ctx.beginPath();
 ctx.arc(50 + birdRef.current.size / 2, birdRef.current.y + birdRef.current.size / 2, birdRef.current.size / 2, 0, Math.PI * 2);
 ctx.fill();
 // Add eye for cuteness
 ctx.fillStyle = "white";
 ctx.beginPath();
 ctx.arc(50 + birdRef.current.size / 2 + 5, birdRef.current.y + birdRef.current.size / 2 - 5, 4, 0, Math.PI * 2);
 ctx.fill();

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
 <div className="absolute top-8 left-1/2 -translate-x-1/2 text-6xl font-black text-white/80 pointer-events-none select-none">
 {score}
 </div>
 )}

 {/* Start Screen */}
 {gameState === "start" && (
 <div className="absolute inset-0 bg-black/30 flex flex-col items-center justify-center text-white p-8 text-center">
 <Trophy className="w-16 h-16 text-yellow-300 mb-4" />
 <h2 className="text-2xl font-bold mb-2">준비되셨나요?</h2>
 <p className="text-faint-blue mb-2">세금과 물가를 피해 월급을 지켜라!</p>
 <p className="text-faint-blue mb-8">화면을 터치하거나 스페이스바를 눌러 점프하세요.</p>
 <button
 onClick={startGame}
 className="px-8 py-4 bg-primary hover:bg-primary text-white rounded-xl font-bold text-xl transition-colors flex items-center gap-2"
 >
 <Play className="w-6 h-6 fill-current" />
 게임 시작
 </button>
 </div>
 )}

 {/* Game Over Screen */}
 {gameState === "gameover" && (
 <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white p-8 text-center backdrop-blur-sm">
 <h2 className="text-4xl font-black text-white mb-2">GAME OVER</h2>
 <div className="bg-electric p-6 rounded-xl border border-canvas mb-6 w-full">
 <div className="flex justify-between items-center mb-2">
 <span className="text-faint-blue">이번 기록</span>
 <span className="text-2xl font-bold">{score}</span>
 </div>
 <div className="flex justify-between items-center">
 <span className="text-faint-blue">최고 기록</span>
 <span className="text-2xl font-bold text-yellow-300">{highScore}</span>
 </div>
 </div>

 <div className="flex gap-3 w-full">
 <button
 onClick={startGame}
 className="flex-1 py-3 bg-primary hover:bg-primary rounded-xl font-bold transition-colors flex items-center justify-center gap-2"
 >
 <RotateCcw className="w-5 h-5" />
 다시하기
 </button>
 </div>

 <div className="flex flex-col items-center gap-2 mt-4">
 <p className="text-sm font-bold text-faint-blue">점수 공유하기</p>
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
