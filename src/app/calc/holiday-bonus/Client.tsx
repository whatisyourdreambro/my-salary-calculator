"use client";

import { useState, useMemo } from "react";
import { CalcResultAd } from "@/components/AdPlacement";
import AnswerHead from "@/components/calc/AnswerHead";
import WonField from "@/components/calc/WonField";
import { SplitBar } from "@/components/motion/Meter";
import { calcBonusNet } from "@/lib/bonusTaxCalc";

function fmt(n: number) {
  return Math.round(n).toLocaleString("ko-KR");
}
function parseInput(s: string): number {
  return Number(s.replace(/[^0-9]/g, "")) || 0;
}

export default function HolidayBonusClient() {
  const [salaryFmt, setSalaryFmt] = useState("48,000,000");
  const [bonusFmt, setBonusFmt] = useState("1,000,000");

  const salary = parseInput(salaryFmt);
  const bonus = parseInput(bonusFmt);

  // 성과급 계산기 23종 공통 엔진 — 소득세 = 연간 결정세액(연봉 + 상여) − 연간 결정세액(연봉).
  // 2026-09-25 A18: 종전 인라인 '산출세액 차이 × 0.7(세액공제 30% 가정)'·하드코딩 요율 대체.
  const result = useMemo(() => {
    const r = calcBonusNet(salary, bonus);
    const insurance = r.pensionDelta + r.healthDelta + r.empInsDelta;
    const rate = bonus > 0 ? (r.totalDeductions / bonus) * 100 : 0;
    return {
      net: r.net,
      totalDeduction: r.totalDeductions,
      rate,
      incomeTax: r.incomeTaxDelta,
      localTax: r.localTaxDelta,
      insurance,
    };
  }, [salary, bonus]);

  const parts = [
    { label: "실수령", value: result.net, color: "var(--pay-net)" },
    { label: "소득세", value: result.incomeTax, color: "var(--pay-tax)" },
    { label: "지방소득세", value: result.localTax, color: "var(--pay-work)" },
    { label: "4대보험 (국민연금·건강·고용)", value: result.insurance, color: "var(--pay-pension)" },
  ];

  return (
    <div className="space-y-5 mb-10">
      <div className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-6 grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-6">
        <WonField id="salary" label="연봉 (세전)" value={salaryFmt} onChange={setSalaryFmt} max={200_000_000} step={1_000_000} />
        <WonField id="bonus" label="명절 상여금 (세전)" value={bonusFmt} onChange={setBonusFmt} max={5_000_000} step={100_000} strong />
      </div>

      <div className="rounded-2xl overflow-hidden" style={{ boxShadow: "0 8px 40px #0145F225" }}>
        <AnswerHead id="holiday-net" label="명절 상여 실수령" text={`${fmt(result.net)}원`} sub={`세전 ${fmt(bonus)}원 → 공제 −${fmt(result.totalDeduction)}원 (${result.rate.toFixed(1)}%)`} />
        <div className="bg-white dark:bg-canvas-900 px-5 pb-4 pt-5 sm:px-6 !pb-2">
          <SplitBar pour className="h-3" parts={parts} />
          <dl className="mt-2 divide-y divide-border">
            {parts.slice(1).map(({ label, value, color }) => (
              <div key={label} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <dt className="flex items-center gap-2 font-medium text-muted-blue dark:text-canvas-300"><i aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full" style={{ background: color }} />{label}</dt>
                <dd className="whitespace-nowrap font-black tabular-nums text-navy dark:text-canvas-50">−{fmt(value)}원</dd>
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

