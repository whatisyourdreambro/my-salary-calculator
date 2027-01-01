// src/components/ListedMoreCompanies.tsx
//
// 상장사 목록 쪽(/salary-db/listed)의 마지막 광고 아래 — 2026-12-26 에 더한 상장사들. 업종별로 접어 둔다.
// 위쪽 목록(광고 사이)에 넣으면 마지막 광고가 크게 내려가므로 따로 둔다. 링크는 접혀 있어도 HTML 에 있다. 서버 컴포넌트.
// 더한 곳의 문(src/config/newPages.ts LISTED_MORE_PAGES_LIVE)이 닫혀 있으면 아무것도 그리지 않는다.
import Link from "@/components/AppLink";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { listedMore, type DartLiteCompany } from "@/lib/salary-data/dartLite";

export default function ListedMoreCompanies() {
  if (!listedMore.length) return null;
  const groups = new Map<string, DartLiteCompany[]>();
  for (const company of [...listedMore].sort((a, b) => a.nameKo.localeCompare(b.nameKo, "ko"))) {
    groups.set(company.industryKo, [...(groups.get(company.industryKo) ?? []), company]);
  }
  const sorted = [...groups].sort((a, b) => b[1].length - a[1].length);
  return (
    <section data-msy-module="listed-more-companies" className="mx-auto max-w-5xl px-4 pb-8 sm:px-6 lg:px-8" aria-labelledby="listed-more-heading">
      <h2 id="listed-more-heading" className="mb-1 text-lg font-black text-navy sm:text-xl">
        상장사 {listedMore.length.toLocaleString("ko-KR")}곳 더 보기
      </h2>
      <p className="mb-4 text-sm leading-7 text-muted-blue">
        업종을 누르면 회사가 이름 순서로 열립니다. 쪽마다 신입과 연차별 연봉 어림, 세후 월급, 실적이 있습니다.
      </p>
      <div className="space-y-2">
        {sorted.map(([industry, companies]) => (
          <details key={industry} className="rounded-2xl border border-canvas-200 bg-white px-4 py-3">
            <summary className="cursor-pointer text-sm font-bold text-navy">
              {industry} {companies.length}곳
            </summary>
            <ul className="mt-3 grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
              {companies.map((c) => (
                <li key={c.stockCode} className="flex items-baseline justify-between gap-2 text-sm">
                  <Link href={`/salary-db/listed/${c.stockCode}`} className="min-w-0 truncate py-1 font-medium text-electric hover:underline">
                    {c.nameKo} 연봉
                  </Link>
                  <span className="shrink-0 text-xs tabular-nums text-muted-blue">{formatManwonKorean(c.avgSalaryManwon)}</span>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </section>
  );
}
