// 계산기 본문 속 작은 표(2026-12-26) — 마지막 광고 아래 공식 기준표(CalcAfterAdsLink)와 같은 모양이다. 서버 컴포넌트.
// 글(prose) 안에 두므로 not-prose 로 글 모양을 끊는다. ms-tight-table 은 휴대폰에서 낱말과 금액이 갈라지지 않게 한다 —
// 320px 화면에 들어가는 폭인지는 y27SeasonTaxArticles.test.ts 가 phoneTables 의 어림으로 본다.

interface CalcTextTableProps {
  head: readonly string[];
  /** 첫 칸은 줄 이름이다 */
  rows: readonly (readonly string[])[];
}

export default function CalcTextTable({ head, rows }: CalcTextTableProps) {
  return (
    <div className="overflow-x-auto not-prose my-3">
      <table className="ms-tight-table w-full text-sm">
        <thead>
          <tr className="border-b border-border">
            {head.map((cell) => (
              <th key={cell} scope="col" className="py-2 pr-3 text-left font-semibold text-foreground">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]} className="border-b border-border">
              {row.map((cell, i) =>
                i === 0 ? (
                  <th key={i} scope="row" className="py-2 pr-3 text-left font-semibold text-foreground">
                    {cell}
                  </th>
                ) : (
                  <td key={i} className="py-2 pr-3 text-muted-foreground tabular-nums">
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
