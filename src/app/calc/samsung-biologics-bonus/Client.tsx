"use client";

import { useMemo, useState } from "react";
import { Coins } from "lucide-react";
import { calcBonusNet, DEFAULT_BONUS_CREDIT_RATE, fmtManwon } from "@/lib/bonusTaxCalc";
import NumberInput from "@/components/NumberInput";
import AmountField from "@/components/calc/AmountField";
import BonusResult from "@/components/calc/BonusResult";
import TaxAssumptions from "@/components/calc/TaxAssumptions";

// 삼성바이오로직스 OPI 지급 이력 (보도 기준)
// - 2025 실적분: 연봉의 50% 상한 (아시아경제 2025-12-27, 산경투데이·컨슈머타임스 2025-12-26) — 2026년 1월 지급분
// - 2024 실적분: 연봉의 50% 상한 (한국경제 2025-07-08)
const SCENARIOS = [
  {
    id: "2025-cap",
    label: "2025 실적분 · 50% (상한)",
    percent: 50,
    hint: "2026-01 지급 · 아시아경제",
  },
  {
    id: "2024-cap",
    label: "2024 실적분 · 50% (상한)",
    percent: 50,
    hint: "2025-01 지급 · 한국경제",
  },
] as const;

const DEFAULT_SALARY_MANWON = 8000;
const BASIC_RATIO = 20; // 삼성 표준 — TAI 기준 월 기본급 = 연봉 / 20
const TAI_H1_CONFIRMED = 100; // 2025 상반기 TAI 100% 확정 (한국경제 등 2025-07-08)
const TAI_H2_DEFAULT = 50; // 2025 하반기 50% 수준 보도(쿠키뉴스 2026-06-11, 2026-11-18 재확인) — 조정 가능

export default function SamsungBiologicsBonusClient() {
  const [scenarioId, setScenarioId] = useState<(typeof SCENARIOS)[number]["id"]>("2025-cap");
  const [salaryManwon, setSalaryManwon] = useState(DEFAULT_SALARY_MANWON);
  const [includeTai, setIncludeTai] = useState(true);
  const [taiH1Percent, setTaiH1Percent] = useState(TAI_H1_CONFIRMED);
  const [taiH2Percent, setTaiH2Percent] = useState(TAI_H2_DEFAULT);
  const [customMode, setCustomMode] = useState(false);
  const [customOpiPercent, setCustomOpiPercent] = useState(50);

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [creditRate, setCreditRate] = useState(DEFAULT_BONUS_CREDIT_RATE);
  const [applyInsurance, setApplyInsurance] = useState(true);

  const scenario = SCENARIOS.find((s) => s.id === scenarioId)!;

  const calc = useMemo(() => {
    const salaryWon = salaryManwon * 10_000;
    const monthlyBasicWon = salaryWon / BASIC_RATIO;
    const opiPct = customMode ? customOpiPercent : scenario.percent;

    // OPI: 연봉 × %
    const opiWon = salaryWon * (opiPct / 100);
    // TAI: 월 기본급 × (상반기 % + 하반기 %)
    const taiWon = includeTai
      ? monthlyBasicWon * ((taiH1Percent + taiH2Percent) / 100)
      : 0;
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
  }, [salaryManwon, includeTai, taiH1Percent, taiH2Percent, customMode, customOpiPercent, creditRate, applyInsurance, scenario]);

  return (
    <div className="space-y-6 lg:grid lg:grid-cols-2 lg:grid-rows-[repeat(4,min-content)_1fr] lg:items-start lg:gap-6 lg:space-y-0">
      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4">1단계 · OPI 시나리오</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-3">
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => { setScenarioId(s.id); setCustomMode(false); }}
              aria-pressed={scenarioId === s.id && !customMode}
              className={`p-4 rounded-xl border-2 text-left transition ${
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
          onClick={() => setCustomMode(!customMode)}
          aria-pressed={customMode}
          className={`mt-3 w-full p-3 rounded-xl border-2 text-sm font-bold transition ${
            customMode ? "border-primary bg-primary/10" : "border-canvas-deep hover:border-primary/40"
          }`}
        >
          직접 OPI % 입력 (향후 연도 가정)
        </button>
        {customMode && (
          <div className="mt-3 p-4 rounded-xl bg-canvas/30 flex items-center gap-2">
            <span className="text-sm font-bold w-32">OPI (연봉 대비)</span>
            <NumberInput
              type="number"
              aria-label="OPI 지급률 (연봉 대비 %)"
              allowNegative={false}
              value={customOpiPercent}
              onChange={(e) => setCustomOpiPercent(Math.min(50, Number(e.target.value) || 0))}
              step="1" min="0" max="50"
              className="flex-1 p-2 rounded border border-canvas-deep tabular-nums text-lg font-bold"
            />
            <span className="text-sm font-bold">%</span>
          </div>
        )}
        <p className="mt-3 text-xs text-faint">
          2024·2025 실적분 모두 상한(연봉의 50%) 도달 — 보도 확인값. 향후 연도는
          미확정이므로 직접 입력으로 가정 비교 가능.
        </p>
      </section>

      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4">2단계 · 본인 연봉</h2>
        <AmountField label="연 기본 연봉 (만원)" value={salaryManwon} onChange={setSalaryManwon} unit="만원" min={2000} max={20000} step={100}
          chips={[5000, 7000, 9000, 11400, 15000]} chipText={(m) => `${(m / 10000).toFixed(2).replace(/\.?0+$/, "")}억`} />
        <p className="mt-2 text-xs text-faint">
          기본급(TAI 기준) = 연봉 ÷ 20 = <strong>{fmtManwon(calc.monthlyBasicWon)}</strong> ·
          2025 사업보고서 평균 보수 1억 1,400만원 (MTN 2026-03-19)
        </p>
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
            <p className="font-bold">TAI 포함 (월 기본급 × 상·하반기 각 최대 100%)</p>
            <p className="text-xs text-faint mt-0.5">
              2025 상반기 100% 확정 (한국경제 등 2025-07-08). 하반기 50% 수준
              보도 (쿠키뉴스 2026-06-11).
            </p>
          </div>
        </label>
        {includeTai && (
          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="ms-samsung-biologics-bonus-field-0" className="block text-sm font-bold mb-2">
                상반기 TAI: <span className="text-primary">{taiH1Percent}%</span>
                <span className="ml-2 text-[10px] font-normal text-faint">2025년 100% 확정 지급</span>
              </label>
              <input id="ms-samsung-biologics-bonus-field-0"
                type="range" min={0} max={100} step={25}
                value={taiH1Percent}
                onChange={(e) => setTaiH1Percent(Number(e.target.value))}
                className="w-full accent-primary"
              />
            </div>
            <div>
              <label htmlFor="ms-samsung-biologics-bonus-field-1" className="block text-sm font-bold mb-2">
                하반기 TAI: <span className="text-primary">{taiH2Percent}%</span>
                <span className="ml-2 text-[10px] font-normal text-faint">2025년 50% 수준 보도</span>
              </label>
              <input id="ms-samsung-biologics-bonus-field-1"
                type="range" min={0} max={100} step={25}
                value={taiH2Percent}
                onChange={(e) => setTaiH2Percent(Number(e.target.value))}
                className="w-full accent-primary"
              />
            </div>
          </div>
        )}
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
          { label: "TAI", value: calc.taiWon, note: includeTai ? `월 기본 × (상 ${taiH1Percent}% + 하 ${taiH2Percent}%)` : "포함 안 함" },
        ]}
      />
    </div>
  );
}
