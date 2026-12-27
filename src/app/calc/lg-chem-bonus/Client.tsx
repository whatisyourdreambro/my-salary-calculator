"use client";

import { useMemo, useState } from "react";
import { Coins } from "lucide-react";
import { calcBonusNet, DEFAULT_BONUS_CREDIT_RATE, fmtEok, fmtManwon } from "@/lib/bonusTaxCalc";

import { PS_SCENARIOS, PI_FIXED_PERCENT, DEFAULT_BASIC_MANWON } from "./data";
import NumberInput from "@/components/NumberInput";
import AmountField from "@/components/calc/AmountField";
import BonusResult from "@/components/calc/BonusResult";
import TaxAssumptions from "@/components/calc/TaxAssumptions";

export default function LgChemBonusClient() {
  const [scenarioId, setScenarioId] = useState<(typeof PS_SCENARIOS)[number]["id"]>("normal");
  const [monthlyBasicManwon, setMonthlyBasicManwon] = useState(DEFAULT_BASIC_MANWON);
  const [includePi, setIncludePi] = useState(true);
  const [customMode, setCustomMode] = useState(false);
  const [customPsPercent, setCustomPsPercent] = useState(400);

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [creditRate, setCreditRate] = useState(DEFAULT_BONUS_CREDIT_RATE);
  const [applyInsurance, setApplyInsurance] = useState(true);

  const scenario = PS_SCENARIOS.find((s) => s.id === scenarioId)!;

  const calc = useMemo(() => {
    const monthlyBasicWon = monthlyBasicManwon * 10_000;
    const estimatedAnnualSalary = monthlyBasicWon * 17;
    const psPct = customMode ? customPsPercent : scenario.percent;

    const psWon = monthlyBasicWon * (psPct / 100);
    const piWon = includePi ? monthlyBasicWon * (PI_FIXED_PERCENT / 100) : 0;
    const totalGross = psWon + piWon;

    const tax = calcBonusNet(estimatedAnnualSalary, totalGross, creditRate, applyInsurance);

    return {
      estimatedAnnualSalary,
      psWon,
      piWon,
      totalGross,
      tax,
      bonusToSalaryRatio: estimatedAnnualSalary > 0 ? (totalGross / estimatedAnnualSalary) * 100 : 0,
    };
  }, [monthlyBasicManwon, includePi, customMode, customPsPercent, creditRate, applyInsurance, scenario]);

  return (
    <div className="space-y-6 lg:grid lg:grid-cols-2 lg:grid-rows-[repeat(4,min-content)_1fr] lg:items-start lg:gap-6 lg:space-y-0">
      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4">1단계 · PS (사업부 시나리오)</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-2 gap-2">
          {PS_SCENARIOS.map((s) => (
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
          직접 PS % 입력
        </button>
        {customMode && (
          <div className="mt-3 p-4 rounded-xl bg-canvas/30 flex items-center gap-2">
            <span className="text-sm font-bold w-32">PS (월 기본급 대비)</span>
            <NumberInput
              allowNegative={false}
              aria-label="PS (월 기본급 대비)"
              type="number"
              value={customPsPercent}
              onChange={(e) => setCustomPsPercent(Number(e.target.value) || 0)}
              step="10" min="0" max="2000"
              className="flex-1 p-2 rounded border border-canvas-deep tabular-nums text-lg font-bold"
            />
            <span className="text-sm font-bold">%</span>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4">2단계 · 본인 월 기본급</h2>
        <AmountField label="월 기본급(통상임금) (만원)" value={monthlyBasicManwon} onChange={setMonthlyBasicManwon} unit="만원" min={100} max={1000} step={10}
          chips={[350, 400, 450, 500, 600]} chipText={(m) => `${m}만`} />
        <p className="mt-2 text-xs text-faint">추정 연봉(기본급 × 17) = <strong>{fmtEok(calc.estimatedAnnualSalary)}</strong></p>
      </section>

      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4 flex items-center gap-2">
          <Coins className="w-5 h-5 text-primary" />
          3단계 · PI (생산성격려금)
        </h2>
        <label className="flex items-center gap-3 p-4 rounded-xl border border-canvas-deep cursor-pointer hover:bg-canvas/30">
          <input
            type="checkbox"
            checked={includePi}
            onChange={(e) => setIncludePi(e.target.checked)}
            className="w-5 h-5 accent-primary"
          />
          <div>
            <p className="font-bold">PI 포함 (200% 가정)</p>
            <p className="text-xs text-faint mt-0.5">
              적자 연도엔 지급 보장 없음 (노사 합의로 결정).
              포함 시 {fmtManwon(monthlyBasicManwon * 10000 * 2)} 추가.
            </p>
          </div>
        </label>
      </section>

      <TaxAssumptions open={showAdvanced} onToggle={() => setShowAdvanced(!showAdvanced)}
        creditRate={creditRate} onCreditRate={setCreditRate} applyInsurance={applyInsurance} onApplyInsurance={setApplyInsurance} />

      <BonusResult
        gross={calc.totalGross}
        tax={calc.tax}
        grossLabel="PS + PI (세전)"
        grossNote={<>추정 연봉 대비 <strong>{calc.bonusToSalaryRatio.toFixed(0)}%</strong></>}
        parts={[
          { label: "PS (사업부)", value: calc.psWon, note: `기본급 × ${customMode ? customPsPercent : scenario.percent}%` },
          { label: "PI (가정)", value: calc.piWon, note: includePi ? "기본급 200%" : "포함 안 함" },
        ]}
      />
    </div>
  );
}
