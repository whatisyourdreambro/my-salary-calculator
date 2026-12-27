"use client";

import { useState, useMemo } from "react";
import { CalcResultAd } from "@/components/AdPlacement";
import AnswerHead from "@/components/calc/AnswerHead";
import Meter, { SplitBar } from "@/components/motion/Meter";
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

  const most = Math.max(...allResults.map((r) => r.netBonus));

  return (
    <div className="space-y-5 mb-10">
      {/* 직급 선택 */}
      <div className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-6">
        <h2 className="mb-3 text-sm font-black text-muted-blue">
          직급 선택
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {scenarios.map((s, i) => {
            const active = i === selectedIdx;
            return (
              <button
                key={s.rank}
                type="button"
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
                  className="mt-0.5 text-xs font-medium"
                  style={{ color: active ? "rgba(255,255,255,0.9)" : "#526176" }}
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
        <AnswerHead id="yeb-net" label={`${selected.rank} 예시 · 예상 세후 금액`} live={`${selected.rank} 세후`} text={`${fmt(result.netBonus)}원`} sub={`성과급 ${toEok(selected.bonus)}에서 ${fmt(result.totalDeduction)}원 공제`}>
          <SplitBar pour className="mt-4 h-4" parts={[{ label: "실수령", value: result.netBonus, color: "#fff" }, { label: "공제", value: result.totalDeduction, color: "rgb(255 255 255 / 0.4)" }]} />
          <p aria-hidden="true" className="mt-2 flex justify-between gap-3 text-[13px] font-bold"><span>실수령 {toEok(result.netBonus)}</span><span className="text-white/90">공제 {toEok(result.totalDeduction)} · {result.effectiveRate.toFixed(1)}%</span></p>
        </AnswerHead>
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
        {/* 직급마다 세후를 같은 자의 막대로 — 휴대폰에서 오른쪽 열이 잘리던 표를 바꿨다(2026-12-27) */}
        <div className="divide-y divide-canvas-200 dark:divide-canvas-800">
          {allResults.map((r) => (
            <div key={r.rank} className="flex items-center gap-3 px-5 py-1.5 text-sm sm:gap-6">
              <p className="w-[6.25rem] shrink-0 font-black leading-5 text-navy dark:text-canvas-50 sm:w-36">{r.rank}<span className="block text-xs font-medium leading-4 text-muted-blue">연 {toEok(r.salary)}</span></p>
              <Meter value={r.netBonus / most} color="var(--pay-net)" className="min-w-0 flex-1" />
              <p className="w-[6.25rem] shrink-0 whitespace-nowrap text-right font-black leading-5 tabular-nums text-electric"><span className="sr-only">실수령 </span>{toEok(r.netBonus)}<span className="block text-xs font-medium leading-4 text-muted-blue"><span className="sr-only">성과급 {toEok(r.bonus)}에서 </span>공제 −{toEok(r.totalDeduction)}</span></p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
