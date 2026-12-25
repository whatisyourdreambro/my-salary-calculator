"use client";

// 회사 상세(/salary-db/[id]) 의 "커리어 연봉 로드맵" recharts 차트.
// CompanyDetailClient 에서 dynamic(ssr:false) 로 지연 로드되어 recharts(~60kB)를
// 432개 회사 페이지의 초기 번들(First Load JS)에서 분리한다. (WealthChart 와 동일 전략)

import {
 AreaChart,
 Area,
 XAxis,
 YAxis,
 CartesianGrid,
 Tooltip,
 ResponsiveContainer,
} from "recharts";
import { formatManwonKorean } from "@/lib/manwonFormat";

const formatMoney = (val: number) => formatManwonKorean(val / 10000);

/**
 * Y축 눈금 — 값은 원 단위. 1억 이상은 억(1.5억·2.25억), 그 아래는 천만(5천만·6.3천만).
 * 종전 '15천만'·'22.5천만'은 430개 회사 전부(총보상 1억 이상)에 나오던 어색한 표기
 * (2026-11-15 app-data-pages-b03-F10). 차트 상자 높이(300px 고정)와 무관한 눈금 글자만 바뀐다.
 * companyContentBuilder 의 formatSalaryKorean 은 회사 데이터를 이 클라 청크로 끌어오므로 쓰지 않는다.
 */
export function formatRoadmapTick(val: number): string {
 if (val >= 1e8) return `${+(val / 1e8).toFixed(2)}억`;
 if (val === 0) return "0";
 return `${+(val / 1e7).toFixed(1)}천만`;
}

export type SalaryRoadmapDatum = {
 level: string;
 base: number;
 total: number;
};

export default function SalaryRoadmapChart({
 data,
}: {
 data: SalaryRoadmapDatum[];
}) {
 return (
 <div
 role="img"
 aria-label="신입부터 임원까지 직급별 기본급과 총보상 추정 그래프입니다. 금액은 직급별 연봉표에서 확인할 수 있습니다."
 className="h-full w-full"
 >
 <ResponsiveContainer width="100%" height="100%">
 <AreaChart data={data}>
 <defs>
 <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
 <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
 <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
 </linearGradient>
 </defs>
 <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} />
 <XAxis dataKey="level" />
 {/* 값은 원 단위 — 1억 이상은 억, 그 아래는 천만 (예: 2.25억 = 2억 2,500만원, 6.3천만 = 6,300만원) */}
 <YAxis tickFormatter={formatRoadmapTick} />
 <Tooltip
 formatter={(value: number) => formatMoney(value)}
 contentStyle={{
 backgroundColor: "hsl(var(--card))",
 borderColor: "hsl(var(--border))",
 borderRadius: "12px",
 }}
 />
 <Area
 type="monotone"
 dataKey="total"
 stroke="#3b82f6"
 fillOpacity={1}
 fill="url(#colorTotal)"
 name="총 보상"
 />
 <Area
 type="monotone"
 dataKey="base"
 stroke="#7A9AB5"
 fillOpacity={0.5}
 fill="transparent"
 strokeDasharray="5 5"
 name="기본급"
 />
 </AreaChart>
 </ResponsiveContainer>
 </div>
 );
}
