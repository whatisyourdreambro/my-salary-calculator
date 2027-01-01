// 투표 화면의 속 — 무엇을 보내고, 무엇을 기억하고, 무엇을 말하는지 (2027-01-01). 화면(src/components/vote/VoteBox.tsx)은 이 상태를 그리기만 한다.
//
//  - 쪽을 열기만 하면 아무것도 보내지 않는다. 답이나 '결과만 보기'를 누른 뒤에만 묻는다.
//  - 한 브라우저에 한 표. 이 브라우저의 번호와 고른 답은 이 브라우저(localStorage)에만 적는다. 저장을 막아 두었으면 쪽을 닫을 때까지만 기억한다.
//  - 숫자는 서버가 센 것만 보인다. 받지 못하면 그렇다고 말하고, 지어낸 0 을 보이지 않는다.
import { trackVote } from "@/lib/analytics";
import { uuidV4 } from "@/lib/uuidV4";
import { isVoterId, parseVoteCounts, VOTE_PATH } from "@/lib/voteContract";

const KEY = "msy_votes";
/** 이만큼(ms) 기다려도 답이 없으면 그만둔다 */
const PATIENCE = 10_000;

interface Memory {
  voter: string;
  /** 투표 이름 → 고른 답의 번호 */
  mine: Record<string, number>;
}
/** 저장을 막아 둔 브라우저의 기억 — 이 문서가 닫힐 때까지 */
let session: Memory | null = null;

function remember(): Memory {
  try {
    const { voter, mine } = JSON.parse(localStorage.getItem(KEY)!) as Memory;
    if (isVoterId(voter) && mine && typeof mine === "object") return { voter, mine };
  } catch { /* 처음이거나 저장을 막아 둔 브라우저 */ }
  return (session ??= { voter: uuidV4(), mine: {} });
}

function write(memory: Memory) {
  try {
    localStorage.setItem(KEY, JSON.stringify(memory));
    session = null;
  } catch { session = memory; }
}

/** 이 브라우저가 앞서 고른 답(1부터). 없으면 0 */
export function myVote(poll: string): number {
  const answer = remember().mine[poll];
  return [1, 2, 3, 4, 5].includes(answer) ? answer : 0;
}

export type VoteProblem = "offline" | "busy" | "down";

export interface VoteState {
  /** 이 브라우저가 고른 답(1부터). 없으면 0 */
  mine: number;
  /** 보내는 중인 답(1부터). 결과만 묻는 중이면 -1, 쉬고 있으면 0 */
  waiting: number;
  /** 답마다 고른 사람 수. 아직 받지 않았으면 null */
  counts: readonly number[] | null;
  /** 서버가 투표가 끝났다고 했다 */
  closed: boolean;
  /** 이 쪽에서 방금 투표했다 */
  fresh: boolean;
  problem?: VoteProblem;
  /** problem 이 busy 일 때 몇 분 뒤에 다시 되는지 */
  minutes?: number;
}
export const VOTE_START: VoteState = { mine: 0, waiting: 0, counts: null, closed: false, fresh: false };

type Reply = { counts: number[]; open: boolean } | { ended: true } | { problem: VoteProblem; minutes?: number };

async function ask(poll: string, answers: number, body?: object): Promise<Reply> {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), PATIENCE);
  try {
    const response = await fetch(body ? VOTE_PATH : `${VOTE_PATH}?poll=${poll}`, {
      credentials: "same-origin",
      signal: stop.signal,
      // keepalive: 누르자마자 다른 쪽으로 넘어가도 표는 간다
      ...(body && { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), keepalive: true }),
    });
    const data = (await response.json()) as { error?: string };
    const view = response.ok && parseVoteCounts(data, answers);
    if (view) return view;
    if (data?.error === "CLOSED") return { ended: true };
    if (response.status === 429) return { problem: "busy", minutes: Math.ceil(Number(response.headers.get("Retry-After")) / 60) || 1 };
  } catch {
    if (typeof navigator !== "undefined" && navigator.onLine === false) return { problem: "offline" };
  } finally {
    clearTimeout(timer);
  }
  return { problem: "down" };
}

/**
 * 한 투표의 상태. React 는 useSyncExternalStore 로 구독한다.
 * answers 는 답의 수, siblings 는 한 사람이 하나만 고르는 같은 물음의 다른 투표들(voteContract.ts parsePoll 과 같다 — 시험이 맞춰 본다.
 * 그 함수를 여기서 부르지 않는 까닭: 회사 쪽 430여 곳이 사업부와 답의 목록까지 싣게 된다)
 */
export function createVote(poll: string, answers: number, siblings: readonly string[] = []) {
  let state = VOTE_START;
  const listeners = new Set<() => void>();
  const set = (next: Partial<VoteState>) => {
    state = { ...state, problem: undefined, ...next };
    listeners.forEach((listener) => listener());
  };

  /** 결과만 묻는다 */
  async function look() {
    if (state.waiting) return;
    set({ waiting: -1 });
    const reply = await ask(poll, answers);
    if ("counts" in reply) set({ waiting: 0, counts: reply.counts, closed: !reply.open });
    else set({ waiting: 0, ...("problem" in reply ? reply : { closed: true }) });
  }

  return {
    get: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    /** 화면이 뜬 뒤 한 번 — 앞서 고른 답을 되살린다. 아무것도 보내지 않는다 */
    recall() {
      const mine = myVote(poll);
      if (mine !== state.mine) set({ mine });
    },
    look,
    /** 답을 고른다. 다시 고르면 바뀐다 */
    async cast(answer: number) {
      if (state.waiting || state.closed || (state.counts && answer === state.mine)) return;
      const memory = remember();
      write(memory); // 답을 받지 못해 다시 누를 때도 같은 번호로 보낸다 — 두 번 세지 않게
      set({ waiting: answer });
      const reply = await ask(poll, answers, { poll, answer, voter: memory.voter });
      if ("counts" in reply) {
        const { voter, mine } = remember(); // 그사이 다른 창에서 고른 것을 지우지 않게 다시 읽는다
        const first = ![poll, ...siblings].some((id) => mine[id]);
        write({ voter, mine: { ...Object.fromEntries(Object.entries(mine).filter(([id]) => !siblings.includes(id))), [poll]: answer } });
        set({ waiting: 0, mine: answer, counts: reply.counts, closed: !reply.open, fresh: true });
        if (first) trackVote(siblings.length ? "opi_rate" : "company_pay");
      } else if ("problem" in reply) {
        set({ waiting: 0, ...reply });
      } else {
        set({ waiting: 0, closed: true });
        await look();
      }
    },
  };
}
export type Vote = ReturnType<typeof createVote>;

/** 몇 명부터 몫(%)을 함께 적는가 — 그보다 적으면 사람 수만 적는다. 세 명 중 한 명을 33% 라고 하면 많아 보인다 */
export const SHARE_FROM = 10;
export const people = (count: number) => `${count.toLocaleString("ko-KR")}명`;
export const sum = (counts: readonly number[]) => counts.reduce((total, count) => total + count, 0);

/** 결과 한 줄 — 화면에 보이고, 화면 읽기 도구에는 바뀔 때 한 번 읽어 준다 */
export function voteSummary(counts: readonly number[], labels: readonly string[], mine: number, closed: boolean): string {
  const total = sum(counts);
  if (!total) return closed ? "참여한 사람이 없습니다." : "아직 참여한 사람이 없습니다. 첫 번째로 골라 보세요.";
  if (total === 1 && mine) return "첫 번째로 참여했습니다. 이제부터 다른 사람의 답이 여기에 쌓입니다.";
  const most = Math.max(...counts);
  const top = counts.indexOf(most);
  const crowd = closed ? `모두 ${people(total)}이 참여했습니다.` : total < SHARE_FROM ? `아직 ${people(total)}이 참여했습니다.` : `지금까지 ${people(total)}이 참여했습니다.`;
  return total > 1 && counts.lastIndexOf(most) === top ? `${crowd} 가장 많은 답은 ‘${labels[top]}’(${people(most)})입니다.` : crowd;
}

export function voteProblem({ problem, minutes }: VoteState): string {
  if (problem === "offline") return "인터넷에 연결되어 있지 않습니다. 연결한 뒤 다시 눌러 주세요.";
  if (problem === "busy") return `지금 쓰는 인터넷 주소에서 참여가 한꺼번에 몰렸습니다. ${minutes}분쯤 뒤에 다시 눌러 주세요.`;
  return "지금은 투표를 주고받지 못하고 있습니다. 이 페이지의 다른 내용은 그대로 볼 수 있습니다. 잠시 뒤 다시 눌러 주세요.";
}
