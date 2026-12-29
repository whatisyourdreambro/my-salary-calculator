"use client";

// /fun/salary-rank — 연봉을 국세청 통계와 견줘 '상위 몇 %' 를 바로 보여 준다.
// 2026-12-26: 출처 없는 자체 참고표(나이대별 여섯 칸)와 2초 기다리는 화면을 없앴다. 숫자는 src/data/officialWageStats.ts 한 곳에서 온다.
// 2026-12-27: 치거나 미는 동안 100명의 언덕에서 내 자리가 바로 움직인다. 단추를 누르면 또래·평균과 견준 결과 카드가 나온다.
//   처음에는 4,000만원을 예시로 넣어 두고 '예시'라고 적는다 — 빈 칸과 눌리지 않는 단추로 시작하지 않는다.
// 결과 인접 광고는 종전처럼 단추를 누른 뒤에만, 결과 카드 바로 아래에 나온다. 그 위의 높이는 종전보다 커지면 안 된다.
import { useEffect, useRef, useState, type FormEvent } from "react";
import { RefreshCw, Share2 } from "lucide-react";
import Link from "@/components/AppLink";
import ResultSharePanel from "@/components/ResultSharePanel";
import { InArticleAd } from "@/components/AdPlacement";
import Reels from "@/components/motion/Reels";
import Chevron from "@/components/calc/Chevron";
import NumberInput from "@/components/NumberInput";
import HillSlider from "@/components/stats/HillSlider";
import PeopleHill from "@/components/stats/PeopleHill";
import RowBar, { BARS } from "@/components/stats/RowBar";
import Stand, { FLIP } from "@/components/stats/Stand";
import { PEER_AGES } from "@/data/officialWageCurve.generated";
import { NON_TAXABLE_MEAL_MANWON, OFFICIAL_WAGE_STATS, grossTopPercent, salaryTopPercent, topPercentLabel } from "@/data/officialWageStats";
import { focusCalculationResult } from "@/lib/calculationResultFocus";
import { rankOf100 } from "@/lib/crowd";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { readMoney } from "@/lib/parseMoney";
import { peerPositionText, peopleAboveText, salaryPageAmount, typedManwon, versus } from "@/lib/salaryRankText";
import "../stats/looks.css";

const { year, meanManwon, medianManwon } = OFFICIAL_WAGE_STATS;
const EXAMPLE = "4000";
const QUICK_AMOUNTS = [3_000, 4_000, 5_000, 6_000, 8_000, 10_000];
const TABLE_AMOUNTS = [3_000, 4_000, 5_000, 6_000, 7_000, 8_000, 10_000, 15_000];
/** "5천"·"1억2천" 처럼 글로 적은 금액을 만원으로 */
const inManwon = (text: string) => {
  const won = readMoney(text);
  return won === null ? null : String(Math.round(won / 10_000));
};
/** 100명 가운데 몇 번째 자리인지 */
const seatText = (rank: number) => (rank > 1 ? `앞에서 ${rank}번째쯤` : "맨 앞자리");
/** 내가 자리에 앉으면 작은 불꽃 한 번 — 광고 가까이에서는 뿌리지 않는다(burst.ts) */
const cheer = (me: Element) => { void import("@/lib/motion/burst").then(({ burst, ON_BLUE }) => burst(me, 46, 8, ON_BLUE), () => {}); };
/** 결과가 나온 뒤에는 내 연봉의 둘레를 보여 준다 */
const around = (annual: number) => {
  const step = annual >= 10_000 ? 1_000 : 500;
  return [-2, -1, 0, 1, 2].map((n) => annual + n * step).filter((amount) => amount > 0);
};

export default function SalaryRankCalculator() {
  const [salary, setSalary] = useState(EXAMPLE);
  const [touched, setTouched] = useState(false);
  /** 단추로 금액을 고를 때마다 언덕의 "나"가 한 번 뛴다 */
  const [hops, setHops] = useState(0);
  const [meal, setMeal] = useState(true);
  const [age, setAge] = useState<number | null>(null);
  const [result, setResult] = useState<{ annual: number; meal: boolean } | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const annual = typedManwon(salary);
  const change = (next: string) => { setSalary(next); setTouched(true); };
  /** 지금 칸에 적힌 연봉의 자리 — 단추를 누르기 전에 언덕이 보여 준다 */
  const here = annual > 0 ? grossTopPercent(Math.max(0, annual - (meal ? NON_TAXABLE_MEAL_MANWON : 0))) : 100;
  const hereText = annual > 0 ? `상위 ${topPercentLabel(here)}` : "";

  // 계산한 뒤에만 결과로 초점을 옮긴다(처음 열 때는 움직이지 않는다)
  useEffect(() => { if (result) focusCalculationResult(cardRef.current); }, [result]);

  const calculate = (event: FormEvent) => {
    event.preventDefault();
    if (annual > 0) setResult({ annual, meal });
  };

  const gross = result ? Math.max(0, result.annual - (result.meal ? NON_TAXABLE_MEAL_MANWON : 0)) : 0;
  const top = grossTopPercent(gross);
  const headline = `상위 ${topPercentLabel(top)}`;
  const peer = age === null ? null : PEER_AGES[age];
  const monthly = Math.round(gross / 12);
  const pageAmount = result && salaryPageAmount(result.annual);
  const rows: [label: string, value: string, note: string][] = result ? [
    [`전체 평균 ${formatManwonKorean(meanManwon)}`, versus(gross, meanManwon), "국세청 연간 총급여"],
    ...(peer ? ([
      [`${peer[2]} 평균 ${formatManwonKorean(peer[3])}`, versus(gross, peer[3]), "국세청 연간 총급여"],
      [`${peer[1]} 중위 월 ${formatManwonKorean(peer[5])}`, versus(monthly, peer[5]), "국가데이터처 2024년 12월"],
      [`${peer[1]} 안에서 내 위치`, peerPositionText(peer[6], gross / 12), `${result.meal ? "식대를 뺀 " : ""}내 월급 ${formatManwonKorean(monthly)}으로 셈`],
    ] satisfies [string, string, string][]) : ([
      [`한가운데(중위) 약 ${formatManwonKorean(medianManwon)}`, versus(gross, medianManwon), "상위 50% 자리, 셈한 값"],
    ] satisfies [string, string, string][])),
  ] : [];

  const captureCard = async (): Promise<HTMLCanvasElement | null> => {
    if (!cardRef.current) return null;
    const { default: html2canvas } = await import("@/lib/captureElement");
    return html2canvas(cardRef.current, { backgroundColor: null, scale: 2 });
  };

  const handleSave = async () => {
    try {
      const canvas = await captureCard();
      if (!canvas) return;
      const link = document.createElement("a");
      link.download = "moneysalary-salary-rank.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch (error) {
      console.error("Saving the rank card failed", error);
    }
  };

  const getShareImage = async (): Promise<Blob | null> => {
    const canvas = await captureCard().catch(() => null);
    return canvas ? new Promise((resolve) => canvas.toBlob(resolve, "image/png")) : null;
  };

  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2 wage-grid-rows-auto-1fr">
        {/* 언덕이 768px 부터는 칸 옆에, 1024px 부터는 답 옆에 선다(looks.css .wage-wide) */}
        <form onSubmit={calculate} className="wage-wide rounded-3xl border border-canvas-200 bg-white p-5 md:p-7">
          <div className="flex items-center justify-between gap-2 text-sm leading-5">
            <label htmlFor="salary-rank-annual" className="font-bold text-navy">세전 연봉</label>
            {/* 처음에는 예시임을, 1억원부터(또는 원 단위로 적으면) 읽기 쉬운 금액을 적는다 — 자리가 늘지 않게 이름표 줄의 끝에 */}
            {!touched ? <span className="rounded-full bg-accent px-2 text-xs font-bold leading-5 text-accent-foreground">예시</span>
              : (annual >= 10_000 || annual !== Number(salary)) && <span role="status" className="font-bold text-electric">{annual > 0 && formatManwonKorean(annual)}</span>}
          </div>
          <div className="relative mt-1.5">
            <NumberInput
              id="salary-rank-annual"
              inputMode="numeric"
              value={salary}
              onValueChange={change}
              readText={inManwon}
              maxLength={13}
              enterKeyHint="done"
              placeholder="예: 5,000"
              className="w-full rounded-2xl border bg-white py-3 pl-4 pr-16 text-right text-3xl font-black tracking-tight text-navy"
            />
            <span aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-base font-bold text-muted-blue">만원</span>
          </div>

          {/* 치거나 미는 동안 바로 답한다. 한 사람이 1% 다 */}
          <div className="ms-big-wrap mt-3 flex min-h-[2.5rem] items-end justify-between gap-3">
            {annual > 0 ? <>
              <p role="status" className="whitespace-nowrap text-[1.75rem] font-black leading-10 tracking-tight text-electric"><Reels text={hereText} /></p>
              <p className="pb-1 text-right text-[13px] leading-[1.125rem] text-muted-blue"><span className="hidden min-[360px]:inline">직장인 </span>100명 가운데<br /><b className="text-navy">{seatText(rankOf100(here))}</b></p>
            </> : <p className="pb-2 text-sm text-muted-blue">연봉을 넣으면 100명 가운데 내 자리가 보여요.</p>}
          </div>
          <div className="wage-hill">
            <HillSlider label="연봉 막대" value={annual} text={`연봉 ${formatManwonKorean(annual)}, ${hereText}`} onChange={(manwon) => change(String(manwon))}>
              <PeopleHill manwon={annual} topPercent={here} hop={hops} />
            </HillSlider>
          </div>
          <p className="hidden text-center text-xs leading-[1.125rem] text-muted-blue min-[360px]:block">한 사람이 1%, 파란 쪽은 나보다 적게 받아요</p>

          <div className="mt-3 sm:max-lg:grid wage-grid-cols-2 sm:max-lg:gap-2">
          <div role="group" aria-label="자주 찾는 연봉(만원)" className="grid grid-cols-3 gap-1.5 wage-min-360px-grid-cols-6">
            {QUICK_AMOUNTS.map((amount) => (
              <button key={amount} type="button" aria-pressed={annual === amount} onClick={() => { change(String(amount)); setHops(hops + 1); }}
                className={`min-h-11 rounded-xl border text-[13px] font-bold tabular-nums sm:max-lg:min-h-12 lg:text-sm ${annual === amount ? "border-electric bg-electric text-white" : "border-canvas-200 bg-canvas text-navy hover:border-electric"}`}>
                {amount >= 10_000 ? "1억" : amount.toLocaleString("ko-KR")}
              </button>
            ))}
          </div>
          <div className="ms-big-one mt-2 grid wage-grid-cols-1-2fr-1fr gap-1.5 sm:max-lg:mt-0">
            <div className="relative">
              <label htmlFor="salary-rank-age" className="sr-only">나이대(고르면 또래와도 견줍니다)</label>
              <select id="salary-rank-age" value={age ?? ""} onChange={(event) => setAge(event.target.value === "" ? null : Number(event.target.value))}
                className="h-12 w-full appearance-none rounded-xl border border-canvas-200 bg-white pl-3 pr-8 text-base font-bold text-navy">
                <option value="">나이대 고르기</option>
                {PEER_AGES.map(([label], index) => <option key={label} value={index}>{label}</option>)}
              </select>
              <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-muted-blue"><Chevron /></span>
            </div>
            <label className="ms-big-free flex h-12 cursor-pointer items-center gap-2 rounded-xl border border-canvas-200 bg-white px-2.5 min-[360px]:px-3">
              <input type="checkbox" checked={meal} onChange={(event) => setMeal(event.target.checked)} className="h-5 w-5 shrink-0" />
              <span className="text-[13px] font-bold leading-4 text-navy">식대 포함<span className="block text-xs font-medium text-muted-blue"><span className="sr-only">비과세 식대 </span>월 20만원</span></span>
            </label>
          </div>
          </div>
          <button type="submit" disabled={annual <= 0} className="mt-3 min-h-14 w-full rounded-2xl bg-electric px-2 text-lg font-black text-white disabled:opacity-50">
            {result && (annual !== result.annual || meal !== result.meal) ? "바뀐 연봉으로 다시 보기" : "내 연봉 성적표 보기"}
          </button>
        </form>

        {/* 광고를 감싼 칸 — 투명도·이동 효과를 두지 않는다 */}
        <div className={result ? "lg:col-start-2 lg:row-span-2 lg:row-start-1" : "hidden"}>
          <section aria-label="계산 결과">
            {result && (
              <>
                {/* 결과 카드 — 저장·공유 이미지로도 쓴다 */}
                <div ref={cardRef} tabIndex={-1} data-share-color-scope className="scroll-mt-24 rounded-3xl bg-electric p-5 text-white sm:p-7">
                  <p className="flex items-baseline justify-between gap-2 whitespace-nowrap text-[11px] font-bold leading-4 text-white/80">국세청 {year}년 귀속 근로소득 통계<span className="font-medium">moneysalary.com</span></p>
                  <p className="mt-2 text-base font-bold">{`연봉 ${formatManwonKorean(result.annual)}은`}</p>
                  {/* 답이 바뀔 때마다 판이 넘어가고, 관람석이 아랫줄부터 찬 뒤 마지막에 내가 앉는다 */}
                  <p key={headline} className={`text-5xl font-black leading-tight tracking-tight sm:text-6xl ${FLIP}`}>{headline}</p>
                  <Stand key={`${headline}${result.annual}`} rank={rankOf100(top)} onSeated={cheer} className="mt-2 max-w-[22rem]" />
                  <p className="mt-2 text-sm font-medium leading-6">{`${peopleAboveText(top)} 총급여 ${formatManwonKorean(gross)}${result.meal ? `(식대 ${NON_TAXABLE_MEAL_MANWON}만원을 뺀 금액)` : ""}으로 견줬습니다.`}</p>
                  <dl className="mt-3 border-t border-white/25 text-sm">
                    {rows.map(([label, value, note]) => (
                      <div key={label} className="flex items-baseline justify-between gap-3 border-b border-white/15 py-1.5 last:border-b-0 last:pb-0">
                        <dt className="font-medium">{label}<span className="block text-[11px] text-white/80">{note}</span></dt>
                        <dd className="shrink-0 font-black">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                {/* 결과 인접 광고 */}
                <div className="mt-4">
                  <InArticleAd />
                </div>

                {/* 액션 버튼 — mt-8: 위 결과 인접 광고의 바깥 여백(24px)과 병합돼 광고 아래 32px(2026-10-05 운영자 승인 #5, 광고 아래만) */}
                <div className="mt-8 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setResult(null)}
                    className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl border border-canvas-200 bg-white font-bold text-muted-blue hover:border-electric"
                  >
                    <RefreshCw className="h-4 w-4" aria-hidden="true" /> 다시 하기
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-electric font-bold text-white hover:opacity-90"
                  >
                    <Share2 className="h-4 w-4" aria-hidden="true" /> 카드 저장
                  </button>
                </div>
                {pageAmount && (
                  <Link
                    href={`/salary/${pageAmount * 10_000}`}
                    className="mt-3 flex min-h-12 items-center justify-center rounded-2xl border border-canvas-200 bg-white px-3 text-center text-sm font-bold text-electric hover:border-electric"
                  >
                    {`연봉 ${formatManwonKorean(pageAmount)} 세후 월급 보기 →`}
                  </Link>
                )}
                <ResultSharePanel
                  className="mt-3"
                  resultKey={JSON.stringify([salary, meal, age, result])}
                  resultIsCurrent={annual === result.annual && meal === result.meal}
                  title={`내 연봉은 ${headline} · 머니샐러리`}
                  description={`국세청 ${year}년 귀속 근로소득 통계와 견준 위치입니다.`}
                  getShareImage={getShareImage}
                />
              </>
            )}
          </section>
        </div>

        <section aria-labelledby="salary-rank-quick-title" className={`rounded-3xl border border-canvas-200 bg-white p-5 sm:p-7 ${result ? "lg:col-start-1 lg:row-start-2" : ""}`}>
          <h2 id="salary-rank-quick-title" className="text-lg font-black text-navy">{result ? "조금 오르거나 내리면" : "연봉별로 상위 몇 %일까"}</h2>
          <div className={`mt-3 ${BARS}`}>
          <table className="w-full text-sm">
            <caption className="sr-only">{`연봉별 상위 비율(국세청 ${year}년 귀속, 비과세 식대 월 20만원 포함)`}</caption>
            <thead><tr><th scope="col" className="px-3 py-2">세전 연봉</th><th scope="col" className="px-3 py-2 text-right">상위</th></tr></thead>
            <tbody>
              {(result ? around(result.annual) : TABLE_AMOUNTS).map((amount) => {
                const share = result && !result.meal ? grossTopPercent(amount) : salaryTopPercent(amount);
                return (
                  <tr key={amount} data-ms-quiet="" className={amount === result?.annual ? "bg-electric-5" : undefined}>
                    <th scope="row" className="bg-transparent px-3 py-2 font-medium text-navy"><RowBar value={1 - share / 100} />{formatManwonKorean(amount)}</th>
                    <td className="px-3 py-2 text-right font-black text-electric">{topPercentLabel(share)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
          <p className="mt-3 text-xs leading-5 text-muted-blue">{`국세청 ${year}년 귀속 통계로 셈했습니다. ${result && !result.meal ? "식대 없이 모두 과세되는 연봉으로 봤습니다." : "연봉에 비과세 식대 월 20만원이 들어 있다고 봤습니다."}`}</p>
        </section>
      </div>
    </div>
  );
}
