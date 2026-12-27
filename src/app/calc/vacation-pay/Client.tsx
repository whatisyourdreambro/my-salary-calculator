"use client";

import { useState, useMemo } from "react";
import { CalcResultAd } from "@/components/AdPlacement";
import AnswerHead from "@/components/calc/AnswerHead";
import WonField from "@/components/calc/WonField";
import { SplitBar } from "@/components/motion/Meter";
import { calcVacationPay } from "@/lib/vacationPay";

function fmt(n: number) { return Math.round(n).toLocaleString("ko-KR"); }
function parseInput(s: string): number { return Number(s.replace(/[^0-9]/g, "")) || 0; }

export default function VacationPayClient() {
  const [salaryFmt, setSalaryFmt] = useState("48,000,000");
  const [days, setDays] = useState("10");

  const salary = parseInput(salaryFmt);
  const numDays = Math.max(0, Number(days) || 0);

  // 1일 통상임금 = 연봉 ÷ 12 ÷ 209 × 8 (정본 computeOrdinaryWage), 세금·4대보험 = 정본 calcBonusNet.
  // 종전 연봉 ÷ 240·고정 세율은 실수령을 16~30% 과대 표시했다 (2026-10-05 감사 code7-01) — src/lib/vacationPay.ts
  const result = useMemo(() => calcVacationPay(salary, numDays), [salary, numDays]);

  const parts = [
    { label: "실수령", value: result.net, color: "var(--pay-net)" },
    { label: "소득세 추정", value: result.tax, color: "var(--pay-tax)" },
    { label: "4대보험", value: result.insurance, color: "var(--pay-pension)" },
  ];

  return (
    <div className="space-y-5 mb-10">
      <div className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-6 grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-6">
        <WonField id="vp-salary" label="연봉 (세전)" value={salaryFmt} onChange={setSalaryFmt} max={200_000_000} step={1_000_000} />
        {/* 반차(0.5일)도 받는다 — 종전 numeric 은 점을 버려 7.5 가 75일이 됐다 (2026-11-15 감사 calc-04-F06). 두 번째 점·음수는 NumberInput 이 거른다 */}
        <WonField id="vp-days" label="미사용 연차 일수" value={days} onChange={setDays} unit="일" plain max={25} step={0.5} strong />
      </div>

      <div className="rounded-2xl overflow-hidden" style={{ boxShadow: "0 8px 40px #0145F225" }}>
        <AnswerHead dense id="vp-net" label="연차수당 실수령" text={`${fmt(result.net)}원`} sub={`세전 ${fmt(result.grossPay)}원 (${numDays}일 × ${fmt(result.dailyWage)}원/일)`} />
        <div className="bg-white dark:bg-canvas-900 px-5 pb-4 pt-5 sm:px-6">
          <SplitBar pour className="h-3" parts={parts} />
          <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
            {parts.map(({ label, value, color }, i) => (
              <div key={label}>
                <dt className="flex items-center gap-1.5 whitespace-nowrap text-xs text-muted-blue"><i aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: color }} />{label}</dt>
                <dd className="font-black tabular-nums text-navy dark:text-canvas-50">{i > 0 && "−"}{fmt(value)}원</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* 결과 직하 광고 */}
      <CalcResultAd />
    </div>
  );
}
