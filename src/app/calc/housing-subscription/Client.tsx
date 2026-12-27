"use client";

import { useState, useMemo } from "react";
import { CalcResultAd } from "@/components/AdPlacement";
import AnswerHead from "@/components/calc/AnswerHead";
import Slider from "@/components/calc/Slider";
import Meter from "@/components/motion/Meter";
import { calcHousingSubscriptionSaving } from "@/lib/housingSubscriptionSaving";

function fmt(n: number) { return Math.round(n).toLocaleString("ko-KR"); }

export default function HousingSubscriptionClient() {
  const [monthly, setMonthly] = useState(250_000);
  const [salary, setSalary] = useState(50_000_000);

  // 절세액 = 연말정산 정본 엔진의 결정세액 차이 + 지방소득세 (1인 가구 근로자 가정) — src/lib/housingSubscriptionSaving.ts.
  // 종전 '공제액 x 총급여로 고른 한계세율' 은 1.45~5배 과대였다 (2026-10-05 감사 code2-01).
  const result = useMemo(() => calcHousingSubscriptionSaving(monthly, salary), [monthly, salary]);

  return (
    <div className="space-y-5 mb-10">
      <div className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-6 space-y-4">
        <div>
          <p className="flex items-baseline justify-between gap-3 text-[13px] font-bold text-muted-blue">월 납입액<b className="text-2xl font-black tabular-nums text-electric">{fmt(monthly)}원</b></p>
          <Slider label="월 납입액" value={monthly} min={50_000} max={500_000} step={10_000} text={`${fmt(monthly)}원`} onChange={setMonthly} />
          <p className="flex flex-wrap justify-between gap-x-3 text-xs text-muted-blue"><span>연 {fmt(result.yearlyContribution)}원</span>{result.maxedOut ? <b className="text-emerald-700 dark:text-emerald-400">✓ 공제 한도 최대치 (월 25만원)</b> : <span>월 25만원까지 공제됩니다</span>}</p>
        </div>
        <div>
          <p className="flex items-baseline justify-between gap-3 text-[13px] font-bold text-muted-blue">총급여<b className="text-lg font-black tabular-nums text-navy dark:text-canvas-50">{fmt(salary)}원</b></p>
          <Slider label="총급여" value={salary} min={20_000_000} max={150_000_000} step={5_000_000} text={`${fmt(salary)}원`} onChange={setSalary} />
          {!result.eligibleForDeduction && (
            <p className="text-xs text-rose-600 font-bold">
              ⚠ 총급여 7천만원 초과 — 청약저축 소득공제 대상 아님
            </p>
          )}
        </div>
      </div>

      <div className="rounded-2xl overflow-hidden" style={{ boxShadow: "0 8px 40px #0145F225" }}>
        <AnswerHead id="hs-saving" label="예상 절세 효과 (연간)" live="한 해 절세" tone={result.eligibleForDeduction ? "green" : "gray"} text={`${fmt(result.taxSaving)}원`} sub={`${fmt(result.deduction)}원 공제 · 지방세 포함`} />
        <dl className="bg-white dark:bg-canvas-900 px-5 py-4 grid grid-cols-3 gap-2 text-sm sm:px-6">
          {([["연 납입", result.yearlyContribution], ["공제 인정", result.annualPayment], ["소득공제", result.deduction]] as const).map(([label, value], i) => (
            <div key={label}>
              <dt className="text-xs text-muted-blue">{label}</dt>
              <dd className={`whitespace-nowrap font-black tabular-nums ${i === 2 ? "text-emerald-700 dark:text-emerald-400" : "text-navy dark:text-canvas-50"}`}>{fmt(value)}원<Meter value={result.yearlyContribution > 0 ? value / result.yearlyContribution : 0} color={i === 2 ? "#047857" : undefined} className="mt-1 !h-1.5" /></dd>
            </div>
          ))}
        </dl>
      </div>

      {/* 결과 직하 광고 */}
      <CalcResultAd />
    </div>
  );
}
