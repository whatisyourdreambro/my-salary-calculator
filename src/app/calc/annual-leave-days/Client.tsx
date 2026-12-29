"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { CalcResultAd } from "@/components/AdPlacement";
import AnswerHead from "@/components/calc/AnswerHead";
import Chevron from "@/components/calc/Chevron";
import Meter from "@/components/motion/Meter";
import {
  entryBasedSchedule,
  fiscalYearSchedule,
  totalDays,
  type LeaveGrant,
} from "@/lib/annualLeave";

function toISO(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** 처음부터 펼쳐 두는 줄 수 — 나머지는 누르면 나온다(종전에는 두 표가 28줄까지 이어져 결과 아래가 한참 멀었다) */
const OPEN_ROWS = 5;

function Rows({ rows, head }: { rows: LeaveGrant[]; head?: boolean }) {
  return (
    <table className="w-full text-sm">
      {head && (
        <thead>
          <tr className="border-b border-canvas-200 dark:border-canvas-700 text-left text-xs text-muted-blue">
            <th className="py-2 px-2 font-bold">발생일</th>
            <th className="py-2 px-2 font-bold">구분</th>
            <th className="py-2 px-2 font-bold text-right">일수</th>
          </tr>
        </thead>
      )}
      <tbody>
        {rows.map((g) => (
          <tr key={`${g.grantDate}-${g.label}`} className="border-b border-canvas-100 dark:border-canvas-800">
            <td className="w-[38%] py-1.5 px-2 tabular-nums text-muted-blue dark:text-canvas-300">{g.grantDate}</td>
            <td className="py-1.5 px-2 font-bold text-navy dark:text-canvas-50">{g.label}</td>
            <td className="w-[24%] whitespace-nowrap py-1.5 px-2 tabular-nums font-black text-electric text-right">{g.days}일</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function GrantTable({ grants, empty }: { grants: LeaveGrant[]; empty: string }) {
  if (grants.length === 0) {
    return <p className="text-sm text-muted-blue px-1 py-3">{empty}</p>;
  }
  // 최근 발생분이 위로 — 발생일 내림차순. fiscalYearSchedule 은 월 단위 발생분을 먼저, 1/1 발생분을 나중에 넣어서
  // 단순 reverse 는 입사일이 2/1 뒤면 1/1 비례연차 행이 더 늦은 날짜 행 위에 왔다(2026-11-18 N2-calc-17 calc-01-F10).
  // 같은 날짜는 종전처럼 나중에 넣은 행이 위(reverse 뒤 안정 정렬). 행 수·생략 수는 종전과 같다(언제나 min(14, 전체)).
  const rows = [...grants].reverse().sort((a, b) => (a.grantDate < b.grantDate ? 1 : a.grantDate > b.grantDate ? -1 : 0)).slice(0, 14);
  const hidden = grants.length - rows.length;
  return (
    <>
      <Rows rows={rows.slice(0, OPEN_ROWS)} head />
      {rows.length > OPEN_ROWS && (
        <details className="group">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-center gap-1.5 text-[13px] font-bold text-electric [&::-webkit-details-marker]:hidden">
            이전 {rows.length - OPEN_ROWS}건 더 보기 <Chevron />
          </summary>
          <Rows rows={rows.slice(OPEN_ROWS)} />
          {hidden > 0 && (
            <p className="text-xs text-muted-blue px-2 pt-2">…이전 발생분 {hidden}건 생략 (합계에는 포함)</p>
          )}
        </details>
      )}
    </>
  );
}

/** 해마다 새로 생긴 일수를 두 방식으로 견준다 — 최근 다섯 해 */
function YearBars({ entry, fiscal }: { entry: LeaveGrant[]; fiscal: LeaveGrant[] }) {
  const byYear = (grants: LeaveGrant[]) => {
    const days = new Map<string, number>();
    for (const { grantDate, days: n } of grants) days.set(grantDate.slice(0, 4), (days.get(grantDate.slice(0, 4)) ?? 0) + n);
    return days;
  };
  const a = byYear(entry), b = byYear(fiscal);
  const years = [...new Set([...a.keys(), ...b.keys()])].sort().slice(-5);
  if (years.length < 2) return null;
  const most = Math.max(...years.flatMap((y) => [a.get(y) ?? 0, b.get(y) ?? 0]));
  const round = (n: number) => Math.round(n * 100) / 100;
  return (
    <div className="md:col-span-2">
      <p className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-bold text-muted-blue">해마다 새로 생긴 연차
        <span className="inline-flex items-center gap-1.5 text-xs font-medium"><i aria-hidden="true" className="h-2 w-2 rounded-full bg-[var(--pay-net)]" />입사일 기준</span>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium"><i aria-hidden="true" className="h-2 w-2 rounded-full bg-[var(--pay-pension)]" />회계연도 기준</span></p>
      <ul className="space-y-1.5">
        {years.map((y) => (
          <li key={y} className="flex items-center gap-3 text-xs tabular-nums">
            <b className="w-9 shrink-0 text-navy dark:text-canvas-50">{y}</b>
            <span className="min-w-0 flex-1 space-y-1">
              <Meter value={(a.get(y) ?? 0) / most} color="var(--pay-net)" className="!h-1.5" />
              <Meter value={(b.get(y) ?? 0) / most} color="var(--pay-pension)" className="!h-1.5" />
            </span>
            <span className="w-24 shrink-0 text-right text-muted-blue"><b className="text-navy dark:text-canvas-50">{round(a.get(y) ?? 0)}일</b> · {round(b.get(y) ?? 0)}일</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// initialUntil 은 서버(빌드)가 정한 기준일이다. 렌더 중에 new Date() 를 부르면 정적 HTML(빌드일)과 첫 클라이언트
// 렌더(방문일)가 달라 입력칸이 빌드일로 남거나 하이드레이션이 어긋난다 — 마운트 뒤 방문일로 한 번 맞춘다.
export default function AnnualLeaveDaysClient({ initialUntil }: { initialUntil: string }) {
  const [entry, setEntry] = useState("2023-03-02");
  const [until, setUntil] = useState(initialUntil);
  const untilEdited = useRef(false);
  useEffect(() => {
    if (!untilEdited.current) setUntil(toISO(new Date()));
  }, []);

  const { entryGrants, fiscalGrants, entryTotal, fiscalTotal, valid } = useMemo(() => {
    const ok = /^\d{4}-\d{2}-\d{2}$/.test(entry) && /^\d{4}-\d{2}-\d{2}$/.test(until) && entry <= until;
    if (!ok) return { entryGrants: [], fiscalGrants: [], entryTotal: 0, fiscalTotal: 0, valid: false };
    const eg = entryBasedSchedule(entry, until);
    const fg = fiscalYearSchedule(entry, until);
    return { entryGrants: eg, fiscalGrants: fg, entryTotal: totalDays(eg), fiscalTotal: totalDays(fg), valid: true };
  }, [entry, until]);

  return (
    <div className="space-y-5 mb-10">
      <div className="rounded-2xl bg-white dark:bg-canvas-900 border border-canvas-200 dark:border-canvas-800 p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="al-entry" className="mb-1.5 block text-[13px] font-bold leading-5 text-muted-blue">입사일</label>
          <input
            id="al-entry"
            type="date"
            value={entry}
            onChange={(e) => setEntry(e.target.value)}
            className="w-full rounded-xl px-4 py-4 text-lg font-black bg-canvas-50 dark:bg-canvas-800 border border-canvas-200 dark:border-canvas-700 text-navy dark:text-canvas-50 focus:outline-none focus:ring-2 focus:ring-electric/50"
            aria-label="입사일"
          />
        </div>
        <div>
          <label htmlFor="al-until" className="mb-1.5 block text-[13px] font-bold leading-5 text-muted-blue">기준일 (재직 중인 날)</label>
          <input
            id="al-until"
            type="date"
            value={until}
            onChange={(e) => {
              untilEdited.current = true;
              setUntil(e.target.value);
            }}
            className="w-full rounded-xl px-4 py-4 text-lg font-black focus:outline-none transition"
            style={{ backgroundColor: "#0145F208", border: "2px solid #0145F2", color: "#0145F2" }}
            aria-label="기준일"
          />
        </div>
      </div>

      {!valid ? (
        <p className="text-sm font-bold text-muted-blue text-center py-4">입사일과 기준일을 확인해 주세요 (기준일은 입사일 이후).</p>
      ) : (
        <div className="rounded-2xl overflow-hidden" style={{ boxShadow: "0 8px 40px #0145F225" }}>
          <AnswerHead id="leave-total" label="입사일 기준 누적 발생 연차" live="누적 연차" ask="며칠일까요?" text={`${entryTotal}일`} sub={`회계연도(1/1) 방식 누적: ${fiscalTotal}일 — 개근·80% 출근 가정`} />
          <div className="bg-white dark:bg-canvas-900 px-5 py-5 grid grid-cols-1 md:grid-cols-2 gap-6 sm:px-6">
            <YearBars entry={entryGrants} fiscal={fiscalGrants} />
            <div>
              <h3 className="text-sm font-black text-navy dark:text-canvas-50 mb-2">입사일 기준 발생 내역</h3>
              <GrantTable grants={entryGrants} empty="아직 발생한 연차가 없습니다 (1개월 개근 시 1일 발생)." />
            </div>
            <div>
              <h3 className="text-sm font-black text-navy dark:text-canvas-50 mb-2">회계연도(1/1) 기준 발생 내역</h3>
              <GrantTable grants={fiscalGrants} empty="아직 발생한 연차가 없습니다." />
            </div>
          </div>
        </div>
      )}

      {/* 결과 직하 광고 */}
      <CalcResultAd />
    </div>
  );
}
