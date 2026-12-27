"use client";

import { useMemo, useState } from "react";
import { calcBonusNet, DEFAULT_BONUS_CREDIT_RATE, fmtEok } from "@/lib/bonusTaxCalc";

import { SCENARIOS, DEFAULT_BASIC_MANWON } from "./data";
import NumberInput from "@/components/NumberInput";
import AmountField from "@/components/calc/AmountField";
import BonusResult from "@/components/calc/BonusResult";
import ScenarioRace from "@/components/calc/ScenarioRace";
import TaxAssumptions from "@/components/calc/TaxAssumptions";

export default function LgEnergyBonusClient() {
  const [scenarioId, setScenarioId] = useState<(typeof SCENARIOS)[number]["id"]>("current");
  const [monthlyBasicManwon, setMonthlyBasicManwon] = useState(DEFAULT_BASIC_MANWON);
  const [customMode, setCustomMode] = useState(false);
  const [customPercent, setCustomPercent] = useState(100);

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [creditRate, setCreditRate] = useState(DEFAULT_BONUS_CREDIT_RATE);
  const [applyInsurance, setApplyInsurance] = useState(true);

  const scenario = SCENARIOS.find((s) => s.id === scenarioId)!;

  const calc = useMemo(() => {
    const monthlyBasicWon = monthlyBasicManwon * 10_000;
    // 추정 연봉 = 월 기본급 × (12 + 통상 상여 가산) — LG엔솔은 보통 13~14개월
    const estimatedAnnualSalary = monthlyBasicWon * 13;

    const pct = customMode ? customPercent : scenario.percent;
    const bonusWon = monthlyBasicWon * (pct / 100);

    const tax = calcBonusNet(estimatedAnnualSalary, bonusWon, creditRate, applyInsurance);

    return {
      estimatedAnnualSalary,
      bonusWon,
      tax,
      bonusToSalaryRatio: estimatedAnnualSalary > 0 ? (bonusWon / estimatedAnnualSalary) * 100 : 0,
      // 5개 시나리오 모두 동시 비교용
      allScenarios: SCENARIOS.map((s) => ({
        label: s.label,
        gross: monthlyBasicWon * (s.percent / 100),
      })),
    };
  }, [monthlyBasicManwon, customMode, customPercent, creditRate, applyInsurance, scenario]);

  return (
    <div className="space-y-6 lg:grid lg:grid-cols-2 lg:grid-rows-[repeat(3,min-content)_1fr] lg:items-start lg:gap-6 lg:space-y-0">
      {/* 시나리오 */}
      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4">1단계 · 사이클 시나리오</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-2 gap-2">
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={scenarioId === s.id && !customMode}
              onClick={() => {
                setScenarioId(s.id);
                setCustomMode(false);
              }}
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
          직접 % 입력
        </button>
        {customMode && (
          <div className="mt-3 p-4 rounded-xl bg-canvas/30 flex items-center gap-2">
            <span className="text-sm font-bold w-32">성과급 (월 기본급 대비)</span>
            <NumberInput
              allowNegative={false}
              aria-label="성과급 (월 기본급 대비)"
              type="number"
              value={customPercent}
              onChange={(e) => setCustomPercent(Number(e.target.value) || 0)}
              step="10"
              min="0"
              max="2000"
              className="flex-1 p-2 rounded border border-canvas-deep tabular-nums text-lg font-bold"
            />
            <span className="text-sm font-bold">%</span>
          </div>
        )}
      </section>

      {/* 본인 기본급 */}
      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4">2단계 · 본인 월 기본급</h2>
        <AmountField label="월 기본급(통상임금) (만원)" value={monthlyBasicManwon} onChange={setMonthlyBasicManwon} unit="만원" min={100} max={1000} step={10}
          chips={[350, 400, 450, 500, 600]} chipText={(m) => `${m}만`} />
        <p className="mt-2 text-xs text-faint">
          추정 연봉(기본급 × 13) = <strong>{fmtEok(calc.estimatedAnnualSalary)}</strong>
        </p>
      </section>

      {/* 세금 가정 */}
      <TaxAssumptions open={showAdvanced} onToggle={() => setShowAdvanced(!showAdvanced)}
        creditRate={creditRate} onCreditRate={setCreditRate} applyInsurance={applyInsurance} onApplyInsurance={setApplyInsurance} />

      {/* 결과 */}
      <BonusResult
        gross={calc.bonusWon}
        tax={calc.tax}
        grossLabel={`세전 성과급 (${customMode ? customPercent : scenario.percent}%)`}
        grossNote={<>= 월 기본급 {monthlyBasicManwon}만 × {customMode ? customPercent : scenario.percent}% · 추정 연봉 대비 <strong>{calc.bonusToSalaryRatio.toFixed(0)}%</strong></>}
      >
        <ScenarioRace title={`본인 기본급 ${monthlyBasicManwon}만 기준 — 5개 시나리오 동시 비교 (세전)`} rows={calc.allScenarios} picked={customMode ? undefined : scenario.label} />
      </BonusResult>
    </div>
  );
}
