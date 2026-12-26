// src/components/ConfirmedEntryTable.tsx
//
// 초봉이 확인된 회사와 그 출처 — 업종 순위 쪽과 대기업 순위 쪽의 마지막 광고 아래 (2026-12-26). 금액은 entryPay.ts 의 confirmedEntries.
// 금액마다 해가 다르다(보도·보고서·모집요강은 낸 해, 알리오는 결산 연도) — 해를 꼭 함께 적는다. 서버 컴포넌트.
import Link from "@/components/AppLink";
import { formatManwonKorean } from "@/lib/manwonFormat";
import type { ConfirmedEntry } from "@/lib/salary-data/entryPay";

export default function ConfirmedEntryTable({ entries, caption }: { entries: readonly ConfirmedEntry[]; caption: string }) {
  return (
    <>
      <table className="mt-2 w-full">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-canvas-200 text-xs text-faint-blue">
            <th scope="col" className="bg-transparent py-2 pl-0 pr-2 text-left text-xs font-bold">회사</th>
            <th scope="col" className="bg-transparent px-2 py-2 text-right text-xs font-bold">초봉</th>
            <th scope="col" className="bg-transparent py-2 pl-2 pr-0 text-left text-xs font-bold">확인한 자료</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <tr key={entry.companyId} className="border-b border-canvas-200/60 last:border-0">
              <th scope="row" className="min-w-[5.4em] bg-transparent py-2 pl-0 pr-2 text-left text-sm font-bold text-navy">
                <Link href={`/salary-db/${entry.companyId}`} className="hover:text-electric hover:underline">{entry.name}</Link>
              </th>
              <td className="whitespace-nowrap px-2 py-2 text-right text-sm font-black tabular-nums text-navy">{formatManwonKorean(entry.manwon)}</td>
              <td className="py-2 pl-2 pr-0 text-xs leading-5 text-muted-blue">
                <a href={entry.url} target="_blank" rel="nofollow noopener noreferrer" className="hover:text-electric hover:underline">
                  {entry.publisher}
                </a>{" "}
                <span className="whitespace-nowrap">{`(${entry.year}년)`}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {entries.some((entry) => entry.official) && (
        <p className="mt-2 text-xs leading-5 text-muted-blue">
          공공기관은 알리오에 공시한 신입 초임입니다. 경영평가 성과급이 빠져 있는 곳이 많습니다.
        </p>
      )}
    </>
  );
}
