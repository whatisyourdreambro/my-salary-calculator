"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { ArrowLeft, ArrowRight, ArrowDown, RotateCw, RefreshCw, Pause, Play, Trophy } from "lucide-react";
import styles from "@/components/play/play.module.css";
import ResultSharePanel from "@/components/ResultSharePanel";
// --- Game Constants & Types ---
const ROWS = 20;
const COLS = 10;
const TICK_RATE_MS = 800; // Initial speed
const SPEED_INCREMENT = 0.95; // Speed multiplier per level

type TetrominoType = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';
type Cell = { type: TetrominoType | null; locked: boolean };
type Grid = Cell[][];

// 블록 7종 각기 다른 색 (그림자 색상과 동일 계열로 복원)
const TETROMINOS: Record<TetrominoType, { shape: number[][]; color: string }> = {
 I: { shape: [[1, 1, 1, 1]], color: "bg-[#22d3ee] shadow-[0_0_10px_rgba(34,211,238,0.8)]" },
 O: { shape: [[1, 1], [1, 1]], color: "bg-[#facc15] shadow-[0_0_10px_rgba(250,204,21,0.8)]" },
 T: { shape: [[0, 1, 0], [1, 1, 1]], color: "bg-[#a855f7] shadow-[0_0_10px_rgba(168,85,247,0.8)]" },
 S: { shape: [[0, 1, 1], [1, 1, 0]], color: "bg-[#22c55e] shadow-[0_0_10px_rgba(34,197,94,0.8)]" },
 Z: { shape: [[1, 1, 0], [0, 1, 1]], color: "bg-[#ef4444] shadow-[0_0_10px_rgba(239,68,68,0.8)]" },
 J: { shape: [[1, 0, 0], [1, 1, 1]], color: "bg-[#3b82f6] shadow-[0_0_10px_rgba(59,130,246,0.8)]" },
 L: { shape: [[0, 0, 1], [1, 1, 1]], color: "bg-[#f97316] shadow-[0_0_10px_rgba(249,115,22,0.8)]" },
};

const createEmptyGrid = (): Grid =>
 Array.from({ length: ROWS }, () => Array(COLS).fill({ type: null, locked: false }));

// --- Helper Functions ---
const getRandomTetromino = (): { type: TetrominoType; shape: number[][] } => {
 const types: TetrominoType[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];
 const type = types[Math.floor(Math.random() * types.length)];
 return { type, shape: TETROMINOS[type].shape };
};

export default function TetrisPage() {
 // --- State ---
 const [grid, setGrid] = useState<Grid>(createEmptyGrid());
 const [activePiece, setActivePiece] = useState<{ type: TetrominoType; shape: number[][]; x: number; y: number } | null>(null);
 const [score, setScore] = useState(0);
 const [level, setLevel] = useState(1);
 // 누적 삭제 줄 수 — 10줄마다 레벨업 (레벨 계산의 단일 소스)
 const [totalLines, setTotalLines] = useState(0);
 const [gameOver, setGameOver] = useState(false);
 const [isPlaying, setIsPlaying] = useState(false);
 const [highScore, setHighScore] = useState(0);
 const [paused, setPaused] = useState(false);
 const running = isPlaying && !gameOver && !paused;

 // --- Initialization ---
 useEffect(() => {
 try {
 const savedHighScore = Number(localStorage.getItem("tetris_highscore"));
 if (Number.isSafeInteger(savedHighScore) && savedHighScore > 0) setHighScore(savedHighScore);
 } catch {
 // 프라이버시 모드 등 localStorage 접근 불가 — 최고점 저장만 생략
 }
 }, []);

 useEffect(() => {
 if (score > highScore) {
 setHighScore(score);
 try {
 localStorage.setItem("tetris_highscore", score.toString());
 } catch {
 // 저장 실패 무시 — 게임 진행과 무관
 }
 }
 }, [score, highScore]);

 // --- Game Logic ---
 const spawnPiece = useCallback(() => {
 const { type, shape } = getRandomTetromino();
 setActivePiece({
 type,
 shape,
 x: Math.floor(COLS / 2) - Math.floor(shape[0].length / 2),
 y: 0,
 });
 }, []);

 const checkCollision = useCallback((piece: typeof activePiece, moveX = 0, moveY = 0, rotatedShape?: number[][]) => {
 if (!piece) return false;
 const shape = rotatedShape || piece.shape;

 for (let r = 0; r < shape.length; r++) {
 for (let c = 0; c < shape[r].length; c++) {
 if (shape[r][c]) {
 const newX = piece.x + c + moveX;
 const newY = piece.y + r + moveY;

 if (newX < 0 || newX >= COLS || newY >= ROWS) return true; // Wall/Floor collision
 if (newY >= 0 && grid[newY][newX].locked) return true; // Block collision
 }
 }
 }
 return false;
 }, [grid]);

 const lockPiece = useCallback(() => {
 if (!activePiece) return;

 const newGrid = grid.map(row => [...row]);
 activePiece.shape.forEach((row, r) => {
 row.forEach((cell, c) => {
 if (cell) {
 const y = activePiece.y + r;
 const x = activePiece.x + c;
 if (y >= 0 && y < ROWS && x >= 0 && x < COLS) {
 newGrid[y][x] = { type: activePiece.type, locked: true };
 }
 }
 });
 });

 // Clear Lines
 let linesCleared = 0;
 for (let r = ROWS - 1; r >= 0; r--) {
 if (newGrid[r].every(cell => cell.locked)) {
 newGrid.splice(r, 1);
 newGrid.unshift(Array(COLS).fill({ type: null, locked: false }));
 linesCleared++;
 r++; // Check same row index again
 }
 }

 if (linesCleared > 0) {
 setScore(prev => prev + (linesCleared * 100 * level));
 // 한 번에 지울 수 있는 줄은 최대 4줄이라 종전 식
 // Math.floor((level*10 + linesCleared)/10) 은 항상 현재 레벨을 그대로 돌려줬다
 // (레벨이 오르려면 한 번에 10줄을 지워야 하는데 10칸 보드에서 불가능) →
 // 게임 내내 레벨 1 고정, SPEED_INCREMENT 가 사문이었다. 누적 줄 수 기준으로 교체.
 setTotalLines(prev => {
 const next = prev + linesCleared;
 setLevel(Math.floor(next / 10) + 1);
 return next;
 });
 }

 setGrid(newGrid);
 setActivePiece(null); // Trigger spawn next tick

 // Check Game Over
 if (activePiece.y <= 0) {
 setGameOver(true);
 setIsPlaying(false);
 }
 }, [activePiece, grid, level]);

 const move = useCallback((dirX: number, dirY: number) => {
 if (!activePiece || !running) return;

 if (!checkCollision(activePiece, dirX, dirY)) {
 setActivePiece(prev => prev ? { ...prev, x: prev.x + dirX, y: prev.y + dirY } : null);
 } else if (dirY > 0) {
 lockPiece(); // Lock if hitting bottom
 }
 }, [activePiece, running, checkCollision, lockPiece]);

 const rotate = useCallback(() => {
 if (!activePiece || !running) return;

 const rotatedShape = activePiece.shape[0].map((_, index) =>
 activePiece.shape.map(row => row[index]).reverse()
 );

 if (!checkCollision(activePiece, 0, 0, rotatedShape)) {
 setActivePiece(prev => prev ? { ...prev, shape: rotatedShape } : null);
 }
 }, [activePiece, running, checkCollision]);

 // Horizontal movement and rotation must not restart the gravity countdown.
 // Read the latest move callback while keeping the level's interval stable.
 const moveRef = useRef(move);
 useEffect(() => {
 moveRef.current = move;
 }, [move]);

 // --- Game Loop ---
 useEffect(() => {
 if (!isPlaying || gameOver) return;
 if (!activePiece) {
 spawnPiece();
 }
 }, [isPlaying, gameOver, activePiece, spawnPiece]);

 useEffect(() => {
 if (!running) return;

 const speed = Math.max(100, TICK_RATE_MS * Math.pow(SPEED_INCREMENT, level - 1));
 const timer = window.setInterval(() => {
 moveRef.current(0, 1);
 }, speed);

 return () => window.clearInterval(timer);
 }, [running, level]);

 // 다른 탭이나 앱으로 가면 멈춰 둔다 — 돌아왔을 때 이미 끝나 있지 않게
 useEffect(() => {
 if (!running || typeof document === "undefined" || !document.addEventListener) return;
 const stop = () => { if (document.hidden) setPaused(true); };
 document.addEventListener("visibilitychange", stop);
 return () => document.removeEventListener("visibilitychange", stop);
 }, [running]);

 // 방향 단추를 누르고 있으면 계속 간다. 톡 누르면 종전처럼 한 칸
 const holding = useRef<{ timer?: ReturnType<typeof setTimeout>; moved: boolean }>({ moved: false });
 useEffect(() => () => clearTimeout(holding.current.timer), []);
 const hold = (dirX: number, dirY: number) => {
 const stop = () => clearTimeout(holding.current.timer);
 return {
 onPointerDown: () => {
 stop();
 holding.current.moved = false;
 const again = () => {
 holding.current.moved = true;
 moveRef.current(dirX, dirY);
 holding.current.timer = setTimeout(again, 70);
 };
 holding.current.timer = setTimeout(again, 260);
 },
 onPointerUp: stop,
 onPointerLeave: stop,
 onPointerCancel: stop,
 onClick: () => {
 if (holding.current.moved) { holding.current.moved = false; return; }
 move(dirX, dirY);
 },
 };
 };

 // --- Controls ---
 useEffect(() => {
 const handleKeyDown = (e: KeyboardEvent) => {
 if (!isPlaying || gameOver) return;
 if (e.key === "p" || e.key === "P" || e.key === "ㅔ") { setPaused((now) => !now); return; }
 const target = e.target;
 if (target instanceof HTMLElement && (target.isContentEditable || target.closest("input, textarea, select, button, a"))) return;
 if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
 e.preventDefault();
 }

 switch (e.key) {
 case "ArrowLeft": move(-1, 0); break;
 case "ArrowRight": move(1, 0); break;
 case "ArrowDown": move(0, 1); break;
 case "ArrowUp": rotate(); break;
 case " ": rotate(); break; // Space to rotate
 }
 };

 window.addEventListener("keydown", handleKeyDown);
 return () => window.removeEventListener("keydown", handleKeyDown);
 }, [isPlaying, gameOver, move, rotate]);

 const startGame = () => {
 setGrid(createEmptyGrid());
 setScore(0);
 setLevel(1);
 setTotalLines(0); // 누적 줄 수도 초기화 — 없으면 2판째 레벨이 이전 판에서 이월된다
 setGameOver(false);
 setPaused(false);
 setIsPlaying(true);
 setActivePiece(null);
 };

 // --- Rendering ---
 // Merge active piece into grid for rendering
 const displayGrid = grid.map(row => [...row]);
 if (activePiece) {
 activePiece.shape.forEach((row, r) => {
 row.forEach((cell, c) => {
 if (cell) {
 const y = activePiece.y + r;
 const x = activePiece.x + c;
 if (y >= 0 && y < ROWS && x >= 0 && x < COLS) {
 displayGrid[y][x] = { type: activePiece.type, locked: false };
 }
 }
 });
 });
 }

 return (
 // 휴대폰·태블릿은 보드(order-1) -> 방향 버튼(order-3) -> 점수판(order-4) 순서, lg 이상은 점수판 | 보드 가로 배치(방향 버튼 숨김).
 // 게임 끝(휴대폰·태블릿: 방향 버튼, lg 이상: 보드)에서 아래 fun/layout 공통 광고 라벨까지 152px 이상 — Google 권장 150px(OF4 A2, 운영자 결정).
 // 휴대폰은 버튼 패딩 16px+gap-8 32px+점수판 높이+안쪽 py-8 32px+pb-20(80px)+광고 여백 24px, lg 는 pb-24(96px)+32px+24px. 줄이지 말 것.
 <main className="w-full min-h-screen bg-slate-950 text-white overflow-hidden relative font-sans tabular-nums pb-20 lg:pb-24">
 {/* Cyberpunk Background */}
 <div className="absolute inset-0 z-0 pointer-events-none">
 <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
 <div className="absolute top-0 left-0 right-0 h-[500px] bg-gradient-to-b from-primary/10 via-blue-500/5 to-transparent blur-3xl" />
 </div>

 {/* max-lg:pt-20: 휴대폰에서 판 위쪽이 고정 머리글 뒤에 숨어 새 블록이 안 보였다. 늘린 48px 는 맨 아래 점수판
     제목을 한 줄로 줄여 뺐다 — 방향 버튼 ↔ 광고 거리(gameControlAdDistance.test.ts)와 광고 위치는 그대로 */}
 <div className="relative z-10 max-w-5xl mx-auto px-4 py-8 flex flex-col lg:flex-row gap-8 items-center lg:items-start justify-center h-full max-lg:pt-20">

 {/* Left Panel: Stats & Info */}
 <div className="w-full lg:w-64 flex flex-col gap-4 order-4 lg:order-1">
 <div className="bg-slate-900/80 backdrop-blur-md border border-canvas p-6 rounded-2xl shadow-xl">
 <h1 className="text-2xl font-black text-white mb-6 max-lg:mb-2 tracking-tighter">
 직장인{" "}<br className="max-lg:hidden" />테트리스
 </h1>

 <div className="space-y-4">
 <div className="bg-slate-800/50 p-4 rounded-xl border border-canvas/50">
 <p className="mb-1 text-sm font-bold leading-4 text-slate-300">점수</p>
 <p className="text-3xl font-bold text-white">{score.toLocaleString('ko-KR')}</p>
 </div>
 <div className="bg-slate-800/50 p-4 rounded-xl border border-canvas/50">
 <p className="mb-1 text-sm font-bold leading-4 text-slate-300">레벨</p>
 <p className="text-2xl font-bold text-white">{level}</p>
 {/* 다음 레벨까지 남은 줄 — 레벨업 기준(10줄)을 화면에 드러낸다 */}
 <p className="mt-1 text-xs text-slate-300">
 다음까지 {10 - (totalLines % 10)}줄
 </p>
 </div>
 <div className="bg-slate-800/50 p-4 rounded-xl border border-canvas/50 flex items-center gap-3">
 <Trophy className="w-5 h-5 text-primary" />
 <div>
 <p className="text-sm font-bold leading-4 text-slate-300">최고 점수</p>
 <p className="text-xl font-bold text-white">{highScore.toLocaleString('ko-KR')}</p>
 </div>
 </div>
 </div>
 </div>

 {/* Desktop Controls Hint */}
 <div className="hidden lg:block bg-slate-800/50 p-4 rounded-xl border border-canvas text-sm text-slate-300 space-y-2">
 <p className="flex justify-between"><span>옮기기</span> <span>⬅️ ➡️</span></p>
 <p className="flex justify-between"><span>돌리기</span> <span>⬆️ 또는 스페이스</span></p>
 <p className="flex justify-between"><span>내리기</span> <span>⬇️</span></p>
 <p className="flex justify-between"><span>잠깐 멈추기</span> <span>P</span></p>
 </div>
 </div>

 {/* Center: Game Board */}
 <div className="relative order-1 lg:order-2">
 <div className="relative bg-electric border-4 border-canvas rounded-lg shadow-2xl overflow-hidden">
 {/* Grid */}
 <div
 className="grid grid-cols-10 grid-rows-20 gap-[1px] bg-slate-800"
 style={{ width: '300px', height: '600px' }}
 >
 {displayGrid.map((row, r) =>
 row.map((cell, c) => (
 <div
 key={`${r}-${c}`}
 className={`w-full h-full transition-colors duration-75 ${cell.type ? TETROMINOS[cell.type].color : 'bg-slate-900'
 } ${cell.locked ? 'brightness-90' : ''}`}
 />
 ))
 )}
 </div>

 {/* Overlay: Start / Game Over */}
 {(!isPlaying || gameOver || paused) && (
 <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center overflow-y-auto z-20 p-6 text-center">
 {/* my-auto: 공유 미리보기를 열어 판보다 길어지면 위가 잘리지 않고 스크롤된다 */}
 {gameOver ? (
 <div className="my-auto flex w-full flex-col items-center">
 <h2 className={`mb-2 text-4xl font-black text-white ${styles.face}`}>GAME OVER</h2>
 <p className="text-faint-blue mb-6">야근 확정! 다시 도전하세요.</p>
 <p className="mb-6 text-2xl font-bold text-white">점수 {score.toLocaleString("ko-KR")}{score > 0 && score >= highScore && " · 최고 기록!"}</p>

 

 <div className="flex justify-center mb-4">
 <button
 type="button"
 aria-label="게임 다시 시작"
 onClick={startGame}
 className="flex min-h-14 items-center gap-2 rounded-2xl bg-primary px-7 text-lg font-bold text-white shadow-lg transition hover:bg-primary/90 active:scale-95"
 >
 <RefreshCw aria-hidden size={20} /> 다시 하기
 </button>
 </div>

 <div className="flex flex-col items-center gap-2">
 <p className="text-sm font-bold text-faint-blue">점수 공유하기</p>
 <ResultSharePanel resultKey={JSON.stringify([score, level, totalLines, gameOver])} title={`직장인 테트리스! 내 야근 점수는 ${score}점!`} />
 </div>
 </div>
 ) : paused ? (
 <div className="my-auto flex flex-col items-center">
 <p className="mb-6 text-3xl font-black text-white">잠깐 멈춤</p>
 <button type="button" onClick={() => setPaused(false)} className="flex min-h-14 items-center gap-2 rounded-2xl bg-primary px-8 text-xl font-black text-white shadow-lg transition hover:bg-primary/90 active:scale-95">
 <Play aria-hidden fill="currentColor" /> 이어서 하기
 </button>
 </div>
 ) : (
 <div className="my-auto flex flex-col items-center">
 <h2 className="mb-3 text-3xl font-black text-white">READY?</h2>
 <p className="mb-6 text-sm leading-6 text-slate-200">블록을 옮기고 돌려 한 줄을 채우면<br />사라지고 점수가 오릅니다.</p>
 <button
 type="button"
 onClick={startGame}
 className="flex min-h-14 items-center gap-2 rounded-2xl bg-primary px-8 text-xl font-black text-white shadow-lg transition hover:bg-primary/90 active:scale-95"
 >
 <Play aria-hidden fill="currentColor" /> 게임 시작
 </button>
 </div>
 )}
 </div>
 )}
 </div>

 {/* 휴대폰에서는 점수판이 단추 아래에 있어, 노는 동안 볼 점수를 판 옆 빈 자리에 세워 둔다(높이 0) */}
 {isPlaying && (
 <div className="absolute left-full top-0 ml-1 hidden w-9 text-center min-[390px]:max-lg:block" aria-hidden="true">
 <p className="text-[11px] font-bold leading-4 text-slate-300">점수</p>
 <p key={score} className={`text-sm font-black leading-5 text-white ${styles.shout}`}>{score}</p>
 <p className="mt-2 text-[11px] font-bold leading-4 text-slate-300">레벨</p>
 <p className="text-sm font-black leading-5 text-white">{level}</p>
 </div>
 )}
 </div>

 {/* Right Panel: Mobile Controls (Visible on Mobile/Tablet) */}
 <div className="w-full max-w-[300px] lg:hidden order-3 grid grid-cols-3 gap-4 p-4">
 <div className="col-start-2">
 <button
 className="w-full aspect-square bg-slate-900/80 border border-canvas rounded-2xl flex touch-manipulation select-none items-center justify-center transition active:scale-95 active:border-primary active:bg-primary/40"
 type="button"
 aria-label="블록 회전"
 onClick={() => rotate()}
 >
 <RotateCw className="w-8 h-8" />
 </button>
 </div>
 <div className="col-start-3 row-start-1">
 <button
 className="flex aspect-square w-full touch-manipulation flex-col items-center justify-center gap-1 rounded-2xl border border-transparent text-xs font-bold text-slate-200 transition-colors active:bg-white/10 disabled:opacity-40"
 type="button"
 disabled={!isPlaying || gameOver}
 onClick={() => setPaused(!paused)}
 >
 {paused ? <Play aria-hidden className="h-7 w-7" /> : <Pause aria-hidden className="h-7 w-7" />}{paused ? "이어서" : "멈추기"}
 </button>
 </div>
 <div className="col-start-1 row-start-2">
 <button
 className="w-full aspect-square bg-slate-900/80 border border-canvas rounded-2xl flex touch-manipulation select-none items-center justify-center transition active:scale-95 active:border-primary active:bg-primary/40"
 type="button"
 aria-label="블록 왼쪽 이동"
 {...hold(-1, 0)}
 >
 <ArrowLeft className="w-8 h-8" />
 </button>
 </div>
 <div className="col-start-2 row-start-2">
 <button
 className="w-full aspect-square bg-slate-900/80 border border-canvas rounded-2xl flex touch-manipulation select-none items-center justify-center transition active:scale-95 active:border-primary active:bg-primary/40"
 type="button"
 aria-label="블록 한 칸 내리기"
 {...hold(0, 1)}
 >
 <ArrowDown className="w-8 h-8" />
 </button>
 </div>
 <div className="col-start-3 row-start-2">
 <button
 className="w-full aspect-square bg-slate-900/80 border border-canvas rounded-2xl flex touch-manipulation select-none items-center justify-center transition active:scale-95 active:border-primary active:bg-primary/40"
 type="button"
 aria-label="블록 오른쪽 이동"
 {...hold(1, 0)}
 >
 <ArrowRight className="w-8 h-8" />
 </button>
 </div>
 </div>

 {/* 보드·방향 버튼 바로 아래에는 광고를 두지 않는다 — 조작 중 오클릭 방지(2026-11-01 운영자 승인 1번). 광고는 fun/layout 공통 슬롯만 */}
 </div>
 </main>
 );
}
