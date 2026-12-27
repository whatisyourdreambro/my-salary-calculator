"use client";

// 상위 몇 % 를 넣으면 거기에 드는 연봉을 보여 준다(/fun/salary-rank 의 거꾸로). 1% 단위 표는 마지막 광고 아래에 있다.
// 2026-12-26: 출처 없는 자체 구간과 가상 분포 곡선을 없앴다. 결과 인접 광고는 종전처럼 단추를 누른 뒤에만 나온다.
import { useEffect, useRef, useState, type FormEvent } from "react";
import ResultSharePanel from "@/components/ResultSharePanel";
import Link from "@/components/AppLink";
import { InArticleAd } from "@/components/AdPlacement";
import Reels from "@/components/motion/Reels";
import NumberInput from "@/components/NumberInput";
import HillSlider from "@/components/stats/HillSlider";
import PeopleHill from "@/components/stats/PeopleHill";
import Stand, { FLIP } from "@/components/stats/Stand";
import StatTable from "@/components/wage/StatTable";
import { NON_TAXABLE_MEAL_MANWON, OFFICIAL_WAGE_STATS, grossAtTop, salaryAtTop, salaryTopPercent } from "@/data/officialWageStats";
import { focusCalculationResult } from "@/lib/calculationResultFocus";
import { rankOf100 } from "@/lib/crowd";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { peopleKorean, salaryPageAmount, unbroken } from "@/lib/salaryRankText";

const { year, filers } = OFFICIAL_WAGE_STATS;
const QUICK = [1, 5, 10, 20, 30, 50];
const mineLink = "flex min-h-12 items-center justify-center rounded-2xl bg-electric px-2 text-center text-sm font-bold text-white hover:opacity-90 min-[360px]:px-4 min-[360px]:text-base";
const row = (top: number) => [`상위 ${top}%`, `약 ${formatManwonKorean(salaryAtTop(top))}`, `약 ${formatManwonKorean(grossAtTop(top))}`];

/** 막대로 고른 연봉의 자리 — 10% 부터는 1%, 그 안은 0.1% 단위로 */
const shareAt = (manwon: number) => {
 const share = salaryTopPercent(manwon);
 return Math.min(99, Math.max(0.1, share < 10 ? Math.round(share * 10) / 10 : Math.round(share)));
};
/** 넣은 비율의 둘레 — 1% 안은 0.1% 씩, 그 밖은 1% 씩 */
function around(top: number): number[] {
 const step = top < 1.5 ? 0.1 : 1;
 return [-2, -1, 0, 1, 2].map((n) => Math.round((top + n * step) * 10) / 10).filter((p) => p >= 0.1 && p <= 99);
}

export default function RankClient() {
 const [text, setText] = useState("10");
 const [shown, setShown] = useState<number | null>(null);
 const [hops, setHops] = useState(0);
 const summary = useRef<HTMLDivElement>(null);
 const typed = Number(text);
 const valid = text !== "" && typed >= 0.1 && typed <= 99;
 /** 지금 적힌 비율에 드는 연봉 — 단추를 누르기 전에 언덕이 보여 준다 */
 const live = valid ? salaryAtTop(typed) : 0;
 const annual = shown === null ? 0 : salaryAtTop(shown);
 const page = salaryPageAmount(annual);

 useEffect(() => { if (shown !== null) focusCalculationResult(summary.current); }, [shown]);

 const handleCalculate = (event: FormEvent) => {
 event.preventDefault();
 if (valid) setShown(Math.round(typed * 10) / 10);
 };

 return (
 <main className="w-full min-h-screen bg-canvas pb-4 font-sans relative overflow-x-hidden">

 {/* Hero Section */}
 <section className="pt-24 pb-4 text-center">
 <div data-ms-enter="each" className="max-w-3xl mx-auto px-4">
 <h1 className="text-3xl sm:text-4xl font-black tracking-tight mb-2 text-navy">
 연봉 백분위표 <span className="text-primary">상위 1%~100%</span>
 </h1>
 <p className="text-[15px] leading-6 text-faint-blue font-medium sm:text-base">
 {unbroken(`상위 10%는 연봉 약 ${formatManwonKorean(salaryAtTop(10))}, 1%는 약 ${formatManwonKorean(salaryAtTop(1))}부터입니다. 국세청 ${year}년 귀속 통계로 셈했습니다.`)}
 </p>
 </div>
 </section>

 <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">

 <div className="space-y-4">
 <form onSubmit={handleCalculate} className="rounded-3xl border border-canvas-200 bg-white p-5">
 <label htmlFor="rank-top-percent" className="block text-sm font-bold text-navy">상위 몇 %의 연봉이 궁금한가요?</label>
 <div className="mt-2 flex gap-2">
 <div className="relative min-w-0 flex-1">
 <NumberInput
 id="rank-top-percent"
 inputMode="decimal"
 allowNegative={false}
 value={text}
 onValueChange={setText}
 maxLength={4}
 enterKeyHint="done"
 className="w-full rounded-2xl border bg-white py-3 pl-4 pr-10 text-right text-2xl font-black text-navy"
 />
 <span aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 font-bold text-muted-blue">%</span>
 </div>
 <button type="submit" disabled={!valid} className="rounded-2xl bg-electric px-5 font-black text-white disabled:opacity-50">얼마?</button>
 </div>
 <div role="group" aria-label="자주 찾는 비율" className="mt-3 grid grid-cols-6 gap-1.5">
 {QUICK.map((top) => (
 <button key={top} type="button" aria-pressed={typed === top} onClick={() => { setText(String(top)); setHops(hops + 1); }}
 className={`min-h-11 rounded-xl border text-sm font-bold ${typed === top ? "border-electric bg-electric text-white" : "border-canvas-200 bg-canvas text-navy hover:border-electric"}`}>
 {top}%
 </button>
 ))}
 </div>
 </form>

 {shown === null ? (
 // 고르거나 미는 동안 언덕에서 그 자리와 금액이 바로 움직인다. 한 사람이 1% 다.
 // 답은 휴대폰에서 언덕의 빈 오른쪽 위에 겹쳐 적는다 — 종전 표(222px)와 아래 단추의 자리 안에 들어가야 광고가 내려가지 않는다
 <div className="relative rounded-3xl border border-canvas-200 bg-white px-5 pb-4 pt-2 sm:grid sm:grid-cols-[minmax(0,1fr)_19rem] sm:grid-rows-[1fr_auto] sm:gap-x-6 sm:px-6 sm:py-3">
 <div className="pointer-events-none absolute right-5 top-3 text-right sm:static sm:self-center sm:text-left">
 {valid ? <>
 <p role="status" className="whitespace-nowrap text-2xl font-black leading-8 tracking-tight text-electric min-[360px]:text-[1.75rem] sm:text-4xl sm:leading-[3rem]"><Reels text={`약 ${formatManwonKorean(live)}`} /></p>
 <p className="text-[13px] leading-[1.125rem] text-muted-blue sm:text-base sm:leading-7">100명 중 <b className="text-navy">{rankOf100(typed) > 1 ? `앞의 ${rankOf100(typed)}명` : "맨 앞 1명"}</b>에 들려면</p>
 </> : <p className="text-sm text-muted-blue">0.1부터 99까지<br className="sm:hidden" /> 넣을 수 있어요.</p>}
 </div>
 <div className="-mx-3 sm:col-start-2 sm:row-span-2 sm:row-start-1 sm:mx-0 min-[440px]:max-sm:mx-auto min-[440px]:max-sm:max-w-[23rem]">
 <HillSlider label="연봉 막대" value={live} text={`상위 ${text}%, 연봉 약 ${formatManwonKorean(live)}`} onChange={(manwon) => setText(String(shareAt(manwon)))}>
 <PeopleHill side="right" tag="여기" manwon={live} topPercent={valid ? typed : 100} hop={hops} />
 </HillSlider>
 </div>
 <Link href="/fun/salary-rank" className={`mt-2 sm:col-start-1 sm:mb-3 sm:mt-0 ${mineLink}`}>내 연봉은 상위 몇 %인지 계산하기 →</Link>
 </div>
 ) : (
 <div>
 <div ref={summary} tabIndex={-1} className="scroll-mt-24 rounded-3xl bg-electric p-5 text-white sm:p-7">
 <p className="text-sm font-bold">{`상위 ${shown}%에 드는 연봉은`}</p>
 <p key={shown} className={`text-4xl font-black leading-tight tracking-tight sm:text-5xl ${FLIP}`}>{`약 ${formatManwonKorean(annual)}`}</p>
 <Stand key={`${shown} `} rank={rankOf100(shown)} top className="mt-2 max-w-md" />
 <p className="mt-2 text-sm leading-6">{`총급여로는 약 ${formatManwonKorean(grossAtTop(shown))}(비과세 식대 ${NON_TAXABLE_MEAL_MANWON}만원 제외), 근로자 ${peopleKorean(Math.round((filers * shown) / 100_000) * 1_000)}쯤이 이보다 많이 받습니다. 국세청 ${year}년 귀속으로 셈한 값입니다.`}</p>
 </div>

 {/* 결과 인접 광고 */}
 <InArticleAd />

 <div className="mt-8">
 <StatTable caption={`상위 ${shown}% 둘레의 연봉`} head={["상위", "연봉(식대 포함)", "총급여"]} rows={around(shown).map(row)} strongRow={around(shown).indexOf(shown)} />
 </div>
 <div className="mt-4 grid gap-3 sm:grid-cols-2">
 {page && <Link href={`/salary/${page * 10_000}`} className="flex min-h-12 items-center justify-center rounded-2xl border border-canvas-200 bg-white px-3 text-center text-sm font-bold text-electric hover:border-electric">{`연봉 ${formatManwonKorean(page)} 세후 월급 보기 →`}</Link>}
 <button type="button" onClick={() => setShown(null)} className="min-h-12 rounded-2xl border border-canvas-200 bg-white px-3 text-sm font-bold text-muted-blue hover:border-electric">다시 하기</button>
 </div>
 <ResultSharePanel
 className="mt-4"
 resultKey={JSON.stringify([text, shown])}
 resultIsCurrent={typed === shown}
 title={`상위 ${shown}% 연봉은 약 ${formatManwonKorean(annual)} · 머니샐러리`}
 description={`국세청 ${year}년 귀속 근로소득 통계로 셈한 값입니다.`}
 />
 <Link href="/fun/salary-rank" className={`mt-4 ${mineLink}`}>내 연봉은 상위 몇 %인지 계산하기 →</Link>
 </div>
 )}
 </div>
 </div>
 </main>
 );
}
