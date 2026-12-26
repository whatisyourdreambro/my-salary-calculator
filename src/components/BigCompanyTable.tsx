// src/components/BigCompanyTable.tsx
//
// 대기업 연봉 순위(/salary-db/ranking)의 표 — 본 쪽의 1~30위와 마지막 광고 아래의 31~100위가 함께 쓴다 (2026-12-26).
// 휴대폰은 순위·회사·평균연봉·신입 네 칸, 640px 부터 평균 근속과 평균연봉의 세후 월급이 더 보인다. 신입은 확인된 초봉이면 금액만, 추정이면 '약'을 붙인다.
// 줄 높이는 이름 한 줄에 53px, 두 줄에 71px — 종전 표의 72px 를 넘지 않는다(본 쪽 표 아래에 광고가 있다).
// 글자 크기는 칸마다 적는다: globals.css 의 td 기본값이 table 에 적은 크기를 덮는다. 서버 컴포넌트.
import Link from "@/components/AppLink";
import SoftBreak from "@/components/SoftBreak";
import { formatManwonKorean } from "@/lib/manwonFormat";
import type { BigCompanyRow } from "@/lib/salary-data/bigCompanyRanking";

const won = formatManwonKorean;

export default function BigCompanyTable({ rows, caption }: { rows: readonly BigCompanyRow[]; caption: string }) {
  const amount = "whitespace-nowrap py-[9px] text-right text-xs leading-5 tabular-nums min-[360px]:text-[13px] min-[390px]:text-sm sm:text-[15px]";
  const head = "py-3 text-xs font-bold";
  return (
    <table className="w-full text-left">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className="whitespace-nowrap border-b border-canvas-200 bg-canvas/60 text-xs font-bold text-faint-blue">
          <th scope="col" className={`${head} pl-2.5 pr-1 text-center sm:px-4`}>순위</th>
          <th scope="col" className={`${head} px-1.5 sm:px-3`}>회사</th>
          <th scope="col" className={`${head} px-1.5 text-right sm:px-3`}>평균연봉</th>
          <th scope="col" className={`${head} pl-1.5 pr-3 text-right sm:px-3`}>신입</th>
          <th scope="col" className={`${head} hidden px-3 text-right sm:table-cell`}>평균 근속</th>
          <th scope="col" className={`${head} hidden px-4 text-right sm:table-cell`}>세후 월급(평균)</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.rank} className="border-b border-canvas-100 transition-colors last:border-0 hover:bg-canvas/50">
            <td className="py-[9px] pl-2.5 pr-1 text-center text-sm font-black tabular-nums text-navy sm:px-4 sm:text-base">{row.rank}</td>
            <td className="w-full px-1.5 py-[9px] sm:w-auto sm:px-3">
              <span className="block text-[13px] font-bold leading-[18px] text-navy min-[360px]:text-sm min-[360px]:leading-[18px] sm:text-base sm:leading-5">
                {row.href ? <Link href={row.href} className="hover:text-electric hover:underline"><SoftBreak>{row.name}</SoftBreak></Link> : <SoftBreak>{row.name}</SoftBreak>}
              </span>
              <span className="block text-[11px] font-medium leading-4 text-faint-blue">{row.industry}</span>
            </td>
            <td className={`${amount} px-1.5 font-black text-electric sm:px-3`}>{won(row.avgSalaryManwon)}</td>
            <td className={`${amount} pl-1.5 pr-3 font-bold text-navy sm:px-3`}>
              {row.entry ? `${row.entry.confirmed ? "" : "약 "}${won(row.entry.manwon)}` : "—"}
            </td>
            <td className={`${amount} hidden px-3 font-medium text-muted-blue sm:table-cell`}>{row.tenureYears != null ? `${row.tenureYears}년` : "—"}</td>
            <td className={`${amount} hidden px-4 font-medium text-muted-blue sm:table-cell`}>{`${row.netManwon.toLocaleString("ko-KR")}만원`}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
