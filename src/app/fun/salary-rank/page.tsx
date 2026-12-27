import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import SalaryRankCalculator from "@/components/calculators/SalaryRankCalculator";
import { Metadata } from "next";
import Link from "@/components/AppLink";
import JsonLd from "@/components/JsonLd";
import { SALARY_RANK_FAQ } from "@/components/wage/salaryRankFaq";
import { staticRouteLastModified } from "@/app/sitemap";
import { OFFICIAL_WAGE_STATS, salaryTopPercent, topPercentLabel } from "@/data/officialWageStats";
import { buildPageMetadata } from "@/lib/seo";
import { faqLd } from "@/lib/structuredData";

const { year, filersManPeople } = OFFICIAL_WAGE_STATS;
const people = `${filersManPeople.toLocaleString("ko-KR")}만 명`;
const label = (annualManwon: number) => topPercentLabel(salaryTopPercent(annualManwon));

export const metadata: Metadata = buildPageMetadata({
 title: `연봉 상위 퍼센트 계산기 ${CURRENT_RATES_YEAR} — 내 연봉 순위·백분위`,
 description: `연봉 5,000만원은 상위 ${label(5_000)}, 1억원은 상위 ${label(10_000)}입니다. 내 연봉을 넣으면 근로자 ${people} 가운데 상위 몇 %인지, 또래 평균·중위와 얼마나 다른지 바로 나옵니다. 국세청 ${year}년 귀속.`,
 path: "/fun/salary-rank",
 keywords: ["연봉 상위 퍼센트 계산기", "연봉 순위 계산기", "내 연봉 순위", "연봉 상위 몇 프로", "연봉 백분위", "나이별 연봉 순위"],
});

const jsonLd = {
 "@context": "https://schema.org",
 "@type": "WebApplication",
 "name": "연봉 상위 퍼센트 계산기",
 "description": `연봉을 국세청 ${year}년 귀속 근로소득 통계와 견줘 상위 몇 %인지 셈합니다.`,
 "url": "https://www.moneysalary.com/fun/salary-rank",
 "dateModified": staticRouteLastModified("/fun/salary-rank"),
 "applicationCategory": "FinanceApplication",
 "operatingSystem": "All",
 "offers": { "@type": "Offer", "price": "0", "priceCurrency": "KRW" },
};

export default function SalaryRankPage() {
 return (
 <main className="w-full min-h-screen bg-canvas pt-24 px-4 pb-20 font-sans">
 <JsonLd data={[jsonLd, faqLd(SALARY_RANK_FAQ)]} />
 <div data-ms-enter="each" className="text-center mb-5 max-w-2xl mx-auto sm:mb-8">
 <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-navy mb-2 sm:mb-3">
 연봉 상위 퍼센트 계산기
 </h1>
 <p className="text-[15px] leading-6 sm:text-lg sm:leading-7 text-faint-blue font-medium">
 {`연봉 5,000만원은 상위 ${label(5_000)}, 7,000만원은 ${label(7_000)}, 1억원은 ${label(10_000)}입니다(국세청 ${year}년 귀속). 근로자 ${people} 가운데 내 자리를 찾아보세요.`}
 </p>
 </div>

 <SalaryRankCalculator />

 {/* 자매 도구 상호 링크 */}
 <div className="max-w-2xl mx-auto mt-10 text-center">
 <Link
 href="/fun/rank"
 className="inline-flex items-center gap-2 text-sm font-bold text-electric hover:underline"
 >
 상위 10%는 연봉 얼마? 1%부터 100%까지 백분위표 →
 </Link>
 </div>
 </main>
 );
}
