"use client";

// /fun/salary-rank 의 마지막 광고 아래 — '연봉 ○○ 상위 몇 %' 를 묻는 말마다 표 하나씩. FunOfficialWageStats 가 이 쪽에서만 불러온다.
import Link from "@/components/AppLink";
import StatTable from "@/components/wage/StatTable";
import WageFaq from "@/components/wage/WageFaq";
import WageSource, { MEAL_NOTE, MODS_SOURCE, SourceLink } from "@/components/wage/WageSource";
import { SALARY_RANK_FAQ, peerMonthlyAtTop } from "@/components/wage/salaryRankFaq";
import { PEER_AGES } from "@/data/officialWageCurve.generated";
import { OFFICIAL_WAGE_STATS, grossAtTop, grossTopPercent, salaryAtTop, salaryTopPercent, topPercentLabel } from "@/data/officialWageStats";
import { formatManwonKorean } from "@/lib/manwonFormat";

const { year } = OFFICIAL_WAGE_STATS;
const SALARIES = [3_000, 3_500, 4_000, 4_500, 5_000, 5_500, 6_000, 6_500, 7_000, 7_500, 8_000, 8_500, 9_000, 9_500, 10_000, 12_000, 15_000, 20_000];
const MONTHLY = [200, 250, 300, 350, 400, 450, 500, 600, 700, 800, 1_000];
const TOPS = [1, 5, 10, 15, 20, 25, 30, 40, 50, 60, 70, 80, 90];
const rowLink = "font-bold text-electric underline underline-offset-4";
const h2 = "text-xl font-black text-navy";
const lead = "mt-2 text-sm leading-7 text-muted-blue";

export default function SalaryRankTables() {
  return (
    <div className="space-y-12">
      <section aria-labelledby="rank-by-salary">
        <h2 id="rank-by-salary" className={h2}>연봉 5,000만원, 1억원은 상위 몇 %?</h2>
        <p className={lead}>{`${MEAL_NOTE} 식대가 없는 연봉이면 오른쪽 칸을 보면 됩니다. 연봉을 누르면 세후 월급이 나옵니다.`}</p>
        <StatTable
          className="mt-4"
          caption={`연봉별 상위 비율(국세청 ${year}년 귀속)`}
          head={["세전 연봉", "식대 포함", "식대 없음"]}
          rows={SALARIES.map((annual) => [
            <Link key={annual} href={`/salary/${annual * 10_000}`} className={rowLink}>{formatManwonKorean(annual)}</Link>,
            `상위 ${topPercentLabel(salaryTopPercent(annual))}`,
            topPercentLabel(grossTopPercent(annual)),
          ])}
          bars={SALARIES.map((annual) => 1 - salaryTopPercent(annual) / 100)}
        />
      </section>

      <section aria-labelledby="rank-by-month">
        <h2 id="rank-by-month" className={h2}>월급 300만원, 400만원, 500만원은 상위 몇 %?</h2>
        <p className={lead}>식대 월 20만원이 든 세전 월급을 열두 달 받고 상여금은 없다고 본 값입니다. 월급을 누르면 세후 금액이 나옵니다.</p>
        <StatTable
          className="mt-4"
          caption={`세전 월급별 상위 비율(국세청 ${year}년 귀속)`}
          head={["세전 월급", "상위", "연봉으로"]}
          rows={MONTHLY.map((monthly) => [
            <Link key={monthly} href={`/monthly/${monthly * 10_000}`} className={rowLink}>{formatManwonKorean(monthly)}</Link>,
            `상위 ${topPercentLabel(salaryTopPercent(monthly * 12))}`,
            formatManwonKorean(monthly * 12),
          ])}
          bars={MONTHLY.map((monthly) => 1 - salaryTopPercent(monthly * 12) / 100)}
        />
      </section>

      <section aria-labelledby="pay-by-rank">
        <h2 id="pay-by-rank" className={h2}>상위 10%, 20%, 30%에 들려면 얼마?</h2>
        <p className={lead}>{`${year}년 귀속으로 셈한 금액입니다. 1%씩 나눈 표와 상위 1% 안의 0.1% 단위는 `}<Link href="/fun/rank" className="font-bold text-electric underline underline-offset-4">연봉 백분위표</Link>에 있습니다.</p>
        <StatTable
          className="mt-4"
          caption={`상위 비율에 드는 연봉(국세청 ${year}년 귀속)`}
          head={["상위", "연봉(식대 포함)", "총급여"]}
          rows={TOPS.map((top) => [`상위 ${top}%`, `약 ${formatManwonKorean(salaryAtTop(top))}`, `약 ${formatManwonKorean(grossAtTop(top))}`])}
          bars={TOPS.map((top) => salaryAtTop(top) / salaryAtTop(TOPS[0]))}
        />
      </section>

      <section aria-labelledby="rank-by-age">
        <h2 id="rank-by-age" className={h2}>20대·30대·40대 상위 10%는 월 얼마?</h2>
        <p className={lead}>또래 안에서 견준 세전 월 보수입니다. 중위는 발표된 값이고, 상위 10%와 25%는 발표된 급여 구간의 비중으로 셈한 값입니다. 한 사람이 두 곳에서 일하면 두 번 셉니다.</p>
        <StatTable
          className="mt-4"
          caption="나이대별 상위 10%·25%·중위 월 보수(국가데이터처 2024년 12월)"
          head={["나이", "상위 10%", "상위 25%", "중위"]}
          rows={PEER_AGES.map(([, band, , , , median]) => [
            band,
            ...[10, 25].map((top) => {
              const monthly = peerMonthlyAtTop(band, top);
              return monthly === null ? "1,000만원 넘음" : `약 ${formatManwonKorean(monthly)}`;
            }),
            formatManwonKorean(median),
          ])}
          bars={PEER_AGES.map(([, , , , , median]) => median / Math.max(...PEER_AGES.map((peer) => peer[5])))}
        />
        <p className="mt-3 text-sm leading-7"><Link href="/career-stages-2026" className={rowLink}>나이별 평균 연봉과 세후 월급</Link>{" · "}<Link href="/guides/career-change-mid-level" className={rowLink}>직급별 연봉</Link>{" · "}<Link href="/guides/big-corp-vs-mid-2026" className={rowLink}>대기업·중소기업 평균 연봉</Link></p>
        <p className="mt-2 text-xs leading-6 text-muted-blue">출처: <SourceLink href={MODS_SOURCE.href}>{MODS_SOURCE.name}</SourceLink></p>
      </section>

      <section aria-labelledby="rank-faq">
        <h2 id="rank-faq" className={h2}>자주 묻는 질문</h2>
        <WageFaq items={SALARY_RANK_FAQ} />
        <WageSource className="mt-4">
          <p>국세청은 급여 구간마다 사람 수를 발표합니다. 그래서 비율이 정확한 자리는 구간이 나뉘는 14곳(1,000만~10억원)이고, 그 사이는 2024년 귀속 1% 단위 자료의 모양을 따라 셈했습니다. 발표된 10분위 평균과 견주면 차이가 0.5%를 넘지 않습니다.</p>
        </WageSource>
      </section>
    </div>
  );
}
