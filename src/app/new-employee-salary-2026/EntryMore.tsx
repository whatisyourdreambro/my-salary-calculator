// 신입 초봉 순위 쪽의 마지막 광고(HomeTopAd) 아래 (2026-12-26): 표를 만든 방법, 회사별 원문 문구(접힘), 종전 본 표였던 추정 TOP 50(접힘).
// ★ 광고 위로 옮기지 말 것. 서버 컴포넌트.
import Link from "@/components/AppLink";
import { OFFICIAL_ENTRY_CHECKED_ON, type OfficialEntryRow } from "@/data/officialEntryPay";
import { formatManwonShort } from "@/lib/manwonFormat";
import { basisGroups, olderEntries, rankedEntries } from "@/lib/salary-data/officialEntryRanking";
import { LINK } from "./EntryTables";
import "./entry.css";

const box = "rounded-2xl border border-canvas-200 bg-white p-5 sm:p-6";
const summary = "cursor-pointer break-keep text-base font-black text-navy";
const text = "text-sm leading-7 text-muted-blue";

export interface EstimatedEntry {
  id: string;
  name: string;
  tier: string;
  manwon: number;
}

/** 근거 목록의 한 줄 — 삼양그룹 네 곳처럼 같은 표를 쓰면 한 번만 적는다 */
const evidence: readonly { name: string; row: OfficialEntryRow }[] = [
  ...[...rankedEntries, ...olderEntries].map((row) => ({ name: row.company, row })),
  ...basisGroups.map(({ name, rows }) => ({ name, row: rows[0] })),
];

const sourceLine = ({ source }: OfficialEntryRow) => [source.title, source.page && `${source.page}쪽`, source.date.replace(/-/g, ".")].filter(Boolean).join(", ");

export default function EntryMore({ estimated }: { estimated: readonly EstimatedEntry[] }) {
  const [y, m, d] = OFFICIAL_ENTRY_CHECKED_ON.split("-").map(Number);
  return (
    <div className="mx-auto mt-8 max-w-3xl space-y-4">
      <section className={box} aria-labelledby="entry-method">
        <h2 id="entry-method" className="mb-2 text-lg font-black text-navy">이 표를 만든 방법</h2>
        <div className={`${text} space-y-2`}>
          <p>
            {`상장사 260여 곳이 2026년에 거래소에 낸 지속가능경영보고서에서 신입 임금이 적힌 쪽을 찾았습니다. 거기서 찾지 못한 현대홈쇼핑과 LG헬로비전은 2025년에 낸 보고서의 2024년 값입니다. 거래소에 없는 곳은 회사 홈페이지의 보고서를, 그 밖에는 채용 홈페이지와 대학 취업 공지에 올라온 모집요강을 봤습니다. ${y}년 ${m}월 ${d}일에 모두 원문을 다시 열어 해와 단위, 주석을 확인했습니다. 쪽 번호는 PDF 파일의 차례입니다.`}
          </p>
          <p>
            경력 입사자까지 섞인 평균만 적은 곳(효성중공업, 효성티앤씨 등), 무엇을 적은 값인지 분명하지 않은 곳(현대모비스, 롯데하이마트,
            삼성전기, 삼성E&amp;A), ‘4천만원대’처럼 폭이 넓게만 알려진 곳은 넣지 않았습니다. 빠진 회사나 틀린 금액은{" "}
            <Link href="/contact" className={LINK}>문의</Link>로 알려 주세요.
          </p>
          <p>
            성과급까지 보려면 <Link href="/insights/bonus-payout-history-2026" className={LINK}>회사별 성과급 지급일·지급률</Link>을, 공공기관은{" "}
            <Link href="/public-institutions" className={LINK}>공공기관 신입 초봉 순위</Link>를 보세요. 회사 이름이 아니라 학력과 회사 크기로 평균을 보려면{" "}
            <Link href="/new-employee-2026" className={LINK}>중소기업·중견기업·대기업 초봉</Link>에 있습니다.
          </p>
        </div>
      </section>

      <details className={box}>
        <summary className={summary}>회사별 원문 문구와 조건</summary>
        <p className={`${text} mt-3`}>보고서의 표는 칸 이름과 숫자를 이어서 옮겼습니다.</p>
        <dl className="mt-1 divide-y divide-canvas-200 break-keep text-[13px] leading-6 text-muted-blue [overflow-wrap:anywhere] [&_b]:text-navy entry-div-py-2 [&_dt]:text-navy">
          {evidence.map(({ name, row }) => (
            <div key={name + (row.unit ?? "") + row.use}>
              <dt><b>{name}</b> {row.who}</dt>
              <dd>{`“${row.quote}”`}</dd>
              {(row.note || row.how) && <dd>{[row.note, row.how].filter(Boolean).join(". ")}</dd>}
              <dd className="text-xs">{sourceLine(row)}</dd>
            </div>
          ))}
        </dl>
      </details>

      <details className={box}>
        <summary className={summary}>{`머니샐러리 추정 TOP ${estimated.length} — 성과급까지 더한 첫해 금액`}</summary>
        <p className={`${text} mt-3`}>
          회사가 밝힌 금액이 아닙니다. 공개된 정보와 업계 통념으로 본 신입 기본급에 평균 성과급을 더한 2026년 추정(흔히 ‘영끌’이라고 부르는
          금액)이라 위 순위와 견줄 수 없습니다. 스톡옵션과 우리사주는 넣지 않았습니다.
        </p>
        <ol className="mt-2 grid gap-x-8 text-sm sm:grid-cols-2 [&_li]:flex [&_li]:items-baseline [&_li]:gap-2 [&_li]:border-b [&_li]:border-canvas-200 entry-li-py-2">
          {estimated.map((company, index) => (
            <li key={company.id}>
              <span className="w-6 shrink-0 font-black tabular-nums text-electric">{index + 1}</span>{" "}
              <span className="min-w-0 flex-1 font-bold text-navy">
                <Link href={`/salary-db/${company.id}`} className={LINK}>{company.name}</Link>{" "}
                <span className="text-[11px] font-medium text-faint-blue">{company.tier}</span>
              </span>{" "}
              <span className="shrink-0 tabular-nums text-muted-blue">약 {formatManwonShort(company.manwon)}</span>
            </li>
          ))}
        </ol>
      </details>
    </div>
  );
}
