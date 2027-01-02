// 투표를 받고 세는 처리기 — 진짜 migration 을 올린 SQLite 로 본다. 바깥 요청은 막혀 있다.
// D1 에서도 같은지는 scripts/__tests__/votes-workerd.test.mjs 가 본다(진짜 Workerd).
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

// 확정 지급률을 채운 뒤에도 열려 있는 투표를 시험한다. 상수로 닫는 것은 voteOpi.test.ts 가 본다
vi.mock("@/data/opiVote", async (original) => {
  const real = await original<typeof import("@/data/opiVote")>();
  return { ...real, OPI_VOTE_RESULT: null, isOpiVoteOpen: (now: number) => real.isOpiVoteOpen(now, null) };
});

import * as route from "@/app/api/participation/votes/route";
import type { FeedbackDatabase, FeedbackResult, FeedbackStatement } from "@/lib/server/feedbackStorage";
import type { ParticipationBindings } from "@/lib/server/participationRuntime";
import { handleVotes, VOTE_KEEP_SECONDS, voteCacheSeconds } from "@/lib/server/voteHandler";
import { VOTE_SQL } from "@/lib/server/voteSql";

// Node 22 의 내장 SQLite — @types/node 20 에는 아직 없는 이름이라 쓰는 만큼만 적는다
interface Sqlite { exec(sql: string): void; prepare(sql: string): { all(...values: unknown[]): unknown[]; run(...values: unknown[]): { changes: number | bigint } } }
const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite") as { DatabaseSync: new (file: string) => Sqlite };
const ORIGIN = "https://www.moneysalary.com"; // 시험용 Request 에 적는 이름일 뿐이다 — 아무 데도 보내지 않는다
const NOW = Date.parse("2027-01-10T12:20:00+09:00");
const voter = (n: number) => `21926472-c435-4fe1-87c2-${String(n).padStart(12, "0")}`;
const isCompany = (id: string) => /^(?:naver|samsung-electronics|company-\d+)$/.test(id);

type Sql = FeedbackStatement & { sql: string; values: (string | number | null)[] };
function database() {
  const db = new DatabaseSync(":memory:");
  for (const file of readdirSync("migrations").sort()) db.exec(readFileSync(`migrations/${file}`, "utf8"));
  const batch = vi.fn(async (items: FeedbackStatement[]): Promise<FeedbackResult[]> => {
    db.exec("BEGIN IMMEDIATE");
    try {
      const results = (items as Sql[]).map(({ sql, values }) => {
        const statement = db.prepare(sql);
        if (/^\s*SELECT/.test(sql)) return { success: true, meta: { changes: 0 }, results: statement.all(...values) as Record<string, unknown>[] };
        return { success: true, meta: { changes: Number(statement.run(...values).changes) }, results: [] };
      });
      db.exec("COMMIT");
      return results;
    } catch (error) { db.exec("ROLLBACK"); throw error; }
  });
  const store: FeedbackDatabase = { prepare: (sql) => ({ sql, values: [], bind(...values) { return { ...this, values }; } }) as Sql, batch };
  return { db, batch, store, rows: () => db.prepare("SELECT * FROM feedback_rate_limits ORDER BY bucket_key").all() as { bucket_key: string; expires_at: number; attempts: number }[] };
}

/** 엣지에 두는 값 — 주소마다 하나. 시험의 시계로 보므로 max-age 는 처리기가 스스로 셈한 것만 믿는다 */
function shelf() {
  const kept = new Map<string, { body: string; control: string }>();
  return { kept, default: {
    match: async (url: string) => (kept.has(url) ? new Response(kept.get(url)!.body) : undefined),
    put: async (url: string, response: Response) => { kept.set(url, { body: await response.text(), control: response.headers.get("cache-control")! }); },
    delete: async (url: string) => kept.delete(url),
  } };
}

const noFetch = vi.fn(() => { throw new Error("no network"); });
const logs = ["log", "info", "warn", "error"] as const;
beforeAll(() => { vi.stubGlobal("fetch", noFetch); logs.forEach((name) => vi.spyOn(console, name)); });
afterAll(() => {
  expect(noFetch).not.toHaveBeenCalled();
  logs.forEach((name) => expect(console[name], name).not.toHaveBeenCalled());
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

let data: ReturnType<typeof database>;
let edge: ReturnType<typeof shelf>;
let env: ParticipationBindings;
beforeEach(() => {
  data = database();
  edge = shelf();
  vi.stubGlobal("caches", edge);
  env = { FEEDBACK_DB: data.store, FEEDBACK_RATE_LIMIT_SECRET: "test-only-long-secret-for-votes-1234567890" };
});

const post = (body: unknown, { ip = "192.0.2.1", headers = {}, now = NOW, bindings = env }: { ip?: string; headers?: Record<string, string>; now?: number; bindings?: ParticipationBindings } = {}) =>
  handleVotes(new Request(`${ORIGIN}/api/participation/votes`, { method: "POST", headers: { origin: ORIGIN, "content-type": "application/json", "cf-connecting-ip": ip, ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body) }), bindings, isCompany, now);
const get = (query: string, now = NOW, bindings = env) => handleVotes(new Request(`${ORIGIN}/api/participation/votes${query}`), bindings, isCompany, now);
const say = async (response: Response) => [response.status, await response.json()];
const ok = (counts: number[], open = true) => [200, { ok: true, open, counts }];

describe("한 표", () => {
  it("누르면 내 표까지 더한 답이 오고, 바꾸면 옮겨 간다", async () => {
    expect(await say(await post({ poll: "pay.naver", answer: 1, voter: voter(1) }))).toEqual(ok([1, 0, 0]));
    expect(await say(await post({ poll: "pay.naver", answer: 1, voter: voter(2) }))).toEqual(ok([2, 0, 0]));
    expect(await say(await post({ poll: "pay.naver", answer: 3, voter: voter(1) }))).toEqual(ok([1, 0, 1]));
    const votes = data.rows().filter(({ bucket_key }) => bucket_key.startsWith("vote:pay.naver:"));
    expect(votes.map(({ attempts }) => attempts).sort()).toEqual([1, 3]);
    expect(votes.every(({ expires_at }) => expires_at === NOW / 1000 + VOTE_KEEP_SECONDS)).toBe(true);
  });

  it("결과만 보는 것은 아무것도 적지 않는다", async () => {
    expect(await say(await get("?poll=pay.naver"))).toEqual(ok([0, 0, 0]));
    expect(data.rows()).toEqual([]);
  });

  it("둔 값과 데이터베이스가 늘 같다 — 처음, 다시, 다른 사업부로, 다시 돌아와", async () => {
    const steps: [string, number, number][] = [["ds", 4, 1], ["ds", 4, 2], ["ds", 5, 1], ["mx", 1, 1], ["mx", 1, 1], ["ds", 3, 1], ["biz-support", 2, 2], ["ds", 3, 2]];
    for (const [group, answer, who] of steps) {
      const [status, seen] = await say(await post({ poll: `opi26.${group}`, answer, voter: voter(who) })) as [number, { counts: number[] }];
      expect(status).toBe(200);
      const real = [0, 0, 0, 0, 0];
      for (const row of data.rows()) if (row.bucket_key.startsWith(`vote:opi26.${group}:`)) real[row.attempts - 1] += 1;
      expect(seen.counts, `${group} ${answer}`).toEqual(real);
    }
    expect(data.rows().filter(({ bucket_key }) => bucket_key.startsWith("vote:"))).toHaveLength(2);
    expect(await say(await get("?poll=opi26.mx"))).toEqual(ok([0, 0, 0, 0, 0]));
  });

  it("브라우저 번호도 IP 도 적지 않고, 회사마다 다른 값이라 한 사람의 표를 이어 볼 수 없다", async () => {
    await post({ poll: "pay.naver", answer: 1, voter: voter(1) }, { ip: "2001:db8:1:2:3:4:5:6" });
    await post({ poll: "pay.samsung-electronics", answer: 1, voter: voter(1) }, { ip: "2001:db8:1:2:3:4:5:6" });
    const keys = data.rows().map(({ bucket_key }) => bucket_key);
    expect(keys.join()).not.toMatch(/21926472|2001|db8/);
    const tails = keys.filter((key) => key.startsWith("vote:")).map((key) => key.split(":")[2]);
    expect(tails).toHaveLength(2);
    expect(tails[0]).not.toBe(tails[1]);
    // 횟수 제한의 줄은 64자 16진수라 표의 줄과 겹치지 않는다
    expect(keys.filter((key) => !key.startsWith("vote:")).every((key) => /^[0-9a-f]{64}$/.test(key))).toBe(true);
  });

  it("처리방침에 담는 것과 담아 두는 기간이 그대로 적혀 있다 — 지울 때(1년 뒤)를 적으므로 누른 시각도 담는 셈이다", () => {
    const notice = readFileSync("src/app/privacy/page.tsx", "utf8");
    expect(notice).toContain("투표 이름, 고른 답, 누른 시각, 되돌릴 수 없게 바꾼 브라우저 번호만 저장해 답마다 몇 명인지 공개하며, 이름·연봉·원본 IP는 저장하지 않습니다.");
    expect(VOTE_KEEP_SECONDS).toBe(365 * 86400);
    expect(notice).toContain("• 한 번 누르는 투표: 누른 날부터 1년 동안 보관하고, 그 뒤 정기 삭제 작업으로 지웁니다.");
  });
});

describe("받지 않는 것", () => {
  it.each([
    ["다른 사이트에서", 403, { headers: { origin: "https://elsewhere.example" } }],
    ["다른 사이트에서(브라우저가 알려 줌)", 403, { headers: { "sec-fetch-site": "cross-site" } }],
    ["폼으로", 415, { headers: { "content-type": "text/plain" } }],
    ["주소를 알 수 없을 때", 503, { ip: "" }],
  ] as const)("%s 온 것", async (_, status, more) => {
    expect((await post({ poll: "pay.naver", answer: 1, voter: voter(1) }, more as never)).status).toBe(status);
    expect(data.batch).not.toHaveBeenCalled();
  });

  it("없는 회사, 모르는 투표, 긴 글, 깨진 글", async () => {
    for (const body of [{ poll: "pay.nowhere", answer: 1, voter: voter(1) }, { poll: "opi26.foundry", answer: 1, voter: voter(1) }, { poll: "pay.naver", answer: 1, voter: voter(1), text: "글" }, "{", ""])
      expect((await post(body)).status).toBe(400);
    expect((await post({ poll: "pay.naver", answer: 1, voter: "x".repeat(600) })).status).toBe(413);
    for (const query of ["", "?poll=pay.nowhere", "?poll=pay.naver&poll=pay.naver", "?poll=pay.naver&cb=1", "?q=pay.naver"]) expect((await get(query)).status, query).toBe(400);
    expect(data.batch).not.toHaveBeenCalled();
  });

  it("끝난 투표 — 새 표는 거절하고 결과는 보인다", async () => {
    await post({ poll: "opi26.ds", answer: 4, voter: voter(1) });
    const late = Date.parse("2027-02-01T00:00:00+09:00");
    expect(await say(await post({ poll: "opi26.ds", answer: 1, voter: voter(1) }, { now: late }))).toEqual([409, { ok: false, error: "CLOSED" }]);
    expect(await say(await get("?poll=opi26.ds", late))).toEqual(ok([0, 0, 0, 1, 0], false));
  });

  it("데이터베이스가 없거나 꺼 두었거나 멈췄으면 503 이고 까닭을 흘리지 않는다", async () => {
    const vote = { poll: "pay.naver", answer: 1, voter: voter(1) };
    const broken: ParticipationBindings = { ...env, FEEDBACK_DB: { ...data.store, batch: async () => { throw new Error("D1_ERROR: secret detail"); } } };
    for (const bindings of [{}, { ...env, FEEDBACK_RATE_LIMIT_SECRET: "short" }, { ...env, PARTICIPATION_VOTES_ENABLED: "0" }, broken])
      expect(await say(await post(vote, { bindings }))).toEqual([503, { ok: false, error: "UNAVAILABLE" }]);
    for (const bindings of [{}, { ...env, PARTICIPATION_VOTES_ENABLED: "0" }, broken]) expect(await say(await get("?poll=pay.naver", NOW, bindings))).toEqual([503, { ok: false, error: "UNAVAILABLE" }]);
    // 일반 Next(시험 빌드)에는 데이터베이스가 없다 — 회사 쪽도 503 이다
    for (const poll of ["opi26.ds", "pay.naver"]) expect((await route.GET(new Request(`http://127.0.0.1/api/participation/votes?poll=${poll}`))).status).toBe(503);
    expect((await route.POST(new Request("http://127.0.0.1/api/participation/votes", { method: "POST", body: JSON.stringify(vote) }))).status).toBe(503);
  });

  it("끄는 것은 정확히 0 일 때뿐이다 — 운영에서 따로 켤 것은 없다", async () => {
    for (const value of [undefined, "1", "", "false"]) expect((await get("?poll=pay.naver", NOW, { ...env, PARTICIPATION_VOTES_ENABLED: value })).status, String(value)).toBe(200);
  });

  it("이미 있는 표(table) 하나만 쓴다 — 운영 데이터베이스를 바꾸지 않는다", () => {
    for (const [name, sql] of Object.entries(VOTE_SQL)) expect(new Set([...sql.matchAll(/\b(?:FROM|INTO|UPDATE|JOIN)\s+(?!SET\b)(\w+)/g)].map(([, table]) => table)), name).toEqual(new Set(["feedback_rate_limits"]));
    expect(readFileSync("migrations/0001_private_contact.sql", "utf8")).toMatch(/CREATE TABLE (?:IF NOT EXISTS )?feedback_rate_limits/);
  });

  it("모든 답은 저장하지 말라고 적혀 나간다", async () => {
    for (const response of [await get("?poll=pay.naver"), await get("?poll="), await post({ poll: "pay.naver", answer: 1, voter: voter(1) })]) {
      expect(response.headers.get("cache-control")).toBe("private, no-store");
      expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    }
  });
});

describe("한 연결에서 한 시간에 받는 표", () => {
  it("OPI 예상은 60표까지 — 넘으면 언제 다시 되는지 알려 주고, 앞서 고른 답은 그대로 둔다", async () => {
    let last!: Response;
    let taken = 0;
    for (let i = 0; i < 300; i++) { last = await post({ poll: "opi26.ds", answer: 2, voter: voter(i) }); taken += Number(last.status === 200); }
    expect(taken).toBe(60);
    expect(last.status).toBe(429);
    expect(Number(last.headers.get("retry-after"))).toBe(40 * 60); // 12시 20분 → 1시
    // 이미 투표한 사람이 답을 바꾸려 해도 기다려야 하고, 그동안 앞의 답이 남는다
    expect((await post({ poll: "opi26.ds", answer: 1, voter: voter(0) })).status).toBe(429);
    expect((await post({ poll: "opi26.ds", answer: 2, voter: voter(0) })).status).toBe(200); // 같은 답은 표를 쓰지 않는다
    expect(await say(await get("?poll=opi26.ds"))).toEqual(ok([0, 60, 0, 0, 0]));
    expect((await post({ poll: "opi26.ds", answer: 2, voter: voter(999) }, { ip: "192.0.2.2" })).status).toBe(200);
  });

  it("회사 쪽은 한 회사에 5표까지 — 한 사람이 새 브라우저를 열어 가며 결과를 채우지 못한다. 여러 회사를 모두 더해도 60표다", async () => {
    /** 한 연결에서 서로 다른 브라우저 스무 개가 누른다 */
    const taken = async (company: string, from: number) => {
      let count = 0;
      for (let i = 0; i < 20; i++) count += Number((await post({ poll: `pay.${company}`, answer: 2, voter: voter(from + i) })).status === 200);
      return count;
    };
    expect(await taken("naver", 0)).toBe(5);
    expect(await say(await get("?poll=pay.naver"))).toEqual(ok([0, 5, 0]));
    expect((await post({ poll: "pay.naver", answer: 1, voter: voter(999) }, { ip: "192.0.2.2" })).status).toBe(200);
    let all = 5;
    for (let company = 0; company < 40; company++) all += await taken(`company-${company}`, 1000 + company * 20);
    expect(all).toBe(60);
  });
});

describe("세는 값", () => {
  it("엣지에 둔 동안은 데이터베이스를 읽지 않고, 그사이의 표는 더해 보인다", async () => {
    await get("?poll=pay.naver");
    await get("?poll=pay.naver");
    expect(data.batch).toHaveBeenCalledTimes(1);
    expect(await say(await post({ poll: "pay.naver", answer: 1, voter: voter(1) }))).toEqual(ok([1, 0, 0]));
    expect(data.batch.mock.calls.at(-1)![0]).toHaveLength(3); // 표를 적을 뿐 다시 세지 않았다
    expect(await say(await get("?poll=pay.naver"))).toEqual(ok([1, 0, 0]));
    expect(data.batch).toHaveBeenCalledTimes(2);
    expect([...edge.kept.values()].every(({ control }) => /^public, max-age=\d+$/.test(control))).toBe(true);
  });

  it("다른 곳에서 들어온 표는 다음에 셀 때 더해진다", async () => {
    await get("?poll=pay.naver");
    vi.stubGlobal("caches", shelf()); // 다른 엣지
    await post({ poll: "pay.naver", answer: 3, voter: voter(1) });
    vi.stubGlobal("caches", edge);
    expect(await say(await get("?poll=pay.naver"))).toEqual(ok([0, 0, 0]));
    expect(await say(await get("?poll=pay.naver", NOW + 181_000))).toEqual(ok([0, 0, 1]));
  });

  it("엣지가 없거나 고장 나도 센다", async () => {
    for (const caches of [undefined, { default: { match: async () => { throw new Error("edge"); }, put: async () => { throw new Error("edge"); } } }]) {
      vi.stubGlobal("caches", caches);
      expect((await post({ poll: "pay.naver", answer: 1, voter: voter(1) })).status).toBe(200);
      expect(await say(await get("?poll=pay.naver"))).toEqual(ok([1, 0, 0]));
    }
  });

  it("표가 4만이 될 때까지 한 투표가 한 곳에서 하루에 읽는 줄은 20만 안쪽이다", () => {
    for (const votes of [0, 10, 500, 5_000, 20_000, 40_000]) expect(86_400 / voteCacheSeconds([votes]) * votes * 2, `${votes}표`).toBeLessThan(200_000);
    expect(voteCacheSeconds([0])).toBe(180);
  });
});
