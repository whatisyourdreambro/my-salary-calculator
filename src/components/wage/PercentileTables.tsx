"use client";

// /fun/rank 의 마지막 광고 아래 — 10분위 표(2025년 귀속)와 1% 단위 표(2024년 귀속). FunOfficialWageStats 가 이 쪽에서만 불러온다.
import Link from "@/components/AppLink";
import StatTable from "@/components/wage/StatTable";
import WageFaq from "@/components/wage/WageFaq";
import WageSource, { SourceLink } from "@/components/wage/WageSource";
import { PERCENTILE_FAQ } from "@/components/wage/percentileFaq";
import { OFFICIAL_WAGE_STATS, grossAtTop, roundPay, salaryAtTop } from "@/data/officialWageStats";
import { GROUP_BORDERS_2024, GROUP_PAY_2024, GROUP_TAX_2024, WAGE_FILERS_2024, WAGE_TENTHS_2025 } from "@/data/officialWageTable.generated";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { peopleKorean } from "@/lib/salaryRankText";

const { year, filers } = OFFICIAL_WAGE_STATS;
const h2 = "text-xl font-black text-navy";
const lead = "mt-2 text-sm leading-7 text-muted-blue";
const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);

/** 위에서부터 0.1% 묶음 열 개, 1% 묶음 99개 — [상위 몇 % 까지, 사람] */
const GROUPS = GROUP_PAY_2024.map((_, i): [number, number] => (i < 10 ? [(i + 1) / 10, WAGE_FILERS_2024 / 1000] : [i - 8, WAGE_FILERS_2024 / 100]));
const totalPay = sum(GROUP_PAY_2024);
const totalTax = sum(GROUP_TAX_2024);
const TOPS = [1, 5, 10, 20, 30, 40, 50];
/** 1억원부터 "1억 9,611" — 칸이 좁아 '만원'은 표 머리에 적는다 */
const short = (manwon: number) => formatManwonKorean(manwon).replace(/만?원$/, "");
const share = (part: number, total: number) => `${((part / total) * 100).toFixed(1)}%`;

export default function PercentileTables() {
  return (
    <div className="space-y-12">
      {/* 쪽 위의 언덕(RankClient)이 하나씩 보여 주는 값을 한눈에 */}
      <section aria-labelledby="tops-title">
        <h2 id="tops-title" className={h2}>{`상위 1%, 10%, 50%는 얼마부터일까 (${year}년 귀속)`}</h2>
        <p className={lead}>그 비율에 드는 가장 낮은 연봉을 통계로 셈했습니다. 총급여는 비과세 식대를 뺀 금액입니다.</p>
        <StatTable
          className="mt-4"
          caption={`상위 비율에 드는 연봉(국세청 ${year}년 귀속으로 셈한 값)`}
          head={["상위", "연봉(식대 포함)", "총급여"]}
          rows={TOPS.map((top) => [`상위 ${top}%`, `약 ${formatManwonKorean(salaryAtTop(top))}`, `약 ${formatManwonKorean(grossAtTop(top))}`])}
          bars={TOPS.map((top) => salaryAtTop(top) / salaryAtTop(TOPS[0]))}
        />
      </section>

      <section aria-labelledby="tenths-title">
        <h2 id="tenths-title" className={h2}>{`상위 10%씩 나눈 평균 연봉 (${year}년 귀속)`}</h2>
        <p className={lead}>{`연말정산을 신고한 ${peopleKorean(filers)}을 급여 순서로 열 묶음으로 나눈 국세청 통계입니다. 한 묶음은 약 ${Math.round(filers / 100_000).toLocaleString("ko-KR")}만 명입니다.`}</p>
        <StatTable
          className="mt-4"
          caption={`10분위별 평균 총급여와 급여·소득세 비중(국세청 ${year}년 귀속)`}
          head={["구간", "평균 총급여", "급여 비중", "소득세 비중"]}
          rows={WAGE_TENTHS_2025.map(([mean, pay, tax], i) => [i === 0 ? "상위 10%" : `${i * 10}~${(i + 1) * 10}%`, formatManwonKorean(mean), `${pay.toFixed(1)}%`, `${tax.toFixed(1)}%`])}
          bars={WAGE_TENTHS_2025.map(([mean]) => mean / WAGE_TENTHS_2025[0][0])}
        />
      </section>

      <section aria-labelledby="percent-table-title">
        <h2 id="percent-table-title" className={h2}>연봉 백분위표: 상위 0.1%~100% (2024년 귀속)</h2>
        <p className={lead}>{`1% 단위로 나눈 자료는 2024년 귀속이 가장 새것입니다. ${peopleKorean(WAGE_FILERS_2024)}을 총급여 순서로 나눴고, 1% 묶음 하나는 약 21만 명입니다. '평균'은 그 묶음에 든 사람들의 평균, '누적'은 맨 위부터 그 줄까지 더한 비중입니다.`}</p>
        <StatTable
          className="mt-4"
          caption="상위 비율별 총급여(국세청 2024년 귀속)"
          head={["상위", "여기부터(만원)", "평균(만원)", "급여 누적", "세금 누적"]}
          rows={GROUPS.map(([upTo, people], i) => [
            `${upTo}%`,
            i < GROUP_BORDERS_2024.length ? short(roundPay(GROUP_BORDERS_2024[i])) : "0",
            short(Math.round((GROUP_PAY_2024[i] * 10_000) / people)),
            share(sum(GROUP_PAY_2024.slice(0, i + 1)), totalPay),
            share(sum(GROUP_TAX_2024.slice(0, i + 1)), totalTax),
          ])}
        />
        <p className="mt-3 text-xs leading-6 text-muted-blue">
          평균은 발표된 묶음의 급여 합계를 사람 수로 나눈 값입니다. &lsquo;여기부터&rsquo;는 발표되지 않아 묶음의 합계와 급여 구간별 인원으로 셈해 반올림한 값입니다. 출처: <SourceLink href="https://www.data.go.kr/data/15082063/fileData.do">국세청 근로소득 백분위(천분위) 자료, 2024년 귀속(공공데이터포털)</SourceLink>
        </p>
      </section>

      <section aria-labelledby="percentile-faq">
        <h2 id="percentile-faq" className={h2}>자주 묻는 질문</h2>
        <WageFaq items={PERCENTILE_FAQ} />
        <p className="mt-4 text-sm"><Link href="/career-stages-2026" className="font-bold text-electric underline underline-offset-4">나이별 평균 연봉과 세후 월급 보기 →</Link></p>
        <WageSource className="mt-4" />
      </section>
    </div>
  );
}
