"use client";

import { useState, useMemo } from "react";
import { CalcResultAd } from "@/components/AdPlacement";
import LiveAnswer from "@/components/calc/LiveAnswer";
import WonField from "@/components/calc/WonField";
import Meter from "@/components/motion/Meter";
import { calcJeonseLoans, cheapestEligible } from "@/lib/jeonseLoanProducts";

function fmt(n: number) { return Math.round(n).toLocaleString("ko-KR"); }
function parseInput(s: string): number { return Number(s.replace(/[^0-9]/g, "")) || 0; }

// 상품 조건(소득 요건·보증금 비율·호당 한도·금리 하한)은 src/lib/jeonseLoanProducts.ts — 주택도시기금 상품 안내 2026-10-05 확인.
// 종전에는 네 상품 모두 min(보증금 x 80%, 연소득 x 4) 라 기본값에서 버팀목·청년도 2.4억이 나왔다 (감사 code3-03).

export default function JeonseLoanClient() {
  const [depositFmt, setDepositFmt] = useState("300,000,000");
  const [salaryFmt, setSalaryFmt] = useState("60,000,000");

  const deposit = parseInput(depositFmt);
  const salary = parseInput(salaryFmt);

  const results = useMemo(() => calcJeonseLoans(deposit, salary), [deposit, salary]);
  const cheapest = cheapestEligible(results);

  const dearest = Math.max(...results.map((r) => (r.eligible ? r.monthlyInterest : 0)), 1);

  return (
    <div className="space-y-5 mb-10">
      <div className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-6 grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-6">
        <WonField id="jl-deposit" label="전세보증금" value={depositFmt} onChange={setDepositFmt} max={1_000_000_000} step={10_000_000} strong />
        <WonField id="jl-salary" label="합산 연소득" value={salaryFmt} onChange={setSalaryFmt} max={200_000_000} step={1_000_000} />
      </div>

      {/* 막대는 한 달 이자 — 짧을수록 싸다 */}
      <LiveAnswer to="jl-first" label={cheapest ? `${cheapest.name} 월 이자` : "월 이자"} text={cheapest ? `${fmt(cheapest.monthlyInterest)}원` : "대상 없음"} />
      <div id="jl-first" className="grid scroll-mt-40 grid-cols-1 gap-3 md:grid-cols-2">
        {results.map((r) => {
          const isBest = cheapest !== null && r.name === cheapest.name;
          const quiet = isBest ? "text-white/90" : "text-muted-foreground";
          return (
            <div key={r.name} className={`rounded-2xl border p-4 transition-colors ${isBest ? "border-electric bg-electric text-white shadow-lg" : "border-border bg-card text-foreground"}`}>
              <div className="flex items-center justify-between gap-3">
                <p className={`text-[13px] font-black ${quiet}`}>{r.name}</p>
                {isBest && <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-black text-electric" data-ms-enter="pop">최저 금리</span>}
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <p className="text-2xl font-black tabular-nums">{r.eligible ? `${fmt(r.limit)}원` : "대상 아님"}</p>
                <p className={`text-xs font-bold ${quiet}`}>
                  {r.eligible
                    ? `${r.rateIsFloor ? "최저" : "금리"} 연 ${r.rate.toFixed(1)}%`
                    : `${r.incomeLimit % 10_000_000 === 0 ? `${r.incomeLimit / 10_000_000}천만` : `${fmt(r.incomeLimit / 10_000)}만`} 초과`}
                </p>
              </div>
              <Meter value={r.eligible ? r.monthlyInterest / dearest : 0} color={isBest ? "#fff" : "var(--pay-tax)"} className={`my-2 ${isBest ? "!bg-white/25" : ""}`} />
              <p className={`flex justify-between gap-3 text-xs ${quiet}`}>
                <span>월 이자 <b>{r.eligible ? `${fmt(r.monthlyInterest)}원` : "—"}</b></span>
                <span>연 이자 <b>{r.eligible ? `${fmt(r.annualInterest)}원` : "—"}</b></span>
              </p>
            </div>
          );
        })}
      </div>

      {/* 결과 직하 광고 */}
      <CalcResultAd />
    </div>
  );
}
