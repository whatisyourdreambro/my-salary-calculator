"use client";

// 신용카드 등 사용금액 소득공제 계산기 — 2026년 귀속(현행법) 기준
// 근거: 조세특례제한법 제126조의2 (2025-12 개정으로 2028-12-31까지 연장 확정)
// 공제율: 신용 15% / 체크·현금영수증 30% / 문화비 30%(총급여 7천만 이하만) /
//         전통시장 40% / 대중교통 40%
// 한도: 2026년 귀속부터 자녀 수(최대 2명분)에 따라 기본공제 한도 상향 신규 적용

import { useId, useMemo, useState } from "react";
import {
  TAX_BRACKETS_2026,
  calcIncomeTax2026,
  earnedIncomeDeduction2026,
} from "@/lib/taxConstants2026";
import { calcCardDeduction2026 } from "@/lib/cardDeduction2026";
import LiveAnswer from "@/components/calc/LiveAnswer";
import WonField from "@/components/calc/WonField";
import Meter from "@/components/motion/Meter";
import { digits, grouped } from "@/lib/moneyWords";
import { useCalculatorMeasurement } from "@/hooks/useCalculatorMeasurement";

function fmt(n: number): string {
  return Math.round(n).toLocaleString("ko-KR");
}

/** 만원 단위 축약 표기 (예: 12,000,000 → "1,200만원") */
function fmtMan(n: number): string {
  return `${Math.round(n / 10000).toLocaleString("ko-KR")}만원`;
}

// 공제율·한도·문턱 계산의 정본은 src/lib/cardDeduction2026.ts (엔진과 공유)

/** 간이 과세표준 기준 한계세율 (소득세법 §55 누진세율표) */
function marginalRate(taxable: number): number {
  for (const b of TAX_BRACKETS_2026) {
    if (taxable <= b.limit) return b.rate;
  }
  return 0.45;
}

/**
 * 예상 절세액 — 간이 과세표준(총급여 − 근로소득공제 − 본인 인적공제 150만)의 공제 전후 산출세액 차이 × 1.1(지방소득세).
 * 공제액 전체에 공제 전 한계세율을 곱하면 과세표준이 아래 구간으로 내려갈 때 절세액이 커졌고(총급여 6,600만·공제 300만:
 * 79만원 → 64만원), 과세표준이 없을 때도 절세액이 나왔다 (2026-12-25 정정).
 */
export function estimateCardTaxSaving(taxable: number, deduction: number): number {
  return (calcIncomeTax2026(taxable) - calcIncomeTax2026(Math.max(0, taxable - deduction))) * 1.1;
}

interface MoneyFieldProps {
  label: string;
  value: number;
  onChange: (v: number) => void;
  hint?: string;
  max?: number;
  step?: number;
  strong?: boolean;
  /** 휴대폰에서 반 폭 */
  half?: boolean;
}

function MoneyField({ label, value, onChange, hint, max = 30_000_000, step = 100_000, strong, half }: MoneyFieldProps) {
  const id = useId();
  return (
    <div className={half ? undefined : "max-sm:col-span-2"}>
      <WonField tight={half} id={id} label={label} value={value ? grouped(value) : ""} onChange={(v) => onChange(digits(v))} max={max} step={step} strong={strong} describedBy={hint ? `${id}-hint` : undefined} />
      {hint && <p id={`${id}-hint`} className="mt-5 text-xs leading-[1.125rem] text-muted-blue dark:text-canvas-300">{hint}</p>}
    </div>
  );
}

export default function CreditCardDeductionClient() {
  const [salary, setSalary] = useState(40_000_000); // 총급여
  const [children, setChildren] = useState(0); // 자녀 수 (0 / 1 / 2+)
  const [credit, setCredit] = useState(12_000_000); // 신용카드
  const [checkCash, setCheckCash] = useState(4_000_000); // 체크·선불·현금영수증
  const [traditional, setTraditional] = useState(0); // 전통시장
  const [transit, setTransit] = useState(600_000); // 대중교통
  const [culture, setCulture] = useState(0); // 문화비 (7천만 이하만)

  const result = useMemo(() => {
    // 계산 정본은 공유 모듈(src/lib/cardDeduction2026.ts) — 연말정산 엔진과
    // 동일 로직 사용 (2026-08-23 정합화, 골든 시나리오 6종 일치 검증)
    const r = calcCardDeduction2026({
      grossSalary: salary,
      children,
      creditCard: credit,
      checkCash,
      traditionalMarket: traditional,
      publicTransport: transit,
      culture,
    });

    const progressPct =
      r.minUsage > 0 ? Math.min(100, (r.totalUse / r.minUsage) * 100) : 0;

    // 간이 과세표준 — 실제 과세표준은 개인별 공제에 따라 달라짐
    const estTaxable = Math.max(
      0,
      salary - earnedIncomeDeduction2026(salary) - 1_500_000
    );
    const rate = marginalRate(estTaxable);
    const saving = estimateCardTaxSaving(estTaxable, r.finalDeduction);

    return {
      isLow: r.isLowSalary,
      M: r.minUsage,
      totalUse: r.totalUse,
      A: r.byMethod.credit,
      B: r.byMethod.checkCash,
      C: r.byMethod.culture,
      D: r.byMethod.traditional,
      E: r.byMethod.transit,
      gross: r.grossBeforeThreshold,
      T: r.thresholdDeducted,
      tCase: r.thresholdCase,
      S: r.beforeCap,
      L1: r.baseCap,
      L2: r.extraCap,
      extraEligible: r.extraEligible,
      baseDeduction: r.baseDeduction,
      extraDeduction: r.extraDeduction,
      finalDeduction: r.finalDeduction,
      thresholdMet: r.thresholdMet,
      shortfall: r.shortfall,
      progressPct,
      rate,
      saving,
      capped: r.beforeCap > r.finalDeduction + 0.5, // 한도로 잘렸는지
      cultureIgnored: r.cultureIgnored,
    };
  }, [salary, children, credit, checkCash, traditional, transit, culture]);

  const salaryValid = salary > 0;

  // GA4 calc_start·calc_success·result_view (calc_type 만 전송, 금액 미전송)
  const measurement = useCalculatorMeasurement({
    calcType: "credit_card_deduction_2026",
    valid: salaryValid && [result.finalDeduction, result.saving].every(Number.isFinite),
    resultKey: result,
  });

  return (
    <section className="my-6">
      <div className="rounded-3xl border border-canvas-200 dark:border-canvas-700 bg-white dark:bg-canvas-900 p-5 sm:p-6">
        <h2 className="text-lg font-black text-navy dark:text-canvas-50 mb-4">
          내 카드 소득공제 즉시 계산
        </h2>

        {/* 1단계 — 총급여 */}
        <div {...measurement.inputProps} className="mb-5">
          <MoneyField
            label="1. 연간 총급여 (세전, 원)"
            value={salary}
            onChange={setSalary}
            max={150_000_000}
            step={1_000_000}
            strong
            hint={`${
              result.isLow
                ? "7,000만원 이하: 문화비 30% 공제 대상"
                : "7,000만원 초과: 문화비 공제 제외, 기본한도 250만원부터"
            }`}
          />
        </div>

        {/* 2단계 — 자녀 수 (2026 귀속 한도 상향) */}
        <div {...measurement.inputProps} className="mb-5">
          <p id="card-children-label" className="block text-sm font-bold text-navy dark:text-canvas-100 mb-2">
            2. 자녀 수 (손자녀 포함 — 2026년 귀속부터 한도 상향)
          </p>
          <div role="group" aria-labelledby="card-children-label" className="grid grid-cols-3 gap-2 p-1 bg-canvas-100 dark:bg-canvas-800 rounded-2xl">
            {[
              { v: 0, label: "없음" },
              { v: 1, label: "1명" },
              { v: 2, label: "2명 이상" },
            ].map((opt) => (
              <button
                key={opt.v}
                type="button"
                aria-pressed={children === opt.v}
                onClick={() => setChildren(opt.v)}
                className={`min-h-11 px-3 rounded-xl text-sm font-bold transition-all ${
                  children === opt.v
                    ? "bg-white dark:bg-canvas-900 text-electric shadow-sm"
                    : "text-muted-blue dark:text-canvas-300"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-xs text-faint-blue">
            기본공제 한도 {fmtMan(result.L1)} + 추가공제 한도 {fmtMan(result.L2)}{" "}
            (전통시장·대중교통{result.isLow ? "·문화비" : ""})
          </p>
        </div>

        {/* 3단계 — 결제수단별 사용액 */}
        <p className="text-sm font-bold text-navy dark:text-canvas-100 mb-3">
          3. 2026년 사용액 (공제 대상만, 원)
        </p>
        <div {...measurement.inputProps} className="mb-4 grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-4">
          <MoneyField
            label="신용카드 (15%)"
            value={credit}
            onChange={setCredit}
          />
          <MoneyField
            label="체크카드·선불·현금영수증 (30%)"
            value={checkCash}
            onChange={setCheckCash}
          />
          <MoneyField
            half
            label="전통시장 (40%)"
            value={traditional}
            onChange={setTraditional}
          />
          <MoneyField
            half
            label="대중교통 (40%)"
            value={transit}
            onChange={setTransit}
          />
          {result.isLow && (
            <MoneyField
              label="문화비 — 도서·공연·영화·헬스장 (30%)"
              value={culture}
              onChange={setCulture}
              hint="총급여 7,000만원 이하만. 헬스장·수영장 시설이용료 포함(PT 등 강습 결합 결제는 50%만 산입)"
            />
          )}
        </div>
        {result.cultureIgnored && (
          <p className="mb-2 text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl px-3 py-2">
            총급여 7,000만원 초과 시 문화비는 별도 공제 대상이 아닙니다. 입력했던
            문화비 {fmt(culture)}원은 계산에서 제외했으니, 실제 결제한 수단(신용카드
            또는 체크카드) 사용액에 합산해 입력하세요.
          </p>
        )}

        {/* 25% 문턱 진행 바 — UX 핵심 */}
        {salaryValid && (
          <div className="mt-5 mb-1">
            <div className="flex justify-between items-baseline mb-1.5">
              <span className="text-xs font-bold text-navy dark:text-canvas-100">
                공제 문턱 (총급여의 25% = {fmt(result.M)}원)
              </span>
              <span className="text-xs font-bold text-electric">
                {result.progressPct.toFixed(0)}%
              </span>
            </div>
            <Meter value={result.progressPct / 100} color={result.thresholdMet ? "#047857" : "var(--pay-net)"} className="!h-2.5" />
            {result.thresholdMet ? (
              <p className="mt-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                최저사용금액을 넘었습니다 — 초과 사용분부터 공제가 적용됩니다.
              </p>
            ) : (
              <p className="mt-2 text-xs font-bold text-amber-700 dark:text-amber-400">
                아직 공제 시작 전입니다 — {fmt(result.shortfall)}원 더 사용해야
                공제가 시작됩니다. 문턱까지는 포인트·할인 혜택이 좋은 카드를 쓰는
                것이 유리합니다.
              </p>
            )}
          </div>
        )}

        {/* 결과 카드 */}
        <div ref={measurement.resultRef} className="mt-5 overflow-hidden rounded-2xl border border-electric-20 bg-electric-5">
          {!salaryValid ? (
            <p className="p-5 text-sm font-bold text-muted-blue dark:text-canvas-300">
              총급여를 입력하면 공제액이 계산됩니다.
            </p>
          ) : (
            <>
              <div className="sm:grid sm:grid-cols-2">
              {/* 답 판(AnswerHead)과 같은 모양 — 이 쪽은 스크립트 여유가 없어 넘어가는 움직임 없이 그린다 */}
              <div className="flex flex-col justify-center px-4 py-4 text-center text-white" style={{ background: "linear-gradient(135deg, #0145F2, #0D5BFF)" }}>
                <p className="mb-1 text-[13px] font-bold leading-5 text-white/90">최종 소득공제액 (2026년 귀속 기준)</p>
                <p id="card-deduction" role="status" className="scroll-mt-44 whitespace-nowrap text-4xl font-black leading-[3rem] tracking-tight tabular-nums">{fmt(result.finalDeduction)}원</p>
                <p className="mt-1 text-sm font-bold leading-5 text-white/90">예상 절세액 약 {fmt(result.saving)}원</p>
                <p className="text-xs leading-5 text-white/90">한계세율 {(result.rate * 100).toFixed(0)}% + 지방소득세 가정</p>
              </div>
              <div className="px-5 pb-4 sm:self-center sm:pb-3">
              <div className="space-y-1 pt-3 text-sm sm:text-[13px]">
                <div className="flex justify-between text-muted-blue dark:text-canvas-300">
                  <span>공제 대상 사용액 합계</span>
                  <span>{fmt(result.totalUse)}원</span>
                </div>
                <div className="flex justify-between text-muted-blue dark:text-canvas-300">
                  <span>결제수단별 공제액 (차감 전)</span>
                  <span>{fmt(result.gross)}원</span>
                </div>
                <div className="flex justify-between text-muted-blue dark:text-canvas-300">
                  <span>최저사용금액 차감</span>
                  <span>-{fmt(result.T)}원</span>
                </div>
                <div className="flex justify-between text-muted-blue dark:text-canvas-300">
                  <span>한도 적용 전 공제액</span>
                  <span>{fmt(result.S)}원</span>
                </div>
                <div className="flex justify-between text-navy dark:text-canvas-50 font-bold pt-2 border-t border-electric-20 mt-2">
                  <span>기본공제 (한도 {fmtMan(result.L1)})</span>
                  <span>{fmt(result.baseDeduction)}원</span>
                </div>
                <div className="flex justify-between text-navy dark:text-canvas-50 font-bold">
                  <span>추가공제 (전통시장·대중교통 등)</span>
                  <span>+{fmt(result.extraDeduction)}원</span>
                </div>
              </div>
              </div>
              </div>
              <LiveAnswer to="card-deduction" label="소득공제" text={`${fmt(result.finalDeduction)}원`} />

              {result.capped && (
                <p className="mx-5 border-t border-electric-20 py-3 text-xs font-bold text-amber-700 dark:text-amber-400">
                  공제 한도에 도달했습니다. 한도 적용 전 공제액 {fmt(result.S)}원
                  중 {fmt(result.finalDeduction)}원까지만 공제됩니다 (이론상 최대{" "}
                  {fmtMan(result.L1 + result.L2)}).
                </p>
              )}
            </>
          )}
        </div>

        {/* 계산 근거 상세 */}
        {salaryValid && (
          <details className="mt-4 group p-4 bg-canvas-50 dark:bg-canvas-800 rounded-2xl border border-canvas-200 dark:border-canvas-700">
            <summary className="cursor-pointer text-sm font-bold text-navy dark:text-canvas-50">
              계산 근거 상세 보기
            </summary>
            <div className="mt-3 space-y-1.5 text-xs leading-6 text-muted-blue dark:text-canvas-300">
              <p className="font-bold text-navy dark:text-canvas-100">
                ① 결제수단별 공제액
              </p>
              <p>신용카드 {fmt(credit)}원 × 15% = {fmt(result.A)}원</p>
              <p>
                체크·선불·현금영수증 {fmt(checkCash)}원 × 30% = {fmt(result.B)}원
              </p>
              {result.isLow && culture > 0 && (
                <p>문화비 {fmt(culture)}원 × 30% = {fmt(result.C)}원</p>
              )}
              <p>전통시장 {fmt(traditional)}원 × 40% = {fmt(result.D)}원</p>
              <p>대중교통 {fmt(transit)}원 × 40% = {fmt(result.E)}원</p>

              <p className="font-bold text-navy dark:text-canvas-100 pt-2">
                ② 최저사용금액 차감 (공제율 낮은 수단부터 소진)
              </p>
              <p>
                최저사용금액 = 총급여 {fmt(salary)}원 × 25% = {fmt(result.M)}원
              </p>
              {result.tCase === 1 && (
                <p>
                  신용카드 사용액이 최저사용금액 이상 → 차감액 = {fmt(result.M)}원
                  × 15% = {fmt(result.T)}원
                </p>
              )}
              {result.tCase === 2 && (
                <p>
                  차감액 = 신용 {fmt(credit)}원 × 15% + 나머지 문턱분 × 30% ={" "}
                  {fmt(result.T)}원
                </p>
              )}
              {result.tCase === 3 && (
                <p>
                  차감액 = 신용 × 15% + 30%그룹 × 30% + 나머지 문턱분 × 40% ={" "}
                  {fmt(result.T)}원
                </p>
              )}

              <p className="font-bold text-navy dark:text-canvas-100 pt-2">
                ③ 한도 적용
              </p>
              <p>
                한도 적용 전 공제액 = {fmt(result.gross)} − {fmt(result.T)} ={" "}
                {fmt(result.S)}원
              </p>
              <p>
                기본공제 한도 {fmtMan(result.L1)} (총급여{" "}
                {result.isLow ? "7,000만원 이하" : "7,000만원 초과"} · 자녀{" "}
                {Math.min(children, 2)}명 기준) → {fmt(result.baseDeduction)}원
              </p>
              <p>
                추가공제 = min(한도 초과분 {fmt(Math.max(result.S - result.L1, 0))}
                원, 전통시장·대중교통{result.isLow ? "·문화비" : ""} 공제액{" "}
                {fmt(result.extraEligible)}원, 추가한도 {fmtMan(result.L2)}) ={" "}
                {fmt(result.extraDeduction)}원
              </p>
              <p className="font-bold text-navy dark:text-canvas-100">
                최종 소득공제액 = {fmt(result.finalDeduction)}원
              </p>

              <p className="pt-2">
                ④ 예상 절세액 = 카드공제 전후 산출세액의 차이 × 1.1(지방소득세
                포함) ≈ {fmt(result.saving)}원. 산출세액은 총급여에서 근로소득공제와
                본인 인적공제(150만원)만 뺀 간이 과세표준에 소득세율을 적용한
                추정치이며, 공제 전 한계세율은 {(result.rate * 100).toFixed(0)}%입니다.
                공제로 과세표준이 아래 구간까지 내려가면 그 부분은 낮은 세율로
                계산합니다. 실제 개인별 공제 항목에 따라 달라질 수 있고,
                근로소득세액공제로 이미 줄어든 세금은 반영하지 않아 총급여가
                낮을수록 실제 절세액은 더 적습니다.
              </p>
            </div>
          </details>
        )}

        <p className="mt-4 text-xs text-faint-blue leading-relaxed">
          ※ 조세특례제한법 제126조의2에 따른 2026년 귀속(2027년 초 연말정산)
          기준 간이 계산입니다. 세금·공과금, 통신요금, 신차 구입비, 해외
          사용분 등 공제 제외 항목은 빼고 입력해야 정확합니다. 실제 공제액은
          국세청 홈택스에서 확인하세요.
        </p>
      </div>
    </section>
  );
}
