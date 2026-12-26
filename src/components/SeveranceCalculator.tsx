// src/components/SeveranceCalculator.tsx

"use client";

import { useState, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
 calculateSeverancePay,
 calculateDCseverance,
} from "@/lib/severanceCalculator";
import CurrencyInput from "./CurrencyInput";
import type { StoredFinancialData, StoredSeveranceData } from "@/app/types";
import { Save, RotateCcw, ChevronDown } from "lucide-react";
import AnimatedNumber from "@/components/AnimatedNumber";
import { SplitBar } from "@/components/motion/Meter";
import NumberInput from "@/components/NumberInput";

const parseNumber = (str: string) => Number(str.replace(/,/g, ""));

const toInputDateString = (date: Date): string => {
 const year = date.getFullYear();
 const month = (date.getMonth() + 1).toString().padStart(2, "0");
 const day = date.getDate().toString().padStart(2, "0");
 return `${year}-${month}-${day}`;
};

const Accordion = ({
 title,
 children,
}: {
 title: string;
 children: React.ReactNode;
}) => {
 const [isOpen, setIsOpen] = useState(false);
 return (
 <div className="border border-border rounded-lg overflow-hidden">
 {/* 접근성 표준 패턴: 헤딩이 버튼을 감싸야 함 (button 안 heading 금지) */}
 <h3 className="font-semibold">
 <button
 type="button"
 onClick={() => setIsOpen(!isOpen)}
 aria-expanded={isOpen}
 className="w-full flex justify-between items-center p-4 bg-card hover:bg-secondary/50 transition-colors font-semibold"
 >
 <span>{title}</span>
 <ChevronDown
 aria-hidden="true"
 className={`transform transition-transform duration-200 ${ isOpen ? "rotate-180" : "rotate-0" }`}
 />
 </button>
 </h3>
 {isOpen && <div className="p-4 space-y-4 bg-card border-t border-border">{children}</div>}
 </div>
 );
};

export default function SeveranceCalculator() {
 const [pensionType, setPensionType] = useState<"severance" | "db" | "dc">(
 "severance"
 );
 const router = useRouter();

 const today = useMemo(() => new Date(), []);
 const oneYearAgo = useMemo(() => {
 const date = new Date();
 date.setFullYear(date.getFullYear() - 1);
 return date;
 }, []);

 const [startDate, setStartDate] = useState<string>(
 toInputDateString(oneYearAgo)
 );
 const [endDate, setEndDate] = useState<string>(toInputDateString(today));

 const [salaries, setSalaries] = useState(["", "", ""]);
 // 석 달 급여가 같은 사람이 많다 — 첫 칸에 적으면 손대지 않은 칸도 같은 금액으로 채운다(각 칸에서 고치면 그 칸은 따로 간다)
 const [own, setOwn] = useState([true, false, false]);
 const [annualBonus, setAnnualBonus] = useState("");
 const [annualLeavePay, setAnnualLeavePay] = useState("");

 // DC형 계산을 위한 상태
 const [annualSalaryForDC, setAnnualSalaryForDC] = useState("");
 const [dcReturnRate, setDcReturnRate] = useState("5");

 const getTotalDays = (start: string, end: string) => {
 if (!start || !end) return 0;
 const startDate = new Date(start);
 const endDate = new Date(end);
 if (isNaN(startDate.getTime()) || isNaN(endDate.getTime()) || endDate < startDate) return 0;
 return (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24) + 1;
 };

 const result = useMemo(() => {
 const numericSalaries = salaries.map((s) => parseNumber(s));
 return calculateSeverancePay(
 startDate,
 endDate,
 numericSalaries,
 parseNumber(annualBonus),
 parseNumber(annualLeavePay)
 );
 }, [startDate, endDate, salaries, annualBonus, annualLeavePay]);

 const dcResult = useMemo(() => {
 const totalDays = getTotalDays(startDate, endDate);
 return calculateDCseverance(
 parseNumber(annualSalaryForDC),
 totalDays,
 parseNumber(dcReturnRate)
 );
 }, [startDate, endDate, annualSalaryForDC, dcReturnRate]);

 const handleSalaryChange = (index: number, value: string) => {
 if (index > 0) setOwn(own.map((mine, i) => mine || i === index));
 setSalaries(salaries.map((salary, i) => (i === index || (index === 0 && !own[i]) ? value : salary)));
 };
 /** 퇴사일에서 거꾸로 센 입사일 — 처음 값(1년 전 같은 날)과 같은 방식 */
 const setTenure = (years: number) => {
 const [year, ...monthDay] = (endDate || toInputDateString(today)).split("-");
 setStartDate([Number(year) - years, ...monthDay].join("-").replace(/02-29$/, "02-28"));
 };

 const workedYears = result.yearsOfService.months === 0 ? result.yearsOfService.years : 0;

 const handleReset = useCallback(() => {
 setStartDate(toInputDateString(oneYearAgo));
 setEndDate(toInputDateString(today));
 setSalaries(["", "", ""]);
 setOwn([true, false, false]);
 setAnnualBonus("");
 setAnnualLeavePay("");
 setAnnualSalaryForDC("");
 setDcReturnRate("5");
 }, [oneYearAgo, today]);

 const handleSaveData = () => {
 if (result.estimatedSeverancePay <= 0 && pensionType !== "dc") {
 alert("퇴직금이 계산되지 않았습니다. 1년 이상 근무한 기간과 최근 3개월 급여를 입력해 주세요.");
 return;
 }
 if (pensionType === "dc") {
 alert("DC형 퇴직연금 정보는 대시보드에 저장되지 않습니다.");
 return;
 }
 try {
 const existingDataJSON = localStorage.getItem("moneysalary-financial-data");
 const existingData: StoredFinancialData = existingDataJSON ? JSON.parse(existingDataJSON) : { lastUpdated: new Date().toISOString() };
 const severanceDataToStore: StoredSeveranceData = { estimatedSeverancePay: result.estimatedSeverancePay };
 const updatedData: StoredFinancialData = { ...existingData, severance: severanceDataToStore, lastUpdated: new Date().toISOString() };
 localStorage.setItem("moneysalary-financial-data", JSON.stringify(updatedData));
 alert("예상 퇴직금 정보가 대시보드에 저장되었습니다!");
 router.push("/dashboard");
 } catch (error) {
 console.error("Failed to save data to localStorage:", error);
 alert("데이터 저장에 실패했습니다.");
 }
 };

 // 날짜를 고르기 번거로운 사람을 위해: 몇 년 다녔는지만 누르면 입사일이 맞춰진다. 제목 줄 안이라 높이는 그대로다
 const tenureHead = (
 <div className="mb-4 flex items-center justify-between gap-2">
 <h2 className="whitespace-nowrap text-lg sm:text-xl font-bold">근무 정보</h2>
 <div role="group" aria-label="근무 기간 빠른 선택" className="-my-2 flex gap-1">
 {[1, 3, 5, 10].map((years) => (
 <button key={years} type="button" aria-pressed={workedYears === years} onClick={() => setTenure(years)}
 className="min-h-11 min-w-11 rounded-lg px-2 text-[13px] font-bold text-link hover:bg-secondary aria-pressed:bg-accent sm:px-3">
 {years}년
 </button>
 ))}
 </div>
 </div>
 );

 const inputStyle = "w-full mt-2 p-3 bg-secondary/50 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition";

 return (
 <div className="w-full max-w-5xl mx-auto">
 <div className="mb-6 bg-secondary p-1 rounded-xl grid grid-cols-3 gap-1">
 {[
 { id: "severance", label: "퇴직금" },
 { id: "db", label: "DB형" },
 { id: "dc", label: "DC형" },
 ].map((item) => (
 <button
 key={item.id}
 type="button"
 aria-pressed={pensionType === item.id}
 onClick={() => setPensionType(item.id as "severance" | "db" | "dc")}
 className={`min-h-11 w-full text-sm font-bold rounded-lg transition-colors ${
 pensionType === item.id
 ? "bg-card text-primary shadow"
 : "text-muted-foreground hover:bg-secondary/50"
 }`}
 >
 {item.label}
 </button>
 ))}
 </div>
 <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
 <div className="lg:col-span-3 space-y-6">
 {pensionType === "severance" || pensionType === "db" ? (
 <>
 <div className="bg-card p-4 sm:p-6 rounded-xl border border-border">
 {tenureHead}
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 <div>
 <label htmlFor="startDate" className="text-sm font-medium text-muted-foreground">입사일</label>
 <input type="date" id="startDate" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={inputStyle} />
 </div>
 <div>
 <label htmlFor="endDate" className="text-sm font-medium text-muted-foreground">퇴사일 (마지막 근무일)</label>
 <input type="date" id="endDate" value={endDate} onChange={(e) => setEndDate(e.target.value)} className={inputStyle} />
 </div>
 </div>
 </div>

 <div className="bg-card p-4 sm:p-6 rounded-xl border border-border">
 <h2 className="text-lg sm:text-xl font-bold mb-4">급여 정보 (퇴사일 이전 3개월)</h2>
 <div className="space-y-4">
 {[2, 1, 0].map((i) => (
 <CurrencyInput
 key={i}
 label={`퇴사 ${i + 1}개월 전 급여`}
 value={salaries[2 - i]}
 onValueChange={(v) => handleSalaryChange(2 - i, v)}
 quickAmounts={[1000000, 100000]}
 note={i < 2 && !own[2 - i] && salaries[2 - i] ? "위와 같게" : undefined}
 />
 ))}
 </div>
 </div>

 <Accordion title="상여금, 연차수당 등 추가 입력 (선택)">
 <div className="space-y-4">
 <CurrencyInput
 label="연간 상여금 총액"
 value={annualBonus}
 onValueChange={setAnnualBonus}
 quickAmounts={[1000000, 500000]}
 />
 <CurrencyInput
 label="미사용 연차수당"
 value={annualLeavePay}
 onValueChange={setAnnualLeavePay}
 quickAmounts={[500000, 100000]}
 />
 </div>
 </Accordion>
 </>
 ) : (
 <>
 <div className="bg-card p-4 sm:p-6 rounded-xl border border-border">
 {tenureHead}
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 <div>
 <label htmlFor="startDate" className="text-sm font-medium text-muted-foreground">입사일</label>
 <input type="date" id="startDate" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={inputStyle} />
 </div>
 <div>
 <label htmlFor="endDate" className="text-sm font-medium text-muted-foreground">퇴사일 (마지막 근무일)</label>
 <input type="date" id="endDate" value={endDate} onChange={(e) => setEndDate(e.target.value)} className={inputStyle} />
 </div>
 </div>
 </div>
 <div className="bg-card p-4 sm:p-6 rounded-xl border border-border">
 <h2 className="text-lg sm:text-xl font-bold mb-4">급여 정보</h2>
 <div className="space-y-4">
 <CurrencyInput
 label="연간 총 급여"
 value={annualSalaryForDC}
 onValueChange={setAnnualSalaryForDC}
 quickAmounts={[10000000, 1000000]}
 />
 <div>
 <label htmlFor="dcReturnRate" className="text-sm font-medium text-muted-foreground">연평균 예상 투자수익률 (%)</label>
 <NumberInput type="number" inputMode="numeric" id="dcReturnRate" value={dcReturnRate} onChange={(e) => setDcReturnRate(e.target.value)} className={inputStyle} placeholder="예: 5" />
 </div>
 </div>
 </div>
 </>
 )}
 </div>

 <div className="lg:col-span-2 space-y-6">
 <div className="sticky top-24 bg-card p-4 sm:p-6 rounded-2xl shadow-lg border border-border">
 {pensionType === "dc" ? (
 <>
 <h2 className="text-xl sm:text-2xl font-bold text-center mb-4">💰 예상 DC형 적립금</h2>
 <div className="bg-secondary p-4 rounded-lg text-center mb-4">
 <p className="text-sm font-semibold text-muted-foreground">총 재직일수</p>
 <p className="text-lg sm:text-xl font-bold"><AnimatedNumber value={getTotalDays(startDate, endDate)} /> 일</p>
 </div>
 <div className="mt-4 pt-4 border-t-2 border-dashed border-border">
 <div className="flex justify-between items-center">
 <span className="text-base sm:text-lg font-bold">예상 적립금</span>
 <p className="text-3xl sm:text-4xl font-bold text-primary"><AnimatedNumber value={dcResult.estimatedDCseverance} /> 원</p>
 </div>
 </div>
 <div className="mt-2 text-xs text-center text-muted-foreground">* DC형은 개인의 투자 수익에 따라 결과가 달라지며, 세금은 연금 수령 시점에 별도 부과됩니다.</div>
 </>
 ) : (
 <>
 <h2 className="text-xl sm:text-2xl font-bold text-center mb-4">💰 예상 퇴직금 결과</h2>
 <div className="bg-secondary p-4 rounded-lg text-center mb-4">
 <p className="text-sm font-semibold text-muted-foreground">총 재직일수</p>
 <p className="text-lg sm:text-xl font-bold"><AnimatedNumber value={result.totalDaysOfEmployment} /> 일 ({result.yearsOfService.years}년 {result.yearsOfService.months}개월)</p>
 </div>
 <div className="space-y-3">
 <div className="flex justify-between items-baseline">
 <span className="font-semibold text-muted-foreground">세전 퇴직금</span>
 <p className="text-xl sm:text-2xl font-bold text-foreground"><AnimatedNumber value={result.estimatedSeverancePay} /> 원</p>
 </div>
 <div className="flex justify-between items-baseline">
 <span className="font-semibold text-destructive">퇴직 소득세</span>
 <p className="text-xl sm:text-2xl font-bold text-destructive">- <AnimatedNumber value={result.incomeTax + result.localTax} /> 원</p>
 </div>
 </div>
 {/* 받는 돈과 세금 — 종전 점선 자리(위아래 16px + 2px) */}
 <SplitBar pour className="my-3 h-2.5" parts={[{ label: "세후", value: result.netSeverancePay, color: "var(--pay-net)" }, { label: "세금", value: result.incomeTax + result.localTax, color: "var(--pay-tax)" }]} />
 <div>
 <div className="flex justify-between items-center">
 <span className="text-lg font-bold">세후 실수령액</span>
 <p className="text-3xl sm:text-4xl font-bold text-primary"><AnimatedNumber value={result.netSeverancePay} /> 원</p>
 </div>
 </div>
 <div className="mt-6">
 <Accordion title="세금 계산 과정 & IRP 혜택 보기">
 <div className="text-xs space-y-2 text-muted-foreground">
 <div className="flex justify-between"><span>과세대상 퇴직금:</span><span className="tabular-nums">{result.details?.retirementIncome.toLocaleString('ko-KR')}원</span></div>
 <div className="flex justify-between"><span>└ 근속연수공제:</span><span className="tabular-nums">-{result.details?.serviceYearDeduction.toLocaleString('ko-KR')}원</span></div>
 <div className="flex justify-between"><span>환산급여:</span><span className="tabular-nums">{result.details?.convertedSalary.toLocaleString('ko-KR')}원</span></div>
 <div className="flex justify-between"><span>└ 환산급여공제:</span><span className="tabular-nums">-{result.details?.convertedSalaryDeduction.toLocaleString('ko-KR')}원</span></div>
 <div className="flex justify-between font-bold"><span>과세표준:</span><span className="tabular-nums">{result.details?.taxBase.toLocaleString('ko-KR')}원</span></div>
 <div className="flex justify-between"><span>산출세액:</span><span className="tabular-nums">{result.details?.calculatedTax.toLocaleString('ko-KR')}원</span></div>
 </div>
 <div className="mt-4 pt-4 border-t border-dashed border-border">
 {/* 소득세법 제129조 제1항 제5호의3(2026-01-01 시행): 실제 수령연차 10년 이하 70%, 20년 이하 60%, 20년 초과 50% 부과 */}
 <h4 className="font-bold text-sm mb-2 text-center text-foreground">💡 IRP 계좌로 이전 시 혜택</h4>
 <p className="text-xs text-center text-muted-foreground mb-2">퇴직금을 IRP로 옮겨 연금으로 받으면 퇴직소득세가 10년 차까지 30%, 11~20년 차는 40%, 21년 차부터는 50% 줄어듭니다.</p>
 <div className="p-3 bg-primary/10 rounded-lg text-center">
 <p className="text-sm font-semibold">30% 감면 때 예상 세금</p>
 <p className="text-lg font-bold text-primary"><AnimatedNumber value={(result.incomeTax + result.localTax) * 0.7} /> 원</p>
 </div>
 </div>
 </Accordion>
 </div>
 </>
 )}
 <div className="mt-6 grid grid-cols-2 gap-2">
 <button onClick={handleReset} className="w-full py-3 bg-secondary text-secondary-foreground font-semibold rounded-lg flex items-center justify-center gap-2 hover:bg-secondary/80 transition-colors">
 <RotateCcw size={16} /> 초기화
 </button>
 <button onClick={handleSaveData} className="w-full py-3 bg-primary text-primary-foreground font-bold rounded-lg flex items-center justify-center gap-2 hover:brightness-95 transition-all disabled:opacity-50" disabled={pensionType === "dc"}>
 <Save size={16} /> 대시보드 저장
 </button>
 </div>
 </div>
 </div>
 </div>
 </div>
 );
}