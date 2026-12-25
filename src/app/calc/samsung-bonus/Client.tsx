"use client";

import { useState, useMemo, useEffect, useDeferredValue, useId } from "react";
import dynamic from "next/dynamic";
import Link from "@/components/AppLink";
import ResultSharePanel from "@/components/ResultSharePanel";
import PrivateFeedback from "@/components/PrivateFeedback";
import DeferredSection from "@/components/DeferredSection";
import {
  Lightbulb,
  User,
  Lock,
  Check,
  Settings,
  AlertCircle,
  CheckCircle2,
  Calendar,
  RotateCcw,
  Columns3,
  Share2,
} from "lucide-react";
import { DEFAULT_BONUS_CREDIT_RATE } from "@/lib/bonusTaxCalc";
import { CURRENT_RATE_LABELS, CURRENT_RATES_YEAR } from "@/config/currentRates";
import { useCalculatorMeasurement } from "@/hooks/useCalculatorMeasurement";
import { isValidCalculationNumber } from "@/lib/calculationMeasurement";
import {
  FIXED_OPI1_RATE,
  computeDivisionPool,
  defaultDivisionCounts,
  defaultDivisionRatios,
  getThreshold,
  getThresholdPeriod,
  DIVISIONS,
  fmtManwon,
  fmtManwonInt,
  fmtEok,
  fmtTrillion,
  fmtEokInt,
  formatNumberInput,
  parseNumberInput,
  sanitizeDecimalInput,
  useCountUp,
  ResultNextLinks,
} from "./shared";
import NumberInput from "@/components/NumberInput";
import { OPI1_MAX_RATE, OPI_LATEST, OPI_LATEST_BOTTOM, opiRateSummary } from "./opiData";
import { initialProfitTrillion } from "./annualOp";
import { parseShareHash, type SamsungShareState } from "./shareState";
import { computePersonalBonus } from "./personalBonus";
import SavedScenarios from "./SavedScenarios";
import type { ScenarioInputs } from "./scenarioStorage";
// 결과 직하 광고 2곳 (2026-09-11 운영자 승인 배치 변경): 종전 첫 광고는 클라이언트 아래 7,183px(모바일 8.5화면)였다.
// HomeTopAd 는 calc/layout 하단 사본이 dedup 으로 죽고 이곳이 살아 유닛 수 불변, CalcResultAd 는 page.tsx 시나리오 구간에서 이동.
import { CalcResultAd, HomeTopAd } from "@/components/AdPlacement";

// 하단 시뮬레이터는 해당 구역에 접근할 때만 마운트해 첫 계산과의 경쟁을 줄인다.
const MultiYearRSUSimulator = dynamic(() => import("./MultiYearRSUSimulator"), {
  ssr: false,
  loading: () => <SimulatorLoading label="다년도 RSU 매도 시뮬레이터" />,
});
const MultiYearBonusSimulator = dynamic(
  () => import("./MultiYearBonusSimulator"),
  {
    ssr: false,
    loading: () => <SimulatorLoading label="다년도 누적 성과급 시뮬레이터" />,
  }
);

// 결과 공유용 canonical URL (page.tsx의 PAGE_PATH와 동일)
const SHARE_URL = "https://www.moneysalary.com/calc/samsung-bonus";

// 기존 공유 해시를 읽을 때도 사용하는 계산 기본값. 새 개인 해시는 생성하지 않는다.
// p 는 DS부문 확정치(1월 말, annualOp.ts dsProfitTrillion)를 채우면 바뀐다(전사 잠정실적으로는 안 바뀜). o1 은 opiData 단일 소스에서 파생.
const SHARE_DEFAULTS: SamsungShareState = {
  d: "memory",
  s: 80_000_000,
  p: initialProfitTrillion(),
  y: 2026,
  o1: FIXED_OPI1_RATE,
  ac: DEFAULT_BONUS_CREDIT_RATE,
  ins: true,
  counts: Object.fromEntries(DIVISIONS.map((d) => [d.id, d.defaultCount])),
  ratios: Object.fromEntries(DIVISIONS.map((d) => [d.id, d.defaultRatio])),
};
const DIVISION_IDS = DIVISIONS.map((d) => d.id);

/** 사업부 색 위에 얹는 글자색 — 주황·빨강 바탕에서는 흰 글자가 잘 안 읽혀 짙은 색을 쓴다 */
function textColorOn(divisionColor: string): string {
  return divisionColor === "#0145F2" ? "#FFFFFF" : "#111827";
}

function SimulatorLoading({ label }: { label: string }) {
  return (
    <section role="status" className="flex min-h-[560px] items-center justify-center rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-6 text-center text-xs text-faint-blue">
      {label} 불러오는 중…
    </section>
  );
}

// ────────────────────────────────────────────────────────────
// 메인
// ────────────────────────────────────────────────────────────

export default function SamsungBonusClient() {
  // 첫 렌더는 기본값(SSR 일치) — 공유 해시 복원은 마운트 후 effect 에서 1회
  const [year, setYear] = useState(SHARE_DEFAULTS.y); // 적용 연도
  const [profitFmt, setProfitFmt] = useState(String(SHARE_DEFAULTS.p)); // 조원 — 자유 입력
  const [counts, setCounts] = useState<Record<string, string>>(defaultDivisionCounts);
  const [ratios, setRatios] = useState<Record<string, string>>(defaultDivisionRatios);

  // 본인 케이스 state — MySalaryCalculator + MultiYearBonusSimulator 공유
  const [salaryFmt, setSalaryFmt] = useState(SHARE_DEFAULTS.s.toLocaleString("ko-KR"));
  const [selectedDivId, setSelectedDivId] = useState<string>(SHARE_DEFAULTS.d);
  // 추가 세액공제 가정 디폴트는 성과급 계산기 23종 공통값(bonusTaxCalc DEFAULT_BONUS_CREDIT_RATE = 0)과
  // 맞춘다 — 소득세는 연말정산 구조의 실제 엔진 차이라 추가 가정이 없다(2026-09-25 A18, 종전 30%).
  // 계산기마다 다르면 같은 삼성 계열 OPI 를 계산하는 /calc/samsung-display-bonus 와 세후가 갈린다.
  const [creditRate, setCreditRate] = useState<number>(DEFAULT_BONUS_CREDIT_RATE);
  const [applyInsurance, setApplyInsurance] = useState<boolean>(true);
  // OPI1(기존 OPI) 지급률 — 상한·기본값·실지급률은 opiData.ts 단일 소스(기본 = 최신 최고 실지급률)
  const [opi1Rate, setOpi1Rate] = useState<number>(SHARE_DEFAULTS.o1);

  function resetDivisions() {
    setCounts(defaultDivisionCounts());
    setRatios(defaultDivisionRatios());
  }
  const usesDefaultDivisions = useMemo(() => {
    const defaultCounts = defaultDivisionCounts();
    const defaultRatios = defaultDivisionRatios();
    return DIVISION_IDS.every((id) => parseNumberInput(counts[id]) === parseNumberInput(defaultCounts[id]) && Number(ratios[id]) === Number(defaultRatios[id]));
  }, [counts, ratios]);

  const profit = Math.max(0, Number(profitFmt) || 0);
  const threshold = getThreshold(year);
  // 임계값 정보 없는 연도(범위 외)는 체크 없이 영업이익 그대로 적용
  const thresholdMet = threshold > 0 ? profit >= threshold : true;
  const triggered = thresholdMet;

  // 풀 분배 본체는 순수 함수(model.ts computeDivisionPool) — 회귀 테스트가 같은 함수를 검증한다.
  const result = useMemo(() => {
    const pool = computeDivisionPool(profit, counts, ratios, triggered);
    return {
      totalFundManwon: pool.totalFundManwon,
      totalFundTrillion: fmtTrillion(pool.totalFundManwon),
      totalFundEok: fmtEokInt(pool.totalFundManwon),
      perDivision: pool.perDivision,
      max: pool.max,
      ratioSum: pool.ratioSum,
    };
  }, [profit, counts, ratios, triggered]);

  const poolInputsValid = isValidCalculationNumber(profitFmt, 0) &&
    isValidCalculationNumber(year, 2026, 2035) &&
    Object.values(counts).every((value) => isValidCalculationNumber(value, 0)) &&
    Object.values(ratios).every((value) => isValidCalculationNumber(value, 0)) &&
    Object.values(counts).some((value) => parseNumberInput(value) > 0) && result.ratioSum > 0;
  const poolMeasurement = useCalculatorMeasurement({
    calcType: "samsung-bonus-pool",
    valid: poolInputsValid && Number.isFinite(result.totalFundManwon) &&
      result.perDivision.every((division) => Number.isFinite(division.total)),
    resultKey: result,
  });

  // 기존 공유 해시 수신 호환성만 유지한다. 입력 변경으로 URL을 새로 작성하지 않는다.
  // 마운트 시 1회 복원. 앵커 해시(#tai-title 등, '=' 없음)는 무시한다.
  useEffect(() => {
    const parsed = parseShareHash(window.location.hash, { divisionIds: DIVISION_IDS, maxOpi1: OPI1_MAX_RATE });
    if (!parsed) return;
    if (parsed.d !== undefined) setSelectedDivId(parsed.d);
    if (parsed.s !== undefined) setSalaryFmt(parsed.s.toLocaleString("ko-KR"));
    if (parsed.p !== undefined) setProfitFmt(String(parsed.p));
    if (parsed.y !== undefined) setYear(parsed.y);
    if (parsed.o1 !== undefined) setOpi1Rate(parsed.o1);
    if (parsed.ac !== undefined) setCreditRate(parsed.ac);
    if (parsed.ins !== undefined) setApplyInsurance(parsed.ins);
    if (parsed.counts) setCounts((current) => ({
      ...current, ...Object.fromEntries(Object.entries(parsed.counts!).map(([id, value]) => [id, value.toLocaleString("ko-KR")])),
    }));
    if (parsed.ratios) setRatios((current) => ({
      ...current, ...Object.fromEntries(Object.entries(parsed.ratios!).map(([id, value]) => [id, String(value)])),
    }));
  }, []);
  const currentInputs: SamsungShareState = {
      d: selectedDivId, s: parseNumberInput(salaryFmt), p: profit, y: year, o1: opi1Rate, ac: creditRate, ins: applyInsurance,
      counts: Object.fromEntries(DIVISION_IDS.map((id) => [id, parseNumberInput(counts[id])])),
      ratios: Object.fromEntries(DIVISION_IDS.map((id) => [id, Number(ratios[id])])),
  };
  function restoreSavedScenario(saved: ScenarioInputs) {
    setSelectedDivId(saved.d);
    setSalaryFmt(saved.s.toLocaleString("ko-KR"));
    setProfitFmt(String(saved.p));
    setYear(saved.y);
    setOpi1Rate(saved.o1);
    setCreditRate(saved.ac);
    setApplyInsurance(saved.ins);
    setCounts(Object.fromEntries(DIVISION_IDS.map(id => [id, saved.counts[id].toLocaleString("ko-KR")])));
    setRatios(Object.fromEntries(DIVISION_IDS.map(id => [id, String(saved.ratios[id])])));
  }
  // 시뮬레이터 2종 입력은 지연값 — 메인 입력 타이핑 렌더가 먼저 커밋되고 무거운 다년도 재계산이 뒤따른다 (S2-0).
  // IO 지연 마운트(DeferredSection, 고정 min-height 560)는 그대로 — 광고 위 높이 불변.
  const deferredCounts = useDeferredValue(counts);
  const deferredRatios = useDeferredValue(ratios);
  const deferredSalary = useDeferredValue(parseNumberInput(salaryFmt));
  const deferredCreditRate = useDeferredValue(creditRate);
  const deferredApplyInsurance = useDeferredValue(applyInsurance);
  const deferredSelectedDivId = useDeferredValue(selectedDivId);
  const deferredOpi1Rate = useDeferredValue(opi1Rate);
  const divisionTotals = useMemo(
    () => result.perDivision.map((d) => ({ id: d.id, label: d.label, shortLabel: d.shortLabel, color: d.color, total: d.total })),
    [result]
  );
  const deferredDivisionTotals = useDeferredValue(divisionTotals);
  // "47%" 와 "였습니다" 사이에서 줄이 갈라지지 않게 마지막 숫자를 뒤 낱말과 묶는다
  const latestOpi = opiRateSummary(2);
  const lastRateAt = latestOpi.lastIndexOf(" ") + 1;

  return (
    <div className="space-y-4 mb-10">
      <section aria-label="계산 자료와 가정 구분" className="rounded-2xl border border-electric/20 bg-electric-5 p-4 text-sm leading-relaxed text-muted-blue dark:text-canvas-300">
        <p><strong className="text-navy dark:text-canvas-50">지급 이력:</strong> {`${OPI_LATEST.fiscalYear}년분 OPI는 ${latestOpi.slice(0, lastRateAt)}`}<span className="whitespace-nowrap">{`${latestOpi.slice(lastRateAt)}였습니다`}</span>(보도 기준). 개인 지급액을 확정하지 않습니다.</p>
        <p className="mt-2"><strong className="text-navy dark:text-canvas-50">모델 가정:</strong> 최초 영업이익 {SHARE_DEFAULTS.p}조원·기준 연봉 8,000만원과 사업부 인원·가중치는 계산용 가정입니다. 실제 확정 실적이나 회사의 개인별 산정 기준이 아닙니다.</p>
        <p className="mt-2"><strong className="text-navy dark:text-canvas-50">직접 입력:</strong> 영업이익·연봉·사업부·세금 가정을 조정하면 현재 입력을 바탕으로 추정합니다. 초기 예시값을 본인 조건에 맞게 바꿔 주세요.</p>
      </section>
      {/* 영업이익 + 고정 정책 */}
      <section
        {...poolMeasurement.inputProps}
        className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-6 transition-shadow hover:shadow-md"
        aria-labelledby="profit-section-title"
      >
        <h2
          id="profit-section-title"
          className="text-[10px] font-black uppercase tracking-[0.2em] text-faint-blue mb-5"
        >
          주요 변수 — 영업이익·적용 연도
        </h2>

        {/* 적용 연도 선택 — 임계값 자동 결정 */}
        <div className="mb-5">
          <div className="flex items-end justify-between mb-2">
            <label
              htmlFor="year-input"
              className="text-xs font-bold uppercase tracking-widest text-faint-blue inline-flex items-center gap-1.5"
            >
              <Calendar size={11} aria-hidden /> 적용 연도
            </label>
            <span
              className="text-2xl font-black tabular-nums"
              style={{ color: "hsl(var(--link))" }}
            >
              {year}년
            </span>
          </div>
          <input
            id="year-input"
            type="range"
            min={2026}
            max={2035}
            step={1}
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="w-full h-2 rounded-full appearance-none cursor-pointer transition-all"
            style={{
              background: `linear-gradient(to right, #7C83FF 0%, #7C83FF ${
                ((year - 2026) / (2035 - 2026)) * 100
              }%, #DDE4EC ${
                ((year - 2026) / (2035 - 2026)) * 100
              }%, #DDE4EC 100%)`,
              accentColor: "#7C83FF",
            }}
            aria-label="적용 연도"
          />
          <div className="flex flex-wrap gap-1.5 mt-2">
            {[2026, 2027, 2028, 2029, 2030, 2032, 2035].map((y) => {
              const active = year === y;
              return (
                <button
                  key={y}
                  type="button"
                  onClick={() => setYear(y)}
                  aria-pressed={active}
                  className={`text-[10px] font-bold px-2.5 py-1.5 rounded-full transition-colors ${
                    active
                      ? "bg-electric text-white"
                      : "bg-canvas-50 dark:bg-canvas-800 text-muted-blue hover:bg-electric hover:text-white"
                  }`}
                >
                  {y}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-faint-blue mt-2 leading-relaxed">
            보도 지급조건: <strong className="text-navy dark:text-canvas-50">{getThresholdPeriod(year)}</strong>{" "}
            — 영업이익이 이 기준에 미달하면 성과급 풀 미활성.
          </p>
        </div>

        {/* 영업이익 자유 입력 — 콤마 포맷 통일 */}
        <div className="mb-5">
          <div className="flex items-end justify-between mb-2">
            <label
              htmlFor="profit-input"
              className="text-xs font-bold uppercase tracking-widest text-faint-blue"
            >
              DS부문 영업이익
            </label>
            <span
              className="text-3xl font-black tabular-nums"
              style={{ color: triggered ? "hsl(var(--link))" : "hsl(var(--destructive))" }}
              aria-live="polite"
            >
              {profit.toLocaleString("ko-KR")}
              <span className="text-base ml-0.5">조원</span>
            </span>
          </div>
          <div className="relative">
            <NumberInput
              id="profit-input"
              type="text"
              inputMode="decimal"
              value={profitFmt}
              onChange={(e) => setProfitFmt(sanitizeDecimalInput(e.target.value))}
              className="w-full rounded-xl px-4 py-3 text-2xl font-black tabular-nums focus:outline-none transition-all pr-14 text-electric"
              style={{
                backgroundColor: "hsl(var(--accent))",
                border: "1.5px solid hsl(var(--input))",
              }}
              placeholder="350"
              aria-label="DS부문 영업이익 (조원)"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-electric">
              조원
            </span>
          </div>
          {/* 임계값 게이지 — 영업이익 vs 임계값 시각화 */}
          {threshold > 0 && (
            <div className="mt-3">
              {/* mb-4: 게이지 위 '▼ N조' 마커 라벨 공간 확보 (라벨이 막대 위로 뜸) */}
              <div className="flex items-center justify-between mb-4">
                <span className="text-[11px] font-bold text-faint-blue">
                  임계값 기준 ({threshold}조)
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-black ${
                    triggered ? "text-success" : "text-destructive"
                  }`}
                >
                  {triggered ? (
                    <>
                      <CheckCircle2 size={12} aria-hidden />
                      충족 (+{Math.round(((profit - threshold) / threshold) * 100)}%)
                    </>
                  ) : (
                    <>
                      <AlertCircle size={12} aria-hidden />
                      미달 ({Math.round(((threshold - profit) / threshold) * 100)}% 부족)
                    </>
                  )}
                </span>
              </div>
              {/* overflow-hidden 금지 — 마커 라벨이 막대 밖(위)에 렌더된다. 내부 막대는 자체 rounded */}
              <div className="relative h-2.5 rounded-full bg-canvas-100 dark:bg-canvas-800">
                {/* 영업이익 막대 */}
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(100, (profit / (threshold * 1.5)) * 100)}%`,
                    backgroundColor: triggered ? "#10B981" : "#EF4444",
                  }}
                />
                {/* 임계값 마커 */}
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-slate-900 dark:bg-canvas-50"
                  style={{
                    left: `${(threshold / (threshold * 1.5)) * 100}%`,
                  }}
                  aria-hidden
                />
                <span
                  className="absolute -top-0.5 text-[9px] font-black text-navy whitespace-nowrap"
                  style={{
                    left: `${(threshold / (threshold * 1.5)) * 100}%`,
                    transform: "translateX(-50%) translateY(-100%)",
                  }}
                  aria-hidden
                >
                  ▼ {threshold}조
                </span>
              </div>
              {!triggered && (
                <div className="mt-2 rounded-lg p-3 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 flex items-start gap-2">
                  <AlertCircle
                    size={14}
                    className="text-destructive flex-shrink-0 mt-0.5"
                    aria-hidden
                  />
                  <div className="text-[11px] text-rose-700 dark:text-rose-300 leading-relaxed">
                    <strong>{year}년 임계값 {threshold}조 미달</strong> — 보도상
                    이 연도는 영업이익 {threshold}조 이상일 때만 성과급 풀이
                    활성화됩니다. 현재 영업이익으로는 사업부별 1인당 성과급이
                    0원으로 산정됩니다.
                  </div>
                </div>
              )}
            </div>
          )}

          <div
            className="flex flex-wrap gap-1.5 mt-2"
            role="group"
            aria-label="영업이익 빠른선택"
          >
            {[30, 50, 100, 200, 350, 500, 1000].map((v) => {
              const active = profitFmt === String(v);
              return (
                <button
                  key={v}
                  type="button"
                  onClick={() => setProfitFmt(String(v))}
                  aria-pressed={active}
                  className={`text-[10px] font-bold px-2.5 py-1.5 rounded-full transition-colors ${
                    active
                      ? "bg-electric text-white"
                      : "bg-canvas-50 dark:bg-canvas-800 text-muted-blue hover:bg-electric hover:text-white"
                  }`}
                >
                  {v}조
                </button>
              );
            })}
          </div>
        </div>

        {/* 고정 정책 — 휴대폰에서도 나란히 */}
        <div className="grid grid-cols-2 gap-3">
          <FixedPolicyCard
            label="성과급 재원 비율"
            value="10.5%"
            note="DS부문 영업이익의 10.5% — 노사 합의 보도 기반"
            color="#7C83FF"
          />
          <FixedPolicyCard
            label="부문 : 사업부"
            value="4 : 6"
            note="부문 균등 40% · 사업부 가중 60%"
            color="#F59E0B"
          />
        </div>

        {/* 총 재원 */}
        <div
          className="mt-5 rounded-xl px-4 py-3 flex justify-between items-center"
          style={{
            background:
              "linear-gradient(90deg, #0145F210 0%, #7C83FF10 100%)",
          }}
        >
          <span className="text-xs font-bold uppercase tracking-widest text-faint-blue">
            총 재원
          </span>
          <span
            className="text-navy dark:text-canvas-50 font-black tabular-nums"
            aria-live="polite"
          >
            {result.totalFundTrillion}조{" "}
            <span className="text-faint-blue font-bold text-sm">
              ({result.totalFundEok}억원)
            </span>
          </span>
        </div>
      </section>

      {/* 사업부 설정 */}
      <section
        className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-6"
        aria-labelledby="division-section-title"
        {...poolMeasurement.inputProps}
      >
        {/* 고급 설정이라 접어 둔다(2026-12-25). 휴대폰에서 이 칸이 880px 을 차지해 결과와 첫 광고가 네 화면 아래에 있었다.
            기본값으로 이미 계산돼 있고, 누르면 같은 칸이 그대로 열린다. */}
        <details className="group">
          <summary className="grid min-h-11 cursor-pointer list-none grid-cols-[1fr_auto] items-center gap-x-3 [&::-webkit-details-marker]:hidden">
            <h2 id="division-section-title" className="text-sm font-black text-navy dark:text-canvas-50">
              사업부 인원·가중치
            </h2>
            <span className="row-span-2 text-electric transition-transform group-open:rotate-180" aria-hidden>
              ▾
            </span>
            <span className="text-xs text-faint-blue">
              {!poolInputsValid ? "입력값을 확인해 주세요" : usesDefaultDivisions ? "기본값으로 계산 중 · 눌러서 바꾸기" : "직접 바꾼 값으로 계산 중"}
            </span>
          </summary>
          <div className="mt-5">
            <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
              <p className="text-[11px] text-faint-blue">
                가중치 합계{" "}
                <span className="text-navy dark:text-canvas-50 font-black tabular-nums">
                  {result.ratioSum.toFixed(1)}
                </span>{" "}
                (상대값 — 1.0이 표준)
              </p>
              <button
                type="button"
                onClick={resetDivisions}
                aria-label="사업부 인원·가중치 초기화"
                className="text-[10px] font-black px-2.5 py-1.5 rounded-lg bg-canvas-50 dark:bg-canvas-800 text-muted-blue border border-canvas-200 dark:border-canvas-700 hover:border-electric hover:text-electric transition-colors inline-flex items-center gap-1"
              >
                <RotateCcw size={10} aria-hidden /> 초기화
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {DIVISIONS.map((d) => (
                <div key={d.id}>
                  <p
                    className="text-sm font-black mb-3 inline-flex items-center gap-1.5"
                    style={{ color: "hsl(var(--link))" }}
                  >
                    <span
                      className="w-3 h-3 rounded-full inline-flex items-center justify-center text-[8px] font-black"
                      style={{ backgroundColor: d.color, color: textColorOn(d.color) }}
                      aria-hidden
                    >
                      {d.shortLabel}
                    </span>
                    {d.label}
                  </p>
                  <div className="space-y-3">
                    <LabeledCommaInput
                      division={d.label}
                      label="인원"
                      unit="명"
                      value={counts[d.id]}
                      onChange={(v) =>
                        setCounts((prev) => ({ ...prev, [d.id]: v }))
                      }
                      color={d.color}
                    />
                    <LabeledDecimalInput
                      division={d.label}
                      label="사업부 가중치"
                      unit="× 표준"
                      value={ratios[d.id]}
                      onChange={(v) =>
                        setRatios((prev) => ({ ...prev, [d.id]: v }))
                      }
                      color={d.color}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 space-y-2">
              <p className="text-[11px] text-faint-blue leading-relaxed">
                가중치는 절대 합이 1일 필요 없는 <strong>상대값</strong>입니다.
                1.0이 표준, 0.7이 70% 가중, 0.0이면 사업부 분배 제외. 사업부 풀(60%)을
                Σ(인원×가중치)로 정규화해 분배합니다.
              </p>
              <div
                className="rounded-lg px-3 py-2.5 text-[11px] leading-relaxed"
                style={{
                  backgroundColor: "#F59E0B0F",
                  border: "1px solid #F59E0B33",
                }}
              >
                <p className="font-black text-amber-700 dark:text-amber-400 mb-1">
                  기본 가중치 — 사이트 추정 보정
                </p>
                <ul className="text-muted-blue dark:text-canvas-400 space-y-0.5 list-disc pl-4">
                  <li>
                    메모리 <strong>1.0</strong> · 공통 <strong>0.55</strong> ·
                    파운드리·LSI <strong>0.05</strong> → 350조 입력 시 약
                    858/579/269% (사이트 추정값)
                  </li>
                  <li>
                    보도된 합의는 <strong>1.0 / 0.7 / 0.0</strong> — 위 값으로 직접
                    입력 가능 (기본값은 사이트 추정)
                  </li>
                  <li>
                    <strong>2026년</strong>: 적자 사업부(파운드리·LSI) 가중치 0
                    근처. <strong>2027년~</strong>: 사업부 성과에 따라 가변.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </details>
      </section>

      {/* 1인당 평균 결과 */}
      <section
        className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-6"
        aria-labelledby="avg-result-title"
        ref={poolMeasurement.resultRef}
      >
        <h2
          id="avg-result-title"
          className="text-[10px] font-black uppercase tracking-[0.2em] text-faint-blue mb-1"
        >
          OPI2 1인당 모델 추정 (세전 · 기준 연봉 적용)
        </h2>
        <p className="text-[11px] text-faint-blue mb-5">
          현재 영업이익·인원·가중치 가정으로 계산한 사업부별 값입니다. 실제 지급액이
          아니며, OPI1을 합산한 연봉별 추정은 아래 개인 계산에서 확인합니다.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {result.perDivision.map((r) => (
            <ResultCard
              key={r.id}
              label={r.label}
              color={r.color}
              bgTint={r.bgTint}
              shortLabel={r.shortLabel}
              buPart={r.buPart}
              saPart={r.saPart}
              total={r.total}
              max={result.max}
            />
          ))}
        </div>
        {/* 첫 결과(1인당 모델) 직하 광고 — 다음 링크는 광고 아래 (광고 위 UI 금지 규칙 준수) */}
        <HomeTopAd />
        <ResultNextLinks
          className="mt-8"
          position="samsung-pool-next"
          links={[
            {
              href: "#my-calc-title",
              label: "내 연봉으로 세후 계산하기",
            },
          ]}
        />
      </section>

      {/* 페이지 안 바로가기 — 히어로(모든 광고 위)에 있던 줄을 첫 광고(위 HomeTopAd) 아래로 옮겼다(2026-10-05 운영자 승인 #6).
          '내 연봉으로 바로 계산'(#my-calc-title)은 바로 아래 섹션이 그 계산기라 뺐다. 이 줄을 광고 위·히어로로 되돌리지 말 것. */}
      <nav aria-label="삼성 성과급 계산기 바로가기" className="flex flex-wrap justify-center gap-2">
        <a href="#tai-title" className="inline-flex min-h-11 items-center rounded-xl border border-electric/30 px-4 py-2 text-sm font-bold text-electric focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric">
          월 기본급으로 TAI 계산
        </a>
        <a href="#opi-actual-title" className="inline-flex min-h-11 items-center rounded-xl border border-electric/30 px-4 py-2 text-sm font-bold text-electric focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric">
          지난 OPI 지급 이력
        </a>
      </nav>

      {/* 내 연봉으로 계산 */}
      <MySalaryCalculator
        poolInputsValid={poolInputsValid}
        perDivision={result.perDivision}
        salaryFmt={salaryFmt}
        setSalaryFmt={setSalaryFmt}
        selectedDivId={selectedDivId}
        setSelectedDivId={setSelectedDivId}
        creditRate={creditRate}
        setCreditRate={setCreditRate}
        applyInsurance={applyInsurance}
        setApplyInsurance={setApplyInsurance}
        opi1Rate={opi1Rate}
        setOpi1Rate={setOpi1Rate}
        scenarioInputs={currentInputs}
        onRestoreScenario={restoreSavedScenario}
      />

      <PrivateFeedback target="samsung_bonus" />

      {/* SK하이닉스 비교 */}
      <aside
        className="rounded-2xl p-5"
        style={{
          background: "#10B98108",
          border: "1px solid #10B98133",
        }}
        aria-labelledby="hynix-compare-title"
      >
        <h2
          id="hynix-compare-title"
          className="text-[10px] font-black uppercase tracking-[0.2em] mb-2"
          style={{ color: "hsl(var(--success))" }}
        >
          SK하이닉스 성과급과 비교
        </h2>
        <div className="flex items-start gap-3">
          <Lightbulb
            className="w-5 h-5 mt-0.5 flex-shrink-0"
            style={{ color: "#10B981" }}
            aria-hidden
          />
          <div className="text-sm text-muted-blue dark:text-canvas-300 leading-relaxed">
            <p className="font-black text-emerald-700 dark:text-emerald-400 mb-1">
              SK하이닉스 성과급 확정치 (2025 실적 기준)
            </p>
            <p>
              영업이익{" "}
              <strong className="text-navy dark:text-canvas-50">47.2조</strong>{" "}
              → PS{" "}
              <strong className="text-navy dark:text-canvas-50">2,964%</strong>{" "}
              + PI{" "}
              <strong className="text-navy dark:text-canvas-50">300%</strong>{" "}
              (기준급=연봉÷20 대비, 상한 1000% 폐지 후 첫 적용)
            </p>
            <p className="mt-1">
              → 연봉 1억 기준 PS 세전{" "}
              <strong
                className="text-lg font-black"
                style={{ color: "hsl(var(--success))" }}
              >
                약 1억 4,820만원
              </strong>
              <span className="text-xs text-faint-blue ml-2">
                (80% 즉시·20% 조기지급)
              </span>
            </p>
            <p className="mt-1 text-xs">
              2026 임단협 수정안(<strong>현금 50% + 자사주 50%</strong>)이
              2026-09-16 조합원 총투표에서 가결돼 최종 타결됐습니다 — 2026년
              성과급부터 신 체계 적용.
            </p>
            <p className="mt-2">
              <Link
                href="/calc/sk-hynix-bonus"
                className="text-xs font-bold underline"
                style={{ color: "hsl(var(--success))" }}
              >
                SK하이닉스 PS·PI 성과급 계산기에서 정밀 계산 →
              </Link>
            </p>
          </div>
        </div>
      </aside>

      {/* 다년도 누적 성과급 시뮬레이터 — 연도별 영업이익 + 임계값 자동 */}
      {/* 크롤러 가시 요약 — 시뮬레이터 본체는 ssr:false 라 서버 HTML에 없음 */}
      <div className="mt-2">
        <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-faint-blue mb-1">
          다년도 누적 성과급 시뮬레이터 — CL 직급·가고과 반영
        </h2>
        <p className="text-[11px] text-faint-blue mb-3 leading-relaxed">
          본인 CL 직급(CL1 고졸·전문대졸 / CL2 대졸 사원·대리 / CL3 과장·차장 /
          CL4 부장·수석)과 연도별 영업이익 시나리오를 설정하면 여러 해 누적
          세전·세후 성과급을 계산합니다. CL4는 평가 등급에 따라 가고과 1.4배 ·
          나고과 1.2배 · 일반 1.0배가 적용됩니다(하위 0.9·0.8배는 미반영, 분포
          직접 입력).
        </p>
      </div>
      <DeferredSection id="multi-year-bonus" label="다년도 누적 성과급 시뮬레이터" minHeight={560}>
      <MultiYearBonusSimulator
        counts={deferredCounts}
        ratios={deferredRatios}
        salary={deferredSalary}
        creditRate={deferredCreditRate}
        applyInsurance={deferredApplyInsurance}
        defaultDivId={deferredSelectedDivId}
        opi1Rate={deferredOpi1Rate}
      />
      </DeferredSection>

      {/* 다년도 RSU 매도 시뮬레이터 — 상단 사업부별 1인당 평균과 연동 */}
      {/* 크롤러 가시 요약 — 시뮬레이터 본체는 ssr:false 라 서버 HTML에 없음 */}
      <div className="mt-2">
        <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-faint-blue mb-1">
          다년도 RSU 매도 시뮬레이션
        </h2>
        <p className="text-[11px] text-faint-blue mb-3 leading-relaxed">
          특별경영성과급의 자사주(RSU) 지급분을 베스팅 일정(즉시 3분의 1 ·
          1~2년 잠금)에 따라 연도별 매도 가치로 환산합니다. 사업부별 1인당
          평균과 연동되며, 주가 시나리오를 바꿔 누적 수령액을 비교할 수
          있습니다.
        </p>
      </div>
      <DeferredSection id="multi-year-rsu" label="다년도 RSU 매도 시뮬레이터" minHeight={560}>
      <MultiYearRSUSimulator divisionTotals={deferredDivisionTotals} />
      </DeferredSection>

      <p className="text-center text-[11px] text-faint-blue">
        * 만원 단위 반올림 · 공개 노사 합의 보도 기반 추정 시뮬레이터
      </p>
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// 내 연봉으로 계산 — 세금 가정 사용자 조정 가능
// ────────────────────────────────────────────────────────────

function MySalaryCalculator({
  poolInputsValid,
  perDivision,
  salaryFmt,
  setSalaryFmt,
  selectedDivId,
  setSelectedDivId,
  creditRate,
  setCreditRate,
  applyInsurance,
  setApplyInsurance,
  opi1Rate,
  setOpi1Rate,
  scenarioInputs,
  onRestoreScenario,
}: {
  poolInputsValid: boolean;
  perDivision: Array<{
    id: string;
    label: string;
    color: string;
    bgTint: string;
    shortLabel: string;
    buPart: number;
    saPart: number;
    total: number;
  }>;
  salaryFmt: string;
  setSalaryFmt: (v: string) => void;
  selectedDivId: string;
  setSelectedDivId: (v: string) => void;
  creditRate: number;
  setCreditRate: (v: number) => void;
  applyInsurance: boolean;
  setApplyInsurance: (v: boolean) => void;
  opi1Rate: number;
  setOpi1Rate: (v: number) => void;
  scenarioInputs: SamsungShareState;
  onRestoreScenario: (inputs: ScenarioInputs) => void;
}) {
  const salary = parseNumberInput(salaryFmt);
  const selected =
    perDivision.find((d) => d.id === selectedDivId) ?? perDivision[0];
  const [compareAll, setCompareAll] = useState(false);

  const personal = useMemo(
    () => computePersonalBonus(salary, selected, opi1Rate, creditRate, applyInsurance),
    [salary, selected, creditRate, applyInsurance, opi1Rate],
  );

  // 사업부 3개 동시 비교 — 아래 결과 카드와 같은 계산(computePersonalBonus)을 사업부마다 한 번씩
  const compareRows = useMemo(() => {
    if (!compareAll) return [];
    return perDivision.map((d) => {
      const bonus = computePersonalBonus(salary, d, opi1Rate, creditRate, applyInsurance);
      return {
        id: d.id,
        label: d.label,
        color: d.color,
        shortLabel: d.shortLabel,
        grossManwon: bonus.totalGrossManwon,
        netManwon: bonus.netManwon,
        effRate: bonus.effRate,
      };
    });
  }, [compareAll, perDivision, salary, opi1Rate, creditRate, applyInsurance]);

  const animOpi1 = useCountUp(personal.opi1Manwon);
  const animOpi2 = useCountUp(personal.opi2Manwon);
  const animGross = useCountUp(personal.totalGrossManwon);
  const animNet = useCountUp(personal.netManwon);
  // 측정·공유·저장이 같은 조건을 쓴다
  const personalInputsValid = poolInputsValid && isValidCalculationNumber(salaryFmt, Number.MIN_VALUE) &&
    isValidCalculationNumber(creditRate, 0, 50) && isValidCalculationNumber(opi1Rate, 0, OPI1_MAX_RATE) &&
    [personal.totalGrossWon, personal.netWon, personal.deductWon].every(Number.isFinite);
  const personalMeasurement = useCalculatorMeasurement({
    calcType: "samsung-bonus-personal",
    valid: personalInputsValid,
    resultKey: personal,
  });

  return (
    <section
      className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-6"
      aria-labelledby="my-calc-title"
      onChangeCapture={personalMeasurement.inputProps.onChangeCapture}
    >
      <h2
        id="my-calc-title"
        tabIndex={-1}
        className="scroll-mt-28 text-[10px] font-black uppercase tracking-[0.2em] text-faint-blue mb-1 inline-flex items-center gap-1.5"
      >
        <User size={11} className="text-electric" aria-hidden /> 내 연봉으로
        계산 — 세전·세후
      </h2>
      <p className="text-[11px] text-faint-blue mb-5 leading-relaxed">
        처음에는 예시 연봉 8,000만원이 입력되어 있습니다. 연봉과 사업부를 바꾸면
        기준 연봉에 비례한 모델로 세전·세후를 추정합니다. 회사의 개인별 지급 산식과 다를 수 있습니다.
      </p>

      <div className="space-y-4">
        <div>
          <label
            htmlFor="my-salary"
            className="text-xs font-bold uppercase tracking-widest block mb-2 text-faint-blue"
          >
            내 연봉 (세전)
          </label>
          <div className="relative">
            <NumberInput
              id="my-salary"
              type="text"
              inputMode="numeric"
              enterKeyHint="done"
              value={salaryFmt}
              onChange={(e) =>
                setSalaryFmt(formatNumberInput(e.target.value))
              }
              className="w-full rounded-xl px-4 py-3 text-2xl font-black focus:outline-none transition pr-12 text-electric tabular-nums"
              style={{
                backgroundColor: "hsl(var(--accent))",
                border: "1.5px solid hsl(var(--input))",
              }}
              placeholder="80,000,000"
              aria-label="내 연봉 입력 (원)"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-electric">
              원
            </span>
          </div>
          <div
            className="flex flex-wrap gap-1.5 mt-2"
            role="group"
            aria-label="연봉 빠른선택"
            onClickCapture={personalMeasurement.inputProps.onClickCapture}
          >
            {[
              50_000_000,
              80_000_000,
              100_000_000,
              140_000_000,
              200_000_000,
            ].map((v) => {
              const active = parseNumberInput(salaryFmt) === v;
              return (
                <button
                  key={v}
                  type="button"
                  onClick={() => setSalaryFmt(v.toLocaleString("ko-KR"))}
                  aria-pressed={active}
                  className={`text-[10px] font-bold px-2.5 py-1.5 rounded-full transition-colors ${
                    active
                      ? "bg-electric text-white"
                      : "bg-canvas-50 dark:bg-canvas-800 text-muted-blue hover:bg-electric hover:text-white"
                  }`}
                >
                  {(v / 10000).toLocaleString("ko-KR")}만
                </button>
              );
            })}
          </div>
        </div>

        {/* 사업부 선택 — 실질은 단일 선택 버튼 그룹 (탭 위젯 아님) */}
        <div>
          <div className="flex items-center justify-between mb-2 gap-2 flex-wrap">
            <span
              id="div-select-label"
              className="text-xs font-bold uppercase tracking-widest text-faint-blue"
            >
              내 사업부 선택
            </span>
            <button
              type="button"
              onClick={() => setCompareAll((v) => !v)}
              aria-pressed={compareAll}
              className={`text-[10px] font-black px-2.5 py-1.5 rounded-lg border transition-colors inline-flex items-center gap-1 ${
                compareAll
                  ? "bg-electric text-white border-electric"
                  : "bg-canvas-50 dark:bg-canvas-800 text-muted-blue border-canvas-200 dark:border-canvas-700 hover:border-electric hover:text-electric"
              }`}
            >
              <Columns3 size={10} aria-hidden /> 3개 사업부 비교
            </button>
          </div>
          <div
            className="grid grid-cols-3 gap-2"
            role="group"
            aria-labelledby="div-select-label"
            onClickCapture={personalMeasurement.inputProps.onClickCapture}
          >
            {perDivision.map((d) => {
              const active = selectedDivId === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedDivId(d.id)}
                  className={`rounded-xl px-3 py-2 text-xs font-black border transition-all inline-flex items-center justify-center gap-1.5 ${
                    active
                      ? "text-white scale-[1.02] shadow-md"
                      : "bg-white dark:bg-canvas-900 hover:scale-[1.01]"
                  }`}
                  style={{
                    backgroundColor: active ? "hsl(var(--primary))" : "hsl(var(--card))",
                    borderColor: active ? "hsl(var(--primary))" : "hsl(var(--border))",
                    color: active ? "hsl(var(--primary-foreground))" : "hsl(var(--foreground))",
                  }}
                >
                  {active && <Check size={12} aria-hidden />}
                  {d.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3개 사업부 동시 비교 — 토글 시 표시 */}
        {compareAll && compareRows.length > 0 && (
          <div
            className="grid grid-cols-1 sm:grid-cols-3 gap-2"
            role="group"
            aria-label="사업부 3개 성과급 비교"
          >
            {compareRows.map((r) => (
              <div
                key={r.id}
                className="rounded-xl border bg-white dark:bg-canvas-900 p-4"
                style={{ borderColor: `${r.color}44` }}
              >
                <p
                  className="text-xs font-black mb-2 inline-flex items-center gap-1.5"
                  style={{ color: "hsl(var(--link))" }}
                >
                  <span
                    className="w-3 h-3 rounded-full inline-flex items-center justify-center text-[8px] font-black"
                    style={{ backgroundColor: r.color, color: textColorOn(r.color) }}
                    aria-hidden
                  >
                    {r.shortLabel}
                  </span>
                  {r.label}
                </p>
                <div className="text-[11px] text-muted-blue flex justify-between mb-1">
                  <span>세전</span>
                  <span className="font-bold text-navy dark:text-canvas-50 tabular-nums">
                    {fmtManwon(r.grossManwon)}
                  </span>
                </div>
                <div className="text-[11px] flex justify-between items-baseline">
                  <span className="text-muted-blue">세후</span>
                  <span
                    className="font-black tabular-nums text-base"
                    style={{ color: "hsl(var(--link))" }}
                  >
                    {fmtManwon(r.netManwon)}
                  </span>
                </div>
                <p className="text-[10px] text-faint-blue mt-1 text-right tabular-nums">
                  공제 {r.effRate.toFixed(1)}%
                </p>
              </div>
            ))}
          </div>
        )}

        {/* 세금 가정 조정 */}
        <details className="rounded-xl bg-canvas-50 dark:bg-canvas-800 p-4 group">
          <summary className="cursor-pointer text-xs font-black uppercase tracking-widest text-faint-blue inline-flex items-center gap-1.5 list-none">
            <Settings size={12} className="text-electric" aria-hidden /> 계산
            가정 조정 — OPI1·세금
            <span className="ml-auto text-electric group-open:rotate-180 transition-transform" aria-hidden>
              ▾
            </span>
          </summary>
          <div className="mt-4 space-y-4">
            <div>
              <div className="flex items-end justify-between mb-1.5">
                <span className="text-[11px] font-bold uppercase tracking-widest text-faint-blue">
                  OPI1 지급률 (연봉 대비)
                </span>
                <span
                  className="text-lg font-black tabular-nums"
                  style={{ color: "hsl(var(--link))" }}
                >
                  {opi1Rate}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={OPI1_MAX_RATE}
                step={1}
                value={opi1Rate}
                onChange={(e) => setOpi1Rate(Number(e.target.value))}
                className="w-full h-2 rounded-full appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #0145F2 0%, #0145F2 ${
                    (opi1Rate / OPI1_MAX_RATE) * 100
                  }%, #DDE4EC ${(opi1Rate / OPI1_MAX_RATE) * 100}%, #DDE4EC 100%)`,
                  accentColor: "#0145F2",
                }}
                aria-label="OPI1 지급률 (연봉 대비 %)"
              />
              <p className="text-[10px] text-faint-blue mt-1 leading-relaxed">
                기존 OPI는 연봉의 최대 {OPI1_MAX_RATE}%. {OPI_LATEST.fiscalYear}년
                실적분 실지급률(보도 기준): {opiRateSummary(2)} ·{" "}
                {OPI_LATEST_BOTTOM.division} {OPI_LATEST_BOTTOM.rate}% 등 — 본인
                사업부에 맞게 조정하세요.
              </p>
            </div>
            <div>
              <div className="flex items-end justify-between mb-1.5">
                <span className="text-[11px] font-bold uppercase tracking-widest text-faint-blue">
                  추가 세액공제 (가정)
                </span>
                <span
                  className="text-lg font-black tabular-nums"
                  style={{ color: "hsl(var(--link))" }}
                >
                  {creditRate}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={50}
                step={5}
                value={creditRate}
                onChange={(e) => setCreditRate(Number(e.target.value))}
                className="w-full h-2 rounded-full appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #0145F2 0%, #0145F2 ${
                    (creditRate / 50) * 100
                  }%, #DDE4EC ${(creditRate / 50) * 100}%, #DDE4EC 100%)`,
                  accentColor: "#0145F2",
                }}
                aria-label="추가 세액공제 가정"
              />
              <p className="text-[10px] text-faint-blue mt-1 leading-relaxed">
                근로소득세액공제·보험료 공제는 이미 반영(기본 {DEFAULT_BONUS_CREDIT_RATE}%).
                추가 공제로 성과급에 붙는 소득세가 더 줄어든다고 볼 때만 올리세요.{" "}
                <Link
                  href="/tools/finance/irp"
                  className="font-bold text-electric underline underline-offset-2"
                >
                  IRP
                </Link>
                ·연금저축·기부 등이 대표적입니다.
              </p>
            </div>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={applyInsurance}
                onChange={(e) => setApplyInsurance(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-electric flex-shrink-0"
                aria-describedby="insurance-help"
              />
              <span className="text-xs">
                <span className="font-bold text-navy dark:text-canvas-50">
                  4대보험 추가 부과 적용
                </span>
                <span
                  id="insurance-help"
                  className="block text-faint-blue mt-1 leading-relaxed"
                >
                  성과급은 보수에 합산되어 4대보험 정산 시 추가 부과됩니다.
                  단 국민연금은 기준소득월액 상한(2026년 7월부터 월 659만원,
                  연 환산 7,908만원)이 있어 고소득자는 추가 부과액이 적습니다.
                  실제 반영은 국민연금은 이듬해 7월 기준소득월액 재산정, 건강보험은
                  이듬해 4월 정산으로 이뤄지는 점도 참고하세요. 체크하지 않으면 4대보험은 포함하지 않고
                  소득세·지방세만 공제합니다.
                </span>
              </span>
            </label>
          </div>
        </details>

        {/* 결과 카드 — 정돈된 위계 (세후 강조 → 세전 → OPI 분해 → 산식)
            aria-live는 카운트업 애니메이션 스팸을 피하기 위해 최종값만 담은
            sr-only 노드로 분리 */}
        <div className="rounded-2xl overflow-hidden border border-canvas-200 dark:border-canvas-800 bg-white dark:bg-canvas-900">
          <p className="sr-only" aria-live="polite">
            {selected.label} 사업부 현재 입력 기준 추정 — 세전 합계{" "}
            {fmtManwon(personal.totalGrossManwon)}, 세후 실수령{" "}
            {fmtManwon(personal.netManwon)}
          </p>
          {/* 헤더 — 사업부 라벨 (단색 액센트 바) */}
          <div
            className="px-5 py-3 flex items-center justify-between"
            style={{ backgroundColor: selected.color, color: textColorOn(selected.color) }}
          >
            <div className="flex items-center gap-2">
              <span
                className="w-5 h-5 rounded-full inline-flex items-center justify-center text-[10px] font-black"
                style={{ backgroundColor: "rgba(0,0,0,0.2)" }}
                aria-hidden
              >
                {selected.shortLabel}
              </span>
              <p className="text-sm font-black">
                {selected.label} 사업부
              </p>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-[0.18em]">
              현재 입력 기준 추정
            </span>
          </div>

          {/* 메인 결과 — 세전 합계 / 세후 실수령 */}
          <div ref={personalMeasurement.resultRef} className="grid grid-cols-2 divide-x divide-canvas-200 dark:divide-canvas-800 border-b border-canvas-200 dark:border-canvas-800">
            <div className="px-5 py-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-faint-blue mb-1.5">
                세전 합계
              </p>
              {/* 숫자는 줄바꿈 금지·'만원' 앞에서만 줄바꿈(N2-calc-07 calc-03-F06 — 360~375px 에서 '39,60/8만원'처럼 숫자 중간이 끊기던 것).
                  줄 수는 종전 이하라 결과 직하 광고는 그대로이거나 위로만 간다. */}
              <p className="text-2xl sm:text-3xl font-black tabular-nums text-navy dark:text-canvas-50">
                <span className="whitespace-nowrap">{fmtManwonInt(animGross)}</span><wbr />만원
              </p>
              <p className="text-[11px] text-faint-blue mt-1 tabular-nums">
                {[
                  fmtEok(personal.totalGrossManwon),
                  `연봉의 ${personal.grossPct.toFixed(0)}%`,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
            <div
              className="px-5 py-5"
              style={{ backgroundColor: `${selected.color}08` }}
            >
              <p
                className="text-[10px] font-bold uppercase tracking-[0.18em] mb-1.5"
                style={{ color: "hsl(var(--link))" }}
              >
                세후 실수령
              </p>
              {/* 세후 칸은 카드 오른쪽 끝(overflow-hidden)이라 줄바꿈 금지 숫자가 안쪽 여백(20px)을 넘으면 잘린다 —
                  360px 미만은 한 단계 작은 글씨, 10억(100,000만원) 이상은 한 단계 더 작게(N2-calc-07, 2026-11-18 글꼴 폭 실측). */}
              <p
                className={`${personal.netManwon >= 100000 ? "text-xl min-[360px]:text-2xl" : "text-2xl min-[360px]:text-3xl"} sm:text-4xl font-black tabular-nums`}
                style={{ color: "hsl(var(--link))" }}
              >
                <span className="whitespace-nowrap">{fmtManwonInt(animNet)}</span><wbr />만원
              </p>
              <p className="text-[11px] text-faint-blue mt-1 tabular-nums">
                {[fmtEok(personal.netManwon), `공제 ${personal.effRate.toFixed(1)}%`]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
          </div>

          {/* OPI1 + OPI2 위계적 breakdown */}
          <div className="px-5 py-4 space-y-3 bg-canvas-50 dark:bg-canvas-800/50">
            {/* OPI1 한 줄 */}
            <div className="flex items-center justify-between gap-3 py-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-1 h-8 rounded-full bg-faint-blue/40" aria-hidden />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-faint-blue">
                    OPI1 · 기존 OPI(초과이익성과급)
                  </p>
                  <p className="text-[10px] text-faint-blue">
                    연봉 × {opi1Rate}% · 가정 조정 가능
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-base font-black tabular-nums text-navy dark:text-canvas-50">
                  {fmtManwon(animOpi1)}
                </p>
                <p className="text-[10px] text-faint-blue tabular-nums">
                  연봉의 {opi1Rate.toFixed(1)}%
                </p>
              </div>
            </div>

            {/* OPI2 + 부문/사업부 breakdown */}
            <div className="rounded-xl border border-canvas-200 dark:border-canvas-700 bg-white dark:bg-canvas-900 p-3">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span
                    className="w-1 h-8 rounded-full"
                    style={{ backgroundColor: selected.color }}
                    aria-hidden
                  />
                  <div>
                    <p
                      className="text-[10px] font-bold uppercase tracking-[0.15em]"
                      style={{ color: "hsl(var(--link))" }}
                    >
                      OPI2 · 특별경영성과급
                    </p>
                    <p className="text-[10px] text-faint-blue">
                      영업이익 기반 · 부문(40%) + 사업부(60%)
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-base font-black tabular-nums text-navy dark:text-canvas-50">
                    {fmtManwon(animOpi2)}
                  </p>
                  <p className="text-[10px] text-faint-blue tabular-nums">
                    연봉의 {(personal.opi2Multiplier * 100).toFixed(0)}%
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-2">
                <div className="rounded-lg px-3 py-2 bg-canvas-50 dark:bg-canvas-800">
                  <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-faint-blue mb-0.5">
                    부문 (균등 40%)
                  </p>
                  <p className="text-sm font-black tabular-nums text-navy dark:text-canvas-50">
                    {fmtManwon(personal.opi2BuManwon)}
                  </p>
                </div>
                <div
                  className="rounded-lg px-3 py-2"
                  style={{ backgroundColor: `${selected.color}10` }}
                >
                  <p
                    className="text-[9px] font-bold uppercase tracking-[0.15em] mb-0.5"
                    style={{ color: "hsl(var(--link))" }}
                  >
                    사업부 (가중 60%)
                  </p>
                  <p
                    className="text-sm font-black tabular-nums"
                    style={{ color: "hsl(var(--link))" }}
                  >
                    {fmtManwon(personal.opi2SaManwon)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 산식 푸터 */}
          <div className="px-5 py-3 border-t border-canvas-200 dark:border-canvas-800 bg-canvas-50 dark:bg-canvas-800/30">
            <p className="text-[10px] text-muted-blue dark:text-canvas-400 leading-relaxed tabular-nums">
              <span className="font-bold text-faint-blue">산식 · </span>
              OPI1 {fmtManwonInt(personal.opi1Manwon)} + OPI2 (부문{" "}
              {fmtManwonInt(personal.opi2BuManwon)} + 사업부{" "}
              {fmtManwonInt(personal.opi2SaManwon)}) ={" "}
              <strong className="text-navy dark:text-canvas-50">
                세전 {fmtManwonInt(personal.totalGrossManwon)}만원
              </strong>
            </p>
          </div>
        </div>

        {/* 세후 실수령 직하 광고 — 페이지 최대 참여 순간. page.tsx 시나리오 구간(11,925px)에서 이동(2026-09-11).
            ResultNextLinks(OfferSlot 포함)는 광고 아래로 내려가 C6(오퍼 카드가 광고 위) 도 함께 해소. */}
        <CalcResultAd />

        {/* 결과 직하 다음 액션 — 세후 확인 직후가 페이지 최대 참여 순간.
            calcResult: 오퍼 활성 시 "성과급 {amount}만원 …" 보간용 (내부 링크는 유지)
            pt-2: 부모 space-y-4 가 mt-8 을 덮어 광고 아래 첫 링크가 광고 바깥 여백(24px)에 바로 붙던 것을 32px 로 띄운다
            (2026-09-26 승인 5번 — 광고 아래 간격만, 광고 위치 불변. padding 이라 margin 병합에 먹히지 않는다). */}
        {personal.totalGrossWon > 0 && (
          <ResultNextLinks
            className="mt-8 pt-2"
            position="samsung-personal-next"
            calcResult={{ amount: Math.round(personal.totalGrossWon / 10000) }}
            links={[
              {
                href: "/salary-db/samsung-electronics",
                label: "삼성전자 CL 연봉표·공시 기준 확인",
                primary: true,
              },
              {
                href: "/guides/chip-stock-tax-guide",
                label: "성과급 세금·주식보상 기준 읽기",
              },
            ]}
          />
        )}

        {/* 공제 상세 + 면책 */}
        {personal.totalGrossWon > 0 && (
          <details className="rounded-xl bg-canvas-50 dark:bg-canvas-800 p-4 group">
            <summary className="cursor-pointer text-xs font-black uppercase tracking-widest text-faint-blue flex items-center justify-between">
              공제 항목 상세
              <span className="text-electric group-open:rotate-180 transition-transform" aria-hidden>
                ▾
              </span>
            </summary>
            <div className="mt-3 space-y-1.5 text-xs">
              <DeductRow
                label={`소득세 (합산 연간 세액 증가분${creditRate > 0 ? ` · 추가 공제 ${creditRate}%` : ""})`}
                value={personal.breakdown.incomeTax}
              />
              <DeductRow
                label="지방소득세 (소득세의 10%)"
                value={personal.breakdown.localTax}
              />
              {applyInsurance && (
                <>
                  {/* 요율 라벨은 계산(model.ts 기본 요율 = 현행 포인터)과 같은 출처 — 1/1 전환 때 함께 바뀐다 (2026-11-01 B17) */}
                  <DeductRow
                    label={`국민연금 (${CURRENT_RATE_LABELS.pension} · 기준소득월액 상한 적용)`}
                    value={personal.breakdown.nationalPension}
                  />
                  <DeductRow
                    label={`건강보험 (${CURRENT_RATE_LABELS.health})`}
                    value={personal.breakdown.healthIns}
                  />
                  <DeductRow
                    label={`장기요양 (건강보험의 ${CURRENT_RATE_LABELS.ltcRatio})`}
                    value={personal.breakdown.longTermCare}
                  />
                  <DeductRow
                    label={`고용보험 (${CURRENT_RATE_LABELS.employment})`}
                    value={personal.breakdown.employment}
                  />
                </>
              )}
              <div className="border-t border-canvas-200 dark:border-canvas-700 mt-2 pt-2">
                <DeductRow
                  label="총 공제"
                  value={personal.deductWon}
                  bold
                />
              </div>
              <p className="text-[10px] text-faint-blue mt-3 leading-relaxed">
                ※ 추정치이며 실제 회사 원천징수와 다릅니다. 소득세는 연봉+성과급
                합산 세액의 증가분(추가 공제 {creditRate}%).{" "}
                {applyInsurance
                  ? "4대보험은 회사 부담분을 뺀 근로자 부담 요율로 계산했으며, 실제 반영 시점과 금액은 정산 결과에 따라 다릅니다."
                  : "4대보험은 넣지 않은 상태입니다. 위 '계산 가정 조정'에서 '4대보험 추가 부과 적용'을 켜면 함께 계산합니다."}{" "}
                요율 상세는{" "}
                <Link
                  href={`/social-insurance-rates-${CURRENT_RATES_YEAR}`}
                  className="font-bold text-electric underline underline-offset-2"
                >
                  {CURRENT_RATES_YEAR} 4대보험 요율표
                </Link>
                , 환급 가능액은{" "}
                <Link
                  href="/year-end-tax"
                  className="font-bold text-electric underline underline-offset-2"
                >
                  연말정산 계산기
                </Link>
                에서 확인하세요.
              </p>
            </div>
          </details>
        )}

        {/* 결과 공유 — 계산한 본인 성과급을 그대로 공유 (바이럴 루프) */}
        {personal.totalGrossWon > 0 && (
          <div className="rounded-2xl border border-electric-30 bg-electric-10 dark:bg-electric/5 p-4">
            <p className="text-xs font-black text-navy dark:text-canvas-50 mb-1 inline-flex items-center gap-1.5">
              <Share2 size={13} className="text-electric" aria-hidden /> 내 결과
              공유하기
            </p>
            <p className="text-[11px] text-faint-blue mb-3 leading-relaxed tabular-nums">
              {selected.label} 사업부 · 세전 {fmtManwonInt(personal.totalGrossManwon)}만원
              · 세후 {fmtManwonInt(personal.netManwon)}만원 결과를 카카오·링크로
              공유할 수 있습니다. 승인한 문구에는 사업부와 추정 금액이 포함되며,
              링크에는 개인 입력을 넣지 않습니다.
            </p>
            <ResultSharePanel resultIsCurrent={personalInputsValid} resultKey={JSON.stringify([poolInputsValid, perDivision, salaryFmt, selectedDivId, creditRate, applyInsurance, opi1Rate, personal])}
              url={SHARE_URL}
              title={`삼성전자 ${selected.label} 성과급 — 세전 ${fmtManwonInt(
                personal.totalGrossManwon
              )}만원·세후 ${fmtManwonInt(personal.netManwon)}만원 (${scenarioInputs.y}년 추정)`}
              description={`내 연봉 기준 삼성전자 성과급 추정 결과 — OPI1+OPI2 합산 세전 ${fmtManwonInt(
                personal.totalGrossManwon
              )}만원, 세금 공제 후 실수령 약 ${fmtManwonInt(
                personal.netManwon
              )}만원. 머니샐러리 삼성 성과급 계산기로 본인 케이스를 확인하세요.`}
              contentType="samsung_bonus_result"
            />
          </div>
        )}
        <SavedScenarios
          inputs={scenarioInputs}
          valid={personalInputsValid}
          onRestore={onRestoreScenario}
        />
      </div>
    </section>
  );
}

function DeductRow({
  label,
  value,
  bold = false,
}: {
  label: string;
  value: number;
  bold?: boolean;
}) {
  const amount = Math.round(value);
  return (
    <div className="flex items-center justify-between">
      <span
        className={`${
          bold ? "font-black text-navy dark:text-canvas-50" : "text-muted-blue"
        }`}
      >
        {label}
      </span>
      <span
        className={`tabular-nums ${
          bold
            ? "font-black text-destructive text-sm"
            : "font-bold text-navy dark:text-canvas-50"
        }`}
      >
        {amount > 0 ? `-${amount.toLocaleString("ko-KR")}` : "0"}원
      </span>
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// 입력 컴포넌트들 (콤마 자동·단위 일관)
// ────────────────────────────────────────────────────────────

function LabeledCommaInput({
  division,
  label,
  unit,
  value,
  onChange,
  color,
}: {
  /** 화면낭독기용 — 사업부 3개에 같은 이름의 칸이 있어 이름 앞에 붙인다 */
  division: string;
  label: string;
  unit: string;
  value: string;
  onChange: (v: string) => void;
  color: string;
}) {
  const inputId = useId();
  return (
    <div>
      <label htmlFor={inputId} className="text-[10px] font-bold uppercase tracking-widest block mb-1.5 text-faint-blue">
        {label} <span className="font-medium">({unit})</span>
      </label>
      <div className="relative">
        <NumberInput
          id={inputId}
          type="text"
          inputMode="numeric"
          value={value}
          onChange={(e) => onChange(formatNumberInput(e.target.value))}
          className="w-full rounded-lg px-3 py-2 pr-9 text-base font-black tabular-nums focus:outline-none transition-all bg-card text-foreground"
          style={{ border: "1.5px solid hsl(var(--input))" }}
          onFocus={(e) => (e.currentTarget.style.borderColor = color)}
          onBlur={(e) => (e.currentTarget.style.borderColor = "hsl(var(--input))")}
          aria-label={`${division} ${label} (${unit})`}
        />
        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-faint-blue pointer-events-none">
          {unit}
        </span>
      </div>
    </div>
  );
}

function LabeledDecimalInput({
  division,
  label,
  unit,
  value,
  onChange,
  color,
}: {
  /** 화면낭독기용 — 사업부 3개에 같은 이름의 칸이 있어 이름 앞에 붙인다 */
  division: string;
  label: string;
  unit: string;
  value: string;
  onChange: (v: string) => void;
  color: string;
}) {
  const inputId = useId();
  return (
    <div>
      <label htmlFor={inputId} className="text-[10px] font-bold uppercase tracking-widest block mb-1.5 text-faint-blue">
        {label} <span className="font-medium">({unit})</span>
      </label>
      <div className="relative">
        <NumberInput
          id={inputId}
          type="text"
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(sanitizeDecimalInput(e.target.value))}
          className="w-full rounded-lg px-3 py-2 pr-10 text-base font-black tabular-nums focus:outline-none transition-all bg-card text-foreground"
          style={{ border: "1.5px solid hsl(var(--input))" }}
          onFocus={(e) => (e.currentTarget.style.borderColor = color)}
          onBlur={(e) => (e.currentTarget.style.borderColor = "hsl(var(--input))")}
          aria-label={`${division} ${label} (${unit})`}
        />
        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-faint-blue pointer-events-none">
          {unit}
        </span>
      </div>
    </div>
  );
}

function FixedPolicyCard({
  label,
  value,
  note,
  color,
}: {
  label: string;
  value: string;
  note: string;
  color: string;
}) {
  return (
    <div
      className="rounded-xl p-4 transition-all"
      style={{ backgroundColor: `${color}10`, border: `1px solid ${color}33` }}
    >
      <div className="flex items-center justify-between mb-1">
        <span className="text-[10px] font-bold uppercase tracking-widest text-faint-blue inline-flex items-center gap-1.5">
          <Lock size={9} aria-hidden /> {label}
        </span>
      </div>
      <p
        className="text-2xl font-black tabular-nums mb-1"
        style={{ color: "hsl(var(--link))" }}
      >
        {value}
      </p>
      <p className="text-[10px] text-muted-blue leading-relaxed">{note}</p>
    </div>
  );
}

function ResultCard({
  label,
  color,
  bgTint,
  shortLabel,
  buPart,
  saPart,
  total,
  max,
}: {
  label: string;
  color: string;
  bgTint: string;
  shortLabel: string;
  buPart: number;
  saPart: number;
  total: number;
  max: number;
}) {
  const animTotal = useCountUp(total);
  const barPct = (total / max) * 100;
  return (
    <div
      className="rounded-2xl p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
      style={{
        background: `linear-gradient(135deg, ${bgTint}, transparent)`,
        border: `1px solid ${color}33`,
      }}
    >
      <p
        className="text-sm font-black mb-2 inline-flex items-center gap-1.5"
        style={{ color: "hsl(var(--link))" }}
      >
        <span
          className="w-3 h-3 rounded-full inline-flex items-center justify-center text-[8px] font-black"
          style={{ backgroundColor: color, color: textColorOn(color) }}
          aria-hidden
        >
          {shortLabel}
        </span>
        {label}
      </p>
      <div className="text-[11px] text-muted-blue leading-relaxed mb-2">
        <div className="flex justify-between">
          <span>부문</span>
          <span className="text-navy dark:text-canvas-50 font-bold tabular-nums">
            {fmtManwonInt(buPart)}만원
          </span>
        </div>
        <div className="flex justify-between">
          <span>사업부</span>
          <span className="text-navy dark:text-canvas-50 font-bold tabular-nums">
            {fmtManwonInt(saPart)}만원
          </span>
        </div>
      </div>
      <p className="text-xl font-black tabular-nums" style={{ color: "hsl(var(--link))" }}>
        {fmtManwon(animTotal)}
      </p>
      <p className="text-[11px] text-faint-blue mt-0.5">{fmtEok(total)}</p>
      <div className="mt-2 h-1.5 rounded-full bg-canvas-100 dark:bg-canvas-800 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${barPct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

