"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Crown, RefreshCw } from "lucide-react";
import Cheer from "@/components/play/Cheer";
import KeepPlace from "@/components/play/KeepPlace";
import styles from "@/components/play/play.module.css";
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
 const [picked, setPicked] = useState<"left" | "right" | null>(null);
 const transitionTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

 // 다른 페이지로 옮기면 대기 중인 다음 대결을 멈춘다(축하 색종이는 Cheer 가 스스로 정리한다)
 useEffect(() => () => {
 clearTimeout(transitionTimer.current);
 }, []);

 const startNewGame = useCallback(() => {
 // Pick 16 random companies
 const selected = shuffle(companies).slice(0, 16);
 setCandidates(selected);
 setCurrentRound(selected);
 setNextRound([]);
 setCurrentPairIndex(0);
 setWinner(null);
 setRoundName("16강");
 setIsTransitioning(false);
 setPicked(null);
 }, [companies]);

 // Initialize Game
 useEffect(() => {
 startNewGame();
 }, [startNewGame]);

 const handleSelect = (selected: WorldcupCompany, side: "left" | "right") => {
 if (isTransitioning) return;
 setIsTransitioning(true);
 setPicked(side);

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
 setPicked(null);
 }, 600); // Transition delay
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
 {winner ? (
 // Winner View
 <div key="winner" className={`flex flex-col items-center justify-center space-y-8 py-12 ${styles.reveal}`}>
 <KeepPlace on />
 <div className="relative">
 <Crown aria-hidden className={`absolute -top-16 left-1/2 -ml-12 h-24 w-24 text-[#e0a100] ${styles.crown}`} />
 <Cheer after={900} reach={120} />
 <div className="text-[120px] leading-none drop-shadow-2xl" aria-hidden="true">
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
 </div>
 ) : (
 // Match View — 카드의 단추는 대결이 바뀌어도 그대로 둔다(키보드 초점이 고른 쪽에 남는다). 들어오는 움직임은 turn 이 다시 돌린다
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
 onClick={() => handleSelect(leftContender, "left")}
 position="left"
 turn={currentPairIndex / 2 % 2}
 state={picked && (picked === "left" ? "win" : "lose")}
 />

 {/* VS Badge (Desktop) */}
 <div className="hidden md:flex absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 bg-canvas-deeper rounded-full items-center justify-center z-30 font-black italic text-2xl text-navy border-4 border-background shadow-xl transform rotate-12">
 VS
 </div>

 {/* Right Card */}
 <ContenderCard
 company={rightContender}
 onClick={() => handleSelect(rightContender, "right")}
 position="right"
 turn={currentPairIndex / 2 % 2}
 state={picked && (picked === "right" ? "win" : "lose")}
 />
 </div>
 </div>
 )}
 </div>
 </div>
 );
}

function ContenderCard({ company, onClick, position, turn, state }: { company: WorldcupCompany; onClick: () => void; position: "left" | "right"; turn: number; state: "win" | "lose" | null }) {
 if (!company) return null;

 return (
 <div className={`${position === "left" ? styles.fromLeft : styles.fromRightSide} ${turn ? styles.again : ""}`}>
 {/* 고르면 고른 카드는 커지며 빛나고, 다른 카드는 기울며 물러난다 */}
 <div
 data-state={state ?? undefined}
 className={`${styles.contender} group relative h-full cursor-pointer overflow-hidden rounded-3xl border-2 ${position === "left" ? "border-electric/30 bg-gradient-to-br from-primary/20 to-blue-600/5" : "border-red-500/30 bg-gradient-to-br from-red-500/15 to-red-600/5"} hover:border-primary`}
 >
 <div className={`flex h-full flex-col items-center justify-center p-4 text-center md:p-8 ${position === "left" ? "max-md:pt-11" : ""}`}>
 <div aria-hidden="true" className="mb-2 text-5xl transition-transform duration-300 group-hover:scale-110 md:mb-8 md:text-8xl">
 {company.logo}
 </div>

 <h3 className="text-2xl font-black text-foreground md:mb-2 md:text-4xl">
 {company.nameKo}
 </h3>

 <p className="mb-3 text-sm font-medium text-muted-foreground md:mb-6 md:text-lg">
 {company.industry}
 </p>

 <div className="grid w-full max-w-xs grid-cols-2 gap-2 md:gap-4">
 <p className="rounded-xl border border-border/50 bg-background/60 p-2 md:p-3">
 <span className="block text-xs text-muted-foreground">신입 기본급 참고</span>
 <b className="block text-base md:text-lg">{(company.entryBase / 10000).toLocaleString('ko-KR')}만원~</b>
 </p>
 <p className="rounded-xl border border-border/50 bg-background/60 p-2 md:p-3">
 <span className="block text-xs text-muted-foreground">조직문화 참고 점수</span>
 <b className="block text-base md:text-lg"><span className="text-primary">★</span> {company.cultureScore}</b>
 </p>
 </div>
 <span className="mt-3 inline-flex items-center rounded-full bg-primary px-5 py-1.5 text-sm font-bold text-primary-foreground md:mt-8 md:px-6 md:py-3 md:text-base">
 이 회사 고르기
 </span>
 </div>
 <button
 type="button"
 aria-label={`${company.nameKo} 선택`}
 onClick={onClick}
 className="ms-focus-card absolute inset-0 z-20 rounded-3xl bg-transparent"
 />
 </div>
 </div>
 );
}
