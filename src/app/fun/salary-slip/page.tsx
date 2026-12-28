"use client";

import { useState, useEffect, type CSSProperties } from "react";
import Link from "@/components/AppLink";
import { Receipt, Printer, RefreshCw, Calculator } from "lucide-react";
import { calculateNetSalary } from "@/lib/calculator";
import KeepPlace from "@/components/play/KeepPlace";
import styles from "@/components/play/play.module.css";
import ResultSharePanel from "@/components/ResultSharePanel";
import { InArticleAd } from "@/components/AdPlacement";
import NumberInput from "@/components/NumberInput";
import "./salary-slip.css";

export default function SalarySlipPage() {
 const [salaryInput, setSalaryInput] = useState("60,000,000");
 const [companyName, setCompanyName] = useState("");
 const [userName, setUserName] = useState("");
 const [employeeId, setEmployeeId] = useState("");
 const [department, setDepartment] = useState("");
 const [date, setDate] = useState("");
 const [isPrinting, setIsPrinting] = useState(false);
 const [showOfficial, setShowOfficial] = useState(false);

 useEffect(() => {
 setDate(new Date().toLocaleDateString('ko-KR'));
 }, []);

 const salary = Number(salaryInput.replace(/[^0-9]/g, ""));
 const receiptData = calculateNetSalary(salary, 0, 1, 0, {
 isSmeYouth: false,
 disabledDependents: 0,
 seniorDependents: 0
 });
 const handlePrint = () => {
 if (salary > 0) {
 setIsPrinting(true);
 setTimeout(() => {
 // 명세서가 나오는 자리로 — 입력 칸을 보던 화면에 아래 광고가 올라와 있지 않게 바꾸기 전에 간다
 window.scrollTo({ top: 0, behavior: "instant" });
 setShowOfficial(true);
 setIsPrinting(false);
 }, 700);
 }
 };

 const handleReset = () => {
 setShowOfficial(false);
 setSalaryInput("");
 setCompanyName("");
 setUserName("");
 setEmployeeId("");
 setDepartment("");
 };

 const monthly = Math.round(salary / 12);
 // monthlyNet은 이미 월 단위 값 — 폴백(salary*0.75)만 연봉이므로 /12 적용
 const netMonthly = Math.round(receiptData.monthlyNet || (salary * 0.75) / 12);
 // 진짜 명세서처럼 항목마다 — 건강보험과 장기요양, 소득세와 지방소득세는 한 줄로 묶는다
 const deductions = [
 ["국민연금", receiptData.pension],
 ["건강보험·장기요양", receiptData.health + receiptData.longTermCare],
 ["고용보험", receiptData.employment],
 ["소득세·지방소득세", receiptData.incomeTax + receiptData.localTax],
 ] as const;

 return (
 <main className="w-full min-h-screen bg-canvas pt-28 px-4 pb-20 font-sans">
 {/* Hero */}
 <div className="text-center mb-10 max-w-2xl mx-auto">
 <div className="inline-flex items-center justify-center w-16 h-16 rounded-[20px] bg-electric-10 border slip-electric-50 mb-5">
 <Receipt className="w-8 h-8 text-electric" />
 </div>
 <h1 className="text-4xl font-black tracking-tight text-navy mb-3">
 가상 <span className="text-electric">급여명세서</span>
 </h1>
 <p className="text-lg text-faint-blue font-medium">
 연봉을 입력하면 실제 급여명세서 형태로 계산해드립니다.
 </p>
 </div>

 <div className="max-w-2xl mx-auto space-y-6">
 {/* Input Card */}
 {!showOfficial ? (
 <div key="input" className="duotone-card p-8 space-y-5">
 <h2 className="text-xl font-black text-navy mb-2">
 정보 입력
 </h2>

 <div className="space-y-2">
 <label htmlFor="salary-slip-salary" className="text-sm font-bold text-faint-blue">연봉 (세전)</label>
 <NumberInput
 id="salary-slip-salary"
 manwonTo={1_000_000_000}
 type="text"
 value={salaryInput}
 onChange={(e) => {
 const num = e.target.value.replace(/[^0-9]/g, "");
 setSalaryInput(num ? Number(num).toLocaleString('ko-KR') : "");
 }}
 maxLength={12}
 readOnly={isPrinting} // 만드는 사이에 지우면 0원 명세서가 나온다
 className="toss-input"
 placeholder="60,000,000"
 />
 </div>

 <div className="grid grid-cols-2 gap-4">
 <div className="space-y-2">
 <label htmlFor="salary-slip-company" className="text-sm font-bold text-faint-blue">회사명 (선택)</label>
 <input id="salary-slip-company" type="text" value={companyName} onChange={(e) => setCompanyName(e.target.value)} className="toss-input text-base py-3" placeholder="(주)머니샐러리" />
 </div>
 <div className="space-y-2">
 <label htmlFor="salary-slip-name" className="text-sm font-bold text-faint-blue">성명 (선택)</label>
 <input id="salary-slip-name" type="text" value={userName} onChange={(e) => setUserName(e.target.value)} className="toss-input text-base py-3" placeholder="홍길동" />
 </div>
 <div className="space-y-2">
 <label htmlFor="salary-slip-employee" className="text-sm font-bold text-faint-blue">사번 (선택)</label>
 <input id="salary-slip-employee" type="text" value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} className="toss-input text-base py-3" placeholder="2024001" />
 </div>
 <div className="space-y-2">
 <label htmlFor="salary-slip-department" className="text-sm font-bold text-faint-blue">부서 (선택)</label>
 <input id="salary-slip-department" type="text" value={department} onChange={(e) => setDepartment(e.target.value)} className="toss-input text-base py-3" placeholder="개발팀" />
 </div>
 </div>

 <button
 onClick={handlePrint}
 disabled={salary === 0 || isPrinting}
 className="toss-button-primary disabled:opacity-50 disabled:cursor-not-allowed"
 >
 {isPrinting ? (
 <>
 <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
 생성 중...
 </>
 ) : (
 <>
 <Printer className="w-5 h-5" />
 급여명세서 생성하기
 </>
 )}
 </button>
 </div>
 ) : (
 // 안에 광고가 있어 이 상자에는 등장 움직임을 두지 않는다 (BRAND-15) — 명세서만 프린터에서 나오듯 내려온다
 <div key="result">
 <KeepPlace on />
 {/* Official Receipt */}
 <div className={`bg-white border-2 border-canvas rounded-2xl overflow-hidden shadow-xl ${styles.print}`}>
 {/* Header */}
 <div className="flex items-baseline justify-between bg-primary px-6 py-4 text-white">
 <h2 className="text-2xl font-black">급여명세서</h2>
 <p className="text-sm text-white/85">{date}</p>
 </div>

 {/* Info */}
 <div className="grid grid-cols-2 gap-x-4 gap-y-2 border-b border-canvas px-6 py-4">
 <div><p className="text-xs text-faint-blue font-bold">회사명</p><p className="font-bold text-navy">{companyName || "(주)머니샐러리"}</p></div>
 <div><p className="text-xs text-faint-blue font-bold">성명</p><p className="font-bold text-navy">{userName || "홍길동"}</p></div>
 <div><p className="text-xs text-faint-blue font-bold">사번</p><p className="font-bold text-navy">{employeeId || "2024001"}</p></div>
 <div><p className="text-xs text-faint-blue font-bold">부서</p><p className="font-bold text-navy">{department || "개발팀"}</p></div>
 </div>

 {/* Amounts */}
 <div className="px-6 py-4">
 <p className="flex justify-between font-bold text-navy"><span>기본급 (세전)</span><span className="tabular-nums">{monthly.toLocaleString('ko-KR')}원</span></p>
 <dl className="mt-2 border-y border-canvas py-2 text-sm text-muted-blue">
 {deductions.map(([name, amount], i) => (
 <div key={name} className={`flex justify-between leading-6 ${styles.line1}`} style={{ "--i": i } as CSSProperties}><dt>{name}</dt><dd className="tabular-nums">-{Math.round(amount).toLocaleString('ko-KR')}원</dd></div>
 ))}
 </dl>
 <p className="mt-2 flex justify-between text-sm font-bold text-primary"><span>총 공제액</span><span className="tabular-nums">-{(monthly - netMonthly).toLocaleString('ko-KR')}원</span></p>
 <p className="mt-1 flex items-baseline justify-between"><span className="text-xl font-black text-navy">실수령액</span><span className="text-2xl font-black tabular-nums text-electric">{netMonthly.toLocaleString('ko-KR')}원</span></p>
 </div>

 <div className="px-4 py-2.5 bg-canvas text-center text-xs text-faint-blue border-t border-canvas">
 이 명세서는 MoneySalary에서 자동 생성된 가상 문서입니다.
 </div>
 </div>

 {/* 결과 인접 광고 */}
 <div className="mt-4">
 <InArticleAd />
 </div>

 {/* mt-8: 위 결과 인접 광고 아래 32px(2026-10-05 운영자 승인 #5, 광고 아래만) */}
 <div className="mt-8">
 <button onClick={handleReset} className="toss-button-secondary w-full"><RefreshCw size={18} /> 다시 만들기</button>
 </div>

 <div className="flex flex-col items-center gap-2 mt-4">
 <p className="text-sm font-bold text-faint-blue">공유하기</p>
 <ResultSharePanel resultKey={JSON.stringify([salaryInput, companyName, userName, employeeId, department, date])} title={`연봉 ${salaryInput}원의 가상 급여명세서를 만들어봤어요!`} />
 </div>

 {/* 다음 행동 유도: 실제 실수령액 계산기 */}
 <Link
 href="/"
 className="mt-4 w-full py-4 rounded-xl bg-electric text-white font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
 >
 <Calculator size={18} /> 내 진짜 연봉 실수령액 계산하기
 </Link>
 </div>
 )}
 </div>
 </main>
 );
}