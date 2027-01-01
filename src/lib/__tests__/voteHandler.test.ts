// 투표를 받고 세는 서버 (2027-01-01). 실제 D1·Workerd·엣지 보관의 흐름은 scripts/__tests__/votes-workerd.test.mjs,
// SQL 의 뜻은 scripts/verify-participation-storage.py 가 본다. 여기서는 HTTP 의 울타리와 무엇을 담는지를 본다.
import { afterEach, describe, expect, it, vi } from "vitest";

// 확정 지급률을 채운 뒤에도 열려 있는 투표를 시험한다. 닫는 것은 voteOpi.test.ts 가 본다
vi.mock("@/data/opiVote", async (original) => {
  const real = await original<typeof import("@/data/opiVote")>();
  return { ...real, OPI_VOTE_RESULT: null, isOpiVoteOpen: (now: number) => real.isOpiVoteOpen(now, null) };
});

import * as route from "@/app/api/participation/votes/route";
import type { FeedbackDatabase, FeedbackResult, FeedbackStatement } from "@/lib/server/feedbackStorage";
import type { ParticipationBindings } from "@/lib/server/participationRuntime";
import { handleVotes, VOTE_KEEP_SECONDS, VOTE_SHARDS, VOTE_WINDOW_LIMIT, voteCacheSeconds } from "@/lib/server/voteHandler";
import { VOTE_SQL, voteKeyEnd, voteKeyPrefix } from "@/lib/server/voteSql";

const now = Date.parse("2027-01-10T09:20:00+09:00"), seconds = now / 1000;
const voter = "21926472-c435-4fe1-87c2-67d735a302bf", ip = "192.0.2.1";
const origin = "https://www.moneysalary.com";
type Statement = FeedbackStatement & { sql: string; values: (string | number | null)[] };

/** 다섯 문장에 미리 정한 답을 준다 */
function storage({ before, cast = 1, dropped = 0, rows = [{ answer: 5, votes: 4 }] }: { before?: number; cast?: number; dropped?: number; rows?: Record<string, unknown>[] } = {}) {
  const answers: Record<string, Partial<FeedbackResult>> = {
    [VOTE_SQL.previous]: { results: before ? [{ attempts: before }] : [] },
    [VOTE_SQL.castVote]: { meta: { changes: cast } },
    [VOTE_SQL.dropSiblings]: { meta: { changes: dropped } },
    [VOTE_SQL.count]: { results: rows },
  };
  const batch = vi.fn(async (items: FeedbackStatement[]): Promise<FeedbackResult[]> =>
    (items as Statement[]).map(({ sql }) => ({ success: true, meta: { changes: 0 }, results: [], ...answers[sql] })));
  const db: FeedbackDatabase = { prepare: (sql) => ({ sql, values: [], bind(...values) { this.values = values; return this; } }) as Statement, batch };
  const sent = () => batch.mock.calls.map(([items]) => items as Statement[]);
  const bindings: ParticipationBindings = { FEEDBACK_DB: db, FEEDBACK_RATE_LIMIT_SECRET: "test-only-long-secret-for-votes-1234567890" };
  return { batch, sent, bindings };
}
const post = (body: unknown = { poll: "opi26.ds", answer: 5, voter }, headers: Record<string, string> = {}) => new Request(`${origin}/api/participation/votes`, {
  method: "POST", headers: { origin, "content-type": "application/json", "cf-connecting-ip": ip, ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) });
const get = (query: string) => new Request(`${origin}/api/participation/votes?${query}`);
const isCompany = (id: string) => id === "naver" || id === "kakao";
afterEach(() => vi.unstubAllGlobals());

describe("받기 전의 울타리", () => {
  it("Next 만 돌 때는 데이터베이스가 없어 닫혀 있다", async () => {
    expect(Object.keys(route).sort()).toEqual(["GET", "POST", "dynamic"]);
    expect((await route.GET(get("poll=opi26.ds"))).status).toBe(503);
  });

  it("정해진 모양이 아니면 데이터베이스에 묻지 않는다", async () => {
    const { batch, bindings } = storage();
    for (const [request, status] of [
      [post({ poll: "opi26.ds", answer: 6, voter }), 400], [post({ poll: "pay.unknown", answer: 1, voter }), 400], [post("{"), 400], [post(""), 400],
      [post({ poll: "opi26.ds", answer: 5, voter, memo: "자유 글" }), 400], [post(undefined, { origin: "https://example.com" }), 403],
      [post(undefined, { "sec-fetch-site": "cross-site" }), 403], [post(undefined, { "content-type": "text/plain" }), 415], [post(undefined, { "content-encoding": "gzip" }), 415],
      [post(undefined, { "content-length": "513" }), 413], [post({ poll: "opi26.ds", answer: 5, voter, pad: "x".repeat(520) }), 413], [post(undefined, { "cf-connecting-ip": "" }), 503],
      [get(""), 400], [get("poll=opi26.ds&poll=opi26.mx"), 400], [get("poll=opi26.ds&x=1"), 400], [get("Poll=opi26.ds"), 400], [get("poll=pay.unknown"), 400],
    ] as const) {
      const response = await handleVotes(request, bindings, isCompany, now);
      expect(response.status).toBe(status);
      expect(response.headers.get("cache-control")).toBe("private, no-store");
      expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    }
    expect(batch).not.toHaveBeenCalled();
  });

  it("끄는 것은 정확히 0 일 때뿐이다 — 따로 켤 것은 없다", async () => {
    for (const value of [undefined, "1", "", "false"]) expect((await handleVotes(post(), { ...storage().bindings, PARTICIPATION_VOTES_ENABLED: value }, isCompany, now)).status, String(value)).toBe(200);
    const { batch, bindings } = storage();
    for (const request of [post(), get("poll=opi26.ds")]) expect((await handleVotes(request, { ...bindings, PARTICIPATION_VOTES_ENABLED: "0" }, isCompany, now)).status).toBe(503);
    expect(batch).not.toHaveBeenCalled();
  });

  it("데이터베이스나 비밀 키가 없거나 데이터베이스가 실패하면 받은 척하지 않는다", async () => {
    const { bindings } = storage();
    const down = { ...bindings.FEEDBACK_DB!, batch: async () => { throw new Error("private SQL"); } };
    const half = { ...bindings.FEEDBACK_DB!, batch: async (items: FeedbackStatement[]) => items.map((_, i) => ({ success: i !== 1, meta: {}, results: [] })) };
    for (const broken of [{}, { ...bindings, FEEDBACK_RATE_LIMIT_SECRET: "short" }, { ...bindings, FEEDBACK_DB: undefined }, { ...bindings, FEEDBACK_DB: down }, { ...bindings, FEEDBACK_DB: half }]) {
      const response = await handleVotes(post(), broken, isCompany, now);
      expect(response.status).toBe(503);
      expect(await response.json()).toEqual({ ok: false, error: "UNAVAILABLE" });
    }
    expect((await handleVotes(get("poll=opi26.ds"), { ...bindings, FEEDBACK_DB: down }, isCompany, now)).status).toBe(503);
  });
});

describe("무엇을 담는가", () => {
  it("한 번의 묶음으로 처리하고, 브라우저 번호와 IP 는 어디에도 그대로 들어가지 않는다", async () => {
    const { sent, bindings } = storage();
    const response = await handleVotes(post(), bindings, isCompany, now);
    expect(await response.json()).toEqual({ ok: true, open: true, counts: [0, 0, 0, 0, 4] });
    expect(sent()).toHaveLength(1);
    const [statements] = sent();
    expect(statements.map(({ sql }) => sql)).toEqual(Object.values(VOTE_SQL));
    const [previous, reserve, cast, drop, count] = statements.map(({ values }) => values);
    const own = previous[0] as string;
    expect(own).toMatch(/^vote:opi26\.ds:[\da-f]{32}$/);
    expect(reserve).toEqual([expect.stringMatching(/^[\da-f]{64}$/), Date.parse("2027-01-10T10:00:00+09:00") / 1000, own, 5, seconds, VOTE_WINDOW_LIMIT]);
    expect(cast).toEqual([own, seconds + VOTE_KEEP_SECONDS, 5]);
    expect(drop).toEqual(["mx", "vd-da-nw-med", "biz-support"].map((id) => own.replace(".ds:", `.${id}:`)));
    expect(count).toEqual([voteKeyPrefix("opi26.ds"), voteKeyEnd("opi26.ds"), seconds]);
    expect(JSON.stringify(statements)).not.toMatch(new RegExp(`${voter}|${ip.replaceAll(".", "\\.")}`));
  });

  it("같은 사람이라도 회사마다 다른 값이라 표를 이어 볼 수 없다", async () => {
    const { sent, bindings } = storage({ rows: [] });
    for (const poll of ["pay.naver", "pay.kakao"]) await handleVotes(post({ poll, answer: 1, voter }), bindings, isCompany, now);
    const [a, b] = sent().map((statements) => (statements[0].values[0] as string).split(":")[2]);
    expect(a).not.toBe(b);
    // 회사 투표에는 지울 다른 대상이 없다
    for (const statements of sent()) expect(statements.map(({ sql }) => sql)).not.toContain(VOTE_SQL.dropSiblings);
  });

  it("한 연결에서 한 시간에 쓰는 칸은 열둘까지다", async () => {
    const { sent, bindings } = storage();
    for (let n = 0; n < 60; n++) await handleVotes(post({ poll: "opi26.ds", answer: 1, voter: voter.replace(/..$/, String(10 + n)) }), bindings, isCompany, now);
    const buckets = new Set(sent().map((statements) => statements[1].values[0]));
    expect(buckets.size).toBeGreaterThan(3);
    expect(buckets.size).toBeLessThanOrEqual(VOTE_SHARDS);
  });
});

describe("답하기", () => {
  it("제한에 걸리면 다시 올 때를 알려 주고, 같은 답을 또 보낸 것은 제한과 상관없이 받은 것으로 본다", async () => {
    const limited = await handleVotes(post(), storage({ cast: 0 }).bindings, isCompany, now);
    expect(limited.status).toBe(429);
    expect(limited.headers.get("retry-after")).toBe(String(40 * 60));
    expect(await limited.json()).toEqual({ ok: false, error: "RATE_LIMITED" });
    const same = await handleVotes(post(), storage({ before: 5, cast: 0 }).bindings, isCompany, now);
    expect(await same.json()).toEqual({ ok: true, open: true, counts: [0, 0, 0, 0, 4] });
    expect((await handleVotes(post(), storage({ before: 4, cast: 0 }).bindings, isCompany, now)).status).toBe(429);
  });

  it("결과만 물을 때는 세기만 하고, 모르는 번호의 줄은 넣지 않는다", async () => {
    const { sent, bindings } = storage({ rows: [{ answer: 1, votes: 3 }, { answer: 3, votes: 2 }, { answer: 5, votes: 9 }] });
    const response = await handleVotes(get("poll=pay.naver"), bindings, isCompany, now);
    expect(await response.json()).toEqual({ ok: true, open: true, counts: [3, 0, 2] });
    expect(sent().map((statements) => statements.map(({ sql }) => sql))).toEqual([[VOTE_SQL.count]]);
  });

  it("마감일이 지나면 표를 받지 않고 결과만 보인다", async () => {
    const end = Date.parse("2027-02-01T00:00:00+09:00"), { batch, bindings } = storage();
    expect((await handleVotes(post(), bindings, isCompany, end - 1000)).status).toBe(200);
    batch.mockClear();
    const late = await handleVotes(post(), bindings, isCompany, end);
    expect([late.status, await late.json()]).toEqual([409, { ok: false, error: "CLOSED" }]);
    expect(batch).not.toHaveBeenCalled();
    expect(await (await handleVotes(get("poll=opi26.ds"), bindings, isCompany, end)).json()).toMatchObject({ ok: true, open: false });
    expect((await handleVotes(post({ poll: "pay.naver", answer: 1, voter }), bindings, isCompany, end)).status).toBe(200);
  });
});

describe("엣지에 잠깐 두기", () => {
  function edge() {
    const kept = new Map<string, Response>();
    const cache = { match: vi.fn(async (key: string) => kept.get(key)?.clone()), put: vi.fn(async (key: string, value: Response) => { kept.set(key, value); }), delete: vi.fn(async (key: string) => kept.delete(key)) };
    vi.stubGlobal("caches", { default: cache });
    return { kept, cache };
  }
  const later = (s: number) => now + s * 1000;
  const read = async (bindings: ParticipationBindings, time: number) => ((await (await handleVotes(get("poll=opi26.ds"), bindings, isCompany, time)).json()) as { counts: number[] }).counts;

  it("3분 동안은 세지 않고, 그동안의 내 표는 둔 값에 더해 보이며, 표를 보태도 둔 시간은 늘지 않는다", async () => {
    const { kept } = edge(), { sent, bindings } = storage({ before: 5 });
    expect(await read(bindings, now)).toEqual([0, 0, 0, 0, 4]);
    expect(await read(bindings, later(60))).toEqual([0, 0, 0, 0, 4]);
    expect(sent()).toHaveLength(1);
    expect([...kept.keys()]).toEqual([`${origin}/_msy/votes/opi26.ds`]);
    // 5번에서 3번으로 바꾼 표
    const changed = await handleVotes(post({ poll: "opi26.ds", answer: 3, voter }), bindings, isCompany, later(100));
    expect(((await changed.json()) as { counts: number[] }).counts).toEqual([0, 0, 1, 0, 3]);
    expect(sent()[1].map(({ sql }) => sql)).not.toContain(VOTE_SQL.count);
    expect(kept.get(`${origin}/_msy/votes/opi26.ds`)!.headers.get("cache-control")).toBe("public, max-age=80");
    expect(await read(bindings, later(179))).toEqual([0, 0, 1, 0, 3]);
    expect(await read(bindings, later(180))).toEqual([0, 0, 0, 0, 4]);
    expect(sent()).toHaveLength(3);
  });

  it("표가 많을수록 오래 두되 한 시간을 넘지 않는다 — 셀 때마다 그 투표의 줄을 모두 읽기 때문이다", () => {
    expect([voteCacheSeconds([0]), voteCacheSeconds([500, 500]), voteCacheSeconds([90_000])]).toEqual([180, 380, 3600]);
    // 쉬지 않고 물어도 엣지 한 곳이 하루에 읽는 줄은 43만 2천 줄까지다(한 시간에 닿는 17,100표까지)
    for (const votes of [1, 100, 1_000, 5_000, 17_100]) expect(votes * 86_400 / voteCacheSeconds([votes])).toBeLessThanOrEqual(432_000);
  });

  it("사업부를 옮긴 표는 앞 사업부에 둔 값을 버리게 하고, 둔 값이 깨졌거나 둘 수 없으면 그냥 센다", async () => {
    const { kept, cache } = edge();
    kept.set(`${origin}/_msy/votes/opi26.ds`, Response.json({ at: seconds, counts: [1, 1, 1, 1, 1] }));
    await handleVotes(post({ poll: "opi26.mx", answer: 1, voter }), storage({ dropped: 1 }).bindings, isCompany, now);
    expect(kept.has(`${origin}/_msy/votes/opi26.ds`)).toBe(false);
    kept.set(`${origin}/_msy/votes/opi26.ds`, new Response("{"));
    expect(await read(storage().bindings, now)).toEqual([0, 0, 0, 0, 4]);
    kept.set(`${origin}/_msy/votes/opi26.ds`, Response.json({ at: seconds, counts: [1, 1] }));
    expect(await read(storage().bindings, now)).toEqual([0, 0, 0, 0, 4]);
    cache.put.mockRejectedValue(new Error("full"));
    cache.match.mockRejectedValue(new Error("down"));
    expect(await read(storage().bindings, now)).toEqual([0, 0, 0, 0, 4]);
  });
});
