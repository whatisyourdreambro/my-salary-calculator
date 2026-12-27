"use client";

import { useMemo, useState } from "react";
import { Coins } from "lucide-react";
import { calcBonusNet, DEFAULT_BONUS_CREDIT_RATE, fmtManwon } from "@/lib/bonusTaxCalc";
import NumberInput from "@/components/NumberInput";
import AmountField from "@/components/calc/AmountField";
import BonusResult from "@/components/calc/BonusResult";
import TaxAssumptions from "@/components/calc/TaxAssumptions";

// 삼성디스플레이 OPI 시나리오 — 보도 확인값만 사용
// 36%: 2025년 실적분, 2026-01-30 지급, 전 사업부 공통 (연합뉴스·디지털타임스 2026-01-28)
// 40%: 2024년 실적분, 2025년 1월 지급 (연합뉴스 2026-01-28 기사 내 전년 수치 인용)
// 50%: 제도상 상한 (초과이익의 20% 재원 내 연봉의 최대 50%)
const OPI_SCENARIOS = [
  { id: "2026-paid", label: "2025 실적분 36%", percent: 36, hint: "2026-01-30 지급 · 전 사업부 공통 (확정)" },
  { id: "2025-paid", label: "2024 실적분 40%", percent: 40, hint: "2025년 1월 지급" },
  { id: "max", label: "상한 50%", percent: 50, hint: "제도상 최대치 시나리오" },
] as const;

const OPI_MAX_PERCENT = 50; // 제도상 상한 (연봉의 최대 50%)
const DEFAULT_SALARY_MANWON = 8000;
const BASIC_RATIO = 20; // 기본급 = 연봉 / 20 (삼성 표준)

// TAI 프리셋 근거:
// 기본값 75% 는 2026년 상·하반기 대형사업부 보도값이다(종전 50% 는 근거 없는 가정이라 첫 결과가 실제보다 적었다, 2026-12-25).
// 입력 칸 안내는 2026년 보도값 — 상반기 대형 75%·중소형 100% (뉴스핌·헤럴드경제 2026-07-06),
// 하반기 대형 75%·중소형 100% (연합뉴스·딜사이트경제TV 2026-12-22, 출처 URL 은 page.tsx 머리 주석)
const TAI_PRESETS = [0, 25, 50, 75, 100];

export default function SamsungDisplayBonusClient() {
  const [scenarioId, setScenarioId] = useState<(typeof OPI_SCENARIOS)[number]["id"]>("2026-paid");
  const [salaryManwon, setSalaryManwon] = useState(DEFAULT_SALARY_MANWON);
  const [taiH1Percent, setTaiH1Percent] = useState(75);
  const [taiH2Percent, setTaiH2Percent] = useState(75);
  const [customMode, setCustomMode] = useState(false);
  const [customOpiPercent, setCustomOpiPercent] = useState(36);

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [creditRate, setCreditRate] = useState(DEFAULT_BONUS_CREDIT_RATE);
  const [applyInsurance, setApplyInsurance] = useState(true);

  const scenario = OPI_SCENARIOS.find((s) => s.id === scenarioId)!;
  const opiPct = customMode ? customOpiPercent : scenario.percent;

  const calc = useMemo(() => {
    const salaryWon = salaryManwon * 10_000;
    const monthlyBasicWon = salaryWon / BASIC_RATIO;

    // OPI: 연봉 × %
    const opiWon = salaryWon * (opiPct / 100);
    // TAI: 월 기본급 × 반기별 % (상·하반기 각 1회)
    const taiH1Won = monthlyBasicWon * (taiH1Percent / 100);
    const taiH2Won = monthlyBasicWon * (taiH2Percent / 100);
    const totalGross = opiWon + taiH1Won + taiH2Won;

    const tax = calcBonusNet(salaryWon, totalGross, creditRate, applyInsurance);

    return {
      monthlyBasicWon,
      opiWon,
      taiH1Won,
      taiH2Won,
      totalGross,
      tax,
      bonusToSalaryRatio: salaryWon > 0 ? (totalGross / salaryWon) * 100 : 0,
    };
  }, [salaryManwon, opiPct, taiH1Percent, taiH2Percent, creditRate, applyInsurance]);

  return (
    <div className="space-y-6 lg:grid lg:grid-cols-2 lg:grid-rows-[repeat(4,min-content)_1fr] lg:items-start lg:gap-6 lg:space-y-0">
      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4">1단계 · OPI 시나리오 (연봉 대비 %)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-2 gap-2">
          {OPI_SCENARIOS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => { setScenarioId(s.id); setCustomMode(false); }}
              aria-pressed={scenarioId === s.id && !customMode}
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
          onClick={() => setCustomMode(!customMode)}
          aria-pressed={customMode}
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
              aria-label="OPI 직접 입력 (연봉 대비 %)"
              type="number"
              value={customOpiPercent}
              allowNegative={false}
              onChange={(e) => setCustomOpiPercent(Math.min(OPI_MAX_PERCENT, Number(e.target.value) || 0))}
              step="1" min="0" max={OPI_MAX_PERCENT}
              className="min-w-0 flex-1 p-2 rounded border border-canvas-deep tabular-nums text-lg font-bold"
            />
            <span className="text-sm font-bold">%</span>
          </div>
        )}
        <p className="mt-2 text-xs text-faint">
          삼성디스플레이 OPI는 사업부(대형·중소형) 구분 없이 <strong>전 사업부 공통 지급률</strong>이
          적용됩니다 (2026-01 지급분 기준 보도).
        </p>
      </section>

      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4">2단계 · 본인 연봉</h2>
        <AmountField label="연 기본 연봉 (만원)" value={salaryManwon} onChange={setSalaryManwon} unit="만원" min={2000} max={20000} step={100}
          chips={[5500, 7000, 8500, 10000, 12000]} chipText={(m) => `${(m / 10000).toFixed(2).replace(/\.?0+$/, "")}억`} />
        <p className="mt-2 text-xs text-faint">
          기본급(TAI 기준) = 연봉 ÷ 20 = <strong>{fmtManwon(calc.monthlyBasicWon)}</strong>
        </p>
      </section>

      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4 flex items-center gap-2">
          <Coins className="w-5 h-5 text-primary" />
          3단계 · TAI (월 기본급 대비 %, 반기별)
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-4">
          <TaiInput
            label="상반기 TAI (7월 지급)"
            value={taiH1Percent}
            onChange={setTaiH1Percent}
            note="2026 상반기: 대형 75%·중소형 100% 확정 (뉴스핌·헤럴드경제 2026-07-06)"
          />
          <TaiInput
            label="하반기 TAI (12월 지급)"
            value={taiH2Percent}
            onChange={setTaiH2Percent}
            note="2026 하반기: 대형 75%·중소형 100% 확정 (연합뉴스 2026-12-22)"
          />
        </div>
        <p className="mt-3 text-xs text-faint">
          TAI는 상·하반기 각 1회, 월 기본급의 최대 100%까지 사업부별 차등 지급됩니다.
        </p>
      </section>

      <TaxAssumptions open={showAdvanced} onToggle={() => setShowAdvanced(!showAdvanced)}
        creditRate={creditRate} onCreditRate={setCreditRate} applyInsurance={applyInsurance} onApplyInsurance={setApplyInsurance} />

      <BonusResult
        gross={calc.totalGross}
        tax={calc.tax}
        grossLabel="OPI + TAI (세전)"
        grossNote={<>본인 연봉 대비 <strong>{calc.bonusToSalaryRatio.toFixed(0)}%</strong></>}
        parts={[
          { label: "OPI", value: calc.opiWon, note: `연봉 × ${opiPct}%` },
          { label: "TAI 상반기", value: calc.taiH1Won, note: `월 기본급 × ${taiH1Percent}%` },
          { label: "TAI 하반기", value: calc.taiH2Won, note: `월 기본급 × ${taiH2Percent}%` },
        ]}
      />
    </div>
  );
}

function TaiInput({
  label,
  value,
  onChange,
  note,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  note: string;
}) {
  return (
    <div className="rounded-xl border border-canvas-deep p-4">
      <label className="block">
        <span className="text-sm font-bold">{label}</span>
        <div className="flex items-center gap-2 mt-2">
          <NumberInput
            type="number"
            value={value}
            allowNegative={false}
            onChange={(e) => onChange(Math.min(100, Number(e.target.value) || 0))}
            step="5" min="0" max="100"
            className="min-w-0 flex-1 p-2 rounded border border-canvas-deep tabular-nums text-lg font-bold focus:outline-none focus:border-primary"
          />
          <span className="text-sm font-bold">%</span>
        </div>
      </label>
      <div className="mt-2 grid grid-cols-5 gap-1">
        {TAI_PRESETS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            aria-pressed={value === p}
            className={`py-1 rounded border text-[11px] font-bold transition ${
              value === p
                ? "border-primary bg-primary/10 text-primary"
                : "border-canvas-deep hover:border-primary/40"
            }`}
          >
            {p}%
          </button>
        ))}
      </div>
      <p className="text-[10px] text-faint mt-2 leading-relaxed">{note}</p>
    </div>
  );
}
