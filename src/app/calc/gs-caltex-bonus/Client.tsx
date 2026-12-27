"use client";

import { useMemo, useState } from "react";
import { calcBonusNet, DEFAULT_BONUS_CREDIT_RATE, fmtEok, fmtManwon } from "@/lib/bonusTaxCalc";
import NumberInput from "@/components/NumberInput";
import AmountField from "@/components/calc/AmountField";
import BonusResult from "@/components/calc/BonusResult";
import TaxAssumptions from "@/components/calc/TaxAssumptions";

// ────────────────────────────────────────────────────────────
// GS칼텍스 경영성과급 시나리오 (전부 공개 언론 보도 기반 — 수치 창작 없음)
// 지급률은 "기본연봉의 %" 기준. 기본급 % = 연봉 % × 20 환산 (기본급 = 연봉/20).
// ────────────────────────────────────────────────────────────
const SCENARIOS = [
  {
    id: "fy2025",
    label: "2025 실적분 (2026년 초 지급)",
    pctOfSalary: 25,
    voucher: 0,
    desc: "기본연봉의 25% (기본급 500% 환산). 직전 12.5%의 2배 — SBS Biz 2026-02-22 보도.",
  },
  {
    id: "fy2024",
    label: "2024 실적분 (2025-01-24 지급)",
    pctOfSalary: 12.5,
    voucher: 150_000,
    desc: "기본급 250% = 연봉 12.5% + 온누리상품권 15만원 — 디지털타임스 단독 2025-01-21 보도.",
  },
  {
    id: "fy2023",
    label: "2023 실적분 (2024-01-31 지급)",
    pctOfSalary: 40,
    voucher: 0,
    desc: "연봉의 40% = 기본급 800% — 파이낸셜뉴스 2024-02-05 보도.",
  },
  {
    id: "fy2022",
    label: "2022 실적분 (2023-01 지급)",
    pctOfSalary: 50,
    voucher: 0,
    desc: "기본연봉의 50%, 평균 5천만원 수준 — 남도일보 2023-01 보도. 기본급 1,000%+격려금 200% 보도(뉴스저널리즘)도 있어 매체 간 차이 존재.",
  },
] as const;

const DEFAULT_SALARY_MANWON = 10_000; // 1억 (평균 공시 1억 6,575만원보다 보수적 디폴트)
const BASIC_RATIO = 20; // 월 기본급 = 연봉 / 20 → 기본급 % = 연봉 % × 20

export default function GsCaltexBonusClient() {
  const [scenarioId, setScenarioId] =
    useState<(typeof SCENARIOS)[number]["id"]>("fy2025");
  const [salaryManwon, setSalaryManwon] = useState(DEFAULT_SALARY_MANWON);

  const [customMode, setCustomMode] = useState(false);
  const [pctOverride, setPctOverride] = useState(25);

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [creditRate, setCreditRate] = useState(DEFAULT_BONUS_CREDIT_RATE);
  const [applyInsurance, setApplyInsurance] = useState(true);

  const scenario = SCENARIOS.find((s) => s.id === scenarioId)!;

  const calc = useMemo(() => {
    const annualWon = salaryManwon * 10_000;
    const monthlyBasicWon = annualWon / BASIC_RATIO;

    const pct = customMode ? pctOverride : scenario.pctOfSalary;
    const bonusWon = annualWon * (pct / 100);
    const voucherWon = customMode ? 0 : scenario.voucher;
    const totalGross = bonusWon + voucherWon;

    const tax = calcBonusNet(annualWon, totalGross, creditRate, applyInsurance);

    return {
      annualWon,
      monthlyBasicWon,
      pct,
      basicPctEquiv: pct * BASIC_RATIO, // 연봉 % → 기본급 % 환산
      bonusWon,
      voucherWon,
      totalGross,
      tax,
      bonusToSalaryRatio: annualWon > 0 ? (totalGross / annualWon) * 100 : 0,
    };
  }, [salaryManwon, customMode, pctOverride, creditRate, applyInsurance, scenario]);

  return (
    <div className="space-y-6 lg:grid lg:grid-cols-2 lg:grid-rows-[repeat(3,min-content)_1fr] lg:items-start lg:gap-6 lg:space-y-0">
      {/* 1. 시나리오 선택 */}
      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4">1단계 · 지급 연도 시나리오 선택</h2>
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
              <div className="text-lg font-black text-primary mt-0.5">
                연봉의 {s.pctOfSalary}%
              </div>
              <div className="text-xs text-faint mt-1 leading-relaxed">{s.desc}</div>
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
          직접 입력 (커스텀 지급률)
        </button>
        {customMode && (
          <div className="mt-3 space-y-2 p-4 rounded-xl bg-canvas/30">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-faint w-32">기본연봉 대비 %</span>
              <NumberInput
                allowNegative={false}
                aria-label="기본연봉 대비 %"
                type="number"
                value={pctOverride}
                onChange={(e) => setPctOverride(Number(e.target.value) || 0)}
                step="2.5"
                min="0"
                className="w-32 p-2 rounded border border-canvas-deep tabular-nums"
              />
              <span className="text-sm">%</span>
            </div>
            <p className="text-xs text-faint">
              기본급 % 환산 = <strong>{(pctOverride * BASIC_RATIO).toLocaleString("ko-KR")}%</strong>{" "}
              (기본급 % = 연봉 % × 20)
            </p>
          </div>
        )}
      </section>

      {/* 2. 본인 기본연봉 */}
      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4">2단계 · 본인 기본연봉</h2>
        <AmountField label="연 기본연봉 (만원)" value={salaryManwon} onChange={setSalaryManwon} unit="만원" min={2000} max={20000} step={100}
          chips={[7000, 10000, 13000, 16000, 20000]} chipText={(m) => `${(m / 10000).toFixed(1).replace(/\.0$/, "")}억`} />
        <p className="mt-3 text-xs text-faint leading-relaxed">
          월 기본급 환산 = 연봉 ÷ 20 ={" "}
          <strong className="text-primary">{fmtManwon(calc.monthlyBasicWon)}</strong>.
          참고: GS칼텍스 평균 연봉은 2023년 사업보고서 기준{" "}
          <strong>1억 6,575만원</strong> (디지털타임스 2025-03-19 보도).
        </p>
      </section>

      {/* 3. 세금 가정 (고급) */}
      <TaxAssumptions open={showAdvanced} onToggle={() => setShowAdvanced(!showAdvanced)}
        creditRate={creditRate} onCreditRate={setCreditRate} applyInsurance={applyInsurance} onApplyInsurance={setApplyInsurance}
        creditNote="(IRP·연금저축·기부 등 추가분)" insuranceNote="(국민연금은 보수월액 상한 적용)" />

      {/* 4. 결과 */}
      <BonusResult
        gross={calc.totalGross}
        tax={calc.tax}
        grossLabel="총 성과급 (세전)"
        grossNote={<>기본연봉 대비 <strong>{calc.bonusToSalaryRatio.toFixed(1)}%</strong></>}
        parts={[
          { label: "경영성과급", value: calc.bonusWon, note: `= 기본연봉 ${fmtEok(calc.annualWon)} × ${calc.pct}% (기본급 ${calc.basicPctEquiv.toLocaleString("ko-KR")}% 환산)` },
          { label: "온누리상품권", value: calc.voucherWon, note: calc.voucherWon > 0 ? "2025-01 지급 시 15만원 (디지털타임스 보도)" : "해당 시나리오는 상품권 지급 보도 없음" },
        ]}
      />
    </div>
  );
}
