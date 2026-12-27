// src/components/CareerPayTable.tsx
//
// 연차별 연봉 어림과 세후 월급, 마지막 줄에 공시 평균 — 상장사 쪽(/salary-db/listed/[stockCode])의 첫 광고 바로 위 (2026-12-26).
// 이 자리에는 평균연봉의 공제 네 칸과 큰 숫자가 있었다. 그보다 높이가 크지 않아야 한다(아래에 광고 둘).
// 어림하는 법과 오차는 마지막 광고 아래 ListedCompanyMore 에 적는다. 서버 컴포넌트.
import type { CSSProperties } from "react";
import Link from "@/components/AppLink";
import { RowBar } from "@/components/motion/RowBar";
import { formatManwonShort } from "@/lib/manwonFormat";
import { salaryReportHref } from "@/lib/salaryRedirect";
import type { CareerEstimate } from "@/lib/salary-data/careerEstimate";

interface Props {
  estimate: CareerEstimate;
  avgSalaryManwon: number;
  fiscalYear: string;
  /** 연봉(만원) → 월 실수령액(만원) */
  netMonthly: (manwon: number) => number;
  /** 세후 셈의 요율 연도 */
  ratesYear: number;
}

export default function CareerPayTable({ estimate, avgSalaryManwon, fiscalYear, netMonthly, ratesYear }: Props) {
  const rows = [
    ...estimate.rows.map((row) => ({ ...row, filed: false })),
    { label: "전 직원 평균", manwon: avgSalaryManwon, filed: true },
  ];
  const top = Math.max(...rows.map((row) => row.manwon));
  return (
    <section
      data-msy-module="listed-career-net"
      className="mb-8 rounded-2xl border border-canvas-200 bg-white p-5 sm:p-6"
      aria-labelledby="career-heading"
    >
      <h2 id="career-heading" className="mb-2 text-lg font-black text-navy sm:text-xl">
        연차별 연봉과 세후 월급
      </h2>
      {/* 줄 뒤에 연봉만큼 막대가 깔린다. 첫 화면에 걸치는 표라 처음 그림부터 움직인다("load") */}
      <div className="ms-bars">
      <table data-ms-still="" className="ms-tight-table w-full whitespace-nowrap text-sm">
        <thead>
          <tr className="border-b border-canvas-200 text-left text-xs text-faint-blue">
            <th scope="col" className="py-1.5 pr-2 font-bold">연차</th>
            <th scope="col" className="py-1.5 pr-2 font-bold">연봉</th>
            <th scope="col" className="py-1.5 font-bold">세후 월급</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => {
            const href = salaryReportHref(row.manwon * 10_000);
            const net = `${netMonthly(row.manwon).toLocaleString("ko-KR")}만원`;
            return (
              <tr key={row.label} data-ms-scene="load" style={{ "--ms-i": i } as CSSProperties} className="border-b border-canvas-200/60 last:border-0">
                <th scope="row" className="relative bg-transparent py-1.5 pr-2 text-left font-bold text-muted-blue"><RowBar value={row.manwon / top} quiet={row.filed} />{row.label}</th>
                <td className={`py-1.5 pr-2 font-black tabular-nums ${row.filed ? "text-primary" : "text-navy"}`}>
                  {row.filed ? formatManwonShort(row.manwon) : `약 ${formatManwonShort(row.manwon)}`}
                </td>
                <td className="py-1.5 font-bold tabular-nums text-navy">
                  {href ? (
                    <Link href={href} className="text-electric hover:underline">{net}</Link>
                  ) : (
                    net
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      </div>
      <p className="mt-2 text-xs leading-5 text-muted-blue">
        {`전 직원 평균은 ${fiscalYear}년 사업보고서 값이고, 위 네 줄은 그 값과 평균 근속으로 어림했습니다. 세후는 ${ratesYear}년 요율, 본인 1명, 비과세 월 20만원으로 셈했습니다.`}
      </p>
    </section>
  );
}
