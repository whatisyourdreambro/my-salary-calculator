// src/components/BigCompanyRankingMore.tsx
//
// 대기업 연봉 순위(/salary-db/ranking)의 마지막 광고 아래 — 31~100위, 초봉을 확인한 자료, 셈한 방법과 빠진 회사, 업종별 순위 링크,
// 종전 본 표였던 시니어(과장·차장급) 추정 순위(접힘) (2026-12-26). 순위와 금액은 본 쪽과 같은 bigCompanyRanking.ts 에서 나온다.
// 병렬 라우트 @below 로만 들어간다 — 광고 위로 옮기지 말 것. ★ 서버 전용.
import Link from "@/components/AppLink";
import BigCompanyTable, { BIG_TOP_ROWS_ID } from "@/components/BigCompanyTable";
import ConfirmedEntryTable, { CONFIRMED_ENTRY_NOTE } from "@/components/ConfirmedEntryTable";
import RankFilter from "@/components/RankFilter";
import { RowBar } from "@/components/motion/RowBar";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import { josaParticle } from "@/lib/josa";
import { formatManwonKorean, formatManwonShort } from "@/lib/manwonFormat";
import {
  BIG_MIN_EMPLOYEES,
  BIG_OPEN_ROWS,
  BIG_RANK_ROWS,
  bigCompanyCount,
  bigCompanyRows,
  divergedBigCompanies,
  unlistedBigCompanies,
  type AbsentCompany,
} from "@/lib/salary-data/bigCompanyRanking";
import { ENTRY_FIT } from "@/lib/salary-data/careerEstimate";
import { DART_RANKING_DATE, DART_RANKING_YEAR, industryButtons } from "@/lib/salary-data/dartRanking";
import { RANKING_DIVERGENCE_MAX_PCT } from "@/lib/salary-data/dartRankingGuards";
import { confirmedEntries, type ConfirmedEntry } from "@/lib/salary-data/entryPay";
import { INDUSTRY_WORDS } from "@/lib/salary-data/industryWords";
import { seniorRankingRows } from "@/lib/salary-data/seniorRanking";
import "../app/salary-db/looks.css";

/** 고를 업종 — 100위 안에 두 곳 이상 있는 업종만, 많은 차례 */
const groups = [...bigCompanyRows.reduce((map, row) => map.set(row.industry, (map.get(row.industry) ?? 0) + 1), new Map<string, number>())]
  .map(([name, count]) => ({ name, count }))
  .filter((item) => item.count > 1)
  .sort((a, b) => b.count - a.count);
const BODY = "big-rest-rows";

const box = "rounded-2xl border border-canvas-200 bg-white p-5 sm:p-6";
const heading = "mb-3 text-lg font-black text-navy sm:text-xl";
const count = (n: number) => n.toLocaleString("ko-KR");

/** '메리츠화재(1억 4,397만원)·신한카드(1억 3,697만원)는' */
const listed = (companies: readonly AbsentCompany[]) =>
  `${companies.map((company) => `${company.name}(${formatManwonKorean(company.manwon)})`).join("·")}${josaParticle(companies[companies.length - 1].name, "은/는")}`;

export default function BigCompanyRankingMore() {
  const confirmed = bigCompanyRows
    .flatMap((row) => (row.companyId ? (confirmedEntries.get(row.companyId) ?? []) : []) as ConfirmedEntry[])
    .sort((a, b) => b.manwon - a.manwon);
  const fitted = bigCompanyRows.filter((row) => !row.companyId).length;
  return (
    <div data-msy-module="ranking-more" className="mx-auto max-w-3xl space-y-6 px-4 pb-8 sm:px-6">
      <section aria-labelledby="big-rest">
        <h2 id="big-rest" className={`${heading} scroll-mt-24`}>{`대기업 연봉 순위 ${BIG_OPEN_ROWS + 1}~${BIG_RANK_ROWS}위`}</h2>
        {/* 업종을 고르거나 이름을 치면 1위부터 100위까지에서 찾는다. 1~30위 줄은 그때 위 표에서 베껴 온다 */}
        <RankFilter target={BODY} above={BIG_TOP_ROWS_ID} groups={groups} />
        <div className="ms-bars overflow-hidden rounded-2xl border border-canvas-200 bg-white">
          <BigCompanyTable
            rows={bigCompanyRows.slice(BIG_OPEN_ROWS)}
            top={bigCompanyRows[0].avgSalaryManwon}
            bodyId={BODY}
            caption={`대기업 평균연봉 순위 ${BIG_OPEN_ROWS + 1}위부터 ${BIG_RANK_ROWS}위`}
          />
        </div>
      </section>

      <section className={box} aria-labelledby="big-confirmed">
        <h2 id="big-confirmed" className={heading}>신입 초봉을 확인한 회사</h2>
        <p className="text-sm leading-7 text-muted-blue">
          {`${BIG_RANK_ROWS}위 안에서 보도, 회사 보고서, 공공기관 공시로 초봉을 확인한 곳입니다. ${CONFIRMED_ENTRY_NOTE} 나머지는 '약'을 붙인 추정입니다.`}
        </p>
        <ConfirmedEntryTable entries={confirmed} caption="신입 초봉을 확인한 대기업과 출처" />
      </section>

      <section className={box} aria-labelledby="big-method">
        <h2 id="big-method" className={heading}>순위와 신입 연봉은 이렇게 셈했습니다</h2>
        <div className="space-y-2 text-sm leading-7 text-muted-blue">
          <p>
            {`${DART_RANKING_YEAR} 사업연도 사업보고서의 「직원 등의 현황」에서 연간 급여총액을 직원 수로 나눴습니다(등기임원 제외). 직원이 ${count(BIG_MIN_EMPLOYEES)}명 이상인 공시기업 ${count(bigCompanyCount)}곳을 견줬고, 본사 직원만 있는 지주회사는 이 기준에 들지 않습니다. 종목코드가 있는 회사 기준이며 현재 상장 여부는 보증하지 않습니다. 데이터 기준일은 ${DART_RANKING_DATE}입니다.`}
          </p>
          <p>
            {`${listed(divergedBigCompanies)} 회사가 적은 1인 평균 급여(괄호 안)와 급여총액을 직원 수로 나눈 값이 ${RANKING_DIVERGENCE_MAX_PCT}% 넘게 달라 뺐습니다. ${listed(unlistedBigCompanies.slice(0, 5))} 상장사가 아니라서 뺐습니다. `}
            <Link href="/insights/listed-avg-salary-top100-2026" className="font-bold text-electric hover:underline">
              상장하지 않은 회사와 작은 회사까지 넣은 평균연봉 TOP 100 →
            </Link>
          </p>
          <p>
            {`신입은 성과급을 더한 첫해 총액입니다. 회사별 연봉 페이지가 있는 곳은 그 페이지에 적은 추정과 같은 값이고, 없는 ${fitted}곳은 공시 평균연봉으로 어림했습니다. 이 어림은 초봉이 확인된 ${ENTRY_FIT.companies}개 회사에서 평균 ${ENTRY_FIT.meanErrorPct}% 빗나갔습니다.`}
          </p>
          <p>{`세후 월급은 평균연봉을 열두 달로 나눠 ${CURRENT_RATES_YEAR}년 요율로 셈했습니다. 본인 1명, 비과세 식대 월 20만원 기준입니다.`}</p>
        </div>
      </section>

      <section className={box} aria-labelledby="big-industries">
        <h2 id="big-industries" className={heading}>업종별 연봉 순위</h2>
        <div className="flex flex-wrap gap-2">
          {industryButtons.map((industry) => (
            <Link
              key={industry.industryId}
              href={`/salary-db/listed/industry/${industry.industryId}`}
              className="rounded-full border border-canvas-200 bg-canvas-50 firm-px-3-5-2 text-sm font-bold text-navy transition hover:border-primary"
            >
              {INDUSTRY_WORDS[industry.industryId].word}
            </Link>
          ))}
        </div>
      </section>

      <details className={box}>
        <summary className="cursor-pointer break-keep text-base font-black text-navy">시니어(과장·차장급) 추정 순위 30곳</summary>
        <p className="mt-3 text-sm leading-7 text-muted-blue">
          공시가 아니라 이 사이트의 직급별 추정입니다. 공개된 정보와 업계 통념으로 본 2026년 기본급에 평균 성과급을 더했고, 위의 공시 평균연봉과
          견줄 수 없습니다. 상장하지 않은 회사와 외국계 회사가 들어 있습니다.
        </p>
        <div className="ms-bars">
        <table className="mt-2 w-full">
          <caption className="sr-only">시니어 직급의 추정 기본급과 총보상 순위</caption>
          <thead>
            <tr className="whitespace-nowrap border-b border-canvas-200 text-xs text-faint-blue">
              <th scope="col" className="bg-transparent py-2 pl-0 pr-2 text-left text-xs font-bold">순위</th>
              <th scope="col" className="bg-transparent px-2 py-2 text-left text-xs font-bold">회사</th>
              <th scope="col" className="hidden bg-transparent px-2 py-2 text-right text-xs font-bold sm:table-cell">기본급</th>
              <th scope="col" className="bg-transparent py-2 pl-2 pr-0 text-right text-xs font-bold">총보상(추정)</th>
            </tr>
          </thead>
          <tbody>
            {seniorRankingRows.map((row, index) => (
              <tr key={row.id} className="border-b border-canvas-200/60 last:border-0">
                <td className="relative py-2 pl-1 pr-2 text-sm font-bold tabular-nums text-faint-blue"><RowBar value={row.totalManwon / seniorRankingRows[0].totalManwon} />{index + 1}</td>
                <td className="px-2 py-2 text-sm font-bold leading-5 text-navy">
                  <Link href={`/salary-db/${row.id}`} className="hover:text-electric hover:underline">{row.name}</Link>
                  <span className="block text-[11px] font-medium text-faint-blue">{row.label}</span>
                </td>
                <td className="hidden whitespace-nowrap px-2 py-2 text-right text-sm tabular-nums text-muted-blue sm:table-cell">약 {formatManwonShort(row.baseManwon)}</td>
                <td className="whitespace-nowrap py-2 pl-2 pr-0 text-right text-sm font-bold tabular-nums text-navy">약 {formatManwonShort(row.totalManwon)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </details>
    </div>
  );
}
