import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import { Metadata } from 'next';
import RankClient from './RankClient';
import { staticRouteLastModified } from '@/app/sitemap';
import { buildPageMetadata } from '@/lib/seo';
import { OFFICIAL_WAGE_STATS, salaryAtTop } from '@/data/officialWageStats';
import { formatManwonKorean } from '@/lib/manwonFormat';
import { datasetLd, faqLd } from '@/lib/structuredData';
import { PERCENTILE_FAQ } from '@/components/wage/percentileFaq';
import JsonLd from '@/components/JsonLd';

const { year } = OFFICIAL_WAGE_STATS;
const need = (topPercent: number) => formatManwonKorean(salaryAtTop(topPercent));

export const metadata: Metadata = buildPageMetadata({
 title: `연봉 백분위표 ${CURRENT_RATES_YEAR} — 상위 1%부터 100%까지 얼마?`,
 description: `상위 10%에 들려면 연봉 약 ${need(10)}, 상위 1%는 약 ${need(1)}입니다(국세청 ${year}년 귀속으로 셈). 1%씩 나눈 연봉 백분위표와 상위 0.1% 단위 표, 구간별 급여와 소득세 비중을 실었습니다.`,
 path: '/fun/rank',
 keywords: ['연봉 백분위', '연봉 백분위표', '연봉 상위 10프로', '연봉 상위 1프로', '근로소득 백분위', '근로소득 천분위', '중위 연봉'],
});

const jsonLd = {
 "@context": "https://schema.org",
 "@type": "WebApplication",
 "name": "연봉 백분위표",
 "description": "상위 몇 %를 넣으면 거기에 드는 연봉을 국세청 근로소득 통계로 셈해 보여 줍니다.",
 "url": "https://www.moneysalary.com/fun/rank",
 "dateModified": staticRouteLastModified("/fun/rank"),
 "applicationCategory": "FinanceApplication",
 "operatingSystem": "All",
 "offers": {
 "@type": "Offer",
 "price": "0",
 "priceCurrency": "KRW"
 }
};

const dataset = datasetLd({
 name: "근로소득 백분위(2024년 귀속)와 10분위(2025년 귀속)",
 description: "국세청 근로소득 연말정산 통계의 상위 비율별 총급여 평균과 급여·소득세 비중",
 url: "/fun/rank",
 temporalCoverage: "2024/2025",
 dateModified: staticRouteLastModified("/fun/rank").toISOString(),
 citation: { name: "국세청 근로소득 백분위(천분위) 자료", url: "https://www.data.go.kr/data/15082063/fileData.do" },
 variableMeasured: ["묶음 평균 총급여", "급여 비중", "소득세 비중"],
});

export default function SalaryRankPage() {
 return (
 <>
 <JsonLd data={[jsonLd, dataset, faqLd(PERCENTILE_FAQ)]} />
 <RankClient />
 </>
 );
}
