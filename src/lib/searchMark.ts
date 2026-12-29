// src/lib/searchMark.ts
//
// 검색 결과의 글에서 친 말과 맞는 곳을 짚는다 — [글 조각, 맞은 곳인가] 의 줄. 이어 붙이면 언제나 원래 글이다 (2026-12-27).
//   markSegments("SK하이닉스 성과급 계산기", "하닉 성과급")  → …, ["성과급", true], …
//   markSegments("삼성전자", "삼서")                        → ["삼성", true], ["전자", false]     (치는 도중의 한글)
import { matchParts } from "@/lib/matchParts";
import { hangulSpan, hasHangul } from "@/lib/searchHangul";
import { searchTokens } from "@/lib/searchMatch";

export type MarkSegment = readonly [text: string, hit: boolean];

function spanOf(text: string, word: string): [number, number] | null {
  const parts = matchParts(text, word);
  if (parts) return [parts[0].length, parts[0].length + parts[1].length];
  return hasHangul(word) ? hangulSpan(text, word) : null;
}

export function markSegments(text: string, query: string): MarkSegment[] {
  const whole = spanOf(text, query);
  // 통째로 없으면 낱말마다 — 한 글자짜리 낱말은 아무 데나 걸려 짚지 않는다
  const spans = whole ? [whole] : searchTokens(query).filter((word) => word.length > 1).map((word) => spanOf(text, word)).filter((span) => span !== null);
  if (!spans.length) return [[text, false]];
  const lit = new Array<boolean>(text.length).fill(false);
  for (const [from, to] of spans) lit.fill(true, from, to);
  const out: [string, boolean][] = [];
  for (let i = 0; i < text.length; i++) {
    const last = out.at(-1);
    if (last && last[1] === lit[i]) last[0] += text[i];
    else out.push([text[i], lit[i]]);
  }
  return out;
}
