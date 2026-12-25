// src/components/CompanyWelfareFacts.tsx
//
// 회사·상장사 쪽의 마지막 광고 아래 — 사업보고서의 육아휴직·유연근무 사용 현황 3년치(서버 컴포넌트).
// CompanyBelowAdsBlocks 만 쓴다. 페이지(page.tsx)에 넣으면 광고 위로 올라가므로 넣지 않는다.
import { CalendarHeart } from "lucide-react";
import { formatWelfareValue, welfareFootnotes, welfareHeading, welfareSentences, type Welfare } from "@/lib/salary-data/welfare";

export default function CompanyWelfareFacts({ companyName, welfare }: { companyName: string; welfare: Welfare }) {
  const heading = welfareHeading(companyName, welfare);
  const sentences = welfareSentences(companyName, welfare);
  return (
    <section data-msy-module="company-welfare" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
      <h2 className="flex items-center gap-2 text-base font-black text-navy dark:text-canvas-50 mb-3">
        <CalendarHeart size={18} className="text-electric flex-shrink-0" />
        {heading}
      </h2>
      {sentences.length > 0 && <p className="text-sm leading-7 text-muted-blue dark:text-canvas-300">{sentences.join(" ")}</p>}
      <div className="mt-3 overflow-x-auto rounded-2xl border border-canvas-200 dark:border-canvas-800 bg-white dark:bg-canvas-900">
        <table className="ms-tight-table w-full text-sm">
          <caption className="sr-only">{heading} {welfare.years[2]}~{welfare.years[0]}년</caption>
          <thead>
            <tr className="border-b border-canvas-200 dark:border-canvas-800 text-xs text-faint-blue">
              <th scope="col" className="py-2 pl-3 pr-2 text-left font-bold sm:pl-4">구분</th>
              {welfare.years.map((year) => (
                <th key={year} scope="col" className="py-2 pl-2 text-right font-bold last:pr-3 sm:last:pr-4">{year}년</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {welfare.rows.map((row) => (
              <tr key={row.label} className="border-b border-canvas-200/60 dark:border-canvas-800/60 last:border-0">
                <th scope="row" className="py-2 pl-3 pr-2 text-left font-medium text-muted-blue dark:text-canvas-300 sm:pl-4">{row.label}</th>
                {row.values.map((value, i) => (
                  <td key={welfare.years[i]} className={`py-2 pl-2 text-right tabular-nums last:pr-3 sm:last:pr-4 ${i === 0 ? "font-bold text-navy dark:text-canvas-50" : "text-muted-blue dark:text-canvas-300"}`}>
                    {formatWelfareValue(value, row.unit)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs leading-6 text-faint-blue">
        {welfareFootnotes(welfare).join(" ")} 출처:{" "}
        <a href={welfare.dartUrl} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2">
          DART {welfare.years[0]} 사업보고서
        </a>
      </p>
    </section>
  );
}
