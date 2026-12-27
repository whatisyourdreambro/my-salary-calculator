// src/app/salary-raise-2026/RaiseTables.tsx
//
// /salary-raise-2026 의 표 여섯 개와 출처 — 마지막 광고(MultiplexAd) 아래에만 놓는다. 광고 위로 옮기지 말 것.
// 숫자는 모두 src/data/payRaiseStats.ts 와 계산 함수(raiseMath.ts)에서 온다. 여기에 손으로 적지 않는다.
// 표 하나가 질문 하나에 답한다. 세는 사람이 다른 통계는 표를 나눈다.
import type { ReactNode } from "react";
import Link from "@/components/AppLink";
import { CURRENT_RATES_YEAR, pctLabel } from "@/config/currentRates";
import { MINIMUM_WAGE_2027 } from "@/config/minimumWage";
import {
  AGREED_RISE_2024,
  AGREED_RISE_BY_YEAR,
  BANK_AGREEMENT_2026,
  BARGAINING_2023,
  CPI,
  FIXED_2027,
  FORECAST_2027,
  JOB_PAY_2024_12,
  NTS_AVERAGE_PAY,
  PAY_GROWTH,
  PAY_GROWTH_BY_HEADCOUNT_2025,
  PAY_GROWTH_BY_INDUSTRY_2025,
  PAY_RAISE_SOURCES,
  WAGE_DEALS_2026,
  WAGE_DEALS_2026_WON,
  type StatSource,
} from "@/data/payRaiseStats";
import { INSURANCE_RATES_2026 } from "@/lib/taxConstants2026";
import { INSURANCE_RATES_2027 } from "@/lib/taxConstants2027";
import { netGain } from "./raiseMath";

const pct = (n: number) => `${n.toFixed(1)}%`;
const manwon = (won: number) => `${Math.round(won / 10_000).toLocaleString("ko-KR")}만원`;
/** 6.8만원처럼 소수 한 자리까지 */
const manwon1 = (won: number) => `${(won / 10_000).toFixed(1)}만원`;
const [ALL, UNDER_300, OVER_300] = PAY_GROWTH;

const BENCHMARK_SALARY = 50_000_000;
/** 연봉 5,000만원에 인상률을 적용했을 때 늘어나는 세후 월급(1,000원 단위 반올림) */
const benchmarkGain = (percent: number) =>
  (Math.round(netGain(BENCHMARK_SALARY, percent).monthly / 1_000) * 1_000).toLocaleString("ko-KR");

const BENCHMARKS = [
  { name: "최저임금", percent: FIXED_2027.minimumWage, note: `2027년 시급 ${MINIMUM_WAGE_2027.hourly.toLocaleString("ko-KR")}원. 2026년 8월 5일 확정 고시` },
  { name: "공무원 보수", percent: FIXED_2027.civilServants, note: "2026년 12월 2일 국회를 통과한 2027년 예산 기준. 직급·호봉별 봉급표는 공포로 확정" },
  { name: "공공기관 총인건비", percent: FIXED_2027.publicInstitutions, note: "2026년 12월 22일 의결. 기관이 쓸 수 있는 인건비의 한도이고 한 사람의 인상률이 아님" },
  { name: "외국인투자기업", percent: FORECAST_2027.foreignFirms, note: "주한외국기업연합회가 96곳에 물은 2027년 예상 평균(2026년 11월 보도)" },
  { name: "은행 등 금융권", percent: BANK_AGREEMENT_2026, note: "2026년도 산별 임금협약의 총액임금 기준. 은행마다 따로 정함(2026년 10월 6일 체결 보도)" },
];

const SALARIES = [3_000, 4_000, 5_000, 6_000, 7_000, 8_000, 10_000];
const RAISES = [3, 5, 10];

const H2 = "text-2xl font-black text-navy dark:text-canvas-50 mb-3";
const P = "text-sm text-muted-blue dark:text-canvas-300 leading-relaxed";
const LINK = "font-bold text-electric hover:underline";

function Box({ children }: { children: ReactNode }) {
  return (
    <div className="my-4 rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 px-4 py-2">
      {children}
    </div>
  );
}

/** 첫 칸은 줄의 이름, 나머지는 오른쪽 맞춤 숫자 */
function StatTable({ caption, head, rows }: { caption: string; head: readonly string[]; rows: readonly { key: string; name: ReactNode; cells: readonly ReactNode[] }[] }) {
  return (
    <Box>
      <table className="ms-tight-table w-full text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="text-xs text-muted-blue dark:text-canvas-300">
            {head.map((h, i) => (
              <th key={h} scope="col" className={`py-3 font-bold ${i === 0 ? "pr-3 text-left" : "text-right"}`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key} className="border-t border-canvas-200 dark:border-canvas-800 text-navy dark:text-canvas-50">
              <th scope="row" className="py-2.5 pr-3 text-left font-bold">
                {r.name}
              </th>
              {r.cells.map((c, i) => (
                <td key={head[i + 1]} className="py-2.5 text-right tabular-nums whitespace-nowrap">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Box>
  );
}

const Strong = ({ children }: { children: ReactNode }) => <strong className="font-black text-electric">{children}</strong>;

function Source({ source }: { source: StatSource }) {
  return (
    <a href={source.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-electric">
      {source.label}
    </a>
  );
}

export default function RaiseTables() {
  return (
    <>
      <section aria-labelledby="raise-benchmarks" className="mt-10">
        <h2 id="raise-benchmarks" className={H2}>
          2027년 연봉 협상 때 비교할 인상률
        </h2>
        <p className={P}>
          2027년 평균 연봉 인상률은 아직 없습니다. 이미 정해졌거나 조사로 나온 숫자는 아래와 같습니다. 오른쪽 칸은
          연봉 5,000만원에 같은 인상률을 적용했을 때 늘어나는 세후 월급입니다.
        </p>
        <Box>
          <table className="ms-tight-table w-full text-sm">
            <caption className="sr-only">2027년 연봉 협상 비교 기준과 세후 월급 증가액</caption>
            <thead>
              <tr className="text-left text-xs text-muted-blue dark:text-canvas-300">
                <th scope="col" className="py-3 pr-3 font-bold">기준</th>
                <th scope="col" className="py-3 pr-3 font-bold text-right whitespace-nowrap">인상률</th>
                <th scope="col" className="py-3 font-bold text-right whitespace-nowrap">세후 월급</th>
              </tr>
            </thead>
            <tbody>
              {BENCHMARKS.map((b) => (
                <tr key={b.name} className="border-t border-canvas-200 dark:border-canvas-800 align-top">
                  <th scope="row" className="py-3 pr-3 text-left font-bold text-navy dark:text-canvas-50">
                    {b.name}
                    <span className="block mt-1 text-xs font-medium text-muted-blue dark:text-canvas-300 leading-relaxed break-keep">
                      {b.note}
                    </span>
                  </th>
                  <td className="py-3 pr-3 text-right font-black text-electric tabular-nums whitespace-nowrap">
                    {pct(b.percent)}
                  </td>
                  <td className="py-3 text-right font-bold text-navy dark:text-canvas-50 tabular-nums whitespace-nowrap">
                    +{benchmarkGain(b.percent)}원
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Box>
        <p className={P}>
          평균 임금 전망은 둘이 크게 다릅니다. 정부는 2027년 예산의 세금 수입을 셈할 때 {pct(FORECAST_2027.government)}{" "}
          오른다고 봤고, 국회예산정책처는 {pct(FORECAST_2027.assemblyBudgetOffice)}로 봤습니다.{" "}
          {pct(FORECAST_2027.assemblyBudgetOffice)}에는 반도체 회사의 성과급이 들어 있어서, 기본급이 그만큼 오른다는 뜻이
          아닙니다.
        </p>
      </section>

      <section aria-labelledby="raise-net" className="mt-10">
        <h2 id="raise-net" className={H2}>
          연봉이 3%, 5%, 10% 오르면 늘어나는 세후 월급
        </h2>
        <StatTable
          caption="연봉별로 3%, 5%, 10% 올랐을 때 늘어나는 세후 월급"
          head={["지금 연봉", ...RAISES.map((r) => `${r}%`)]}
          rows={SALARIES.map((s) => ({
            key: String(s),
            name: s === 10_000 ? "1억원" : `${s.toLocaleString("ko-KR")}만원`,
            cells: RAISES.map((r) => manwon1(netGain(s * 10_000, r).monthly)),
          }))}
        />
        <p className={P}>
          {CURRENT_RATES_YEAR}년 요율, 본인 1인, 비과세 식대 월 20만원으로 계산했습니다.{" "}
          {CURRENT_RATES_YEAR === 2026 && (
            <>
              2027년에는 국민연금 근로자 요율이 {pctLabel(INSURANCE_RATES_2026.NATIONAL_PENSION)}에서{" "}
              {pctLabel(INSURANCE_RATES_2027.NATIONAL_PENSION)}로 오르고 장기요양보험료도 올라, 실제로 늘어나는 금액은 이보다 적습니다.{" "}
            </>
          )}
          연봉마다 받는 월급은{" "}
          <Link href="/table/2027/annual" className={LINK}>
            2027년 연봉 실수령액 표
          </Link>
          에 있습니다.
        </p>
      </section>

      <section aria-labelledby="raise-size" className="mt-10">
        <h2 id="raise-size" className={H2}>
          회사 크기별 연봉 인상률 (2025년)
        </h2>
        <StatTable
          caption="사업체 직원 수별 2025년 평균 월급과 인상률"
          head={["직원 수", "평균 월급", "인상률", "기본급만"]}
          rows={PAY_GROWTH_BY_HEADCOUNT_2025.map(([size, , now, total, base]) => ({
            key: size,
            name: size,
            cells: [manwon(now), <Strong key="t">{pct(total)}</Strong>, pct(base)],
          }))}
        />
        <p className={P}>
          2026년 1~9월에는 300명 미만이 {pct(UNDER_300.totalYtd)}, 300명 이상이 {pct(OVER_300.totalYtd)} 올랐습니다. 300명
          이상은 성과급이 늘어서이고, 기본급과 고정 수당은 {pct(OVER_300.baseYtd)}만 올랐습니다. 직원 수는 일하는 곳의
          사람 수입니다.
        </p>
        <p className={`${P} mt-2`}>
          회사를 매출액으로 나눈 <strong>중소기업</strong> 일자리의 평균 월급은 2024년 12월{" "}
          {JOB_PAY_2024_12.smallMid.monthManwon}만원으로 1년 전보다 {pct(JOB_PAY_2024_12.smallMid.changePercent)},{" "}
          <strong>대기업</strong>은 {JOB_PAY_2024_12.large.monthManwon}만원으로 {pct(JOB_PAY_2024_12.large.changePercent)}{" "}
          올랐습니다. 이 통계는 중견기업을 따로 내지 않습니다.
        </p>
      </section>

      <section aria-labelledby="raise-industry" className="mt-10">
        <h2 id="raise-industry" className={H2}>
          업종별 연봉 인상률 (2025년)
        </h2>
        <StatTable
          caption="업종별 2025년 평균 월급과 인상률, 많이 오른 순"
          head={["업종", "평균 월급", "인상률", "기본급만"]}
          rows={PAY_GROWTH_BY_INDUSTRY_2025.map(([industry, , now, total, base]) => ({
            key: industry,
            name: industry,
            cells: [manwon(now), <Strong key="t">{pct(total)}</Strong>, pct(base)],
          }))}
        />
        <p className={P}>
          2026년부터 업종을 나누는 기준이 바뀌었습니다. 2025년과 견줄 수 없어 2026년 값은 넣지 않았습니다. 회사마다의 인상률은{" "}
          <Link href="/salary-db/listed/top-raise" className={LINK}>
            상장사 연봉 인상률 순위
          </Link>
          에서 볼 수 있습니다.
        </p>
      </section>

      <section aria-labelledby="raise-agreed" className="mt-10">
        <h2 id="raise-agreed" className={H2}>
          노사가 정한 임금 인상률 추이
        </h2>
        <StatTable
          caption="상용근로자 100명 이상 사업체에서 노사가 정한 임금 인상률, 임금총액 기준 최종치"
          head={["해", "인상률"]}
          rows={[...AGREED_RISE_BY_YEAR].reverse().map(([year, rise]) => ({ key: String(year), name: `${year}년`, cells: [<Strong key="r">{pct(rise)}</Strong>] }))}
        />
        <p className={P}>
          직원 100명 이상 사업체가 그해 주기로 한 임금이 앞 해보다 오른 비율입니다(임금총액 기준). 동결과 삭감도 들어
          있고, 연장수당처럼 나중에 정해지는 돈은 빠집니다. 2024년은 100~299명이 {pct(AGREED_RISE_2024.from100To299)},
          300명 이상이 {pct(AGREED_RISE_2024.over300)}입니다. 2025년 최종 값은 2026년 12월 26일 현재 국가통계포털에
          없습니다. 해마다 7월 말에 나오는 상반기 중간 값은 2020~2024년 다섯 해 모두 최종 값보다 높았습니다. 2023년에 노조가 있는
          30명 이상 회사는 {pct(BARGAINING_2023.firstOffer)}에서 시작해 {pct(BARGAINING_2023.final)}로 끝냈습니다.
        </p>
      </section>

      <section aria-labelledby="raise-companies" className="mt-10">
        <h2 id="raise-companies" className={H2}>
          회사별 2026년 임금 인상률
        </h2>
        <p className={P}>
          노사 합의가 끝났다고 보도된 곳입니다. 회사마다 무엇을 기준으로 한 비율인지가 달라, 숫자만 보고 순위를 매기지
          않습니다.
        </p>
        <Box>
          <table className="ms-tight-table w-full text-sm">
            <caption className="sr-only">2026년 임금협약이 끝난 회사의 인상률과 그 기준</caption>
            <thead>
              <tr className="text-xs text-muted-blue dark:text-canvas-300">
                <th scope="col" className="py-3 pr-2 text-left font-bold">회사</th>
                <th scope="col" className="py-3 pr-3 text-right font-bold">인상률</th>
                <th scope="col" className="py-3 text-left font-bold">무엇의 비율인가</th>
              </tr>
            </thead>
            <tbody>
              {WAGE_DEALS_2026.map((d) => (
                <tr key={d.companyId} className="border-t border-canvas-200 dark:border-canvas-800">
                  <th scope="row" className="py-2.5 pr-2 text-left font-bold">
                    <Link href={`/salary-db/${d.companyId}`} className="text-electric hover:underline">
                      {d.name}
                    </Link>
                  </th>
                  <td className="py-2.5 pr-3 text-right font-black text-navy dark:text-canvas-50 tabular-nums whitespace-nowrap">
                    {pct(d.percent)}
                  </td>
                  <td className="py-2.5 text-xs text-muted-blue dark:text-canvas-300 leading-relaxed">{d.basis}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Box>
        <p className={P}>
          금액으로 정한 곳도 있습니다.{" "}
          {WAGE_DEALS_2026_WON.map((d, i) => (
            <span key={d.companyId}>
              {i > 0 && ", "}
              <Link href={`/salary-db/${d.companyId}`} className={LINK}>
                {d.name}
              </Link>{" "}
              {d.text}
            </span>
          ))}
          입니다.
        </p>
      </section>

      <section aria-labelledby="raise-method" className="mt-10">
        <h2 id="raise-method" className={H2}>
          이 숫자는 누구를 센 것인가
        </h2>
        <ul className={`${P} list-disc space-y-2 pl-5`}>
          <li>
            평균 월급은 상용근로자가 1명 이상인 사업체에서 일하는 사람의 세금 떼기 전 금액입니다. 기본급, 수당, 상여금이
            모두 들어 있고, 공무원과 농림어업은 빠집니다. &quot;기본급만&quot;은 상용근로자의 기본급과 늘 주는 수당입니다.
          </li>
          <li>
            평균이 변한 것이라 한 사람의 연봉 인상률과 다릅니다. 새로 들어오고 그만둔 사람, 성과급을 준 달이 함께
            움직입니다. 2026년부터 사회보장보험·연금업이 조사에서 빠져 그 변화도 섞여 있습니다.
          </li>
          <li>
            국세청에 연말정산을 한 사람의 평균 총급여(비과세를 뺀 한 해 급여)는 2024년{" "}
            {NTS_AVERAGE_PAY.y2024.toLocaleString("ko-KR")}만원에서 2025년 {NTS_AVERAGE_PAY.y2025.toLocaleString("ko-KR")}만원으로{" "}
            {pct(NTS_AVERAGE_PAY.changePercent)} 늘었습니다. 몇 달만 일한 사람의 금액도 그대로 들어 있어, 국세청은 이 값을
            급여 수준을 재는 지표로 쓰기 어렵다고 적었습니다.
          </li>
          <li>
            물가는 2025년에 {pct(CPI.y2025)}, 2026년 1~9월에 {pct(CPI.janSep2026)} 올랐습니다. 2026년 1~9월에 기본급은{" "}
            {pct(ALL.baseYtd)} 올라 물가만큼 오르지 못했습니다.
          </li>
        </ul>
        <p className={`${P} mt-4`}>
          나이와 연차에 맞는 연봉은{" "}
          <Link href="/career-stages-2026" className={LINK}>
            연차별 평균 연봉
          </Link>
          , 2027년에 가장 적게 줄 수 있는 연봉은{" "}
          <Link href="/minimum-wage-2027" className={LINK}>
            2027년 최저임금
          </Link>
          , 우리 회사의 평균은{" "}
          <Link href="/salary-db" className={LINK}>
            회사별 연봉
          </Link>
          에서 확인하세요.
        </p>
        <p className="mt-4 text-xs text-muted-blue dark:text-canvas-300 leading-relaxed">
          출처:{" "}
          {Object.values(PAY_RAISE_SOURCES)
            .filter((s) => s !== PAY_RAISE_SOURCES.moves)
            .map((s, i) => (
              <span key={s.url}>
                {i > 0 && " · "}
                <Source source={s} />
              </span>
            ))}
          . 회사별 인상률:{" "}
          {[...WAGE_DEALS_2026, ...WAGE_DEALS_2026_WON].map((d, i) => (
            <span key={d.companyId}>
              {i > 0 && " · "}
              {d.name} <Source source={d.source} />
            </span>
          ))}
          . 2026년 12월 26일에 확인했습니다.
        </p>
      </section>
    </>
  );
}
