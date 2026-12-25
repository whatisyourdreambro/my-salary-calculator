"use client";

import { companies, type CompanyProfile } from "@/lib/companyData";
import { ArrowLeft, Trophy } from "lucide-react";
import Link from "@/components/AppLink";
import { motion } from "framer-motion";
import {
 Radar,
 RadarChart,
 PolarGrid,
 PolarAngleAxis,
 PolarRadiusAxis,
 ResponsiveContainer,
 Tooltip,
 Legend,
} from "recharts";
import { formatManwonKorean } from "@/lib/manwonFormat";
interface ComparisonResultContentProps {
 slug: string;
}

export default function ComparisonResultContent({ slug }: ComparisonResultContentProps) {
 const [idA, idB] = slug.split("-vs-");
 const companyA = companies.find((c) => c.id === idA);
 const companyB = companies.find((c) => c.id === idB);

 if (!companyA || !companyB) {
 return (
 <div className="min-h-screen flex items-center justify-center">
 <div className="text-center">
 <h1 className="text-2xl font-bold mb-4">비교할 기업을 찾을 수 없습니다.</h1>
 <Link href="/company/compare" className="text-primary hover:underline">
 다시 선택하기
 </Link>
 </div>
 </div>
 );
 }

 // Normalize data for Radar Chart (0-100 scale)
 const maxSalary = Math.max(companyA.averageSalary, companyB.averageSalary, 15000);
 const maxEntry = Math.max(companyA.entryLevelSalary, companyB.entryLevelSalary, 6000);
 const maxExec = Math.max(companyA.executiveSalary, companyB.executiveSalary, 100000);

 // 성장성 — salaryGrowth(연차별 연봉 곡선)의 1년차 → 최종 연차 상승률 실계산.
 // 데이터가 부족하면 레이더 차트에서 항목 자체를 제외한다.
 const growthRate = (c: CompanyProfile): number | null => {
 const g = c.salaryGrowth;
 if (!g || g.length < 2) return null;
 const first = g[0].salary;
 const last = g[g.length - 1].salary;
 if (first <= 0) return null;
 return (last - first) / first;
 };
 const growthA = growthRate(companyA);
 const growthB = growthRate(companyB);

 const radarData = [
 {
 subject: "평균 연봉",
 A: (companyA.averageSalary / maxSalary) * 100,
 B: (companyB.averageSalary / maxSalary) * 100,
 fullMark: 100,
 },
 {
 subject: "신입 초봉",
 A: (companyA.entryLevelSalary / maxEntry) * 100,
 B: (companyB.entryLevelSalary / maxEntry) * 100,
 fullMark: 100,
 },
 {
 subject: "임원 연봉",
 A: (companyA.executiveSalary / maxExec) * 100,
 B: (companyB.executiveSalary / maxExec) * 100,
 fullMark: 100,
 },
 {
 subject: "직원 수",
 A: Math.min((companyA.employees / 100000) * 100, 100),
 B: Math.min((companyB.employees / 100000) * 100, 100),
 fullMark: 100,
 },
 ];

 if (growthA !== null && growthB !== null) {
 const maxGrowth = Math.max(growthA, growthB);
 if (maxGrowth > 0) {
 radarData.push({
 subject: "성장성",
 A: Math.round((growthA / maxGrowth) * 100),
 B: Math.round((growthB / maxGrowth) * 100),
 fullMark: 100,
 });
 }
 }

 const winner = companyA.averageSalary > companyB.averageSalary ? companyA : companyB;

 return (
 <div className="min-h-screen py-12">
 <div className="page-width">
 <Link href="/company/compare" className="inline-flex items-center text-muted-foreground hover:text-primary mb-8 transition-colors">
 <ArrowLeft className="w-4 h-4 mr-2" />
 다른 기업 비교하기
 </Link>

 <div className="text-center mb-12">
 <h1 className="text-3xl md:text-5xl font-black mb-2">
 {companyA.name} <span className="text-muted-foreground text-2xl align-middle mx-2">VS</span> {companyB.name}
 </h1>
 <p className="text-xl text-muted-foreground">
 세기의 대결, 승자는 누구일까요?
 </p>
 </div>

 <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
 {/* Left: Company A */}
 <div className="bg-card/40 backdrop-blur-md border border-white/10 rounded-3xl p-6 text-center">
 <div className={`w-24 h-24 mx-auto rounded-2xl ${companyA.logo} flex items-center justify-center text-white font-bold text-3xl shadow-xl mb-4`}>
 {companyA.name[0]}
 </div>
 <h2 className="text-2xl font-bold mb-2">{companyA.name}</h2>
 <div className="space-y-4 mt-6">
 <div className="p-4 bg-secondary/30 rounded-xl">
 <div className="text-sm text-muted-foreground mb-1">평균 연봉</div>
 <div className="text-2xl font-bold">{formatManwonKorean(companyA.averageSalary)}</div>
 </div>
 <div className="p-4 bg-secondary/30 rounded-xl">
 <div className="text-sm text-muted-foreground mb-1">신입 초봉</div>
 <div className="text-2xl font-bold text-primary">{formatManwonKorean(companyA.entryLevelSalary)}</div>
 </div>
 </div>
 </div>

 {/* Center: Radar Chart & Winner */}
 <div className="space-y-8">
 <div className="bg-card/40 backdrop-blur-md border border-white/10 rounded-3xl p-6 flex flex-col items-center justify-center min-h-[400px]">
 <h3 className="text-lg font-bold mb-4 text-muted-foreground">종합 능력치 비교</h3>
 <div className="w-full h-[300px]">
 <ResponsiveContainer width="100%" height="100%">
 <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
 {/* 라이트/다크 모두 보이는 중간 회색 — 흰색 하드코딩 시 라이트 모드에서 안 보임 */}
 <PolarGrid stroke="rgba(148,163,184,0.35)" />
 <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
 <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
 <Radar
 name={companyA.name}
 dataKey="A"
 stroke="#3b82f6"
 fill="#3b82f6"
 fillOpacity={0.3}
 />
 <Radar
 name={companyB.name}
 dataKey="B"
 stroke="#ef4444"
 fill="#ef4444"
 fillOpacity={0.3}
 />
 <Legend />
 <Tooltip
 contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: 'none', borderRadius: '12px' }}
 itemStyle={{ color: 'inherit' }}
 />
 </RadarChart>
 </ResponsiveContainer>
 </div>
 </div>

 {/* Winner Badge */}
 <motion.div
 initial={{ scale: 0.8, opacity: 0 }}
 animate={{ scale: 1, opacity: 1 }}
 transition={{ delay: 0.5, type: "spring" }}
 className="bg-gradient-to-br from-primary/20 to-primary/30 border border-primary/50 rounded-3xl p-6 text-center relative overflow-hidden"
 >
 <div className="absolute inset-0 bg-primary/10 blur-xl" />
 <Trophy className="w-12 h-12 text-primary mx-auto mb-2" />
 <h3 className="text-lg font-bold text-primary mb-1">연봉 킹</h3>
 <div className="text-2xl font-black">{winner.name}</div>
 <p className="text-sm text-muted-foreground mt-2">
 평균 연봉이 더 높습니다.
 </p>
 </motion.div>
 </div>

 {/* Right: Company B */}
 <div className="bg-card/40 backdrop-blur-md border border-white/10 rounded-3xl p-6 text-center">
 <div className={`w-24 h-24 mx-auto rounded-2xl ${companyB.logo} flex items-center justify-center text-white font-bold text-3xl shadow-xl mb-4`}>
 {companyB.name[0]}
 </div>
 <h2 className="text-2xl font-bold mb-2">{companyB.name}</h2>
 <div className="space-y-4 mt-6">
 <div className="p-4 bg-secondary/30 rounded-xl">
 <div className="text-sm text-muted-foreground mb-1">평균 연봉</div>
 <div className="text-2xl font-bold">{formatManwonKorean(companyB.averageSalary)}</div>
 </div>
 <div className="p-4 bg-secondary/30 rounded-xl">
 <div className="text-sm text-muted-foreground mb-1">신입 초봉</div>
 <div className="text-2xl font-bold text-primary">{formatManwonKorean(companyB.entryLevelSalary)}</div>
 </div>
 </div>
 </div>
 </div>

 
 </div>
 </div>
 );
}
