"use client";

import { useId, useState } from "react";
import { Home } from "lucide-react";
import WonField from "@/components/calc/WonField";
import ToolAnswer from "@/components/calculators/ToolParts";
import { digits } from "@/lib/moneyWords";

export default function LtvCalculator() {
  const fieldId = useId();
  const [price, setPrice] = useState("500,000,000");
  const [loan, setLoan] = useState("300,000,000");
  // 주택 가격이 비었거나 0이면 비율이 없다
  const ltv = digits(price) > 0 ? digits(loan) / digits(price) * 100 : null;

  return (
    <div className="mx-auto w-full max-w-2xl overflow-hidden rounded-3xl border border-canvas bg-white shadow-xl">
      <div className="border-b border-canvas bg-canvas px-6 py-5">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <Home className="h-5 w-5 shrink-0 text-primary" />
          LTV (주택담보대출비율) 계산기
        </h2>
        <p className="mt-1 text-sm text-muted-blue">
          주택 가격 대비 대출 금액의 비율을 계산합니다.
        </p>
      </div>
      <div className="space-y-6 px-6 py-5">
        <WonField id={`${fieldId}-price`} label="주택 가격 (원)" value={price} onChange={setPrice} max={2_000_000_000} step={10_000_000} strong />
        <WonField id={`${fieldId}-loan`} label="대출 금액 (원)" value={loan} onChange={setLoan} max={1_000_000_000} step={10_000_000} />
        <div className="pt-0.5">
          <ToolAnswer label="당신의 LTV는" text={ltv === null ? null : `${ltv.toFixed(2)}%`} say={ltv === null ? undefined : `LTV ${ltv.toFixed(2)}%`} share={Math.min(1, (ltv ?? 0) / 100)}
            sub="넣은 금액의 비율 · 승인은 금융기관에서 확인" hint="주택 가격과 대출 금액을 넣으면 비율이 나옵니다" />
        </div>
      </div>
    </div>
  );
}
