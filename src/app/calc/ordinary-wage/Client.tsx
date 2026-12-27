"use client";

import { useState, useMemo } from "react";
import { CalcResultAd } from "@/components/AdPlacement";
import { computeOrdinaryWage } from "@/lib/ordinaryWage";
import AnswerHead from "@/components/calc/AnswerHead";
import WonField from "@/components/calc/WonField";
import Meter from "@/components/motion/Meter";

function fmt(n: number) { return Math.round(n).toLocaleString("ko-KR"); }
function parseInput(s: string): number { return Number(s.replace(/[^0-9]/g, "")) || 0; }

const FIELDS = [
  { id: "ow-base", key: "base", label: "월 기본급", max: 10_000_000 },
  { id: "ow-allow", key: "allow", label: "월 고정수당 (식대·직책 등 정기·일률분)", max: 2_000_000 },
  { id: "ow-bonus", key: "bonus", label: "연간 정기상여 총액 (재직조건부 포함)", max: 30_000_000 },
] as const;

export default function OrdinaryWageClient() {
  const [vals, setVals] = useState<Record<string, string>>({
    base: "3,000,000",
    allow: "200,000",
    bonus: "2,400,000",
  });

  const r = useMemo(
    () =>
      computeOrdinaryWage({
        monthlyBase: parseInput(vals.base),
        monthlyFixedAllowance: parseInput(vals.allow),
        annualBonus: parseInput(vals.bonus),
      }),
    [vals]
  );

  /** times: 시간급의 몇 배인가 — 막대의 길이 */
  const rows: Array<{ label: string; value: string; sub: string; times?: number }> = [
    { label: "월 통상임금", value: `${fmt(r.monthlyOrdinary)}원`, sub: "기본급 + 고정수당 + 연 상여÷12" },
    { label: "1일 통상임금 (8시간)", value: `${fmt(r.daily)}원`, sub: "시간급 × 8 — 연차수당 1일분" },
    { label: "연장근로 1시간", value: `${fmt(r.overtimeHourly)}원`, sub: "시간급 × 1.5 (근로기준법 56조)", times: 1.5 },
    { label: "야간근로 가산 1시간", value: `+${fmt(r.nightExtraHourly)}원`, sub: "22시~06시, +50% (연장과 중복 가산)", times: 0.5 },
    { label: "휴일근로 8시간", value: `${fmt(r.holiday8hPay)}원`, sub: "8시간 이내 ×1.5" },
    { label: "휴일 8시간 초과 1시간", value: `${fmt(r.holidayOver8Hourly)}원`, sub: "초과분 ×2.0", times: 2 },
  ];

  return (
    <div className="space-y-5 mb-10">
      <div className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-6 grid grid-cols-1 md:grid-cols-3 gap-x-4 gap-y-6 md:items-end">
        {FIELDS.map((f) => (
          <WonField key={f.key} id={f.id} label={f.label} value={vals[f.key]} onChange={(value) => setVals((v) => ({ ...v, [f.key]: value }))} max={f.max} step={f.max / 100} />
        ))}
      </div>

      <div className="rounded-2xl overflow-hidden" style={{ boxShadow: "0 8px 40px #0145F225" }}>
        <AnswerHead id="ow-hourly" label="시간급 통상임금" text={`${fmt(r.hourly)}원`} sub={`월 통상임금 ${fmt(r.monthlyOrdinary)}원 ÷ 209시간 (주 40시간 기준)`} />
        <div className="bg-white dark:bg-canvas-900 px-6 py-4 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
          {rows.map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-3 border-b border-canvas-100 dark:border-canvas-800 pb-2">
              <div>
                <div className="font-bold text-navy dark:text-canvas-50">{row.label}</div>
                <div className="text-xs leading-4 text-muted-blue">{row.sub}</div>
              </div>
              <div className="shrink-0 whitespace-nowrap text-right font-black tabular-nums text-electric">{row.value}{row.times && <Meter value={row.times / 2} className="ml-auto mt-1 !h-1 w-20" />}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 결과 직하 광고 */}
      <CalcResultAd />
    </div>
  );
}
