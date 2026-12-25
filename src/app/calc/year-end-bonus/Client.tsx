"use client";

import { useState, useMemo } from "react";
import { CalcResultAd } from "@/components/AdPlacement";
import { calcBonusNet } from "@/lib/bonusTaxCalc";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";

// 성과급 계산기 23종 공통 엔진 — 소득세 = 연간 결정세액(연봉 + 성과급) − 연간 결정세액(연봉),
// 4대보험은 성과급분(국민연금 상한 적용). 2026-09-25 A18: 종전 인라인 '산출세액 × 0.7(세액공제
// 약 30% 가정)'·하드코딩 요율 대체.
function quickEstimate(salary: number, bonus: number) {
  const r = calcBonusNet(salary, bonus);
  const effectiveRate = bonus > 0 ? (r.totalDeductions / bonus) * 100 : 0;
  return { totalDeduction: r.totalDeductions, netBonus: r.net, effectiveRate };
}

interface Scenario {
  rank: string;
  salary: number;
  bonus: number;
}

function fmt(n: number) {
  return Math.round(n).toLocaleString("ko-KR");
}

// 만원 단위 반올림 — 버리면 공제 32만원·실수령 117만원처럼 둘을 더해도 성과급 150만원이 안 된다
function toEok(n: number): string {
  if (n >= 10_000) {
    const total = Math.round(n / 10_000);
    const eok = Math.floor(total / 10_000);
    const man = total % 10_000;
    if (eok === 0) return `${man.toLocaleString("ko-KR")}만원`;
    return man > 0 ? `${eok}억 ${man.toLocaleString("ko-KR")}만원` : `${eok}억원`;
  }
  return `${n.toLocaleString("ko-KR")}원`;
}

export default function YearEndBonusClient({ scenarios }: { scenarios: Scenario[] }) {
  const [selectedIdx, setSelectedIdx] = useState(2);
  const selected = scenarios[selectedIdx];

  const result = useMemo(
    () => quickEstimate(selected.salary, selected.bonus),
    [selected]
  );

  const allResults = useMemo(
    () => scenarios.map((s) => ({ ...s, ...quickEstimate(s.salary, s.bonus) })),
    [scenarios]
  );

  return (
    <div className="space-y-5 mb-10">
      {/* 직급 선택 */}
      <div className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-6">
        <h2 className="text-xs font-black uppercase tracking-widest mb-4 text-faint-blue">
          직급 선택
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {scenarios.map((s, i) => {
            const active = i === selectedIdx;
            return (
              <button
                key={s.rank}
                onClick={() => setSelectedIdx(i)}
                className="p-3 rounded-xl text-center transition-all"
                style={{
                  backgroundColor: active ? "#0145F2" : "#F8FAFB",
                  border: `1.5px solid ${active ? "#0145F2" : "#DDE4EC"}`,
                  color: active ? "#FFFFFF" : "#3D5E78",
                }}
                aria-pressed={active}
              >
                <div className="text-sm font-black">{s.rank}</div>
                <div
                  className="text-[10px] mt-1 font-medium"
                  style={{ color: active ? "rgba(255,255,255,0.85)" : "#526176" }}
                >
                  연 {toEok(s.salary)}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 결과 카드 */}
      <div
        className="rounded-2xl overflow-hidden"
        style={{ boxShadow: "0 8px 40px #0145F225" }}
      >
        <div
          className="px-8 py-8 text-center"
          style={{ background: "linear-gradient(135deg, #0145F2 0%, #0D5BFF 100%)" }}
        >
          <p
            className="text-xs font-black uppercase tracking-widest mb-3"
            style={{ color: "rgba(255,255,255,0.65)" }}
          >
            {selected.rank} 예시 · 예상 세후 금액
          </p>
          <div
            className="text-[length:clamp(1.75rem,10vw,3rem)] leading-none sm:text-6xl font-black tracking-tight text-white"
            style={{ letterSpacing: "-0.04em" }}
          >
            {fmt(result.netBonus)}원
          </div>
          <p className="text-sm font-bold mt-1 mb-5" style={{ color: "rgba(255,255,255,0.6)" }}>
            성과급 {toEok(selected.bonus)}에서 {fmt(result.totalDeduction)}원 공제
          </p>
          <div className="grid grid-cols-3 gap-1 pt-5 border-t border-white/20">
            <div>
              <div className="text-xs" style={{ color: "rgba(255,255,255,0.55)" }}>
                공제율
              </div>
              <div className="text-sm font-black text-white">
                {result.effectiveRate.toFixed(1)}%
              </div>
            </div>
            <div>
              <div className="text-xs" style={{ color: "rgba(255,255,255,0.55)" }}>
                공제액
              </div>
              <div className="text-sm font-black text-white">
                {toEok(result.totalDeduction)}
              </div>
            </div>
            <div>
              <div className="text-xs" style={{ color: "rgba(255,255,255,0.55)" }}>
                실수령
              </div>
              <div className="text-sm font-black text-white">{toEok(result.netBonus)}</div>
            </div>
          </div>
        </div>
      </div>

      {/* 결과 직하 광고 */}
      <CalcResultAd />

      {/* 전체 직급 비교 표 */}
      <div className="rounded-2xl overflow-hidden bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800">
        <div className="px-5 py-4 bg-electric-5">
          <h3 className="font-black text-sm text-navy dark:text-canvas-50">
            전체 직급 성과급 비교 ({CURRENT_RATES_YEAR}년 요율 기준)
          </h3>
        </div>
        <div className="overflow-x-auto">
          <div className="min-w-[520px] divide-y divide-canvas-200 dark:divide-canvas-800">
            {allResults.map((r) => (
              <div key={r.rank} className="grid grid-cols-12 gap-2 px-5 py-3.5 items-center text-sm">
                <div className="col-span-3 font-black text-navy dark:text-canvas-50">
                  {r.rank}
                </div>
                <div className="col-span-3 text-right text-faint-blue tabular-nums">
                  연 {toEok(r.salary)}
                </div>
                <div className="relative col-span-3 text-right text-rose-500 tabular-nums">
                  <span className="sr-only">성과급 {toEok(r.bonus)}에서 공제 </span>-{toEok(r.totalDeduction)}
                </div>
                <div className="relative col-span-3 text-right font-black text-electric tabular-nums">
                  <span className="sr-only">실수령 </span>{toEok(r.netBonus)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
