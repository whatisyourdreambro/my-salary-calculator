"use client";

import { useMemo, useState } from "react";
import { calcBonusNet, DEFAULT_BONUS_CREDIT_RATE, fmtEok } from "@/lib/bonusTaxCalc";
import NumberInput from "@/components/NumberInput";
import { useCalculatorMeasurement } from "@/hooks/useCalculatorMeasurement";
import AmountField from "@/components/calc/AmountField";
import BonusResult from "@/components/calc/BonusResult";
import TaxAssumptions from "@/components/calc/TaxAssumptions";

// 현대로템 임단협 경영성과금 시나리오 — "월 기본급 × N% + 정액금" 구조.
// 연 1회, 임단협 타결(통상 연말) 후 지급.
const SCENARIOS = [
  {
    id: "2025-agreed",
    label: "2025년 임단협 타결안 (실제 지급)",
    bonusPercent: 450,
    fixedAmount: 16_200_000, // 1,620만원
    voucher: 200_000, // 온누리상품권 20만원
    desc: "기본급 450% + 정액 1,620만 + 온누리상품권 20만 · 조합원 평균 3,380만원 (2025-12-24 가결, 찬성률 59.38%)",
  },
  {
    id: "2024-agreed",
    label: "2024년 임단협",
    bonusPercent: 500,
    fixedAmount: 18_000_000, // 1,800만원
    voucher: 0,
    desc: "기본급 500% + 정액 1,800만 · 조합원 평균 3,508만원",
  },
] as const;

const DEFAULT_SALARY_MANWON = 400;

export default function HyundaiRotemBonusClient() {
  const [scenarioId, setScenarioId] = useState<(typeof SCENARIOS)[number]["id"]>("2025-agreed");
  const [monthlyBasicManwon, setMonthlyBasicManwon] = useState(DEFAULT_SALARY_MANWON);

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [bonusPctOverride, setBonusPctOverride] = useState(450);
  const [fixedOverride, setFixedOverride] = useState(16_200_000);
  const [customMode, setCustomMode] = useState(false);
  const [creditRate, setCreditRate] = useState(DEFAULT_BONUS_CREDIT_RATE);
  const [applyInsurance, setApplyInsurance] = useState(true);
  const [annualOverrideManwon, setAnnualOverrideManwon] = useState(0); // 0 = 자동 추정

  const scenario = SCENARIOS.find((s) => s.id === scenarioId)!;

  const calc = useMemo(() => {
    const monthlyBasicWon = monthlyBasicManwon * 10_000;
    const estimatedAnnualSalary =
      annualOverrideManwon > 0 ? annualOverrideManwon * 10_000 : monthlyBasicWon * 18;

    const bp = customMode ? bonusPctOverride : scenario.bonusPercent;
    const fx = customMode ? fixedOverride : scenario.fixedAmount;

    const percentBonusWon = monthlyBasicWon * (bp / 100);
    const fixedBonusWon = fx;
    const voucherWon = customMode ? 0 : scenario.voucher;

    const totalGross = percentBonusWon + fixedBonusWon + voucherWon;
    const tax = calcBonusNet(estimatedAnnualSalary, totalGross, creditRate, applyInsurance);

    return {
      estimatedAnnualSalary,
      percentBonusWon,
      fixedBonusWon,
      voucherWon,
      totalGross,
      tax,
      bonusToSalaryRatio: estimatedAnnualSalary > 0 ? (totalGross / estimatedAnnualSalary) * 100 : 0,
    };
  }, [monthlyBasicManwon, customMode, bonusPctOverride, fixedOverride, creditRate, applyInsurance, annualOverrideManwon, scenario]);

  // GA4 calc_start/calc_success v2 — 현대차 성과급 계산기와 같은 훅(방문당 1회, 입력값·금액 미전송).
  const inputsValid = Number.isFinite(monthlyBasicManwon) && monthlyBasicManwon > 0
    && Number.isFinite(annualOverrideManwon) && annualOverrideManwon >= 0
    && Number.isFinite(creditRate) && creditRate >= 0 && creditRate <= 50
    && (!customMode || [bonusPctOverride, fixedOverride].every((value) => Number.isFinite(value) && value >= 0));
  const measurement = useCalculatorMeasurement({
    calcType: "hyundai-rotem-bonus",
    valid: inputsValid && [calc.totalGross, calc.tax.net, calc.tax.totalDeductions].every(Number.isFinite),
    resultKey: calc,
  });

  return (
    <div className="space-y-6 lg:grid lg:grid-cols-2 lg:grid-rows-[repeat(3,min-content)_1fr] lg:items-start lg:gap-6 lg:space-y-0">
      <section {...measurement.inputProps} className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4">1단계 · 시나리오 선택</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-3">
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setScenarioId(s.id);
                setCustomMode(false);
              }}
              aria-pressed={scenarioId === s.id && !customMode}
              className={`p-4 rounded-xl border-2 text-left transition ${
                scenarioId === s.id && !customMode
                  ? "border-primary bg-primary/10"
                  : "border-canvas-deep hover:border-primary/40"
              }`}
            >
              <div className="font-bold text-sm">{s.label}</div>
              <div className="text-xs text-faint mt-1 leading-relaxed">{s.desc}</div>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setCustomMode(!customMode)}
          aria-pressed={customMode}
          className={`mt-3 w-full p-3 rounded-xl border-2 text-sm font-bold transition ${
            customMode ? "border-primary bg-primary/10" : "border-canvas-deep hover:border-primary/40"
          }`}
        >
          직접 입력 (커스텀 시나리오)
        </button>
        {customMode && (
          <div className="mt-3 space-y-3 p-4 rounded-xl bg-canvas/30">
            <Row label="성과금 % (월 기본급 대비)">
              <NumberInput
                allowNegative={false}
                aria-label="성과금 % (월 기본급 대비)"
                type="number"
                value={bonusPctOverride}
                onChange={(e) => setBonusPctOverride(Number(e.target.value) || 0)}
                step="10"
                className="w-32 p-2 rounded border border-canvas-deep tabular-nums"
              />
              <span className="text-sm">%</span>
            </Row>
            <Row label="정액 (원)">
              <NumberInput
                allowNegative={false}
                aria-label="정액 (원)"
                type="number"
                value={fixedOverride}
                onChange={(e) => setFixedOverride(Number(e.target.value) || 0)}
                step="100000"
                className="w-40 p-2 rounded border border-canvas-deep tabular-nums"
              />
            </Row>
          </div>
        )}
      </section>

      <section {...measurement.inputProps} className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4">2단계 · 본인 월 기본급</h2>
        <AmountField label="월 기본급 (만원)" value={monthlyBasicManwon} onChange={setMonthlyBasicManwon} unit="만원" min={100} max={1000} step={10}
          chips={[300, 400, 500, 600, 700]} chipText={(m) => `${m}만`} />
        <p className="mt-2 text-xs text-faint">
          세율 추정용 연봉 = <strong>{fmtEok(calc.estimatedAnnualSalary)}</strong>
          {annualOverrideManwon > 0 ? " (직접 입력값)" : " (기본급 × 18 자동 추정)"}
          {" · "}보도된 조합원 평균 3,380만원을 2025 타결안 산식으로 역산하면 월 기본급
          약 390만원 수준입니다.
        </p>
      </section>

      <TaxAssumptions open={showAdvanced} onToggle={() => setShowAdvanced(!showAdvanced)}
        creditRate={creditRate} onCreditRate={setCreditRate} applyInsurance={applyInsurance} onApplyInsurance={setApplyInsurance}
        inputProps={measurement.inputProps}>
        <Row label="연봉 직접 입력 (만원)">
          <NumberInput
            allowNegative={false}
            aria-label="연봉 직접 입력 (만원)"
            type="number"
            value={annualOverrideManwon}
            onChange={(e) => setAnnualOverrideManwon(Number(e.target.value) || 0)}
            step="100"
            min="0"
            className="w-40 p-2 rounded border border-canvas-deep tabular-nums"
          />
          <span className="text-xs text-faint">0 = 기본급 × 18 자동 추정</span>
        </Row>
      </TaxAssumptions>

      <BonusResult
        resultRef={measurement.resultRef}
        gross={calc.totalGross}
        tax={calc.tax}
        grossLabel="총 성과급 (세전)"
        grossNote={<>추정 연봉 대비 <strong>{calc.bonusToSalaryRatio.toFixed(0)}%</strong></>}
        parts={[
          { label: "정률 성과금", value: calc.percentBonusWon, note: `= 월 기본급 ${monthlyBasicManwon}만 × ${customMode ? bonusPctOverride : scenario.bonusPercent}%` },
          { label: "정액 성과금", value: calc.fixedBonusWon, note: "임단협 합의 명시 정액" },
          { label: "온누리상품권", value: calc.voucherWon, note: calc.voucherWon > 0 ? "2025 타결안 포함분" : "해당 시나리오 없음" },
        ]}
      />
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-bold text-faint w-32">{label}</span>
      {children}
    </div>
  );
}
