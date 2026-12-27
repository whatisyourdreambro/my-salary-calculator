"use client";

import { useMemo, useState } from "react";
import { Coins, Search } from "lucide-react";
import { calcBonusNet, DEFAULT_BONUS_CREDIT_RATE, fmtManwon } from "@/lib/bonusTaxCalc";

import { PI_SCENARIOS, DEFAULT_PI_PERCENT, DEFAULT_SALARY_MANWON, DEFAULT_NAVER_STOCK, DEFAULT_RSU_SHARES } from "./data";
import AmountField from "@/components/calc/AmountField";
import BonusResult from "@/components/calc/BonusResult";
import TaxAssumptions from "@/components/calc/TaxAssumptions";

/** 주가를 만원 단위로 — 정수로 반올림하면 '50주 × 16만원 = 793만원' 처럼 곱셈이 안 맞는다 */
function fmtStockPrice(won: number): string {
  const man = (won / 10_000).toFixed(1);
  return man.endsWith(".0") ? `${man.slice(0, -2)}만원` : `${man}만`;
}

export default function NaverBonusClient() {
  const [salaryManwon, setSalaryManwon] = useState(DEFAULT_SALARY_MANWON);
  const [piPercent, setPiPercent] = useState<number>(DEFAULT_PI_PERCENT);
  const [rsuShares, setRsuShares] = useState(DEFAULT_RSU_SHARES);
  const [stockPrice, setStockPrice] = useState(DEFAULT_NAVER_STOCK);

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [creditRate, setCreditRate] = useState(DEFAULT_BONUS_CREDIT_RATE);
  const [applyInsurance, setApplyInsurance] = useState(true);

  const calc = useMemo(() => {
    const salaryWon = salaryManwon * 10_000;

    // PI = 연봉 × 평가 등급별 지급률
    const piWon = salaryWon * (piPercent / 100);

    const rsuValueWon = rsuShares * stockPrice;
    const totalGross = piWon + rsuValueWon;

    const tax = calcBonusNet(salaryWon, totalGross, creditRate, applyInsurance);

    return {
      piWon,
      rsuValueWon,
      totalGross,
      tax,
      bonusToSalaryRatio: salaryWon > 0 ? (totalGross / salaryWon) * 100 : 0,
    };
  }, [salaryManwon, piPercent, rsuShares, stockPrice, creditRate, applyInsurance]);

  return (
    <div className="space-y-6 lg:grid lg:grid-cols-2 lg:grid-rows-[repeat(4,min-content)_1fr] lg:items-start lg:gap-6 lg:space-y-0">
      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4">1단계 · 본인 연봉</h2>
        <AmountField label="연 기본 연봉 (만원)" value={salaryManwon} onChange={setSalaryManwon} unit="만원" min={2000} max={20000} step={100}
          chips={[5500, 7000, 9000, 12000, 15000]} chipText={(m) => `${(m / 10000).toFixed(2).replace(/\.?0+$/, "")}억`} />
        <p className="mt-2 text-xs text-faint">
          2025년 사업보고서 1인 평균 급여 1억 4,600만원
        </p>
      </section>

      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4 flex items-center gap-2">
          <Coins className="w-5 h-5 text-primary" />
          2단계 · PI (정기 인센티브) 평가
        </h2>
        <p className="text-sm text-faint mb-3">2025년분 등급별 최소 비율</p>
        <div className="grid grid-cols-4 gap-2">
          {PI_SCENARIOS.map((s) => (
            <button
              key={s.value}
              type="button"
              onClick={() => setPiPercent(s.value)}
              aria-pressed={piPercent === s.value}
              className={`p-3 rounded-xl border-2 text-left transition ${
                piPercent === s.value
                  ? "border-primary bg-primary/10"
                  : "border-canvas-deep hover:border-primary/40"
              }`}
            >
              <div className="font-bold text-lg">{s.value}%</div>
              <div className="mt-0.5 text-xs leading-4 text-faint">{s.label.split(" ")[1]?.replace(/[()]/g, "")}</div>
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs text-faint">
          PI 금액 = 연봉 {salaryManwon}만 × {piPercent}% ={" "}
          <strong className="text-primary">{fmtManwon(calc.piWon)}</strong>
        </p>
      </section>

      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4 flex items-center gap-2">
          <Search className="w-5 h-5 text-primary" />
          3단계 · RSU (자사주 보상)
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-4">
          <AmountField label="RSU 부여 주식 수 (주)" value={rsuShares} onChange={setRsuShares} unit="주" min={0} max={300} step={1}
            chips={[10, 50, 100, 300]} chipText={(n) => `${n}주`} />
          <AmountField label="네이버 주가 (원)" value={stockPrice} onChange={setStockPrice} unit="원" min={60000} max={320000} step={1000}
            chips={[140_000, 160_000, 180_000, 200_000]} chipText={(p) => `${(p / 10000).toFixed(0)}만`} />
        </div>
        <p className="mt-3 text-xs text-faint">
          RSU 가치 = {rsuShares}주 × {fmtStockPrice(stockPrice)} ={" "}
          <strong className="text-primary">{fmtManwon(calc.rsuValueWon)}</strong>
          {" "}(2025년 평균 RSU 1인당 약 2,765만원, 임원·핵심 인재 위주)
        </p>
      </section>

      <TaxAssumptions open={showAdvanced} onToggle={() => setShowAdvanced(!showAdvanced)}
        creditRate={creditRate} onCreditRate={setCreditRate} applyInsurance={applyInsurance} onApplyInsurance={setApplyInsurance} />

      <BonusResult
        title="내 성과급 + RSU 계산 결과"
        gross={calc.totalGross}
        tax={calc.tax}
        grossLabel="PI + RSU 총 (세전)"
        grossNote={<>본인 연봉 대비 <strong>{calc.bonusToSalaryRatio.toFixed(0)}%</strong></>}
        parts={[
          { label: "정기 PI", value: calc.piWon, note: `= 연봉 × ${piPercent}%` },
          { label: "RSU 가치", value: calc.rsuValueWon, note: `${rsuShares}주 × ${fmtStockPrice(stockPrice)}` },
        ]}
        taxNote={<>* RSU는 주식을 받는 날의 시가가 근로소득으로 과세됩니다. 대주주가 아니면 증권시장에서 팔 때 양도소득세는 없고 증권거래세와 농어촌특별세만 냅니다. 국민연금은 연봉이 상한(2026.7~2027.6 연 7,908만원)을 넘으면 0원입니다.</>}
      />
    </div>
  );
}
