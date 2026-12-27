"use client";

import { useMemo, useState } from "react";
import { calcBonusNet, DEFAULT_BONUS_CREDIT_RATE } from "@/lib/bonusTaxCalc";
import NumberInput from "@/components/NumberInput";
import AmountField from "@/components/calc/AmountField";
import BonusResult from "@/components/calc/BonusResult";
import TaxAssumptions from "@/components/calc/TaxAssumptions";

// 한국전력 공공기관 경영평가 성과급 시나리오.
// 등급별 지급률(공기업 직원 기준 월 기본급의 %): S 250 / A 200 / B 150 / C 100 / D·E 0
// — 비즈니스포스트 2024-06-17 보도. 한전 등급 이력은 아시아경제 2026-06-20 회고,
// 2025년도 A등급(2년 연속)은 이투데이 2026-06-19.
// 2022년도는 2023년 6월 D 로 발표됐지만 2024년 1월 공공기관운영위원회가 C 로 올려 성과급이 나왔다(2026-12-25 정정, 종전 '미지급') —
// https://www.edaily.co.kr/News/Read?newsId=02958566638760344&mediaCodeNo=257 · 알리오 2023년 결산 경영평가 성과급 1인 271만원
const SCENARIOS = [
  {
    id: "2025-a",
    label: "2025년도 평가 A등급 (2026년 지급)",
    percent: 200,
    desc: "2년 연속 A(우수). 공기업 A등급 직원 성과급 = 월 기본급의 200% 상당 (이투데이 2026-06-19)",
  },
  {
    id: "2024-a",
    label: "2024년도 평가 A등급 (2025년 지급)",
    percent: 200,
    desc: "A등급(우수) 복귀 — 월 기본급의 200% 상당 (아시아경제 2026-06-20 회고)",
  },
  {
    id: "2023-b",
    label: "2023년도 평가 B등급 (2024년 지급)",
    percent: 150,
    desc: "B등급(양호) = 월 기본급의 150% 상당 (지급률 표: 비즈니스포스트 2024-06-17)",
  },
  {
    id: "2022-c",
    label: "2022년도 평가 C등급 (상향)",
    percent: 60,
    desc: "2024년 1월 D에서 C로 상향, 월 급여의 약 60% (이데일리 2024-01-22)",
  },
] as const;

// 등급 직접 선택 프리셋 (커스텀 모드)
const GRADE_PRESETS = [
  { grade: "S", percent: 250 },
  { grade: "A", percent: 200 },
  { grade: "B", percent: 150 },
  { grade: "C", percent: 100 },
  { grade: "D·E", percent: 0 },
] as const;

const DEFAULT_BASIC_MANWON = 300;
// 알리오(ALIO) 2025년 정규직 1인당 평균보수 9,638만원 (매일경제 2026-05-06 보도 인용)
const DEFAULT_ANNUAL_MANWON = 9638;

export default function KepcoBonusClient() {
  const [scenarioId, setScenarioId] =
    useState<(typeof SCENARIOS)[number]["id"]>("2025-a");
  const [customMode, setCustomMode] = useState(false);
  const [pctOverride, setPctOverride] = useState(200);

  const [monthlyBasicManwon, setMonthlyBasicManwon] = useState(DEFAULT_BASIC_MANWON);
  const [annualManwon, setAnnualManwon] = useState(DEFAULT_ANNUAL_MANWON);

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [creditRate, setCreditRate] = useState(DEFAULT_BONUS_CREDIT_RATE);
  const [applyInsurance, setApplyInsurance] = useState(true);

  const scenario = SCENARIOS.find((s) => s.id === scenarioId)!;
  const activePercent = customMode ? pctOverride : scenario.percent;

  const calc = useMemo(() => {
    const monthlyBasicWon = monthlyBasicManwon * 10_000;
    const annualSalaryWon = annualManwon * 10_000;

    const grossBonusWon = monthlyBasicWon * (activePercent / 100);
    const tax = calcBonusNet(annualSalaryWon, grossBonusWon, creditRate, applyInsurance);

    return {
      monthlyBasicWon,
      annualSalaryWon,
      grossBonusWon,
      tax,
      bonusToSalaryRatio:
        annualSalaryWon > 0 ? (grossBonusWon / annualSalaryWon) * 100 : 0,
    };
  }, [monthlyBasicManwon, annualManwon, activePercent, creditRate, applyInsurance]);

  return (
    <div className="space-y-6 lg:grid lg:grid-cols-2 lg:grid-rows-[repeat(4,min-content)_1fr] lg:items-start lg:gap-6 lg:space-y-0">
      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4">1단계 · 평가연도(시나리오) 선택</h2>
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
              <div className="font-bold text-sm">{s.label}</div>
              <div className="text-xs text-faint mt-1 leading-relaxed">{s.desc}</div>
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
          등급 직접 선택 (커스텀 시나리오)
        </button>
        {customMode && (
          <div className="mt-3 space-y-3 p-4 rounded-xl bg-canvas/30">
            <div>
              <p className="text-xs font-bold text-faint mb-2">
                경영평가 등급 프리셋 (공기업 직원 기준 지급률 — 비즈니스포스트 2024-06-17)
              </p>
              <div className="grid grid-cols-5 gap-2">
                {GRADE_PRESETS.map((g) => (
                  <button
                    key={g.grade}
                    type="button"
                    aria-pressed={pctOverride === g.percent}
                    onClick={() => setPctOverride(g.percent)}
                    className={`py-2 rounded-md border text-xs font-bold transition ${
                      pctOverride === g.percent
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-canvas-deep hover:border-primary/40"
                    }`}
                  >
                    {g.grade}
                    <span className="block text-[10px] font-normal">{g.percent}%</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-faint w-32">
                지급률 % (월 기본급 대비)
              </span>
              <NumberInput
                allowNegative={false}
                aria-label="지급률 % (월 기본급 대비)"
                type="number"
                value={pctOverride}
                onChange={(e) => setPctOverride(Number(e.target.value) || 0)}
                step="10"
                min="0"
                className="w-32 p-2 rounded border border-canvas-deep tabular-nums"
              />
              <span className="text-sm">%</span>
            </div>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4">2단계 · 본인 월 기본급</h2>
        <AmountField label="월 기본급 (만원)" value={monthlyBasicManwon} onChange={setMonthlyBasicManwon} unit="만원" min={100} max={1000} step={10}
          chips={[200, 250, 300, 350, 400]} chipText={(m) => `${m}만`} />
        <p className="mt-2 text-xs text-faint">
          경평 성과급은 <strong>월 기본급 × 등급 지급률</strong>로 산정됩니다. 성과급
          산정 기준보수는 내부 규정에 따라 다를 수 있으니 급여명세서의 기본급을
          입력하세요.
        </p>
      </section>

      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4">3단계 · 연 총보수 (세금 계산용)</h2>
        <AmountField label="본인 연 총보수 (만원)" value={annualManwon} onChange={setAnnualManwon} unit="만원" min={2000} max={20000} step={100}
          chips={[6000, 8000, 9638, 11000]} chipText={(m) => `${m.toLocaleString("ko-KR")}만`} />
        <p className="mt-2 text-xs text-faint">
          기본값 9,638만원은 알리오(ALIO) 2025년 정규직 1인당 평균보수(매일경제
          2026-05-06 보도 인용)입니다. 성과급 세금은 연간 근로소득에 합산돼 누진세율이
          적용되므로 본인 총보수에 가깝게 입력할수록 정확합니다.
        </p>
      </section>

      <TaxAssumptions open={showAdvanced} onToggle={() => setShowAdvanced(!showAdvanced)}
        creditRate={creditRate} onCreditRate={setCreditRate} applyInsurance={applyInsurance} onApplyInsurance={setApplyInsurance} />

      <BonusResult
        title="내 경영평가 성과급 계산 결과"
        gross={calc.grossBonusWon}
        tax={calc.tax}
        grossLabel="총 성과급 (세전)"
        grossNote={<>연 총보수 대비 <strong>{calc.bonusToSalaryRatio.toFixed(1)}%</strong></>}
        parts={[
          { label: "적용 지급률", text: `${activePercent}%`, note: customMode ? "커스텀 시나리오 (등급 직접 선택)" : scenario.label },
          { label: "경평 성과급 (세전)", value: calc.grossBonusWon, note: `= 월 기본급 ${monthlyBasicManwon}만 × ${activePercent}%` },
        ]}
        foot={<p className="mt-4 text-[11px] text-faint leading-relaxed">
          ※ 등급별 지급률(S 250 / A 200 / B 150 / C 100 / D·E 0%)은 공기업 직원 기준
          보도값(비즈니스포스트 2024-06-17)이며, 실제 개인 지급액은 내부평가 차등·직급·
          산정 기준보수에 따라 달라질 수 있습니다.
        </p>}
      />
    </div>
  );
}
