"use client";

import { useMemo, useState } from "react";
import { PiggyBank } from "lucide-react";
import SegmentedControl from "@/components/ui/SegmentedControl";
import NumberInput from "@/components/NumberInput";
import AnimatedNumber from "@/components/AnimatedNumber";
import { fill } from "@/components/motion/Meter";

type SavingsType = "deposit" | "savings"; // 예금(Lump sum) vs 적금(Monthly)
type TaxType = "normal" | "preferential" | "none"; // 일반(15.4), 우대(9.5), 비과세(0)
const TAX_PERCENT: Record<TaxType, number> = { normal: 15.4, preferential: 9.5, none: 0 };

interface DepositResults {
 principal: number;
 interest: number;
 taxAmount: number;
 afterTaxInterest: number;
 total: number;
}

export default function DepositCalculator() {
 const [type, setType] = useState<SavingsType>("deposit");
 const [amount, setAmount] = useState(10000000); // Principal or Monthly
 const [rate, setRate] = useState(3.5);
 const [term, setTerm] = useState(12); // Months
 const [taxType, setTaxType] = useState<TaxType>("normal");
 const validInputs = Number.isFinite(amount) && amount >= 0 && Number.isFinite(rate) && rate >= 0 && Number.isInteger(term) && term >= 1 && term <= 600;

 // 렌더 중에 계산한다 — 첫 HTML 부터 결과가 보이고, 계산 뒤 다시 그리지 않는다
 const { results, calculationFailed } = useMemo<{ results: DepositResults | null; calculationFailed: boolean }>(() => {
 if (!validInputs) return { results: null, calculationFailed: false };
 let principal = 0;
 let interest = 0;

 if (type === "deposit") {
 // 예금 (거치식)
 principal = amount;
 interest = principal * (rate / 100) * (term / 12);
 } else {
 // 적금 (적립식) - 단리 가정 (월복리는 복잡해서 일단 단리로)
 // Formula: Monthly * Months + Monthly * Rate * (Months + 1) * Months / 24
 principal = amount * term;
 interest = amount * (rate / 100) * (term + 1) * term / 24;
 }

 const taxAmount = interest * TAX_PERCENT[taxType] / 100;
 const afterTaxInterest = interest - taxAmount;
 const total = principal + afterTaxInterest;

 if (![principal, interest, taxAmount, afterTaxInterest, total].every(Number.isFinite)) return { results: null, calculationFailed: true };
 return { calculationFailed: false, results: {
 principal: Math.round(principal),
 interest: Math.round(interest),
 taxAmount: Math.round(taxAmount),
 afterTaxInterest: Math.round(afterTaxInterest),
 total: Math.round(total),
 } };
 }, [type, amount, rate, term, taxType, validInputs]);

 const gross = results ? results.principal + results.interest || 1 : 1;

 const formatMoney = (val: number) => `₩${Math.round(val).toLocaleString("ko-KR")}`;

 return (
 <div className="w-full max-w-4xl mx-auto space-y-8">
 <div className="grid grid-cols-1 gap-6">
 {/* Inputs */}
 <section
 className="ms-panel"
 >
 <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
 <PiggyBank className="w-5 h-5 text-primary" />
 저축 조건 설정
 </h2>
 <p className="mb-6 text-sm leading-6 text-muted-foreground">금액은 원 단위이며 고정 금리·단리로 계산합니다. 적금은 매달 같은 금액을 납입하는 예시로, 실제 납입일과 금융기관의 계산 방식에 따라 달라질 수 있습니다.</p>

 <div className="space-y-6">
 <SegmentedControl label="저축 방식" value={type} onChange={setType} options={[
 { value: "deposit", label: "예금 · 목돈 예치" },
 { value: "savings", label: "적금 · 매월 납입" },
 ]} />

 <div>
 <label htmlFor="deposit-amount" className="block text-sm font-medium text-muted-foreground mb-2">
 {type === "deposit" ? "예치 금액" : "월 납입 금액"}
 </label>
 <div className="relative">
 <NumberInput
 id="deposit-amount"
 aria-invalid={!Number.isFinite(amount) || amount < 0}
 aria-describedby={!validInputs || calculationFailed ? "deposit-input-error" : undefined}
 type="number"
 inputMode="numeric"
 min="0"
 value={amount}
 onChange={(e) => setAmount(Number(e.target.value))}
 className="ms-field w-full tabular-nums"
 />
 </div>
 </div>

 <div>
 <label htmlFor="deposit-rate" className="block text-sm font-medium text-muted-foreground mb-2">
 연 이자율 (%)
 </label>
 <div className="relative">
 <NumberInput
 id="deposit-rate"
 aria-invalid={!Number.isFinite(rate) || rate < 0}
 aria-describedby={!validInputs || calculationFailed ? "deposit-input-error" : undefined}
 type="number"
 inputMode="decimal"
 step="0.1"
 min="0"
 value={rate}
 onChange={(e) => setRate(Number(e.target.value))}
 className="ms-field w-full tabular-nums"
 />
 </div>
 </div>

 <div>
 <label htmlFor="deposit-term" className="block text-sm font-medium text-muted-foreground mb-2">
 저축 기간 (개월)
 </label>
 <div className="relative">
 <NumberInput
 id="deposit-term"
 aria-invalid={!Number.isInteger(term) || term < 1 || term > 600}
 aria-describedby={!validInputs || calculationFailed ? "deposit-input-error" : undefined}
 type="number"
 inputMode="numeric"
 min="1"
 max="600"
 value={term}
 onChange={(e) => setTerm(Number(e.target.value))}
 className="ms-field w-full tabular-nums"
 />
 </div>
 </div>

 <SegmentedControl label="과세 구분" value={taxType} onChange={setTaxType} options={[
 { value: "normal", label: "일반 15.4%" },
 { value: "preferential", label: "세금우대 9.5%" },
 { value: "none", label: "비과세 0%" },
 ]} description="세율은 비교용 선택값입니다. 실제 세금우대·비과세 적용 여부는 가입 상품과 자격을 확인하세요." />
 {(!validInputs || calculationFailed) && <p id="deposit-input-error" role="status" data-ms-enter="shake" className="ms-status-error rounded-lg p-3 text-sm">{calculationFailed ? "입력한 금액·금리·기간의 조합이 계산 가능한 수치 범위를 넘었습니다. 값을 줄여 주세요." : "금액과 금리는 0 이상, 기간은 1~600개월의 정수로 입력해 주세요."}</p>}
 </div>
 </section>

 {/* Summary */}
 <p role="status" aria-live="polite" aria-atomic="true" className="sr-only" data-calculation-announcement="deposit">{validInputs && results ? `만기 수령액 (세후): ${formatMoney(results.total)}.` : ""}</p>
 <section
 className="ms-panel flex flex-col justify-center"
 data-calculation-result="deposit"
 >
 <div className="text-center">
 <h3 className="text-muted-foreground font-medium">만기 수령액 (세후)</h3>
 <div className="text-3xl sm:text-4xl font-black text-foreground mt-2 tracking-tight tabular-nums break-words">
 {results ? <AnimatedNumber value={results.total} format={formatMoney} /> : "-"}
 </div>
 </div>
 {/* 세전 만기 금액 가운데 원금 · 받는 이자 · 세금(맨 아래 겹). SplitBar 대신 겹쳐 그린다(스크립트 한도) */}
 <span aria-hidden="true" className="ms-meter mb-2.5 mt-3 h-2.5" style={{ background: "var(--pay-tax)" }}>
 <span className="ms-fill absolute inset-0" style={fill(results ? results.total / gross : 1, { background: "var(--pay-pension)" })} />
 <span className="ms-fill relative" data-ms-bar="" style={fill(results ? results.principal / gross : 1, { background: "var(--pay-net)" })} />
 </span>

 <div className="space-y-4">
 {([
 ["원금 합계", "net", results?.principal, "", "text-foreground"],
 ["세전 이자", "pension", results?.interest, "+", "text-foreground"],
 [`이자 과세 (${TAX_PERCENT[taxType]}%)`, "tax", results?.taxAmount, "-", "text-link"],
 ] as const).map(([label, color, value, sign, ink]) => (
 <div key={color} className="flex justify-between items-center gap-2 p-3 bg-secondary/50 rounded-xl border border-border min-w-0">
 <span className="flex items-center gap-2 text-muted-foreground"><i aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full max-[359px]:hidden" style={{ background: `var(--pay-${color})` }} />{label}</span>
 <span className={`font-bold tabular-nums break-words ${ink}`}>{value === undefined ? "-" : <AnimatedNumber value={value} format={formatMoney} prefix={sign} />}</span>
 </div>
 ))}
 </div>
 </section>
 </div>
 </div>
 );
}
