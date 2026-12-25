"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowDown, RotateCw, RefreshCw, Play, Trophy } from "lucide-react";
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
 if (!activePiece || gameOver || !isPlaying) return;

 if (!checkCollision(activePiece, dirX, dirY)) {
 setActivePiece(prev => prev ? { ...prev, x: prev.x + dirX, y: prev.y + dirY } : null);
 } else if (dirY > 0) {
 lockPiece(); // Lock if hitting bottom
 }
 }, [activePiece, gameOver, isPlaying, checkCollision, lockPiece]);

 const rotate = useCallback(() => {
 if (!activePiece || gameOver || !isPlaying) return;

 const rotatedShape = activePiece.shape[0].map((_, index) =>
 activePiece.shape.map(row => row[index]).reverse()
 );

 if (!checkCollision(activePiece, 0, 0, rotatedShape)) {
 setActivePiece(prev => prev ? { ...prev, shape: rotatedShape } : null);
 }
 }, [activePiece, gameOver, isPlaying, checkCollision]);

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
 if (!isPlaying || gameOver) return;

 const speed = Math.max(100, TICK_RATE_MS * Math.pow(SPEED_INCREMENT, level - 1));
 const timer = window.setInterval(() => {
 moveRef.current(0, 1);
 }, speed);

 return () => window.clearInterval(timer);
 }, [isPlaying, gameOver, level]);

 // --- Controls ---
 useEffect(() => {
 const handleKeyDown = (e: KeyboardEvent) => {
 if (!isPlaying || gameOver) return;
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
 <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Score</p>
 <p className="text-3xl font-bold text-white">{score.toLocaleString('ko-KR')}</p>
 </div>
 <div className="bg-slate-800/50 p-4 rounded-xl border border-canvas/50">
 <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Level</p>
 <p className="text-2xl font-bold text-white">{level}</p>
 {/* 다음 레벨까지 남은 줄 — 레벨업 기준(10줄)을 화면에 드러낸다 */}
 <p className="text-[10px] text-slate-400 mt-1">
 다음까지 {10 - (totalLines % 10)}줄
 </p>
 </div>
 <div className="bg-slate-800/50 p-4 rounded-xl border border-canvas/50 flex items-center gap-3">
 <Trophy className="w-5 h-5 text-primary" />
 <div>
 <p className="text-xs text-slate-400 uppercase tracking-wider">Best</p>
 <p className="text-xl font-bold text-white">{highScore.toLocaleString('ko-KR')}</p>
 </div>
 </div>
 </div>
 </div>

 {/* Desktop Controls Hint */}
 <div className="hidden lg:block bg-slate-800/50 p-4 rounded-xl border border-canvas text-xs text-slate-400 space-y-2">
 <p className="flex justify-between"><span>Move</span> <span>⬅️ ➡️</span></p>
 <p className="flex justify-between"><span>Rotate</span> <span>⬆️ / Space</span></p>
 <p className="flex justify-between"><span>Drop</span> <span>⬇️</span></p>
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
 <AnimatePresence>
 {(!isPlaying || gameOver) && (
 <motion.div
 initial={{ opacity: 0 }}
 animate={{ opacity: 1 }}
 exit={{ opacity: 0 }}
 className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center overflow-y-auto z-20 p-6 text-center"
 >
 {/* my-auto: 공유 미리보기를 열어 판보다 길어지면 위가 잘리지 않고 스크롤된다 */}
 {gameOver ? (
 <div className="my-auto flex w-full flex-col items-center">
 <h2 className="text-4xl font-black text-primary mb-2">GAME OVER</h2>
 <p className="text-faint-blue mb-6">야근 확정! 다시 도전하세요.</p>
 <p className="text-2xl font-bold text-white mb-8">Score: {score}</p>

 

 <div className="flex justify-center mb-4">
 <button
 type="button"
 aria-label="게임 다시 시작"
 onClick={startGame}
 className="p-4 bg-primary hover:bg-primary text-white rounded-full font-bold shadow-lg shadow-cyan-500/20 transition-all hover:scale-110"
 >
 <RefreshCw size={24} />
 </button>
 </div>

 <div className="flex flex-col items-center gap-2">
 <p className="text-sm font-bold text-faint-blue">점수 공유하기</p>
 <ResultSharePanel resultKey={JSON.stringify([score, level, totalLines, gameOver])} title={`직장인 테트리스! 내 야근 점수는 ${score}점!`} />
 </div>
 </div>
 ) : (
 <div className="my-auto flex flex-col items-center">
 <h2 className="text-3xl font-black text-white mb-8">READY?</h2>
 <button
 onClick={startGame}
 className="group relative px-8 py-4 bg-primary hover:bg-primary text-white rounded-xl font-black text-xl shadow-[0_0_20px_rgba(34,211,238,0.5)] transition-all hover:scale-105 overflow-hidden"
 >
 <span className="relative z-10 flex items-center gap-2">
 <Play fill="currentColor" /> START GAME
 </span>
 <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
 </button>
 </div>
 )}
 </motion.div>
 )}
 </AnimatePresence>
 </div>
 </div>

 {/* Right Panel: Mobile Controls (Visible on Mobile/Tablet) */}
 <div className="w-full max-w-[300px] lg:hidden order-3 grid grid-cols-3 gap-4 p-4">
 <div className="col-start-2">
 <button
 className="w-full aspect-square bg-slate-900/80 border border-canvas rounded-2xl flex items-center justify-center active:bg-primary/20 active:border-primary transition-all"
 type="button"
 aria-label="블록 회전"
 onClick={() => rotate()}
 >
 <RotateCw className="w-8 h-8" />
 </button>
 </div>
 <div className="col-start-1 row-start-2">
 <button
 className="w-full aspect-square bg-slate-900/80 border border-canvas rounded-2xl flex items-center justify-center active:bg-primary/20 active:border-primary transition-all"
 type="button"
 aria-label="블록 왼쪽 이동"
 onClick={() => move(-1, 0)}
 >
 <ArrowLeft className="w-8 h-8" />
 </button>
 </div>
 <div className="col-start-2 row-start-2">
 <button
 className="w-full aspect-square bg-slate-900/80 border border-canvas rounded-2xl flex items-center justify-center active:bg-primary/20 active:border-primary transition-all"
 type="button"
 aria-label="블록 한 칸 내리기"
 onClick={() => move(0, 1)}
 >
 <ArrowDown className="w-8 h-8" />
 </button>
 </div>
 <div className="col-start-3 row-start-2">
 <button
 className="w-full aspect-square bg-slate-900/80 border border-canvas rounded-2xl flex items-center justify-center active:bg-primary/20 active:border-primary transition-all"
 type="button"
 aria-label="블록 오른쪽 이동"
 onClick={() => move(1, 0)}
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
