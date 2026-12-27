// src/components/HomeLoanSimulator.tsx

"use client";

import { useState, useMemo } from "react";
import AnswerHead from "@/components/calc/AnswerHead";
import SlideField from "@/components/calc/SlideField";
import WonField from "@/components/calc/WonField";
import Meter, { SplitBar } from "@/components/motion/Meter";
import type { StoredFinancialData, StoredHomeLoanData } from "@/app/types";
import { useRouter } from "next/navigation";
import Link from "@/components/AppLink";
import { calculateHomeLoanRepayment, type HomeLoanRepaymentType } from "@/lib/homeLoanRepayment";
import SegmentedControl from "@/components/ui/SegmentedControl";

const formatNumber = (num: number) => num.toLocaleString('ko-KR');
const parseNumber = (str: string) => Number(str.replace(/,/g, ""));

type UserType = "none" | "newlywed" | "firstTimeBuyer";

/** 해마다 갚는 돈에서 원금이 차지하는 몫(0~1). 마지막 해까지 years 개 */
function principalShares(ratePercent: number, years: number, type: HomeLoanRepaymentType): number[] {
 const r = ratePercent / 1200, n = years * 12;
 return Array.from({ length: years }, (_, year) => {
 let principal = 0, interest = 0;
 for (let k = year * 12 + 1; k <= year * 12 + 12; k++) {
 // 원금 1을 빌렸을 때: 원리금균등은 k번째 달 원금 = r(1+r)^(k−1) ÷ ((1+r)^n − 1), 원금균등은 언제나 1/n
 const p = type === "equalPrincipal" || r === 0 ? 1 / n : r * (1 + r) ** (k - 1) / ((1 + r) ** n - 1);
 const total = type === "equalPrincipal" ? p + r * (1 - (k - 1) / n) : r === 0 ? 1 / n : r * (1 + r) ** n / ((1 + r) ** n - 1);
 principal += p; interest += total - p;
 }
 return principal / (principal + interest);
 });
}

export default function HomeLoanSimulator() {
 const [homePrice, setHomePrice] = useState("600,000,000");
 const [downPayment, setDownPayment] = useState("120,000,000");
 const [loanTerm, setLoanTerm] = useState(30);
 const [interestRate, setInterestRate] = useState(4.5);
 const [annualIncome, setAnnualIncome] = useState("60,000,000");

 const [userType, setUserType] = useState<UserType>("none");
 const [repaymentType, setRepaymentType] = useState<HomeLoanRepaymentType>(
 "equalPrincipalAndInterest"
 );

 const router = useRouter();

 const { monthlyPayment, totalInterest, totalPayment } = useMemo(
 () => calculateHomeLoanRepayment(
 parseNumber(homePrice) - parseNumber(downPayment), interestRate, loanTerm, repaymentType,
 ), [homePrice, downPayment, interestRate, loanTerm, repaymentType]);
 const loanSuggestion = monthlyPayment <= 0
 ? "주택 가격과 자기 자본을 확인해 주세요."
 : userType === "none"
 ? "입력한 대출금리를 전 기간 고정한 상환 예시입니다. 대출 승인·한도를 심사하지 않습니다."
 : `${userType === "newlywed" ? "신혼부부" : "생애최초"} 조건은 상품별 심사가 필요합니다. 선택만으로 우대금리를 적용하지 않습니다.`;
 const loan = Math.max(0, parseNumber(homePrice) - parseNumber(downPayment));
 const shares = useMemo(() => principalShares(interestRate, loanTerm, repaymentType), [interestRate, loanTerm, repaymentType]);
 const turn = shares.findIndex((share) => share > 0.5);
 const income = parseNumber(annualIncome);
 const paymentIncomeRatio = income > 0 ? monthlyPayment * 12 / income * 100 : null;

 const handleSaveData = () => {
 if (monthlyPayment <= 0) {
 alert("대출 정보가 올바르지 않습니다. 입력값을 확인해주세요.");
 return;
 }
 try {
 const existingDataJSON = localStorage.getItem(
 "moneysalary-financial-data"
 );
 const existingData: StoredFinancialData = existingDataJSON
 ? JSON.parse(existingDataJSON)
 : { lastUpdated: new Date().toISOString() };
 const homeLoanDataToStore: StoredHomeLoanData = {
 monthlyPayment,
 loanSuggestion,
 };
 const updatedData: StoredFinancialData = {
 ...existingData,
 homeLoan: homeLoanDataToStore,
 lastUpdated: new Date().toISOString(),
 };
 localStorage.setItem(
 "moneysalary-financial-data",
 JSON.stringify(updatedData)
 );
 alert("주택담보대출 정보가 대시보드에 저장되었습니다!");
 router.push("/dashboard");
 } catch (error) {
 console.error("Failed to save data to localStorage:", error);
 alert("데이터 저장에 실패했습니다.");
 }
 };

 return (
 <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
 <div className="ms-panel space-y-6">
 <h2 className="text-xl sm:text-2xl font-bold">대출 정보 입력</h2>
 <p className="!mt-3 text-sm leading-6 text-muted-foreground">주택 가격에서 자기 자본을 뺀 금액으로 상환액을 계산합니다. 실제 대출 가능 금액은 별도 심사가 필요합니다.</p>
 <WonField id="home-loan-price" label="주택 가격" value={homePrice} onChange={setHomePrice} max={2_000_000_000} step={10_000_000} strong />
 <WonField id="home-loan-down" label="자기 자본" value={downPayment} onChange={setDownPayment} max={1_000_000_000} step={10_000_000} />
 <SlideField id="home-loan-term" label="대출 기간" value={loanTerm} min={5} max={40} step={1} text={`${loanTerm}년`} onChange={setLoanTerm} />
 <div className="!mt-3">
 <SlideField id="home-loan-rate" label="적용할 대출금리(연)" value={interestRate} min={0} max={20} step={0.1} text={`${interestRate}%`} onChange={setInterestRate} describedBy="home-loan-rate-help" />
 <p id="home-loan-rate-help" className="text-[13px] leading-5 text-muted-foreground">한국은행 기준금리가 아닌 은행에서 안내받은 실제 대출금리 또는 비교할 가정 금리를 입력하세요.</p>
 </div>
 <WonField id="home-loan-income" label="나의 세전 연소득" value={annualIncome} onChange={setAnnualIncome} max={200_000_000} step={1_000_000} />
 <SegmentedControl pair label="상환 방식" value={repaymentType} onChange={setRepaymentType} options={[
 { value: "equalPrincipalAndInterest", label: "원리금 균등" },
 { value: "equalPrincipal", label: "원금 균등" },
 ]} />
 <div>
 <p className="text-sm font-semibold text-foreground">확인할 정책상품 조건 · 금리 자동 변경 없음</p>
 <div className="mt-1 flex gap-2">
 <button
 type="button"
 aria-pressed={userType === "newlywed"}
 onClick={() =>
 setUserType(userType === "newlywed" ? "none" : "newlywed")
 }
 data-state={userType === "newlywed" ? "active" : "inactive"}
 className="ms-tab min-h-11 flex-1 rounded-lg border-border px-3 py-3 text-sm font-semibold"
 >
 신혼부부
 </button>
 <button
 type="button"
 aria-pressed={userType === "firstTimeBuyer"}
 onClick={() =>
 setUserType(
 userType === "firstTimeBuyer" ? "none" : "firstTimeBuyer"
 )
 }
 data-state={userType === "firstTimeBuyer" ? "active" : "inactive"}
 className="ms-tab min-h-11 flex-1 rounded-lg border-border px-3 py-3 text-sm font-semibold"
 >
 생애최초
 </button>
 </div>
 <p className="mt-3 text-sm text-muted-foreground leading-6">
 소득·자산·주택·혼인 등 자격과 적용 금리를 공식 상품 안내에서 확인한 뒤 직접 입력하세요.{" "}
 <a href="https://www.hf.go.kr/ko/sub01/sub01_01_01.do" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-link underline underline-offset-4">한국주택금융공사 보금자리론</a>
 </p>
 </div>
 </div>
 <div className="flex flex-col overflow-hidden rounded-2xl bg-[#0145F2] text-white shadow-[0_8px_40px_#0145F225] lg:sticky lg:top-24 lg:self-start">
 <h2 className="px-5 pt-5 text-xl font-bold sm:px-6 sm:text-2xl">상환 예상 결과</h2>
 <AnswerHead narrow tone="clear" id="home-loan-monthly" label={`${repaymentType === "equalPrincipal" ? "첫 달 " : ""}월 상환액`} text={`${formatNumber(Math.round(monthlyPayment))}원`}
 sub={repaymentType === "equalPrincipal" && monthlyPayment > 0
 ? `매달 줄어 마지막 달에는 ${formatNumber(Math.round(loan / (loanTerm * 12) * (1 + interestRate / 1200)))}원`
 : `${loanTerm}년 동안 매달 같은 금액`}>
 <SplitBar pour className="mt-4 h-4" parts={[{ label: "빌린 돈", value: loan, color: "#fff" }, { label: "총 예상 이자", value: totalInterest, color: "rgb(255 255 255 / 0.42)" }]} />
 <dl className="mt-2 grid grid-cols-[1fr_auto] text-left text-[13px] font-bold tabular-nums">
 <dt>빌린 돈</dt><dd className="text-right">{formatNumber(loan)}원</dd>
 <dt>총 예상 이자</dt><dd className="text-right">{formatNumber(totalInterest)}원</dd>
 <dt className="mt-1.5 border-t border-white/30 pt-1.5 text-base">총 상환 금액</dt><dd className="mt-1.5 border-t border-white/30 pt-1.5 text-right text-base">{formatNumber(totalPayment)}원</dd>
 </dl>
 </AnswerHead>
 <div className="flex flex-1 flex-col gap-4 p-5 pt-1 text-sm sm:px-6">
 {monthlyPayment > 0 && interestRate > 0 && (
 <div>
 <p className="font-bold">{turn > 0 ? `${turn + 1}년째부터 이자보다 원금을 더 많이 갚습니다` : turn === 0 ? "처음부터 이자보다 원금을 더 많이 갚습니다" : "끝까지 원금보다 이자를 더 많이 냅니다"}</p>
 <svg viewBox={`0 0 ${loanTerm} 10`} preserveAspectRatio="none" role="img" aria-label={`해마다 갚는 돈에서 원금의 몫: 첫해 ${Math.round(shares[0] * 100)}%, 마지막 해 ${Math.round(shares[loanTerm - 1] * 100)}%`} className="mt-2 h-14 w-full overflow-hidden rounded-lg bg-white/20">
 <path d={`M0 10${shares.map((share, i) => `V${(10 - share * 10).toFixed(2)}H${i + 0.82}V10H${i + 1}`).join("")}Z`} fill="#fff" />
 </svg>
 <p aria-hidden="true" className="mt-1 flex justify-between text-xs text-white/90"><span>첫해</span><span>밝은 부분이 원금</span><span>{loanTerm}년째</span></p>
 </div>
 )}
 {paymentIncomeRatio !== null && monthlyPayment > 0 && (
 <div>
 <p className="mb-1.5 flex justify-between gap-3"><span>세전 월소득 대비 {repaymentType === "equalPrincipal" ? "첫 달 " : ""}상환액</span><strong className="shrink-0">{paymentIncomeRatio.toFixed(1)}%</strong></p>
 <Meter value={paymentIncomeRatio / 100} color="#fff" className="!h-1.5 !bg-white/20" />
 </div>
 )}
 <p className="text-[13px] leading-5 text-white/90">{loanSuggestion} 다른 부채·스트레스 금리·규제상 만기를 제외한 참고 비율로, DSR 심사 결과가 아닙니다. 수수료·거치기간은 계산에 포함하지 않습니다.</p>
 <div className="mt-auto">
 <Link href="/tools/real-estate/dsr" className="flex min-h-11 items-center justify-center text-center underline underline-offset-4 mb-2 text-sm font-semibold">연소득·연간 원리금으로 DSR 비율 따로 계산</Link>
 <button
 type="button"
 onClick={handleSaveData}
 className="ms-button ms-button-secondary w-full"
 >
 대시보드에 저장
 </button>
 </div>
 </div>
 </div>
 </div>
 );
}
