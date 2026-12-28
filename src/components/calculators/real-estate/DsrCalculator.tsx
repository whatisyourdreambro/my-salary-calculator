"use client";

import { useId, useState } from "react";
import { Building2 } from "lucide-react";
import WonField from "@/components/calc/WonField";
import ToolAnswer from "@/components/calculators/ToolParts";
import { digits } from "@/lib/moneyWords";

export default function DsrCalculator() {
  const fieldId = useId();
  const [income, setIncome] = useState("50,000,000");
  const [principal, setPrincipal] = useState("10,000,000"); // 한 해 동안 갚는 원금
  const [interest, setInterest] = useState("2,000,000"); // 한 해 동안 내는 이자
  // 연소득이 비었거나 0이면 비율이 없다
  const dsr = digits(income) > 0 ? (digits(principal) + digits(interest)) / digits(income) * 100 : null;

  return (
    <div className="mx-auto w-full max-w-2xl overflow-hidden rounded-3xl border border-canvas bg-white shadow-xl">
      <div className="border-b border-canvas bg-canvas px-6 py-5">
        <h2 className="flex items-center gap-1 text-xl font-bold">
          <Building2 className="h-5 w-5 shrink-0 text-electric" />
          DSR (총부채원리금상환비율) 계산기
        </h2>
        <p className="mt-1 text-sm text-muted-blue">
          연소득 대비 연간 대출 원리금 상환액 비율을 계산합니다.
        </p>
      </div>
      <div className="space-y-6 px-6 py-5">
        <WonField id={`${fieldId}-income`} label="연소득 (원)" value={income} onChange={setIncome} max={200_000_000} step={1_000_000} strong />
        <div className="grid grid-cols-2 gap-3">
          <WonField id={`${fieldId}-principal`} label="연간 원금 상환액" value={principal} onChange={setPrincipal} max={50_000_000} step={500_000} tight />
          <WonField id={`${fieldId}-interest`} label="연간 이자 상환액" value={interest} onChange={setInterest} max={50_000_000} step={500_000} tight />
        </div>
        <div className="pt-0.5">
          <ToolAnswer label="당신의 DSR은" text={dsr === null ? null : `${dsr.toFixed(2)}%`} say={dsr === null ? undefined : `DSR ${dsr.toFixed(2)}%`} share={Math.min(1, (dsr ?? 0) / 100)}
            sub="넣은 금액의 비율 · 승인은 금융기관에서 확인" hint="연소득과 상환액을 넣으면 비율이 나옵니다" />
        </div>
      </div>
    </div>
  );
}
