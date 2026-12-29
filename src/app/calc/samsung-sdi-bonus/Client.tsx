"use client";

import { useMemo, useState } from "react";
import { Coins } from "lucide-react";
import { calcBonusNet, DEFAULT_BONUS_CREDIT_RATE, fmtManwon } from "@/lib/bonusTaxCalc";

import { SCENARIOS, DEFAULT_SALARY_MANWON, BASIC_RATIO, TAI_H1, TAI_H2 } from "./data";
import NumberInput from "@/components/NumberInput";
import AmountField from "@/components/calc/AmountField";
import BonusResult from "@/components/calc/BonusResult";
import TaxAssumptions from "@/components/calc/TaxAssumptions";

export default function SamsungSdiBonusClient() {
  const [scenarioId, setScenarioId] = useState<(typeof SCENARIOS)[number]["id"]>("chasm");
  const [salaryManwon, setSalaryManwon] = useState(DEFAULT_SALARY_MANWON);
  const [includeTai, setIncludeTai] = useState(true);
  const [customMode, setCustomMode] = useState(false);
  const [customOpiPercent, setCustomOpiPercent] = useState(28);

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [creditRate, setCreditRate] = useState(DEFAULT_BONUS_CREDIT_RATE);
  const [applyInsurance, setApplyInsurance] = useState(true);

  const scenario = SCENARIOS.find((s) => s.id === scenarioId)!;

  const calc = useMemo(() => {
    const salaryWon = salaryManwon * 10_000;
    const monthlyBasicWon = salaryWon / BASIC_RATIO;
    const opiPct = customMode ? customOpiPercent : scenario.percent;

    // OPI: 연봉 × 사업부 %
    const opiWon = salaryWon * (opiPct / 100);
    // TAI: 월 기본급 × (2026 상반기 75% + 하반기 100%) — 소형전지만 하반기 75%(page.tsx FAQ 안내)
    const taiWon = includeTai ? monthlyBasicWon * (TAI_H1 + TAI_H2) : 0;
    const totalGross = opiWon + taiWon;

    const tax = calcBonusNet(salaryWon, totalGross, creditRate, applyInsurance);

    return {
      monthlyBasicWon,
      opiWon,
      taiWon,
      totalGross,
      tax,
      bonusToSalaryRatio: salaryWon > 0 ? (totalGross / salaryWon) * 100 : 0,
    };
  }, [salaryManwon, includeTai, customMode, customOpiPercent, creditRate, applyInsurance, scenario]);

  return (
    <div className="space-y-6 lg:grid lg:grid-cols-2 lg:grid-rows-[repeat(4,min-content)_1fr] lg:items-start lg:gap-6 lg:space-y-0">
      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4">1단계 · 사업부 OPI 시나리오</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-2 gap-2">
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={scenarioId === s.id && !customMode}
              onClick={() => { setScenarioId(s.id); setCustomMode(false); }}
              className={`p-3 rounded-xl border-2 text-left transition ${
                scenarioId === s.id && !customMode
                  ? "border-primary bg-primary/10"
                  : "border-canvas-deep hover:border-primary/40"
              }`}
            >
              <div className="font-bold text-sm">{s.label}</div>
              <div className="mt-0.5 text-xs leading-4 text-faint">{s.hint}</div>
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-pressed={customMode}
          onClick={() => setCustomMode(!customMode)}
          className={`mt-3 w-full p-3 rounded-xl border-2 text-sm font-bold transition ${
            customMode ? "border-primary bg-primary/10" : "border-canvas-deep hover:border-primary/40"
          }`}
        >
          직접 OPI % 입력
        </button>
        {customMode && (
          <div className="mt-3 p-4 rounded-xl bg-canvas/30 flex items-center gap-2">
            <span className="text-sm font-bold w-32">OPI (연봉 대비)</span>
            <NumberInput
              allowNegative={false}
              aria-label="OPI 직접 입력 (연봉 대비 %)"
              type="number"
              value={customOpiPercent}
              onChange={(e) => setCustomOpiPercent(Number(e.target.value) || 0)}
              step="1" min="0" max="50"
              className="min-w-0 flex-1 p-2 rounded border border-canvas-deep tabular-nums text-lg font-bold"
            />
            <span className="text-sm font-bold">%</span>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4">2단계 · 본인 연봉</h2>
        <AmountField label="연 기본 연봉 (만원)" value={salaryManwon} onChange={setSalaryManwon} unit="만원" min={2000} max={20000} step={100}
          chips={[5500, 7000, 9000, 12000, 15000]} chipText={(m) => `${(m / 10000).toFixed(2).replace(/\.?0+$/, "")}억`} />
        <p className="mt-2 text-xs text-faint">기본급(TAI 기준) = 연봉 ÷ 20 = <strong>{fmtManwon(calc.monthlyBasicWon)}</strong></p>
      </section>

      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4 flex items-center gap-2">
          <Coins className="w-5 h-5 text-primary" />
          3단계 · TAI (목표달성장려금)
        </h2>
        <label className="flex items-center gap-3 p-4 rounded-xl border border-canvas-deep cursor-pointer hover:bg-canvas/30">
          <input
            type="checkbox"
            checked={includeTai}
            onChange={(e) => setIncludeTai(e.target.checked)}
            className="w-5 h-5 accent-primary"
          />
          <div>
            <p className="font-bold">TAI 포함 (월 기본급 75%+100%)</p>
            <p className="text-xs text-faint mt-0.5">
              회사 적자 시 TAI도 감소 가능. 포함 시 {fmtManwon(calc.monthlyBasicWon * (TAI_H1 + TAI_H2))} 추가.
            </p>
          </div>
        </label>
      </section>

      <TaxAssumptions open={showAdvanced} onToggle={() => setShowAdvanced(!showAdvanced)}
        creditRate={creditRate} onCreditRate={setCreditRate} applyInsurance={applyInsurance} onApplyInsurance={setApplyInsurance} />

      <BonusResult
        gross={calc.totalGross}
        tax={calc.tax}
        grossLabel="OPI + TAI (세전)"
        grossNote={<>본인 연봉 대비 <strong>{calc.bonusToSalaryRatio.toFixed(0)}%</strong></>}
        parts={[
          { label: "OPI", value: calc.opiWon, note: `연봉 × ${customMode ? customOpiPercent : scenario.percent}%` },
          { label: "TAI", value: calc.taiWon, note: includeTai ? "월 기본 × (75+100)%" : "포함 안 함" },
        ]}
      />
    </div>
  );
}
