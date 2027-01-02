// 투표 결과를 말로 옮긴다 (2027-01-01) — 진짜 표만, 적으면 적은 대로. 화면(Ballot.tsx)과 시험이 함께 쓴다.

/** 열 명부터는 몇 %인지도 말한다. 그 전에는 한 사람이 몇십 %로 보인다 */
export const ENOUGH = 10;

export const people = (n: number) => `${n.toLocaleString("ko-KR")}명`;
const sum = (counts: readonly number[]) => counts.reduce((all, n) => all + n, 0);

/** 그 답의 몫. 열 명이 모이기 전에는 빈 글. 고른 사람이 있는 답은 0%라고 하지 않고, 다른 답을 고른 사람이 있으면 100%라고 하지 않는다 */
export function percentOf(counts: readonly number[], i: number): string {
  const total = sum(counts), count = counts[i], share = Math.round((count / total) * 100);
  if (total < ENOUGH) return "";
  return count && !share ? "1% 미만" : `${count < total ? Math.min(share, 99) : share}%`;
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

/** 결과 아래의 말 = [앞말, 사람 수, 뒷말, 다음 문장]. 사람 수는 화면에서 굴러 올라가고(0 이면 쓰지 않는다), 다음 문장은 좁은 화면에서 통째로 아랫줄로 간다 */
export function voteSentence(counts: readonly number[], { labels, mine, over, decided }: Say): [string, number, string, string] {
  const total = sum(counts), top = topOf(counts);
  if (!total) return over ? ["", 0, "참여한 분이 없습니다.", ""] : ["", 0, "아직 아무도 답하지 않았습니다.", "첫 번째로 골라 주세요."];
  if (total === 1 && counts[mine - 1] && !over) return ["", 0, "첫 번째로 답해 주셨어요.", "감사합니다!"];
  if (decided) return ["", total, `이 참여했고, ${people(counts[decided - 1])}이 맞혔습니다.`, ""];
  return [total < ENOUGH && !over ? "아직 " : "", total, "이 참여했습니다.", mine ? sameAsMine(counts[mine - 1], over) : top >= 0 ? `1위는 ‘${labels[top]}’입니다.` : ""];
}
/** 그 답의 한 명이 나뿐이면 '1명'이라고 하지 않는다 — 다른 사람이 한 명 있다고 읽힌다. 내 표가 아직 세어지지 않은 곳의 0명도 같다 */
const sameAsMine = (count: number, over?: boolean) => (count > 1 ? `나와 같은 답은 ${people(count)}입니다.` : over ? "같은 답을 고른 분은 없었습니다." : "같은 답을 고른 분은 아직 없습니다.");

/** 화면 읽기 도구에 한 번 읽어 줄 답마다의 수 */
export const votesAloud = (counts: readonly number[], labels: readonly string[]) =>
  sum(counts) ? labels.map((label, i) => [label, people(counts[i]), percentOf(counts, i)].filter(Boolean).join(" ")).join(", ") : "";
