// 한 번 누르는 투표를 받고 센다 (2027-01-01). 약속은 src/lib/voteContract.ts, 표의 검사는 votePolls.ts, 담는 자리는 voteSql.ts.
//   GET  /api/participation/votes?poll=opi26.ds      지금까지의 답
//   POST {"poll","answer","voter"}                   한 표(다시 보내면 바뀐다) → 내 표까지 더한 답
// 반응·의견과 같은 보호를 쓴다: 우리 쪽에서 보낸 것만, 정해진 세 칸만, 한 연결에서 한 시간에 정해진 수만. 기록(log)과 바깥 요청은 없다.
import { feedbackClientIp, feedbackHmac, hasFeedbackStorage, rateLimitSubject, type FeedbackDatabase, type FeedbackResult } from "./feedbackStorage";
import { participationFailure as failure, participationResponse as response, readParticipationBody, validateParticipationTransport } from "./participationRequest";
import type { ParticipationBindings } from "./participationRuntime";
import { isPollOpen, parsePoll, parseVote, type Poll } from "./votePolls";
import { VOTE_SQL, voteKeyEnd, voteKeyPrefix } from "./voteSql";

/** 표는 고른 날부터 1년 동안 센다 */
export const VOTE_KEEP_SECONDS = 365 * 86400;
/**
 * 한 연결(IP)에서 한 시간에 받는 표 = 12칸 × 5표. 어느 칸에 세는지가 투표마다 다르다.
 *  - OPI 예상은 브라우저마다 다른 칸 → 한 연결에서 60표까지. 회사 와이파이처럼 여럿이 한 주소를 쓰는 곳을 생각해 넉넉히 둔다.
 *  - 회사 쪽은 회사마다 한 칸 → 한 연결에서 한 회사에 5표까지. 표가 몇 없는 쪽이라, 한 사람이 새 브라우저를 열어 가며 눌러도 결과를 뒤집기 어렵게 한다.
 */
export const VOTE_WINDOW_SECONDS = 3600;
export const VOTE_WINDOW_LIMIT = 5;
export const VOTE_SHARDS = 12;
/**
 * 센 값을 엣지에 두는 시간 — 3분에 한 표마다 1초씩 더한다(12시간까지). 셀 때마다 그 투표의 줄을 모두 읽기 때문이다: 이렇게 두면 표가 4만이 될 때까지도
 * 한 투표가 한 곳(엣지)에서 하루에 읽는 줄이 20만을 넘지 않는다(D1 무료 한도는 계정 전체에 하루 500만 줄).
 * 그동안 이곳에 들어온 새 표는 둔 값에 바로 더해 보인다.
 */
export const voteCacheSeconds = (counts: readonly number[]) => Math.min(12 * 3600, 180 + counts.reduce((sum, n) => sum + n, 0));

interface Tally {
  /** 센 때(초) */
  at: number;
  counts: number[];
}

// ── 엣지에 둔 값 ── 없거나 못 쓰면 다시 센다(로컬·시험에는 caches 가 없다)
const edge = () => (globalThis as { caches?: { default?: Cache } }).caches?.default;
const shelf = (request: Request, poll: string) => `${new URL(request.url).origin}/_msy/votes/${poll}`;

async function recall(request: Request, poll: Poll, now: number): Promise<Tally | null> {
  try {
    const hit = await edge()?.match(shelf(request, poll.id));
    const tally = hit && ((await hit.json()) as Tally);
    return tally && tally.counts.length === poll.answers && now - tally.at < voteCacheSeconds(tally.counts) ? tally : null;
  } catch { return null; }
}

async function keep(request: Request, poll: Poll, tally: Tally, now: number): Promise<void> {
  const left = voteCacheSeconds(tally.counts) - (now - tally.at);
  try {
    if (left > 0) await edge()?.put(shelf(request, poll.id), Response.json(tally, { headers: { "Cache-Control": `public, max-age=${left}` } }));
  } catch { /* 못 두면 다음에 다시 센다 */ }
}

// ── 세기 ──
const countOf = (db: FeedbackDatabase, poll: Poll, now: number) => db.prepare(VOTE_SQL.count).bind(voteKeyPrefix(poll.id), voteKeyEnd(poll.id), now);

function tallyOf({ results }: FeedbackResult, poll: Poll, at: number): Tally {
  const counts = Array<number>(poll.answers).fill(0);
  for (const { answer, votes } of results as { answer: number; votes: number }[]) if (answer >= 1 && answer <= poll.answers) counts[answer - 1] = votes;
  return { at, counts };
}

/** 둔 값에 내 표를 얹는다 — 앞 답에서 하나 빼고 새 답에 하나 더한다. 내가 고른 답은 적어도 1이다 */
const withMine = (counts: readonly number[], before: number | undefined, answer: number) => counts.map((count, i) => {
  const taken = i + 1 === before ? 1 : 0, added = i + 1 === answer ? 1 : 0;
  return Math.max(added, count - taken + added);
});

const shown = (poll: Poll, counts: number[], now: number) => response({ ok: true, open: isPollOpen(poll, now * 1000), counts }, 200);

/** isCompany: 그 id 의 회사 쪽이 이 게시판에 있는가(Pages Worker 가 쪽 목록으로 답한다). 없는 회사에는 표를 담지 않는다 */
export async function handleVotes(request: Request, bindings: ParticipationBindings, isCompany: (id: string) => boolean = () => false, time = Date.now()): Promise<Response> {
  if (bindings.PARTICIPATION_VOTES_ENABLED === "0") return failure("UNAVAILABLE", 503);
  const now = Math.floor(time / 1000);
  const known = (poll: Poll | null | undefined): poll is Poll => Boolean(poll && (!poll.company || isCompany(poll.company)));

  if (request.method === "GET") {
    const params = [...new URL(request.url).searchParams];
    const poll = params.length === 1 && params[0][0] === "poll" ? parsePoll(params[0][1]) : null;
    if (!known(poll)) return failure("INVALID_REQUEST");
    const cached = await recall(request, poll, now);
    if (cached) return shown(poll, cached.counts, now);
    const db = bindings.FEEDBACK_DB;
    if (!db) return failure("UNAVAILABLE", 503);
    try {
      const [result] = await db.batch([countOf(db, poll, now)]);
      if (!result?.success) return failure("UNAVAILABLE", 503);
      const tally = tallyOf(result, poll, now);
      await keep(request, poll, tally, now);
      return shown(poll, tally.counts, now);
    } catch { return failure("UNAVAILABLE", 503); }
  }

  // 담을 곳이 없는 곳(시험 빌드·일반 Next)은 먼저 그렇게 답한다 — 반응 접수(reactionHandler)와 같은 차례
  if (!hasFeedbackStorage(bindings)) return failure("UNAVAILABLE", 503);
  const transport = validateParticipationTransport(request, bindings);
  if (transport) return transport;
  let input: unknown;
  try { input = await readParticipationBody(request, 512); }
  catch (error) { const large = error instanceof Error && error.message === "size"; return failure(large ? "PAYLOAD_TOO_LARGE" : "INVALID_REQUEST", large ? 413 : 400); }
  const vote = parseVote(input);
  if (!vote || !known(vote.poll)) return failure("INVALID_REQUEST");
  const { poll, answer, voter } = vote;
  if (!isPollOpen(poll, time)) return failure("CLOSED", 409);
  const ip = feedbackClientIp(request);
  if (!ip) return failure("UNAVAILABLE", 503);

  const windowEnd = (Math.floor(now / VOTE_WINDOW_SECONDS) + 1) * VOTE_WINDOW_SECONDS;
  // 같은 물음(네 사업부)에서는 같은 값이라 앞 표를 지울 수 있고, 회사마다는 다른 값이라 한 사람의 표를 이어 볼 수 없다
  const scope = poll.siblings.length ? poll.id.slice(0, poll.id.indexOf(".")) : poll.id;
  const shard = Array.from(poll.company ? scope : voter).reduce((sum, c) => sum + c.charCodeAt(0), 0) % VOTE_SHARDS;
  try {
    const db = bindings.FEEDBACK_DB;
    const [person, bucket] = await feedbackHmac(bindings.FEEDBACK_RATE_LIMIT_SECRET, `voter\0${scope}\0${voter}`, `vote\0${windowEnd}\0${shard}\0${rateLimitSubject(ip)}`);
    const key = (id: string) => voteKeyPrefix(id) + person.slice(0, 32);
    const own = key(poll.id);
    const cached = await recall(request, poll, now);
    const batch = [
      db.prepare(VOTE_SQL.previous).bind(own, now),
      db.prepare(VOTE_SQL.reserveRate).bind(bucket, windowEnd, own, answer, now, VOTE_WINDOW_LIMIT),
      db.prepare(VOTE_SQL.castVote).bind(own, now + VOTE_KEEP_SECONDS, answer),
    ];
    if (poll.siblings.length) batch.push(db.prepare(VOTE_SQL.dropSiblings).bind(...poll.siblings.map(key)));
    if (!cached) batch.push(countOf(db, poll, now));
    const results = await db.batch(batch);
    if (results.length !== batch.length || results.some(result => !result.success)) return failure("UNAVAILABLE", 503);

    const before = results[0].results[0]?.attempts as number | undefined;
    const accepted = results[2].meta.changes === 1 || before === answer;
    const tally = !cached ? tallyOf(results[batch.length - 1], poll, now) : accepted ? { at: cached.at, counts: withMine(cached.counts, before, answer) } : cached;
    await keep(request, poll, tally, now);
    // 다른 사업부에 남긴 표를 지웠으면 거기 둔 값도 버린다
    if (poll.siblings.length && results[3].meta.changes) await Promise.all(poll.siblings.map(id => edge()?.delete(shelf(request, id))));
    return accepted ? shown(poll, tally.counts, now) : failure("RATE_LIMITED", 429, windowEnd - now);
  } catch { return failure("UNAVAILABLE", 503); }
}
