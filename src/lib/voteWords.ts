// 투표 결과를 말로 옮긴다 (2027-01-01) — 진짜 표만, 적으면 적은 대로. 화면(Ballot.tsx)과 시험이 함께 쓴다.

/** 열 명부터는 몇 %인지도 말한다. 그 전에는 한 사람이 몇십 %로 보인다 */
export const ENOUGH = 10;

export const people = (n: number) => `${n.toLocaleString("ko-KR")}명`;
const sum = (counts: readonly number[]) => counts.reduce((all, n) => all + n, 0);

/** 그 답의 몫. 열 명이 모이기 전에는 빈 글 */
export function percentOf(counts: readonly number[], i: number): string {
  const total = sum(counts);
  if (total < ENOUGH) return "";
  return counts[i] > 0 && counts[i] * 200 < total ? "1% 미만" : `${Math.round((counts[i] / total) * 100)}%`;
}

/** 혼자 가장 많은 답의 자리(0부터). 열 명이 안 됐거나 공동 1위면 -1 */
export function topOf(counts: readonly number[]): number {
  const most = Math.max(...counts), first = counts.indexOf(most);
  return sum(counts) >= ENOUGH && first === counts.lastIndexOf(most) ? first : -1;
}

interface Say {
  labels: readonly string[];
  /** 내가 고른 답의 번호(1부터). 없으면 0 */
  mine: number;
  /** 투표가 끝났다 */
  over?: boolean;
  /** 확정된 값이 드는 답의 번호 */
  decided?: number;
}

/** 결과 아래의 한 문장 = [앞말, 사람 수, 뒷말]. 사람 수는 화면에서 굴러 올라가므로 따로 준다(0 이면 쓰지 않는다) */
export function voteSentence(counts: readonly number[], { labels, mine, over, decided }: Say): [string, number, string] {
  const total = sum(counts), top = topOf(counts);
  if (!total) return ["", 0, over ? "참여한 분이 없습니다." : "아직 아무도 답하지 않았습니다. 첫 번째로 골라 주세요."];
  if (total === 1 && mine && !over) return ["", 0, "첫 번째로 답해 주셨어요. 고맙습니다!"];
  if (decided) return ["", total, `이 참여했고, ${people(counts[decided - 1])}이 맞혔습니다.`];
  const more = mine ? ` 나와 같은 답은 ${people(counts[mine - 1])}입니다.` : top >= 0 ? ` 1위는 ‘${labels[top]}’입니다.` : "";
  return [total < ENOUGH && !over ? "아직 " : "", total, `이 참여했습니다.${more}`];
}

/** 화면 읽기 도구에 한 번 읽어 줄 답마다의 수 */
export const votesAloud = (counts: readonly number[], labels: readonly string[]) =>
  sum(counts) ? labels.map((label, i) => [label, people(counts[i]), percentOf(counts, i)].filter(Boolean).join(" ")).join(", ") : "";
