// 투표 화면의 속 — 무엇을 언제 보내고, 무엇을 들고 있는지 (2027-01-02). 화면(src/components/vote/Ballot.tsx)은 이 상태를 그리기만 한다.
//  - 쪽을 열기만 하면 아무것도 보내지 않는다. 답이나 "결과만 보기"를 누른 뒤에만 묻는다.
//  - 숫자는 서버가 센 것만 보인다. 받지 못하면 그렇다고 말하고, 지어낸 0 을 보이지 않는다.
//  - 한 번 본 결과는 쪽을 떠날 때까지 들고 있다 — 사업부를 바꿨다 돌아와도 다시 묻지 않는다.
// 이 브라우저가 고른 답은 voteMemory.ts, 결과를 옮긴 말은 voteWords.ts.
import { trackVote } from "@/lib/analytics";
import { parseVoteCounts, VOTE_PATH } from "@/lib/voteContract";
import { saveAnswer, savedAnswer, voterId } from "@/lib/voteMemory";

/** 이만큼(ms) 기다려도 답이 없으면 그만둔다 */
const PATIENCE = 10_000;

export interface VoteState {
  /** 답마다 고른 사람 수. 아직 묻지 않았거나 받지 못했으면 null */
  counts: readonly number[] | null;
  /** 보내는 중인 답(1부터). 결과만 묻는 중이면 0, 쉬고 있으면 null */
  going: number | null;
  /** 서버가 투표가 끝났다고 했다 */
  closed: boolean;
  /** 방금 온 결과는 "결과만 보기"로 본 것이다 */
  peeked: boolean;
  /** 잘 안 됐을 때 화면에 적을 말 */
  trouble: string;
}
export const VOTE_START: VoteState = { counts: null, going: null, closed: false, peeked: false, trouble: "" };

type Reply = { counts: number[]; open: boolean } | { ended: true } | { trouble: string };

/** answer 가 있으면 한 표를 보내고, 없으면 결과만 묻는다 */
async function ask(poll: string, answers: number, answer?: number): Promise<Reply> {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), PATIENCE);
  try {
    const response = await fetch(answer ? VOTE_PATH : `${VOTE_PATH}?poll=${poll}`, answer
      // keepalive: 누르자마자 다른 쪽으로 넘어가도 표는 간다
      ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ poll, answer, voter: voterId() }), keepalive: true, signal: stop.signal }
      : { cache: "no-store", signal: stop.signal });
    const body: unknown = await response.json();
    const result = parseVoteCounts(body, answers);
    if (result) return result;
    if ((body as { error?: string } | null)?.error === "CLOSED") return { ended: true };
    if (response.status === 429) return { trouble: `지금 쓰는 인터넷 주소에서 표가 한꺼번에 몰렸습니다. ${Math.ceil(Number(response.headers.get("Retry-After")) / 60) || 1}분쯤 뒤에 다시 눌러 주세요.` };
  } catch {
    if (navigator.onLine === false) return { trouble: "인터넷에 연결되어 있지 않습니다. 연결한 뒤 다시 눌러 주세요." };
  } finally {
    clearTimeout(timer);
  }
  return { trouble: "지금은 투표를 주고받지 못하고 있습니다. 잠시 뒤 다시 눌러 주세요." };
}

function createVote(poll: string, answers: number, siblings: readonly string[]) {
  let state = VOTE_START;
  /** 보내는 사이에 다시 고른 답 */
  let next = 0;
  const listeners = new Set<() => void>();
  const set = (change: Partial<VoteState>) => {
    state = { ...state, trouble: "", ...change };
    listeners.forEach((run) => run());
  };

  async function go(answer: number): Promise<void> {
    if (state.going !== null) {
      // 잘못 눌러 바로 고친 것 — 보내던 것이 끝나면 이어서 보낸다
      if (answer && answer !== state.going) {
        next = answer;
        set({ going: answer });
      }
      return;
    }
    // 이미 고른 답을 또 누르면 결과만 묻는다
    const vote = answer > 0 && !state.closed && answer !== savedAnswer(poll);
    if (!vote && state.counts) return;
    set({ going: answer });
    const reply = await ask(poll, answers, vote ? answer : undefined);
    const again = next;
    next = 0;
    if ("ended" in reply) {
      set({ going: null, closed: true });
      return go(0);
    }
    if ("trouble" in reply) set({ going: null, trouble: reply.trouble });
    else {
      if (vote) {
        const first = ![poll, ...siblings].some(savedAnswer);
        saveAnswer(poll, answer, siblings);
        // 방문 기록은 한 사람의 한 물음에 한 번 — 답을 바꾼 것은 세지 않는다
        if (first) trackVote(siblings.length ? "opi" : "pay");
      }
      set({ going: null, counts: reply.counts, closed: !reply.open, peeked: !answer });
    }
    if (again) return go(again);
  }

  return {
    get: () => state,
    subscribe(run: () => void) {
      listeners.add(run);
      return () => { listeners.delete(run); };
    },
    /** 답을 고른다. 다시 고르면 바뀐다 */
    cast: go,
    /** 결과만 묻는다 */
    look: () => go(0),
  };
}
export type Vote = ReturnType<typeof createVote>;

const votes = new Map<string, Vote>();

/** 한 투표의 상태. answers 는 답의 수, siblings 는 한 사람이 하나만 고르는 같은 물음의 다른 투표들(server/votePolls.ts parsePoll 과 같다 — 시험이 맞춰 본다) */
export function voteOf(poll: string, answers: number, siblings: readonly string[] = []): Vote {
  let vote = votes.get(poll);
  if (!vote) votes.set(poll, (vote = createVote(poll, answers, siblings)));
  return vote;
}
