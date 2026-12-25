"use client";

import { useState, useEffect, useRef, type RefObject } from "react";
import { useModalDialog } from "@/hooks/useModalDialog";
import { motion, AnimatePresence } from "framer-motion";
import { CompanyProfile } from "@/types/company";
import { ComparisonResult } from "@/lib/versusEngine";
import { Trophy, Zap, Star } from "lucide-react";

interface BoxingGameProps {
 companyA: CompanyProfile;
 companyB: CompanyProfile;
 result: ComparisonResult;
 onFinish: () => void;
 returnFocusRef?: RefObject<HTMLElement | null>;
}

export default function BoxingGame({
 companyA,
 companyB,
 result,
 onFinish,
 returnFocusRef,
}: BoxingGameProps) {
 const dialogRef = useRef<HTMLDialogElement>(null);
 useModalDialog(true, dialogRef, returnFocusRef);
 const [hpA, setHpA] = useState(100);
 const [hpB, setHpB] = useState(100);
 const [winner, setWinner] = useState<"A" | "B" | null>(null);
 const [log, setLog] = useState<string[]>([]);
 const [attacker, setAttacker] = useState<"A" | "B" | null>(null);
 const [cameraShake, setCameraShake] = useState(0);
 const poseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

 // 총보상이 높은 쪽이 더 자주(65%)·더 세게 때린다. 승패는 확률이라 비교 결과와 다를 수 있다.
 // 총보상이 같으면(draw) 두 회사의 확률과 세기를 같게 둔다.
 const compWinner = result.metrics.totalComp.winner;
 const damageA = compWinner === "b" ? 8 : 15;
 const damageB = compWinner === "a" ? 8 : 15;

 useEffect(() => {
 let interval: ReturnType<typeof setInterval> | undefined;

 if (!winner) {
 interval = setInterval(() => {
 const roll = Math.random();
 const isATurn = compWinner === "a" ? roll < 0.65 : compWinner === "b" ? roll > 0.65 : roll < 0.5;

 if (isATurn) {
 setAttacker("A");
 setHpB((prev) => {
 const newHp = Math.max(0, prev - damageA);
 if (newHp === 0) setWinner("A");
 return newHp;
 });
 setLog((prev) => [`${companyA.name.ko}의 강력한 펀치!`, ...prev.slice(0, 2)]);
 setCameraShake(5);
 } else {
 setAttacker("B");
 setHpA((prev) => {
 const newHp = Math.max(0, prev - damageB);
 if (newHp === 0) setWinner("B");
 return newHp;
 });
 setLog((prev) => [`${companyB.name.ko}의 반격!`, ...prev.slice(0, 2)]);
 setCameraShake(5);
 }

 // Reset attacker animation after a short delay
 if (poseTimer.current) clearTimeout(poseTimer.current);
 poseTimer.current = setTimeout(() => {
 setAttacker(null);
 setCameraShake(0);
 }, 300);

 }, 600); // Faster pace
 }

 return () => clearInterval(interval);
 }, [winner, companyA, companyB, damageA, damageB, compWinner]);

 // 건너뛰기로 창을 닫으면 남은 자세 복원 타이머도 정리한다.
 useEffect(() => () => { if (poseTimer.current) clearTimeout(poseTimer.current); }, []);

 return (
 <dialog
 ref={dialogRef}
 aria-label="연봉 비교 게임"
 onCancel={(event) => { event.preventDefault(); onFinish(); }}
 className="fixed inset-0 z-50 m-0 h-dvh w-screen max-h-none max-w-none border-0 p-0 open:flex items-center justify-center overflow-y-auto bg-electric"
 >
 <p role="status" aria-live="polite" aria-atomic="true" className="sr-only" data-game-announcement="salary-battle">
 {winner ? `게임이 끝났습니다. ${winner === "A" ? companyA.name.ko : companyB.name.ko} 승리. 재미용 게임 결과이며 실제 보상 비교 결과와 별개입니다. 결과 확인하기 버튼으로 비교 결과를 볼 수 있습니다.` : ""}
 </p>
 <button type="button" autoFocus onClick={onFinish} className="absolute right-4 top-4 z-[60] min-h-11 rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground">
 애니메이션 건너뛰고 결과 보기
 </button>
 <motion.div
 className="w-full max-w-5xl p-4 relative overflow-hidden rounded-3xl border-4 border-primary/50 bg-white shadow-2xl"
 animate={{ x: [0, -cameraShake, cameraShake, -cameraShake, cameraShake, 0] }}
 transition={{ duration: 0.3 }}
 >
 {/* Ring Ropes Background */}
 <div className="absolute inset-0 pointer-events-none opacity-20">
 <div className="w-full h-1/4 border-b-4 border-canvas/50 mt-12"></div>
 <div className="w-full h-1/4 border-b-4 border-canvas/50"></div>
 <div className="w-full h-1/4 border-b-4 border-canvas/50"></div>
 {/* Spotlights */}
 <div className="absolute top-0 left-1/4 w-32 h-full bg-white/5 blur-3xl transform -skew-x-12"></div>
 <div className="absolute top-0 right-1/4 w-32 h-full bg-white/5 blur-3xl transform skew-x-12"></div>
 </div>

 {/* Health Bars */}
 <div className="relative z-10 flex justify-between items-center mb-16 px-8 pt-8">
 <div className="flex-1">
 {/* 흰 카드(bg-white) 위라 흰 글자는 안 보였다 — 테마 글자색으로 (2026-10-05 감사 code22-08) */}
 <div className="flex justify-between text-navy font-black text-xl mb-2 uppercase tracking-tighter">
 <span>{companyA.name.ko}</span>
 <span>{hpA}%</span>
 </div>
 <div className="h-8 bg-canvas rounded-lg overflow-hidden border-2 border-electric/50 shadow-[0_0_15px_rgba(59,130,246,0.5)]">
 <motion.div
 className="h-full bg-gradient-to-r from-blue-600 to-primary/80"
 initial={{ width: "100%" }}
 animate={{ width: `${hpA}%` }}
 transition={{ type: "spring", stiffness: 100 }}
 />
 </div>
 </div>

 <div className="mx-8 text-center">
 <div className="text-6xl font-black text-primary italic drop-shadow-[0_0_10px_rgba(234,179,8,0.8)]">VS</div>
 <div className="text-xs text-faint-blue font-bold tracking-widest mt-1">SALARY DEATHMATCH</div>
 </div>

 <div className="flex-1">
 <div className="flex justify-between text-electric font-black text-xl mb-2 uppercase tracking-tighter">
 <span>{hpB}%</span>
 <span>{companyB.name.ko}</span>
 </div>
 <div className="h-8 bg-canvas rounded-lg overflow-hidden border-2 border-canvas/50 shadow-[0_0_15px_rgba(239,68,68,0.5)]">
 <motion.div
 className="h-full bg-gradient-to-l from-red-600 to-primary/80"
 initial={{ width: "100%" }}
 animate={{ width: `${hpB}%` }}
 transition={{ type: "spring", stiffness: 100 }}
 />
 </div>
 </div>
 </div>

 {/* Arena */}
 <div className="flex justify-between items-center h-80 relative px-12 sm:px-32">
 {/* Fighter A */}
 <motion.div
 className="relative"
 animate={{
 x: attacker === "A" ? 150 : 0,
 rotate: attacker === "A" ? 25 : 0,
 scale: attacker === "B" ? 0.8 : 1, // Get hit effect
 filter: attacker === "B" ? "brightness(2) sepia(1) hue-rotate(-50deg)" : "none" // Flash red when hit
 }}
 transition={{ type: "spring", stiffness: 400, damping: 15 }}
 >
 <div className="text-[140px] filter drop-shadow-2xl transform scale-x-[-1] transition-all duration-100">
 {companyA.logo}
 </div>
 {/* Gloves */}
 <div className="absolute top-1/2 -right-8 w-16 h-16 bg-gradient-to-br from-red-600 to-red-800 rounded-full border-4 border-canvas shadow-lg" />
 <div className="absolute bottom-0 right-0 w-16 h-16 bg-gradient-to-br from-red-600 to-red-800 rounded-full border-4 border-canvas shadow-lg" />

 {/* Hit Effect */}
 <AnimatePresence>
 {attacker === "B" && (
 <motion.div
 initial={{ opacity: 1, scale: 0.5, rotate: -20 }}
 animate={{ opacity: 0, scale: 2.5, rotate: 20 }}
 className="absolute inset-0 flex items-center justify-center z-20"
 >
 <Star className="w-32 h-32 text-primary fill-yellow-400 stroke-black stroke-2" />
 </motion.div>
 )}
 </AnimatePresence>
 </motion.div>

 {/* Fighter B */}
 <motion.div
 className="relative"
 animate={{
 x: attacker === "B" ? -150 : 0,
 rotate: attacker === "B" ? -25 : 0,
 scale: attacker === "A" ? 0.8 : 1,
 filter: attacker === "A" ? "brightness(2) sepia(1) hue-rotate(-50deg)" : "none"
 }}
 transition={{ type: "spring", stiffness: 400, damping: 15 }}
 >
 <div className="text-[140px] filter drop-shadow-2xl transition-all duration-100">
 {companyB.logo}
 </div>
 {/* Gloves */}
 <div className="absolute top-1/2 -left-8 w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-800 rounded-full border-4 border-electric shadow-lg" />
 <div className="absolute bottom-0 left-0 w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-800 rounded-full border-4 border-electric shadow-lg" />

 {/* Hit Effect */}
 <AnimatePresence>
 {attacker === "A" && (
 <motion.div
 initial={{ opacity: 1, scale: 0.5, rotate: 20 }}
 animate={{ opacity: 0, scale: 2.5, rotate: -20 }}
 className="absolute inset-0 flex items-center justify-center z-20"
 >
 <Zap className="w-32 h-32 text-primary fill-yellow-400 stroke-black stroke-2" />
 </motion.div>
 )}
 </AnimatePresence>
 </motion.div>
 </div>

 {/* Combat Log */}
 <div className="text-center mt-8 h-12 relative z-10">
 <AnimatePresence mode="wait">
 <motion.div
 key={log[0]}
 initial={{ opacity: 0, y: 20, scale: 0.5 }}
 animate={{ opacity: 1, y: 0, scale: 1 }}
 exit={{ opacity: 0, scale: 1.5 }}
 className="text-2xl font-black text-navy italic drop-shadow-md"
 >
 {log[0]}
 </motion.div>
 </AnimatePresence>
 </div>

 {/* Winner Overlay */}
 <AnimatePresence>
 {winner && (
 <motion.div
 data-game-result="salary-battle"
 initial={{ opacity: 0, scale: 0.8 }}
 animate={{ opacity: 1, scale: 1 }}
 className="absolute inset-0 flex flex-col items-center justify-center bg-card text-card-foreground z-50"
 >
 <motion.div
 animate={{ rotate: [0, -10, 10, -10, 10, 0] }}
 transition={{ duration: 0.5, delay: 0.2 }}
 >
 <Trophy className="w-32 h-32 text-link mb-6 drop-shadow-[0_0_30px_rgba(234,179,8,0.8)]" />
 </motion.div>
 <h2 className="text-8xl font-black text-link mb-4 italic tracking-tighter">
 KO!
 </h2>
 <p className="text-3xl text-card-foreground font-bold mb-12">
 <span className="text-link">
 {winner === "A" ? companyA.name.ko : companyB.name.ko}
 </span>
 {" "}WIN!
 </p>
 <p className="mb-6 text-sm text-card-foreground">재미용 게임 승패이며 실제 보상 비교 결과와 별개입니다.</p>
 <button
 type="button"
 onClick={onFinish}
 className="px-10 py-4 bg-card text-foreground font-black text-xl rounded-full hover:scale-110 transition-transform shadow-[0_0_20px_rgba(255,255,255,0.5)]"
 >
 결과 확인하기
 </button>
 </motion.div>
 )}
 </AnimatePresence>
 </motion.div>
 </dialog>
 );
}
