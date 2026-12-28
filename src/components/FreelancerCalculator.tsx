// src/components/FreelancerCalculator.tsx

"use client";

import { useEffect, useState, useMemo } from "react";
import CurrencyInput from "./CurrencyInput";
import { CURRENT_FREELANCER_RATE, calculatePartTimeSalary } from "@/lib/freelancerCalculator";
import { dayInKorea } from "@/lib/simpleCalculators/dated";
import { CUT_FROM } from "@/lib/withholding";
import AnimatedNumber from "@/components/AnimatedNumber";
import Reels from "@/components/motion/Reels";
import PayRing from "@/components/pay/PayRing";
import { payColor, payGroups, type PayKey } from "@/lib/payParts";
import "./pay/looks.css";

/** 무엇을 떼나 — 프리랜서는 돈을 받는 해로 갈린다(2026년 3.3%, 2027년 1월 1일부터 2.2%) */
const CUTS = [
 { id: 33, label: "3.3% 2026년", say: "3.3% 2026년에 받는 프리랜서 대금" },
 { id: 22, label: "2.2% 2027년", say: "2.2% 2027년에 받는 프리랜서 대금" },
 { id: "part_time", label: "4대보험 알바", say: "4대보험 알바" },
] as const;

export default function FreelancerCalculator() {
 const [income, setIncome] = useState("3,000,000");
 const [cut, setCut] = useState<(typeof CUTS)[number]["id"]>(CURRENT_FREELANCER_RATE);
 // 해가 바뀌면 새로 게시하지 않아도 2.2% 가 먼저 골라진다
 useEffect(() => { if (dayInKorea(new Date()) >= CUT_FROM) setCut(22); }, []);

 const result = useMemo(() => {
 const amount = Number(income.replace(/,/g, ""));
 return cut === "part_time" ? calculatePartTimeSalary(amount, cut) : calculatePartTimeSalary(amount, "freelancer", cut);
 }, [income, cut]);

 // 공제 항목 — 0원인 것은 빼고(프리랜서는 소득세·지방소득세뿐이다)
 const lines: { name: string; value: number; color: PayKey }[] = ([
 { name: "소득세", value: result.incomeTax, color: "tax" },
 { name: "지방소득세", value: result.localTax, color: "tax" },
 { name: "국민연금", value: result.nationalPension, color: "pension" },
 { name: "건강보험", value: result.healthInsurance, color: "pension" },
 { name: "장기요양보험", value: result.longTermCare, color: "pension" },
 { name: "고용보험", value: result.employmentInsurance, color: "pension" },
 ] as const).filter((line) => line.value > 0);
 const groups = payGroups({ monthlyNet: result.netPay, pension: result.nationalPension, health: result.healthInsurance, longTermCare: result.longTermCare, employment: result.employmentInsurance, incomeTax: result.incomeTax, localTax: result.localTax }).filter((part) => part.value > 0);
 const gross = result.netPay + result.totalDeduction;

 return (
 <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
 {/* 소득 정보 입력 섹션 */}
 <div className="bg-card p-4 sm:p-6 rounded-xl border border-border">
 <h2 className="text-lg font-bold mb-4">소득 정보 입력</h2>
 <div role="group" aria-label="떼는 것" className="flex bg-secondary rounded-lg p-1 mb-4">
 {CUTS.map(({ id, label, say }) => (
 <button
 key={id}
 type="button"
 aria-pressed={cut === id}
 aria-label={say}
 onClick={() => setCut(id)}
 className={`relative flex-1 whitespace-nowrap px-1 py-2 rounded-md text-[13px] leading-5 font-semibold tabular-nums transition-all before:absolute before:-inset-y-1 before:inset-x-0 ${
 cut === id
 ? "bg-background shadow-sm text-primary"
 : "text-muted-foreground pay-secondary-60"
 }`}
 >
 {label}
 </button>
 ))}
 </div>
 <CurrencyInput
 label="월 소득 (세전)"
 value={income}
 onValueChange={setIncome}
 quickAmounts={[500000, 100000, 50000]}
 />
 </div>

 {/* 예상 실수령액 섹션 */}
 <div className="bg-card p-4 sm:p-6 rounded-xl shadow-lg border border-border">
 <h2 className="text-lg sm:text-xl font-bold mb-4">예상 실수령액</h2>
 <div className="text-center">
 <p className="text-3xl sm:text-4xl font-bold my-1 text-primary">
 <AnimatedNumber value={result.netPay} /> 원
 </p>
 <p className="font-semibold text-sm text-muted-foreground mt-2">
 총 공제액: -{" "}
 <AnimatedNumber value={result.totalDeduction} />{" "}
 원
 </p>
 </div>
 {/* 종전 막대 차트(높이 192px)의 자리 */}
 <div data-ms-live="" className="mt-4 flex h-48 items-center justify-center gap-4 sm:gap-8">
 <PayRing parts={groups} className="w-28 min-[360px]:w-36">
 <span className="text-xs font-medium text-muted-foreground">내 몫</span>
 <span className="flex items-baseline text-foreground"><Reels text={gross > 0 ? ((result.netPay / gross) * 100).toFixed(1) : "0"} className="text-xl font-black min-[360px]:text-2xl" /><span className="text-sm font-bold">%</span></span>
 </PayRing>
 <ul className="min-w-0 flex-1 space-y-1.5 sm:max-w-xs">
 {lines.map((line) => (
 <li key={line.name} className="flex items-center justify-between gap-2 whitespace-nowrap text-[13px] leading-5">
 <span className="flex items-center gap-1.5 text-muted-foreground"><i aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full" style={{ background: payColor(line.color) }} />{line.name}</span>
 <b className="font-semibold tabular-nums text-foreground"><AnimatedNumber value={line.value} suffix="원" /></b>
 </li>
 ))}
 </ul>
 </div>
 </div>
 </div>
 );
}