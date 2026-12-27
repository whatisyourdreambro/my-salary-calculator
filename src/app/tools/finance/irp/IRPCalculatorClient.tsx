"use client";

// 계산기 폼 + 결과만 담당하는 클라이언트 컴포넌트.
// 제목·FAQ·JSON-LD·가이드 본문은 서버 컴포넌트인 page.tsx가 보유한다 (이중 H1/FAQ 방지).
import { useId, useState, useMemo } from "react";
import { Info } from "lucide-react";
import { CalcResultAd } from "@/components/AdPlacement";
import AnswerHead from "@/components/calc/AnswerHead";
import WonField from "@/components/calc/WonField";
import Meter from "@/components/motion/Meter";
import { digits, grouped } from "@/lib/moneyWords";

export default function IRPCalculatorClient() {
 const fieldId = useId();
 const [salary, setSalary] = useState(50000000);
 const [irpAmount, setIrpAmount] = useState(9000000);
 const [pensionAmount, setPensionAmount] = useState(0);

 const result = useMemo(() => {
 const totalContrib = Math.min(irpAmount, 9000000) + Math.min(pensionAmount, 6000000);
 const deductibleBase = Math.min(totalContrib, 9000000);
 const rate = salary <= 55000000 ? 0.165 : 0.132;
 const taxCredit = Math.round(deductibleBase * rate);
 return { deductibleBase, taxCredit, rate };
 }, [salary, irpAmount, pensionAmount]);
 const left = 9000000 - result.deductibleBase;

 return (
 <div className="bg-white border border-canvas rounded-2xl p-5 shadow-sm sm:p-8">
 <div className="space-y-6">
 <div className="relative">
 <WonField id={`${fieldId}-salary`} label="연간 총급여 (원)" value={grouped(salary)} onChange={v => setSalary(digits(v))} max={150_000_000} step={1_000_000} describedBy={`${fieldId}-rate`} />
 <p id={`${fieldId}-rate`} className="absolute right-0 top-0 text-xs leading-5 text-muted-blue">
 {salary <= 55000000 ? "5,500만원 이하" : "5,500만원 초과"} · 공제율 <strong className="text-primary">{salary <= 55000000 ? "16.5%" : "13.2%"}</strong>
 </p>
 </div>
 {/* 이름이 두 줄이 되는 폭이 있어 칸의 아래끝을 맞춘다 */}
 <div className="grid grid-cols-2 items-end gap-3 sm:gap-4">
 <WonField id={`${fieldId}-irp`} label="IRP 공제 대상 납입액 (900만원 한도)" value={grouped(irpAmount)} onChange={v => setIrpAmount(Math.min(9000000, digits(v)))} max={9_000_000} step={100_000} tight strong />
 <WonField id={`${fieldId}-pension`} label="연금저축 공제 대상 납입액 (600만원 한도)" value={grouped(pensionAmount)} onChange={v => setPensionAmount(Math.min(6000000, digits(v)))} max={6_000_000} step={100_000} tight />
 </div>
 </div>

 {/* Result */}
 <div className="mt-5 overflow-hidden rounded-xl">
 <AnswerHead dense around={7.5} id="irp-credit" label="예상 세액공제액" live="세액공제" text={`${result.taxCredit.toLocaleString("ko-KR")}원`}
 sub={<>공제 대상 납입액: {result.deductibleBase.toLocaleString("ko-KR")}원 × {(result.rate * 100).toFixed(1)}%</>}>
 <Meter value={result.deductibleBase / 9000000} color="#fff" className="!mt-3 !h-2 !bg-white/25" />
 <p className="mt-1.5 text-[13px] font-bold text-white/90">{left > 0 ? `한도까지 ${(left / 10000).toLocaleString("ko-KR")}만원 — 다 채우면 ${Math.round(9000000 * result.rate).toLocaleString("ko-KR")}원` : "연 900만원 한도를 다 채웠습니다"}</p>
 </AnswerHead>
 </div>

 {/* 결과 직하 광고 */}
 <CalcResultAd />

 {/* 안내 */}
 <div className="mt-6 p-4 bg-canvas border border-canvas rounded-xl flex gap-3">
 <Info size={16} className="text-primary flex-shrink-0 mt-0.5" />
 <p className="text-xs text-muted-blue leading-relaxed">
 본 계산기는 참고용이며, 실제 환급액은 다른 공제 항목과 합산하여 결정됩니다. 정확한 세액은 국세청 홈택스에서 확인하세요.
 </p>
 </div>
 </div>
 );
}
