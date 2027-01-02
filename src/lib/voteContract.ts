// 한 번 누르는 투표의 약속 — 화면과 서버(Cloudflare Worker)가 함께 읽는다. 2027-01-01 운영자 결정: 투표만, 글은 받지 않는다.
//
//   poll    "opi26.ds" 처럼 묶음.대상.  opi26 = 삼성전자 2026년 실적분 OPI 를 몇 %로 예상하는지(대상 = 사업부 묶음)
//                                      pay   = 회사 쪽에 적힌 연봉이 실제와 비슷한지(대상 = /salary-db 의 회사 id)
//   answer  1부터 센 답의 번호. 글·연봉·이름은 오가지 않는다
//   voter   이 브라우저가 스스로 만든 무작위 번호(UUID). 서버는 되돌릴 수 없게 바꾼 값만 저장한다 — 한 브라우저에 한 표, 바꿀 수 있다
//
// ★ 답의 뜻이나 개수를 바꾸면 묶음의 이름도 바꾼다(opi26 → opi27). 같은 이름이면 앞의 표와 섞여 세어진다.
// ★ 답은 다섯 가지까지다 — 저장하는 칸(feedback_rate_limits.attempts)이 1~5 만 받는다(src/lib/server/voteSql.ts).
// ★ 투표의 이름을 푸는 일과 표를 검사하는 일은 서버의 것이다(src/lib/server/votePolls.ts). 이 파일은 회사 쪽 430곳이 모두 받으므로 다른 자료를 import 하지 않는다.

export const VOTE_PATH = "/api/participation/votes";

/**
 * 회사 쪽 투표의 묶음 이름. ★ 회사들의 연봉 숫자를 새로 고치는 날(해마다 4월)에는 이 이름도 바꾼다(pay → pay27) —
 * 앞의 표는 옛 숫자를 보고 한 답이라, 그대로 두면 새 숫자에 대한 답처럼 보인다.
 */
export const PAY_POLL = "pay";

/** 회사 쪽 투표의 답 — "이 연봉, 실제와 비슷한가요?" */
export const PAY_ANSWERS = ["비슷해요", "실제보다 높아요", "실제보다 낮아요"] as const;

const UUID = /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/;
export const isVoterId = (value: unknown): value is string => typeof value === "string" && UUID.test(value);

export type VoteError = "INVALID_ORIGIN" | "UNSUPPORTED_MEDIA_TYPE" | "PAYLOAD_TOO_LARGE" | "INVALID_REQUEST" | "CLOSED" | "RATE_LIMITED" | "UNAVAILABLE";

/** counts[0] 은 1번 답을 고른 사람 수. open 이 false 면 더는 표를 받지 않는다 */
export type VoteResponse = { ok: true; open: boolean; counts: number[] } | { ok: false; error: VoteError };

/** 받은 결과가 약속한 모양일 때만 쓴다 — 아니면 null (지어낸 0 을 보이지 않는다) */
export function parseVoteCounts(value: unknown, answers: number): { open: boolean; counts: number[] } | null {
  const { ok, open, counts } = (value ?? {}) as Record<string, unknown>;
  return ok === true && typeof open === "boolean" && Array.isArray(counts) && counts.length === answers
    && counts.every((count) => Number.isSafeInteger(count) && count >= 0) ? { open, counts } : null;
}
