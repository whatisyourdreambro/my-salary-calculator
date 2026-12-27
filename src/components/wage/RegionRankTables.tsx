// /region 의 마지막 광고 아래 — 국세청 통계로 본 시·도 순위와 평균이 높은 시·군·구. 서버에서만 그린다.
import Link from "@/components/AppLink";
import StatTable from "@/components/wage/StatTable";
import WageSource from "@/components/wage/WageSource";
import { regionsData } from "@/data/regionsData";
import { OFFICIAL_WAGE_STATS } from "@/data/officialWageStats";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { regionAverage, sortByAverage, topDistricts } from "@/lib/regionAverage";

const { year, meanManwon, over100m } = OFFICIAL_WAGE_STATS;
const link = "font-bold text-electric underline underline-offset-4";
const COUNT = 20;
const idOf = new Map(regionsData.map(({ nameShort, id }) => [nameShort, id]));

export default function RegionRankTables() {
  const provinces = sortByAverage(regionsData).filter((region) => regionAverage(region).official);
  return (
    <div data-msy-module="region-ranking" className="mt-12 space-y-12">
      <section aria-labelledby="province-ranking">
        <h2 id="province-ranking" className="text-xl font-black text-navy">{`시·도별 평균 연봉 순위 (${year}년 귀속)`}</h2>
        <p className="mt-2 text-sm leading-7 text-muted-blue">그 지역에 사는 근로자의 한 해 총급여 평균입니다. 회사가 있는 곳으로 나눈 값이 아닙니다.</p>
        <StatTable
          className="mt-4"
          caption={`시·도별 평균 총급여(국세청 ${year}년 귀속)`}
          head={["시·도", "평균 연봉", "1억 넘는 사람"]}
          rows={[
            ...provinces.map((region, i) => {
              const { manwon, over100mPercent } = regionAverage(region);
              return [<Link key={region.id} href={`/region/${region.id}`} className={link}>{`${i + 1}. ${region.nameShort}`}</Link>, formatManwonKorean(manwon), `${over100mPercent!.toFixed(1)}%`];
            }),
            ["전국", formatManwonKorean(meanManwon), `${over100m.sharePercent.toFixed(1)}%`],
          ]}
          strongRow={provinces.length}
          bars={[...provinces.map((region) => regionAverage(region).manwon), meanManwon].map((manwon) => manwon / regionAverage(provinces[0]).manwon)}
        />
      </section>

      <section aria-labelledby="district-ranking">
        <h2 id="district-ranking" className="text-xl font-black text-navy">{`평균 연봉이 높은 시군구 ${COUNT}곳 (${year}년 귀속)`}</h2>
        <p className="mt-2 text-sm leading-7 text-muted-blue">시·군·구 전체 순위는 각 지역 페이지에 있습니다. 세종은 시·군·구가 없어 위 표에만 나옵니다.</p>
        <StatTable
          className="mt-4"
          caption={`평균 총급여가 높은 시·군·구 ${COUNT}곳(국세청 ${year}년 귀속)`}
          head={["시·군·구", "평균 연봉"]}
          rows={topDistricts(COUNT).map(({ province, name, manwon }, i) => [
            <Link key={`${province} ${name}`} href={`/region/${idOf.get(province)}`} className={link}>{`${i + 1}. ${province} ${name}`}</Link>,
            formatManwonKorean(manwon),
          ])}
          bars={topDistricts(COUNT).map(({ manwon }) => manwon / topDistricts(1)[0].manwon)}
        />
      </section>

      <WageSource>
        <p>광주와 전남은 2026년 7월 1일 전남광주통합특별시로 합쳐졌습니다. {year}년 통계라 나눠 실었습니다.</p>
      </WageSource>
    </div>
  );
}
