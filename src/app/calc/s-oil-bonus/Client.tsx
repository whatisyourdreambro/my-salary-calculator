"use client";

import { useMemo, useState } from "react";
import { calcBonusNet, DEFAULT_BONUS_CREDIT_RATE, fmtEok } from "@/lib/bonusTaxCalc";
import NumberInput from "@/components/NumberInput";
import AmountField from "@/components/calc/AmountField";
import BonusResult from "@/components/calc/BonusResult";
import TaxAssumptions from "@/components/calc/TaxAssumptions";

// S-OIL 연 1회 경영성과급 — 최근 지급 실적 시나리오 (보도 기준)
const SCENARIOS = [
  {
    id: "2024-perf",
    label: "2024년 실적분 · 250% (2025-02 지급 확정)",
    bonusPercent: 250,
    desc: "영업이익 4,606억원(전년비 -66%) → 기본급 250% 확정. 데일리한국·네이트뉴스 2025-02-20 보도.",
  },
  {
    id: "2023-perf",
    label: "2023년 실적분 · 800% (2024년 초 지급)",
    bonusPercent: 800,
    desc: "데일리한국 2025-02-20 기사 내 전년 비교 인용 (250%는 800% 대비 550%p 감소).",
  },
  {
    id: "2022-perf",
    label: "2022년 실적분 · 1,500% (2023년 초 지급)",
    bonusPercent: 1500,
    // 시사오늘의 1,470% 는 2021년 실적분(2022-03-02 보도)이다 — 같은 해의 매체 간 차이가 아니다(2026-12-25 정정)
    desc: "파이낸셜뉴스 2024-02-05 기사 내 인용.",
  },
] as const;

const DEFAULT_BASIC_MANWON = 600;
// 연봉 근사 = 월 기본급 × 20 (12개월 + 생산직 채용공고 기준 별도 상여금 800%)
const ANNUAL_MULTIPLIER = 20;

export default function SOilBonusClient() {
  const [scenarioId, setScenarioId] =
    useState<(typeof SCENARIOS)[number]["id"]>("2024-perf");
  const [monthlyBasicManwon, setMonthlyBasicManwon] =
    useState(DEFAULT_BASIC_MANWON);

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [bonusPctOverride, setBonusPctOverride] = useState(250);
  const [customMode, setCustomMode] = useState(false);
  const [creditRate, setCreditRate] = useState(DEFAULT_BONUS_CREDIT_RATE);
  const [applyInsurance, setApplyInsurance] = useState(true);

  const scenario = SCENARIOS.find((s) => s.id === scenarioId)!;

  const calc = useMemo(() => {
    const monthlyBasicWon = monthlyBasicManwon * 10_000;
    const estimatedAnnualSalary = monthlyBasicWon * ANNUAL_MULTIPLIER;

    const bp = customMode ? bonusPctOverride : scenario.bonusPercent;
    const totalGross = monthlyBasicWon * (bp / 100);
    const tax = calcBonusNet(
      estimatedAnnualSalary,
      totalGross,
      creditRate,
      applyInsurance,
    );

    return {
      estimatedAnnualSalary,
      appliedPercent: bp,
      totalGross,
      tax,
      bonusToSalaryRatio:
        estimatedAnnualSalary > 0
          ? (totalGross / estimatedAnnualSalary) * 100
          : 0,
    };
  }, [
    monthlyBasicManwon,
    customMode,
    bonusPctOverride,
    creditRate,
    applyInsurance,
    scenario,
  ]);

  return (
    <div className="space-y-6 lg:grid lg:grid-cols-2 lg:grid-rows-[repeat(3,min-content)_1fr] lg:items-start lg:gap-6 lg:space-y-0">
      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4">1단계 · 지급률 시나리오 선택</h2>
        <div className="grid sm:grid-cols-3 lg:grid-cols-1 gap-3">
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
              <div className="text-xs text-faint mt-1 leading-relaxed">
                {s.desc}
              </div>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setCustomMode(!customMode)}
          aria-pressed={customMode}
          className={`mt-3 w-full p-3 rounded-xl border-2 text-sm font-bold transition ${
            customMode
              ? "border-primary bg-primary/10"
              : "border-canvas-deep hover:border-primary/40"
          }`}
        >
          직접 입력 (커스텀 지급률)
        </button>
        {customMode && (
          <div className="mt-3 p-4 rounded-xl bg-canvas/30">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-faint w-40">
                성과급 % (월 기본급 대비)
              </span>
              <NumberInput
                type="number"
                aria-label="성과급 지급률 (월 기본급 대비 %)"
                allowNegative={false}
                value={bonusPctOverride}
                onChange={(e) =>
                  setBonusPctOverride(Number(e.target.value) || 0)
                }
                step="10"
                min="0"
                className="w-32 p-2 rounded border border-canvas-deep tabular-nums"
              />
              <span className="text-sm">%</span>
            </div>
            <p className="mt-2 text-xs text-faint">
              예: 2021년 실적분 1,470%(시사오늘 2022-03-02)는 1470 입력.
              2025년 실적분(2026년 지급)은 지급률 보도가 없어 기본
              시나리오에 없습니다.
            </p>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4">2단계 · 본인 월 기본급</h2>
        <AmountField label="월 기본급 (만원)" value={monthlyBasicManwon} onChange={setMonthlyBasicManwon} unit="만원" min={100} max={1000} step={10}
          chips={[400, 500, 600, 700, 800]} chipText={(m) => `${m}만`} />
        <p className="mt-2 text-xs text-faint">
          추정 연봉(기본급 × {ANNUAL_MULTIPLIER} = 12개월 + 상여 800%) ={" "}
          <strong>{fmtEok(calc.estimatedAnnualSalary)}</strong> — 세금 계산용
          근사치입니다.
        </p>
      </section>

      <TaxAssumptions open={showAdvanced} onToggle={() => setShowAdvanced(!showAdvanced)}
        creditRate={creditRate} onCreditRate={setCreditRate} applyInsurance={applyInsurance} onApplyInsurance={setApplyInsurance} />

      <BonusResult
        gross={calc.totalGross}
        tax={calc.tax}
        grossLabel="총 성과급 (세전)"
        grossNote={<>추정 연봉 대비 <strong>{calc.bonusToSalaryRatio.toFixed(0)}%</strong> · 월 기본급 {(calc.appliedPercent / 100).toFixed(1)}개월치</>}
        parts={[
          { label: "적용 지급률", text: `${calc.appliedPercent.toLocaleString()}%`, note: customMode ? "직접 입력 지급률" : scenario.label },
          { label: "정률 경영성과급 (세전)", value: calc.totalGross, note: `= 월 기본급 ${monthlyBasicManwon}만 × ${calc.appliedPercent.toLocaleString()}%` },
        ]}
      />
    </div>
  );
}
