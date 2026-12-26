"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Crown, RefreshCw } from "lucide-react";
import ResultSharePanel from "@/components/ResultSharePanel";

// 서버(page.tsx)가 내려주는 경량 인덱스 — 회사 전체 프로필(~860KB)을 클라 번들에
// 싣지 않기 위한 5필드 축약형 (SalaryDbClient 경량 인덱스 패턴).
export interface WorldcupCompany {
 logo: string;
 nameKo: string;
 industry: string;
 entryBase: number;
 cultureScore: number;
}

/** Fisher-Yates 섞기 — 무작위 비교 함수로 sort 하면 회사가 고르게 섞이지 않는다. */
const shuffle = <T,>(array: T[]): T[] => {
 const result = [...array];
 for (let i = result.length - 1; i > 0; i--) {
 const j = Math.floor(Math.random() * (i + 1));
 [result[i], result[j]] = [result[j], result[i]];
 }
 return result;
};

export default function IdealTypeWorldCup({ companies }: { companies: WorldcupCompany[] }) {
 const [candidates, setCandidates] = useState<WorldcupCompany[]>([]);
 const [currentRound, setCurrentRound] = useState<WorldcupCompany[]>([]);
 const [nextRound, setNextRound] = useState<WorldcupCompany[]>([]);
 const [currentPairIndex, setCurrentPairIndex] = useState(0);
 const [winner, setWinner] = useState<WorldcupCompany | null>(null);
 const [roundName, setRoundName] = useState("16강");
 const [isTransitioning, setIsTransitioning] = useState(false);
 const transitionTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
 const confettiRun = useRef(0); // 값이 바뀌면 진행 중인 축하 효과가 멈춘다

 // 다른 페이지로 옮기면 대기 중인 다음 대결과 축하 효과를 멈춘다.
 useEffect(() => () => {
 clearTimeout(transitionTimer.current);
 confettiRun.current += 1;
 }, []);

 const startNewGame = useCallback(() => {
 confettiRun.current += 1;
 // Pick 16 random companies
 const selected = shuffle(companies).slice(0, 16);
 setCandidates(selected);
 setCurrentRound(selected);
 setNextRound([]);
 setCurrentPairIndex(0);
 setWinner(null);
 setRoundName("16강");
 setIsTransitioning(false);
 }, [companies]);

 // Initialize Game
 useEffect(() => {
 startNewGame();
 }, [startNewGame]);

 const handleSelect = (selected: WorldcupCompany) => {
 if (isTransitioning) return;
 setIsTransitioning(true);

 // Add winner to next round
 const newNextRound = [...nextRound, selected];
 setNextRound(newNextRound);

 transitionTimer.current = setTimeout(() => {
 // Check if round is finished
 if (currentPairIndex + 2 >= currentRound.length) {
 // Round Finished
 if (newNextRound.length === 1) {
 // Game Over - We have a winner!
 setWinner(newNextRound[0]);
 fireConfetti();
 } else {
 // Proceed to next round
 setCurrentRound(newNextRound);
 setNextRound([]);
 setCurrentPairIndex(0);

 // Set Round Name
 if (newNextRound.length === 8) setRoundName("8강");
 else if (newNextRound.length === 4) setRoundName("4강 (준결승)");
 else if (newNextRound.length === 2) setRoundName("결승전");
 }
 } else {
 // Next Pair
 setCurrentPairIndex(prev => prev + 2);
 }
 setIsTransitioning(false);
 }, 600); // Transition delay
 };

 const fireConfetti = async () => {
 const run = ++confettiRun.current;
 const { default: confetti } = await import("canvas-confetti");
 const duration = 3000;
 const end = Date.now() + duration;

 const frame = () => {
 if (run !== confettiRun.current) return;
 confetti({
 particleCount: 2,
 angle: 60,
 spread: 55,
 origin: { x: 0 },
 colors: ["#10b981", "#3b82f6", "#f59e0b"],
 disableForReducedMotion: true,
 });
 confetti({
 particleCount: 2,
 angle: 120,
 spread: 55,
 origin: { x: 1 },
 colors: ["#10b981", "#3b82f6", "#f59e0b"],
 disableForReducedMotion: true,
 });

 if (Date.now() < end) {
 requestAnimationFrame(frame);
 }
 };
 frame();
 };

 // SSR·하이드레이션 첫 렌더: 셔플 전이라 후보가 없다 — 게임 영역과 같은 높이(위아래 32px + 600px)의 빈 자리만 잡아
 // 아래 fun/layout 공통 광고 3개가 하이드레이션 뒤 밀리지 않게 한다(OF4 A1-b, 운영자 결정). 문구 없음.
 // ★아래 대결 화면의 py-8·min-h-[600px]·h-[600px] 을 바꾸면 이 자리도 같이 바꿀 것(worldcupBoardReserve.test.ts).
 if (candidates.length === 0) {
 return (
 <div className="w-full max-w-6xl mx-auto px-4 py-8" aria-hidden="true">
 <div className="min-h-[600px]" />
 </div>
 );
 }

 const leftContender = currentRound[currentPairIndex];
 const rightContender = currentRound[currentPairIndex + 1];

 return (
 <div className="w-full max-w-6xl mx-auto px-4 py-8">
 {/* Header 는 page.tsx(서버 렌더)로 승격 — 랜덤 셔플 게이트(candidates===0 → null)로
     SSR HTML 에 h1 이 통째로 빠지던 문제 수정 (2026-08-30) */}

 {/* Game Area */}
 <div className="relative min-h-[600px] flex flex-col justify-center">
 <AnimatePresence mode="wait">
 {winner ? (
 // Winner View
 <motion.div
 key="winner"
 initial={{ scale: 0.8, opacity: 0 }}
 animate={{ scale: 1, opacity: 1 }}
 className="flex flex-col items-center justify-center space-y-8 py-12"
 >
 <div className="relative">
 <Crown data-ms-enter="pop" className="w-24 h-24 text-primary absolute -top-16 left-1/2 -translate-x-1/2" />
 <div className="text-[120px] leading-none filter drop-shadow-2xl">
 {winner.logo}
 </div>
 </div>

 <div className="text-center space-y-2">
 <h2 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary via-primary/50 to-primary/80">
 {winner.nameKo}
 </h2>
 <p className="text-xl text-muted-foreground">{winner.industry}</p>
 </div>

 {/* 우승 화면에는 광고를 두지 않는다 — 방금 누른 후보 카드 자리라 오클릭 위험(2026-11-01 운영자 승인 1번). 광고는 fun/layout 공통 슬롯만 */}
 <div className="flex flex-col items-center gap-5">
 <button
 onClick={startNewGame}
 className="flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground rounded-full font-bold text-lg hover:bg-primary/90 transition-all shadow-lg hover:shadow-primary/25"
 >
 <RefreshCw size={20} />
 다시 하기
 </button>
 <div className="flex flex-col items-center gap-2">
 <p className="text-sm font-bold text-muted-foreground">결과 공유하기</p>
 <ResultSharePanel resultKey={JSON.stringify([winner])}
 title={`내 이상형 기업 월드컵 우승은 ${winner.nameKo}! 당신의 1위 기업은?`}
 />
 </div>
 </div>
 </motion.div>
 ) : (
 // Match View
 <div className="w-full">
 {/* Round Indicator */}
 <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20 bg-card px-6 py-2 rounded-full border border-border text-card-foreground font-bold text-xl shadow-xl">
 {roundName}
 <span className="text-sm text-muted-foreground ml-2 font-normal">
 ({(currentPairIndex / 2) + 1} / {currentRound.length / 2})
 </span>
 </div>

 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8 h-[600px]">
 {/* Left Card */}
 <ContenderCard
 company={leftContender}
 onClick={() => handleSelect(leftContender)}
 position="left"
 />

 {/* VS Badge (Desktop) */}
 <div className="hidden md:flex absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 bg-canvas-deeper rounded-full items-center justify-center z-30 font-black italic text-2xl text-navy border-4 border-background shadow-xl transform rotate-12">
 VS
 </div>

 {/* Right Card */}
 <ContenderCard
 company={rightContender}
 onClick={() => handleSelect(rightContender)}
 position="right"
 />
 </div>
 </div>
 )}
 </AnimatePresence>
 </div>
 </div>
 );
}

function ContenderCard({ company, onClick, position }: { company: WorldcupCompany, onClick: () => void, position: "left" | "right" }) {
 if (!company) return null;

 return (
 <motion.div
 initial={{ opacity: 0, x: position === "left" ? -50 : 50 }}
 animate={{ opacity: 1, x: 0 }}
 exit={{ opacity: 0, scale: 0.9 }}
 whileHover={{ scale: 1.02 }}
 whileTap={{ scale: 0.98 }}
 tabIndex={-1}
 className={`
 relative h-full rounded-3xl overflow-hidden cursor-pointer group
 ${position === "left" ? "bg-gradient-to-br from-primary/20 to-blue-600/5 border-electric/20" : "bg-gradient-to-br from-red-500/10 to-red-600/5 border-canvas/20"}
 border-2 hover:border-primary transition-colors
 `}
 >
 {/* Background Effect */}
 <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20" />
 <div className={`absolute inset-0 bg-gradient-to-t ${position === "left" ? "from-primary/20" : "from-red-900/80"} via-transparent to-transparent opacity-60`} />

 <div className="relative z-10 h-full flex flex-col items-center justify-center p-8 text-center">
 <motion.div
 className="text-8xl mb-8 transform group-hover:scale-110 transition-transform duration-300 drop-shadow-2xl"
 >
 {company.logo}
 </motion.div>

 <h3 className="text-3xl md:text-4xl font-black mb-2 text-foreground group-hover:text-primary transition-colors">
 {company.nameKo}
 </h3>

 <p className="text-lg text-muted-foreground font-medium mb-6">
 {company.industry}
 </p>

 <div className="grid grid-cols-2 gap-4 w-full max-w-xs">
 <div className="bg-background/50 backdrop-blur-sm p-3 rounded-xl border border-border/50">
 <div className="text-xs text-muted-foreground uppercase mb-1">신입 기본급 참고</div>
 <div className="font-bold text-lg">
 {(company.entryBase / 10000).toLocaleString('ko-KR')}만원~
 </div>
 </div>
 <div className="bg-background/50 backdrop-blur-sm p-3 rounded-xl border border-border/50">
 <div className="text-xs text-muted-foreground uppercase mb-1">조직문화 참고 점수</div>
 <div className="font-bold text-lg flex items-center justify-center gap-1">
 <span className="text-primary">★</span>
 {company.cultureScore}
 </div>
 </div>
 </div>

 <div className="mt-8 opacity-0 group-hover:opacity-100 transition-opacity transform translate-y-4 group-hover:translate-y-0">
 <span className="px-6 py-3 bg-primary text-primary-foreground rounded-full font-bold shadow-lg">
 선택하기 👆
 </span>
 </div>
 </div>
 <button
 type="button"
 aria-label={`${company.nameKo} 선택`}
 onClick={onClick}
 className="ms-focus-card absolute inset-0 z-20 rounded-3xl bg-transparent"
 />
 </motion.div>
 );
}
