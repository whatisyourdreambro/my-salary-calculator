// src/components/OccupationRanking.tsx
//
// 직업 461개 연봉 순위 — /job 의 마지막 광고(MultiplexAd) 아래에만 둔다. 광고 위로 옮기지 말 것 (2026-12-26).
// 분야별 전체 표(접어 둠)와 짧은 순위 셋(문과 · 자격증이 있는 전문직 · 학력을 덜 보는 직업). 새 직업 쪽 111개로 가는 링크가 여기서 나간다.
// 순서와 고른 규칙은 src/lib/occupationRanking.ts. 표가 길어 칸마다 클래스를 달지 않고 표에서 한 번에 꾸민다. 서버 컴포넌트.
import Link from "@/components/AppLink";
import RowBar, { BARS } from "@/components/stats/RowBar";
import { OCCUPATIONS_CHECKED_ON, occupations } from "@/data/occupations";
import { formatManwonShort } from "@/lib/manwonFormat";
import { rankingByField, shortRankings, type RankedOccupation } from "@/lib/occupationRanking";
import "./stats/looks.css";

/** 만원 단위 표의 칸 — 1억부터는 '1.9억' */
const cell = (manwon: number | null) => (manwon === null ? "–" : manwon >= 10_000 ? formatManwonShort(manwon).replace(/원$/, "") : manwon.toLocaleString("ko-KR"));

// 칸이 좁은 표가 많아 넓은 화면에서도 여백을 줄이고(px-1.5), 금액과 '순위'가 갈라지지 않게 한다.
// 360px 보다 좁으면 글자와 여백을 더 줄이고 '1억 4,625만'만 두 줄로 나눈다 — 마지막 칸이 화면 밖으로 잘렸다(2027-01-02)
const table =
  "ms-tight-table w-full [&_:is(td,th)]:px-1.5 [&_:is(td,th)]:text-sm [&_:is(td,th)]:[word-break:keep-all] [&_td]:whitespace-nowrap [&_a]:font-semibold [&_a]:text-blue-600 [&_a]:underline wage-a-underline-offset-4 dark:[&_a]:text-blue-400 " +
  "[&_small]:block [&_small]:text-xs [&_small]:font-normal [&_small]:text-gray-500 dark:[&_small]:text-gray-400 " +
  "[&_tbody_th]:bg-transparent [&_tbody_th]:text-left wage-tbody-th-font-medium [&_td]:text-right [&_:is(td,th)]:py-2.5 " +
  "wage-tr-first-child-w-10 [&_tr>:first-child]:text-gray-500 dark:[&_tr>:first-child]:text-gray-400 " +
  "max-[359px]:[&_:is(td,th)]:!px-1 max-[359px]:[&_:is(td,th)]:!text-xs max-[359px]:[&_td]:!whitespace-normal";
const box = "rounded-2xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800";

/** 찾는 이름을 크게, 조사에서 쓰는 이름이 다르면 작게 */
function Name({ row: { href, label, occupation } }: { row: RankedOccupation }) {
  return (
    <>
      {href ? <Link href={href}>{label}</Link> : label}
      {label !== occupation.name && <small>{occupation.name}</small>}
    </>
  );
}

export default function OccupationRanking() {
  const year = occupations[0].surveyYear;
  return (
    <section id="ranking" aria-labelledby="ranking-heading" data-msy-module="job-ranking" className="mt-10 scroll-mt-24">
      <h2 id="ranking-heading" className="text-xl font-bold text-gray-900 dark:text-white">
        직업 {occupations.length}개 연봉 순위
      </h2>
      <p className="mt-2 text-sm leading-7 text-gray-600 dark:text-gray-300">
        한국고용정보원이 {year}년에 직업마다 평균 30명에게 물은 세전 연봉입니다. 중위가 높은 순이고, 중위가 같으면 상위 25%가 높은 순입니다. 물은 사람이 적어 몇 계단 차이는 큰 뜻이 없고, 조사한 곳도 직업을 견주는 참고 자료로만 쓰라고 안내합니다. 밑줄이 있는 직업은 세후 월급과 되는 길까지 볼 수 있습니다.
      </p>

      <h3 className="mt-6 text-lg font-bold text-gray-900 dark:text-white">분야별 전체 순위</h3>
      <div className="mt-3 space-y-2">
        {rankingByField.map((group) => (
          <details key={group.field} id={`ranking-${group.field}`} className={`${box} scroll-mt-24`}>
            <summary className="cursor-pointer px-4 py-3.5 text-sm font-bold leading-6 text-gray-900 sm:text-base dark:text-white">
              {group.name}
              <span className="block pl-4 text-xs font-normal leading-5 text-gray-500 dark:text-gray-400">
                {`${group.rows.length}개 직업 · 1위 ${group.rows[0].label} ${formatManwonShort(group.rows[0].occupation.pay[1])}`}
              </span>
            </summary>
            <div className="px-2 pb-3 sm:px-4">
              <table className={table}>
                <caption className="pb-1 text-right text-xs">단위 만원, 순위는 전체 {occupations.length}개 가운데</caption>
                <thead>
                  <tr>
                    <th scope="col">순위</th>
                    <th scope="col">직업</th>
                    <th scope="col">하위 25%</th>
                    <th scope="col">중위</th>
                    <th scope="col">상위 25%</th>
                  </tr>
                </thead>
                <tbody>
                  {group.rows.map((row) => (
                    <tr key={row.occupation.code}>
                      <td>{row.rank}</td>
                      <th scope="row"><Name row={row} /></th>
                      <td>{cell(row.occupation.pay[0])}</td>
                      <td className="font-bold">{cell(row.occupation.pay[1])}</td>
                      <td>{cell(row.occupation.pay[2])}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {shortRankings.map((ranking) => (
          <div key={ranking.id} id={`ranking-${ranking.id}`} className={`${box} scroll-mt-24 p-4`}>
            <h3 className="text-base font-bold text-gray-900 dark:text-white">{ranking.title}</h3>
            <p className="mt-1 text-xs leading-5 text-gray-500 dark:text-gray-400">{ranking.rule}</p>
            <div className={BARS}>
            <table className={`mt-2 ${table}`}>
              <caption className="sr-only">{ranking.title} 1~{ranking.rows.length}위</caption>
              <thead>
                <tr>
                  <th scope="col">순위</th>
                  <th scope="col">직업</th>
                  <th scope="col">중위 연봉</th>
                </tr>
              </thead>
              <tbody>
                {ranking.rows.map((row, index) => (
                  <tr key={row.occupation.code} data-ms-quiet="">
                    <td><RowBar value={row.occupation.pay[1] / ranking.rows[0].occupation.pay[1]} />{index + 1}</td>
                    <th scope="row"><Name row={row} /></th>
                    <td className="font-bold">{formatManwonShort(row.occupation.pay[1])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-4 text-xs leading-6 text-gray-500 dark:text-gray-400">
        자료:{" "}
        <a href="https://www.wagework.go.kr/pt/b/a/retrieveCtgrSrch.do" target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2">
          임금직업포털 워크피디아
        </a>
        {" "}(한국고용정보원, {OCCUPATIONS_CHECKED_ON} 확인). 스스로 답한 값이라 경력과 회사에 따라 실제 급여와 다를 수 있습니다. 위 직업 카드의 평균은 머니샐러리 참고값이라 이 표와 기준이 다릅니다.
      </p>
    </section>
  );
}
