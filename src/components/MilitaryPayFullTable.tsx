// 군인 계급별 전체 호봉표 — 공무원보수규정 별표 13 원문(src/lib/militaryPayFull.ts). 마지막 광고 아래에만 둔다.
// 새해 봉급표가 공포되면 자료 파일에 그해 표가 생기고, 이 표는 저절로 가장 새 연도와 지난해 대비 인상률을 보여 준다.
// 휴대폰에서는 칸 여백을 줄여 다섯 칸이 상자 안에 든다 — 종전에는 320px 에서 원사·준위 칸이 화면 밖으로 잘렸다(2027-01-02)
import Link from "@/components/AppLink";
import { MILITARY_PAY_FULL, MILITARY_RANKS, type MilitaryRank } from "@/lib/militaryPayFull";

const GROUPS: readonly { title: string; ranks: readonly MilitaryRank[] }[] = [
  { title: "부사관", ranks: ["하사", "중사", "상사", "원사"] },
  { title: "위관장교와 준위", ranks: ["소위", "중위", "대위", "준위"] },
  { title: "영관장교", ranks: ["소령", "중령", "대령"] },
  { title: "장성", ranks: ["준장", "소장"] },
];
const won = (value: number) => value.toLocaleString("ko-KR");
const percent = (now: number, before: number) => Math.round((now / before - 1) * 1000) / 10;

export const MILITARY_PAY_YEAR = Math.max(...Object.keys(MILITARY_PAY_FULL).map(Number));

/** 그해 표에서 계급들의 지난해 대비 인상률 범위 — 지난해 표가 없으면 null */
export function militaryRaise(year: number, ranks: readonly MilitaryRank[]): { min: number; max: number } | null {
  const [now, before] = [MILITARY_PAY_FULL[year], MILITARY_PAY_FULL[year - 1]];
  if (!now || !before) return null;
  const rates = ranks.flatMap((rank) => {
    const column = MILITARY_RANKS.indexOf(rank);
    return now.grid.flatMap((row, index) => (row[column] && before.grid[index]?.[column] ? [percent(row[column]!, before.grid[index][column]!)] : []));
  });
  return { min: Math.min(...rates), max: Math.max(...rates) };
}

export default function MilitaryPayFullTable() {
  const year = MILITARY_PAY_YEAR;
  const { grid, extra, amended } = MILITARY_PAY_FULL[year]!;
  const [y, m, d] = amended.split("-").map(Number);
  return (
    <section id="all-ranks" aria-labelledby="all-ranks-heading" className="mt-12 scroll-mt-24">
      <h2 id="all-ranks-heading" className="text-xl font-black text-navy">{year}년 군인 봉급표 전체 — 하사부터 소장까지</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-blue">
        공무원보수규정 별표 13({y}년 {m}월 {d}일 개정)의 월 봉급입니다. 수당을 더하고 세금과 기여금을 빼기 전 금액이며 단위는 원입니다.
      </p>
      <div className="mt-5 space-y-3">
        {GROUPS.map((group, groupIndex) => {
          const columns = group.ranks.map((rank) => MILITARY_RANKS.indexOf(rank));
          const raise = militaryRaise(year, group.ranks);
          return (
            <details key={group.title} open={groupIndex === 0} className="rounded-2xl border border-canvas-200 bg-white p-4 max-[359px]:px-2 sm:p-6">
              <summary className="min-h-11 cursor-pointer text-base font-bold leading-[2.75rem] text-navy">
                {group.title} <span className="text-sm font-normal text-faint-blue">{group.ranks.join("·")}</span>
              </summary>
              {raise && <p className="mb-3 text-sm text-muted-blue">{year - 1}년보다 {raise.min === raise.max ? `${raise.min}%` : `${raise.min}~${raise.max}%`} 올랐습니다.</p>}
              <table className="ms-tight-table w-full text-xs tabular-nums max-[409px]:[&_:is(td,th)]:!px-0.5 max-[359px]:[&_:is(td,th)]:!text-xs sm:text-sm [&_td]:text-right [&_thead_th:not(:first-child)]:text-right">
                <caption className="sr-only">{year}년 {group.title} 호봉별 월 봉급</caption>
                <thead><tr><th scope="col">호봉</th>{group.ranks.map((rank) => <th key={rank} scope="col">{rank}</th>)}</tr></thead>
                <tbody>
                  {grid.map((row, index) => columns.some((column) => row[column] !== null) && (
                    <tr key={index}><th scope="row">{index + 1}</th>{columns.map((column) => <td key={column}>{row[column] === null ? "" : won(row[column]!)}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </details>
          );
        })}
      </div>
      <p className="mt-3 text-sm leading-relaxed text-muted-blue">
        중장은 {won(extra.중장)}원, 대장은 {won(extra.대장)}원입니다. 병사는 이병 {won(extra.이등병)}원, 일병 {won(extra.일등병)}원, 상병 {won(extra.상등병)}원, 병장 {won(extra.병장)}원입니다. 진급과 장기복무까지 넣은 흐름은{" "}
        <Link href="/job/soldier" className="font-bold text-electric hover:underline">직업군인 연봉</Link>에서 볼 수 있습니다.
      </p>
    </section>
  );
}
