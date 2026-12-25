// src/components/FreelancerCalculator.tsx

"use client";

import { useState, useMemo } from "react";
import CurrencyInput from "./CurrencyInput";
import { calculatePartTimeSalary } from "@/lib/freelancerCalculator";
import CountUp from "react-countup";
import {
 BarChart,
 Bar,
 XAxis,
 YAxis,
 Tooltip,
 ResponsiveContainer,
 Cell,
 LabelList,
} from "recharts";

const formatNumber = (num: number) => num.toLocaleString('ko-KR');

interface ChartRow {
 name: string;
 value: number;
 color: string;
 textColor: string;
}

// 이름과 금액이 막대 안에 함께 들어가는 최소 폭(px). 이보다 좁으면 막대 오른쪽에 쓴다.
const LABEL_INSIDE_WIDTH = 190;

interface ChartRowLabelProps {
 x?: number | string;
 y?: number | string;
 width?: number | string;
 height?: number | string;
 row?: ChartRow;
}

/** 막대 이름과 금액 — 금액을 막대 끝 바깥에만 쓰면 가장 긴 막대의 숫자가 차트 밖에서 잘리고 짧은 막대는 숫자가 없다. */
export function ChartRowLabel({ x, y, width, height, row }: ChartRowLabelProps) {
 if (x === undefined || y === undefined || width === undefined || height === undefined || !row) return null;
 const inside = Number(width) >= LABEL_INSIDE_WIDTH;
 return (
 <text
 x={inside ? Number(x) + 10 : Number(x) + Number(width) + 8}
 y={Number(y) + Number(height) / 2}
 fill={inside ? row.textColor : "hsl(var(--foreground))"}
 textAnchor="start"
 dominantBaseline="central"
 className="font-semibold text-sm"
 >
 {`${row.name} ${formatNumber(row.value)}원`}
 </text>
 );
}

export default function FreelancerCalculator() {
 const [income, setIncome] = useState("3,000,000");
 const [taxType, setTaxType] = useState<"freelancer" | "part_time">(
 "freelancer"
 );

 const result = useMemo(
 () => calculatePartTimeSalary(Number(income.replace(/,/g, "")), taxType),
 [income, taxType]
 );

 const chartData = useMemo(() => {
 const primary = { color: "hsl(var(--primary))", textColor: "hsl(var(--primary-foreground))" };
 const tax = { color: "hsl(var(--destructive))", textColor: "hsl(var(--destructive-foreground))" };
 const insurance = { color: "hsl(var(--secondary))", textColor: "hsl(var(--secondary-foreground))" };
 const data: ChartRow[] = [
 { name: "실수령액", value: result.netPay, ...primary },
 { name: "소득세", value: result.incomeTax, ...tax },
 { name: "지방소득세", value: result.localTax, ...tax },
 ];
 if (taxType === "part_time") {
 data.push(
 { name: "국민연금", value: result.nationalPension, ...insurance },
 { name: "건강보험", value: result.healthInsurance, ...insurance },
 { name: "장기요양보험", value: result.longTermCare, ...insurance },
 { name: "고용보험", value: result.employmentInsurance, ...insurance }
 );
 }
 // 값이 0보다 큰 항목만 필터링하고, 값 기준으로 오름차순 정렬
 return data.filter((d) => d.value > 0).sort((a, b) => a.value - b.value);
 }, [result, taxType]);

 return (
 <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
 {/* 소득 정보 입력 섹션 */}
 <div className="bg-card p-4 sm:p-6 rounded-xl border border-border">
 <h2 className="text-lg font-bold mb-4">소득 정보 입력</h2>
 <div className="flex bg-secondary rounded-lg p-1 mb-4">
 <button
 type="button"
 aria-pressed={taxType === "freelancer"}
 onClick={() => setTaxType("freelancer")}
 className={`flex-1 p-2 rounded-md text-sm font-semibold transition-all ${
 taxType === "freelancer"
 ? "bg-background shadow-sm text-primary"
 : "text-muted-foreground hover:bg-secondary/60"
 }`}
 >
 프리랜서 (3.3%)
 </button>
 <button
 type="button"
 aria-pressed={taxType === "part_time"}
 onClick={() => setTaxType("part_time")}
 className={`flex-1 p-2 rounded-md text-sm font-semibold transition-all ${
 taxType === "part_time"
 ? "bg-background shadow-sm text-primary"
 : "text-muted-foreground hover:bg-secondary/60"
 }`}
 >
 아르바이트 (4대보험)
 </button>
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
 <CountUp end={result.netPay} duration={0.5} separator="," /> 원
 </p>
 <p className="font-semibold text-sm text-muted-foreground mt-2">
 총 공제액: -{" "}
 <CountUp end={result.totalDeduction} duration={0.5} separator="," />{" "}
 원
 </p>
 </div>
 <div className="h-48 mt-4">
 <ResponsiveContainer width="100%" height="100%">
 <BarChart
 data={chartData}
 layout="vertical"
 margin={{ top: 20, right: 8, left: 0, bottom: 5 }}
 >
 {/* 축 끝을 실수령액에 맞춘다 — 자동 눈금은 450만원일 때 막대를 73% 폭으로 줄여, 휴대폰에서 막대 밖에 쓴 금액이 차트 밖으로 잘렸다 */}
 <XAxis type="number" domain={[0, "dataMax"]} hide />
 <YAxis type="category" dataKey="name" hide />
 <Tooltip
 formatter={(value: string | number) =>
 `${formatNumber(Number(value))} 원`
 }
 cursor={{ fill: "transparent" }}
 />
 <Bar dataKey="value" barSize={25} radius={[4, 4, 4, 4]}>
 <LabelList
 dataKey="value"
 content={({ x, y, width, height, index }) => (
 <ChartRowLabel x={x} y={y} width={width} height={height} row={index === undefined ? undefined : chartData[index]} />
 )}
 />
 {chartData.map((entry, index) => (
 <Cell key={`cell-${index}`} fill={entry.color} />
 ))}
 </Bar>
 </BarChart>
 </ResponsiveContainer>
 </div>
 </div>
 </div>
 );
}