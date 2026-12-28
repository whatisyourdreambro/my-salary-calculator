// 2025년까지의 지급률 기록(src/data/bonusData.ts) 세 표 — 2026-12-26 에 본문에서 마지막 광고 아래(insights/@below)로 옮겼다. 내용은 그대로다.
// ★기준 혼합 순위 금지: 월 기본급 대비 % / 연봉 대비 % / 정액을 표 3개로 나눈다.
import Link from "@/components/AppLink";
import { BONUS_PROFILES, type BonusPayout } from "@/data/bonusData";
import { visibleBonusSource } from "../_lib/reportDatasetMeta";
import "@/components/guides/article.css";
import "@/components/motion/rows.css";

interface FlatRow extends BonusPayout {
  nameKo: string;
  calcSlug: string;
  companyId?: string;
}

export const allRows: FlatRow[] = BONUS_PROFILES.flatMap((p) =>
  p.payouts.map((pay) => ({
    ...pay,
    nameKo: p.nameKo,
    calcSlug: p.calcSlug,
    companyId: p.companyId,
  }))
);

const sortRows = (rows: FlatRow[], value: (r: FlatRow) => number) =>
  [...rows].sort((a, b) => b.year - a.year || value(b) - value(a) || a.nameKo.localeCompare(b.nameKo, "ko"));

export const baseRows = sortRows(allRows.filter((r) => r.percentOfBase != null), (r) => r.percentOfBase!);
const salaryRows = sortRows(allRows.filter((r) => r.percentOfSalary != null), (r) => r.percentOfSalary!);
const fixedRows = sortRows(allRows.filter((r) => r.fixedAmountManwon != null), (r) => r.fixedAmountManwon!);

function CompanyCell({ row }: { row: FlatRow }) {
  return (
    <td className="py-2 px-3 font-bold">
      <Link
        href={`/calc/${row.calcSlug}`}
        className="underline decoration-canvas-200 underline-offset-2 hover:text-electric transition"
      >
        {row.nameKo}
      </Link>
    </td>
  );
}

function PayoutTable({
  id,
  title,
  subtitle,
  rows,
  valueHeader,
  renderValue,
}: {
  id: string;
  title: string;
  subtitle: string;
  rows: FlatRow[];
  valueHeader: string;
  renderValue: (r: FlatRow) => string;
}) {
  return (
    <section className="mt-10" aria-labelledby={id}>
      <h3 id={id} className="text-xl font-black text-navy mb-2">
        {title}
      </h3>
      <p className="text-sm text-muted-blue mb-4 leading-relaxed">{subtitle}</p>
      <div data-ms-copy="" className="ms-more-right overflow-x-auto rounded-2xl border border-canvas-200 bg-white">
        <table className="ms-tight-table w-full text-sm min-w-[640px]">
          <thead>
            <tr className="border-b border-canvas-200 text-left text-xs text-faint-blue">
              <th className="py-2.5 px-3 font-bold">기록 연도·비고 참조</th>
              <th className="py-2.5 px-3 font-bold">회사</th>
              <th className="py-2.5 px-3 font-bold">제도·사업부</th>
              <th className="py-2.5 px-3 font-bold">{valueHeader}</th>
              <th className="py-2.5 px-3 font-bold">비고·출처</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={`${r.calcSlug}-${r.year}-${r.scheme}-${r.division ?? ""}-${i}`} className="border-b border-canvas-200/60 align-top">
                <td className="py-2 px-3 tabular-nums text-faint-blue">{r.year}</td>
                <CompanyCell row={r} />
                <td className="py-2 px-3">
                  {r.scheme}
                  {r.division ? <span className="text-faint-blue"> · {r.division}</span> : null}
                </td>
                <td className="py-2 px-3 tabular-nums font-black text-electric">{renderValue(r)}</td>
                <td className="py-2 px-3 text-xs text-muted-blue max-w-[320px]">
                  {r.note ? <>{r.note} — </> : null}
                  {visibleBonusSource(r.source)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function PayoutHistoryTables() {
  return (
    <section aria-labelledby="history-heading" className="mx-auto my-12 max-w-3xl px-4">
      <h2 id="history-heading" className="text-2xl sm:text-3xl font-black text-navy">지급률 기록 — 기준별 세 표</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-blue">
        삼성전자 TAI의 사업부별 비율과 2022년부터의 지급률은 아래 세 표에 그대로 두었습니다. 곱하는 기준이 달라 표를 나눴습니다.
      </p>
      <PayoutTable
        id="base-heading"
        title="① 월 기본급 대비 지급률"
        subtitle="지급 연도 최신순 · 같은 해에는 지급률 내림차순. 회사명을 누르면 해당 성과급 계산기로 이동합니다."
        rows={baseRows}
        valueHeader="월 기본급 대비"
        renderValue={(r) => `${r.percentOfBase!.toLocaleString("ko-KR")}%`}
      />
      <PayoutTable
        id="salary-heading"
        title="② 연봉 대비 지급률"
        subtitle="삼성 OPI(초과이익성과급)처럼 연봉(기준연봉)을 기준으로 지급하는 제도입니다. ①의 월 기본급 기준과 %를 직접 비교하면 안 됩니다."
        rows={salaryRows}
        valueHeader="연봉 대비"
        renderValue={(r) => `${r.percentOfSalary!.toLocaleString("ko-KR")}%`}
      />

      <PayoutTable
        id="fixed-heading"
        title="③ 정액 지급"
        subtitle="1인 평균 지급액 또는 일괄 정액으로 발표된 사례입니다."
        rows={fixedRows}
        valueHeader="지급액"
        renderValue={(r) => `${r.fixedAmountManwon!.toLocaleString("ko-KR")}만원`}
      />
    </section>
  );
}
