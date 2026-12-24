"use client";

import { useMemo, useState } from "react";
import { Settings, Lock, Coins, MessageCircle } from "lucide-react";
import { calcBonusNet, DEFAULT_BONUS_CREDIT_RATE, fmtEok, fmtManwon } from "@/lib/bonusTaxCalc";

import { PI_SCENARIOS, DEFAULT_SALARY_MANWON, DEFAULT_KAKAO_STOCK, DEFAULT_RSU_SHARES, ENCOURAGEMENT_BONUS } from "./data";
import NumberInput from "@/components/NumberInput";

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
    <div className="space-y-6">
      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4">1단계 · 본인 연봉</h2>
        <label className="block">
          <span className="text-sm font-bold">연 기본 연봉 (만원)</span>
          <NumberInput
            allowNegative={false}
            type="number"
            value={salaryManwon}
            onChange={(e) => setSalaryManwon(Number(e.target.value) || 0)}
            step="100"
            min="0"
            className="w-full mt-2 p-3 rounded-lg border border-canvas-deep text-lg font-bold tabular-nums focus:outline-none focus:border-primary"
          />
        </label>
        <div className="mt-3 grid grid-cols-5 gap-2">
          {[5000, 7000, 9000, 12000, 15000].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setSalaryManwon(m)}
              className="py-1.5 rounded-md border border-canvas-deep text-xs font-bold hover:border-primary/40 transition"
            >
              {(m / 10000).toFixed(1).replace(/\.0$/, "")}억
            </button>
          ))}
        </div>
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
              <div className="text-[10px] text-faint mt-0.5">{s.label.split(" ")[1]?.replace(/[()]/g, "")}</div>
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
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-sm font-bold">RSU 부여 주식 수 (주)</span>
            <NumberInput
              allowNegative={false}
              type="number"
              value={rsuShares}
              onChange={(e) => setRsuShares(Number(e.target.value) || 0)}
              step="10"
              min="0"
              className="w-full mt-2 p-3 rounded-lg border border-canvas-deep text-lg font-bold tabular-nums focus:outline-none focus:border-primary"
            />
            <div className="mt-2 grid grid-cols-4 gap-1">
              {[50, 135, 300, 1000].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRsuShares(n)}
                  className="py-1 rounded text-xs font-bold border border-canvas-deep hover:border-primary/40"
                >
                  {n}주
                </button>
              ))}
            </div>
          </label>
          <label className="block">
            <span className="text-sm font-bold">카카오 주가 (원)</span>
            <NumberInput
              allowNegative={false}
              type="number"
              value={stockPrice}
              onChange={(e) => setStockPrice(Number(e.target.value) || 0)}
              step="1000"
              min="0"
              className="w-full mt-2 p-3 rounded-lg border border-canvas-deep text-lg font-bold tabular-nums focus:outline-none focus:border-primary"
            />
            <div className="mt-2 grid grid-cols-4 gap-1">
              {[40_000, 50_000, 60_000, 80_000].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setStockPrice(p)}
                  className="py-1 rounded text-xs font-bold border border-canvas-deep hover:border-primary/40"
                >
                  {(p / 10000).toFixed(0)}만
                </button>
              ))}
            </div>
          </label>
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

      <section className="rounded-2xl border border-canvas-deep bg-white p-6 sm:p-8">
        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          aria-expanded={showAdvanced}
          className="flex items-center gap-2 font-bold text-base"
        >
          <Settings className="w-4 h-4" />
          세금 계산 가정 조정 {showAdvanced ? "▲" : "▼"}
        </button>
        {showAdvanced && (
          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="ms-kakao-bonus-credit" className="block text-sm font-bold mb-2">
                추가 세액공제: <span className="text-primary">{creditRate}%</span>
              </label>
              <input id="ms-kakao-bonus-credit"
                type="range"
                min={0}
                max={50}
                step={5}
                value={creditRate}
                onChange={(e) => setCreditRate(Number(e.target.value))}
                className="w-full accent-primary"
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={applyInsurance}
                onChange={(e) => setApplyInsurance(e.target.checked)}
                className="w-4 h-4 accent-primary"
              />
              <span className="font-bold">4대보험 추가 부과 적용</span>
            </label>
          </div>
        )}
      </section>

      <section className="rounded-2xl border-2 border-primary bg-gradient-to-br from-primary/5 to-primary/10 p-6 sm:p-8">
        <h2 className="text-xl font-black mb-4 flex items-center gap-2">
          <Lock className="w-5 h-5 text-primary" />
          내 성과급 + RSU + 격려금 계산 결과
        </h2>

        <div className="grid sm:grid-cols-3 gap-3 mb-5">
          <ResultCard label="정기 PI" value={fmtManwon(calc.piWon)} sub={`= 연봉 × ${piPercent}%`} />
          <ResultCard label="RSU 가치" value={fmtManwon(calc.rsuValueWon)} sub={`${rsuShares}주 × ${(stockPrice / 10000).toFixed(1).replace(/\.0$/, "")}만`} />
          <ResultCard label="격려금" value={fmtManwon(calc.encouragementWon)} sub={includeEncouragement ? "2026 노사합의" : "포함 안 함"} />
        </div>

        <div className="rounded-xl bg-white border border-primary/30 p-5">
          <p className="text-xs font-bold text-faint mb-1">📊 총 보상 (세전)</p>
          <p className="text-3xl sm:text-4xl font-black text-primary tabular-nums">
            {fmtEok(calc.totalGross)}
          </p>
          <p className="text-xs text-faint mt-1">
            본인 연봉 대비 <strong>{calc.bonusToSalaryRatio.toFixed(0)}%</strong>
          </p>
        </div>

        <div className="mt-4 rounded-xl bg-white border border-canvas-deep p-5">
          <p className="text-xs font-bold text-faint mb-1">💰 세후 실수령</p>
          <p className="text-2xl sm:text-3xl font-black tabular-nums">{fmtEok(calc.tax.net)}</p>
          <p className="text-xs text-faint mt-1">
            {/* '세전 '·'세율' 을 뺀 줄 — 격려금이 300만원이 되며 실효세율이 30.8% 로 길어져 358~367px 에서 한 줄 늘어난다.
                세전 합계는 바로 위 상자에 있다. 되돌리면 아래 광고가 16px 내려간다(모비스 RV-01 과 같은 방법). */}
            {fmtEok(calc.totalGross)} − 공제 {fmtEok(calc.tax.totalDeductions)}{" "}
            (실효 <strong>{calc.tax.effectiveRate}%</strong>)
          </p>
        </div>

        <details className="mt-4 text-xs">
          <summary className="cursor-pointer font-bold text-faint">🧾 세금 상세 공제 내역</summary>
          <div className="mt-3 grid grid-cols-2 sm:grid-cols-5 gap-2">
            <DeductItem label="소득세" value={fmtManwon(calc.tax.incomeTaxDelta)} />
            <DeductItem label="지방세" value={fmtManwon(calc.tax.localTaxDelta)} />
            <DeductItem label="국민연금" value={fmtManwon(calc.tax.pensionDelta)} />
            <DeductItem label="건강+요양" value={fmtManwon(calc.tax.healthDelta)} />
            <DeductItem label="고용보험" value={fmtManwon(calc.tax.empInsDelta)} />
          </div>
        </details>
      </section>
    </div>
  );
}

function ResultCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-xl bg-white border border-canvas-deep p-4">
      <p className="text-[10px] font-bold text-faint uppercase tracking-wider mb-1">{label}</p>
      <p className="text-xl font-black tabular-nums">{value}</p>
      <p className="text-[10px] text-faint mt-1">{sub}</p>
    </div>
  );
}

function DeductItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-center p-2 rounded bg-canvas/40">
      <p className="text-[10px] text-faint font-bold">{label}</p>
      <p className="font-bold tabular-nums">{value}</p>
    </div>
  );
}
