"use client";

import { useState, useEffect } from "react";
import Link from "@/components/AppLink";
import { motion, AnimatePresence } from "framer-motion";
import { Receipt, Printer, RefreshCw, Calculator } from "lucide-react";
import { calculateNetSalary } from "@/lib/calculator";
import ResultSharePanel from "@/components/ResultSharePanel";
import { InArticleAd } from "@/components/AdPlacement";
import NumberInput from "@/components/NumberInput";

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
 setShowOfficial(true);
 setIsPrinting(false);
 }, 2000);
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

 return (
 <main className="w-full min-h-screen bg-canvas pt-28 px-4 pb-20 font-sans">
 {/* Hero */}
 <div className="text-center mb-10 max-w-2xl mx-auto">
 <div className="inline-flex items-center justify-center w-16 h-16 rounded-[20px] bg-electric-10 border border-electric/50 mb-5">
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
 <AnimatePresence mode="wait" initial={false}>
 {!showOfficial ? (
 <motion.div
 key="input"
 initial={{ opacity: 0, y: 20 }}
 animate={{ opacity: 1, y: 0 }}
 exit={{ opacity: 0, y: -20 }}
 className="duotone-card p-8 space-y-5"
 >
 <h2 className="text-xl font-black text-navy mb-2">
 정보 입력
 </h2>

 <div className="space-y-2">
 <label htmlFor="salary-slip-salary" className="text-sm font-bold text-faint-blue">연봉 (세전)</label>
 <NumberInput
 id="salary-slip-salary"
 type="text"
 value={salaryInput}
 onChange={(e) => {
 const num = e.target.value.replace(/[^0-9]/g, "");
 setSalaryInput(num ? Number(num).toLocaleString('ko-KR') : "");
 }}
 maxLength={12}
 readOnly={isPrinting} // 만드는 2초 사이에 지우면 0원 명세서가 나온다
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
 </motion.div>
 ) : (
 <motion.div
 key="result"
 initial={false} // 안에 광고가 있어 투명·축소로 시작하지 않는다 (BRAND-15)
 animate={{ opacity: 1, scale: 1 }}
 >
 {/* Official Receipt */}
 <div className="bg-white border-2 border-canvas rounded-2xl overflow-hidden shadow-xl">
 {/* Header */}
 <div className="bg-primary text-white p-6 text-center">
 <p className="text-sm font-bold opacity-80 mb-1">SALARY STATEMENT</p>
 <h2 className="text-2xl font-black">급여명세서</h2>
 <p className="text-sm opacity-80 mt-1">{date}</p>
 </div>

 {/* Info */}
 <div className="p-6 grid grid-cols-2 gap-4 border-b border-canvas">
 <div><p className="text-xs text-faint-blue font-bold">회사명</p><p className="font-bold text-navy">{companyName || "(주)머니샐러리"}</p></div>
 <div><p className="text-xs text-faint-blue font-bold">성명</p><p className="font-bold text-navy">{userName || "홍길동"}</p></div>
 <div><p className="text-xs text-faint-blue font-bold">사번</p><p className="font-bold text-navy">{employeeId || "2024001"}</p></div>
 <div><p className="text-xs text-faint-blue font-bold">부서</p><p className="font-bold text-navy">{department || "개발팀"}</p></div>
 </div>

 {/* Amounts */}
 <div className="p-6 space-y-4">
 <div className="flex justify-between items-center">
 <span className="text-muted-blue font-medium">기본급 (세전)</span>
 <span className="font-bold text-navy">{monthly.toLocaleString('ko-KR')}원</span>
 </div>
 <div className="flex justify-between items-center text-primary">
 <span className="font-medium">총 공제액</span>
 <span className="font-bold">-{(monthly - netMonthly).toLocaleString('ko-KR')}원</span>
 </div>
 <div className="h-px bg-canvas-deeper" />
 <div className="flex justify-between items-center">
 <span className="text-xl font-black text-navy">실수령액</span>
 <span className="text-2xl font-black text-electric">{netMonthly.toLocaleString('ko-KR')}원</span>
 </div>
 </div>

 <div className="p-4 bg-canvas text-center text-xs text-faint-blue border-t border-canvas">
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
 </motion.div>
 )}
 </AnimatePresence>
 </div>
 </main>
 );
}