"use client";

import { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import CountUp from "react-countup";
import {
  ChevronDown, ChevronUp, Info, Users,
  Zap, Shield,
  AlertCircle, BarChart3, Sparkles, BookOpen,
} from "lucide-react";
import { PENSION_BASE_2026 } from "@/lib/taxConstants2026";
import { estimateAnnualIncomeTaxBreakdown2026 } from "@/lib/bonusTaxCalc";
import { CURRENT_INSURANCE_RATES, CURRENT_RATE_LABELS, CURRENT_RATES_YEAR } from "@/config/currentRates";
import ResultSharePanel from "@/components/ResultSharePanel";
import { CalcResultAd, GuideMidAd } from "@/components/AdPlacement";
import NumberInput from "@/components/NumberInput";

// ─────────────────────────────────────────────────────────────────────────────
// 2026 세법 기준 로직 (소득세법 제47조, 제55조, 제59조)
// ─────────────────────────────────────────────────────────────────────────────

/** 기본공제 (소득세법 제50조) — 1인당 150만원 */
function calcBasicDeduction(dependents: number, hasSpouse: boolean): number {
  // 본인(1) + 배우자(조건) + 부양가족
  const spouseCount = hasSpouse ? 1 : 0;
  return 1_500_000 * (1 + spouseCount + dependents);
}

/** 누진세 계산 (소득세법 제55조 — 2026 세율표) */
const TAX_BRACKETS = [
  { limit: 14_000_000,    rate: 0.06,  deduction: 0          },
  { limit: 50_000_000,    rate: 0.15,  deduction: 1_260_000  },
  { limit: 88_000_000,    rate: 0.24,  deduction: 5_760_000  },
  { limit: 150_000_000,   rate: 0.35,  deduction: 15_440_000 },
  { limit: 300_000_000,   rate: 0.38,  deduction: 19_940_000 },
  { limit: 500_000_000,   rate: 0.40,  deduction: 25_940_000 },
  { limit: 1_000_000_000, rate: 0.42,  deduction: 35_940_000 },
  { limit: Infinity,      rate: 0.45,  deduction: 65_940_000 },
];

function getMarginalRate(taxableIncome: number): number {
  for (const b of TAX_BRACKETS) {
    if (taxableIncome <= b.limit) return Math.round(b.rate * 100);
  }
  return 45;
}

// 연간 세액은 bonusTaxCalc.estimateAnnualIncomeTaxBreakdown2026 이 정본이다 — 회사별 성과급 계산기(calcBonusNet)와
// 같은 산식(근로소득공제·인적공제·연금·건강·장기요양·고용보험료 공제·근로소득세액공제).
// 종전에는 보험료 공제 없이 과세표준을 잡아 성과급 세금이 회사별 계산기보다 많았다(2026-11 CALC-03 — 기본값
// 6,000만+1,000만 68만원, 1억+5,000만 약 201만원, 성과급이 클수록 차이가 더 벌어진다).


/**
 * 성과급에 대한 4대보험 계산 — 요율은 현행 포인터(src/config/currentRates.ts, 지금은 2026)
 * - 국민연금: 4.75% (상한: 월 659만원 기준(2026.7~2027.6) → 연 7,908만원 이상이면 상한 적용)
 * - 건강보험: 3.595% + 장기요양 0.4724%
 * - 고용보험: 0.9%
 * 성과급은 비정기 상여금으로 4대보험 부과 대상.
 * 2026-09-25 N3: 요율 4종·연금 연 상한 리터럴을 정본 상수(CURRENT_INSURANCE_RATES·PENSION_BASE_2026)로 교체 —
 * 1/1 요율 전환이 포인터 한 줄로 이 계산기와 공제 내역 라벨에 반영된다(값은 동일).
 */
function calcInsurance(bonus: number, annualSalary: number): {
  pension: number; health: number; longTerm: number; employment: number; total: number;
} {
  // 국민연금: 연 소득 상한(월 659만원×12월, 2026.7~2027.6)×현행 요율 기준
  //   → 연봉이 이미 상한 초과 시 성과급에는 추가 부과 없음
  const pensionCeiling = PENSION_BASE_2026.MAX_ANNUAL; // 659만×12
  const pensionBase = Math.min(bonus, Math.max(0, pensionCeiling - annualSalary));
  const pension = Math.round(pensionBase * CURRENT_INSURANCE_RATES.NATIONAL_PENSION);

  // 건강보험 + 장기요양 — 법적 상한·정산은 이 간이 모델에 미반영
  const health    = Math.round(bonus * CURRENT_INSURANCE_RATES.HEALTH_INSURANCE);
  const longTerm  = Math.round(health * CURRENT_INSURANCE_RATES.LONG_TERM_CARE_RATIO); // 건강보험료 × 장기요양 비율

  // 고용보험
  const employment = Math.round(bonus * CURRENT_INSURANCE_RATES.EMPLOYMENT_INSURANCE);

  return {
    pension,
    health,
    longTerm,
    employment,
    total: pension + health + longTerm + employment,
  };
}

interface CalcResult {
  grossBonus: number;
  // 소득세
  taxBeforeBonus: number;
  taxAfterBonus: number;
  bonusIncomeTax: number;
  localTax: number;
  totalIncomeTax: number;
  // 4대보험
  insurance: ReturnType<typeof calcInsurance>;
  // 합계
  totalDeduction: number;
  netBonus: number;
  effectiveRate: number;
  marginalRate: number;
  // 세금 계산 내역
  totalIncome: number;
  empDeductNew: number;
  basicDeduct: number;
  insuranceDeductNew: number;
  taxableNew: number;
  taxableBase: number;
  grossTaxNew: number;
  creditNew: number;
}

function calculate(
  annualSalary: number,
  bonus: number,
  dependents: number,
  hasSpouse: boolean,
): CalcResult {
  const basicDeduct = calcBasicDeduction(dependents, hasSpouse);

  // ① 기본급만의 연간 세액 (4대보험료 공제 포함 — calcBonusNet 과 같은 정본 산식)
  const before = estimateAnnualIncomeTaxBreakdown2026(annualSalary, CURRENT_INSURANCE_RATES, annualSalary, basicDeduct);

  // ② 기본급 + 성과급 합산 연간 세액 (성과급에도 4대보험이 붙으므로 보험료 공제도 합산 보수 기준)
  const totalIncome   = annualSalary + bonus;
  const after = estimateAnnualIncomeTaxBreakdown2026(totalIncome, CURRENT_INSURANCE_RATES, totalIncome, basicDeduct);
  const taxableBase   = before.taxBase;
  const empDeductNew  = after.earnedIncomeDeduction;
  const insuranceDeductNew = Math.round(after.insuranceDeduction);
  const taxableNew    = after.taxBase;
  const grossTaxNew   = after.calculatedTax;
  const creditNew     = Math.round(after.earnedIncomeTaxCredit);
  const taxBeforeBonus = Math.round(before.determinedTax);
  const taxAfterBonus = Math.round(after.determinedTax);

  // ③ 성과급 귀속 소득세 — calcBonusNet 과 같은 반올림 (지방세는 반올림 전 증가분의 10%)
  const incomeTaxDelta = Math.max(0, after.determinedTax - before.determinedTax);
  const bonusIncomeTax = Math.round(incomeTaxDelta);
  const localTax       = Math.round(incomeTaxDelta * CURRENT_INSURANCE_RATES.LOCAL_INCOME_TAX_RATIO);
  const totalIncomeTax = bonusIncomeTax + localTax;

  // ④ 4대보험
  const insurance = calcInsurance(bonus, annualSalary);

  // ⑤ 합계
  const totalDeduction = totalIncomeTax + insurance.total;
  const netBonus       = bonus - totalDeduction;
  const effectiveRate  = bonus > 0 ? (totalDeduction / bonus) * 100 : 0;
  const marginalRate   = getMarginalRate(taxableNew);

  return {
    grossBonus: bonus,
    taxBeforeBonus,
    taxAfterBonus,
    bonusIncomeTax,
    localTax,
    totalIncomeTax,
    insurance,
    totalDeduction,
    netBonus,
    effectiveRate,
    marginalRate,
    totalIncome,
    empDeductNew,
    basicDeduct,
    insuranceDeductNew,
    taxableNew,
    taxableBase,
    grossTaxNew,
    creditNew,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// 유틸
// ─────────────────────────────────────────────────────────────────────────────
function fmt(n: number) {
  return Math.round(n).toLocaleString("ko-KR");
}

function toEok(n: number): string {
  if (n >= 100_000_000) {
    const eok = Math.floor(n / 100_000_000);
    const man = Math.floor((n % 100_000_000) / 10_000);
    return man > 0 ? `${eok}억 ${man.toLocaleString()}만원` : `${eok}억원`;
  }
  if (n >= 10_000) return `${Math.floor(n / 10_000).toLocaleString()}만원`;
  return `${n.toLocaleString()}원`;
}

/** 입력값을 포맷: 숫자만 남기고 1000단위 콤마 */
function formatInput(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, "");
  if (!digits) return "";
  return Number(digits).toLocaleString("ko-KR");
}

function parseInput(formatted: string): number {
  return Number(formatted.replace(/[^0-9]/g, "")) || 0;
}

// ─────────────────────────────────────────────────────────────────────────────
// 프리셋
// ─────────────────────────────────────────────────────────────────────────────
const PRESETS = [
  { label: "사원/대리", sub: "연봉 4,000만원", salary: 40_000_000, bonus: 3_000_000 },
  { label: "과장/차장", sub: "연봉 6,000만원", salary: 60_000_000, bonus: 8_000_000 },
  { label: "부장/팀장", sub: "연봉 9,000만원", salary: 90_000_000, bonus: 15_000_000 },
  { label: "임원급",    sub: "연봉 1.5억",     salary: 150_000_000, bonus: 30_000_000 },
];

// ─────────────────────────────────────────────────────────────────────────────
// 컴포넌트
// ─────────────────────────────────────────────────────────────────────────────
export default function BonusCalculatorPage() {
  const [salaryFmt, setSalaryFmt]   = useState("60,000,000");
  const [bonusFmt, setBonusFmt]     = useState("10,000,000");
  const [dependents, setDependents] = useState(0);
  const [hasSpouse, setHasSpouse]   = useState(false);
  const [showDetail, setShowDetail] = useState(false);

  const salary = parseInput(salaryFmt);
  const bonus  = parseInput(bonusFmt);

  const r = useMemo(
    () => calculate(salary, bonus, dependents, hasSpouse),
    [salary, bonus, dependents, hasSpouse]
  );

  const receiveRatio = bonus > 0 ? ((r.netBonus / bonus) * 100).toFixed(1) : "0.0";

  // 입력 핸들러
  const handleSalary = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSalaryFmt(formatInput(e.target.value));
  }, []);
  const handleBonus = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setBonusFmt(formatInput(e.target.value));
  }, []);

  // 공유 문구
  const shareText = `성과급 연간 간이 추정 — 세전 ${fmt(bonus)}원, 세금 ${fmt(r.totalIncomeTax)}원·보험료 ${fmt(r.insurance.total)}원, 공제 후 예상액 ${fmt(r.netBonus)}원. 실제 지급일 원천징수·입금액과 다를 수 있습니다.`;

  // 보험료를 포함한 비율이므로 세율과 구분한다.
  const deductionSummary = `세금·보험료 합계 ${r.effectiveRate.toFixed(1)}%`;

  return (
    <main
      className="min-h-screen pb-32 pt-24 px-4 font-sans"
      style={{ backgroundColor: "hsl(var(--background))" }}
    >
      <div className="max-w-2xl mx-auto">

        {/* ── Hero ── */}
        <div className="text-center mb-10">
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest mb-5"
            style={{ backgroundColor: "#0145F21A", color: "hsl(var(--link))", border: "1.5px solid #0145F233" }}
          >
            <Sparkles size={12} /> {CURRENT_RATES_YEAR} 기준 · 성과급 연간 간이 추정
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="text-4xl sm:text-5xl font-black tracking-tight mb-3"
            style={{ color: "hsl(var(--foreground))", letterSpacing: "-0.04em" }}
          >
            성과급 세금 계산기
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="text-lg font-medium"
            style={{ color: "hsl(var(--muted-foreground))" }}
          >
            성과급을 더한 연간 세금 차이와 보험료를 <strong style={{ color: "hsl(var(--link))" }}>간이 추정</strong>합니다
          </motion.p>
        </div>

        {/* ── 프리셋 ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
          {PRESETS.map((p) => {
            const active = salary === p.salary && bonus === p.bonus;
            return (
              <button
                key={p.label}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setSalaryFmt(p.salary.toLocaleString("ko-KR"));
                  setBonusFmt(p.bonus.toLocaleString("ko-KR"));
                }}
                className="p-3 rounded-xl text-left transition-all text-xs font-bold"
                style={{
                  backgroundColor: active ? "#0145F2" : "hsl(var(--card))",
                  border: `1.5px solid ${active ? "#0145F2" : "hsl(var(--border))"}`,
                  color: active ? "#FFFFFF" : "hsl(var(--muted-foreground))",
                  boxShadow: active ? "0 4px 16px #0145F230" : "none",
                }}
              >
                <div style={{ color: active ? "#FFFFFF" : "hsl(var(--foreground))", fontWeight: 900 }}>{p.label}</div>
                <div style={{ color: active ? "rgba(255,255,255,0.8)" : "hsl(var(--muted-foreground))", marginTop: "2px", fontWeight: 500 }}>
                  {p.sub}
                </div>
                <div style={{ color: active ? "rgba(255,255,255,0.8)" : "hsl(var(--link))", fontWeight: 700, marginTop: "4px" }}>
                  성과급 {toEok(p.bonus)}
                </div>
              </button>
            );
          })}
        </div>

        {/* ── 입력 카드 ── */}
        <div
          className="rounded-2xl p-6 sm:p-8 mb-5"
          style={{ backgroundColor: "hsl(var(--card))", border: "1.5px solid hsl(var(--border))", boxShadow: "0 2px 16px #0145F20A" }}
        >
          <h2 className="text-xs font-black uppercase tracking-widest mb-5" style={{ color: "hsl(var(--muted-foreground))" }}>
            입력 정보
          </h2>
          <div className="space-y-5">

            {/* 연봉 */}
            <div>
              <label htmlFor="bonus-annual-salary" className="text-xs font-bold uppercase tracking-widest block mb-2" style={{ color: "hsl(var(--muted-foreground))" }}>
                성과급 제외 연간 과세급여
              </label>
              <div className="relative">
                <NumberInput
                  id="bonus-annual-salary"
                  type="text"
                  inputMode="numeric"
                  value={salaryFmt}
                  onChange={handleSalary}
                  className="w-full rounded-xl px-4 py-4 text-xl font-black focus:outline-none transition pr-12"
                  style={{
                    backgroundColor: "hsl(var(--secondary))",
                    border: "1.5px solid hsl(var(--border))",
                    color: "hsl(var(--foreground))",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "#0145F2";
                    e.target.style.boxShadow = "0 0 0 3px #0145F215";
                    e.target.select();
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "hsl(var(--border))";
                    e.target.style.boxShadow = "none";
                  }}
                  placeholder="예: 60,000,000"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold" style={{ color: "hsl(var(--muted-foreground))" }}>원</span>
              </div>
              <p className="text-xs mt-1.5 font-medium" style={{ color: "hsl(var(--muted-foreground))" }}>
                = {toEok(salary)} · 비과세 금액과 이번 성과급은 제외
              </p>
            </div>

            {/* 성과급 */}
            <div>
              <label htmlFor="bonus-gross-bonus" className="text-xs font-bold uppercase tracking-widest block mb-2" style={{ color: "hsl(var(--muted-foreground))" }}>
                성과급 / 인센티브 (세전)
              </label>
              <div className="relative">
                <NumberInput
                  id="bonus-gross-bonus"
                  type="text"
                  inputMode="numeric"
                  value={bonusFmt}
                  onChange={handleBonus}
                  className="w-full rounded-xl px-4 py-4 text-2xl font-black focus:outline-none transition pr-12"
                  style={{
                    backgroundColor: "#0145F208",
                    border: "2px solid #0145F2",
                    color: "hsl(var(--link))",
                  }}
                  onFocus={(e) => {
                    e.target.style.boxShadow = "0 0 0 3px #0145F218";
                    e.target.select();
                  }}
                  onBlur={(e) => { e.target.style.boxShadow = "none"; }}
                  placeholder="예: 10,000,000"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold" style={{ color: "hsl(var(--link))" }}>원</span>
              </div>
              <p className="text-xs mt-1.5 font-medium" style={{ color: "hsl(var(--link))" }}>
                = {toEok(bonus)}
              </p>
            </div>

            {/* 부양가족 + 배우자 */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="bonus-dependents" className="text-xs font-bold uppercase tracking-widest block mb-2" style={{ color: "hsl(var(--muted-foreground))" }}>
                  <Users size={11} className="inline mr-1" />공제 대상 가족 (본인·배우자 제외)
                </label>
                <select
                  id="bonus-dependents"
                  value={dependents}
                  onChange={(e) => setDependents(Number(e.target.value))}
                  className="w-full rounded-xl px-4 py-3.5 font-bold focus:outline-none"
                  style={{ backgroundColor: "hsl(var(--secondary))", border: "1.5px solid hsl(var(--border))", color: "hsl(var(--foreground))" }}
                >
                  {[0,1,2,3,4,5].map((n) => (
                    <option key={n} value={n}>{n}명</option>
                  ))}
                </select>
              </div>
              <div>
                <label id="bonus-spouse-label" className="text-xs font-bold uppercase tracking-widest block mb-2" style={{ color: "hsl(var(--muted-foreground))" }}>
                  배우자 공제
                </label>
                <div className="flex gap-2" role="group" aria-labelledby="bonus-spouse-label">
                  {[{ v: false, label: "없음" }, { v: true, label: "있음" }].map((opt) => (
                    <button
                      key={String(opt.v)}
                      type="button"
                      aria-pressed={hasSpouse === opt.v}
                      onClick={() => setHasSpouse(opt.v)}
                      className="flex-1 py-3.5 rounded-xl text-xs font-bold transition-all"
                      style={{
                        backgroundColor: hasSpouse === opt.v ? "#0145F2" : "hsl(var(--secondary))",
                        border: `1.5px solid ${hasSpouse === opt.v ? "#0145F2" : "hsl(var(--border))"}`,
                        color: hasSpouse === opt.v ? "#FFFFFF" : "hsl(var(--muted-foreground))",
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── 결과 카드 ── */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${r.netBonus}-${r.totalDeduction}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="rounded-2xl overflow-hidden mb-4"
            style={{ boxShadow: "0 8px 40px #0145F225" }}
          >
            {/* 상단 파란 결과 */}
            <div
              className="px-8 py-8 text-center relative overflow-hidden"
              style={{ background: "linear-gradient(135deg, #0145F2 0%, #0D5BFF 100%)" }}
            >
              <div
                className="absolute top-0 right-0 w-48 h-48 rounded-full blur-3xl"
                style={{ backgroundColor: "rgba(255,255,255,0.1)", transform: "translate(30%,-30%)" }}
              />
              <p className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: "rgba(255,255,255,0.65)" }}>
                공제 후 예상액 · 연간 간이 추정
              </p>
              <div className="text-5xl sm:text-6xl font-black tracking-tight" style={{ color: "#FFFFFF", letterSpacing: "-0.04em" }}>
                <CountUp
                  end={r.netBonus}
                  duration={0.8}
                  separator=","
                  suffix="원"
                  preserveValue
                />
              </div>
              <p className="text-sm font-bold mt-1 mb-5" style={{ color: "rgba(255,255,255,0.6)" }}>
                세전 {fmt(bonus)}원에서 추정 세금·보험료를 뺀 금액
              </p>

              {/* 충격 배지 */}
              <div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold mb-5"
                style={{ backgroundColor: "rgba(255,255,255,0.15)", color: "#FFFFFF" }}
              >
                <span aria-hidden="true">💰</span>
                <span>{deductionSummary}</span>
              </div>

              {/* 3열 요약 */}
              <div
                className="grid grid-cols-3 gap-1 pt-5"
                style={{ borderTop: "1px solid rgba(255,255,255,0.2)" }}
              >
                {[
                  { label: "총 공제액",    value: fmt(r.totalDeduction) + "원" },
                  { label: "총 공제율",     value: r.effectiveRate.toFixed(1) + "%" },
                  { label: "공제 후 비율",  value: receiveRatio + "%" },
                ].map((s) => (
                  <div key={s.label} className="text-center">
                    <div className="text-xs mb-1" style={{ color: "rgba(255,255,255,0.55)" }}>{s.label}</div>
                    <div className="text-sm font-black" style={{ color: "#FFFFFF" }}>{s.value}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* 흰 공제 내역 */}
            <div className="bg-white px-6 py-4 space-y-0">
              {[
                { label: "세전 성과급",            value: bonus,             sign: ""  },
                { label: "소득세 (누진세 합산)",    value: r.bonusIncomeTax,  sign: "-" },
                { label: "지방소득세 (소득세×10%)", value: r.localTax,        sign: "-" },
                { label: `국민연금 (${CURRENT_RATE_LABELS.pension})`, value: r.insurance.pension, sign: "-" },
                { label: `건강보험 (${CURRENT_RATE_LABELS.health})`, value: r.insurance.health, sign: "-" },
                { label: "장기요양보험",            value: r.insurance.longTerm,    sign: "-" },
                { label: `고용보험 (${CURRENT_RATE_LABELS.employment})`, value: r.insurance.employment, sign: "-" },
              ].map((row, i) => {
                return (
                  <div
                    key={row.label}
                    className="flex justify-between items-center py-3"
                    style={{ borderBottom: i < 6 ? "1px solid hsl(var(--border))" : "none" }}
                  >
                    <span className="text-sm font-medium" style={{ color: "hsl(var(--muted-foreground))" }}>{row.label}</span>
                    <span
                      className="text-sm font-black tabular-nums"
                      style={{ color: row.sign === "-" ? "#E63B5A" : "hsl(var(--foreground))" }}
                    >
                      {row.sign}{fmt(row.value)}원
                    </span>
                  </div>
                );
              })}
              {/* 총계 */}
              <div
                className="flex justify-between items-center py-4 mt-1"
                style={{ borderTop: "2px solid #0145F2" }}
              >
                <span className="font-black text-base" style={{ color: "hsl(var(--foreground))" }}>공제 후 예상액</span>
                <span className="text-xl font-black" style={{ color: "hsl(var(--link))" }}>
                  {fmt(r.netBonus)}원
                </span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* ── 결과 직후 광고 ── */}
        <CalcResultAd />

        <div className="mb-5 rounded-xl px-4 py-3 text-xs leading-relaxed" style={{ backgroundColor: "hsl(var(--secondary))", color: "hsl(var(--muted-foreground))" }}>
          <p>
            <strong style={{ color: "hsl(var(--foreground))" }}>연간 간이 모델입니다.</strong>{" "}
            실제 상여 원천징수는 지급대상기간·그 기간의 급여·이미 낸 세금에 따라 달라집니다.
            이 결과는 지급일 입금액이나 연말정산 확정액이 아닙니다.
          </p>
          <p className="mt-1">
            추가 소득·세액공제와 보험별 실제 정산은 반영하지 않습니다.
            입력한 가족은 공제 요건을 충족한다고 가정합니다.
          </p>
          <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
            <a href="https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=7862&mi=6426" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">국세청 상여 원천징수</a>
            <a href="https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=7870&mi=6490" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">국세청 연말정산 계산 구조</a>
            <a href="https://www.law.go.kr/법령/소득세법/제136조" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">소득세법 제136조</a>
          </p>
        </div>

        {/* ── 한계세율 경고 배너 ── */}
        {r.marginalRate >= 35 && bonus > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-2xl p-5 mb-4 flex gap-3"
            style={{
              backgroundColor: "#FFF8E7",
              border: "1.5px solid #F59E0B44",
            }}
          >
            <AlertCircle size={20} style={{ color: "#F59E0B", flexShrink: 0, marginTop: "2px" }} />
            <div>
              <p className="text-sm font-black mb-1" style={{ color: "#92400E" }}>
                합산 과세표준의 한계세율 {r.marginalRate}%
              </p>
              <p className="text-xs leading-relaxed" style={{ color: "#78350F" }}>
                현재 입력의 합산 과세표준에 해당하는 최고 구간 세율입니다.
                성과급 전체에 이 세율을 동일하게 적용한다는 뜻은 아닙니다.
              </p>
            </div>
          </motion.div>
        )}

        {/* ── 공유 버튼 ── */}
        <div
          className="w-full flex flex-col items-center gap-3 py-5 rounded-2xl mb-4"
          style={{ backgroundColor: "hsl(var(--card))", border: "1.5px solid hsl(var(--border))" }}
        >
          <p className="text-sm font-bold" style={{ color: "hsl(var(--muted-foreground))" }}>
            연간 간이 추정 결과 공유하기
          </p>
          <ResultSharePanel resultKey={JSON.stringify([salaryFmt, bonusFmt, dependents, hasSpouse, r])} title={shareText} />
        </div>

        {/* ── 세금 계산 상세 ── */}
        <button
          type="button"
          aria-expanded={showDetail}
          onClick={() => setShowDetail(!showDetail)}
          className="w-full flex items-center justify-between px-5 py-4 rounded-2xl mb-4 transition-all"
          style={{
            backgroundColor: "hsl(var(--card))",
            border: "1.5px solid hsl(var(--border))",
            color: "hsl(var(--muted-foreground))",
          }}
        >
          <span className="font-bold text-sm flex items-center gap-2">
            <BarChart3 size={16} style={{ color: "hsl(var(--link))" }} />
            세금 계산 상세 내역 보기
          </span>
          {showDetail
            ? <ChevronUp size={18} style={{ color: "hsl(var(--link))" }} />
            : <ChevronDown size={18} style={{ color: "hsl(var(--muted-foreground))" }} />
          }
        </button>

        <AnimatePresence>
          {showDetail && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden mb-4"
            >
              <div
                className="rounded-2xl overflow-hidden"
                style={{ border: "1.5px solid hsl(var(--border))" }}
              >
                <div className="px-6 py-4 flex items-center gap-2" style={{ backgroundColor: "#0145F2" }}>
                  <Zap size={14} style={{ color: "rgba(255,255,255,0.8)" }} />
                  <h3 className="font-black text-sm" style={{ color: "#FFFFFF" }}>
                    {CURRENT_RATES_YEAR} 연간 소득세 차이 계산 (간이 모델)
                  </h3>
                </div>

                <div style={{ backgroundColor: "hsl(var(--card))" }}>
                  {[
                    { step: "①", label: "연봉 + 성과급 합계",    value: fmt(r.totalIncome) + "원",      sub: "총 근로소득" },
                    { step: "②", label: "근로소득공제",           value: "-" + fmt(r.empDeductNew) + "원", sub: "소득 규모별 체감 공제" },
                    { step: "③", label: "인적·보험료 공제",       value: "-" + fmt(r.basicDeduct + r.insuranceDeductNew) + "원", sub: `본인+${hasSpouse ? "배우자+" : ""}부양가족 ${dependents}명` },
                    { step: "④", label: "과세표준",                value: fmt(r.taxableNew) + "원",         sub: "세율이 적용되는 금액" },
                    { step: "⑤", label: "산출세액",                value: fmt(r.grossTaxNew) + "원",        sub: "누진세율 적용" },
                    { step: "⑥", label: "근로소득세액공제",        value: "-" + fmt(r.creditNew) + "원",    sub: "총급여 구간별 한도 적용" },
                    { step: "⑦", label: "결정세액 (합산 후)",      value: fmt(r.taxAfterBonus) + "원",      sub: "실납부 소득세" },
                    { step: "⑧", label: "성과급 귀속 소득세",      value: fmt(r.bonusIncomeTax) + "원",     sub: "합산전후 세액 차이" },
                    { step: "⑨", label: "지방소득세 (×10%)",       value: fmt(r.localTax) + "원",           sub: "소득세의 10%" },
                    { step: "⑩", label: "한계세율 구간",            value: r.marginalRate + "%",             sub: "성과급 가산 구간 최고 세율" },
                  ].map((row, i) => (
                    <div
                      key={row.step}
                      className="flex justify-between items-start px-6 py-4"
                      style={{ borderBottom: i < 9 ? "1px solid hsl(var(--border))" : "none" }}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className="text-xs font-black w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                          style={{ backgroundColor: "#0145F21A", color: "hsl(var(--link))" }}
                        >
                          {i + 1}
                        </span>
                        <div>
                          <p className="text-sm font-bold" style={{ color: "hsl(var(--foreground))" }}>{row.label}</p>
                          <p className="text-xs mt-0.5" style={{ color: "hsl(var(--muted-foreground))" }}>{row.sub}</p>
                        </div>
                      </div>
                      <p className="text-sm font-black tabular-nums" style={{ color: "hsl(var(--muted-foreground))" }}>{row.value}</p>
                    </div>
                  ))}
                </div>

                {/* 면책 */}
                <div className="px-6 py-4 flex gap-3" style={{ backgroundColor: "hsl(var(--secondary))", borderTop: "1px solid hsl(var(--border))" }}>
                  <Info size={14} style={{ color: "hsl(var(--link))", flexShrink: 0, marginTop: "2px" }} />
                  <p className="text-xs leading-relaxed" style={{ color: "hsl(var(--muted-foreground))" }}>
                    근로소득공제·인적·보험료공제·근로소득세액공제를 적용한 연간 세액의 전후 차이입니다.
                    국민연금은 월 상한 659만원(2026.7~2027.6)을 12개월로 환산해 단순 추정합니다.
                    실제 국민연금은 결정된 기준소득월액을 따르며, 건강보험 등의 상한·정산 일정도 이 모델과 다를 수 있습니다.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── 절세 팁 카드 ── */}
        <div
          className="rounded-2xl p-6 mb-6"
          style={{ backgroundColor: "hsl(var(--card))", border: "1.5px solid hsl(var(--border))" }}
        >
          <div className="flex items-center gap-2 mb-4">
            <Shield size={18} style={{ color: "hsl(var(--link))" }} />
            <h3 className="font-black text-sm" style={{ color: "hsl(var(--foreground))" }}>
              성과급 세금 줄이는 꿀팁
            </h3>
          </div>
          <div className="space-y-3">
            {[
              { title: "IRP 추가 납입",     desc: "연금저축과 합산한 기본 공제대상 한도는 900만원. 근로소득만 있다면 총급여 5,500만원 이하 16.5%, 초과 13.2%(지방소득세 포함)" },
              { title: "연금저축 납입",      desc: "기본 공제대상 한도는 연 600만원이며, IRP 등 퇴직연금과 합산해 900만원 한도 적용" },
              { title: "의료비·교육비 공제", desc: "연말정산 시 성과급으로 인한 세 부담을 의료비 공제로 상쇄 가능" },
              { title: "주택청약 납입",      desc: "연 납입액 300만원 한도에서 40% 소득공제, 급여 7천만원 이하 적용" },
            ].map((tip) => (
              <div key={tip.title} className="flex gap-3">
                <Zap size={14} style={{ color: "hsl(var(--link))", flexShrink: 0, marginTop: "3px" }} />
                <div>
                  <span className="text-sm font-black" style={{ color: "hsl(var(--foreground))" }}>{tip.title}</span>
                  <span className="text-sm ml-1" style={{ color: "hsl(var(--muted-foreground))" }}>— {tip.desc}</span>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs leading-relaxed" style={{ color: "hsl(var(--muted-foreground))" }}>
            세액공제와 실제 환급은 다릅니다. 환급액은 공제 가능한 세액·이미 납부한 세금·다른 공제에 따라 달라집니다.{" "}
            <a href="https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=7875&mi=6596" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">국세청 연금계좌 세액공제 기준</a>
          </p>
        </div>

        {/* ── 성과급 비교하기 ── */}
        <BonusComparison baseResult={r} baseSalary={salary} baseBonus={bonus} />

        {/* 비교와 용어사전 사이 중간 광고 — GUIDE_MID 는 이 페이지·tools/layout
            (IN_ARTICLE·쿠팡·HOME_TOP) 미사용이라 무충돌. tools 27종 중 유일한
            장문(700행+) 페이지 선별 배치 (운영자 일괄 승인 2026-08-23) */}
        <div className="mb-6">
          <GuideMidAd />
        </div>

        {/* ── 성과급 용어사전 ── */}
        <BonusGlossary />

      </div>
    </main>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 성과급 비교 컴포넌트
// ─────────────────────────────────────────────────────────────────────────────

const COMPARE_PRESETS = [
  {
    group: "직급별",
    items: [
      { label: "사원",  salary: 32_000_000,  bonus: 2_000_000  },
      { label: "대리",  salary: 42_000_000,  bonus: 4_000_000  },
      { label: "과장",  salary: 56_000_000,  bonus: 8_000_000  },
      { label: "차장",  salary: 72_000_000,  bonus: 12_000_000 },
      { label: "부장",  salary: 92_000_000,  bonus: 18_000_000 },
      { label: "임원",  salary: 150_000_000, bonus: 40_000_000 },
    ],
  },
  {
    group: "업종별",
    items: [
      { label: "스타트업", salary: 50_000_000,  bonus: 5_000_000  },
      { label: "중견기업", salary: 55_000_000,  bonus: 8_000_000  },
      { label: "대기업",   salary: 72_000_000,  bonus: 15_000_000 },
      { label: "금융권",   salary: 80_000_000,  bonus: 25_000_000 },
      { label: "IT/테크",  salary: 85_000_000,  bonus: 20_000_000 },
      { label: "외국계",   salary: 90_000_000,  bonus: 30_000_000 },
    ],
  },
  {
    group: "비율별",
    items: [
      { label: "연봉 10%",  salary: 60_000_000, bonus: 6_000_000  },
      { label: "연봉 25%",  salary: 60_000_000, bonus: 15_000_000 },
      { label: "연봉 50%",  salary: 60_000_000, bonus: 30_000_000 },
      { label: "연봉 100%", salary: 60_000_000, bonus: 60_000_000 },
      { label: "연봉 150%", salary: 60_000_000, bonus: 90_000_000 },
      { label: "연봉 200%", salary: 60_000_000, bonus: 120_000_000 },
    ],
  },
];

function BonusComparison({
  baseResult,
  baseSalary,
  baseBonus,
}: {
  baseResult: CalcResult;
  baseSalary: number;
  baseBonus: number;
}) {
  const [activeGroup, setActiveGroup] = useState(0);
  const group = COMPARE_PRESETS[activeGroup];

  const rows = group.items.map((item) => {
    const res = calculate(item.salary, item.bonus, 0, false);
    const isBase = item.salary === baseSalary && item.bonus === baseBonus;
    return { ...item, res, isBase };
  });

  const maxNet = Math.max(...rows.map((row) => row.res.netBonus), 1);

  return (
    <section className="mb-6">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: "#0145F21A" }}>
          <BarChart3 size={16} style={{ color: "hsl(var(--link))" }} />
        </div>
        <div>
          <h2 className="font-black text-lg" style={{ color: "hsl(var(--foreground))", letterSpacing: "-0.03em" }}>성과급 비교하기</h2>
          <p className="text-xs" style={{ color: "hsl(var(--muted-foreground))" }}>본인 공제만 적용한 예시 금액 비교</p>
        </div>
      </div>

      {/* 탭 */}
      <div className="flex gap-1 p-1 rounded-2xl mb-4" style={{ backgroundColor: "hsl(var(--secondary))" }} role="group" aria-label="비교 기준">
        {COMPARE_PRESETS.map((g, i) => (
          <button
            key={g.group}
            type="button"
            aria-pressed={activeGroup === i}
            onClick={() => setActiveGroup(i)}
            className="flex-1 py-2.5 rounded-xl text-xs font-bold transition-all"
            style={{
              backgroundColor: activeGroup === i ? "#0145F2" : "transparent",
              color: activeGroup === i ? "#FFFFFF" : "hsl(var(--muted-foreground))",
              boxShadow: activeGroup === i ? "0 2px 8px #0145F230" : "none",
            }}
          >{g.group}</button>
        ))}
      </div>

      {/* 테이블 */}
      <div className="rounded-2xl overflow-hidden" style={{ border: "1.5px solid hsl(var(--border))", backgroundColor: "hsl(var(--card))" }}>
        {/* 헤더 */}
        <div className="grid grid-cols-12 gap-1 px-4 py-3 text-xs font-black uppercase tracking-widest" style={{ backgroundColor: "#0145F2", color: "rgba(255,255,255,0.75)" }}>
          <div className="col-span-2">구분</div>
          <div className="col-span-3 text-right">세전 성과급</div>
          <div className="col-span-2 text-right">총 공제</div>
          <div className="col-span-3 text-right">예상 잔액</div>
          <div className="col-span-2 text-right">공제율</div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={activeGroup} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
            {rows.map((row, i) => {
              const barPct = (row.res.netBonus / maxNet) * 100;
              const isTop = row.res.netBonus === maxNet;
              return (
                <div key={row.label} style={{ borderBottom: i < rows.length - 1 ? "1px solid hsl(var(--border))" : "none", backgroundColor: row.isBase ? "#0145F208" : "transparent" }}>
                  <div className="grid grid-cols-12 gap-1 px-4 py-3.5 items-center">
                    <div className="col-span-2 flex items-center gap-1">
                      <span className="text-xs font-black" style={{ color: "hsl(var(--foreground))" }}>{row.label}</span>
                      {row.isBase && <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full" style={{ backgroundColor: "#0145F2", color: "#FFF" }}>나</span>}
                      {isTop && !row.isBase && <span className="text-[11px]" aria-hidden="true">🏆</span>}
                    </div>
                    <div className="col-span-3 text-right">
                      <span className="text-xs font-bold tabular-nums" style={{ color: "hsl(var(--muted-foreground))" }}>{toEok(row.bonus)}</span>
                    </div>
                    <div className="col-span-2 text-right">
                      <span className="whitespace-nowrap text-xs font-bold tabular-nums" style={{ color: "#E63B5A" }}>-{toEok(row.res.totalDeduction)}</span>
                    </div>
                    <div className="col-span-3 text-right">
                      <span className="text-xs font-black tabular-nums" style={{ color: "hsl(var(--link))" }}>{toEok(row.res.netBonus)}</span>
                    </div>
                    <div className="col-span-2 text-right">
                      <span className="text-xs font-black px-2 py-0.5 rounded-full" style={{ backgroundColor: row.res.effectiveRate >= 30 ? "#FEE2E2" : "hsl(var(--secondary))", color: row.res.effectiveRate >= 30 ? "#E63B5A" : "hsl(var(--muted-foreground))" }}>
                        {row.res.effectiveRate.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                  {/* 막대 */}
                  <div className="px-4 pb-2">
                    <div className="w-full rounded-full overflow-hidden" style={{ height: "4px", backgroundColor: "hsl(var(--secondary))" }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${barPct}%` }}
                        transition={{ duration: 0.45, delay: i * 0.05 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: row.isBase ? "#0145F2" : isTop ? "#10B981" : "#C0D0E8" }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </motion.div>
        </AnimatePresence>

        {/* 내 결과 고정 */}
        <div className="grid grid-cols-12 gap-1 px-4 py-3.5 items-center" style={{ backgroundColor: "#0145F2", borderTop: "2px solid #0145F2" }}>
          <div className="col-span-2"><span className="text-xs font-black" style={{ color: "#FFFFFF" }}>내 성과급</span></div>
          <div className="col-span-3 text-right"><span className="text-xs tabular-nums" style={{ color: "rgba(255,255,255,0.7)" }}>{toEok(baseBonus)}</span></div>
          <div className="col-span-2 text-right"><span className="text-xs tabular-nums" style={{ color: "rgba(255,255,255,0.8)" }}>-{toEok(baseResult.totalDeduction)}</span></div>
          <div className="col-span-3 text-right"><span className="text-xs font-black tabular-nums" style={{ color: "#FFFFFF" }}>{toEok(baseResult.netBonus)}</span></div>
          <div className="col-span-2 text-right"><span className="text-xs font-black" style={{ color: "#FFFFFF" }}>{baseResult.effectiveRate.toFixed(1)}%</span></div>
        </div>
      </div>

      {/* 인사이트 */}
      <div className="mt-3 rounded-xl px-4 py-3 flex gap-2 items-start" style={{ backgroundColor: "#0145F20D", border: "1px solid #0145F220" }}>
        <Sparkles size={13} style={{ color: "hsl(var(--link))", flexShrink: 0, marginTop: "2px" }} />
        <p className="text-xs leading-relaxed" style={{ color: "hsl(var(--muted-foreground))" }}>
          <strong style={{ color: "hsl(var(--link))" }}>세율 구간 주의:</strong>{" "}
          소득공제 후 과세표준이 <strong>{fmt(88_000_000)}원</strong>을 넘으면 한계세율이 <strong style={{ color: "#E63B5A" }}>24% → 35%</strong>로 올라갑니다.
          IRP·연금저축은 과세표준 차감이 아닌 세액공제 항목입니다.
        </p>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 성과급 용어사전
// ─────────────────────────────────────────────────────────────────────────────

const GLOSSARY_TERMS = [
  { term: "성과급 (Performance Bonus)",   emoji: "🎯", def: "개인·팀·회사의 목표 달성도에 따라 기본급 외 추가 지급되는 변동 급여. 취업규칙·근로계약서에 명시된 경우 지급 의무가 생깁니다.", tip: "근로계약서에 지급 기준이 명시되면 회사가 임의 삭감 불가. 계약 시 반드시 확인하세요." },
  { term: "인센티브 (Incentive)",          emoji: "💡", def: "목표 달성을 독려하기 위한 변동 보상. 영업직 실적 비례 보상을 자주 가리키며, 근로소득으로 분류되어 누진세 적용을 받습니다.", tip: "성과급을 포함한 연간 소득과 공제 조건을 함께 확인하세요." },
  { term: "PS (이익배분제)",               emoji: "📊", def: "회사 영업이익 일부를 직원과 나누는 제도. 회사 전체 실적이 좋아야 지급됩니다.", tip: "PS는 매년 지급 여부가 달라지므로 생활비 계획에 고정 수입으로 반영하면 위험합니다." },
  { term: "누진세 (Progressive Tax)",      emoji: "📈", def: "소득이 많을수록 더 높은 세율이 적용되는 구조. 성과급이 클수록 합산 과세표준이 높아져 한계세율 구간이 올라갑니다. 한국은 6%~45% 8단계.", tip: "성과급에 따른 세금 차이는 기존 과세급여와 공제 조건에 따라 달라집니다." },
  { term: "한계세율 (Marginal Rate)",       emoji: "⚠️", def: "추가 소득 1원에 적용되는 가장 높은 세율. 성과급을 합산한 과세표준의 최고 구간 세율이며, 성과급 전체에 일률적으로 적용하는 비율은 아닙니다.", tip: "한계세율은 성과급 전체의 세금 비율이나 보험료를 포함한 총 공제율과 다릅니다." },
  { term: "총 공제율",                       emoji: "🔢", def: "성과급 대비 추정 소득세·지방소득세와 근로자 보험료 합계의 비율입니다. 보험료가 포함되므로 소득세율과 다릅니다.", tip: "총 공제율 20%라면 성과급 1,000만원에서 세금·보험료 합계 200만원을 뺀 예상액은 800만원입니다." },
  { term: "근로소득세액공제",               emoji: "🛡️", def: "근로소득자에게만 주어지는 세액공제. 산출세액의 55%(130만원 이하) 또는 30%(초과분)를 차감. 총급여별 한도를 적용하며 이 계산기는 20~74만원 범위를 반영합니다.", tip: "총급여가 늘면 세액공제 한도가 줄 수 있습니다. 계산 결과는 해당 총급여의 한도를 반영한 추정치입니다." },
  { term: "원천징수 vs 연말정산",           emoji: "💸", def: "상여 지급 시에는 지급대상기간·기간 내 급여·이미 원천징수한 세액 등을 반영해 공제합니다. 연간 세금은 공제 자료를 반영한 연말정산에서 확정하며, 계속 근로자는 통상 다음 해 2월, 중도 퇴직자는 퇴직하는 달에 정산합니다.", tip: "세액공제액과 현금 환급액은 다릅니다. 실제 환급은 이미 납부한 세금과 다른 공제에 따라 달라집니다." },
  { term: "IRP (개인형 퇴직연금)",          emoji: "🏦", def: "연금저축과 퇴직연금의 기본 세액공제 대상 납입액은 합산 연 900만원 한도(연금저축은 600만원)입니다. 근로소득만 있다면 총급여 5,500만원 이하 16.5%, 초과 13.2%(지방소득세 포함)를 적용합니다.", tip: "계산된 세액공제액을 전부 현금으로 받는 것은 아닙니다. 공제 가능한 세액, 이미 납부한 세금과 다른 공제를 함께 확인하세요." },
  { term: "4대보험 (성과급 부과)",          emoji: "🔐", def: "이 도구는 성과급에 따른 근로자 보험료를 단순 추정합니다. 실제 공제는 보험별 기준소득·보수, 상한과 신고·정산 시점에 따라 달라지므로 지급월 공제액과 일치하지 않을 수 있습니다.", tip: "산재보험료는 사업주 전액 부담이므로 근로자 부담 4대보험은 3가지입니다." },
];

function BonusGlossary() {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  return (
    <section className="mb-8">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: "#0145F21A" }}>
          <BookOpen size={16} style={{ color: "hsl(var(--link))" }} />
        </div>
        <div>
          <h2 className="font-black text-lg" style={{ color: "hsl(var(--foreground))", letterSpacing: "-0.03em" }}>성과급 핵심 용어사전</h2>
          <p className="text-xs" style={{ color: "hsl(var(--muted-foreground))" }}>계산 전 반드시 알아야 할 10가지</p>
        </div>
      </div>
      <div className="space-y-2">
        {GLOSSARY_TERMS.map((g, i) => {
          const isOpen = openIdx === i;
          return (
            <motion.div key={g.term} layout className="rounded-2xl overflow-hidden" style={{ border: `1.5px solid ${isOpen ? "#0145F2" : "hsl(var(--border))"}`, backgroundColor: "hsl(var(--card))" }}>
              <button type="button" aria-expanded={isOpen} onClick={() => setOpenIdx(isOpen ? null : i)} className="w-full flex items-center justify-between px-5 py-4 text-left">
                <div className="flex items-center gap-3">
                  <span className="text-xl" aria-hidden="true">{g.emoji}</span>
                  <span className="text-sm font-black" style={{ color: isOpen ? "hsl(var(--link))" : "hsl(var(--foreground))" }}>{g.term}</span>
                </div>
                <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 transition-all" style={{ backgroundColor: isOpen ? "#0145F2" : "hsl(var(--secondary))", transform: isOpen ? "rotate(180deg)" : "none" }}>
                  <ChevronDown size={14} style={{ color: isOpen ? "#FFFFFF" : "hsl(var(--muted-foreground))" }} />
                </div>
              </button>
              <AnimatePresence>
                {isOpen && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} style={{ overflow: "hidden" }}>
                    <div className="px-5 pb-5" style={{ borderTop: "1px solid hsl(var(--border))" }}>
                      <p className="text-sm leading-relaxed mt-4 mb-3" style={{ color: "hsl(var(--muted-foreground))" }}>{g.def}</p>
                      <div className="flex gap-2 p-3 rounded-xl" style={{ backgroundColor: "#0145F20D" }}>
                        <Zap size={13} style={{ color: "hsl(var(--link))", flexShrink: 0, marginTop: "2px" }} />
                        <p className="text-xs font-medium leading-relaxed" style={{ color: "hsl(var(--link))" }}><strong>TIP.</strong> {g.tip}</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
