"use client";

import { useState, useEffect, useRef, type CSSProperties, type RefObject } from "react";
import { useModalDialog } from "@/hooks/useModalDialog";
import styles from "@/components/play/play.module.css";
import { CompanyProfile } from "@/types/company";
import { ComparisonResult } from "@/lib/versusEngine";
import { Trophy, Zap, Star } from "lucide-react";
import "./BoxingGame.css";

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
 <div key={cameraShake ? "hit" : "calm"} className={`relative mx-3 w-full max-w-3xl overflow-hidden rounded-3xl border-4 boxing-primary-50 bg-white p-4 shadow-2xl sm:p-8 ${cameraShake ? styles.shake : ""}`}>
 {/* 남은 힘 — 이름과 막대. 색은 결과 화면과 같다(왼쪽 파랑, 오른쪽 주황) */}
 <div className="grid grid-cols-2 gap-5">
 <div className="min-w-0">
 {/* 흰 카드(bg-white) 위라 흰 글자는 안 보였다 — 테마 글자색으로 (2026-10-05 감사 code22-08) */}
 <div className="flex justify-between text-navy font-black text-xl mb-2 uppercase tracking-tighter">
 <span className="truncate">{companyA.name.ko}</span>
 <span className="shrink-0 tabular-nums">{hpA}%</span>
 </div>
 <div className={styles.power}><i style={{ "--v": hpA / 100 } as CSSProperties} className="boxing-1a66d6" /></div>
 </div>
 <div className="min-w-0">
 <div className="flex flex-row-reverse justify-between text-navy font-black text-xl mb-2 uppercase tracking-tighter">
 <span className="truncate">{companyB.name.ko}</span>
 <span className="shrink-0 tabular-nums">{hpB}%</span>
 </div>
 <div className={`${styles.power} ${styles.fromRight}`}><i style={{ "--v": hpB / 100 } as CSSProperties} className="bg-[#e8590c]" /></div>
 </div>
 </div>

 {/* 링 — 때리는 쪽이 파고들고, 맞은 쪽이 밀려난다 */}
 <div aria-hidden="true" className="flex h-56 items-center justify-between px-2 sm:h-72 sm:px-16">
 <span className={styles.fighter} data-move={attacker === "A" ? "hit" : attacker === "B" ? "ouch" : undefined} style={{ "--way": 1 } as CSSProperties}>
 {companyA.logo}<i className="boxing-1a66d6" />{attacker === "B" && <Star className={styles.pow} />}
 </span>
 <span className="text-4xl font-black italic text-primary sm:text-6xl">VS</span>
 <span className={styles.fighter} data-move={attacker === "B" ? "hit" : attacker === "A" ? "ouch" : undefined} style={{ "--way": -1 } as CSSProperties}>
 {companyB.logo}<i className="bg-[#e8590c]" />{attacker === "A" && <Zap className={styles.pow} />}
 </span>
 </div>

 <p key={log[0]} className={`h-9 truncate text-center text-xl font-black text-navy sm:text-2xl ${log[0] ? styles.shout : ""}`}>{log[0]}</p>

 {/* Winner Overlay */}
 {winner && (
 <div
 data-game-result="salary-battle"
 className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-card px-5 text-center text-card-foreground"
 >
 <Trophy aria-hidden className={`mb-3 h-20 w-20 text-link sm:h-28 sm:w-28 ${styles.face}`} />
 <h2 className="text-5xl font-black italic tracking-tighter text-link boxing-text-7xl">
 KO!
 </h2>
 <p className="mb-3 mt-2 text-2xl font-bold text-card-foreground">
 <span className="text-link">
 {winner === "A" ? companyA.name.ko : companyB.name.ko}
 </span>
 {" "}승리!
 </p>
 <p className="mb-5 break-keep text-sm text-card-foreground">재미용 게임 승패이며 실제 보상 비교 결과와 별개입니다.</p>
 <button
 type="button"
 onClick={onFinish}
 className="min-h-14 rounded-full bg-primary px-10 text-xl font-black text-white transition-transform hover:scale-105 active:scale-95"
 >
 결과 확인하기
 </button>
 </div>
 )}
 </div>
 </dialog>
 );
}
