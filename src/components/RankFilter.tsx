"use client";

// 서버가 그린 순위 표를 업종 칩과 회사 이름으로 거른다 (2026-12-27). 대기업 순위의 마지막 광고 아래에서만 쓴다 — 줄 수가 바뀌면 아래가 움직이기 때문이다.
//
//  - 표의 줄은 서버 HTML 그대로다. 여기서는 줄의 hidden 만 켜고 끈다 → 회사 100곳의 자료를 스크립트로 한 번 더 싣지 않는다.
//    줄에 적힌 것: data-group(업종), data-name(찾을 이름), data-top(고르기 전에는 숨겨 두는 1~30위 — 위 표에 이미 있다).
//  - 남는 줄은 제자리로 미끄러진다(flip). 광고 위를 지나가는 줄은 flip 이 알아서 움직이지 않는다.
//  - 자바스크립트가 없으면 칩과 입력 칸은 보이지 않고(이 조각이 그리지 않는다) 31~100위 표가 그대로 보인다.
import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { flip } from "@/lib/motion/flip";

interface Props {
  /** 거를 표의 tbody id */
  target: string;
  /** 많은 차례의 업종과 회사 수 */
  groups: readonly { name: string; count: number }[];
}

const plain = (text: string) => text.toLowerCase().replace(/\s+/g, "");

export default function RankFilter({ target, groups }: Props) {
  const [ready, setReady] = useState(false);
  const [group, setGroup] = useState("");
  const [query, setQuery] = useState("");
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => setReady(true), []);
  if (!ready) return <div className="min-h-[104px]" />;

  const apply = (nextGroup: string, nextQuery: string) => {
    setGroup(nextGroup);
    setQuery(nextQuery);
    const body = document.getElementById(target);
    if (!body) return;
    const word = plain(nextQuery);
    const picking = Boolean(nextGroup || word);
    let shown = 0;
    flip(body, () => {
      for (const row of Array.from(body.children) as HTMLElement[]) {
        const { group: own = "", name = "", top } = row.dataset;
        row.hidden = picking ? !((!nextGroup || own === nextGroup) && plain(name + own).includes(word)) : top !== undefined;
        if (!row.hidden) shown++;
      }
    }, undefined, "hsl(var(--card))");
    setCount(picking ? shown : null);
  };

  return (
    <div className="mb-3">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <input
          type="text"
          value={query}
          onChange={(event) => apply(group, event.target.value)}
          placeholder="회사 이름이나 업종으로 찾기"
          aria-label="순위에서 회사 이름이나 업종으로 찾기"
          enterKeyHint="search"
          className="ms-field min-h-11 w-full !pl-9 !pr-24 text-base"
        />
        <span className="pointer-events-none absolute right-12 top-1/2 -translate-y-1/2 text-[13px] font-semibold tabular-nums text-link" role="status">
          {count === null ? "" : `${count}곳`}
        </span>
        {(query || group) && (
          <button type="button" onClick={() => apply("", "")} aria-label="고른 것 지우고 처음으로" className="absolute right-0 top-0 inline-flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="mt-2.5">
      <div className="ms-chip-row" role="group" aria-label="업종으로 고르기">
        {[{ name: "", count: 0 }, ...groups].map((item) => (
          <button
            key={item.name}
            type="button"
            aria-pressed={group === item.name}
            onClick={() => apply(item.name, query)}
            className={`min-h-11 shrink-0 whitespace-nowrap rounded-full border px-4 text-sm font-semibold transition-colors ${
              group === item.name ? "border-primary bg-primary text-white" : "border-border bg-card text-foreground hover:border-link"
            }`}
          >
            {item.name ? `${item.name} ${item.count}` : "전체"}
          </button>
        ))}
      </div>
      </div>
      {count === 0 && <p className="mt-2 text-sm text-muted-foreground">100위 안에는 없습니다. 이름을 줄여 보거나 전체를 눌러 보세요.</p>}
    </div>
  );
}
