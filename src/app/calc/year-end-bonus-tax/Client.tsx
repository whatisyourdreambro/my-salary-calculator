"use client";

import { useState, useMemo } from "react";
import { CalcResultAd } from "@/components/AdPlacement";
import LiveAnswer from "@/components/calc/LiveAnswer";
import WonField from "@/components/calc/WonField";
import Meter from "@/components/motion/Meter";
import Reels from "@/components/motion/Reels";
import { calcBonusNet } from "@/lib/bonusTaxCalc";

function fmt(n: number) {
  return Math.round(n).toLocaleString("ko-KR");
}

function parseInput(s: string): number {
  return Number(s.replace(/[^0-9]/g, "")) || 0;
}

export default function YearEndBonusTaxClient() {
  const [salaryFmt, setSalaryFmt] = useState("60,000,000");
  const [bonusFmt, setBonusFmt] = useState("15,000,000");
  const [nextYearSalaryFmt, setNextYearSalaryFmt] = useState("60,000,000");

  const salary = parseInput(salaryFmt);
  const bonus = parseInput(bonusFmt);
  const nextSalary = parseInput(nextYearSalaryFmt);

  const result = useMemo(() => {
    // 성과급 계산기 23종 공통 엔진 — 시나리오별 기준 연봉으로 각각 계산한다
    // (소득세 = 연간 결정세액 차이, 국민연금은 시나리오별 연 상한까지만 — 2026-09-06 정정 유지).
    // 2026-09-25 A18: 종전 인라인 '산출세액 차이 × 0.7(세액공제 30% 가정)'·하드코딩 요율 대체.
    // 시나리오 A: 12월에 일시 지급 (당해 연도 합산) / B: 1월에 다음해 지급 (다음해 합산)
    const scenarioA = calcBonusNet(salary, bonus);
    const scenarioB = calcBonusNet(nextSalary, bonus);

    const totalA_deduction = scenarioA.totalDeductions;
    const totalB_deduction = scenarioB.totalDeductions;

    const netA = scenarioA.net;
    const netB = scenarioB.net;

    return {
      netA,
      totalA: totalA_deduction,
      rateA: bonus > 0 ? (totalA_deduction / bonus) * 100 : 0,
      netB,
      totalB: totalB_deduction,
      rateB: bonus > 0 ? (totalB_deduction / bonus) * 100 : 0,
      diff: netB - netA,
    };
  }, [salary, bonus, nextSalary]);

  // 두 시나리오가 사실상 동률이면 어느 쪽에도 '유리' 배지를 붙이지 않는다.
  // 디폴트(올해·다음해 연봉 동일)에서 diff === 0 인데 12월 카드에 배지가
  // 붙어, 같은 화면의 FAQ("연말정산에서 합산되어 최종 세금은 동일")와 모순됐다.
  const isTie = Math.abs(result.diff) <= 1_000;
  const isBetter = result.diff > 0;

  const most = Math.max(result.netA, result.netB, 1);
  const ways = [
    { title: "① 12월 일시 지급", net: result.netA, cost: result.totalA, rate: result.rateA, note: "올해 연봉에 합산 과세", best: !isTie && !isBetter },
    { title: "② 1월 다음해 지급", net: result.netB, cost: result.totalB, rate: result.rateB, note: "다음해 연봉에 합산 과세", best: !isTie && isBetter },
  ];

  return (
    <div className="space-y-5 mb-10">
      {/* 입력 카드 */}
      <div className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-6 space-y-6">
        <WonField id="salary" label="올해 연봉 (세전)" value={salaryFmt} onChange={setSalaryFmt} max={200_000_000} step={1_000_000} />
        <WonField id="bonus" label="연말 보너스 (세전)" value={bonusFmt} onChange={setBonusFmt} max={100_000_000} step={1_000_000} strong />
        <WonField id="nextSalary" label="다음해 예상 연봉 (세전)" value={nextYearSalaryFmt} onChange={setNextYearSalaryFmt} max={200_000_000} step={1_000_000} />
        <p className="text-xs text-muted-blue">
          다음해 소득이 줄어들면(이직/육아휴직 등) 1월 수령이 유리할 수 있습니다.
        </p>
      </div>

      {/* 결과 비교 — 두 막대는 같은 자로 잰다 */}
      <LiveAnswer to="yebt-first" label={isTie ? "세후" : isBetter ? "1월 세후" : "12월 세후"} text={`${fmt(isBetter ? result.netB : result.netA)}원`} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ways.map(({ title, net, cost, rate, note, best }, i) => (
          <div key={title} className={`relative rounded-2xl border-2 bg-card p-5 transition-colors ${best ? "border-electric shadow-lg" : "border-border"}`}>
            {best && <span className="absolute right-4 top-4 rounded-full bg-electric px-2.5 py-0.5 text-xs font-black text-white" data-ms-enter="pop">유리 ✓</span>}
            <p className="text-[13px] font-black leading-5 text-muted-blue">{title}</p>
            <p id={i ? undefined : "yebt-first"} className="scroll-mt-40 whitespace-nowrap text-3xl font-black leading-9 text-navy"><Reels text={`${fmt(net)}원`} /></p>
            <Meter value={net / most} color="var(--pay-net)" className="my-1.5" />
            <p className="text-xs font-bold text-muted-blue">{`공제 −${fmt(cost)}원 (${rate.toFixed(1)}%)`}</p>
            <p className="mt-0.5 text-xs text-muted-blue">{note}</p>
          </div>
        ))}
      </div>

      {/* 차이 박스 */}
      {Math.abs(result.diff) > 1000 && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-800 dark:bg-emerald-950/30">
          <p className="mb-1 text-[13px] font-black text-emerald-700 dark:text-emerald-400">
            {isBetter ? "1월 지급" : "12월 지급"} 절세 효과
          </p>
          <p className="text-2xl font-black text-emerald-900 dark:text-emerald-200">
            +{fmt(Math.abs(result.diff))}원
          </p>
          <p className="mt-1 text-xs text-emerald-800 dark:text-emerald-300">
            다음해 소득 감소가 예상되면 1월 지급 협의를, 그렇지 않다면 차이가 거의 없거나
            12월 지급이 유리합니다.
          </p>
        </div>
      )}

      {/* 결과 직하 광고 */}
      <CalcResultAd />
    </div>
  );
}

