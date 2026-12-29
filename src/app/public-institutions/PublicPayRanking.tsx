"use client";

// 공공기관·지방공기업 신입 초봉·평균연봉 순위표.
// 모든 행을 서버가 그려 둔다(검색엔진과 자바스크립트가 꺼진 화면에서도 읽힌다). 화면에서는 50곳만 먼저 보이고,
// 유형·정렬(표 머리글)·이름으로 고르면 그 안에서 순위를 다시 매긴다. 금액은 만원 단위로 반올림한 공시 값이고 세후만 사이트 계산이다.
// 2026-12-27: 고르면 줄이 새 자리로 미끄러지고(보이는 것만), 줄 뒤의 막대가 고른 금액의 크기를 말한다.
import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ArrowDown, ChevronsUpDown, Search } from "lucide-react";
import Link from "@/components/AppLink";
import RowBar, { BARS } from "@/components/stats/RowBar";
import { glide, warmGlide } from "@/lib/motion/glide";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { PUBLIC_PAY_KINDS, type PublicPayRow } from "@/lib/publicPayRanking";
import "../../components/stats/looks.css";

const STEP = 50;
const KIND_BUTTONS = ["전체", "공기업", "준정부", "기타공공", "지방"];
const squash = (text: string) => text.replace(/[\s()·-]/g, "").toLowerCase();

export default function PublicPayRanking({ rows }: { rows: readonly PublicPayRow[] }) {
  const [kind, setKind] = useState<number | null>(null);
  const [by, setBy] = useState<"entry" | "average">("entry");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(STEP);

  const ranked = useMemo(() => {
    const at = by === "entry" ? 3 : 5;
    return rows
      .filter((row) => kind === null || row[1] === kind)
      .sort((a, b) => (b[at] ?? 0) - (a[at] ?? 0) || a[0].localeCompare(b[0], "ko"))
      .map((row, index) => ({ row, rank: row[at] === null ? "-" : index + 1 }));
  }, [rows, kind, by]);
  const needle = squash(query);
  const shown = needle ? ranked.filter(({ row }) => squash(`${row[0]} ${row[2]} ${row[9] ?? ""}`).includes(needle)) : ranked;
  const body = useRef<HTMLTableSectionElement>(null);
  useEffect(warmGlide, []);
  const at = by === "entry" ? 3 : 5;
  const most = Math.max(1, ...shown.map(({ row }) => row[at] ?? 0));
  const choose = (next: () => void) => glide(body.current, () => flushSync(() => { next(); setLimit(STEP); }));
  const sortHead = (key: "entry" | "average", label: string) => (
    <th scope="col" aria-sort={by === key ? "descending" : "none"} className="!p-0">
      <button type="button" onClick={() => choose(() => setBy(key))} className={`inline-flex min-h-12 w-full items-center justify-end gap-1 px-1.5 sm:px-4 ${by === key ? "font-bold text-link" : "font-semibold"}`}>
        {label}{by === key ? <ArrowDown aria-hidden="true" className="h-3.5 w-3.5" /> : <ChevronsUpDown aria-hidden="true" className="h-3.5 w-3.5 opacity-60" />}
      </button>
    </th>
  );

  return (
    <div>
      <div className="grid grid-cols-5 gap-1.5 sm:flex sm:gap-2" role="group" aria-label="기관 유형">
        {KIND_BUTTONS.map((label, index) => {
          const value = index === 0 ? null : index - 1;
          return (
            <button key={label} type="button" aria-pressed={kind === value} onClick={() => choose(() => setKind(value))}
              className={`min-h-11 rounded-xl border text-sm font-semibold transition-colors sm:px-5 ${kind === value ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:border-primary"}`}>{label}</button>
          );
        })}
      </div>
      <label className="mt-2 flex min-h-12 items-center gap-2 rounded-xl border border-border bg-card px-4 wage-border-primary">
        <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-muted-foreground" />
        <span className="sr-only">기관 이름이나 지역 찾기</span>
        <input type="search" value={query} maxLength={30} placeholder="기관 이름이나 지역 (예: 코레일, 부산)" autoComplete="off" onChange={(event) => choose(() => setQuery(event.target.value))} className="min-w-0 flex-1 bg-transparent py-2 text-base text-foreground outline-none placeholder:text-muted-foreground" />
      </label>
      <p className="mt-2 text-sm text-muted-foreground" aria-live="polite">{shown.length.toLocaleString("ko-KR")}곳 · {by === "entry" ? "신입 초봉" : "평균연봉"} 높은 순</p>

      <div className={BARS}>
      <table className="ms-tight-table mt-1 w-full text-sm [&_small]:block [&_small]:text-xs [&_small]:font-normal [&_small]:text-muted-foreground wage-a-text-link [&_a]:underline [&_tbody_th]:bg-transparent [&_td]:text-right">
        <caption className="sr-only">공공기관과 지방공기업의 2025년 결산 신입 초봉과 평균연봉</caption>
        <thead><tr><th scope="col" className="w-10 whitespace-nowrap sm:w-20">순위</th><th scope="col">기관</th>{sortHead("entry", "신입 초봉")}{sortHead("average", "평균연봉")}</tr></thead>
        <tbody ref={body}>
          {shown.map(({ row: [name, type, place, entry, net, average, tenure, href, bonus], rank }, index) => (
            <tr key={name} hidden={index >= limit} data-ms-quiet="">
              <td>{index < limit && <RowBar value={((by === "entry" ? entry : average) ?? 0) / most} />}{rank}</td>
              {/* 좁은 화면에서는 긴 이름을 나누고 금액을 한 줄로 지킨다 — 320px 에서 표가 화면 밖으로 넘쳤다 */}
              <th scope="row" className="wage-max-389px-break-all">{href ? <Link href={href}>{name}</Link> : name}<small>{`${PUBLIC_PAY_KINDS[type]}${place && ` · ${place}`}`}</small></th>
              <td className="whitespace-nowrap">{entry === null ? "-" : `${formatManwonKorean(entry)}${bonus ? "*" : ""}`}{net !== null && <small>{`세후 월 ${net}만원`}</small>}</td>
              <td className="whitespace-nowrap">{formatManwonKorean(average)}{tenure !== null && <small>{`근속 ${tenure}년`}</small>}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      {shown.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">찾는 이름의 기관이 없어요. 줄여 쓴 이름이라면 정식 이름으로 찾아 보세요.</p>}
      {shown.length > limit && (
        <button type="button" onClick={() => setLimit(limit + STEP * 2)} className="mt-4 min-h-12 w-full rounded-xl border border-border bg-card font-semibold text-foreground hover:border-primary">
          더 보기 ({limit}/{shown.length})
        </button>
      )}
    </div>
  );
}
