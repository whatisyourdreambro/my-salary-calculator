"use client";

import { useState, useMemo } from "react";
import { CalcResultAd } from "@/components/AdPlacement";
import LiveAnswer from "@/components/calc/LiveAnswer";
import WonField from "@/components/calc/WonField";
import Meter from "@/components/motion/Meter";
import Reels from "@/components/motion/Reels";
import { compareSeveranceVsPension } from "@/lib/severanceVsPension";

function fmt(n: number) {
  return Math.round(n).toLocaleString("ko-KR");
}

function toEok(n: number): string {
  if (n >= 100_000_000) {
    const eok = Math.floor(n / 100_000_000);
    const man = Math.floor((n % 100_000_000) / 10_000);
    return man > 0 ? `${eok}억 ${man.toLocaleString("ko-KR")}만원` : `${eok}억원`;
  }
  if (n >= 10_000) return `${Math.floor(n / 10_000).toLocaleString("ko-KR")}만원`;
  return `${fmt(n)}원`;
}

function parseInput(s: string): number {
  return Number(s.replace(/[^0-9]/g, "")) || 0;
}

// 계산은 src/lib/severanceVsPension.ts — 퇴직소득세는 정본 calculateSeveranceTax, IRP 연금 수령 세금은
// 이연퇴직소득세의 70%(소득세법 제129조 제1항 제5호의3, 수령 1~10년차). 2026-10-05 감사 code6-02·code6-08 정정.

export default function SeveranceClient() {
  const [salaryFmt, setSalaryFmt] = useState("60,000,000");
  const [yearsFmt, setYearsFmt] = useState("10");
  const [growthRate, setGrowthRate] = useState("3");
  const [dcReturn, setDcReturn] = useState("4");

  const salary = parseInput(salaryFmt);
  const years = Math.max(1, Number(yearsFmt) || 1);
  const growth = Number(growthRate) / 100 || 0;
  const dcRet = Number(dcReturn) / 100 || 0;

  const result = useMemo(
    () => compareSeveranceVsPension({ salary, years, growth, dcReturn: dcRet }),
    [salary, years, growth, dcRet]
  );

  const ways = [
    { title: "① 법정/DB 일시 수령", note: "평균임금 × 근속연수, 퇴직소득세 분리과세", gross: result.dbAmount, tax: result.dbTax, net: result.dbNet },
    { title: "② DC 일시 수령", note: "매년 적립 + 운용 수익, 퇴직소득세 분리과세", gross: result.dcAmount, tax: result.dcTax, net: result.dcNet },
    { title: "③ DB IRP 연금 수령", note: "퇴직소득세 30% 감면 (1~10년차 수령)", gross: result.dbAmount, tax: result.dbAnnuityTax, net: result.dbAnnuityNet, pension: true },
    { title: "④ DC IRP 연금 수령", note: "DC + IRP 이전 후 분할 수령", gross: result.dcAmount, tax: result.dcAnnuityTax, net: result.dcAnnuityNet, pension: true },
  ];
  const most = Math.max(...ways.map((way) => way.net), 1), best = ways.find((way) => way.net === most);

  return (
    <div className="space-y-5 mb-10">
      {/* 입력 */}
      <div className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-6 grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-6">
        <WonField id="salary" label="현재 연봉 (세전)" value={salaryFmt} onChange={setSalaryFmt} max={200_000_000} step={1_000_000} />
        <WonField id="years" label="근속 예상 (년)" value={yearsFmt} onChange={setYearsFmt} unit="년" plain min={1} max={35} step={1} />
        <WonField id="growth" label="연봉 상승률 (%/년)" value={growthRate} onChange={setGrowthRate} unit="%" plain max={10} step={0.5} />
        <WonField id="dcReturn" label="DC 운용 수익률 (%/년)" value={dcReturn} onChange={setDcReturn} unit="%" plain max={10} step={0.5} />
      </div>

      {/* 결과 4가지 — 막대는 모두 같은 자. 연금으로 나눠 받는 둘은 초록 */}
      {best && <LiveAnswer to="svp-first" label={best.title.slice(2).replace(" 수령", "")} text={toEok(Math.round(best.net))} />}
      <div className="rounded-2xl border border-canvas-200 bg-white px-5 dark:border-canvas-800 dark:bg-canvas-900 md:grid md:grid-cols-2 md:gap-x-10 md:px-6 md:py-1">
        {ways.map((way, i) => (
          <div key={way.title} className="border-b border-canvas-100 py-4 last:border-0 dark:border-canvas-800 md:[&:nth-last-child(2)]:border-0">
            <p id={i ? undefined : "svp-first"} className="flex scroll-mt-40 items-center gap-2 text-sm font-black text-navy dark:text-canvas-50">{way.title}{way === best && <span className="rounded-full bg-electric px-2 py-0.5 text-xs font-black text-white">가장 많음</span>}</p>
            <p className="text-xs leading-5 text-muted-blue">{way.note}</p>
            <p className="mt-0.5 whitespace-nowrap text-2xl font-black leading-8 text-navy dark:text-canvas-50"><Reels text={`${fmt(way.net)}원`} /></p>
            <Meter value={way.net / most} color={way.pension ? "#047857" : "var(--pay-net)"} className="my-1.5" />
            <p className="flex justify-between gap-3 text-xs text-muted-blue"><span>세전 {toEok(way.gross)}</span><span>세금 −{toEok(way.tax)}</span></p>
          </div>
        ))}
      </div>

      {/* 인사이트 */}
      <div className="rounded-2xl p-5 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
        <p className="mb-1 text-[13px] font-black text-emerald-700 dark:text-emerald-400">
          IRP 연금 수령 절세 효과
        </p>
        <p className="text-2xl font-black text-emerald-900 dark:text-emerald-200 mb-1">
          최대 +{toEok(Math.round(result.maxAnnuitySaving))}
        </p>
        <p className="text-xs text-emerald-800 dark:text-emerald-300">
          IRP 이전 후 만 55세 이후 10년 이상 분할 수령 시 일시 수령 대비 위 금액 이상 절세합니다.
        </p>
      </div>

      {/* 결과 직하 광고 */}
      <CalcResultAd />
    </div>
  );
}

