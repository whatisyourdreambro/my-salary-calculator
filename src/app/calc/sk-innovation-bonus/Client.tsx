"use client";

import { useMemo, useState } from "react";
import { Building2, User } from "lucide-react";
import { calcBonusNet, DEFAULT_BONUS_CREDIT_RATE } from "@/lib/bonusTaxCalc";
import NumberInput from "@/components/NumberInput";
import AmountField from "@/components/calc/AmountField";
import BonusResult from "@/components/calc/BonusResult";
import Slider from "@/components/calc/Slider";
import TaxAssumptions from "@/components/calc/TaxAssumptions";

// ────────────────────────────────────────────────────────────
// SK이노베이션 성과급 시나리오 (공개 보도 기반 — 수치 창작 금지)
// FY2024 실적분(2025년 지급): 총 660% = PS 280 + LTI 70 + STI 190(7월) + 하반기 120
//   (디지털타임스 단독·EBN, 2025-02-06 / SBS Biz)
// 동시점 계열사 차등: SK엔무브 800% / SK어스온 400% / SK온 0% (EBN 2025-02-06)
// FY2023 실적분(2024년 지급): 계열사별 0~800%, 울산CLX PS 612% (뉴스핌 2024-02-16·이데일리 단독)
// FY2025 실적분은 2026년 초 지급(SBS Biz 2026-02-22: 전년보다 적게, SK온 미지급)됐지만 지급률이 보도되지 않아 시나리오에 넣지 않는다.
// ────────────────────────────────────────────────────────────

type Breakdown = { name: string; pct: number };

type Scenario = {
  id: string;
  label: string;
  year: string;
  totalPercent: number;
  breakdown: Breakdown[] | null;
  desc: string;
};

const SCENARIOS: Scenario[] = [
  {
    id: "fy2024-innovation",
    label: "SK이노베이션(울산CLX) 660%",
    year: "FY2024 실적 · 2025년 지급",
    totalPercent: 660,
    breakdown: [
      { name: "PS 초과이익분배금", pct: 280 },
      { name: "LTI 롱텀인센티브", pct: 70 },
      { name: "STI 단기성과급 (7월)", pct: 190 },
      { name: "하반기 추가분", pct: 120 },
    ],
    desc: "PS 280% + LTI 70% + STI 190%(7월) + 하반기 120% = 총 660% (디지털타임스 단독·EBN, 2025-02-06)",
  },
  {
    id: "fy2024-enmove",
    label: "SK엔무브 800% (계열 최대)",
    year: "FY2024 실적 · 2025년 지급",
    totalPercent: 800,
    breakdown: null,
    desc: "FY2024 계열사 중 최대 지급률 (EBN, 2025-02-06)",
  },
  {
    id: "fy2024-earthon",
    label: "SK어스온 400%",
    year: "FY2024 실적 · 2025년 지급",
    totalPercent: 400,
    breakdown: null,
    desc: "자원개발 계열 (EBN, 2025-02-06)",
  },
  {
    id: "fy2024-on",
    label: "SK온 0% (미지급)",
    year: "FY2024 실적 · 2025년 지급",
    totalPercent: 0,
    breakdown: null,
    desc: "2024년 1조 1,270억원 적자로 성과급 0% (EBN, 2025-02-06)",
  },
  {
    id: "fy2023-clx",
    label: "울산CLX PS 612% (전년 비교)",
    year: "FY2023 실적 · 2024년 지급",
    totalPercent: 612,
    breakdown: null,
    desc: "PS만 확인된 수치 — LTI·STI 등 타 구성 미포함 주의 (뉴스핌 2024-02-16·이데일리 단독)",
  },
];

const DEFAULT_BASIC_MANWON = 400; // 월 기본급 디폴트 400만원
const DEFAULT_SALARY_MANWON = 10_000; // 세후 계산용 연봉 디폴트 1억

export default function SkInnovationBonusClient() {
  const [scenarioId, setScenarioId] = useState<string>("fy2024-innovation");
  const [customMode, setCustomMode] = useState(false);
  const [customPct, setCustomPct] = useState(660);
  const [monthlyBasicManwon, setMonthlyBasicManwon] = useState(DEFAULT_BASIC_MANWON);
  const [annualSalaryManwon, setAnnualSalaryManwon] = useState(DEFAULT_SALARY_MANWON);

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [creditRate, setCreditRate] = useState(DEFAULT_BONUS_CREDIT_RATE);
  const [applyInsurance, setApplyInsurance] = useState(true);

  const scenario = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0];

  const calc = useMemo(() => {
    const monthlyBasicWon = monthlyBasicManwon * 10_000;
    const annualSalaryWon = annualSalaryManwon * 10_000;

    const pct = customMode ? customPct : scenario.totalPercent;
    const totalGross = monthlyBasicWon * (pct / 100);

    const breakdownWon =
      !customMode && scenario.breakdown
        ? scenario.breakdown.map((b) => ({
            ...b,
            amount: monthlyBasicWon * (b.pct / 100),
          }))
        : null;

    const tax = calcBonusNet(annualSalaryWon, totalGross, creditRate, applyInsurance);

    return {
      pct,
      monthlyBasicWon,
      annualSalaryWon,
      totalGross,
      breakdownWon,
      tax,
      bonusToSalaryRatio: annualSalaryWon > 0 ? (totalGross / annualSalaryWon) * 100 : 0,
    };
  }, [scenario, customMode, customPct, monthlyBasicManwon, annualSalaryManwon, creditRate, applyInsurance]);

  return (
    <div className="space-y-6 lg:grid lg:grid-cols-2 lg:grid-rows-[repeat(4,min-content)_1fr] lg:items-start lg:gap-6 lg:space-y-0">
      {/* 1. 시나리오 선택 */}
      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4 flex items-center gap-2">
          <Building2 className="w-5 h-5 text-primary" />
          1단계 · 지급 실적 시나리오 선택
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-3">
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
              <div className="text-xs font-bold leading-4 text-muted-blue">{s.year}</div>
              <div className="font-bold text-sm mt-0.5">{s.label}</div>
              <div className="text-xs text-faint mt-1 leading-relaxed">{s.desc}</div>
            </button>
          ))}
          <button
            type="button"
            aria-pressed={customMode}
            onClick={() => setCustomMode(true)}
            className={`p-4 rounded-xl border-2 text-left transition ${
              customMode
                ? "border-primary bg-primary/10"
                : "border-canvas-deep hover:border-primary/40"
            }`}
          >
            <div className="text-xs font-bold leading-4 text-muted-blue">직접 입력</div>
            <div className="font-bold text-sm mt-0.5">커스텀 지급률 (0~800%)</div>
            <div className="text-xs text-faint mt-1 leading-relaxed">
              FY2025 실적분(2026년) 미공개 — 예상치를 직접 넣어 시뮬레이션
            </div>
          </button>
        </div>
        {customMode && (
          <div className="mt-3 p-4 rounded-xl bg-canvas/30">
            <p className="text-sm font-bold">지급률 (월 기본급 대비): <span className="text-primary">{customPct}%</span></p>
            <Slider label="지급률 (월 기본급 대비 %)" value={customPct} min={0} max={800} step={10} text={`${customPct}%`} onChange={setCustomPct} />
            <div className="mt-2 flex items-center gap-2">
              <NumberInput
                allowNegative={false}
                aria-label="지급률 직접 입력 (%)"
                type="number"
                value={customPct}
                onChange={(e) => setCustomPct(Number(e.target.value) || 0)}
                step="10"
                min="0"
                className="w-32 p-2 rounded border border-canvas-deep tabular-nums"
              />
              <span className="text-sm">%</span>
              <span className="text-xs text-faint">
                최근 실적: 800(FY2022 CLX PS) → 612(FY2023 CLX PS) → 660(FY2024 총액)
              </span>
            </div>
          </div>
        )}
      </section>

      {/* 2. 본인 월 기본급 */}
      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4 flex items-center gap-2">
          <User className="w-5 h-5 text-primary" />
          2단계 · 본인 월 기본급
        </h2>
        <AmountField label="월 기본급 (만원)" value={monthlyBasicManwon} onChange={setMonthlyBasicManwon} unit="만원" min={100} max={1000} step={10}
          chips={[300, 400, 500, 600, 700]} chipText={(m) => `${m}만`} />
        <p className="mt-2 text-xs text-faint">
          SK이노베이션 성과급은 <strong>월 기본급의 %</strong> 형태로 지급됩니다 (상여·수당
          제외한 기본급 기준). 정확한 본인 기본급은 급여 명세서를 확인하세요.
        </p>
      </section>

      {/* 3. 연봉 (세후 계산용) */}
      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4">3단계 · 본인 연봉 (세후 계산용)</h2>
        <AmountField label="연 기본 연봉 (만원)" value={annualSalaryManwon} onChange={setAnnualSalaryManwon} unit="만원" min={2000} max={20000} step={100}
          chips={[8000, 10000, 12000, 14600, 16000]} chipText={(m) => `${(m / 10000).toFixed(2).replace(/\.?0+$/, "")}억`} />
        <p className="mt-2 text-xs text-faint">
          성과급은 근로소득에 합산돼 누진세율이 적용되므로, 본인 연봉이 높을수록 성과급에서
          떼이는 세금이 커집니다. 참고: FY2025 사업보고서 기준 SK이노베이션(지주) 평균연봉
          1억 4,600만원.
        </p>
      </section>

      {/* 4. 세금 가정 (고급) */}
      <TaxAssumptions open={showAdvanced} onToggle={() => setShowAdvanced(!showAdvanced)}
        creditRate={creditRate} onCreditRate={setCreditRate} applyInsurance={applyInsurance} onApplyInsurance={setApplyInsurance}
        creditNote="(IRP·연금저축·기부 등 추가분)" insuranceNote="(성과급은 보수 합산이지만 국민연금은 상한 적용)" />

      {/* 5. 결과 */}
      <BonusResult
        gross={calc.totalGross}
        tax={calc.tax}
        grossLabel="총 성과급 (세전)"
        grossNote={<>월 기본급 대비 <strong>{calc.pct}%</strong> · 연봉 대비 <strong>{calc.bonusToSalaryRatio.toFixed(0)}%</strong></>}
        parts={calc.breakdownWon
          ? calc.breakdownWon.map((b) => ({ label: b.name, value: b.amount, note: `월 기본급 × ${b.pct}%` }))
          : [{ label: customMode ? "커스텀 지급률" : scenario.label, value: calc.totalGross, note: `= 월 기본급 ${monthlyBasicManwon}만 × ${calc.pct}%` }]}
      />
    </div>
  );
}
