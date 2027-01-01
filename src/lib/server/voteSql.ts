/**
 * 투표는 새 표(table)를 만들지 않고 이미 있는 feedback_rate_limits(migrations/0001)에 담는다 —
 * 운영 데이터베이스를 바꾸지 않아도 게시한 날부터 된다. 한 줄이 한 브라우저의 한 표다.
 *
 *   bucket_key  "vote:<poll>:<되돌릴 수 없게 바꾼 브라우저 번호>". 기본 키라 한 브라우저에 한 줄뿐이고, 다시 고르면 그 줄을 고쳐 쓴다
 *   attempts    고른 답의 번호. 이 칸이 1~5 만 받으므로 답은 다섯 가지까지다
 *   expires_at  지울 때. 하루 두 번 도는 정리 Worker 가 이미 이 칸으로 지운다(participationMaintenanceSql.ts deleteRate)
 *
 * 횟수 제한의 줄은 16진수 64자라 "vote:" 로 시작하는 줄과 겹치지 않는다. 이름, IP, 연봉은 담지 않는다.
 * ★ feedback_rate_limits 를 통째로 비우면 표도 함께 지워진다 — 정리는 늘 expires_at 으로만 한다(docs/feedback-operations.md).
 */
export const voteKeyPrefix = (poll: string) => `vote:${poll}:`;
/** 그 투표의 줄이 끝나는 곳 — ':' 바로 다음 글자가 ';' 다 */
export const voteKeyEnd = (poll: string) => `vote:${poll};`;

/** 모두 한 번의 D1 batch(한 묶음 처리)로 돈다. reserveRate → castVote → dropSiblings 사이에 다른 문장을 끼우지 말 것: changes() 가 바로 앞 문장의 결과다 */
export const VOTE_SQL = {
  /** 이 브라우저가 앞서 고른 답 */
  previous: `SELECT attempts FROM feedback_rate_limits WHERE bucket_key = ? AND expires_at > ?`,
  /** 같은 답을 또 보낸 것은 세지 않는다 */
  reserveRate: `
    INSERT INTO feedback_rate_limits (bucket_key, expires_at, attempts)
    SELECT ?, ?, 1
    WHERE NOT EXISTS (SELECT 1 FROM feedback_rate_limits WHERE bucket_key = ? AND attempts = ? AND expires_at > ?)
    ON CONFLICT(bucket_key) DO UPDATE SET attempts = attempts + 1 WHERE attempts < ?
  `,
  castVote: `
    INSERT INTO feedback_rate_limits (bucket_key, expires_at, attempts)
    SELECT ?, ?, ? WHERE changes() = 1
    ON CONFLICT(bucket_key) DO UPDATE SET expires_at = excluded.expires_at, attempts = excluded.attempts
  `,
  /** 사업부를 바꿔 다시 고른 사람의 앞 표 — 한 사람이 네 사업부에 모두 남지 않게 */
  dropSiblings: `DELETE FROM feedback_rate_limits WHERE bucket_key IN (?, ?, ?) AND changes() = 1`,
  /** 기본 키의 차례로 그 투표의 줄만 훑는다. "+" 는 expires_at 의 색인을 쓰지 말라는 표시다(그러면 모든 줄을 훑는다) */
  count: `
    SELECT attempts AS answer, COUNT(*) AS votes FROM feedback_rate_limits
    WHERE bucket_key >= ? AND bucket_key < ? AND +expires_at > ?
    GROUP BY attempts
  `,
} as const;
