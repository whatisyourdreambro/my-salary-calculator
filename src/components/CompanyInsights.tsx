// src/components/CompanyInsights.tsx
//
// 업종 평균 대비 위치, 비슷한 연봉대 회사, 다음 계산.
// 2026-12-25: 위 본문(CompanyNarrative)과 같은 말을 되풀이하던 '핵심 요약' 카드를 뺐다.

import Link from "@/components/AppLink";
import { TrendingUp, Award, ArrowRight, Building2 } from "lucide-react";
import type { CompanyProfile } from "@/types/company";
import { publicEntryWon } from "@/data/publicPay";
import {
 getIndustryBenchmark,
 getIndustryRanking,
 getSimilarSalaryCompanies,
 formatSalaryKorean,
 industryLabelKo,
} from "@/lib/companyContentBuilder";
import { josa } from "@/lib/josa";
import { PairLines } from "@/components/motion/RowBar";

interface CompanyInsightsProps {
 company: CompanyProfile;
}

export default function CompanyInsights({ company }: CompanyInsightsProps) {
 const benchmark = getIndustryBenchmark(company);
 const similarCompanies = getSimilarSalaryCompanies(company, 5);
 const koName = company.name.ko;
 // 급여 공시를 옮긴 공공기관의 '신입' 금액은 알리오 공시 초임 — 업종 비교의 '신입 영끌'만 2년차 추정이다
 const officialEntry = publicEntryWon(company.id);
 const entryTotal =
 company.salary.entry.base + (company.salary.entry.incentive.avgAmount || 0);

 return (
 <section data-msy-module="company-insights" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
 {/* 업종 평균 대비 */}
 {benchmark && (
 <div className="p-6 sm:p-8 bg-white rounded-3xl border border-canvas-200">
 <h2 className="text-xl sm:text-2xl font-black text-navy mb-2 flex items-center gap-2">
 <TrendingUp className="w-5 h-5 text-electric" />
 같은 업종({industryLabelKo(company.industry)}) 평균 대비
 </h2>
 <p className="text-sm text-faint-blue mb-6">
 표본 {benchmark.sampleSize}개 회사 비교
 </p>
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
 <div data-ms-scene="" className="relative p-5 bg-canvas rounded-2xl">
 {/* 아래 여백에 놓인 두 줄 — 파란 줄이 이 회사, 회색 줄이 업종 평균. 높이는 그대로다 */}
 <PairLines own={entryTotal} average={benchmark.averageEntry} className="inset-x-5 bottom-[6px]" />
 <p className="text-xs text-faint-blue font-bold mb-2">
 신입 영끌 평균
 </p>
 <p data-ms-count="" className="text-2xl font-black text-navy mb-1">
 {formatSalaryKorean(benchmark.averageEntry)}
 </p>
 <p
 className={`text-xs font-bold ${
 entryTotal > benchmark.averageEntry
 ? "text-green-700"
 : "text-red-600"
 }`}
 >
 {koName}: {formatSalaryKorean(entryTotal)} (
 {entryTotal > benchmark.averageEntry ? "+" : ""}
 {Math.round(((entryTotal - benchmark.averageEntry) / benchmark.averageEntry) * 100)}%)
 </p>
 </div>
 <div data-ms-scene="" className="relative p-5 bg-canvas rounded-2xl">
 <PairLines own={company.salary.senior.base + (company.salary.senior.incentive.avgAmount || 0)} average={benchmark.averageSenior} className="inset-x-5 bottom-[6px]" />
 <p className="text-xs text-faint-blue font-bold mb-2">
 시니어 영끌 평균
 </p>
 <p data-ms-count="" className="text-2xl font-black text-navy mb-1">
 {formatSalaryKorean(benchmark.averageSenior)}
 </p>
 <p className="text-xs text-faint-blue">
 {/* 신입 영끌 기준 순위(아래 '업종 연봉 순위'와 같은 값) — 시니어 순위처럼 읽히지 않게 기준을 밝힌다 */}
 신입 기준 업종 내 {getIndustryRanking(company)?.myRank}위
 </p>
 </div>
 </div>
 </div>
 )}

 {/* 같은 연봉대 cross-link */}
 {similarCompanies.length > 0 && (
 <div>
 <h2 className="text-xl sm:text-2xl font-black text-navy mb-2 flex items-center gap-2">
 <Building2 className="w-5 h-5 text-electric" />
 비슷한 연봉대 회사 {similarCompanies.length}개
 </h2>
 <p className="text-sm text-faint-blue mb-6">
 {josa(koName, "과/와")}{officialEntry ? " 신입 영끌이" : " 신입 연봉이"} ±15% 범위 내인 회사
 </p>
 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3">
 {similarCompanies.map((peer) => {
 const peerTotal =
 peer.salary.entry.base + (peer.salary.entry.incentive.avgAmount || 0);
 return (
 <Link
 key={peer.id}
 href={`/salary-db/${peer.id}`}
 // 휴대폰에서는 한 줄: 왼쪽에 이름과 업종, 오른쪽에 금액(종전 카드 다섯 장이 690px 였다, 2026-12-27). 넓은 화면은 종전 카드
 className="group grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-3 px-4 py-3 bg-white rounded-2xl border border-canvas-200 hover:border-electric transition-colors sm:block sm:p-5"
 >
 <p className="order-2 col-start-1 row-start-2 text-xs text-faint-blue font-bold sm:mb-1">
 {industryLabelKo(peer.industry)}
 </p>
 <p className="col-start-1 row-start-1 truncate font-black text-navy text-sm sm:mb-2 sm:whitespace-normal group-hover:text-electric transition-colors">
 {peer.name.ko}
 </p>
 <p className="col-start-2 row-span-2 row-start-1 whitespace-nowrap text-base font-bold text-electric sm:mb-1">
 {formatSalaryKorean(peerTotal)}
 </p>
 <div className="col-start-3 row-span-2 row-start-1 flex items-center gap-1 text-xs font-bold text-faint-blue group-hover:text-electric sm:mt-3 transition-colors">
 <span className="max-sm:sr-only">자세히 보기</span>
 <ArrowRight className="w-4 h-4 sm:w-3 sm:h-3 group-hover:translate-x-0.5 transition-transform" />
 </div>
 </Link>
 );
 })}
 </div>
 </div>
 )}

 {/* 다음 액션 CTA */}
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
 <Link
 href="/home-loan"
 className="p-6 bg-electric rounded-3xl text-white hover:bg-blue-600 transition-colors"
 >
 <Award className="w-6 h-6 opacity-70 mb-3" />
 <p className="font-black text-lg mb-2">
 이 연봉으로 받을 수 있는 대출
 </p>
 <p className="text-sm opacity-90">
 신입 {formatSalaryKorean(officialEntry ?? entryTotal)} 기준 DSR 40% 한도 시뮬
 </p>
 </Link>
 <Link
 href="/year-end-tax"
 className="p-6 bg-white border border-canvas-200 rounded-3xl text-navy hover:border-electric transition-colors"
 >
 <TrendingUp className="w-6 h-6 text-electric mb-3" />
 <p className="font-black text-lg mb-2">
 연말정산 환급금 미리 보기
 </p>
 <p className="text-sm text-muted-blue">
 {koName} 연봉 기준 13월의 월급 시뮬
 </p>
 </Link>
 </div>
 </section>
 );
}
