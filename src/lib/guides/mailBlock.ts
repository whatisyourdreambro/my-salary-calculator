// src/lib/guides/mailBlock.ts
//
// 복사해 보내는 메일 예시 한 통 — 처우협의·연봉협상 메일 글(본문과 광고 아래 보강)이 함께 쓴다 (2026-12-27).
//  - 인용문 상자(blockquote)는 글에서 말을 옮길 때 쓰던 것과 같다. 안에 <p> 대신 <div> 를 넣는다 — <p> 면 글 스타일이 앞뒤에 큰따옴표를 그리고
//    문단 사이가 24px 씩 벌어진다. <div> 는 복사하면 한 줄씩 나뉘어 붙는다.
//  - 채울 곳은 괄호로 적는다: (이름), (0,000)만원, (0월 0일). 메일 글은 우리가 쓴 예시라 출처가 없다.
/** 제목 줄과 본문 줄들 → 메일 상자 */
export function mail(subject: string, lines: readonly string[]): string {
  return `<blockquote class="space-y-2 break-keep text-base leading-6">\n<div><strong>제목: ${subject}</strong></div>\n${lines.map((line) => `<div>${line}</div>`).join("\n")}\n</blockquote>`;
}

/** 제목이 없는 짧은 글 — 문자 메시지, 면담에서 하는 말 */
export function note(lines: readonly string[]): string {
  return `<blockquote class="space-y-2 break-keep text-base leading-6">\n${lines.map((line) => `<div>${line}</div>`).join("\n")}\n</blockquote>`;
}
