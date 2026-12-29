"use client";

// /calc/voluntary-retirement — 입력·결과 클라이언트.
// 세액 로직은 전량 src/lib/severanceCalculator.ts calculateSeveranceTax 재사용 (신규 세액 로직 금지).
// 위로금(명예퇴직수당)은 소득세법 제22조에 따라 퇴직소득 — 법정퇴직금과 합산해 한 번에 과세.
// "위로금만의 한계 세부담" = 합산 세액 − 법정퇴직금만의 세액 (동일 정본 함수 2회 호출로 산출).

import { useState, useMemo } from "react";
import { CalcResultAd } from "@/components/AdPlacement";
import { calculateSeveranceTax } from "@/lib/severanceCalculator";
import AnswerHead from "@/components/calc/AnswerHead";
import WonField from "@/components/calc/WonField";
import { SplitBar } from "@/components/motion/Meter";

function fmt(n: number) {
  return Math.round(n).toLocaleString("ko-KR");
}
function parseInput(s: string): number {
  return Number(s.replace(/[^0-9]/g, "")) || 0;
}

type SevMode = "auto" | "manual";
type CompMode = "months" | "amount";

const AVG_DAYS_PER_MONTH = 365 / 12; // 근속 개월 → 일수 환산 (역산용 근사)

export default function VoluntaryRetirementClient() {
  // 근속
  const [years, setYears] = useState("10");
  const [months, setMonths] = useState("0");
  // 월평균임금 (평균임금 30일분 근사 — 위로금 개월 환산·법정퇴직금 추정 공용)
  const [avgMonthly, setAvgMonthly] = useState("5,000,000");
  // 법정퇴직금: 자동 추정 vs 직접 입력
  const [sevMode, setSevMode] = useState<SevMode>("auto");
  const [manualSev, setManualSev] = useState("50,000,000");
  // 위로금: 월급 × N개월 vs 금액 직접 입력
  const [compMode, setCompMode] = useState<CompMode>("months");
  const [compMonths, setCompMonths] = useState("24");
  const [compAmount, setCompAmount] = useState("120,000,000");

  const r = useMemo(() => {
    const y = Math.max(0, Math.floor(Number(years.replace(/[^0-9]/g, "")) || 0));
    const m = Math.max(0, Math.floor(Number(months.replace(/[^0-9]/g, "")) || 0));
    const totalDays = Math.round(y * 365 + m * AVG_DAYS_PER_MONTH);
    const wage = parseInput(avgMonthly);

    // 법정퇴직금: 평균임금 30일분 × (재직일수/365) 근사 — 정확 산정은 /tools/finance/severance
    const legalSeverance =
      sevMode === "manual" ? parseInput(manualSev) : Math.round(wage * (totalDays / 365));

    const nMonths = Math.max(0, Number(compMonths.replace(/[^0-9.]/g, "")) || 0);
    const comp = compMode === "months" ? Math.round(wage * nMonths) : parseInput(compAmount);

    // 정본 세액 함수 재사용: 합산 1회 + 법정퇴직금 단독 1회 → 차액이 위로금 한계 세부담
    const combined = calculateSeveranceTax(legalSeverance + comp, totalDays);
    const legalOnly = calculateSeveranceTax(legalSeverance, totalDays);
    const combinedTax = combined.incomeTax + combined.localTax;
    const legalOnlyTax = legalOnly.incomeTax + legalOnly.localTax;
    const compMarginalTax = Math.max(0, combinedTax - legalOnlyTax);
    const compMarginalRate = comp > 0 ? (compMarginalTax / comp) * 100 : 0;

    return {
      totalDays,
      underOneYear: totalDays < 365,
      legalSeverance,
      comp,
      gross: legalSeverance + comp,
      combinedTax,
      incomeTax: combined.incomeTax,
      localTax: combined.localTax,
      net: combined.netSeverancePay,
      serviceYearDeduction: combined.details.serviceYearDeduction,
      compMarginalTax,
      compMarginalRate,
      compNet: comp - compMarginalTax,
    };
  }, [years, months, avgMonthly, sevMode, manualSev, compMode, compMonths, compAmount]);

  const toggleBtn = (active: boolean) =>
    `min-h-11 rounded-lg px-3 text-[13px] font-bold transition-colors ${
      active
        ? "bg-electric text-white"
        : "bg-canvas-100 dark:bg-canvas-800 text-muted-blue dark:text-canvas-300"
    }`;

  const rows = [
    { label: "법정퇴직금 (세전)", value: `${fmt(r.legalSeverance)}원`, sub: sevMode === "auto" ? "월평균임금 × 근속연수 근사치" : "직접 입력값" },
    { label: "희망퇴직 위로금 (세전)", value: `${fmt(r.comp)}원`, sub: compMode === "months" ? "월평균임금 × 개월 수" : "직접 입력값" },
    { label: "퇴직소득세 합계", value: `−${fmt(r.combinedTax)}원`, sub: `소득세 ${fmt(r.incomeTax)}원 + 지방소득세 ${fmt(r.localTax)}원` },
    { label: "근속연수공제", value: `${fmt(r.serviceYearDeduction)}원`, sub: "소득세법 48조 — 근속이 길수록 커짐" },
    { label: "위로금만의 추가 세부담", value: `−${fmt(r.compMarginalTax)}원`, sub: "합산 세액 − 법정퇴직금만의 세액" },
    { label: "위로금 한계 실효세율", value: `${r.compMarginalRate.toFixed(1)}%`, sub: `위로금 세후 수령분 ${fmt(r.compNet)}원` },
  ];

  return (
    <div className="space-y-5 mb-10">
      <div className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-5 space-y-4 sm:px-6">
        {/* 근속 + 월평균임금 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-6">
          <WonField id="vr-years" label="근속 연수" value={years} onChange={setYears} unit="년" plain max={35} step={1} />
          <WonField id="vr-months" label="추가 개월" value={months} onChange={setMonths} unit="개월" plain max={11} step={1} />
          <div className="col-span-2">
            <WonField id="vr-wage" label="월평균임금 (세전 — 상여 포함 3개월 평균)" value={avgMonthly} onChange={setAvgMonthly} max={20_000_000} step={100_000} />
          </div>
        </div>

        {/* 법정퇴직금 */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[13px] font-bold text-muted-blue">법정퇴직금</span>
            <div className="relative z-[2] flex gap-1.5" role="group" aria-label="법정퇴직금 입력 방식">
              <button type="button" aria-pressed={sevMode === "auto"} onClick={() => setSevMode("auto")} className={toggleBtn(sevMode === "auto")}>
                자동 추정
              </button>
              <button type="button" aria-pressed={sevMode === "manual"} onClick={() => setSevMode("manual")} className={toggleBtn(sevMode === "manual")}>
                직접 입력
              </button>
            </div>
          </div>
          {sevMode === "manual" ? (
            <WonField bare id="vr-sev" label="법정퇴직금 직접 입력" value={manualSev} onChange={setManualSev} max={300_000_000} step={1_000_000} />
          ) : (
            <p className="text-xs text-faint-blue rounded-xl bg-canvas-50 dark:bg-canvas-800 px-4 py-3">
              월평균임금 × 근속연수로 근사 추정 — 현재{" "}
              <strong className="text-navy dark:text-canvas-50 tabular-nums">{fmt(r.legalSeverance)}원</strong>.
              정확한 평균임금 기준 산정은 퇴직금 상세 도구에서 확인하세요.
            </p>
          )}
        </div>

        {/* 위로금 */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[13px] font-bold text-muted-blue">희망퇴직 위로금</span>
            <div className="flex gap-1.5" role="group" aria-label="위로금 입력 방식">
              <button type="button" aria-pressed={compMode === "months"} onClick={() => setCompMode("months")} className={toggleBtn(compMode === "months")}>
                월급 × N개월
              </button>
              <button type="button" aria-pressed={compMode === "amount"} onClick={() => setCompMode("amount")} className={toggleBtn(compMode === "amount")}>
                금액 직접 입력
              </button>
            </div>
          </div>
          {compMode === "months" ? (
            <WonField bare id="vr-comp-months" label="위로금 개월 수" value={compMonths} onChange={setCompMonths} unit="개월분" plain max={60} step={1} />
          ) : (
            <WonField bare id="vr-comp-amount" label="위로금 금액" value={compAmount} onChange={setCompAmount} max={500_000_000} step={5_000_000} />
          )}
          <p className="mt-5 text-xs text-muted-blue">
            위로금 규모(월급 × N개월)는 법정 기준이 없어 회사·직급·근속마다 다릅니다. 회사가 제시한 조건을 그대로 입력하세요.
          </p>
        </div>
      </div>

      {/* 결과 */}
      {r.underOneYear ? (
        <div className="rounded-2xl p-6 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900">
          <p className="text-sm font-bold text-navy dark:text-canvas-50 mb-1">근속 1년 미만은 계산 대상이 아닙니다</p>
          <p className="text-xs text-muted-blue dark:text-canvas-300 leading-relaxed">
            근로자퇴직급여보장법상 법정퇴직금은 계속근로 1년 이상부터 발생하며, 본 계산기의 퇴직소득세
            산식도 근속 1년 이상을 전제로 합니다. 근속 연수를 확인해 주세요.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl overflow-hidden" style={{ boxShadow: "0 8px 40px #0145F225" }}>
          <AnswerHead dense id="vr-net" label="퇴직금 + 위로금 세후 실수령액" live="세후 실수령" text={`${fmt(r.net)}원`} sub={`세전 합계 ${fmt(r.gross)}원 − 퇴직소득세 ${fmt(r.combinedTax)}원 (합산 과세)`} />
          <div className="bg-white px-5 pt-3 dark:bg-canvas-900 sm:px-6"><SplitBar pour className="h-3" parts={[{ label: "세후 실수령", value: r.net, color: "var(--pay-net)" }, { label: "퇴직소득세", value: r.combinedTax, color: "var(--pay-tax)" }]} /></div>
          <div className="bg-white dark:bg-canvas-900 px-5 pb-3 pt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-sm sm:px-6">
            {rows.map((row) => (
              <div key={row.label} className="flex items-baseline justify-between gap-3 border-b border-canvas-100 dark:border-canvas-800 pb-1.5">
                <div>
                  <div className="font-bold text-navy dark:text-canvas-50">{row.label}</div>
                  <div className="text-xs leading-4 text-muted-blue">{row.sub}</div>
                </div>
                <div className="font-black tabular-nums text-electric shrink-0">{row.value}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 결과 직하 광고 */}
      <CalcResultAd />
    </div>
  );
}
