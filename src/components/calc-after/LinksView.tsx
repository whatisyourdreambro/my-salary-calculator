// 계산기 마지막 광고 아래의 공식 기준표와 링크 줄 — 자리와 규칙은 CalcAfterAdsLink.tsx 머리말, 글은 data/<계산기>.ts
import Link from "@/components/AppLink";

export interface CalcAfterAdsLinkItem {
  before: string;
  href: string;
  label: string;
  after: string;
}

/** 마지막 광고 아래 공식 기준표(원출처 수치 그대로, JSON-LD 없음) */
export interface CalcAfterAdsFacts {
  title: string;
  columns: readonly string[];
  rows: readonly (readonly string[])[];
  note?: string;
  source: { label: string; url: string };
}

// 폭은 calc/layout 광고 블록(max-w-4xl·같은 좌우 여백)과 맞춘다. 클래스는 모두 기존 사용분.
export default function LinksView({ facts, links: items }: { facts?: CalcAfterAdsFacts | null; links?: readonly CalcAfterAdsLinkItem[] | null }) {
  return (
    <>
      {facts && (
        <section
          data-msy-module="calc-after-ads-facts"
          aria-label={facts.title}
          className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-10"
        >
          <h2 className="mb-3 text-lg font-bold text-foreground">{facts.title}</h2>
          <div className="overflow-x-auto">
            <table className="ms-tight-table w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {facts.columns.map((col) => (
                    <th key={col} scope="col" className="py-2 pr-3 text-left font-semibold text-foreground">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {facts.rows.map((row) => (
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
          {facts.note && <p className="mt-3 text-sm leading-relaxed text-faint">{facts.note}</p>}
          <p className="mt-2 text-sm leading-relaxed text-faint">
            출처:{" "}
            <a href={facts.source.url} target="_blank" rel="noopener noreferrer" className="underline">
              {facts.source.label}
            </a>
          </p>
        </section>
      )}
      {items?.map((item) => (
        <p
          key={item.href}
          data-msy-module="calc-after-ads"
          className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 text-sm leading-relaxed text-faint"
        >
          {item.before}
          <Link href={item.href} className="font-bold text-primary hover:underline">
            {item.label}
          </Link>
          {item.after}
        </p>
      ))}
    </>
  );
}
