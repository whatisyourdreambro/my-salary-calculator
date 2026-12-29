// 없는 쪽(404)의 길잡이 — 주소와 가장 비슷한 쪽 셋을 찾아 보여 주고, 검색으로 잇는다 (2026-12-27).
//
// not-found.tsx 는 클라이언트 컴포넌트를 import 하지 못한다(엣지 매니페스트에서 빠져 500 — 2026-09-11). 그래서 빈 자리([data-missing-page])만
// 두고, 어느 쪽에나 있는 Header 가 그 자리를 보면 이 파일을 받아 채운다. 찾는 동안에는 서버가 그린 회색 줄 셋이 자리를 지킨다.
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { ArrowRight, Search } from "lucide-react";
import Link from "@/components/AppLink";
import { flip } from "@/lib/motion/flip";
import type { SearchEntry } from "@/lib/searchEngine";
import MissingScene from "./MissingScene";
import { openSearch } from "./openFrom";
import SearchTile from "./SearchTile";
import "./missing.css";

const TEXT = {
  ko: { list: "추천 쪽", ask: "이 쪽을 찾으셨나요?", search: "회사·계산기·가이드 검색" },
  en: { list: "Suggested pages", ask: "Were you looking for one of these?", search: "Search calculators & guides" },
} as const;

/** 주소와 비슷한 쪽 셋. 영어 쪽에서는 영어 글이 있는 쪽만 권한다 */
function similar(path: string, en: boolean): Promise<SearchEntry[]> {
  if (en) {
    return typeof window !== "undefined"
      ? Promise.all([import("@/lib/searchIndexEn"), import("@/lib/searchEngine")]).then(([list, engine]) => engine.createSearch(list.englishSearchIndex).byPath(path))
      : Promise.resolve([]);
  }
  return typeof window !== "undefined" ? import("@/lib/searchLight").then((module) => module.entriesByPath(path)) : Promise.resolve([]);
}

export default function MissingPageHelp({ box, path }: { box: HTMLElement; path: string }) {
  const en = path === "/en" || path.startsWith("/en/");
  const t = TEXT[en ? "en" : "ko"];
  const [found, setFound] = useState<SearchEntry[] | null>(null);
  const asked = useRef("");
  // 머리 그림(영어 쪽에는 자리가 없다). 쪽이 이미 뜬 뒤라 자리는 정해져 있고, 그림은 그 안에서 내려온다
  const stage = useMemo(() => box.parentElement?.querySelector("[data-missing-scene]"), [box]);
  const scene = stage && createPortal(<MissingScene />, stage);

  useEffect(() => {
    if (asked.current === path) return;
    asked.current = path;
    const show = (entries: SearchEntry[]) => {
      // 회색 줄이 답으로 바뀐다. 답이 없으면 자리가 줄고, 아래 카드들은 미끄러져 올라온다
      flip(box.parentElement, () => flushSync(() => {
        box.dataset.ready = "";
        setFound(entries);
      }));
    };
    similar(path, en).then(show, () => show([]));
  }, [box, path, en]);

  if (!found) return scene ?? null;
  return (
    <>
      {scene}
      {found.length > 0 && (
        <section aria-label={t.list}>
          <p className="mb-2 text-sm font-semibold text-foreground">{t.ask}{found.some((entry) => entry.pay?.startsWith("신입 ")) && <span className="ml-2 text-xs font-normal text-muted-foreground">신입 금액은 추정</span>}</p>
          <ul>
            {found.map((entry, i) => (
              <li key={entry.href} data-ms-enter="new" style={{ "--ms-i": i } as React.CSSProperties} className="mb-2">
                <Link href={entry.href} data-msy-module="missing-page" className="flex min-h-16 items-center gap-3 rounded-2xl border border-border bg-card px-3 py-2 text-left no-underline hover:border-primary">
                  <SearchTile category={entry.category} />
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 text-[15px] font-bold leading-5 text-foreground">{entry.title}</span>
                    {entry.description && <span className="mt-0.5 line-clamp-1 text-xs leading-5 text-muted-foreground">{entry.description}</span>}
                  </span>
                  {entry.pay && <span className="shrink-0 whitespace-nowrap text-[13px] font-semibold text-link">{entry.pay}{entry.pay.startsWith("신입 ") && <span className="sr-only"> (추정)</span>}</span>}
                  <ArrowRight size={16} aria-hidden="true" className="shrink-0 text-link" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <button
        type="button"
        onClick={(event) => openSearch({ from: event.currentTarget })}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-[hsl(var(--input))] bg-card px-4 text-[15px] font-semibold text-link hover:border-primary"
      >
        <Search size={18} aria-hidden="true" />
        {t.search}
      </button>
    </>
  );
}
