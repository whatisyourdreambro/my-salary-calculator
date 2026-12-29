"use client";

// /job 의 머리 — 분야를 고르거나 직업 이름을 치면 열 줄의 순위가 제자리에서 바뀐다 (2026-12-27, 구역 F).
//
//  - 서버 HTML 에는 전체 상위 열 개가 들어 있다. 나머지 451개는 이 쪽 맨 아래의 분야별 표(OccupationRanking, #ranking)에 이미 있으므로
//    자료를 다시 받지 않고 처음 만질 때 그 표에서 한 번 읽는다.
//  - 줄 수와 줄 높이가 늘 같아(열 칸) 무엇을 골라도 아래 광고가 움직이지 않는다. 남은 줄은 새 자리로 미끄러지고 새 줄은 떠오른다.
//  - 줄마다 밑줄 자리의 막대가 중위 연봉의 크기다. 길이의 기준은 언제나 전체 1위라 분야를 바꿔도 서로 견줄 수 있다.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Search, X } from "lucide-react";
import Link from "@/components/AppLink";
import { glide, warmGlide } from "@/lib/motion/glide";
import styles from "./stats.module.css";
import "@/components/motion/rows.css";
import "./looks.css";

export interface JobRow {
  /** 조사에서 쓰는 이름 — 줄을 구별한다 */
  id: string;
  rank: number;
  name: string;
  pay: string;
  manwon: number;
  href: string | null;
}

interface JobBoardProps {
  title: ReactNode;
  note: ReactNode;
  top: JobRow[];
  /** 분야 번호(#ranking-번호)와 짧은 이름, 직업 수 */
  fields: { id: number; name: string; count: number }[];
  total: number;
  caption: string;
  module: string;
}

const SIZE = 10;
const squeeze = (text: string) => text.toLowerCase().replace(/[\s·,()/-]/g, "");

/** 맨 아래 표의 줄들 — 순위 순 */
function readRows(): Map<number, JobRow[]> {
  const byField = new Map<number, JobRow[]>();
  for (const box of document.querySelectorAll<HTMLElement>("#ranking details[id^='ranking-']")) {
    byField.set(Number(box.id.slice(8)), Array.from(box.querySelectorAll("tbody tr"), (tr) => {
      const [rank, , , median] = tr.children;
      const head = tr.children[1];
      const pay = median.textContent!;
      const big = pay.endsWith("억");
      const name = head.firstChild!.textContent!;
      return {
        id: head.querySelector("small")?.textContent ?? name, rank: Number(rank.textContent), name, href: head.querySelector("a")?.getAttribute("href") ?? null,
        pay: `${pay}${big ? "원" : "만원"}`, manwon: big ? parseFloat(pay) * 10_000 : Number(pay.replace(/,/g, "")),
      };
    }));
  }
  return byField;
}

export default function JobBoard({ title, note, top, fields, total, caption, module }: JobBoardProps) {
  const [rows, setRows] = useState(top);
  const [field, setField] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [found, setFound] = useState(total);
  const body = useRef<HTMLTableSectionElement>(null);
  useEffect(warmGlide, []);
  const all = useRef<Map<number, JobRow[]> | null>(null);
  const read = () => (all.current ??= readRows());
  const picked = fields.find((item) => item.id === field);
  const searching = squeeze(query) !== "";
  const said = searching ? `‘${query.trim()}’(으)로 찾은 직업 ${found}개` : picked ? `${picked.name} 직업 ${picked.count}개 가운데 중위 연봉이 높은 ${rows.length}개` : caption;

  const show = (next: JobRow[], count: number, state: () => void) =>
    glide(body.current, () => flushSync(() => { state(); setRows(next.slice(0, SIZE)); setFound(count); }));
  const pick = (id: number | null) => {
    const next = id === null ? top : read().get(id) ?? [];
    show(next, id === null ? total : next.length, () => { setField(id); setQuery(""); });
  };
  const search = (text: string) => {
    // "간호사 연봉"처럼 치는 사람이 많다 — 끝말은 떼고 찾는다
    const typed = squeeze(text);
    const key = typed.length > 3 ? typed.replace(/(?:연봉|월급|급여|초봉)$/, "") : typed;
    if (!key) return show(top, total, () => { setField(null); setQuery(text); });
    const hits = [...read().values()].flat().filter((row) => squeeze(row.name).includes(key) || squeeze(row.id).includes(key));
    const near = (row: JobRow) => (squeeze(row.name).startsWith(key) ? 0 : 1);
    hits.sort((a, b) => near(a) - near(b) || a.rank - b.rank);
    show(hits, hits.length, () => { setField(null); setQuery(text); });
  };
  // 고른 분야의 긴 표는 접혀 있다 — 열고 나서 그리로 간다
  const open = () => { if (field !== null) (document.getElementById(`ranking-${field}`) as HTMLDetailsElement | null)?.setAttribute("open", ""); };

  return (
    <>
      <div className="flex items-center justify-between gap-2">
        {title}
        <a href={field === null ? "#ranking" : `#ranking-${field}`} onClick={open} className="inline-flex min-h-11 shrink-0 items-center text-[13px] font-semibold text-blue-600 underline underline-offset-4 dark:text-blue-400">
          <span className="hidden min-[360px]:inline">{picked?.count ?? total}개&nbsp;</span>전체 보기
        </a>
      </div>
      {note}
      <div className="mt-2 grid gap-1.5 sm:grid-cols-[minmax(0,1fr)_13rem] sm:gap-3">
        <form role="search" onSubmit={(event) => { event.preventDefault(); (document.activeElement as HTMLElement | null)?.blur(); }} className="relative sm:order-last">
          <label htmlFor="job-find" className="sr-only">직업 이름으로 찾기</label>
          <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-gray-500 dark:text-gray-400" />
          <input id="job-find" type="text" enterKeyHint="search" autoComplete="off" value={query} onChange={(event) => search(event.target.value)} placeholder="직업 이름으로 찾기"
            className="h-11 w-full rounded-xl border border-gray-300 bg-white pl-10 pr-11 text-base text-gray-900 placeholder:text-muted-foreground dark:border-gray-600 dark:bg-gray-800 dark:text-white" />
          {query && (
            <button type="button" onClick={() => { search(""); document.getElementById("job-find")?.focus(); }} aria-label="지우기" className="absolute right-0 top-0 grid h-11 w-11 place-items-center rounded-xl text-gray-600 dark:text-gray-300">
              <X aria-hidden="true" className="h-[18px] w-[18px]" />
            </button>
          )}
        </form>
        <div role="group" aria-label="분야 고르기" className={`${styles.rail} -mx-4 px-4 sm:mx-0 sm:px-0`}>
          {[{ id: null, name: "전체" }, ...fields].map(({ id, name }) => (
            <button key={name} type="button" aria-pressed={!searching && field === id} onClick={(event) => { pick(id); event.currentTarget.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" }); }}
              className="min-h-11 shrink-0 whitespace-nowrap rounded-xl border border-gray-300 bg-white px-3 text-sm font-semibold text-gray-700 transition-colors wage-blue-600 aria-pressed:text-white dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:aria-pressed:border-blue-600 dark:aria-pressed:bg-blue-600 dark:aria-pressed:text-white">
              {name}
            </button>
          ))}
        </div>
      </div>
      {/* 줄을 격자로 놓아도 표로 읽히게 role 을 적는다 */}
      <table role="table" data-msy-module={module} className="mt-1.5 block text-[13px] leading-[18px] [&_:is(td,th)]:border-0 [&_:is(td,th)]:bg-transparent [&_:is(td,th)]:p-0 [&_:is(td,th)]:text-[13px]">
        <caption className="sr-only">{said}</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">순위</th>
            <th scope="col">직업</th>
            <th scope="col">중위 연봉</th>
          </tr>
        </thead>
        <tbody ref={body} role="rowgroup" className={`${styles.board} ${rows === top ? styles.grow : ""} ${searching ? styles.found : ""}`}>
          {rows.map((row, i) => (
            <tr key={row.id} role="row" style={{ "--i": i, "--v": +(row.manwon / top[0].manwon).toFixed(3) } as CSSProperties}>
              <td role="cell" className="tabular-nums text-gray-500 dark:text-gray-400">{field === null ? row.rank : i + 1}</td>
              <th role="rowheader" scope="row" className="font-semibold text-gray-900 dark:text-white">
                {/* 긴 이름은 작은 글씨로 두 줄까지 — 줄 높이는 같다 */}
                <span className={row.name.length > 8 ? "line-clamp-2 break-keep text-xs leading-[15px] [overflow-wrap:anywhere] max-[359px]:line-clamp-1" : "block truncate"}>
                  {row.href ? <Link href={row.href} className={`underline decoration-gray-300 hover:text-blue-600 dark:decoration-gray-600 ${row.name.length > 8 ? "underline-offset-2" : "underline-offset-4"}`}>{row.name}</Link> : row.name}
                </span>
                <i aria-hidden="true" className="ms-gauge"><i /></i>
              </th>
              <td role="cell" className="col-start-2 font-bold tabular-nums text-blue-600 min-[360px]:col-start-3 dark:text-blue-400">{row.pay}</td>
            </tr>
          ))}
          {!rows.length && <tr role="row" className={styles.none}><td role="cell">찾는 직업이 없습니다. ‘개발자’처럼 짧게 쳐 보세요.</td></tr>}
        </tbody>
      </table>
      <p role="status" className="sr-only">{searching || picked ? said : ""}</p>
    </>
  );
}
