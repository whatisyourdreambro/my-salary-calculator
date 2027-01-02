// 투표의 이름을 풀고 받은 표를 검사한다 (2027-01-02, voteContract.ts 에서 나눔) — 서버(Cloudflare Worker)와 시험만 부른다.
// ★ 화면에서 부르지 말 것: 삼성 사업부와 답의 목록(opiVote.ts)까지 회사 쪽 430곳이 받게 된다(votePlacement.test.ts 가 본다).
import { isOpiVoteOpen, OPI_ANSWERS, OPI_GROUPS } from "@/data/opiVote";
import { isVoterId, PAY_ANSWERS, PAY_POLL } from "@/lib/voteContract";

/** 회사 주소처럼 생겼지만 회사가 아닌 쪽 */
const NOT_COMPANIES = ["listed", "ranking"];
const POLL = new RegExp(`^(opi26|${PAY_POLL})\\.([a-z\\d-]{1,64})$`);

export interface Poll {
  id: string;
  /** 회사 투표면 회사 id */
  company?: string;
  answers: number;
  /** 한 사람이 하나만 고르는 같은 물음의 다른 대상(다른 사업부) — 여기에 표를 주면 거기 남긴 표는 지운다 */
  siblings: readonly string[];
}

export function parsePoll(value: unknown): Poll | null {
  const [id, family, target] = (typeof value === "string" && POLL.exec(value)) || [];
  if (!id) return null;
  if (family === PAY_POLL) return NOT_COMPANIES.includes(target) ? null : { id, company: target, answers: PAY_ANSWERS.length, siblings: [] };
  const others = OPI_GROUPS.filter((group) => group.id !== target);
  return others.length === OPI_GROUPS.length ? null : { id, answers: OPI_ANSWERS.length, siblings: others.map((group) => `opi26.${group.id}`) };
}

/** 지금 표를 받는 투표인가 */
export const isPollOpen = (poll: Poll, now: number) => Boolean(poll.company) || isOpiVoteOpen(now);

/** 정해진 세 칸만, 정해진 값만. 그 밖의 것이 하나라도 있으면 받지 않는다 */
export function parseVote(value: unknown): { poll: Poll; answer: number; voter: string } | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const { poll: id, answer, voter, ...rest } = value as Record<string, unknown>;
  const poll = parsePoll(id);
  if (!poll || Object.keys(rest).length || !isVoterId(voter)) return null;
  return Number.isInteger(answer) && (answer as number) >= 1 && (answer as number) <= poll.answers ? { poll, answer: answer as number, voter } : null;
}
