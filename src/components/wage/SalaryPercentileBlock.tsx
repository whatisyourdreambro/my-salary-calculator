// /salary/[amount] 의 마지막 본문 광고 아래 — "연봉 ○○ 상위 몇 %" 를 이 금액으로 답한다. 서버에서만 그린다.
import Link from "@/components/AppLink";
import StatTable from "@/components/wage/StatTable";
import { AGES_2025 } from "@/data/officialWageGroups.generated";
import { NON_TAXABLE_MEAL_MANWON, OFFICIAL_WAGE_STATS, grossOfSalary, salaryTopPercent, topPercentLabel } from "@/data/officialWageStats";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { peopleAboveText, versus } from "@/lib/salaryRankText";
import { formatSalaryKorean } from "@/lib/seo";
import { getSalaryNeighborAmounts } from "@/lib/salaryStaticParams";

const { year, sourceHref } = OFFICIAL_WAGE_STATS;
const link = "font-bold text-electric underline underline-offset-4";

export default function SalaryPercentileBlock({ amount }: { amount: number }) {
  const annual = Math.round(amount / 10_000);
  const gross = grossOfSalary(annual);
  const top = salaryTopPercent(annual);
  // 바로 위·아래 두 금액씩 — '다른 연봉 리포트'와 같은 격자라 없는 쪽으로 가지 않는다
  const neighbors = getSalaryNeighborAmounts(amount);
  const nearby = [...neighbors.filter((a) => a < amount).slice(-2), amount, ...neighbors.filter((a) => a > amount).slice(0, 2)];

  return (
    <section aria-labelledby="salary-percentile-title" data-msy-module="salary-percentile" className="px-2 sm:px-6">
      <h2 id="salary-percentile-title" className="text-lg font-black text-navy">{`연봉 ${formatSalaryKorean(amount)}은 상위 몇 %일까요?`}</h2>
      <p className="mt-2 text-sm leading-7 text-muted-blue">
        {`상위 ${topPercentLabel(top)}입니다. ${peopleAboveText(top)} 식대 ${NON_TAXABLE_MEAL_MANWON}만원을 뺀 총급여 ${formatManwonKorean(gross)}을 국세청 ${year}년 귀속 통계와 견준 값입니다.`}
      </p>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <StatTable
          caption={`연봉 ${formatSalaryKorean(amount)} 둘레의 상위 비율(국세청 ${year}년 귀속)`}
          head={["세전 연봉", "상위"]}
          rows={nearby.map((a) => [
            a === amount ? formatSalaryKorean(a) : <Link key={a} href={`/salary/${a}`} className={link}>{formatSalaryKorean(a)}</Link>,
            topPercentLabel(salaryTopPercent(Math.round(a / 10_000))),
          ])}
          strongRow={nearby.indexOf(amount)}
        />
        <StatTable
          caption={`나이대별 평균 총급여와 견준 값(국세청 ${year}년 귀속)`}
          head={["나이대 평균", "총급여", "이 연봉은"]}
          rows={AGES_2025.slice(0, 5).map(([age, , mean]) => [age, formatManwonKorean(mean), versus(gross, mean)])}
        />
      </div>
      <p className="mt-3 text-sm leading-7 text-muted-blue">
        <Link href="/fun/salary-rank" className={link}>내 연봉 순위 계산하기</Link>{" · "}
        <Link href="/career-stages-2026" className={link}>나이별 평균 연봉</Link>{" · "}
        <a href={sourceHref} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-4">{`국세통계포털 ${year}년 귀속`}</a>
      </p>
    </section>
  );
}
