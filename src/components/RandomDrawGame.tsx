"use client";

import { useState, useRef, useEffect } from "react";
import styles from "@/components/play/play.module.css";
import { Trophy, Play, RotateCcw, Users, Sparkles, Gift, Plus, Trash2 } from "lucide-react";
import { InArticleAd } from "@/components/AdPlacement";
import NumberInput from "@/components/NumberInput";
import "./RandomDrawGame.css";

// --- Types ---
interface Ball {
 id: number;
 name: string;
 x: number;
 y: number;
 vx: number;
 vy: number;
 color: string;
 radius: number;
 finished: boolean;
 rank: number;
 // Avatar Props
 hasGlasses: boolean;
 hasTie: boolean;
 tieColor: string;
 isSweating: boolean;
}

interface Peg {
 x: number;
 y: number;
 radius: number;
 type: "normal" | "bumper";
}

interface Particle {
 x: number;
 y: number;
 vx: number;
 vy: number;
 life: number;
 color: string;
 type: "spark" | "text";
 text?: string;
 size: number;
}

interface SpecialPrize {
 rank: number;
 name: string;
}

const COLORS = [
 "#ef4444", "#f97316", "#f59e0b", "#84cc16", "#10b981",
 "#06b6d4", "#3b82f6", "#6366f1", "#8b5cf6", "#d946ef", "#f43f5e"
];

/** 명단 — 엔터나 쉼표로 나눈다 */
const namesOf = (text: string) => text.split(/[\n,]/).map((name) => name.trim()).filter(Boolean);
const EXAMPLE = "김철수\n이영희\n박지성\n최민준\n정하늘\n한바다";

const IMPACT_WORDS = ["POW!", "BAM!", "CRASH!", "BOOM!", "OUCH!"];

export default function RandomDrawGame() {
 // --- Setup State ---
 const [title, setTitle] = useState("");
 const [candidatesText, setCandidatesText] = useState("");
 const [winnerCount, setWinnerCount] = useState(1);
 const [specialPrizes, setSpecialPrizes] = useState<SpecialPrize[]>([]);
 const [gameState, setGameState] = useState<"setup" | "racing" | "finished">("setup");

 // --- Game State ---
 const canvasRef = useRef<HTMLCanvasElement>(null);
 const [winners, setWinners] = useState<Ball[]>([]);
 const requestRef = useRef<number | undefined>(undefined);
 const ballsRef = useRef<Ball[]>([]);
 const pegsRef = useRef<Peg[]>([]);
 const particlesRef = useRef<Particle[]>([]);
 const cameraYRef = useRef(0);
 const shakeRef = useRef(0); // Screen shake intensity

 // --- Helpers ---
 const addSpecialPrize = () => {
 setSpecialPrizes([...specialPrizes, { rank: 1, name: "" }]);
 };

 const removeSpecialPrize = (index: number) => {
 setSpecialPrizes(specialPrizes.filter((_, i) => i !== index));
 };

 const updateSpecialPrize = (index: number, field: keyof SpecialPrize, value: string | number) => {
 const newPrizes = [...specialPrizes];
 newPrizes[index] = { ...newPrizes[index], [field]: value };
 setSpecialPrizes(newPrizes);
 };

 // --- Game Logic ---
 const startGame = () => {
 const names = namesOf(candidatesText);
 if (names.length === 0) return alert("참가자를 입력해주세요!");
 // 칸을 비우면 Number('') = 0 — 특별상도 없으면 당첨자 없는 레이스가 돌았다(N2-components-11)
 if (!Number.isInteger(winnerCount) || winnerCount < 0 || (winnerCount === 0 && specialPrizes.length === 0)) return alert("당첨자 수를 1명 이상 입력해주세요!");
 if (winnerCount > names.length) return alert("당첨자 수가 참가자 수보다 많습니다!");
 // 없는 등수에 건 특별상은 아무도 받지 못한 채 레이스가 끝난다
 if (specialPrizes.some(p => !Number.isInteger(p.rank) || p.rank < 1 || p.rank > names.length)) return alert(`특별상 등수는 1부터 참가자 수(${names.length})까지 입력해주세요!`);

 // Create Balls with Avatars
 ballsRef.current = names.map((name, i) => ({
 id: i,
 name: name.trim(),
 x: 50 + Math.random() * (window.innerWidth < 600 ? 300 : 700),
 y: -50 - Math.random() * 300, // More staggered start
 vx: (Math.random() - 0.5) * 8, // High chaotic energy
 vy: 0,
 color: COLORS[i % COLORS.length],
 radius: 14, // Slightly larger for details
 finished: false,
 rank: 0,
 hasGlasses: Math.random() > 0.5,
 hasTie: true,
 tieColor: COLORS[(i + 2) % COLORS.length],
 isSweating: false
 }));

 // Create Pegs & Bumpers
 const pegs: Peg[] = [];
 const rows = 25;
 const cols = 10;
 const width = window.innerWidth < 600 ? 350 : 800;
 const startX = 50;
 const startY = 100;
 const gapX = width / cols;
 const gapY = 60;

 for (let r = 0; r < rows; r++) {
 for (let c = 0; c < cols + (r % 2); c++) {
 const isBumper = Math.random() < 0.1; // 10% chance for bumper
 pegs.push({
 x: startX + c * gapX + (r % 2 === 0 ? 0 : gapX / 2),
 y: startY + r * gapY,
 radius: isBumper ? 12 : 4,
 type: isBumper ? "bumper" : "normal"
 });
 }
 }
 pegsRef.current = pegs;
 particlesRef.current = [];
 cameraYRef.current = 0;
 shakeRef.current = 0;

 setWinners([]);
 // 긴 입력 화면이 짧은 레이스 판으로 바뀐다 — 판이 보이게, 그리고 아래 광고가 손가락 밑으로 올라오지 않게 먼저 맨 위로 간다
 window.scrollTo({ top: 0, behavior: "instant" });
 setGameState("racing");
 requestRef.current = requestAnimationFrame(gameLoop);
 };

 const createParticles = (x: number, y: number, color: string, type: "spark" | "text" = "spark") => {
 if (type === "text") {
 particlesRef.current.push({
 x, y, vx: 0, vy: -1, life: 1.0, color: "#fff", type: "text",
 text: IMPACT_WORDS[Math.floor(Math.random() * IMPACT_WORDS.length)],
 size: 20
 });
 } else {
 for (let i = 0; i < 8; i++) {
 particlesRef.current.push({
 x, y,
 vx: (Math.random() - 0.5) * 8,
 vy: (Math.random() - 0.5) * 8,
 life: 1.0,
 color,
 type: "spark",
 size: Math.random() * 3 + 1
 });
 }
 }
 };

 const gameLoop = () => {
 const canvas = canvasRef.current;
 if (!canvas) return;
 const ctx = canvas.getContext("2d");
 if (!ctx) return;

 // High-DPI Rendering
 const dpr = window.devicePixelRatio || 1;
 const width = window.innerWidth < 600 ? 400 : 900;
 const height = 800;

 // 비트맵 폭은 정수로 내려간다 — 브라우저 배율(110% 등)에서 반올림 없이 비교하면 매 프레임 판을 새로 만든다
 if (canvas.width !== Math.floor(width * dpr)) {
 canvas.width = width * dpr;
 canvas.height = height * dpr;
 // 판(비트맵)은 논리 400x800·900x800 그대로 두고 화면 폭에 맞춰 줄인다 — 고정 px 폭이면 휴대폰에서 오른쪽 벽이 잘렸다.
 // 비율은 테두리 포함 상자 기준이라 넓은 화면에서는 종전 900x800·400x800 과 같고, 좁은 화면에서만 낮아진다(N2-components-11).
 canvas.style.width = "100%";
 canvas.style.maxWidth = `${width}px`;
 canvas.style.height = "auto";
 canvas.style.aspectRatio = `${width} / ${height}`;
 ctx.scale(dpr, dpr);
 }

 // Camera Logic
 let leaderY = 0;
 ballsRef.current.forEach(b => {
 if (!b.finished && b.y > leaderY) leaderY = b.y;
 });
 const targetCameraY = Math.max(0, leaderY - height / 2);
 cameraYRef.current += (targetCameraY - cameraYRef.current) * 0.1;

 // Screen Shake Decay
 if (shakeRef.current > 0) shakeRef.current *= 0.9;

 // Clear Canvas
 ctx.save();
 // Apply Camera + Shake
 const shakeX = (Math.random() - 0.5) * shakeRef.current;
 const shakeY = (Math.random() - 0.5) * shakeRef.current;
 ctx.translate(shakeX, -cameraYRef.current + shakeY);

 ctx.fillStyle = "#0a0a0a";
 ctx.fillRect(-shakeX, cameraYRef.current - shakeY, width, height);

 // Draw Pegs
 pegsRef.current.forEach(peg => {
 ctx.beginPath();
 ctx.arc(peg.x, peg.y, peg.radius, 0, Math.PI * 2);
 if (peg.type === "bumper") {
 ctx.shadowBlur = 20;
 ctx.shadowColor = "#f472b6"; // Pink glow
 ctx.fillStyle = "#ec4899";
 ctx.fill();
 // Inner ring
 ctx.beginPath();
 ctx.arc(peg.x, peg.y, peg.radius * 0.6, 0, Math.PI * 2);
 ctx.fillStyle = "#fbcfe8";
 ctx.fill();
 } else {
 ctx.shadowBlur = 5;
 ctx.shadowColor = "#0ea5e9"; // Blue glow
 ctx.fillStyle = "#0ea5e9";
 ctx.fill();
 }
 ctx.shadowBlur = 0;
 });

 // Update & Draw Particles
 particlesRef.current = particlesRef.current.filter(p => {
 p.x += p.vx;
 p.y += p.vy;
 p.life -= 0.02;
 return p.life > 0;
 });
 particlesRef.current.forEach(p => {
 ctx.globalAlpha = p.life;
 if (p.type === "text") {
 ctx.font = `900 ${p.size}px sans-serif`;
 ctx.fillStyle = "white";
 ctx.strokeStyle = "black";
 ctx.lineWidth = 3;
 ctx.strokeText(p.text!, p.x, p.y);
 ctx.fillText(p.text!, p.x, p.y);
 } else {
 ctx.fillStyle = p.color;
 ctx.beginPath();
 ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
 ctx.fill();
 }
 });
 ctx.globalAlpha = 1;

 // Update & Draw Balls
 let activeBalls = 0;
 ballsRef.current.forEach(ball => {
 if (!ball.finished) {
 activeBalls++;
 // Physics
 ball.vy += 0.25; // Gravity
 ball.vx *= 0.99; // Air resistance
 ball.x += ball.vx;
 ball.y += ball.vy;

 // Wall Collisions
 if (ball.x < ball.radius) {
 ball.x = ball.radius;
 ball.vx *= -0.6;
 }
 if (ball.x > width - ball.radius) {
 ball.x = width - ball.radius;
 ball.vx *= -0.6;
 }

 // Peg Collisions
 pegsRef.current.forEach(peg => {
 const dx = ball.x - peg.x;
 const dy = ball.y - peg.y;
 const dist = Math.sqrt(dx * dx + dy * dy);
 const minDist = ball.radius + peg.radius;

 if (dist < minDist) {
 // Collision!
 const angle = Math.atan2(dy, dx);

 // Bumper Boost
 const boost = peg.type === "bumper" ? 1.5 : 0.6;
 const speed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);

 ball.vx = Math.cos(angle) * speed * boost + (Math.random() - 0.5);
 ball.vy = Math.sin(angle) * speed * boost;

 // Push out
 const overlap = minDist - dist;
 ball.x += Math.cos(angle) * overlap;
 ball.y += Math.sin(angle) * overlap;

 // Effects
 if (peg.type === "bumper") {
 shakeRef.current = 5; // Screen shake
 createParticles(peg.x, peg.y, "#ec4899", "spark");
 createParticles(peg.x, peg.y, "", "text"); // POW!
 ball.isSweating = true; // Scared salaryman
 } else if (speed > 5) {
 createParticles(peg.x, peg.y, ball.color, "spark");
 }
 }
 });

 // Finish Line
 const finishLineY = 1600; // Longer track
 if (ball.y > finishLineY) {
 ball.finished = true;
 ball.y = finishLineY;
 const currentRank = ballsRef.current.filter(b => b.finished).length;
 ball.rank = currentRank;

 if (currentRank <= winnerCount || specialPrizes.some(p => p.rank === currentRank)) {
 setWinners(prev => [...prev, ball].sort((a, b) => a.rank - b.rank));
 createParticles(ball.x, ball.y, "#ffd700", "spark");
 }
 }
 }

 // --- Draw Salaryman Avatar ---
 ctx.save();
 ctx.translate(ball.x, ball.y);

 // Body (Ball)
 ctx.beginPath();
 ctx.arc(0, 0, ball.radius, 0, Math.PI * 2);
 ctx.fillStyle = ball.color;
 ctx.shadowBlur = 10;
 ctx.shadowColor = ball.color;
 ctx.fill();
 ctx.shadowBlur = 0;

 // Eyes (Glasses or Dots)
 ctx.fillStyle = "white";
 if (ball.hasGlasses) {
 // Glasses Frame
 ctx.strokeStyle = "black";
 ctx.lineWidth = 2;
 ctx.beginPath();
 ctx.arc(-4, -2, 4, 0, Math.PI * 2); // Left lens
 ctx.arc(4, -2, 4, 0, Math.PI * 2); // Right lens
 ctx.stroke();
 ctx.fillStyle = "rgba(255,255,255,0.5)";
 ctx.fill();
 // Bridge
 ctx.beginPath();
 ctx.moveTo(-1, -2);
 ctx.lineTo(1, -2);
 ctx.stroke();
 } else {
 // Simple Eyes
 ctx.beginPath();
 ctx.arc(-4, -2, 2, 0, Math.PI * 2);
 ctx.arc(4, -2, 2, 0, Math.PI * 2);
 ctx.fill();
 }

 // Tie
 if (ball.hasTie) {
 ctx.fillStyle = ball.tieColor;
 ctx.beginPath();
 ctx.moveTo(0, 2);
 ctx.lineTo(-3, 10);
 ctx.lineTo(0, 12);
 ctx.lineTo(3, 10);
 ctx.closePath();
 ctx.fill();
 }

 // Sweat (if hit bumper)
 if (ball.isSweating) {
 ctx.fillStyle = "#bae6fd";
 ctx.beginPath();
 ctx.arc(8, -8, 2, 0, Math.PI * 2);
 ctx.fill();
 // Reset sweat occasionally
 if (Math.random() < 0.05) ball.isSweating = false;
 }

 ctx.restore();

 // Name Tag
 ctx.fillStyle = "white";
 ctx.font = "bold 12px sans-serif";
 ctx.textAlign = "center";
 ctx.fillText(ball.name, ball.x, ball.y - 20);
 });

 // Draw Finish Line
 const finishLineY = 1600;
 ctx.beginPath();
 ctx.moveTo(0, finishLineY);
 ctx.lineTo(width, finishLineY);
 ctx.strokeStyle = "#ef4444";
 ctx.lineWidth = 5;
 ctx.setLineDash([20, 20]);
 ctx.stroke();
 ctx.setLineDash([]);

 ctx.fillStyle = "#ef4444";
 ctx.font = "bold 60px sans-serif";
 ctx.textAlign = "center";
 ctx.fillText("FINISH LINE", width / 2, finishLineY + 80);

 ctx.restore();

 // Check Game Over
 if (activeBalls === 0) {
 setGameState("finished");
 cancelAnimationFrame(requestRef.current!);
 } else {
 requestRef.current = requestAnimationFrame(gameLoop);
 }
 };

 useEffect(() => {
 return () => cancelAnimationFrame(requestRef.current!);
 }, []);

 return (
 <div className="w-full max-w-6xl mx-auto">
 {/* Setup Screen */}
 {gameState === "setup" && (
 <div className="bg-card/60 backdrop-blur-xl border border-border rounded-3xl p-5 shadow-2xl relative overflow-hidden sm:p-8">
 {/* Background Glow */}
 <div className="absolute -top-20 -left-20 w-64 h-64 bg-primary/30 rounded-full blur-3xl pointer-events-none" />
 <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-primary/30 rounded-full blur-3xl pointer-events-none" />

 <div className="text-center mb-6 relative z-10">
 <h2 className="mb-2 text-3xl font-black leading-tight tracking-tight text-navy sm:text-5xl">
 NEON MARBLE RACE
 <span className="block text-sm font-bold tracking-widest text-navy">GOD MODE EDITION</span>
 </h2>
 <p className="text-base text-foreground">
 운명을 건 한판 승부! 참가자를 입력하고 레이스를 시작하세요.
 </p>
 </div>

 <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 relative z-10">
 {/* Left Column: Inputs */}
 <div className="space-y-6">
 <div>
 <label htmlFor="random-draw-title" className="block text-sm font-bold text-foreground mb-2">추첨 제목</label>
 <input
 id="random-draw-title"
 type="text"
 value={title}
 onChange={(e) => setTitle(e.target.value)}
 placeholder="예: 오늘 점심 쏘기"
 className="w-full bg-card border border-canvas rounded-xl p-4 text-foreground focus:ring-2 focus:ring-primary outline-none transition-all"
 />
 </div>

 <div>
 <label htmlFor="random-draw-candidates" className="block text-sm font-bold text-foreground mb-2">참가자 명단</label>
 <textarea
 id="random-draw-candidates"
 value={candidatesText}
 onChange={(e) => setCandidatesText(e.target.value)}
 placeholder="김철수&#13;&#10;이영희&#13;&#10;박지성&#13;&#10;..."
 className="w-full h-44 lg:h-60 bg-card border border-canvas rounded-xl p-4 text-foreground focus:ring-2 focus:ring-primary outline-none resize-none font-sans leading-relaxed"
 />
 <div className="mt-2 flex items-center justify-between gap-2 text-sm text-foreground">
 <span className="break-keep">한 줄에 한 명씩 <b className="whitespace-nowrap">총 {namesOf(candidatesText).length}명</b></span>
 <button type="button" onClick={() => setCandidatesText(EXAMPLE)} className="min-h-11 shrink-0 rounded-xl border border-border bg-card px-3 font-bold text-card-foreground transition active:scale-95">예시로 채우기</button>
 </div>
 </div>
 </div>

 {/* Right Column: Settings */}
 <div className="space-y-5">
 {/* Winner Count */}
 <div>
 <label htmlFor="random-draw-winners" className="block text-sm font-bold text-foreground mb-2">당첨자 수</label>
 <div className="flex items-center gap-4 bg-card border border-canvas rounded-xl p-4">
 <Users className="text-faint-blue" />
 <NumberInput
 id="random-draw-winners"
 type="number"
 min="1"
 max={namesOf(candidatesText).length || 1}
 allowNegative={false}
 value={winnerCount}
 onChange={(e) => setWinnerCount(Number(e.target.value))}
 className="bg-transparent text-foreground text-2xl font-bold outline-none w-full"
 />
 <span className="text-faint-blue font-bold">명</span>
 </div>
 </div>

 {/* Special Prizes */}
 <div className="bg-white/30 border border-canvas rounded-xl p-4">
 <div className="flex items-center justify-between mb-2">
 <p className="text-sm font-bold text-navy flex items-center gap-2">
 <Gift className="w-4 h-4" /> 특별상 설정
 </p>
 <button
 onClick={addSpecialPrize}
 type="button"
 className="flex min-h-11 items-center gap-1 rounded-xl bg-card px-4 text-sm font-bold text-foreground transition active:scale-95"
 >
 <Plus className="w-3 h-3" /> 추가
 </button>
 </div>
 <div className="space-y-3 max-h-40 overflow-y-auto pr-2 custom-scrollbar">
 {specialPrizes.map((prize, idx) => (
 <div key={idx} className="flex items-center gap-2">
 <div className="flex shrink-0 items-center gap-1 bg-canvas rounded-lg px-3 py-2 border border-canvas w-24">
 <span className="text-faint-blue text-xs">No.</span>
 <NumberInput
 type="number"
 aria-label={`${idx + 1}번째 특별상 등수`}
 value={prize.rank}
 onChange={(e) => updateSpecialPrize(idx, "rank", Number(e.target.value))}
 className="bg-transparent text-navy font-bold w-full outline-none text-center"
 />
 </div>
 <input
 type="text"
 aria-label={`${idx + 1}번째 특별상 상품명`}
 value={prize.name}
 onChange={(e) => updateSpecialPrize(idx, "name", e.target.value)}
 placeholder="상품명 (예: 치킨)"
 className="min-w-0 flex-1 bg-canvas border border-canvas rounded-lg px-3 py-2 text-navy text-sm outline-none draw-primary-50 transition-colors"
 />
 <button
 aria-label={`${idx + 1}번째 특별상 삭제`}
 onClick={() => removeSpecialPrize(idx)}
 className="p-2 text-faint-blue hover:text-electric transition-colors"
 >
 <Trash2 className="w-4 h-4" />
 </button>
 </div>
 ))}
 {specialPrizes.length === 0 && (
 <p className="text-sm text-foreground text-center py-1">
 특정 등수에게 줄 특별한 선물이 있나요?
 </p>
 )}
 </div>
 </div>

 <button
 onClick={startGame}
 type="button"
 className="flex min-h-16 w-full items-center justify-center gap-3 rounded-2xl bg-primary text-2xl font-black text-white shadow-lg transition hover:bg-primary/90 active:scale-[0.98]"
 >
 <Play aria-hidden className="fill-current" /> 레이스 시작
 </button>
 </div>
 </div>
 </div>
 )}

 {/* Game Screen */}
 <div className={`relative ${gameState === "setup" ? "hidden" : "block"}`}>
 {/* Header Overlay */}
 <div className="absolute top-6 left-0 right-0 text-center z-10 pointer-events-none">
 <h1 className="px-4 text-2xl font-black text-white tracking-tight sm:text-5xl">
 {title || "NEON MARBLE RACE"}
 </h1>
 {gameState === "finished" && (
 <p className={`mt-3 inline-block rounded-full bg-red-600 px-6 py-2 text-lg font-black text-white ${styles.face}`}>
 레이스 종료!
 </p>
 )}
 </div>

 {/* Canvas */}
 <canvas
 ref={canvasRef}
 role="img"
 aria-label="구슬 레이스 화면. 순위는 실시간 순위 목록에 나옵니다."
 className="w-full h-[600px] md:h-[800px] draw-0a0a0a rounded-3xl border-4 border-canvas shadow-2xl cursor-crosshair"
 />

 {/* Live Leaderboard — 판 높이 안에서만(max-h). 판이 휴대폰·태블릿 폭에서 낮아져 당첨자가 많으면 상자가 판 아래 광고 위로 넘쳤다(pointer-events-none 이라 탭이 광고로 감) */}
 <div className="absolute top-24 right-2 sm:right-6 w-40 sm:w-80 max-h-[calc(100%_-_7rem)] overflow-hidden bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-2xl p-3 sm:p-6 pointer-events-none shadow-2xl">
 <h3 className="text-white font-black mb-2 sm:mb-4 flex items-center gap-2 text-sm sm:text-lg">
 <Trophy className="w-5 h-5" /> 실시간 순위
 </h3>
 <div aria-live="polite" className="space-y-2 max-h-[500px] overflow-hidden">
 {winners.map((ball) => {
 const specialPrize = specialPrizes.find(p => p.rank === ball.rank);
 return (
 <div
 key={ball.id}
 className={`flex items-center gap-2 rounded-xl border p-2 sm:gap-3 sm:p-3 ${styles.fromRightSide} ${specialPrize
 ? "bg-primary/20 draw-primary-50-2"
 : "bg-white/5 border-white/5"
 }`}
 >
 <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-black shadow-lg ${ball.rank === 1 ? "bg-gradient-to-br from-primary to-primary/80 text-primary-foreground" :
 ball.rank === 2 ? "bg-gradient-to-br draw-gray-300 text-black" :
 ball.rank === 3 ? "bg-gradient-to-br from-primary to-primary/80 text-white" :
 "bg-canvas-dark text-secondary-foreground"
 }`}>
 {ball.rank}
 </div>
 <div className="flex-1 min-w-0">
 <div className="flex items-center gap-2">
 <span className="text-white font-bold text-base sm:text-lg truncate">{ball.name}</span>
 {specialPrize && (
 <span className="truncate rounded-full bg-secondary px-1.5 py-0.5 text-xs font-bold text-secondary-foreground">
 {specialPrize.name || "특별상"}
 </span>
 )}
 </div>
 </div>
 {ball.rank === 1 && <Sparkles aria-hidden className="ml-auto h-4 w-4 shrink-0 text-[#ffc53d]" />}
 </div>
 );
 })}
 {winners.length === 0 && (
 <div className="draw-slate-300 text-sm text-center py-4">
 {gameState === "finished" ? "당첨자가 없습니다" : "레이스 진행 중"}
 </div>
 )}
 </div>
 </div>

 {/* Controls */}
 {gameState === "finished" && (
 <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex gap-4 z-20">
 <button
 onClick={() => setGameState("setup")}
 className="whitespace-nowrap px-10 py-4 bg-card text-foreground font-black text-xl rounded-full hover:scale-110 transition-transform shadow-[0_0_30px_rgba(255,255,255,0.4)] flex items-center gap-2"
 >
 <RotateCcw className="w-5 h-5" /> 다시 하기
 </button>
 </div>
 )}
 </div>

 {/* 레이스 종료(finished) 시에만 캔버스 아래 본문 흐름에 광고 — 오버레이(absolute 다시 하기·실시간 순위) 내부 배치는
 오클릭 정책 리스크라 금지. fun/layout(CALC_RESULT·쿠팡·HOME_TOP)과 무충돌, 다른 /fun 결과 화면 C3 배치와 동일 패턴
 — 전면 최적화 (운영자 지시 2026-09-02) */}
 {gameState === "finished" && (
 <div className="w-full max-w-2xl mx-auto mt-6">
 <InArticleAd />
 </div>
 )}
 </div>
 );
}
