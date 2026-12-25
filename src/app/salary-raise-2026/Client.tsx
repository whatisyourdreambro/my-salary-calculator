"use client";

import { useState, useMemo } from "react";
import { TrendingUp, ArrowRight } from "lucide-react";
import NumberInput from "@/components/NumberInput";
import { calculateSalary2026 } from "@/lib/TaxLogic";
import { INSURANCE_RATES_2027 } from "@/lib/taxConstants2027";

// 연봉 → 연 실수령액 — 홈 연봉 계산기와 같은 정본 엔진(TaxLogic, 간이세액표 근사)을
// 쓴다. 기준은 비과세 식대 월 20만원·부양가족 본인 1인·자녀 0명(홈·연봉표 기본값).
// 종전에는 구간표·근로소득공제를 이 파일에 따로 두고 "세액공제 20% 가정"(×0.8)으로
// 계산해, 연금보험료 공제·비과세·연금 하한이 빠진 채 연 실수령이 3,000만 −69만 ~
// 1.5억 +516만 어긋났다(2026-09-25 감사 CALC-06).
// 요율은 2027 고정 — 제목에 '2027' 을 적은 페이지이고 본문 수치(FAQ·구간 유지율)가 2027 엔진 값이라
// calculateSalary2026 의 기본값(현행 요율 포인터)을 쓰지 않는다. 주소의 2026 은 바꾸지 않는다.
export function calcAnnualNet(salary: number): number {
  if (salary <= 0) return 0;
  return calculateSalary2026(salary, 200_000, 1, 0, INSURANCE_RATES_2027).netPay * 12;
}

// 11자리(999억)까지만 받는다 — 더 긴 숫자는 결과 상자를 넘치고 계산 정밀도도 잃는다
function formatInput(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, "").slice(0, 11);
  if (!digits) return "";
  return Number(digits).toLocaleString("ko-KR");
}
function parseInput(s: string): number {
  return Number(s.replace(/[^0-9]/g, "")) || 0;
}
function fmtManwon(n: number) {
  return Math.round(n / 10000).toLocaleString("ko-KR");
}

export default function SalaryRaiseClient() {
  const [currentFmt, setCurrentFmt] = useState("50,000,000");
  const [raisePct, setRaisePct] = useState(10);

  const current = parseInput(currentFmt);
  const newSalary = current * (1 + raisePct / 100);

  const r = useMemo(() => {
    const currentNet = calcAnnualNet(current);
    const newNet = calcAnnualNet(newSalary);
    const grossDiff = newSalary - current;
    const netDiff = newNet - currentNet;
    const grossKept = grossDiff > 0 ? (netDiff / grossDiff) * 100 : 0;

    // 5년 누적 차이 (단순 동일 인상률 유지 가정)
    let cum5Net = 0;
    let salary = current;
    for (let i = 0; i < 5; i++) {
      salary *= 1 + raisePct / 100;
      cum5Net += calcAnnualNet(salary) - currentNet;
    }

    return {
      currentNet,
      newNet,
      grossDiff,
      netDiff,
      grossKept,
      monthlyCurrentNet: currentNet / 12,
      monthlyNewNet: newNet / 12,
      monthlyDiff: (newNet - currentNet) / 12,
      cum5Net,
    };
  }, [current, newSalary, raisePct]);

  return (
    <div className="space-y-4 mb-10">
      {/* 입력 카드 */}
      <div className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-6">
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-faint-blue mb-5">
          입력
        </p>

        <div className="mb-5">
          <label
            htmlFor="current-salary"
            className="text-xs font-bold uppercase tracking-widest block mb-2 text-faint-blue"
          >
            현재 연봉 (세전)
          </label>
          <div className="relative">
            <NumberInput
              id="current-salary"
              type="text"
              inputMode="numeric"
              value={currentFmt}
              onChange={(e) => setCurrentFmt(formatInput(e.target.value))}
              className="w-full rounded-xl px-4 py-3 text-2xl font-black focus:outline-none transition pr-12 text-electric tabular-nums"
              style={{
                backgroundColor: "#0145F208",
                border: "2px solid #0145F2",
              }}
              placeholder="50,000,000"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-electric">
              원
            </span>
          </div>
          <div
            className="flex flex-wrap gap-1.5 mt-2"
            role="group"
            aria-label="연봉 빠른선택"
          >
            {[35_000_000, 50_000_000, 70_000_000, 100_000_000, 140_000_000].map(
              (v) => {
                const active = current === v;
                return (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setCurrentFmt(v.toLocaleString("ko-KR"))}
                    aria-pressed={active}
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-full transition-colors ${
                      active
                        ? "bg-electric text-white"
                        : "bg-canvas-50 dark:bg-canvas-800 text-muted-blue hover:bg-electric hover:text-white"
                    }`}
                  >
                    {(v / 10000).toLocaleString("ko-KR")}만
                  </button>
                );
              }
            )}
          </div>
        </div>

        <div>
          <div className="flex items-end justify-between mb-2">
            <label
              htmlFor="raise-pct"
              className="text-xs font-bold uppercase tracking-widest text-faint-blue"
            >
              인상률 (%)
            </label>
            <span
              className="text-3xl font-black tabular-nums"
              style={{ color: "#0145F2" }}
            >
              {raisePct}%
            </span>
          </div>
          <input
            id="raise-pct"
            type="range"
            min={1}
            max={50}
            step={1}
            value={raisePct}
            onChange={(e) => setRaisePct(Number(e.target.value))}
            className="w-full h-2 rounded-full appearance-none cursor-pointer"
            style={{
              background: `linear-gradient(to right, #0145F2 0%, #0145F2 ${
                ((raisePct - 1) / 49) * 100
              }%, #DDE4EC ${((raisePct - 1) / 49) * 100}%, #DDE4EC 100%)`,
              accentColor: "#0145F2",
            }}
            aria-valuetext={`${raisePct}%`}
          />
          <div className="flex flex-wrap gap-1.5 mt-2" role="group" aria-label="인상률 빠른선택">
            {[3, 5, 10, 15, 20, 30].map((v) => {
              const active = raisePct === v;
              return (
                <button
                  key={v}
                  type="button"
                  onClick={() => setRaisePct(v)}
                  aria-pressed={active}
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-full transition-colors ${
                    active
                      ? "bg-electric text-white"
                      : "bg-canvas-50 dark:bg-canvas-800 text-muted-blue hover:bg-electric hover:text-white"
                  }`}
                >
                  +{v}%
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-faint-blue mt-2 leading-relaxed">
            업계 평균 연 임금협상은 3~6%, 우수 평가/승진 시 7~12%, 이직 시 보통
            10~20%. 30%+는 시니어 핵심인재 이직·역할 변경 시.
          </p>
        </div>
      </div>

      {/* 메인 결과 */}
      <div
        className="rounded-3xl p-6 text-white relative overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, #0145F2 0%, #0D5BFF 60%, #2563EB 100%)",
          boxShadow: "0 16px 48px #0145F235",
        }}
      >
        <div
          className="absolute -top-10 -right-10 w-40 h-40 rounded-full opacity-20 pointer-events-none"
          style={{ background: "radial-gradient(#fff, transparent 70%)" }}
          aria-hidden
        />
        <p
          className="text-[10px] font-black uppercase tracking-[0.2em] mb-3 inline-flex items-center gap-2"
          style={{ color: "rgba(255,255,255,0.8)" }}
        >
          <TrendingUp size={12} aria-hidden /> 인상 후 세후 연봉
        </p>
        <p
          aria-live="polite"
          className="text-5xl sm:text-6xl font-black mb-3 tracking-tight tabular-nums"
          style={{ letterSpacing: "-0.04em" }}
        >
          {fmtManwon(r.newNet)}
          <span className="text-2xl ml-1 opacity-80">만원</span>
        </p>
        <div
          className="text-sm tabular-nums"
          style={{ color: "rgba(255,255,255,0.92)" }}
        >
          세전 {fmtManwon(newSalary)}만원 · 월 실수령 약{" "}
          {fmtManwon(r.monthlyNewNet)}만원
        </div>

        <div className="grid grid-cols-3 gap-3 mt-5 pt-5 border-t border-white/20">
          <Mini
            label="월 실수령 +"
            value={`+${fmtManwon(r.monthlyDiff)}만`}
          />
          <Mini
            label="세후 연 +"
            value={`+${fmtManwon(r.netDiff)}만`}
          />
          <Mini
            label="실수령 유지율"
            value={`${r.grossKept.toFixed(1)}%`}
          />
        </div>
      </div>

      {/* 인상 전/후 비교 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <CompareCard
          label="현재"
          gross={current}
          net={r.currentNet}
          monthly={r.monthlyCurrentNet}
          tint="#A8B9D6"
        />
        <CompareCard
          label="인상 후"
          gross={newSalary}
          net={r.newNet}
          monthly={r.monthlyNewNet}
          tint="#0145F2"
          highlight
        />
      </div>

      {/* 5년 누적 효과 */}
      <div
        className="rounded-2xl p-5"
        style={{
          background:
            "linear-gradient(90deg, #10B98108 0%, #34D39908 100%)",
          border: "1px solid #10B98133",
        }}
      >
        <p
          className="text-[10px] font-black uppercase tracking-[0.2em] mb-2"
          style={{ color: "#10B981" }}
        >
          5년 누적 세후 차이
        </p>
        <p className="text-3xl sm:text-4xl font-black tabular-nums text-navy dark:text-canvas-50">
          +{fmtManwon(r.cum5Net)}만원
        </p>
        <p className="text-xs text-muted-blue mt-1 leading-relaxed">
          이번 인상률 +{raisePct}%가 매년 동일하게 유지된다고 가정한 5년간
          누적 세후 추가 수령액입니다.
        </p>
      </div>
    </div>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p
        className="text-[10px] font-bold uppercase tracking-widest mb-1"
        style={{ color: "rgba(255,255,255,0.65)" }}
      >
        {label}
      </p>
      <p className="text-lg font-black tabular-nums">{value}</p>
    </div>
  );
}

function CompareCard({
  label,
  gross,
  net,
  monthly,
  tint,
  highlight = false,
}: {
  label: string;
  gross: number;
  net: number;
  monthly: number;
  tint: string;
  highlight?: boolean;
}) {
  return (
    <div
      // 강조 아닌 카드는 다크 테마에서 글자(text-navy → canvas-50)만 밝아지고 배경은 #fff 로 남아 안 보였다 —
      // 배경도 테마 클래스로 (2026-10-05 감사 code18-08)
      className={`rounded-2xl p-5 transition-all hover:-translate-y-0.5 hover:shadow-md${highlight ? "" : " bg-white dark:bg-canvas-900"}`}
      style={{
        backgroundColor: highlight ? `${tint}10` : undefined,
        border: `1.5px solid ${tint}${highlight ? "55" : "33"}`,
      }}
    >
      <p
        className="text-xs font-black uppercase tracking-widest mb-3 inline-flex items-center gap-1.5"
        style={{ color: highlight ? "hsl(var(--link))" : "hsl(var(--muted-foreground))" }}
      >
        {highlight && <ArrowRight size={11} aria-hidden />}
        {label}
      </p>
      <p className="text-[11px] text-faint-blue mb-1">세전 연봉</p>
      <p className="text-lg font-black text-navy dark:text-canvas-50 tabular-nums mb-2">
        {fmtManwon(gross)}만원
      </p>
      <p className="text-[11px] text-faint-blue mb-1">세후 연 실수령</p>
      <p
        className="text-xl font-black tabular-nums mb-2"
        style={{ color: highlight ? "hsl(var(--link))" : "hsl(var(--muted-foreground))" }}
      >
        {fmtManwon(net)}만원
      </p>
      <p className="text-[11px] text-faint-blue mb-1">월 평균</p>
      <p className="text-sm font-bold text-navy dark:text-canvas-50 tabular-nums">
        {fmtManwon(monthly)}만원
      </p>
    </div>
  );
}
