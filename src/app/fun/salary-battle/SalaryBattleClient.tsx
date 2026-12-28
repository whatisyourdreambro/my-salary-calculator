"use client";

import { useId, useRef, useState, type CSSProperties } from "react";

import { Swords, Trophy } from "lucide-react";
import { CompanyComparator, ComparisonResult } from "@/lib/versusEngine";
import type { CompanyProfile, JobLevel } from "@/types/company";
import BoxingGame from "@/components/BoxingGame";
import SalaryBattleRadar from "@/components/charts/SalaryBattleRadar";
import styles from "@/components/play/play.module.css";
import Link from "@/components/AppLink";
import ResultSharePanel from "@/components/ResultSharePanel";
import { InArticleAd } from "@/components/AdPlacement";
import { formatManwonKorean } from "@/lib/manwonFormat";
import "./salary-battle.css";

// 서버(page.tsx)가 내려주는 셀렉터용 경량 목록 — 회사 전체 프로필(~860KB 청크)을
// First Load 번들에서 제거하기 위한 3필드 축약형.
export interface BattleCompanyOption {
 id: string;
 nameKo: string;
 logo: string;
}

// 전체 저장소는 "대결 시작"을 누를 때만 지연 로드 (HeaderSearch 의 캐시드 promise 패턴).
// 광고 push·첫 페인트가 698KB JS 파싱보다 먼저 일어나게 하는 것이 목적.
let repoPromise: Promise<typeof import("@/lib/salary-data/CompanyRepository")> | null = null;
function loadRepo() {
 if (!repoPromise) {
 repoPromise = import("@/lib/salary-data/CompanyRepository").catch((error) => {
 repoPromise = null; // 다음에 누를 때 다시 받는다
 throw error;
 });
 }
 return repoPromise;
}

interface BattleState {
 inputKey: string;
 companyA: CompanyProfile;
 companyB: CompanyProfile;
 result: ComparisonResult;
}

const CompanySelector = ({
 label,
 selectedId,
 onSelect,
 companies,
 opponentId,
}: {
 label: string;
 selectedId: string;
 onSelect: (id: string) => void;
 companies: BattleCompanyOption[];
 opponentId: string;
}) => {
 const id = useId();
 return (
 <div className="w-full">
 <label htmlFor={id} className="block text-sm font-bold text-muted-foreground mb-2">
 {label}
 </label>
 <div className="relative">
 <select
 id={id}
 value={selectedId}
 onChange={(e) => onSelect(e.target.value)}
 className="w-full p-4 bg-card border-2 border-border rounded-xl text-lg font-bold appearance-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer"
 >
 <option value="" disabled>
 회사를 선택하세요...
 </option>
 {companies.map((c) => (
 <option key={c.id} value={c.id} disabled={c.id === opponentId}>
 {c.logo} {c.nameKo}
 </option>
 ))}
 </select>
 <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground">
 ▼
 </div>
 </div>
 </div>
 );
};

/** 두 회사가 줄다리기하는 한 줄 — 왼쪽 회사의 몫만큼 파랑. 이긴 쪽 숫자가 굵다 */
const StatBar = ({
 label,
 valueA,
 valueB,
 textA,
 textB,
 winner,
 order,
}: {
 label: string;
 valueA: number;
 valueB: number;
 textA: string;
 textB: string;
 winner: "a" | "b" | "draw";
 order: number;
}) => {
 const total = valueA + valueB;
 const share = total ? valueA / total : 0.5; // 둘 다 0이면 가운데
 return (
 <div>
 <p className="mb-1 text-center text-sm font-bold text-foreground">{label}</p>
 <span aria-hidden="true" className={styles.tug}><i style={{ "--v": share, "--i": order } as CSSProperties} /></span>
 <p className="mt-1 flex justify-between text-sm">
 <span className={winner === "a" ? "font-black battle-1a66d6 dark:text-[#8fb8ff]" : "font-medium text-muted-foreground"}>{textA}{winner === "a" && " 승"}</span>
 <span className={winner === "b" ? "font-black battle-b8430a dark:text-[#ff9d5c]" : "font-medium text-muted-foreground"}>{textB}{winner === "b" && " 승"}</span>
 </p>
 </div>
 );
};

const won = (amount: number) => formatManwonKorean(Math.round(amount / 10_000));

export default function SalaryBattleClient({ options }: { options: BattleCompanyOption[] }) {
 const fightButtonRef = useRef<HTMLButtonElement>(null);
 const [companyAId, setCompanyAId] = useState<string>(options[0]?.id ?? "");
 const [companyBId, setCompanyBId] = useState<string>(options[1]?.id ?? "");
 const [jobLevel, setJobLevel] = useState<JobLevel>("entry");
 const [isPlaying, setIsPlaying] = useState(false);
 const [showResult, setShowResult] = useState(false);
 const [isLoading, setIsLoading] = useState(false);
 const [battle, setBattle] = useState<BattleState | null>(null);

 const handleFight = async () => {
 if (isLoading) return;
 setIsLoading(true);
 setShowResult(false);
 try {
 const { companyRepository } = await loadRepo();
 const companyA = companyRepository.getById(companyAId);
 const companyB = companyRepository.getById(companyBId);
 if (!companyA || !companyB) return;
 const result = CompanyComparator.compare(companyA, companyB, jobLevel);
 setBattle({ companyA, companyB, result, inputKey: JSON.stringify([companyAId, companyBId, jobLevel]) });
 setIsPlaying(true);
 } catch {
 alert("회사 자료를 불러오지 못했습니다. 잠시 뒤 다시 눌러 주세요.");
 } finally {
 setIsLoading(false);
 }
 };

 const handleFinishGame = () => {
 setIsPlaying(false);
 setShowResult(true);
 };

 const result = battle?.result ?? null;

 return (
 <main className="w-full min-h-screen bg-canvas text-navy pb-20 overflow-x-hidden">
 {/* Game Overlay */}
 {isPlaying && battle && (
 <BoxingGame
 companyA={battle.companyA}
 companyB={battle.companyB}
 result={battle.result}
 onFinish={handleFinishGame}
 returnFocusRef={fightButtonRef}
 />
 )}

 {/* Hero Section — 이름표가 고정 머리 뒤에 가려져 있던 것을 걷고, 그 자리만큼 고르는 칸을 키웠다 */}
 <section className="relative overflow-hidden pb-8 pt-24 text-center">
 <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px]" />
 <div className="relative z-10">
 <h1 className="text-5xl battle-text-7xl font-black italic tracking-tighter mb-2">
 연봉 <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 battle-primary-50">배틀</span>
 </h1>
 <p className="text-faint-blue text-lg">
 실전 배틀! 연봉/복지/워라밸 비교
 </p>
 </div>
 </section>

 <div className="max-w-6xl mx-auto px-4 relative z-20">
 {/* Controls */}
 <div className="bg-white border border-canvas rounded-2xl p-5 mb-10 shadow-2xl sm:p-6">
 <div className="flex flex-col md:flex-row gap-5 items-center">
 <CompanySelector
 label="왼쪽 회사"
 selectedId={companyAId}
 onSelect={setCompanyAId}
 companies={options}
 opponentId={companyBId}
 />

 <div className="grid w-full battle-grid-cols-1fr-1-3fr gap-2 md:w-44 md:shrink-0">
 <select
 aria-label="직급"
 value={jobLevel}
 onChange={(e) => setJobLevel(e.target.value as JobLevel)}
 className="min-h-14 w-full rounded-xl border-2 border-border bg-card px-3 text-center text-base font-bold md:min-h-11"
 >
 <option value="entry">신입</option>
 <option value="junior">주니어</option>
 <option value="senior">시니어</option>
 <option value="lead">리드</option>
 <option value="executive">임원</option>
 </select>

 <button
 ref={fightButtonRef}
 type="button"
 onClick={handleFight}
 disabled={isLoading}
 className="flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-primary text-xl font-black text-white shadow-lg transition hover:bg-primary/90 active:scale-95 disabled:opacity-60"
 >
 <Swords aria-hidden className="h-6 w-6" />
 {isLoading ? "부르는 중" : "대결 시작"}
 </button>
 </div>

 <CompanySelector
 label="오른쪽 회사"
 selectedId={companyBId}
 onSelect={setCompanyBId}
 companies={options}
 opponentId={companyAId}
 />
 </div>
 </div>

 {/* Battle Arena */}
 {result && showResult ? (
 <>
 <div className="grid grid-cols-2 gap-3 lg:grid-cols-12 lg:gap-8">
 {/* 가운데 — 판정, 줄다리기, 레이더 */}
 <div className={`col-span-2 rounded-3xl border border-canvas bg-white p-5 shadow-2xl sm:p-6 lg:order-2 lg:col-span-6 ${styles.reveal}`}>
 <div className="rounded-2xl bg-primary px-5 py-4 text-center text-white">
 <h3 className="mb-1 flex items-center justify-center gap-2 text-sm font-bold text-white/85">
 <Trophy aria-hidden className="h-5 w-5 text-[#ffc53d]" />
 계산 모델 참고 판정
 </h3>
 <p className="break-keep text-lg font-bold leading-7 sm:text-xl">{result.verdict}</p>
 </div>

 <p className="mb-3 mt-5 flex justify-between gap-3 text-base font-black">
 <span className="truncate battle-1a66d6 dark:text-[#8fb8ff]">{result.companyA.name.ko}</span>
 <span className="truncate battle-b8430a dark:text-[#ff9d5c]">{result.companyB.name.ko}</span>
 </p>
 <div className="space-y-4">
 <StatBar
 label="총보상 (연봉+인센+주식·사이닝 포함)"
 valueA={result.metrics.totalComp.a}
 valueB={result.metrics.totalComp.b}
 textA={won(result.metrics.totalComp.a)}
 textB={won(result.metrics.totalComp.b)}
 winner={result.metrics.totalComp.winner}
 order={0}
 />
 <StatBar
 label="실질 시급 (가성비)"
 valueA={result.metrics.realHourlyWage.a}
 valueB={result.metrics.realHourlyWage.b}
 textA={`${Math.round(result.metrics.realHourlyWage.a).toLocaleString('ko-KR')}원`}
 textB={`${Math.round(result.metrics.realHourlyWage.b).toLocaleString('ko-KR')}원`}
 winner={result.metrics.realHourlyWage.winner}
 order={1}
 />
 <StatBar
 label="워라밸"
 valueA={result.metrics.workLifeScore.a}
 valueB={result.metrics.workLifeScore.b}
 textA={`${Math.round(result.metrics.workLifeScore.a)}점`}
 textB={`${Math.round(result.metrics.workLifeScore.b)}점`}
 winner={result.metrics.workLifeScore.winner}
 order={2}
 />
 </div>

 {/* Radar Chart */}
 <div className="mx-auto mt-5 h-[240px] w-full max-w-md">
 <SalaryBattleRadar
 data={result.radarData}
 nameA={result.companyA.name.ko}
 nameB={result.companyB.name.ko}
 />
 </div>
 </div>

 {([
 [result.companyA, result.metrics.totalComp.a, result.metrics.realHourlyWage.a, "battle-1a66d6-40 lg:order-1", styles.fromLeft],
 [result.companyB, result.metrics.totalComp.b, result.metrics.realHourlyWage.b, "battle-e8590c-40 lg:order-3", styles.fromRightSide],
 ] as const).map(([company, total, hourly, place, move]) => (
 <Link key={company.id} href={`/salary-db/${company.id}`} className={`block rounded-2xl border-2 bg-white p-4 text-center transition-colors hover:border-primary lg:col-span-3 lg:p-6 ${place} ${move}`}>
 <span aria-hidden="true" className="block text-4xl lg:text-6xl">{company.logo}</span>
 <h2 className="mt-2 truncate text-lg font-bold text-navy battle-text-2xl">{company.name.ko}</h2>
 <p className="mt-2 text-sm text-faint-blue">총보상<b className="block text-lg text-navy">{won(total)}</b></p>
 <p className="mt-1 text-sm text-faint-blue">실질 시급<b className="block text-lg text-navy">{Math.round(hourly).toLocaleString('ko-KR')}원</b></p>
 <span className="mt-2 block text-sm font-bold text-primary">회사 연봉 보기 →</span>
 </Link>
 ))}
 </div>

 {/* 결과 인접 광고 */}
 <div className="mt-10">
 <InArticleAd />
 </div>

 {/* 공유 CTA + 코어 페이지 전환 동선 — 바이럴 유입을 계산기로 연결 */}
 <div className="mt-10 flex flex-col items-center gap-4 border-t border-canvas-200 pt-8">
 <p className="text-sm font-bold text-faint-blue">
 이 매치업, 친구에게 공유하기
 </p>
 <ResultSharePanel resultKey={JSON.stringify([companyAId, companyBId, jobLevel, battle])} resultIsCurrent={battle?.inputKey === JSON.stringify([companyAId, companyBId, jobLevel])}
 title={`${result.companyA.name.ko} vs ${result.companyB.name.ko} 연봉 배틀 결과 | 머니샐러리`}
 description="두 회사의 총보상·실질 시급·워라밸을 1:1로 비교했어요. 우리 회사도 배틀시켜 보세요!"
 />
 <Link
 href="/"
 className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-electric hover:underline"
 >
 내 연봉 실수령액도 계산해보기 →
 </Link>
 </div>
 </>
 ) : (
 <div className="text-center py-20">
 <p className="text-2xl text-faint-blue font-bold">
 두 회사를 고르고 <span className="text-primary">대결 시작</span>을 눌러 주세요.
 </p>
 </div>
 )}

 </div>
 </main>
 );
}
