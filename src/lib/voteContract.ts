// 한 번 누르는 투표의 약속 — 화면과 서버(Cloudflare Worker)가 함께 읽는다. 2027-01-01 운영자 결정: 투표만, 글은 받지 않는다.
//
//   poll    "opi26.ds" 처럼 묶음.대상.  opi26 = 삼성전자 2026년 실적분 OPI 를 몇 %로 예상하는지(대상 = 사업부 묶음)
//                                      pay   = 회사 쪽에 적힌 연봉이 실제와 비슷한지(대상 = /salary-db 의 회사 id)
//   answer  1부터 센 답의 번호. 글·연봉·이름은 오가지 않는다
//   voter   이 브라우저가 스스로 만든 무작위 번호(UUID). 서버는 되돌릴 수 없게 바꾼 값만 저장한다 — 한 브라우저에 한 표, 바꿀 수 있다
//
// ★ 답의 뜻이나 개수를 바꾸면 묶음의 이름도 바꾼다(opi26 → opi27). 같은 이름이면 앞의 표와 섞여 세어진다.
// ★ 답은 다섯 가지까지다 — 저장하는 칸(feedback_rate_limits.attempts)이 1~5 만 받는다(src/lib/server/voteSql.ts).
import { isOpiVoteOpen, OPI_ANSWERS, OPI_GROUP_IDS } from "@/data/opiVote";

export const VOTE_PATH = "/api/participation/votes";

/** 회사 쪽 투표의 답 — "이 연봉, 실제와 비슷한가요?" */
export const PAY_ANSWERS = ["비슷해요", "실제보다 높아요", "실제보다 낮아요"] as const;

/** 회사 주소처럼 생겼지만 회사가 아닌 쪽 */
const NOT_COMPANIES = ["listed", "ranking"];
const POLL = /^(opi26|pay)\.([a-z\d-]{1,64})$/;
const UUID = /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/;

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
  if (family === "pay") return NOT_COMPANIES.includes(target) ? null : { id, company: target, answers: PAY_ANSWERS.length, siblings: [] };
  if (!(OPI_GROUP_IDS as readonly string[]).includes(target)) return null;
  return { id, answers: OPI_ANSWERS.length, siblings: OPI_GROUP_IDS.filter((group) => group !== target).map((group) => `opi26.${group}`) };
}

/** 지금 표를 받는 투표인가 */
export const isPollOpen = (poll: Poll, now: number) => Boolean(poll.company) || isOpiVoteOpen(now);

export const isVoterId = (value: unknown): value is string => typeof value === "string" && UUID.test(value);

export interface VoteRequest {
  poll: string;
  answer: number;
  voter: string;
}

/** 정해진 세 칸만, 정해진 값만. 그 밖의 것이 하나라도 있으면 받지 않는다 */
export function parseVote(value: unknown): { poll: Poll; answer: number; voter: string } | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const { poll: id, answer, voter, ...rest } = value as Record<string, unknown>;
  const poll = parsePoll(id);
  if (!poll || Object.keys(rest).length || !isVoterId(voter)) return null;
  return Number.isInteger(answer) && (answer as number) >= 1 && (answer as number) <= poll.answers ? { poll, answer: answer as number, voter } : null;
}

export type VoteError = "INVALID_ORIGIN" | "UNSUPPORTED_MEDIA_TYPE" | "PAYLOAD_TOO_LARGE" | "INVALID_REQUEST" | "CLOSED" | "RATE_LIMITED" | "UNAVAILABLE";

/** counts[0] 은 1번 답을 고른 사람 수. open 이 false 면 더는 표를 받지 않는다 */
export type VoteResponse = { ok: true; open: boolean; counts: number[] } | { ok: false; error: VoteError };

/** 받은 결과가 약속한 모양일 때만 쓴다 — 아니면 null (지어낸 0 을 보이지 않는다) */
export function parseVoteCounts(value: unknown, answers: number): { open: boolean; counts: number[] } | null {
  const { ok, open, counts } = (value ?? {}) as Record<string, unknown>;
  return ok === true && typeof open === "boolean" && Array.isArray(counts) && counts.length === answers
    && counts.every((count) => Number.isSafeInteger(count) && count >= 0) ? { open, counts } : null;
}
