// 목록 쪽(가이드·질문·용어)에서 찾고 거를 때만 쓰는 도구 (2026-12-27). 찾기 칸이나 칩에 손을 댈 때 받는다(hooks/useListTools.ts).
//  - flip         고른 카드가 제자리로 미끄러진다
//  - ListHits     찾기 칸 아래에 뜨는 가까운 것 다섯
//  - markSegments 친 말과 맞는 글자를 짚는다
//  - findLoose    곧이곧대로 맞는 것이 하나도 없을 때 다시 찾는다: 치는 도중의 한글 → 한/영 자판을 안 바꾼 글 → 낱말로 나눠서
import { fromQwerty, hangulSpan, hasHangul } from "@/lib/searchHangul";
import { matchesSearch, normalizeSearch } from "@/lib/searchMatch";

export { default as ListHits } from "@/components/ListHits";
export { flip } from "@/lib/motion/flip";
export { markSegments } from "@/lib/searchMark";

/**
 * 줄마다 맞는지 — texts 는 [제목, 나머지 글…].
 * "성과ㄱ" 을 치는 순간에도 "성과급" 을 찾는다: 종전에는 글자 하나를 치는 사이사이에 '검색 결과가 없습니다'가 비치고 아래 광고까지 사라졌다 나타났다.
 */
export function findLoose(query: string, rows: readonly (readonly string[])[]): boolean[] {
  const none = rows.map(() => false);
  if (!query.trim()) return none;
  const word = query.replace(/\s+/g, "");
  const korean = hasHangul(word);
  const typed = normalizeSearch(fromQwerty(query) ?? "");
  const tries: ((texts: readonly string[]) => boolean)[] = [
    (texts) => korean && hangulSpan(texts[0], word) !== null,
    (texts) => korean && texts.some((text) => hangulSpan(text, word) !== null),
    (texts) => typed !== "" && texts.some((text) => normalizeSearch(text).includes(typed)),
    (texts) => matchesSearch(query, texts),
  ];
  for (const fits of tries) {
    const hit = rows.map((texts) => fits(texts));
    if (hit.some(Boolean)) return hit;
  }
  return none;
}
