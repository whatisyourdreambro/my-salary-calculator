// 순위 표를 업종 칩과 회사 이름으로 거르는 칸 (2026-12-27). 대기업 순위의 마지막 광고 아래에서만 쓴다 — 줄 수가 바뀌면 아래가 움직이기 때문이다.
// 서버 컴포넌트: 칸도 표도 서버 HTML 이다. 방문자가 처음 쓸 때만 거르는 코드(src/lib/rankFilter.ts)를 받는다.
//
//  - 표의 줄은 그대로 두고 hidden 만 켜고 끈다 → 회사 100곳의 자료를 스크립트로 한 번 더 싣지 않는다.
//    이름과 업종은 줄에 보이는 글에서 읽고, 1~30위 줄은 처음 거를 때 위 표에서 베껴 온다.
//  - 스크립트가 없으면 칸은 보이지 않고(자리만 있다) 31~100위 표가 그대로 보인다.
import { Search, X } from "lucide-react";
import RankFilterRuntime from "@/components/RankFilterRuntime";
import "@/components/list.css";
import "../app/salary-db/looks.css";

interface Props {
  /** 거를 표의 tbody id */
  target: string;
  /** 앞 순위(1~30위)가 든 위 표의 tbody id */
  above: string;
  /** 많은 차례의 업종과 회사 수 */
  groups: readonly { name: string; count: number }[];
}

export default function RankFilter({ target, above, groups }: Props) {
  const id = `${target}-filter`;
  return (
    <div id={id} className="invisible mb-3 min-h-[104px]">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <input
          type="text"
          placeholder="회사 이름이나 업종으로 찾기"
          aria-label="순위에서 회사 이름이나 업종으로 찾기"
          aria-controls={target}
          autoComplete="off"
          enterKeyHint="search"
          className="ms-field min-h-11 w-full !pl-9 !pr-24 text-base"
        />
        <span data-count="" role="status" className="pointer-events-none absolute right-12 top-1/2 -translate-y-1/2 text-[13px] font-semibold tabular-nums text-link" />
        <button type="button" data-clear="" hidden aria-label="고른 것 지우고 처음으로" className="absolute right-0 top-0 inline-flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground [&[hidden]]:hidden">
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <div className="mt-2.5">
        <div className="ms-chip-row" role="group" aria-label="업종으로 고르기">
          {[{ name: "", count: 0 }, ...groups].map((item) => (
            <button
              key={item.name}
              type="button"
              data-pick={item.name}
              aria-pressed={item.name === ""}
              className="min-h-11 shrink-0 whitespace-nowrap rounded-full border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors firm-border-link-2 aria-pressed:bg-primary aria-pressed:text-white"
            >
              {item.name ? `${item.name} ${item.count}` : "전체"}
            </button>
          ))}
        </div>
      </div>
      <p data-none="" hidden className="mt-2 text-sm text-muted-foreground">100위 안에는 없습니다. 이름을 줄여 보거나 전체를 눌러 보세요.</p>
      <RankFilterRuntime box={id} target={target} above={above} />
    </div>
  );
}
