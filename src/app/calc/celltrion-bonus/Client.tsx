"use client";

import { useMemo, useState } from "react";
import { calcBonusNet, DEFAULT_BONUS_CREDIT_RATE } from "@/lib/bonusTaxCalc";
import NumberInput from "@/components/NumberInput";
import AmountField from "@/components/calc/AmountField";
import BonusResult from "@/components/calc/BonusResult";
import TaxAssumptions from "@/components/calc/TaxAssumptions";

// 셀트리온 경영성과급 시나리오.
// 연 1회 경영성과급(보도에서는 초과이익 성과급 PS) — 기본급 연봉 대비 % 책정, 인사평가 등급별
// 차등이며 보도 수치는 최고 등급 상한 기준. 지급 시기는 연초 1월.
// 2025년 실적분부터 1월 약 43% 선지급 + 3월 평가 확정 후 잔여 지급 구조 보도.
const SCENARIOS = [
  {
    id: "2025-perf",
    label: "2025년 실적분 (2026년 1월 지급)",
    rate: 50,
    prepaidRate: 43,
    desc: "최대 50% 수준 · 1월 약 43% 선지급 + 3월 평가 확정 후 잔여 지급 (데일리메디 2026-02-02)",
  },
  {
    id: "2024-perf",
    label: "2024년 실적분 (2025-01-08 지급)",
    rate: 53,
    prepaidRate: 0,
    desc: "최고 등급 연봉의 최대 53% — 역대 최대. 2024년 3분기 누적 매출이 2023년 연간 매출 초과.",
  },
  {
    id: "2023-perf",
    label: "2023년 실적분 (2024년 초 지급)",
    rate: 42,
    prepaidRate: 0,
    desc: "연봉의 42% (파이낸셜뉴스 2025-01-05 · 알티케이뉴스 2025-01-08 보도)",
  },
] as const;

const DEFAULT_SALARY_MANWON = 5_000; // 기본급 연봉 5,000만원

export default function CelltrionBonusClient() {
  const [scenarioId, setScenarioId] = useState<(typeof SCENARIOS)[number]["id"]>("2025-perf");
  const [baseSalaryManwon, setBaseSalaryManwon] = useState(DEFAULT_SALARY_MANWON);

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [rateOverride, setRateOverride] = useState(50);
  const [customMode, setCustomMode] = useState(false);
  const [creditRate, setCreditRate] = useState(DEFAULT_BONUS_CREDIT_RATE);
  const [applyInsurance, setApplyInsurance] = useState(true);

  const scenario = SCENARIOS.find((s) => s.id === scenarioId)!;

  const calc = useMemo(() => {
    const baseSalaryWon = baseSalaryManwon * 10_000;

    const rate = customMode ? rateOverride : scenario.rate;
    const totalGross = baseSalaryWon * (rate / 100);

    // 2025년 실적분: 1월 약 43% 선지급 + 3월 평가 확정 후 잔여 (커스텀 모드 제외)
    const prepaidWon =
      !customMode && scenario.prepaidRate > 0
        ? baseSalaryWon * (scenario.prepaidRate / 100)
        : 0;
    const remainderWon = prepaidWon > 0 ? Math.max(0, totalGross - prepaidWon) : 0;

    const tax = calcBonusNet(baseSalaryWon, totalGross, creditRate, applyInsurance);

    return {
      baseSalaryWon,
      rate,
      totalGross,
      prepaidWon,
      remainderWon,
      tax,
    };
  }, [baseSalaryManwon, customMode, rateOverride, creditRate, applyInsurance, scenario]);

  return (
    <div className="space-y-6 lg:grid lg:grid-cols-2 lg:grid-rows-[repeat(3,min-content)_1fr] lg:items-start lg:gap-6 lg:space-y-0">
      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4">1단계 · 시나리오 선택</h2>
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
            <Row label="지급률 (기본급 연봉 대비)">
              <NumberInput
                allowNegative={false}
                aria-label="지급률 (기본급 연봉 대비)"
                type="number"
                value={rateOverride}
                onChange={(e) => setRateOverride(Number(e.target.value) || 0)}
                step="1"
                min="0"
                className="w-32 p-2 rounded border border-canvas-deep tabular-nums"
              />
              <span className="text-sm">%</span>
            </Row>
            <p className="text-xs text-faint">
              보도 수치는 인사평가 최고 등급 상한입니다. 본인 등급에 맞춰 지급률을 낮춰 시뮬레이션해 보세요.
            </p>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4">2단계 · 본인 기본급 연봉</h2>
        <AmountField label="기본급 연봉 (만원)" value={baseSalaryManwon} onChange={setBaseSalaryManwon} unit="만원" min={2000} max={20000} step={100}
          chips={[3000, 4000, 5000, 6000, 8000]} chipText={(m) => `${m.toLocaleString("ko-KR")}만`} />
        <p className="mt-2 text-xs text-faint">
          셀트리온 성과급은 <strong>성과급·수당을 제외한 기본급 연봉</strong> 대비 %로 책정된다고
          보도됐습니다. 계약 연봉이 아닌 기본급 연봉을 입력하세요.
        </p>
      </section>

      <TaxAssumptions open={showAdvanced} onToggle={() => setShowAdvanced(!showAdvanced)}
        creditRate={creditRate} onCreditRate={setCreditRate} applyInsurance={applyInsurance} onApplyInsurance={setApplyInsurance} />

      <BonusResult
        gross={calc.totalGross}
        tax={calc.tax}
        grossLabel="총 성과급 (세전)"
        grossNote={<>기본급 연봉 대비 <strong>{calc.rate}%</strong></>}
        parts={[
          { label: "적용 지급률", text: `${calc.rate}%`, note: "기본급 연봉 대비 · 보도 수치는 최고 등급 상한" },
          { label: "성과급 산정액", value: calc.totalGross, note: `= 기본급 연봉 ${baseSalaryManwon.toLocaleString("ko-KR")}만 × ${calc.rate}%` },
          ...(calc.prepaidWon > 0 ? [
            { label: "1월 선지급분 (약 43%)", value: calc.prepaidWon, note: "2025년 실적분부터 1월 선지급 구조 보도" },
            { label: "잔여 지급분", value: calc.remainderWon, note: "3월 인사평가 확정 후 지급 검토 (등급별 차등)" },
          ] : []),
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
