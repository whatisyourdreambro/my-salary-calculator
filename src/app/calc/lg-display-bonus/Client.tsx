"use client";

import { useMemo, useState } from "react";
import { calcBonusNet, DEFAULT_BONUS_CREDIT_RATE } from "@/lib/bonusTaxCalc";
import NumberInput from "@/components/NumberInput";
import AmountField from "@/components/calc/AmountField";
import BonusResult from "@/components/calc/BonusResult";
import TaxAssumptions from "@/components/calc/TaxAssumptions";

// LG디스플레이 경영성과급 시나리오 (정률형 — 기본급의 %)
// 수치 출처: EBN·한국경제·아주경제·서울경제TV 2026-01-29 보도(150%),
// MTN 2015-01-30 보도(과거 300% 이력). 적자 연도(FY2022~FY2024)는 미지급.
const SCENARIOS = [
  {
    id: "2026-actual",
    label: "FY2025 실적분 (2026년 2월 실제 지급)",
    bonusPercent: 150,
    desc: "기본급의 150% — 전 사업부 일괄, 4년 만의 지급 재개 (EBN·한국경제 2026-01-29 보도)",
  },
  {
    id: "deficit",
    label: "적자 시나리오 (FY2022~FY2024 실제)",
    bonusPercent: 0,
    desc: "3년 연속 영업적자로 경영성과급 미지급 — 0% (EBN·한국경제 2026-01-29 보도)",
  },
  {
    id: "2015-ref",
    label: "과거 호황 이력 (2015년 1월, 참고용)",
    bonusPercent: 300,
    desc: "월 기본급의 300% 지급 (MTN 2015-01-30 보도). 참고용입니다.",
  },
] as const;

const DEFAULT_BASIC_MANWON = 400; // 월 기본급(만원) 기본값
const DEFAULT_ANNUAL_MANWON = 8600; // 연봉(만원) 기본값 — FY2025 사업보고서 평균 약 8,600만원 (DART rcpNo 20260311003822)

export default function LgDisplayBonusClient() {
  const [scenarioId, setScenarioId] =
    useState<(typeof SCENARIOS)[number]["id"]>("2026-actual");
  const [monthlyBasicManwon, setMonthlyBasicManwon] =
    useState(DEFAULT_BASIC_MANWON);
  const [annualSalaryManwon, setAnnualSalaryManwon] =
    useState(DEFAULT_ANNUAL_MANWON);

  const [customMode, setCustomMode] = useState(false);
  const [bonusPctOverride, setBonusPctOverride] = useState(150);

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [creditRate, setCreditRate] = useState(DEFAULT_BONUS_CREDIT_RATE);
  const [applyInsurance, setApplyInsurance] = useState(true);

  const scenario = SCENARIOS.find((s) => s.id === scenarioId)!;
  const activePercent = customMode ? bonusPctOverride : scenario.bonusPercent;

  const calc = useMemo(() => {
    const monthlyBasicWon = monthlyBasicManwon * 10_000;
    const annualSalaryWon = annualSalaryManwon * 10_000;

    const grossBonusWon = monthlyBasicWon * (activePercent / 100);
    const tax = calcBonusNet(
      annualSalaryWon,
      grossBonusWon,
      creditRate,
      applyInsurance,
    );

    return {
      annualSalaryWon,
      grossBonusWon,
      tax,
      bonusToSalaryRatio:
        annualSalaryWon > 0 ? (grossBonusWon / annualSalaryWon) * 100 : 0,
    };
  }, [
    monthlyBasicManwon,
    annualSalaryManwon,
    activePercent,
    creditRate,
    applyInsurance,
  ]);

  return (
    <div className="space-y-6 lg:grid lg:grid-cols-2 lg:grid-rows-[repeat(4,min-content)_1fr] lg:items-start lg:gap-6 lg:space-y-0">
      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4">1단계 · 지급률 시나리오 선택</h2>
        <div className="grid sm:grid-cols-3 lg:grid-cols-1 gap-3">
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={scenarioId === s.id && !customMode}
              onClick={() => {
                setScenarioId(s.id);
                setCustomMode(false);
              }}
              className={`p-4 rounded-xl border-2 text-left transition ${
                scenarioId === s.id && !customMode
                  ? "border-primary bg-primary/10"
                  : "border-canvas-deep hover:border-primary/40"
              }`}
            >
              <div className="font-bold text-sm">{s.label}</div>
              <div className="text-2xl font-black text-primary mt-1 tabular-nums">
                {s.bonusPercent}%
              </div>
              <div className="text-xs text-faint mt-1 leading-relaxed">
                {s.desc}
              </div>
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-pressed={customMode}
          onClick={() => setCustomMode(!customMode)}
          className={`mt-3 w-full p-3 rounded-xl border-2 text-sm font-bold transition ${
            customMode
              ? "border-primary bg-primary/10"
              : "border-canvas-deep hover:border-primary/40"
          }`}
        >
          직접 입력 (커스텀 지급률)
        </button>
        {customMode && (
          <div className="mt-3 flex items-center gap-2 p-4 rounded-xl bg-canvas/30">
            <span className="text-xs font-bold text-faint w-40">
              경영성과급 % (월 기본급 대비)
            </span>
            <NumberInput
              allowNegative={false}
              aria-label="경영성과급 % (월 기본급 대비)"
              type="number"
              value={bonusPctOverride}
              onChange={(e) => setBonusPctOverride(Number(e.target.value) || 0)}
              step="10"
              min="0"
              className="w-32 p-2 rounded border border-canvas-deep tabular-nums"
            />
            <span className="text-sm">%</span>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4">2단계 · 본인 월 기본급</h2>
        <AmountField label="월 기본급 (만원)" value={monthlyBasicManwon} onChange={setMonthlyBasicManwon} unit="만원" min={100} max={1000} step={10}
          chips={[300, 350, 400, 450, 500]} chipText={(m) => `${m}만`} />
        <p className="mt-2 text-xs text-faint">
          LG디스플레이 경영성과급은 <strong>고정급(기본급)의 %</strong>로
          지급됩니다 (한국경제 2026-01-29 보도). 급여명세서의 월 기본급을
          입력하세요.
        </p>
      </section>

      <section className="rounded-2xl border border-canvas-deep bg-white px-6 py-5 sm:p-8">
        <h2 className="text-xl font-black mb-4">
          3단계 · 본인 연봉 (세금 계산용)
        </h2>
        <AmountField label="연 기본 연봉 (만원)" value={annualSalaryManwon} onChange={setAnnualSalaryManwon} unit="만원" min={2000} max={20000} step={100}
          chips={[6000, 7000, 8000, 9000, 10000]} chipText={(m) => `${m.toLocaleString("ko-KR")}만`} />
        <p className="mt-2 text-xs text-faint">
          성과급은 연봉에 합산돼 누진세율이 적용되므로 연봉이 높을수록
          세금이 커집니다. 참고: FY2025 사업보고서 기준 평균연봉 8,600만원.
        </p>
      </section>

      <TaxAssumptions open={showAdvanced} onToggle={() => setShowAdvanced(!showAdvanced)}
        creditRate={creditRate} onCreditRate={setCreditRate} applyInsurance={applyInsurance} onApplyInsurance={setApplyInsurance} />

      <BonusResult
        title="내 경영성과급 계산 결과"
        gross={calc.grossBonusWon}
        tax={calc.tax}
        grossLabel="경영성과급 (세전)"
        grossNote={<>= 월 기본급 {monthlyBasicManwon.toLocaleString("ko-KR")}만원 × {activePercent}% · 연봉 대비 <strong>{calc.bonusToSalaryRatio.toFixed(1)}%</strong></>}
      >
        {activePercent === 0 && (
          <p className="mt-3 text-sm font-bold text-faint">
            적자 시나리오에서는 경영성과급이 지급되지 않습니다 —
            FY2022~FY2024 3년간 실제로 미지급이었습니다.
          </p>
        )}
      </BonusResult>
    </div>
  );
}
