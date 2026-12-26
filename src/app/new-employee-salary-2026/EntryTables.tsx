// 신입 초봉 순위 쪽의 두 표 (2026-12-26): 첫 광고 위 상위 열두 곳, 첫 광고와 둘째 광고 사이 전체 표.
// 자료와 묶는 법은 src/lib/salary-data/officialEntryRanking.ts. ★ 두 표 모두 광고 위에 있다 — 높이가 종전(영끌 TOP 50 카드 50장)보다 커지면 안 된다.
// 칸마다 클래스를 되풀이하지 않고 표에 한 번 적는다(77줄이 HTML 과 RSC 에 두 번 실린다). 서버 컴포넌트.
// 이름과 대상, 금액과 출처 사이의 {" "} 는 화면에 보이지 않는다(줄은 CSS 가 나눈다). 글만 읽는 검색 로봇이 '5,556만원보고서'처럼 붙여 읽지 않게 둔다.
import Link from "@/components/AppLink";
import type { OfficialEntryRow } from "@/data/officialEntryPay";
import {
  type BasisGroup,
  basisGroups,
  ENTRY_TOP_ROWS,
  entryAmount,
  entryBasis,
  entryByGender,
  entryHref,
  entrySource,
  olderEntries,
  pressOnlyCompanies,
  rankedCompanyCount,
  rankedEntries,
  statedCompanyCount,
} from "@/lib/salary-data/officialEntryRanking";

export const LINK = "underline decoration-canvas-300 underline-offset-2 transition hover:text-electric";

const CELLS =
  "[&_td]:border-canvas-200 [&_th]:border-canvas-200 [&_td]:px-0 [&_th]:bg-transparent [&_th]:px-0 [&_th]:font-bold [&_tbody_th]:break-keep [&_tbody_th]:text-navy " +
  "[&_small]:font-medium [&_small]:text-faint-blue [&_b]:whitespace-nowrap [&_b]:font-black [&_b]:text-navy";
const HEAD = "[&_thead_th]:py-1.5 [&_thead_th]:text-xs [&_thead_th]:text-faint-blue";
const TOP_TABLE =
  `${CELLS} h-fit w-full text-left [&_td]:py-2 [&_td]:text-sm [&_thead_th]:border-0 [&_thead_th]:py-0 [&_tbody_th]:py-2 [&_tbody_th]:text-sm [&_tbody_th]:leading-5 [&_small]:text-[11px] ` +
  "[&_tr:last-child>*]:border-b-0 [&+table]:border-t [&+table]:border-canvas-200 min-[480px]:[&+table]:border-t-0 " +
  // 두 칸이 좁은 480~639px 에서는 대상을 이름 아래 줄로 내린다
  "min-[480px]:max-sm:[&_tbody_th]:py-1.5 min-[480px]:max-sm:[&_small]:block min-[480px]:max-sm:[&_small]:leading-4";
const TWO_LINE = `${CELLS} ${HEAD} w-full table-fixed text-left [&_td]:py-1 [&_td]:align-top [&_td]:text-sm [&_tbody_th]:py-1 [&_tbody_th]:align-top [&_tbody_th]:text-sm [&_small]:block [&_small]:text-[11px] [&_small]:leading-4`;
const ONE_LINE =
  `${CELLS} ${HEAD} w-full whitespace-nowrap text-left [&_td]:py-1.5 [&_td]:pl-2 [&_td]:text-xs [&_td]:leading-5 [&_th+th]:pl-2 [&_tbody_th]:whitespace-normal [&_tbody_th]:[overflow-wrap:anywhere] [&_tbody_th]:py-1.5 [&_tbody_th]:text-xs [&_tbody_th]:leading-5 ` +
  "min-[360px]:[&_td]:text-[13px] min-[360px]:[&_tbody_th]:text-[13px] md:[&_td]:py-1 md:[&_tbody_th]:py-1 [&_small]:whitespace-nowrap [&_small]:text-[11px] [&_td_small]:block [&_td_small]:leading-4";

function CompanyName({ row }: { row: OfficialEntryRow }) {
  const href = entryHref(row);
  return href ? <Link href={href} className={LINK}>{row.company}</Link> : <>{row.company}</>;
}

function SourceLink({ row, children }: { row: OfficialEntryRow; children?: string }) {
  const { text, name } = entrySource(row);
  return (
    <a href={row.source.url} target="_blank" rel="nofollow noopener noreferrer" aria-label={name} className={LINK}>
      {children ?? text}
    </a>
  );
}

/** 상위 열두 곳 — 휴대폰은 한 줄로 이어지고 480px 부터 여섯 곳씩 두 칸 */
export function EntryTopTable() {
  const half = ENTRY_TOP_ROWS / 2;
  return (
    <div className="mt-3 grid rounded-2xl border border-canvas-200 bg-white px-3 min-[480px]:grid-cols-2 min-[480px]:gap-x-6 sm:px-4">
      {[rankedEntries.slice(0, half), rankedEntries.slice(half, ENTRY_TOP_ROWS)].map((rows) => (
        <table key={rows[0].rank} className={TOP_TABLE}>
          <caption className="sr-only">{`신입 초봉 순위 ${rows[0].rank}위부터 ${rows[half - 1].rank}위`}</caption>
          <thead>
            <tr>
              <th scope="col" className="w-7"><span className="sr-only">순위</span></th>
              <th scope="col"><span className="sr-only">회사와 대상</span></th>
              <th scope="col"><span className="sr-only">세전 초봉</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.company + (row.unit ?? "")}>
                <td className="font-black tabular-nums text-electric">{row.rank}</td>
                <th scope="row">
                  <CompanyName row={row} />{" "}
                  <small>{[row.label ?? "신입사원", row.men === row.manwon && "남성", row.source.type === "press" ? "보도" : row.kind === "monthly" && "월급×12"].filter(Boolean).join(" · ")}</small>
                </th>
                <td className="text-right tabular-nums"><b>{entryAmount(row)}</b></td>
              </tr>
            ))}
          </tbody>
        </table>
      ))}
    </div>
  );
}

/** 금액으로 적은 곳 — 이름 아래에 대상·해·기준, 금액 아래에 출처 */
function AmountTable({ rows, caption, ranked }: { rows: readonly (OfficialEntryRow & { rank?: number })[]; caption: string; ranked?: boolean }) {
  return (
    <table className={TWO_LINE}>
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          {ranked && <th scope="col" className="w-8">순위</th>}
          <th scope="col">회사</th>
          <th scope="col" className="w-[7.25rem] text-right">세전 초봉</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.company + (row.unit ?? "")}>
            {ranked && <td className="font-black tabular-nums text-electric">{row.rank}</td>}
            <th scope="row">
              <CompanyName row={row} />{" "}
              <small>
                {[row.label ?? "신입사원", entryBasis(row)].join(" · ")}
                {entryByGender(row) && <> · <span className="whitespace-nowrap">{entryByGender(row)}</span></>}
              </small>
            </th>
            <td className="text-right tabular-nums">
              <b>{entryAmount(row)}</b>{" "}
              <small><SourceLink row={row} /></small>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const shortPage = (row: OfficialEntryRow) => (row.source.type === "report" ? `${row.source.page}쪽` : entrySource(row).text);

function BasisRow({ group: { name, rows } }: { group: BasisGroup }) {
  const [row] = rows;
  const label = [row.label, row.year < 2025 && `${row.year}년`].filter(Boolean).join(", ");
  // 남녀가 다른 곳은 '남 199%·여 191%' — 여성 값은 둘째 줄로
  const [stated, statedWomen] = (row.stated ?? "연 기본급").split("·");
  return (
    <tr>
      <th scope="row">
        {rows.length > 1 ? name : <CompanyName row={row} />}
        {row.how && "*"}
        {/* 빈칸은 small 밖에 둔다 — 안에 두면 이름과 대상 사이에서 줄이 나뉘지 않아 좁은 화면에서 표가 넘친다 */}
        {label && <>{" "}<small>{label}</small></>}
      </th>
      <td className="tabular-nums">{stated}{statedWomen && <>{" "}<small>{statedWomen}</small></>}</td>
      <td className="text-right tabular-nums">
        <b>{entryAmount(row)}</b>
        {row.women !== undefined && <>{" "}<small>{`여 ${row.women.toLocaleString("ko-KR")}만원`}</small></>}
      </td>
      <td className="text-right"><SourceLink row={row}>{shortPage(row)}</SourceLink></td>
    </tr>
  );
}

/** 금액이 아니라 비율이나 시급으로 적은 곳, 그 아래에 기본급만 적은 곳 — 순위 번호를 달지 않는다 */
function BasisTable() {
  const onlyBase = (group: BasisGroup) => group.rows[0].basis === "base";
  const lines = (groups: readonly BasisGroup[]) => groups.map((group) => <BasisRow key={group.name + (group.rows[0].unit ?? "")} group={group} />);
  return (
    <table className={ONE_LINE}>
      <caption className="sr-only">최저임금 대비 비율이나 시급, 기본급만 밝힌 회사의 신입 임금</caption>
      <thead>
        <tr>
          <th scope="col">회사</th>
          <th scope="col">적힌 값</th>
          <th scope="col" className="text-right">연봉 환산</th>
          <th scope="col" className="text-right">출처</th>
        </tr>
      </thead>
      <tbody>{lines(basisGroups.filter((group) => !onlyBase(group)))}</tbody>
      <tbody>
        <tr><th scope="rowgroup" colSpan={4}>기본급만 밝힌 곳(수당과 상여가 빠진 금액)</th></tr>
        {lines(basisGroups.filter(onlyBase))}
      </tbody>
    </table>
  );
}

const H3 = "text-base font-black text-navy";
const NOTE = "mb-1 mt-1 text-xs leading-5 text-muted-blue";

export function EntryFullTables() {
  const samyang = basisGroups.find((group) => group.rows.length > 1)!.rows;
  return (
    <section aria-labelledby="entry-all" className="mb-12">
      <h2 id="entry-all" className="mb-2 text-xl font-black text-navy">회사가 밝힌 신입 초봉 전체</h2>
      <p className="text-sm leading-6 text-muted-blue">
        {`회사가 보고서나 모집요강에 적은 ${statedCompanyCount}곳과, 보도로 알려진 ${pressOnlyCompanies.join("·")}입니다.`}
      </p>
      <div className="mt-4 grid gap-x-8 gap-y-6 md:grid-cols-2 [&>div]:min-w-0">
        <div>
          <h3 className={H3}>{`연봉이나 월급으로 밝힌 ${rankedCompanyCount}곳 순위`}</h3>
          <p className={NOTE}>월급은 12를 곱했습니다. 남녀 금액이 다르면 둘 다 적고, 평균이 없으면 높은 쪽으로 순위를 매겼습니다.</p>
          <AmountTable ranked rows={rankedEntries} caption="연봉이나 월급 금액을 밝힌 회사의 신입 초봉 순위" />
          <h3 className={`${H3} mt-6`}>해가 지났거나 직군이 다른 곳</h3>
          <AmountTable rows={olderEntries} caption="2023년 모집요강과 공무직 모집요강의 신입 초봉" />
        </div>
        <div>
          <h3 className={H3}>비율·시급·기본급만 밝힌 곳</h3>
          <p className={NOTE}>%는 법정 최저임금을 100으로 본 값입니다. 월 209시간으로 바꾼 금액은 실제 연봉과 다를 수 있어 순위를 매기지 않았습니다. 해를 적지 않은 곳은 2025년입니다.</p>
          <BasisTable />
          <p className="mt-2 text-xs leading-5 text-muted-blue">
            삼양그룹 4곳은{" "}
            {samyang.map((row, i) => (
              <span key={row.company}>{i > 0 && ", "}<CompanyName row={row} /></span>
            ))}
            입니다. <span className="whitespace-nowrap">*는</span> 회사가 적은 기준이나 발표한 연봉에 맞춘 금액입니다. 한화생명은 2024년 4월 인사 담당자가 1년차 평균 연봉을{" "}
            <a href="https://www.news2day.co.kr/article/20240402500197" target="_blank" rel="nofollow noopener noreferrer" className={LINK}>‘5000만원대 중반’</a>
            이라고 말해, 실제 초봉은 표의 금액보다 낮을 수 있습니다.
          </p>
        </div>
      </div>
    </section>
  );
}
