// 나라별 평균 연봉 쪽(/global)의 표들 (2026-12-26). 숫자는 src/data/countryPay.ts, 글로 바꾸는 법은 src/lib/global/countryPayView.ts.
// 서버 컴포넌트 — 자바스크립트 없이도 모두 읽힌다. 칸마다 클래스를 되풀이하지 않고 표에 한 번 적는다.
// ★ RankingTable 은 첫 광고 위에 있다 — 어느 폭에서도 종전(설정 상자 + 막대그래프)보다 높아지면 안 된다. 나머지는 모두 마지막 광고 아래다.
// 이름과 작은 글씨 사이의 {" "} 는 화면에 보이지 않는다(줄은 CSS 가 나눈다). 글만 읽는 검색 로봇이 '독일2025년'처럼 붙여 읽지 않게 둔다.
import { exchangeRates, minimumWages, oecdMinimumWages, oecdOlder, oecdRanking, yearRates, type MinimumWageRow, type PayRow, type PaySource, type RankedWage } from "@/data/countryPay";
import { asianCountries, manwon, perMonth, perYear, statedAmount, wageWon, westernCountries, type OtherCountry } from "@/lib/global/countryPayView";
import { localAmount } from "@/lib/global/localAmount";

export const LINK = "underline decoration-muted-foreground/40 underline-offset-2 hover:text-electric";
/** 표 안의 링크는 칸마다 클래스를 달지 않고 표에 한 번 적는다 */
const LINKS = "[&_a]:text-inherit [&_a]:underline [&_a]:decoration-muted-foreground/40 [&_a]:underline-offset-2 [&_a:hover]:text-electric";

/** 자세한 설명이 아래에 있는 나라 — 순위 표의 이름에서 바로 간다 */
const DETAIL_IDS: Readonly<Record<string, string>> = { USA: "usa", JPN: "japan", DEU: "deu", GBR: "gbr", AUS: "aus", CAN: "can", CHE: "che", FRA: "fra" };

const RANK_TABLE =
  `${LINKS} w-full table-fixed text-left [&_td]:p-0 [&_td]:py-[3px] [&_td]:text-[13px] [&_td]:leading-5 [&_td]:text-right [&_td:first-child]:text-left ` +
  "[&_thead_th]:border-0 [&_thead_th]:bg-transparent [&_thead_th]:p-0 [&_thead_th]:pb-0.5 [&_thead_th]:align-bottom [&_thead_th]:text-[11px] [&_thead_th]:leading-[14px] [&_thead_th]:text-muted-foreground " +
  "[&_tbody_th]:truncate [&_tbody_th]:bg-transparent [&_tbody_th]:p-0 [&_tbody_th]:py-[3px] [&_tbody_th]:text-[13px] [&_tbody_th]:font-bold [&_tbody_th]:leading-5 [&_tbody_th]:text-foreground " +
  // 396~599px 은 종전 쪽의 글이 짧아 광고가 더 높이 있던 폭이다 — 줄마다 1px 씩 좁혀 광고가 내려가지 않게 한다
  "min-[396px]:max-[599px]:[&_td]:py-[2.5px] min-[396px]:max-[599px]:[&_tbody_th]:py-[2.5px] " +
  "[&_tbody_tr:last-child>*]:border-b-0 lg:[&_td]:py-[5px] lg:[&_td]:text-sm lg:[&_tbody_th]:py-[5px] lg:[&_tbody_th]:text-sm";

function RankRows({ rows, second }: { rows: readonly RankedWage[]; second?: boolean }) {
  const right = "text-right";
  return (
    <table className={RANK_TABLE + (second ? " border-t border-border min-[600px]:border-t-0" : "")}>
      <caption className="sr-only">{`나라별 평균 연봉 ${rows[0].rankWon}위부터 ${rows[rows.length - 1].rankWon}위까지`}</caption>
      <colgroup>
        <col className="w-6 lg:w-7" />
        <col />
        <col className="w-[4.75rem] lg:w-[5.75rem]" />
        <col className="w-[3.5rem] lg:w-[4.25rem]" />
        <col className="w-12 lg:w-[3.25rem]" />
      </colgroup>
      {/* 좁은 화면에서는 두 표가 한 줄로 이어져, 둘째 표의 머리글은 읽어 주는 프로그램에만 남긴다 */}
      <thead className={second ? "max-[599px]:sr-only" : undefined}>
        <tr>
          <th scope="col">순위</th>
          <th scope="col">나라</th>
          <th scope="col" className={right}>1년</th>
          <th scope="col" className={right}>한 달</th>
          <th scope="col" className={right}>물가 반영</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.code} className={r.code === "KOR" ? "bg-electric/10" : undefined}>
            <td className="font-black text-electric">{r.rankWon}</td>
            <th scope="row">{DETAIL_IDS[r.code] ? <a href={`#${DETAIL_IDS[r.code]}`}>{r.name}</a> : r.name}</th>
            <td className="font-bold">{manwon(r.won).replace(/원$/, "")}</td>
            <td>{manwon(r.won / 12).replace(/원$/, "")}</td>
            <td className="text-muted-foreground">{r.rankPpp}위</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** OECD 33개국 — 휴대폰은 한 줄로 이어지고 600px 부터 두 칸 */
export function RankingTable() {
  const half = Math.ceil(oecdRanking.length / 2);
  return (
    <div className="grid items-start min-[600px]:grid-cols-2 min-[600px]:gap-x-6">
      <RankRows rows={oecdRanking.slice(0, half)} />
      <RankRows rows={oecdRanking.slice(half)} second />
    </div>
  );
}

const PLAIN_TABLE =
  `${LINKS} w-full text-left [&_td]:break-keep [&_td]:px-0 [&_td]:py-2 [&_td]:pl-3 [&_td]:align-top [&_td]:text-sm [&_td]:leading-5 ` +
  "[&_th]:break-keep [&_th]:bg-transparent [&_th]:px-0 [&_thead_th]:py-1.5 [&_thead_th]:text-xs [&_thead_th]:text-muted-foreground [&_thead_th+th]:pl-3 " +
  "[&_tbody_th]:py-2 [&_tbody_th]:align-top [&_tbody_th]:text-sm [&_tbody_th]:font-bold [&_tbody_th]:leading-5 [&_tbody_th]:text-foreground " +
  "[&_small]:block [&_small]:text-xs [&_small]:font-normal [&_small]:leading-[18px] [&_small]:text-muted-foreground [&_b]:whitespace-nowrap";

function SourceLink({ source, children }: { source: PaySource; children?: string }) {
  return (
    <a href={source.url} target="_blank" rel="noopener noreferrer">
      {children ?? source.publisher}
    </a>
  );
}

const TWO_ROWS = "[&_tbody_tr:first-child>*]:border-b-0 [&_tbody_tr:first-child>*]:pb-0 [&_tbody_tr:last-child>td]:pt-0.5";

/** 한 나라의 평균과 중위 — 금액 줄 아래에 해, 누구를 셌는지, 출처 */
export function CountryPayTable({ rows, caption }: { rows: readonly PayRow[]; caption: string }) {
  return (
    <table className={`${PLAIN_TABLE} ${TWO_ROWS}`}>
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          <th scope="col">항목</th>
          <th scope="col" className="text-right">발표 금액</th>
          <th scope="col" className="text-right">원화 한 달</th>
        </tr>
      </thead>
      {rows.map((r) => (
        <tbody key={r.label + r.period}>
          <tr>
            <th scope="rowgroup">{r.label}</th>
            <td className="whitespace-nowrap text-right">{statedAmount(r)}</td>
            <td className="text-right"><b>{manwon(perMonth(r.won, r.per))}</b></td>
          </tr>
          <tr>
            <td colSpan={3} className="!pl-0">
              <small>
                {`${r.period}, 1년 ${manwon(perYear(r.won, r.per))}. ${r.who === "위와 같음" ? "위와 같은 기준" : r.who}. `}
                <SourceLink source={r.source} />
              </small>
            </td>
          </tr>
        </tbody>
      ))}
    </table>
  );
}

/** 나이별 한 달 금액 */
export function AgeTable({ rows, caption, unit }: { rows: readonly { age: string; local: string; won: string }[]; caption: string; unit: string }) {
  return (
    <table className={`${PLAIN_TABLE} [&_td]:py-1.5 [&_tbody_th]:py-1.5`}>
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          <th scope="col">나이</th>
          <th scope="col" className="text-right">{unit}</th>
          <th scope="col" className="text-right">원화 한 달</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.age}>
            <th scope="row">{r.age}</th>
            <td className="text-right">{r.local}</td>
            <td className="text-right"><b>{r.won}</b></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function AmountCell({ row }: { row?: PayRow }) {
  if (!row) return <td className="text-right text-muted-foreground">자료 없음</td>;
  return (
    <td className="text-right">
      <b>{manwon(perMonth(row.won, row.per))}</b>{" "}
      <small>1년 {manwon(perYear(row.won, row.per))}</small>{" "}
      <small>{statedAmount(row)}</small>
    </td>
  );
}

/** 평균과 중위의 해·대상·출처를 한 문단으로 */
function OtherNote({ country: { average, median } }: { country: OtherCountry }) {
  const main = (average ?? median)!;
  const separate = average && median && median.who !== "위와 같음" ? median : undefined;
  const years = average && median && average.period !== median.period ? `평균 ${average.period}, 중위 ${median.period}` : main.period;
  const second = median && median.source.url !== main.source.url ? median.source : undefined;
  return (
    <>
      {`${years}. ${main.who}. `}
      {separate && `중위는 ${separate.who}. `}
      <SourceLink source={main.source} />
      {second && <>{", "}<SourceLink source={second}>{second.publisher === main.source.publisher ? "중위 자료" : second.publisher}</SourceLink></>}
    </>
  );
}

/** 나라마다 두 줄 — 금액 줄 아래에 해·대상·출처 */
export function OtherCountriesTable({ group, caption }: { group: "asia" | "west"; caption: string }) {
  return (
    <table className={`${PLAIN_TABLE} ${TWO_ROWS}`}>
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          <th scope="col">나라</th>
          <th scope="col" className="text-right">한 달 평균</th>
          <th scope="col" className="text-right">한 달 중위</th>
        </tr>
      </thead>
      {(group === "asia" ? asianCountries : westernCountries).map((c) => (
        <tbody key={c.code} id={c.code.toLowerCase()}>
          <tr>
            <th scope="rowgroup">{c.name}</th>
            <AmountCell row={c.average} />
            <AmountCell row={c.median} />
          </tr>
          <tr>
            <td colSpan={3} className="!pl-0"><small><OtherNote country={c} /></small></td>
          </tr>
        </tbody>
      ))}
    </table>
  );
}

const WAGE_GROUPS = { hour: ["시간으로 정한 곳", "시간당"], month: ["한 달로 정한 곳", "한 달"], day: ["하루로 정한 곳", "하루"] } as const;

/** 최저임금 — 법이 정한 단위대로 묶고, 묶음 안은 원화가 많은 순. 원화 아래 작은 글씨는 마지막 고시 환율 */
export function MinimumWageTable({ per }: { per: MinimumWageRow["per"] }) {
  const [title, unit] = WAGE_GROUPS[per];
  return (
    <div>
      <h3 className="mb-1 text-base font-bold text-foreground">{title}</h3>
      <table className={PLAIN_TABLE}>
        <caption className="sr-only">{`최저임금을 ${title}의 금액과 원화`}</caption>
        <thead>
          <tr>
            <th scope="col">나라와 지역</th>
            <th scope="col" className="text-right">{unit}</th>
            <th scope="col" className="text-right">원화</th>
          </tr>
        </thead>
        <tbody>
          {minimumWages.filter((r) => r.per === per).slice().sort((a, b) => b.won - a.won).map((r) => (
            <tr key={r.place} className={r.country === "KOR" ? "bg-electric/10" : undefined}>
              <th scope="row">
                {r.place}{" "}
                <small>{`${[r.from, r.note].filter(Boolean).join(". ")}. `}<SourceLink source={r.source}>출처</SourceLink></small>
              </th>
              <td className="whitespace-nowrap text-right">{localAmount(r.amount, r.currency)}</td>
              <td className="text-right">
                <b>{wageWon(r.won, per)}</b>{" "}
                {r.wonLast !== r.won && <small>{wageWon(r.wonLast, per)}</small>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** OECD 가 물가를 맞춰 비교한 시간당 최저임금 30개국 */
export function OecdMinimumWageList() {
  return (
    <ol className="columns-2 gap-x-8 text-sm sm:columns-3 lg:columns-2">
      {oecdMinimumWages.map((r) => (
        <li key={r.code} className={`flex break-inside-avoid items-baseline gap-2 border-b border-border py-1 leading-5 ${r.code === "KOR" ? "bg-electric/10 font-bold" : ""}`}>
          <span className="w-5 shrink-0 font-black tabular-nums text-electric">{r.rank}</span>
          <span className="min-w-0 flex-1 truncate">{r.name}</span>
          <span className="tabular-nums">{r.usdPpp.toFixed(2)}</span>
        </li>
      ))}
    </ol>
  );
}

/** 100 단위로 고시하는 통화는 단위를 붙인다 — "일본 엔 100" */
const rateName = ({ name, per }: { name: string; per: number }) => (per > 1 ? `${name} ${per}` : name);
const rateText = (value: number) => value.toLocaleString("ko-KR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** 원화로 바꾸는 데 쓴 환율 */
export function RatesTable() {
  return (
    <table className={`${PLAIN_TABLE} [&_td]:py-1.5 [&_td]:pl-2 [&_tbody_th]:py-1.5 [&_tbody_th]:font-normal [&_thead_th+th]:pl-2`}>
      <caption className="sr-only">통화별 2025년과 2026년 평균 환율, 2026년 12월 24일 환율</caption>
      <thead>
        <tr>
          <th scope="col">통화</th>
          <th scope="col" className="text-right">2025년</th>
          <th scope="col" className="text-right">2026년</th>
          <th scope="col" className="text-right">12월 24일</th>
        </tr>
      </thead>
      <tbody>
        {exchangeRates.map((r) => (
          <tr key={r.currency}>
            <th scope="row">{rateName(r)}</th>
            <td className="text-right">{rateText(r.won2025)}</td>
            <td className="text-right">{rateText(r.won2026)}</td>
            <td className="text-right">{rateText(r.wonLast)}</td>
          </tr>
        ))}
        {/* 순위 표에만 쓴 통화 — 2025년 평균만 있다 */}
        {yearRates.filter((r) => r.year === 2025).map((r) => (
          <tr key={r.currency}>
            <th scope="row">{rateName(r)}</th>
            <td className="text-right">{rateText(r.won)}</td>
            <td colSpan={2} />
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** 2025년 값이 아직 없는 회원국 다섯 곳 — 가장 새로운 해의 금액 */
export function OlderOecdTable() {
  return (
    <table className={`${PLAIN_TABLE} [&_td]:py-1.5 [&_tbody_th]:py-1.5`}>
      <caption className="sr-only">2025년 값이 없는 OECD 회원국의 평균 연봉</caption>
      <thead>
        <tr>
          <th scope="col">나라</th>
          <th scope="col" className="text-right">해</th>
          <th scope="col" className="text-right">평균 연봉</th>
          <th scope="col" className="text-right">물가 반영</th>
        </tr>
      </thead>
      <tbody>
        {oecdOlder.map((r) => (
          <tr key={r.code}>
            <th scope="row">{r.name}</th>
            <td className="text-right">{r.year}년</td>
            <td className="text-right"><b>{manwon(r.won)}</b></td>
            <td className="text-right">{localAmount(r.usdPpp, "USD")}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
