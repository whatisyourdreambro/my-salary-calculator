"use client";

// 종합 금융 리포트 차트(PieChart + BarChart) — recharts 지연 로드용 분리 컴포넌트.
// report/page 에서 next/dynamic(ssr:false)으로 불러 First Load JS 에서 recharts 제외.

import {
 PieChart,
 Pie,
 Cell,
 ResponsiveContainer,
 Tooltip,
 Legend,
 BarChart,
 Bar,
 XAxis,
 YAxis,
 CartesianGrid,
} from "recharts";

const formatNumber = (num: number) => num.toLocaleString('ko-KR');

// 조각 색과 그 위 글자색(실수령액·세금/보험료 두 조각). 노랑 위 흰 글자는 1.5:1 이라 진한 글자를 쓴다.
const SLICES = [
 { fill: "#0052ff", text: "#ffffff" },
 { fill: "#ffc82c", text: "#0A1829" },
];

const RADIAN = Math.PI / 180;

// 범례 글자는 조각 색 대신 화면 글자색 — 노란 글자가 흰 카드에서 안 읽혔다.
const legendText = (value: string) => <span style={{ color: "hsl(var(--foreground))" }}>{value}</span>;

interface PieCustomLabelProps {
 cx: number;
 cy: number;
 midAngle: number;
 innerRadius: number;
 outerRadius: number;
 percent: number;
 index: number;
}

// 조각 안에는 비율만 적는다. 이름까지 적으면 글자가 조각 밖 흰 카드로 넘쳐 흰 글자가 사라졌다. 이름은 범례에 있다.
const renderCustomizedLabel = (props: object) => {
 const { cx, cy, midAngle, innerRadius, outerRadius, percent, index } =
 props as PieCustomLabelProps;

 const radius = innerRadius + (outerRadius - innerRadius) * 0.6;
 const x = cx + radius * Math.cos(-midAngle * RADIAN);
 const y = cy + radius * Math.sin(-midAngle * RADIAN);

 return (
 <text
 x={x}
 y={y}
 fill={SLICES[index % SLICES.length].text}
 textAnchor="middle"
 dominantBaseline="central"
 className="font-bold text-xs"
 >
 {`${(percent * 100).toFixed(0)}%`}
 </text>
 );
};

interface CompositionDatum {
 name: string;
 value: number;
}

interface ProjectionDatum {
 year: number;
 "내 연봉": number;
}

export function AnnualCompositionPieChart({
 data,
}: {
 data: CompositionDatum[];
}) {
 return (
 <ResponsiveContainer width="100%" height="100%">
 <PieChart>
 <Pie
 data={data}
 dataKey="value"
 nameKey="name"
 cx="50%"
 cy="50%"
 outerRadius={80}
 labelLine={false}
 label={renderCustomizedLabel}
 >
 {data.map((entry, index) => (
 <Cell
 key={`cell-${index}`}
 fill={SLICES[index % SLICES.length].fill}
 />
 ))}
 </Pie>
 <Tooltip
 itemStyle={{ color: "inherit" }}
 formatter={(value: number) => `${formatNumber(value)}원`}
 />
 <Legend formatter={legendText} />
 </PieChart>
 </ResponsiveContainer>
 );
}

export function FutureProjectionBarChart({
 data,
}: {
 data: ProjectionDatum[];
}) {
 return (
 <ResponsiveContainer width="100%" height="100%">
 <BarChart
 data={data}
 margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
 >
 <CartesianGrid strokeDasharray="3 3" />
 <XAxis dataKey="year" />
 <YAxis tickFormatter={(value: number) => `${formatNumber(Math.round(value / 10000))}만원`} />
 <Tooltip
 itemStyle={{ color: "inherit" }}
 formatter={(value: number) => `${formatNumber(value)}원`}
 />
 <Legend formatter={legendText} />
 <Bar dataKey="내 연봉" fill="#0052ff" />
 </BarChart>
 </ResponsiveContainer>
 );
}
