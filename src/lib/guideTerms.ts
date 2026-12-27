// 글에 나온 어려운 말 (2026-12-27) — 용어 사전에 있는 말 가운데 뜻을 모르면 글이 막히는 것만 고른다. 서버에서만 쓴다(용어 자료 96KB).
// 글마다 처음 나온 자리 하나에 점선이 그어지고, 누르면 한 줄 뜻이 뜬다(src/lib/motion/terms.ts). 글자는 바꾸지 않는다.
import { glossaryData, toGlossarySlug } from "@/data/glossaryData";

export interface GuideTerm {
  /** 글에서 찾을 말 */
  word: string;
  slug: string;
  /** 용어 사전의 한 줄 뜻 */
  meaning: string;
}

/** 글에서 쓰는 말 → 용어 사전의 이름(앞부분). 누구나 아는 말(국민연금·금리·최저임금…)은 넣지 않는다 */
const WORDS: readonly (readonly [word: string, title: string])[] = [
  ["과세표준", "과세표준"], ["실효세율", "실효세율"], ["누진세율", "소득세 누진세율"], ["분리과세", "분리과세"], ["종합과세", "종합과세"],
  ["원천징수", "원천징수"], ["근로소득공제", "근로소득공제"], ["경정청구", "연말정산 경정청구"], ["퇴직소득세", "퇴직소득세"],
  ["통상임금", "통상임금"], ["평균임금", "평균임금"], ["포괄임금", "포괄임금제"], ["주휴수당", "주휴수당"], ["권고사직", "권고사직"],
  ["DB형", "퇴직연금 (DB형)"], ["DC형", "퇴직연금 (DC형)"], ["IRP", "IRP"], ["ISA", "ISA"], ["장기요양보험", "장기요양보험"], ["두루누리", "두루누리"],
  ["DSR", "DSR"], ["LTV", "LTV"], ["근저당", "근저당권"], ["거치기간", "거치기간"], ["원리금균등", "원리금균등상환"], ["원금균등", "원금균등상환"],
  ["중도상환수수료", "중도상환수수료"], ["배당락", "배당락"], ["기회비용", "기회비용"],
];
/** 한 글에 이만큼까지 — 점선이 많으면 읽기를 방해한다 */
const MOST = 6;

const TERMS: readonly GuideTerm[] = WORDS.flatMap(([word, title]) => {
  const item = glossaryData.find((entry) => entry.title === title || entry.title.startsWith(`${title} (`) || entry.title.startsWith(title));
  return item ? [{ word, slug: toGlossarySlug(item.title), meaning: item.summary }] : [];
});

/** 이 말이 낱말의 처음에 있는 자리 — "기타소득공제" 속의 "소득공제" 같은 것에 걸리지 않게 */
export const termAt = (text: string, word: string): number => {
  for (let at = text.indexOf(word); at >= 0; at = text.indexOf(word, at + 1)) if (!at || !/[가-힣A-Za-z0-9]/.test(text[at - 1])) return at;
  return -1;
};

/** 문단과 목록에 나오는 말만, 나온 차례로 */
export function guideTerms(html: string): GuideTerm[] {
  const body = html.replace(/<(table|h[1-6]|a|summary)\b[\s\S]*?<\/\1\s*>/gi, "|").replace(/<[^>]*>/g, "|").replace(/&nbsp;/g, " ");
  return TERMS.map((term) => ({ term, at: termAt(body, term.word) })).filter(({ at }) => at >= 0).sort((a, b) => a.at - b.at).slice(0, MOST).map(({ term }) => term);
}
