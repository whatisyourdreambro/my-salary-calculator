"use client";

// 인생 연봉 그래프 LineChart — recharts 지연 로드용 분리 컴포넌트.
// mbti-salary/page 에서 next/dynamic(ssr:false)으로 불러 First Load JS 에서 recharts 제외.

import {
 LineChart,
 Line,
 XAxis,
 YAxis,
 Tooltip,
 ResponsiveContainer,
 CartesianGrid,
 Legend,
} from "recharts";

interface SalaryDatum {
 age: number;
 salary: number;
}

export default function MbtiSalaryChart({ data }: { data: SalaryDatum[] }) {
 return (
 <ResponsiveContainer width="100%" height="100%">
 <LineChart
 data={data}
 margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
 >
 <CartesianGrid
 strokeDasharray="3 3"
 stroke="currentColor"
 strokeOpacity={0.2}
 />
 <XAxis dataKey="age" stroke="currentColor" />
 <YAxis
 tickFormatter={(value) => `${value}억`}
 stroke="currentColor"
 />
 {/* 툴팁 상자는 globals.css 가 카드색으로 칠한다 — 값 줄은 상자 글자색을, 범례는 진한 글자색을 쓴다(선 색 #8884d8 은 이 밝은 카드 위 3:1 안팎, 카드는 다크 테마에서도 밝다) */}
 <Tooltip
 contentStyle={{ borderRadius: "0.75rem" }}
 itemStyle={{ color: "inherit" }}
 labelFormatter={(label) => `${label}세`}
 />
 <Legend formatter={(value) => <span style={{ color: "#3D5E78" }}>{value}</span>} />
 <Line
 type="monotone"
 dataKey="salary"
 name="가상 예시 연봉(억)"
 stroke="#8884d8"
 strokeWidth={3}
 dot={{ r: 4 }}
 activeDot={{ r: 8 }}
 />
 </LineChart>
 </ResponsiveContainer>
 );
}
