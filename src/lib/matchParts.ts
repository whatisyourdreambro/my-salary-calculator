// 찾은 글에서 친 글자와 맞는 곳을 짚어 준다 — 띄어쓰기와 대소문자를 가리지 않는다 (2026-12-27, 회사 찾기).
//
//   matchParts("SK하이닉스", "sk 하이")  → ["", "SK하이", "닉스"]
//   matchParts("한화오션", "대우조선")   → null            (이름에는 없는 말 — 다른 이름이나 업종으로 찾은 것)

/** [앞, 맞은 곳, 뒤]. 세 조각을 이으면 언제나 원래 글이다 */
export function matchParts(text: string, query: string): [string, string, string] | null {
  const word = query.toLowerCase().replace(/\s+/g, "");
  if (!word) return null;
  // 띄어쓰기를 뺀 글의 몇 번째 글자가 원래 글의 몇 번째인지
  const at: number[] = [];
  let compact = "";
  for (let i = 0; i < text.length; i++) {
    if (/\s/.test(text[i])) continue;
    compact += text[i].toLowerCase();
    at.push(i);
  }
  const start = compact.indexOf(word);
  if (start < 0) return null;
  const from = at[start];
  const to = at[start + word.length - 1] + 1;
  return [text.slice(0, from), text.slice(from, to), text.slice(to)];
}
