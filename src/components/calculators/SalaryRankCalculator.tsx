"use client";

// /fun/salary-rank — 연봉을 국세청 통계와 견줘 '상위 몇 %' 를 바로 보여 준다.
// 2026-12-26: 출처 없는 자체 참고표(나이대별 여섯 칸)와 2초 기다리는 화면을 없앴다. 숫자는 src/data/officialWageStats.ts 한 곳에서 온다.
// 결과 인접 광고는 종전처럼 단추를 누른 뒤에만, 결과 카드 바로 아래에 나온다. 그 위의 높이는 종전보다 커지면 안 된다.
import { useEffect, useRef, useState, type FormEvent } from "react";
import { RefreshCw, Share2 } from "lucide-react";
import Link from "@/components/AppLink";
import ResultSharePanel from "@/components/ResultSharePanel";
import { InArticleAd } from "@/components/AdPlacement";
import NumberInput from "@/components/NumberInput";
import { PEER_AGES } from "@/data/officialWageCurve.generated";
import { NON_TAXABLE_MEAL_MANWON, OFFICIAL_WAGE_STATS, grossTopPercent, salaryTopPercent, topPercentLabel } from "@/data/officialWageStats";
import { focusCalculationResult } from "@/lib/calculationResultFocus";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { peerPositionText, peopleAboveText, salaryPageAmount, typedManwon, versus } from "@/lib/salaryRankText";

const { year, meanManwon, medianManwon } = OFFICIAL_WAGE_STATS;
const QUICK_AMOUNTS = [3_000, 4_000, 5_000, 6_000, 8_000, 10_000];
const TABLE_AMOUNTS = [3_000, 4_000, 5_000, 6_000, 7_000, 8_000, 10_000, 15_000];
/** 결과가 나온 뒤에는 내 연봉의 둘레를 보여 준다 */
const around = (annual: number) => {
  const step = annual >= 10_000 ? 1_000 : 500;
  return [-2, -1, 0, 1, 2].map((n) => annual + n * step).filter((amount) => amount > 0);
};

export default function SalaryRankCalculator() {
  const [salary, setSalary] = useState("");
  const [meal, setMeal] = useState(true);
  const [age, setAge] = useState<number | null>(null);
  const [result, setResult] = useState<{ annual: number; meal: boolean } | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const annual = typedManwon(salary);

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
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2 lg:grid-rows-[auto_1fr]">
        <form onSubmit={calculate} className="rounded-3xl border border-canvas-200 bg-white p-5 sm:p-7">
          <label htmlFor="salary-rank-annual" className="block text-sm font-bold text-navy">세전 연봉</label>
          <div className="relative mt-2">
            <NumberInput
              id="salary-rank-annual"
              inputMode="numeric"
              value={salary}
              onValueChange={setSalary}
              maxLength={13}
              placeholder="예: 5,000"
              className="w-full rounded-2xl border bg-white py-4 pl-4 pr-16 text-right text-3xl font-black tracking-tight text-navy"
            />
            <span aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-base font-bold text-muted-blue">만원</span>
          </div>
          {/* 1억원부터, 또는 원 단위로 적었을 때 읽기 쉬운 금액을 보여 준다 */}
          {(annual >= 10_000 || annual !== Number(salary)) && <p role="status" className="mt-1 text-right text-sm font-bold text-electric">{formatManwonKorean(annual)}</p>}
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {QUICK_AMOUNTS.map((amount) => (
              <button key={amount} type="button" onClick={() => setSalary(String(amount))} className="min-h-11 rounded-xl border border-canvas-200 bg-canvas text-sm font-bold text-navy hover:border-electric">
                {amount >= 10_000 ? "1억" : amount.toLocaleString("ko-KR")}
              </button>
            ))}
          </div>
          <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-2 text-sm text-muted-blue">
            <input type="checkbox" checked={meal} onChange={(event) => setMeal(event.target.checked)} className="h-5 w-5" />
            비과세 식대(월 20만원)가 들어 있어요
          </label>
          <div id="salary-rank-age-label" className="mt-3 text-sm font-bold text-navy">나이대 <span className="font-medium text-muted-blue">(고르면 또래와도 견줍니다)</span></div>
          <div role="group" aria-labelledby="salary-rank-age-label" className="mt-2 grid grid-cols-4 gap-1.5">
            {PEER_AGES.map(([label], index) => (
              <button
                key={label}
                type="button"
                aria-pressed={age === index}
                onClick={() => setAge(age === index ? null : index)}
                className={`min-h-11 rounded-xl border text-xs font-bold min-[360px]:text-[13px] ${index >= 8 ? "col-span-2" : ""} ${age === index ? "border-electric bg-electric text-white" : "border-canvas-200 bg-white text-muted-blue hover:border-electric"}`}
              >
                {label}
              </button>
            ))}
          </div>
          <button type="submit" disabled={annual <= 0} className="mt-5 w-full rounded-2xl bg-electric py-4 text-lg font-black text-white disabled:opacity-50">
            상위 몇 %인지 보기
          </button>
        </form>

        {/* 광고를 감싼 칸 — 투명도·이동 효과를 두지 않는다 */}
        <div className={result ? "lg:col-start-2 lg:row-span-2 lg:row-start-1" : "hidden"}>
          <section aria-label="계산 결과">
            {result && (
              <>
                {/* 결과 카드 — 저장·공유 이미지로도 쓴다 */}
                <div ref={cardRef} tabIndex={-1} data-share-color-scope className="scroll-mt-24 rounded-3xl bg-electric p-5 text-white sm:p-7">
                  <p className="text-xs font-bold text-white/80">국세청 {year}년 귀속 근로소득 통계</p>
                  <p className="mt-3 text-base font-bold">{`연봉 ${formatManwonKorean(result.annual)}은`}</p>
                  <p className="text-5xl font-black leading-tight tracking-tight sm:text-6xl">{headline}</p>
                  <div aria-hidden="true" className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/25">
                    <div data-ms-bar="" className="h-full rounded-full bg-white" style={{ width: `${Math.max(1, 100 - top)}%` }} />
                  </div>
                  <p className="mt-3 text-sm font-medium leading-6">{`${peopleAboveText(top)} 총급여 ${formatManwonKorean(gross)}${result.meal ? `(식대 ${NON_TAXABLE_MEAL_MANWON}만원을 뺀 금액)` : ""}으로 견줬습니다.`}</p>
                  <dl className="mt-4 border-t border-white/25 text-sm">
                    {rows.map(([label, value, note]) => (
                      <div key={label} className="flex items-baseline justify-between gap-3 border-b border-white/15 py-2">
                        <dt className="font-medium">{label}<span className="block text-[11px] text-white/80">{note}</span></dt>
                        <dd className="shrink-0 font-black">{value}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-3 text-[11px] text-white/80">머니샐러리 moneysalary.com</p>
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
          <table className="mt-3 w-full text-sm">
            <caption className="sr-only">{`연봉별 상위 비율(국세청 ${year}년 귀속, 비과세 식대 월 20만원 포함)`}</caption>
            <thead><tr><th scope="col" className="px-3 py-2">세전 연봉</th><th scope="col" className="px-3 py-2 text-right">상위</th></tr></thead>
            <tbody>
              {(result ? around(result.annual) : TABLE_AMOUNTS).map((amount) => (
                <tr key={amount} className={amount === result?.annual ? "bg-electric-5" : undefined}>
                  <th scope="row" className="bg-transparent px-3 py-2 font-medium text-navy">{formatManwonKorean(amount)}</th>
                  <td className="px-3 py-2 text-right font-black text-electric">{topPercentLabel(result && !result.meal ? grossTopPercent(amount) : salaryTopPercent(amount))}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs leading-5 text-muted-blue">{`국세청 ${year}년 귀속 통계로 셈했습니다. ${result && !result.meal ? "식대 없이 모두 과세되는 연봉으로 봤습니다." : "연봉에 비과세 식대 월 20만원이 들어 있다고 봤습니다."}`}</p>
        </section>
      </div>
    </div>
  );
}
