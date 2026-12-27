// /industry 의 마지막 광고 아래 — 국세청 업태별 평균 연봉. 서버에서만 그린다.
import StatTable from "@/components/wage/StatTable";
import PayRankLine from "@/components/wage/PayRankLine";
import WageSource from "@/components/wage/WageSource";
import { BUSINESS_2025 } from "@/data/officialWageGroups.generated";
import { OFFICIAL_WAGE_STATS } from "@/data/officialWageStats";
import { formatManwonKorean } from "@/lib/manwonFormat";

const { year, meanManwon, over100m } = OFFICIAL_WAGE_STATS;

export default function BusinessPayTable() {
  const [top] = BUSINESS_2025;
  return (
    <section aria-labelledby="business-pay-title" data-msy-module="business-pay" className="mt-10">
      <h2 id="business-pay-title" className="text-xl font-black text-navy">{`국세청 통계로 본 업종별 평균 연봉 (${year}년 귀속)`}</h2>
      <p className="mt-2 text-sm leading-7 text-muted-blue">
        {`${top[0]} 근로자의 평균 총급여가 ${formatManwonKorean(top[2])}으로 가장 높고, ${top[3]}%가 1억원을 넘게 받았습니다. 회사가 속한 업태를 국세청이 나눈 이름 그대로 적었습니다. 위 카드의 업계 구분과 다르고, 위 카드의 금액은 자체 추정입니다.`}
      </p>
      <StatTable
        className="mt-4"
        caption={`업태별 평균 총급여(국세청 ${year}년 귀속)`}
        head={["업태", "평균 연봉", "1억 넘는 사람"]}
        rows={[...BUSINESS_2025.map(([name, , mean, over]) => [name, formatManwonKorean(mean), `${over.toFixed(1)}%`]), ["전체", formatManwonKorean(meanManwon), `${over100m.sharePercent.toFixed(1)}%`]]}
        strongRow={BUSINESS_2025.length}
        bars={[...BUSINESS_2025.map(([, , mean]) => mean / top[2]), meanManwon / top[2]]}
      />
      <PayRankLine className="mt-4" label={`${top[0]} 평균`} manwon={top[2]} basis="gross" />
      <WageSource className="mt-2" />
    </section>
  );
}
