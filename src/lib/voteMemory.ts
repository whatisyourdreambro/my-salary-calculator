// 이 브라우저가 남긴 표의 기억 (2027-01-01) — 무작위 번호 하나와, 투표마다 고른 답의 번호.
//  - 쪽을 다시 열면 서버에 묻지 않고도 앞서 고른 답을 보여 주고, 다시 고르면 같은 번호로 보내 그 표를 바꾼다(한 브라우저 한 표).
//  - 처음 표를 보낼 때에만 저장한다. 쪽을 열거나 결과만 봐서는 아무것도 남기지 않는다.
//  - 저장소가 막힌 화면에서는 쪽을 닫을 때까지만 기억한다.
// ★ 투표의 이름을 여기서 풀어 보지(parsePoll) 않는다 — 회사 쪽 430곳이 삼성 사업부와 답의 목록까지 싣게 된다.
import { uuidV4 } from "@/lib/uuidV4";
import { isVoterId } from "@/lib/voteContract";

export const VOTE_MEMORY_KEY = "moneysalary-votes";

interface Memory {
  voter: string;
  /** 투표의 이름 → 고른 답의 번호 */
  answers: Record<string, number>;
}

/** 저장소에서 읽지 못할 때 쓰는 이번 방문의 기억 */
let session: Memory | undefined;
const listeners = new Set<() => void>();

/** 늘 저장소에서 새로 읽는다 — 다른 창에서 준 표를 덮어쓰지 않게 */
function recall(): Memory {
  try {
    const { voter, answers } = JSON.parse(localStorage.getItem(VOTE_MEMORY_KEY)!) as Memory;
    if (isVoterId(voter) && answers && typeof answers === "object") return { voter, answers };
  } catch { /* 처음이거나, 내용이 깨졌거나, 저장소가 막혔다 */ }
  return (session ??= { voter: uuidV4(), answers: {} });
}

function keep(memory: Memory) {
  session = memory;
  try { localStorage.setItem(VOTE_MEMORY_KEY, JSON.stringify(memory)); } catch { /* 저장소가 막힌 화면 */ }
}

/** 표와 함께 보낼 번호. 보내기 전에 적어 둔다 — 답을 받지 못하고 떠나도 다음에 같은 번호로 보내 두 번 세지 않게 */
export function voterId(): string {
  const memory = recall();
  keep(memory);
  return memory.voter;
}

/** 앞서 고른 답의 번호. 없으면 0 */
export function savedAnswer(poll: string): number {
  const answer = recall().answers[poll];
  return [1, 2, 3, 4, 5].includes(answer) ? answer : 0;
}

/** others 는 한 사람이 하나만 고르는 같은 물음의 다른 투표(다른 사업부) — 서버도 거기 남긴 표를 지운다 */
export function saveAnswer(poll: string, answer: number, others: readonly string[] = []) {
  const { voter, answers } = recall();
  keep({ voter, answers: { ...Object.fromEntries(Object.entries(answers).filter(([id]) => !others.includes(id))), [poll]: answer } });
  listeners.forEach((run) => run());
}

/** useSyncExternalStore 용 */
export const onVoteMemory = (run: () => void) => {
  listeners.add(run);
  return () => { listeners.delete(run); };
};
