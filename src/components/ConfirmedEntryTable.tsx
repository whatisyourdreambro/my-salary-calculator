// src/components/ConfirmedEntryTable.tsx
//
// 초봉이 확인된 회사와 그 출처 — 업종 순위 쪽과 대기업 순위 쪽의 마지막 광고 아래 (2026-12-26). 금액은 entryPay.ts 의 confirmedEntries.
// ★ 금액은 자료에 적힌 초봉이 아니라 첫해 금액이다(자료에 성과급이 없으면 더했다). 그래서 칸 이름이 '첫해 금액'이고, 표 앞 글이 그 까닭을 적는다.
// 금액마다 해가 다르다(보도·보고서·모집요강은 낸 해, 알리오는 결산 연도) — 해를 꼭 함께 적는다. 서버 컴포넌트.
import Link from "@/components/AppLink";
import SoftBreak from "@/components/SoftBreak";
import { RowBar } from "@/components/motion/RowBar";
import { formatManwonKorean } from "@/lib/manwonFormat";
import type { ConfirmedEntry } from "@/lib/salary-data/entryPay";

/** 표 앞 글에 넣는 문장 — 금액이 자료의 숫자와 다를 수 있다는 것 */
export const CONFIRMED_ENTRY_NOTE = "자료의 초봉에 성과급이 들어 있지 않으면 더해서, 자료에 적힌 금액보다 클 수 있습니다.";

export default function ConfirmedEntryTable({ entries, caption }: { entries: readonly ConfirmedEntry[]; caption: string }) {
  const top = Math.max(1, ...entries.map((entry) => entry.manwon));
  return (
    <>
      <div className="ms-bars">
      <table data-ms-still="" className="mt-2 w-full">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-canvas-200 text-xs text-faint-blue">
            <th scope="col" className="bg-transparent py-2 pl-0 pr-2 text-left text-xs font-bold">회사</th>
            <th scope="col" className="bg-transparent px-2 py-2 text-right text-xs font-bold">첫해 금액</th>
            <th scope="col" className="bg-transparent py-2 pl-2 pr-0 text-left text-xs font-bold">확인한 자료</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <tr key={entry.companyId} data-ms-scene="" className="border-b border-canvas-200/60 last:border-0">
              <th scope="row" className="relative min-w-[5.4em] bg-transparent py-2 pl-1.5 pr-2 text-left text-sm font-bold text-navy">
                <RowBar value={entry.manwon / top} />
                <Link href={`/salary-db/${entry.companyId}`} className="hover:text-electric hover:underline"><SoftBreak>{entry.name}</SoftBreak></Link>
              </th>
              <td className="whitespace-nowrap px-2 py-2 text-right text-sm font-black tabular-nums text-navy">{formatManwonKorean(entry.manwon)}</td>
              <td className="break-keep py-2 pl-2 pr-0 text-xs leading-5 text-muted-blue [overflow-wrap:anywhere]">
                <a href={entry.url} target="_blank" rel="nofollow noopener noreferrer" className="hover:text-electric hover:underline">
                  <SoftBreak>{entry.publisher}</SoftBreak>
                </a>{" "}
                <span className="whitespace-nowrap">{`(${entry.year}년)`}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      {entries.some((entry) => entry.official) && (
        <p className="mt-2 text-xs leading-5 text-muted-blue">
          공공기관은 알리오에 공시한 신입 초임 그대로입니다. 경영평가 성과급이 빠져 있는 곳이 많습니다.
        </p>
      )}
    </>
  );
}
