// /region/[slug] 의 마지막 광고 아래 — 그 시·도의 시·군·구 평균 연봉(국세청, 사는 곳 기준). 서버에서만 그린다.
import Link from "@/components/AppLink";
import StatTable from "@/components/wage/StatTable";
import WageSource from "@/components/wage/WageSource";
import type { RegionProfile } from "@/data/regionsData";
import { OFFICIAL_WAGE_STATS } from "@/data/officialWageStats";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { regionAverage, regionDistricts } from "@/lib/regionAverage";

const { year, meanManwon } = OFFICIAL_WAGE_STATS;
const link = "font-bold text-electric underline underline-offset-4";

export default function RegionDistrictPay({ region }: { region: RegionProfile }) {
  const { province, home, rows, units } = regionDistricts(region);
  const { official, manwon } = regionAverage(region);
  const homePay = rows.find(([name]) => name === home)?.[1];
  const versusCountry = manwon - meanManwon;
  return (
    <section aria-labelledby="region-district-heading" data-msy-module="region-district-pay" className="mt-10">
      <h2 id="region-district-heading" className="text-xl font-black text-navy">{rows.length ? `${province} ${units}별 평균 연봉 (${year}년 귀속)` : `${province} 평균 연봉 (${year}년 귀속)`}</h2>
      <p className="mt-2 text-sm leading-7 text-muted-blue">
        {home
          ? `${region.nameShort}만 따로 나눈 공식 통계는 없습니다. ${region.nameShort}가 있는 ${home}에 사는 근로자의 평균 총급여는 ${formatManwonKorean(homePay!)}입니다. 그곳에서 일하는 사람이 아니라 그곳에 사는 사람의 평균입니다.`
          : official
            ? `${region.nameShort}에 사는 근로자의 평균 총급여는 ${formatManwonKorean(manwon)}으로 전국 평균 ${formatManwonKorean(meanManwon)}보다 ${formatManwonKorean(Math.abs(versusCountry))} ${versusCountry > 0 ? "많습니다" : "적습니다"}. 회사가 있는 곳이 아니라 사는 곳으로 나눈 통계입니다.${rows.length ? "" : " 세종은 시·군·구가 없어 하나로 셉니다."}`
            : ""}
      </p>
      {rows.length > 0 && (
        <StatTable
          className="mt-4"
          caption={`${province} ${units}별 평균 총급여(국세청 ${year}년 귀속)`}
          head={["순위", "평균 연봉", "전국 평균과 차이"]}
          rows={rows.map(([name, value], i) => [`${i + 1}. ${name}`, formatManwonKorean(value), `${value >= meanManwon ? "+" : "−"}${formatManwonKorean(Math.abs(value - meanManwon))}`])}
          strongRow={home ? rows.findIndex(([name]) => name === home) : undefined}
          bars={rows.map(([, value]) => value / rows[0][1])}
        />
      )}
      {/* 인천광역시 제물포구ㆍ영종구 및 검단구 설치 등에 관한 법률(2026-07-01 시행): 중구·동구를 없애고 서구에서 검단구를 떼어 냈다 */}
      {province === "인천" && (
        <p className="mt-3 text-xs leading-6 text-muted-blue">인천의 중구·동구·서구는 2026년 7월 1일 제물포구·영종구·서구·검단구로 바뀌었습니다. {year}년 통계라 옛 이름으로 실었습니다.</p>
      )}
      {province === "제주" && (
        <p className="mt-3 text-xs leading-6 text-muted-blue">제주시와 서귀포시는 발표된 표에 이름이 서로 바뀌어 있어, 2024년 귀속 표의 인원에 맞춰 바로잡았습니다.</p>
      )}
      <p className="mt-3 text-sm leading-7"><Link href="/region" className={link}>전국 시·도 순위</Link>{" · "}<Link href="/fun/salary-rank" className={link}>내 연봉은 상위 몇 %</Link>{" · "}<Link href="/career-stages-2026" className={link}>나이별 평균 연봉</Link></p>
      <WageSource className="mt-2" />
    </section>
  );
}
