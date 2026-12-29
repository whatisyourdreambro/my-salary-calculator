// src/components/IndustryRankingMore.tsx
//
// 업종 순위 쪽(/salary-db/listed/industry/[industryId])의 마지막 광고 아래 — 초봉이 높은 열 곳과 낮은 다섯 곳, 초봉이 확인된 회사, 어림한 법, 질문답 (2026-12-26).
// '증권사 초봉'처럼 신입 금액을 찾는 사람 몫이다. 어림은 본 쪽 표와 같은 식(careerEstimate)이고, 확인된 초봉은 출처와 해를 함께 적는다.
// 질문답은 본 쪽의 구조화 데이터와 같은 함수(industryFaq)에서 나온다.
// 병렬 라우트 @below 로만 들어간다 — 광고 위로 옮기지 말 것. ★ 서버 전용.
import { ChevronDown } from "lucide-react";
import Link from "@/components/AppLink";
import ConfirmedEntryTable, { CONFIRMED_ENTRY_NOTE } from "@/components/ConfirmedEntryTable";
import ListedIndustryCrossLink from "@/components/ListedIndustryCrossLink";
import SoftBreak from "@/components/SoftBreak";
import { RowBar } from "@/components/motion/RowBar";
import { CURRENT_RATES_YEAR } from "@/config/currentRates";
import { josa } from "@/lib/josa";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { MIN_EMPLOYEES, MIN_HOLDING_EMPLOYEES } from "@/lib/salary-data/careerEstimate";
import { industryLeftOut } from "@/lib/salary-data/dartRanking";
import { RANKING_DIVERGENCE_MAX_PCT } from "@/lib/salary-data/dartRankingGuards";
import { confirmedByIndustry, rowName } from "@/lib/salary-data/entryPay";
import { industryFaq, pageEntryGaps, type EntryRow, type IndustryView } from "@/lib/salary-data/industryRankingText";
import { ENTRY_METHOD_SENTENCE, netMonthlyManwon } from "@/lib/salary-data/listedCompanyText";
import { salaryReportHref } from "@/lib/salaryRedirect";

const box = "rounded-2xl border border-canvas-200 bg-white p-5 sm:p-6";
const heading = "mb-3 text-lg font-black text-navy sm:text-xl";
const HIGH = 10;
const LOW = 5;

function EntryRows({ title, rows, top }: { title?: string; rows: readonly EntryRow[]; top: number }) {
  return (
    <tbody>
      {title && (
        <tr className="border-b border-canvas-200">
          <th scope="rowgroup" colSpan={4} className="bg-transparent px-0 pb-1.5 pt-4 text-left text-xs font-bold text-faint-blue">{title}</th>
        </tr>
      )}
      {rows.map(({ row, manwon }) => {
        const href = salaryReportHref(manwon * 10_000);
        const net = `${netMonthlyManwon(manwon).toLocaleString("ko-KR")}만원`;
        return (
          <tr key={row.stockCode} data-ms-scene="" className="border-b border-canvas-200/60 last:border-0">
            <th scope="row" className="relative bg-transparent py-2 pl-1.5 pr-2 text-left text-sm font-bold text-navy">
              <RowBar value={manwon / top} />
              {row.href ? <Link href={row.href} className="hover:text-electric hover:underline"><SoftBreak>{rowName(row)}</SoftBreak></Link> : <SoftBreak>{rowName(row)}</SoftBreak>}
            </th>
            <td className="whitespace-nowrap px-2 py-2 text-right text-sm font-black tabular-nums text-navy">약 {formatManwonKorean(manwon)}</td>
            <td className="whitespace-nowrap py-2 pl-2 pr-0 text-right text-sm font-bold tabular-nums text-navy">
              {href ? <Link href={href} className="text-electric hover:underline">{net}</Link> : net}
            </td>
            <td className="hidden whitespace-nowrap py-2 pl-2 pr-0 text-right text-sm tabular-nums text-muted-blue sm:table-cell">{formatManwonKorean(row.avgSalaryManwon)}</td>
          </tr>
        );
      })}
    </tbody>
  );
}

export default function IndustryRankingMore({ view }: { view: IndustryView }) {
  const { info, ranking, entries } = view;
  const { word } = info;
  const split = entries.length > HIGH + LOW;
  const confirmed = confirmedByIndustry.get(ranking.industryId) ?? [];
  const gaps = pageEntryGaps(view);
  const leftOut = industryLeftOut(ranking.industryId);
  return (
    <div data-msy-module="industry-entry-more" className="mx-auto max-w-5xl space-y-6 px-4 pb-8 sm:px-6 lg:px-8">
      <section className={box} aria-labelledby="industry-entry">
        <h2 id="industry-entry" className={heading}>
          {split ? `${word} 초봉이 높은 곳과 낮은 곳` : `${word} 초봉 어림`}
        </h2>
        <p className="text-sm leading-7 text-muted-blue">
          {`공시 평균연봉으로 어림한 신입 첫해 연봉(성과급 포함)과 ${CURRENT_RATES_YEAR}년 요율로 셈한 세후 월급입니다. 본인 1명, 비과세 식대 월 20만원 기준입니다.`}
        </p>
        <div className="ms-bars">
        <table data-ms-still="" className="mt-2 w-full">
          <caption className="sr-only">{`${word} 신입 연봉 어림과 세후 월급`}</caption>
          <thead>
            <tr className="whitespace-nowrap border-b border-canvas-200 text-xs text-faint-blue">
              <th scope="col" className="bg-transparent py-2 pl-0 pr-2 text-left text-xs font-bold">회사</th>
              <th scope="col" className="bg-transparent px-2 py-2 text-right text-xs font-bold">신입(어림)</th>
              <th scope="col" className="bg-transparent py-2 pl-2 pr-0 text-right text-xs font-bold">세후 월급</th>
              <th scope="col" className="hidden bg-transparent py-2 pl-2 pr-0 text-right text-xs font-bold sm:table-cell">평균연봉(공시)</th>
            </tr>
          </thead>
          {split ? (
            <>
              <EntryRows title="높은 열 곳" rows={entries.slice(0, HIGH)} top={entries[0].manwon} />
              <EntryRows title="낮은 다섯 곳" rows={entries.slice(-LOW)} top={entries[0].manwon} />
            </>
          ) : (
            <EntryRows rows={entries} top={entries[0]?.manwon ?? 1} />
          )}
        </table>
        </div>
      </section>

      {confirmed.length > 0 && (
        <section className={box} aria-labelledby="industry-confirmed">
          <h2 id="industry-confirmed" className={heading}>초봉이 확인된 회사</h2>
          <p className="text-sm leading-7 text-muted-blue">
            {`보도, 지속가능경영보고서, 모집요강, 공공기관 공시로 초봉을 확인한 곳입니다. ${CONFIRMED_ENTRY_NOTE} 위의 어림과 다르면 이 금액을 보세요.`}
          </p>
          <ConfirmedEntryTable entries={confirmed} caption={`${word}: 초봉이 확인된 회사와 출처`} />
        </section>
      )}

      {leftOut.length > 0 && (
        <section className={box} aria-labelledby="industry-left-out">
          <h2 id="industry-left-out" className={heading}>순위에 넣지 않은 회사의 평균연봉</h2>
          <p className="text-sm leading-7 text-muted-blue">
            {`급여총액을 직원 수로 나눈 값이 회사가 사업보고서에 적은 1인 평균 급여와 ${RANKING_DIVERGENCE_MAX_PCT}% 넘게 다른 곳입니다. 합병이나 분할, 시간제 직원을 세는 법 때문에 차이가 나서 줄 세우지 않았습니다. 아래는 회사가 적은 평균입니다.`}
          </p>
          <ul className="mt-2 text-sm">
            {leftOut.map((row) => (
              <li key={row.stockCode} className="flex items-baseline justify-between gap-3 border-b border-canvas-200/60 py-2 last:border-0">
                <span className="font-bold text-navy">
                  {row.href ? <Link href={row.href} className="hover:text-electric hover:underline"><SoftBreak>{rowName(row)}</SoftBreak></Link> : <SoftBreak>{rowName(row)}</SoftBreak>}
                </span>
                <span className="whitespace-nowrap font-black tabular-nums text-navy">{formatManwonKorean(row.avgSalaryManwon)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className={box} aria-labelledby="industry-method">
        <h2 id="industry-method" className={heading}>신입 연봉은 이렇게 셈했습니다</h2>
        <div className="space-y-2 text-sm leading-7 text-muted-blue">
          <p>{ENTRY_METHOD_SENTENCE}</p>
          {gaps.length > 0 && (
            <p>
              {`회사별 연봉 페이지가 있는 곳은 기본급과 성과급을 따로 셈해 이 어림과 다를 수 있습니다. 그 페이지에는 ${gaps
                .map((gap) => `${josa(gap.name, "은/는")} 약 ${formatManwonKorean(gap.manwon)}`)
                .join(", ")}으로 적었습니다.`}
            </p>
          )}
          <p>
            {`성과급이 큰 회사, 스톡옵션을 많이 주는 회사, 생산직이나 판매직이 많은 회사일수록 실제와 차이가 큽니다.${
              entries.length < ranking.companyCount
                ? ` 직원이 ${MIN_EMPLOYEES}명보다 적은 회사, 직원이 ${MIN_HOLDING_EMPLOYEES}명보다 적은 지주회사, 외국 회사, 평균연봉이 아주 낮은 회사는 어림하지 않고 '—'로 뒀습니다.`
                : ""
            }`}
          </p>
        </div>
      </section>

      <section className={box} aria-labelledby="industry-faq">
        <h2 id="industry-faq" className={heading}>자주 묻는 질문</h2>
        <div>
          {industryFaq(view).map((item) => (
            <details key={item.question} className="group border-b border-canvas-200 py-3 last:border-0">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 break-keep text-sm font-bold text-navy [&::-webkit-details-marker]:hidden">
                {item.question}
                <ChevronDown className="h-4 w-4 shrink-0 text-electric transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="faq-answer mt-2 text-sm leading-7 text-muted-blue">{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <ListedIndustryCrossLink industryId={ranking.industryId} />
    </div>
  );
}
