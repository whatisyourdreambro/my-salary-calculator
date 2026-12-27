// src/lib/searchPack.ts
//
// 검색 목록을 파일로 적는 모양 — 생성 스크립트와 시험이 함께 쓴다(읽는 쪽은 searchLight.ts). 화면에는 실리지 않는다.
import type { SearchEntry } from "@/lib/searchEngine";

/** 한 건에 한 줄 — 자료가 바뀌면 그 줄만 달라진다 */
export function packSearchRows(entries: readonly SearchEntry[]): string {
  const kinds = [...new Set(entries.map((entry) => entry.category))];
  const rows = entries.map((e) => {
    const row = [e.title, e.href, kinds.indexOf(e.category), e.description ?? "", e.keywords ?? "", e.name ?? "", e.pay ?? "", e.priority ?? 0, e.popular ?? 0];
    while (!row.at(-1) && row.length > 3) row.pop();
    return JSON.stringify(row);
  });
  return `{"kinds":${JSON.stringify(kinds)},"rows":[\n${rows.join(",\n")}\n]}\n`;
}
