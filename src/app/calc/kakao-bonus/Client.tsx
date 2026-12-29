"use client";

import { useMemo, useState } from "react";
import { Coins, MessageCircle } from "lucide-react";
import { calcBonusNet, DEFAULT_BONUS_CREDIT_RATE, fmtManwon } from "@/lib/bonusTaxCalc";

import { PI_SCENARIOS, DEFAULT_SALARY_MANWON, DEFAULT_KAKAO_STOCK, DEFAULT_RSU_SHARES, ENCOURAGEMENT_BONUS } from "./data";
import AmountField from "@/components/calc/AmountField";
import BonusResult from "@/components/calc/BonusResult";
import TaxAssumptions from "@/components/calc/TaxAssumptions";

export default function KakaoBonusClient() {
  const [salaryManwon, setSalaryManwon] = useState(DEFAULT_SALARY_MANWON);
  const [piPercent, setPiPercent] = useState<number>(20);
  const [rsuShares, setRsuShares] = useState(DEFAULT_RSU_SHARES);
  const [stockPrice, setStockPrice] = useState(DEFAULT_KAKAO_STOCK);
  const [includeEncouragement, setIncludeEncouragement] = useState(true);

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [creditRate, setCreditRate] = useState(DEFAULT_BONUS_CREDIT_RATE);
  const [applyInsurance, setApplyInsurance] = useState(true);

  const calc = useMemo(() => {
    const salaryWon = salaryManwon * 10_000;
    const piWon = salaryWon * (piPercent / 100);
    const rsuValueWon = rsuShares * stockPrice;
    const encouragementWon = includeEncouragement ? ENCOURAGEMENT_BONUS : 0;
    const totalGross = piWon + rsuValueWon + encouragementWon;

    const tax = calcBonusNet(salaryWon, totalGross, creditRate, applyInsurance);

    return {
      piWon,
      rsuValueWon,
      encouragementWon,
      totalGross,
      tax,
      bonusToSalaryRatio: salaryWon > 0 ? (totalGross / salaryWon) * 100 : 0,
    };
  }, [salaryManwon, piPercent, rsuShares, stockPrice, includeEncouragement, creditRate, applyInsurance]);

  return (
    <div className="space-y-6 lg:grid lg:grid-cols-2 lg:grid-rows-[repeat(5,min-content)_1fr] lg:items-start lg:gap-6 lg:space-y-0">
      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4">1단계 · 본인 연봉</h2>
        <AmountField label="연 기본 연봉 (만원)" value={salaryManwon} onChange={setSalaryManwon} unit="만원" min={2000} max={20000} step={100}
          chips={[5000, 7000, 9000, 12000, 15000]} chipText={(m) => `${(m / 10000).toFixed(1).replace(/\.0$/, "")}억`} />
        <p className="mt-2 text-xs text-faint">
          2025년 사업보고서 1인 평균 급여 1억 900만원
        </p>
      </section>

      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4 flex items-center gap-2">
          <Coins className="w-5 h-5 text-primary" />
          2단계 · PI (정기 인센티브) 평가
        </h2>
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
          <MessageCircle className="w-5 h-5 text-primary" />
          3단계 · RSU (자사주 보상)
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-4">
          <AmountField label="RSU 부여 주식 수 (주)" value={rsuShares} onChange={setRsuShares} unit="주" min={0} max={1000} step={10}
            chips={[50, 135, 300, 1000]} chipText={(n) => `${n}주`} />
          <AmountField label="카카오 주가 (원)" value={stockPrice} onChange={setStockPrice} unit="원" min={20000} max={130000} step={1000}
            chips={[40_000, 50_000, 60_000, 80_000]} chipText={(p) => `${(p / 10000).toFixed(0)}만`} />
        </div>
        <p className="mt-3 text-xs text-faint">
          {/* n2 수리: 소수 주가(12.2 등)는 '만원' 대신 '만' — 소수 두 글자가 붙어 320~324px 에서 이 줄이 한 줄 늘었다(카카오 주가
              121,900원 입력, CalcResultAd 위 +16px, n2 스윕 A). '12.2만' 은 종전 '12만원' 과 거의 같은 폭이다(서브셋 글꼴 12px: 소수 자리
              0·1·2·5·7·8 은 좁고 3·4·6·9 는 0.2px 안쪽으로 넓다). 만원 정수 주가(기본 5만원)는 글자 그대로 */}
          RSU 가치 = {rsuShares}주 × {(stockPrice / 10000).toFixed(1).replace(/\.0$/, "")}{(stockPrice / 10000).toFixed(1).endsWith(".0") ? "만원" : "만"} ={" "}
          <strong className="text-primary">{fmtManwon(calc.rsuValueWon)}</strong>
          {" "}(2026 평균 1인당 약 670만원, 직급·평가에 따라 편차)
        </p>
      </section>

      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4">4단계 · 2026 격려금</h2>
        <label className="flex items-center gap-3 p-4 rounded-xl border border-canvas-deep cursor-pointer hover:bg-canvas/30">
          <input
            type="checkbox"
            checked={includeEncouragement}
            onChange={(e) => setIncludeEncouragement(e.target.checked)}
            className="w-5 h-5 accent-primary"
          />
          <div>
            <p className="font-bold">2026 노사 합의 격려금 300만원 포함</p>
            <p className="text-xs text-faint mt-0.5">
              8월 7일 타결. 연봉 재원 6.3% 인상과 별도.
            </p>
          </div>
        </label>
      </section>

      <TaxAssumptions open={showAdvanced} onToggle={() => setShowAdvanced(!showAdvanced)}
        creditRate={creditRate} onCreditRate={setCreditRate} applyInsurance={applyInsurance} onApplyInsurance={setApplyInsurance} />

      <BonusResult
        title="내 성과급 + RSU + 격려금 계산 결과"
        gross={calc.totalGross}
        tax={calc.tax}
        grossLabel="총 보상 (세전)"
        grossNote={<>본인 연봉 대비 <strong>{calc.bonusToSalaryRatio.toFixed(0)}%</strong></>}
        parts={[
          { label: "정기 PI", value: calc.piWon, note: `= 연봉 × ${piPercent}%` },
          { label: "RSU 가치", value: calc.rsuValueWon, note: `${rsuShares}주 × ${(stockPrice / 10000).toFixed(1).replace(/\.0$/, "")}만` },
          { label: "격려금", value: calc.encouragementWon, note: includeEncouragement ? "2026 노사합의" : "포함 안 함" },
        ]}
      />
    </div>
  );
}
