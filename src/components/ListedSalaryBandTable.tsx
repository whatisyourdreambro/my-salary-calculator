// src/components/ListedSalaryBandTable.tsx
//
// "이 연봉대의 상장사 공시 연봉" 표 (server component) — /salary/[amount] 211p ·
// /monthly/[amount] 105p 증강 (2026-08-30 성장 제안 ①). 그리드 페이지의 준중복
// 해소(페이지별 회사 표가 전부 다름) + lite/salary-db 대량 내부링크.
// ★서버 전용 — dartReport(dartDisclosed 1.3MB) import. 클라 컴포넌트에서 사용 금지.
// 배치 규칙: 반드시 페이지의 모든 광고 아래 (2026-08-16 광고 위 UI 금지).

import Link from "@/components/AppLink";
import { dartReportStats, getListedBySalaryBand } from "@/lib/salary-data/dartReport";
import { ShieldCheck } from "lucide-react";
import { formatManwonKorean } from "@/lib/manwonFormat";

export default function ListedSalaryBandTable({
  annualWon,
  title,
}: {
  /** 기준 연봉 (원) — 월급 페이지는 ×12 환산해 전달 */
  annualWon: number;
  title?: string;
}) {
  const rows = getListedBySalaryBand(annualWon);
  if (rows.length === 0) return null;

  return (
    <section data-msy-module="listed-band" aria-labelledby="listed-band-heading">
      <h2
        id="listed-band-heading"
        className="text-lg font-black text-navy mb-1 inline-flex items-center gap-2"
      >
        <ShieldCheck size={17} className="text-electric" aria-hidden="true" />
        {title ?? `연봉 ${formatManwonKorean(Math.round(annualWon / 10000))} 수준의 공시기업`}
      </h2>
      <p className="text-xs text-muted-blue mb-4">
        {dartReportStats.rankYear} 사업연도 DART 사업보고서 직원 현황의 연간 급여총액을 인원으로 나눈 값이
        이 연봉대(±5~8%)인 공시기업입니다. 회사가 공시한 1인 평균 급여액이나 회사 페이지 금액과 다를 수 있습니다.
      </p>
      <div className="overflow-x-auto rounded-2xl border border-canvas-200 bg-white">
        {/* 휴대폰에서는 옆으로 밀지 않게 업종 칸을 빼고, 금액은 한 줄로 둔다(2026-12-25: "1억 1,997만/원"처럼 쪼개졌다) */}
        <table className="w-full text-sm sm:min-w-[440px]">
          <thead>
            <tr className="border-b border-canvas-200 text-left text-xs text-faint-blue">
              <th className="py-2.5 px-2 font-bold sm:px-3">회사</th>
              <th className="whitespace-nowrap py-2.5 px-2 font-bold sm:px-3">급여총액÷인원</th>
              <th className="whitespace-nowrap py-2.5 px-2 font-bold sm:px-3">직원 수</th>
              <th className="hidden py-2.5 px-3 font-bold sm:table-cell">업종</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.stockCode || row.nameKo} className="border-b border-canvas-200/60">
                <td className="py-2 px-2 font-bold text-navy sm:px-3">
                  {row.href ? (
                    <Link href={row.href} className="hover:text-electric hover:underline">
                      {row.nameKo}
                    </Link>
                  ) : (
                    row.nameKo
                  )}
                </td>
                <td className="whitespace-nowrap py-2 px-2 tabular-nums font-black text-electric sm:px-3">
                  {formatManwonKorean(row.avgSalaryManwon)}
                </td>
                <td className="whitespace-nowrap py-2 px-2 tabular-nums text-muted-blue sm:px-3">
                  {row.employeeCount.toLocaleString("ko-KR")}명
                </td>
                <td className="hidden py-2 px-3 text-muted-blue sm:table-cell">{row.industryKo}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-muted-blue">
        전 직급 평균(신입 초봉 아님) · 전체 목록은{" "}
        <Link href="/salary-db/listed" className="font-bold text-electric hover:underline">
          공시기업 공시 연봉
        </Link>
        에서 확인하세요.
      </p>
    </section>
  );
}
