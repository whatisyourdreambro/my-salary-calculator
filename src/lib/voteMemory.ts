// 이 브라우저가 남긴 표의 기억 (2027-01-01) — 무작위 번호 하나와, 투표마다 고른 답의 번호.
//  - 쪽을 다시 열면 서버에 묻지 않고도 앞서 고른 답을 보여 주고, 다시 고르면 같은 번호로 보내 그 표를 바꾼다(한 브라우저 한 표).
//  - 처음 표를 줄 때에만 저장한다. 쪽을 열기만 해서는 아무것도 남기지 않는다.
//  - 저장소가 막힌 화면에서는 쪽을 닫을 때까지만 기억한다.
import { uuidV4 } from "@/lib/uuidV4";
import { isVoterId, parsePoll } from "@/lib/voteContract";

export const VOTE_MEMORY_KEY = "moneysalary-votes";

interface Memory {
  voter: string;
  answers: Record<string, number>;
}

let memory: Memory | undefined;
const listeners = new Set<() => void>();

function recall(): Memory {
  if (memory) return memory;
  try {
    const saved = JSON.parse(localStorage.getItem(VOTE_MEMORY_KEY) ?? "null") as Partial<Memory> | null;
    if (isVoterId(saved?.voter)) {
      // 모르는 투표나 범위를 벗어난 답은 버린다
      const answers = Object.entries(saved.answers ?? {}).filter(([poll, answer]) => answer >= 1 && answer <= (parsePoll(poll)?.answers ?? 0));
      return (memory = { voter: saved.voter, answers: Object.fromEntries(answers) });
    }
  } catch { /* 저장소가 막혔거나 내용이 깨졌다 — 새로 시작한다 */ }
  return (memory = { voter: uuidV4(), answers: {} });
}

export const voterId = () => recall().voter;
/** 앞서 고른 답의 번호. 없으면 0 */
export const savedAnswer = (poll: string) => recall().answers[poll] ?? 0;

export function saveAnswer(poll: string, answer: number) {
  const { voter, answers } = recall();
  const next = { ...answers, [poll]: answer };
  // 서버도 같은 사람이 다른 사업부에 남긴 표를 지운다
  for (const other of parsePoll(poll)?.siblings ?? []) delete next[other];
  memory = { voter, answers: next };
  try { localStorage.setItem(VOTE_MEMORY_KEY, JSON.stringify(memory)); } catch { /* 저장소가 막힌 화면 */ }
  listeners.forEach((run) => run());
}

/** useSyncExternalStore 용 */
export const onVoteMemory = (run: () => void) => {
  listeners.add(run);
  return () => { listeners.delete(run); };
};
