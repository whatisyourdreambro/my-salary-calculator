// src/components/PayForecastTable.tsx
//
// 2026 → 2027 대표 호봉 봉급 비교 표 (서버 컴포넌트) — /teacher-pay-2027·/police-pay-2027·/firefighter-pay-2027 공용.
// 행은 src/lib/payForecast2027.ts 가 만든다. 확정 전에는 머리글에 '예상'을 붙이고, confirmed 면 '2027 확정'·'월 차이'로
// 바뀐다. 행 수·열 수는 두 상태에서 같다.
// 휴대폰에서도 옆으로 밀지 않고 한눈에 들어와야 한다(2027 금액이 화면 밖으로 밀리면 이 쪽에 온 까닭이 사라진다) — 좁은 화면은 여백을 줄이고 월 차이를 2027 금액 아래에 적는다.

import type { PayForecastRow } from "@/lib/payForecast2027";

const fmt = (n: number) => n.toLocaleString("ko-KR");

type PayForecastTableProps = {
  caption: string;
  rows: ReadonlyArray<PayForecastRow>;
  /** 첫 열 머리글 — 교원 '호봉', 경찰·소방 '계급·호봉' */
  firstColumn: string;
  regionLabel: string;
  /** 2027 값이 공포된 봉급표 금액인지 (기본 false = 예상) */
  confirmed?: boolean;
};

export default function PayForecastTable({
  caption,
  rows,
  firstColumn,
  regionLabel,
  confirmed = false,
}: PayForecastTableProps) {
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={regionLabel}>
      <table className="w-full text-[13px] sm:text-sm tabular-nums sm:min-w-[520px]">
        <caption className="mb-3 text-left text-xs text-muted-blue">{caption}</caption>
        <thead>
          <tr className="border-b-2 border-canvas-200 text-navy">
            <th scope="col" className="py-3 px-1 sm:px-2 text-left font-black">{firstColumn}</th>
            <th scope="col" className="py-3 px-1 sm:px-2 text-right font-black whitespace-nowrap">2026<span className="hidden sm:inline"> 확정</span></th>
            <th scope="col" className="py-3 px-1 sm:px-2 text-right font-black whitespace-nowrap">{confirmed ? "2027 확정" : "2027 예상"}<span className="block text-xs font-normal text-faint-blue sm:hidden">월 차이</span></th>
            <th scope="col" className="hidden py-3 px-2 text-right font-black whitespace-nowrap sm:table-cell">{confirmed ? "월 차이" : "월 차이(예상)"}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-b border-canvas-100">
              <th scope="row" className="py-2.5 px-1 sm:px-2 text-left font-bold text-navy">
                <span className="whitespace-nowrap">{row.label}</span>
                {row.note && <span className="block text-xs font-normal text-faint-blue">{row.note}</span>}
              </th>
              <td className="py-2.5 px-1 sm:px-2 text-right text-muted-blue whitespace-nowrap">{fmt(row.base2026)}</td>
              <td className="py-2.5 px-1 sm:px-2 text-right font-bold text-navy whitespace-nowrap">
                {fmt(row.pay2027)}
                <span className="block text-xs font-normal text-electric sm:hidden">+{fmt(row.monthlyIncrease)}</span>
              </td>
              <td className="hidden py-2.5 px-2 text-right text-electric whitespace-nowrap sm:table-cell">+{fmt(row.monthlyIncrease)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
