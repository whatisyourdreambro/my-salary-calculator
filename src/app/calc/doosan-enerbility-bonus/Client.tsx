"use client";

import { useMemo, useState } from "react";
import { calcBonusNet, DEFAULT_BONUS_CREDIT_RATE } from "@/lib/bonusTaxCalc";
import NumberInput from "@/components/NumberInput";
import AmountField from "@/components/calc/AmountField";
import BonusResult from "@/components/calc/BonusResult";
import Slider from "@/components/calc/Slider";
import TaxAssumptions from "@/components/calc/TaxAssumptions";

// 두산에너빌리티 경영성과급 시나리오.
// 제도: 영업이익 목표 달성률 기준, 상한 기본급 530% / 하한 100%
//   (서울경제 2026-05-21). 총재원 차등 배분형이라 개인별 일괄 % 공표가
//   없으므로 상한·하한·직전 실적(연봉 27% 재원, 조선일보 2026-05-12)
//   3개 구간 시뮬레이션으로 설계.
const SCENARIOS = [
  {
    id: "2025-actual",
    label: "2025 지급 실적 기준 (연봉의 약 27%)",
    kind: "salaryPct",
    pct: 27,
    desc: "전 직원 연봉의 약 27%를 재원으로 평가에 따라 차등 지급 (조선일보 2026-05-12 보도). 본인 연봉 × 27%로 평균치를 추정.",
  },
  {
    id: "cap-530",
    label: "상한 시나리오 — 기본급의 530%",
    kind: "basicPct",
    pct: 530,
    desc: "영업이익 목표 초과 달성 시 상한. 월 기본급 × 530% (서울경제 2026-05-21 보도).",
  },
  {
    id: "floor-100",
    label: "하한 시나리오 — 기본급의 100%",
    kind: "basicPct",
    pct: 100,
    desc: "영업이익 목표 달성률 50% 미만이어도 보장되는 하한. 월 기본급 × 100% (서울경제 2026-05-21 보도).",
  },
] as const;

const DEFAULT_ANNUAL_MANWON = 8_000; // 연봉 8,000만원 (FY2025 평균 1억원보다 보수적)
const DEFAULT_BASIC_MANWON = 420; // 월 기본급 420만원 — 두 보도(2025년 재원 연봉의 약 27%, 상한 기본급의 530%)가 함께 맞으려면 연봉 8,000만원의 기본급은 408만원 이상이다

export default function DoosanEnerbilityBonusClient() {
  const [scenarioId, setScenarioId] =
    useState<(typeof SCENARIOS)[number]["id"]>("2025-actual");
  const [annualSalaryManwon, setAnnualSalaryManwon] = useState(DEFAULT_ANNUAL_MANWON);
  const [monthlyBasicManwon, setMonthlyBasicManwon] = useState(DEFAULT_BASIC_MANWON);
  const [evalRate, setEvalRate] = useState(100); // 개인·조직 평가 차등 — 70~130% 는 보도값이 아니라 계산기 가정

  const [customMode, setCustomMode] = useState(false);
  const [basicPctOverride, setBasicPctOverride] = useState(300);

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [creditRate, setCreditRate] = useState(DEFAULT_BONUS_CREDIT_RATE);
  const [applyInsurance, setApplyInsurance] = useState(true);

  const scenario = SCENARIOS.find((s) => s.id === scenarioId)!;

  const calc = useMemo(() => {
    const annualWon = annualSalaryManwon * 10_000;
    const basicWon = monthlyBasicManwon * 10_000;

    const baseGross = customMode
      ? basicWon * (basicPctOverride / 100)
      : scenario.kind === "salaryPct"
        ? annualWon * (scenario.pct / 100)
        : basicWon * (scenario.pct / 100);

    const totalGross = Math.max(0, baseGross * (evalRate / 100));
    const tax = calcBonusNet(annualWon, totalGross, creditRate, applyInsurance);

    return {
      annualWon,
      basicWon,
      baseGross,
      totalGross,
      tax,
      basicPctEquiv: basicWon > 0 ? (totalGross / basicWon) * 100 : 0,
      salaryRatio: annualWon > 0 ? (totalGross / annualWon) * 100 : 0,
    };
  }, [
    scenario,
    annualSalaryManwon,
    monthlyBasicManwon,
    evalRate,
    customMode,
    basicPctOverride,
    creditRate,
    applyInsurance,
  ]);

  return (
    <div className="space-y-6 lg:grid lg:grid-cols-2 lg:grid-rows-[repeat(4,min-content)_1fr] lg:items-start lg:gap-6 lg:space-y-0">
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
          직접 입력 (기본급 대비 % 지정)
        </button>
        {customMode && (
          <div className="mt-3 space-y-3 p-4 rounded-xl bg-canvas/30">
            <Row label="성과급 % (월 기본급 대비)">
              <NumberInput
                allowNegative={false}
                aria-label="성과급 % (월 기본급 대비)"
                type="number"
                value={basicPctOverride}
                onChange={(e) => setBasicPctOverride(Number(e.target.value) || 0)}
                step="10"
                min="0"
                className="w-32 p-2 rounded border border-canvas-deep tabular-nums"
              />
              <span className="text-sm">%</span>
            </Row>
            <p className="text-xs text-faint">
              보도된 제도 범위는 100~530% (서울경제 2026-05-21)입니다. 상한 폐지
              요구가 있어 530%를 넘는 값도 넣을 수 있습니다.
            </p>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4">2단계 · 본인 연봉·월 기본급</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-4">
          <AmountField label="연 기본 연봉 (만원)" value={annualSalaryManwon} onChange={setAnnualSalaryManwon} unit="만원" min={2000} max={20000} step={100}
            chips={[6_000, 7_000, 8_000, 10_000, 12_000]} chipText={(m) => (m >= 10_000 ? `${m / 10_000}억` : `${m / 1_000}천만`)}
            note={<>&lsquo;연봉 27%&rsquo; 시나리오와 세후 계산 기준.</>} />
          <AmountField label="월 기본급 (만원)" value={monthlyBasicManwon} onChange={setMonthlyBasicManwon} unit="만원" min={100} max={1000} step={10}
            note="상한 530%·하한 100% 시나리오 기준." />
        </div>
        <p className="mt-2 text-xs text-faint">
          FY2025 사업보고서 기준 평균 연봉 1억원 (DART 2026-03-20 제출).
        </p>
      </section>

      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-1">3단계 · 개인 평가 차등</h2>
        <p className="text-xs text-faint mb-4">
          회사 실적 + 개인·조직 평가에 따라 차등 지급되는 구조 (조선일보
          2026-05-12). 배율 범위는 계산기 가정입니다.
        </p>
        <p className="text-sm font-bold">평가 차등 배율: <span className="text-primary">{evalRate}%</span></p>
        <Slider label="평가 차등 배율" value={evalRate} min={70} max={130} step={5} text={`${evalRate}%`} onChange={setEvalRate} />
        <div className="flex justify-between text-xs text-faint">
          <span>70% (하위 평가)</span>
          <span>100% (평균)</span>
          <span>130% (상위 평가)</span>
        </div>
      </section>

      <TaxAssumptions open={showAdvanced} onToggle={() => setShowAdvanced(!showAdvanced)}
        creditRate={creditRate} onCreditRate={setCreditRate} applyInsurance={applyInsurance} onApplyInsurance={setApplyInsurance} />

      <BonusResult
        gross={calc.totalGross}
        tax={calc.tax}
        grossLabel="총 성과급 (세전)"
        grossNote={<>연봉 대비 <strong>{calc.salaryRatio.toFixed(1)}%</strong></>}
        parts={[
          { label: "기준 성과급 (차등 전)", value: calc.baseGross, note: customMode ? `= 월 기본급 ${monthlyBasicManwon}만 × ${basicPctOverride}%` : scenario.kind === "salaryPct" ? `= 연봉 ${annualSalaryManwon.toLocaleString("ko-KR")}만 × ${scenario.pct}%` : `= 월 기본급 ${monthlyBasicManwon}만 × ${scenario.pct}%` },
          { label: "평가 차등 반영", value: calc.totalGross, note: `기준 × ${evalRate}% (개인·조직 평가)` },
          { label: "기본급 환산율", text: `${calc.basicPctEquiv.toFixed(0)}%`, note: "보도된 범위 100~530%" },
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
