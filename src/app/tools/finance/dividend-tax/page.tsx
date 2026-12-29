"use client";
import { useState, useMemo } from "react";
import { PiggyBank, Info } from "lucide-react";
import { CalcResultAd } from "@/components/AdPlacement";
import AnswerHead from "@/components/calc/AnswerHead";
import WonField from "@/components/calc/WonField";
import { SplitBar } from "@/components/motion/Meter";
import { digits, grouped } from "@/lib/moneyWords";
import { calcDividendTax } from "@/lib/dividendTax";

const fmt = (n: number) => Math.round(n).toLocaleString("ko-KR");

export default function DividendTaxPage() {
  const [dividend, setDividend] = useState(15_000_000);
  const [interest, setInterest] = useState(0);
  const [otherBase, setOtherBase] = useState(0);

  const r = useMemo(
    () => calcDividendTax(interest, dividend, otherBase),
    [interest, dividend, otherBase]
  );

  const rows: { label: string; value: number; main?: boolean }[] = [
    { label: "금융소득 합계 (이자 + 배당)", value: r.financial },
    ...(r.isComprehensive
      ? [
          { label: "1) 종합과세 방식 산출세액", value: r.methodA },
          { label: "2) 분리과세 상당 산출세액", value: r.methodB },
        ]
      : []),
    // 종합과세면 1)·2) 는 기타소득분까지 포함한 제62조 산출세액이고, 아래 세 행은 그중 금융소득 몫
    // (큰 금액 − 기타소득만의 산출세액). 2026-10-05 감사 code20-02·code39-01 — 종전에는 기타소득분까지
    // '금융소득 관련 세금' 으로 표시해 2,000만원 경계에서 세금·실효세율이 몇 배로 튀었다.
    // 라벨은 종전 '소득세 (두 방식 중 큰 금액)' 보다 짧게 — 이 행은 CalcResultAd 위라 라벨이 길면
    // 327~352px 에서 행이 두 줄로 늘어 광고가 밀린다(정적 글꼴 모델, 2026-11-01 PKG-14).
    {
      label: r.isComprehensive ? "소득세 (기타소득분 제외)" : "소득세 (14%)",
      value: r.financialIncomeTax,
    },
    { label: "지방소득세 (소득세의 10%)", value: r.financialLocalTax },
    { label: "세금 합계", value: r.financialTotal, main: true },
  ];

  return (
    <main className="min-h-screen bg-white pb-24 pt-28 px-4 font-sans">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12 pb-10 border-b border-canvas">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs font-black px-4 py-2 rounded-sm uppercase tracking-widest mb-6">
            <PiggyBank size={14} /> 2026 세법 기준
          </div>
          <h1 className="text-4xl font-black text-navy tracking-tight mb-3">
            배당소득세 계산기
          </h1>
          <p className="text-faint-blue font-medium">
            배당·이자 원천징수 15.4%와 금융소득 2,000만원 초과 시 종합과세를 함께 계산합니다
          </p>
        </div>

        <div className="bg-white border border-canvas rounded-2xl p-6 sm:p-8 mb-6 shadow-sm space-y-5">
          <div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
            <div>
              <WonField id="dividend-tax-dividend" label="연간 배당소득 (원)" value={grouped(dividend)} onChange={(v) => setDividend(digits(v))} max={100_000_000} step={1_000_000} shortTo={100_000_000} />
            </div>
            <div>
              <WonField id="dividend-tax-interest" label="연간 이자소득 (원)" value={grouped(interest)} onChange={(v) => setInterest(digits(v))} max={100_000_000} step={1_000_000} shortTo={100_000_000} />
            </div>
          </div>
          <div>
            <WonField id="dividend-tax-other-base" label="기타 종합소득 과세표준 (원) — 근로·사업소득 등 공제 후 금액" value={grouped(otherBase)} onChange={(v) => setOtherBase(digits(v))} max={200_000_000} step={1_000_000} />
            <p className="mt-5 text-xs text-muted-blue">
              금융소득이 2,000만원 이하면 결과가 달라지지 않습니다.
            </p>
          </div>
        </div>

        <div className="rounded-2xl overflow-hidden border border-primary shadow-lg mb-6">
          <AnswerHead dense id="dividend-total" label="금융소득 관련 세금 합계" live="낼 세금" text={`${fmt(r.financialTotal)}원`} sub={r.isComprehensive ? "금융소득종합과세 대상" : "분리과세로 납세 종결"}>
 <SplitBar pour className="mt-4 h-4" parts={[{ label: "받는 돈", value: Math.max(0, dividend + interest - r.financialTotal), color: "#fff" }, { label: "세금", value: r.financialTotal, color: "rgb(255 255 255 / 0.42)" }]} />
 <p aria-hidden="true" className="mt-2 flex flex-wrap justify-between gap-x-3 text-[13px] font-bold"><span>받는 돈 {(100 - r.effectiveRate).toFixed(1)}%</span><span className="text-white/90">세금 {r.effectiveRate.toFixed(1)}%</span></p>
 </AnswerHead>
 <div className="bg-white px-6 py-5 space-y-2">
            {rows.map((item) => (
              <div
                key={item.label}
                className={`flex justify-between items-center py-2 ${
                  item.main ? "border-t-2 border-primary pt-4" : "border-b border-canvas"
                }`}
              >
                <span
                  className={`text-sm font-medium ${
                    item.main ? "font-black text-navy" : "text-faint-blue"
                  }`}
                >
                  {item.label}
                </span>
                <span
                  className={`font-black tabular-nums ${
                    item.main ? "text-primary text-xl" : "text-navy"
                  }`}
                >
                  {fmt(item.value)}원
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 결과 직하 광고 */}
        <CalcResultAd />

        <div className="p-5 bg-canvas border border-canvas rounded-xl flex gap-3 mb-8">
          <Info size={16} className="text-primary flex-shrink-0 mt-0.5" />
          <p className="text-xs text-muted-blue leading-relaxed">
            <strong>2,000만원 이하</strong>: 15.4%(소득세 14% + 지방소득세 1.4%) 원천징수로 납세가
            종결되며 별도 신고가 필요 없습니다. <strong>2,000만원 초과</strong>: 소득세법 제62조에
            따라 종합과세 방식과 분리과세 상당액 중 큰 금액이 산출세액이 되며, 다음 해 5월
            종합소득세 신고 대상입니다. 이 계산기는 국내 법인 배당의 배당가산(Gross-up 10%)과
            배당세액공제, 해외 배당의 외국납부세액공제를 반영하지 않은 간이 계산입니다.
          </p>
        </div>
      </div>
    </main>
  );
}
