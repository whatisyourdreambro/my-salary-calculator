import { Metadata } from 'next';
import RankClient from './RankClient';
import { buildPageMetadata } from '@/lib/seo';
import { OFFICIAL_WAGE_STATS } from '@/data/officialWageStats';
import JsonLd from '@/components/JsonLd';

export const metadata: Metadata = buildPageMetadata({
 title: '연봉 분포 시뮬레이터 - 내 연봉은 상위 몇 %? 자체 참고 구간 간단 버전',
 description: `고정된 자체 참고 구간으로 내 연봉이 상위 몇 %쯤인지 가볍게 시뮬레이션해보세요. 공식 전국 백분위가 아니며, 비교할 수 있게 국세청 ${OFFICIAL_WAGE_STATS.year}년 귀속 통계의 상위 10~40%·중위·평균 총급여를 함께 실었습니다.`,
 path: '/fun/rank',
 keywords: ['연봉 순위', '연봉 백분위', '연봉 상위 퍼센트', '연봉 분포'],
});

const jsonLd = {
 "@context": "https://schema.org",
 "@type": "WebApplication",
 "name": "연봉 분포 시뮬레이터",
 "description": "고정된 자체 참고 구간으로 연봉을 분류하는 재미용 도구이며 공식 전국 백분위가 아닙니다.",
 "applicationCategory": "FinanceApplication",
 "operatingSystem": "All",
 "offers": {
 "@type": "Offer",
 "price": "0",
 "priceCurrency": "KRW"
 }
};

export default function SalaryRankPage() {
 return (
 <>
 <JsonLd data={jsonLd} />
 <RankClient />
 </>
 );
}
