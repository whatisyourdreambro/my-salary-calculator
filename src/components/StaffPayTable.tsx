// src/components/StaffPayTable.tsx
//
// 남녀·부문별 1인 평균 급여 — 사업보고서 '직원 등의 현황' 그대로(서버 컴포넌트). 값이 없는 회사는 부르는 쪽이 그리지 않는다.
// 줄이 많은 회사는 직원이 많은 부문 openRows 곳만 펴 두고 나머지는 접는다(아래 광고 자리를 밀지 않으려고).
// 칸마다 아래 여백(8px)에 가는 막대 — 이 회사에서 가장 높은 칸이 가득이다. 칸 높이는 그대로다(2026-12-27).
import type { StaffCell, StaffSegment } from "@/data/dart/dartStaff";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { staffPaySentences, type StaffPay } from "@/lib/salary-data/staffPay";
import { vars } from "@/components/motion/RowBar";

function Cell({ cell, top }: { cell: StaffCell | null; top: number }) {
  if (!cell) return <td className="py-2 px-2 text-faint-blue">—</td>;
  return (
    <td className="relative py-2 px-2 align-top">
      {cell[2] ? <span className="absolute inset-x-2 bottom-[2px] h-[3px]"><span data-ms-bar="" className="ms-edge-bar" style={vars(cell[2] / top)} /></span> : null}
      <span className="font-bold text-navy tabular-nums">{cell[2] ? formatManwonKorean(cell[2]) : "—"}</span>
      <span className="block text-xs leading-5 text-faint-blue tabular-nums">
        {cell[0].toLocaleString("ko-KR")}명{cell[1] === null ? "" : ` · ${cell[1]}년`}
      </span>
    </td>
  );
}

function Rows({ segments, caption, top }: { segments: readonly StaffSegment[]; caption: string; top: number }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-canvas-200 text-xs text-faint-blue">
            <th scope="col" className="py-2 pr-2 font-bold">부문</th>
            <th scope="col" className="py-2 px-2 font-bold">남성</th>
            <th scope="col" className="py-2 px-2 font-bold">여성</th>
          </tr>
        </thead>
        <tbody>
          {segments.map(([name, men, women]) => (
            <tr key={name} className="border-b border-canvas-200/60 last:border-0">
              <th scope="row" className="py-2 pr-2 align-top font-bold text-muted-blue">{name}</th>
              <Cell cell={men} top={top} />
              <Cell cell={women} top={top} />
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const LEGEND = "표의 작은 글씨는 직원 수와 평균 근속입니다.";

interface Props {
  companyName: string;
  staff: StaffPay;
  /** 펴 둘 부문 수 — 나머지는 접는다. 0 이면 표 전체를 접는다 */
  openRows: number;
  /** 같은 쪽 아래에 출처와 산정 기준이 이미 있으면, 출처 줄 대신 적을 한 문장 */
  footnote?: string;
}

export default function StaffPayTable({ companyName, staff, openRows, footnote }: Props) {
  const open = staff.segments.slice(0, openRows);
  const rest = staff.segments.slice(openRows);
  const top = Math.max(1, ...staff.segments.flatMap(([, men, women]) => [men?.[2] ?? 0, women?.[2] ?? 0]));
  return (
    <>
      <p>{staffPaySentences(companyName, staff).join(" ")}</p>
      {open.length > 0 && <Rows segments={open} caption={`${companyName} 부문·성별 1인 평균 급여`} top={top} />}
      {rest.length > 0 && (
        <details>
          <summary className="min-h-11 cursor-pointer py-3 text-sm font-bold text-electric">
            {open.length > 0 ? `나머지 부문 ${rest.length}곳` : `부문별 급여 표 보기(${rest.length}곳)`}
          </summary>
          <Rows segments={rest} caption={`${companyName} ${open.length > 0 ? "나머지 부문의" : "부문·성별"} 1인 평균 급여`} top={top} />
          {open.length === 0 && <p className="mt-2 text-xs leading-6 text-faint-blue">{LEGEND}</p>}
        </details>
      )}
      <p className="text-xs leading-6 text-faint-blue">
        {open.length > 0 ? `${LEGEND} ` : ""}
        {footnote ?? (
          <>
            등기임원 제외.
            {staff.weighted ? ` 성별 합계는 부문별 값을 직원 수로 가중했습니다${staff.executivesApart ? "(임원 줄은 뺌)" : ""}.` : ""} 출처:{" "}
            <a href={staff.dartUrl} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-2">
              DART {staff.fiscalYear} 사업보고서
            </a>
          </>
        )}
      </p>
    </>
  );
}
