"use client";

import { useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import type { SalaryData } from "@/lib/generateData";
import type { CalculationResult } from "@/lib/calculator";
import { AdvancedSettings } from "@/app/types";
import AnimatedNumber from "@/components/AnimatedNumber";
import Meter, { SplitBar } from "@/components/motion/Meter";
import Reels from "@/components/motion/Reels";
import MoneySlider from "@/components/pay/MoneySlider";
import PayRing from "@/components/pay/PayRing";
import SalaryTable from "@/components/SalaryTable";
import TableInteraction from "@/components/TableInteraction";
import { payColor, payGroups, type PayKey } from "@/lib/payParts";
import { clampTablePage, normalizeTableSearch, safeTablePageCount } from "@/lib/tableQueryState";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

import { Calculator, CheckCircle2, TrendingDown } from "lucide-react";

const range = (min: number, max: number, step: number) => Array.from({ length: Math.round((max - min) / step) + 1 }, (_, i) => min + i * step);
const FAMILY = range(1, 10, 1);
const NON_TAXABLE = range(0, 1_000_000, 100_000);

/** 이름과 값 한 줄 + 막대. 값은 손가락 밑이 아니라 막대 위에 있어 미는 동안에도 보인다 */
function SlideRow({ label, amounts, value, unit, spoken, onChange }: {
 label: React.ReactNode; amounts: number[]; value: number; unit: string; spoken: string; onChange: (value: number) => void;
}) {
 const shown = `${value.toLocaleString("ko-KR")}${unit}`;
 return (
 <div>
 <div className="flex h-8 items-baseline justify-between">
 {label}
 <span className="text-2xl font-black text-foreground tabular-nums">
 {value.toLocaleString("ko-KR")}
 <span className="text-base text-muted-foreground font-semibold ml-1">{unit}</span>
 </span>
 </div>
 <MoneySlider scale={{ amounts, ticks: [] }} index={Math.max(0, amounts.indexOf(value))} label={`${spoken} 막대`} tip={shown} valueText={`${spoken} ${shown}`} onIndex={(index) => onChange(amounts[index])} />
 </div>
 );
}

interface InteractiveTableProps {
 allData: SalaryData[];
 tableHeaders: { key: string; label: string }[];
 highlightRows: number[];
 totalPages: number;
 paginatedData: SalaryData[];
 calculationFn: (
 salary: number,
 nonTaxable: number,
 dependents: number,
 children: number,
 settings: AdvancedSettings
 ) => CalculationResult;
 /** 입력 금액 → 세전 월환산 변환 (시급 ×209, 주급 ×52÷12, 월급 그대로, 연봉 ÷12). 미지정 시 연봉 기준(÷12). */
 toMonthly?: (salary: number) => number;
 /** 표 첫 열 링크 base (예: "/salary") — SalaryTable 로 그대로 전달 */
 linkColumnBaseHref?: string;
 /** 첫 열 값 → 연봉 환산 배수 (시급 ×2508, 주급 ×52) — SalaryTable 로 그대로 전달 */
 linkValueMultiplier?: number;
 pageConfig: {
 title: string;
 basePath: string;
 searchPlaceholder: string;
 salaryLabel: string;
 salaryMin: number;
 salaryMax: number;
 salaryStep: number;
 defaultSalary: number;
 };
}

export default function InteractiveTable({
 allData,
 tableHeaders,
 highlightRows,
 calculationFn,
 toMonthly = (salary) => salary / 12,
 linkColumnBaseHref,
 linkValueMultiplier,
 pageConfig,
}: Omit<InteractiveTableProps, "totalPages" | "paginatedData">) {
 const searchParams = useSearchParams();
 // ?page 는 1 이상의 정수만 허용한다. 종전에는 ?page=abc 가 NaN 이 되어
 // slice(NaN, NaN) → 빈 표가 렌더되고 페이지네이션에 "NaN / 5" 가 노출됐다
 // (2026-09-06 전수검사 실브라우저 실측).
  const searchTerm = normalizeTableSearch(searchParams.get("searchTerm"));
 const itemsPerPage = 100;

 const filteredData = useMemo(() =>
 searchTerm
 ? allData.filter((row) =>
 row.preTax.toString().includes(searchTerm)
 )
 : allData,
 [allData, searchTerm]);

  const totalPages = safeTablePageCount(Math.ceil(filteredData.length / itemsPerPage));
  const page = clampTablePage(searchParams.get("page"), totalPages);
 const paginatedData = filteredData.slice(
 (page - 1) * itemsPerPage,
 page * itemsPerPage
 );

 const [salary, setSalary] = useState(pageConfig.defaultSalary);
 const [dependents, setDependents] = useState(1);
 const [nonTaxableAmount, setNonTaxableAmount] = useState(200000);
 const [isSmeYouth, setIsSmeYouth] = useState(false);

 const advancedSettings: AdvancedSettings = {
 isSmeYouth,
 disabledDependents: 0,
 seniorDependents: 0,
 };

 const result = useMemo(() =>
 calculationFn(salary, nonTaxableAmount, dependents, 0, advancedSettings),
 [salary, nonTaxableAmount, dependents, isSmeYouth]); // eslint-disable-line

 const totalDeductions = result.totalDeduction;
 const payAmounts = useMemo(() => range(pageConfig.salaryMin, pageConfig.salaryMax, pageConfig.salaryStep), [pageConfig.salaryMin, pageConfig.salaryMax, pageConfig.salaryStep]);

 // 항목이 공제 합계에서 차지하는 몫. 월급이 모두 비과세면 공제가 0원이다(주급 10만원·비과세 월 50만원 등) — 0 으로 나눠 'NaN%' 가 보이지 않게 한다
 const share = (amount: number) => totalDeductions > 0 ? amount / totalDeductions : 0;
 const deductions: { label: string; val: number; color: PayKey }[] = [
 { label: "국민연금", val: result.pension, color: "pension" },
 { label: "건강보험", val: result.health, color: "health" },
 { label: "장기요양", val: result.longTermCare, color: "health" },
 { label: "고용보험", val: result.employment, color: "work" },
 { label: "소득세", val: result.incomeTax, color: "tax" },
 { label: "지방소득세", val: result.localTax, color: "tax" },
 ];
 const groups = payGroups(result);

 // 공제율 = 공제액 ÷ 세전. 종전에는 분모가 실수령액(monthlyNet)이라 같은 카드가
 // 나란히 보여 주는 '세전 (월환산)'·'총 공제액'으로 검산하면 맞지 않았다
 // (시급 15,000 기준 화면 14.5% vs 실제 12.7%, 시급 50,000 에서는 8.9%p 벌어짐 —
 //  2026-09-06 전수검사 실브라우저 실측).
 const deductionRate = totalDeductions / toMonthly(salary);

 return (
 <div className="w-full mx-auto py-12 sm:py-16 -mt-4">

 {/* 시뮬레이션 섹션 */}
 <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8 px-0 sm:px-4 lg:px-0">

 {/* === 입력 패널 === */}
 <div
 className="lg:col-span-2 duotone-card p-7 sm:p-10"
 >
 <h2 className="text-2xl font-bold tracking-tight mb-8 text-foreground flex items-center gap-3">
 <span className="flex items-center justify-center w-10 h-10 rounded-[14px] bg-electric-10 text-electric">
 <Calculator className="w-5 h-5" />
 </span>
 {pageConfig.title}
 </h2>

 {/* 휴대폰에서는 답(고리)이 막대 위에 온다 — 종전에는 결과가 막대에서 600px 넘게 아래에 있어 미는 동안 보이지 않았다 */}
 <div data-ms-live="" className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 items-start">
 <div className="space-y-4 md:space-y-6">
 {/* 연봉 슬라이더 */}
 <SlideRow amounts={payAmounts} value={salary} unit="원" spoken={pageConfig.salaryLabel} onChange={setSalary}
 label={<span className="text-sm font-bold text-muted-foreground uppercase tracking-wider">{pageConfig.salaryLabel}</span>} />

 {/* 부양가족 슬라이더 */}
 <SlideRow amounts={FAMILY} value={dependents} unit="명" spoken="본인 포함 부양가족" onChange={setDependents}
 label={<span className="whitespace-nowrap text-sm font-bold text-muted-foreground uppercase tracking-wider">
 부양가족 (본인 포함)
 </span>} />

 {/* 비과세 슬라이더 */}
 <SlideRow amounts={NON_TAXABLE} value={nonTaxableAmount} unit="원" spoken="월 비과세" onChange={setNonTaxableAmount}
 label={<span className="text-sm font-bold text-muted-foreground uppercase tracking-wider">비과세 (월)</span>} />

 {/* 중소기업 토글 */}
 <div className="flex items-center justify-between px-5 py-3 bg-secondary/50 rounded-[16px] border border-border ">
 <Label htmlFor="sme-youth" className="text-sm font-bold text-muted-blue cursor-pointer">
 중소기업 청년 감면 적용
 </Label>
 <Switch id="sme-youth" checked={isSmeYouth} onCheckedChange={setIsSmeYouth} />
 </div>
 </div>

 {/* 세전 월급이 어디로 가는지 — 막대를 미는 동안 고리와 숫자가 따라온다 */}
 <div className="order-first md:order-none bg-secondary/40 rounded-[20px] p-4 sm:p-6 border border-border flex flex-col justify-center gap-3">
 <h4 className="text-xs font-black text-muted-foreground text-center uppercase tracking-widest">
 공제 비율 분석
 </h4>
 <div className="flex items-center justify-center gap-4 md:flex-col lg:gap-5">
 <PayRing parts={groups} className="w-[7.5rem] min-[360px]:w-36 md:w-44">
 <span className="text-xs font-medium text-muted-foreground">한 달에 약</span>
 <span className="flex items-baseline text-foreground">
 <Reels text={Math.round(result.monthlyNet / 10_000).toLocaleString("ko-KR")} className="text-[1.375rem] font-black tracking-tight min-[360px]:text-[1.625rem] md:text-3xl" />
 <span className="text-xs font-bold min-[360px]:text-sm">만원</span>
 </span>
 </PayRing>
 <ul className="min-w-0 flex-1 space-y-2 md:flex md:flex-wrap md:justify-center md:gap-x-4 md:space-y-0">
 {groups.map((part) => (
 <li key={part.key} className="flex items-center justify-between gap-2 whitespace-nowrap text-[13px]">
 <span className="flex items-center gap-1.5 text-muted-foreground"><i aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ background: part.color }} />{part.label}</span>
 <b className="tabular-nums text-foreground">{`${Math.round((part.value / Math.max(1, toMonthly(salary))) * 100)}%`}</b>
 </li>
 ))}
 </ul>
 </div>
 </div>
 </div>
 </div>

 {/* === 결과 패널 (스티키) === */}
 <div className="space-y-4 lg:sticky lg:top-24">
 {/* 실수령액 카드 */}
 <div
 className="rounded-2xl bg-primary p-6 relative overflow-hidden"
 >
 <p className="text-xs font-black uppercase tracking-widest mb-3 relative z-10 text-white">
 예상 월 실수령액
 </p>
 <p className="break-words text-3xl font-bold tracking-tight tabular-nums relative z-10 text-white sm:text-4xl">
 <AnimatedNumber value={result.monthlyNet} />
 <span className="text-2xl ml-1 font-semibold text-white">원</span>
 </p>

 {/* 종전 구분선 자리의 나눈 막대 — 파란 바탕이라 흰색의 짙기로 나눈다 */}
 <SplitBar pour className="mt-4 h-2" parts={groups.map((part, i) => ({ ...part, color: `rgb(255 255 255 / ${[1, 0.6, 0.35][i]})` }))} />
 <div className="mt-5 space-y-2.5 text-sm font-medium relative z-10">
 <div className="flex justify-between items-center">
 <span className="text-white">세전 (월환산)</span>
 <span className="font-bold tabular-nums text-white"><AnimatedNumber value={toMonthly(salary)} suffix="원" /></span>
 </div>
 <div className="flex justify-between items-center">
 <span className="text-white">총 공제액</span>
 <span className="font-bold tabular-nums text-white">
 <TrendingDown className="inline w-3.5 h-3.5 mr-1" />
 <AnimatedNumber value={result.totalDeduction} suffix="원" />
 </span>
 </div>
 <div className="flex justify-between items-center">
 <span className="text-white">공제율</span>
 <span className="font-bold tabular-nums text-white">{(deductionRate * 100).toFixed(1)}%</span>
 </div>
 </div>
 </div>

 {/* 상세 공제 내역 */}
 <div
 className="duotone-card p-6"
 >
 <h3 className="text-sm font-black text-foreground mb-4 flex items-center gap-2">
 <CheckCircle2 className="w-4 h-4 text-electric" />
 상세 공제 내역
 </h3>
 <div className="space-y-2">
 {deductions.map((item) => (
 <div key={item.label} className="relative flex h-9 items-center justify-between pb-1">
 <div className="flex items-center gap-2">
 <span className="text-[13px] font-semibold text-muted-foreground">{item.label}</span>
 <span className="text-xs tabular-nums text-muted-foreground">{`${Math.round(share(item.val) * 100)}%`}</span>
 </div>
 <span className="text-[13px] font-bold text-foreground tabular-nums">
 -<AnimatedNumber value={item.val} />원
 </span>
 <span className="absolute inset-x-0 bottom-0"><Meter value={share(item.val)} color={payColor(item.color)} className="h-1" /></span>
 </div>
 ))}
 </div>
 </div>

 </div>
 </div>

 {/* 전체 테이블 섹션 */}
 <div
 >
 <div className="mb-6">
 <TableInteraction
 totalPages={totalPages}
 basePath={pageConfig.basePath}
 searchPlaceholder={pageConfig.searchPlaceholder}
 />
 </div>

  {filteredData.length === 0 && (
  <p className="mb-4 text-sm text-muted-foreground" role="status">검색 결과가 없습니다. 검색어를 바꿔보세요.</p>
  )}
  <SalaryTable
  headers={tableHeaders}
  data={paginatedData}
 highlightRows={highlightRows}
 unit="원"
 linkColumnBaseHref={linkColumnBaseHref}
 linkValueMultiplier={linkValueMultiplier}
 />
 </div>
 </div>
 );
}
