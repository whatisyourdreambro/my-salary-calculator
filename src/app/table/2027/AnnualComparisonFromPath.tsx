"use client";

// 2027 연봉 표 맨 끝의 2026·2027 비교 7행 (SEARCHINTENT-04, 2026-12-25).
// ★ 배치: table/2027/layout.tsx 의 모든 광고·공유·비교 상자 뒤에만 둔다. 값은 layout(서버)이 계산해 문자열로 넘기므로
//   세금 계산 코드가 브라우저로 내려가지 않는다. 연봉 표 밖의 경로는 null.
import { usePathname } from "next/navigation";
import Link from "@/components/AppLink";

interface ComparisonRow {
  label: string;
  net2026: string;
  net2027: string;
  change: string;
}

export default function AnnualComparisonFromPath({ rows }: { rows: ComparisonRow[] }) {
  if (usePathname()?.replace(/\/$/, "") !== "/table/2027/annual") return null;

  return (
    <div data-msy-module="annual-comparison-2027" className="mx-auto my-10 max-w-5xl px-4 text-foreground sm:px-6 lg:px-8">
      <h2 id="annual-comparison-2027" className="text-xl font-bold">연봉별 2026년·2027년 월 실수령액 비교</h2>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        본인 1명, 월 비과세 20만원 기준이며 단위는 원입니다. 국민연금 5.0%와 장기요양 13.90%를 반영했고, 고용보험은 0.9%로 계산했습니다.
      </p>
      <table aria-labelledby="annual-comparison-2027" className="mt-5 w-full text-sm tabular-nums">
        <thead>
          <tr className="border-b-2 border-border">
            <th scope="col" className="py-3 pr-2 text-left font-bold">연봉</th>
            <th scope="col" className="px-2 py-3 text-right font-bold">2026년</th>
            <th scope="col" className="px-2 py-3 text-right font-bold">2027년</th>
            <th scope="col" className="py-3 pl-2 text-right font-bold">차이</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-b border-border">
              <th scope="row" className="py-3 pr-2 text-left font-semibold">{row.label}</th>
              <td className="px-2 py-3 text-right text-muted-foreground">{row.net2026}</td>
              <td className="px-2 py-3 text-right font-bold">{row.net2027}</td>
              <td className="py-3 pl-2 text-right text-muted-foreground">{row.change}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-4 text-sm leading-6 text-muted-foreground">
        줄어드는 금액이 어디서 생기는지는{" "}
        <Link href="/calc/pension-hike-2027" className="text-primary underline underline-offset-4">국민연금 인상 계산기</Link>
        와{" "}
        <Link href="/social-insurance-rates-2027" className="text-primary underline underline-offset-4">2027 4대보험 요율표</Link>
        에서 확인할 수 있습니다.
      </p>
    </div>
  );
}
