// 투표 화면의 속(src/lib/voteClient.ts) — 언제 보내고, 무엇을 기억하고, 받지 못했을 때 무엇이라 말하는지.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { VoteState } from "@/lib/voteClient";
import { isVoterId, parsePoll, PAY_ANSWERS } from "@/lib/voteContract";

const { track } = vi.hoisted(() => ({ track: vi.fn() }));
vi.mock("@/lib/analytics", () => ({ trackVote: track }));

const KEY = "msy_votes";
const reply = (body: unknown, status = 200, headers: Record<string, string> = {}) => new Response(JSON.stringify(body), { status, headers });
const counted = (counts: number[], open = true) => reply({ ok: true, open, counts });
const server = vi.fn<typeof fetch>();
const sent = () => server.mock.calls.map(([url, init]) => ({ url, method: init?.method ?? "GET", body: init?.body ? JSON.parse(init.body as string) : undefined }));
let saved: Map<string, string>;
let createVote: (poll: string) => import("@/lib/voteClient").Vote;
let myVote: typeof import("@/lib/voteClient").myVote;
let voteProblem: typeof import("@/lib/voteClient").voteProblem;
let voteSummary: typeof import("@/lib/voteClient").voteSummary;
let SHARE_FROM: number;

beforeEach(async () => {
  vi.resetModules(); // 쪽을 새로 연 것처럼
  const client = await import("@/lib/voteClient");
  ({ myVote, voteProblem, voteSummary, SHARE_FROM } = client);
  // 화면이 넘기는 것과 같은 값 — 서버의 약속(parsePoll)에서 얻는다
  createVote = (poll) => { const { answers, siblings } = parsePoll(poll)!; return client.createVote(poll, answers, siblings); };
  saved = new Map();
  vi.stubGlobal("localStorage", { getItem: (key: string) => saved.get(key) ?? null, setItem: (key: string, value: string) => { saved.set(key, value); } });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("fetch", server);
  server.mockReset();
  track.mockReset();
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("언제 보내는가", () => {
  it("만들고 앞의 답을 되살리기만 하면 아무것도 보내지 않는다", () => {
    saved.set(KEY, JSON.stringify({ voter: "21926472-c435-4fe1-87c2-67d735a302bf", mine: { "pay.naver": 2 } }));
    const vote = createVote("pay.naver");
    vote.recall();
    expect(vote.get()).toMatchObject({ mine: 2, counts: null, fresh: false });
    expect(server).not.toHaveBeenCalled();
  });

  it("결과만 보기는 묻기만 하고, 번호를 만들지도 적지도 않는다", async () => {
    server.mockResolvedValue(counted([3, 1, 2]));
    const vote = createVote("pay.naver");
    await vote.look();
    expect(sent()).toEqual([{ url: "/api/participation/votes?poll=pay.naver", method: "GET", body: undefined }]);
    expect(vote.get()).toMatchObject({ counts: [3, 1, 2], mine: 0, waiting: 0, fresh: false });
    expect(saved.size).toBe(0);
    expect(track).not.toHaveBeenCalled();
  });

  it("답을 누르면 투표 이름, 답의 번호, 이 브라우저의 번호 셋만 보낸다", async () => {
    server.mockResolvedValue(counted([0, 1, 0]));
    const vote = createVote("pay.naver");
    await vote.cast(2);
    const [{ url, method, body }] = sent();
    expect([url, method, Object.keys(body).sort()]).toEqual(["/api/participation/votes", "POST", ["answer", "poll", "voter"]]);
    expect(body).toMatchObject({ poll: "pay.naver", answer: 2 });
    expect(isVoterId(body.voter)).toBe(true);
    expect(vote.get()).toMatchObject({ mine: 2, counts: [0, 1, 0], fresh: true });
    expect(myVote("pay.naver")).toBe(2);
  });

  it("두 번 눌러도 한 번만 가고, 이미 고른 답을 또 누르면 보내지 않는다", async () => {
    let answer!: (response: Response) => void;
    server.mockImplementation(() => new Promise((resolve) => { answer = resolve; }));
    const vote = createVote("pay.naver");
    const first = vote.cast(1);
    void vote.cast(3);
    void vote.look();
    expect(vote.get().waiting).toBe(1);
    answer(counted([1, 0, 0]));
    await first;
    await vote.cast(1);
    expect(server).toHaveBeenCalledTimes(1);
  });
});

describe("한 브라우저에 한 표", () => {
  it("다른 쪽에서도 같은 번호를 쓰고, 답을 바꾸면 기억도 바뀐다", async () => {
    server.mockImplementation(async () => counted([1, 0, 0]));
    await createVote("pay.naver").cast(1);
    const again = createVote("pay.naver");
    again.recall();
    await again.cast(3);
    await createVote("pay.kakao").cast(2);
    const voters = sent().map(({ body }) => body.voter);
    expect(new Set(voters).size).toBe(1);
    expect(JSON.parse(saved.get(KEY)!).mine).toEqual({ "pay.naver": 3, "pay.kakao": 2 });
  });

  it("사업부를 바꿔 투표하면 앞 사업부의 답은 잊는다 — 서버도 그 표를 지운다", async () => {
    server.mockImplementation(async (_, init) => counted(String(init!.body).includes("opi26") ? [1, 0, 0, 0, 0] : [1, 0, 0]));
    await createVote("opi26.ds").cast(4);
    await createVote("pay.naver").cast(1);
    await createVote("opi26.mx").cast(1);
    expect(JSON.parse(saved.get(KEY)!).mine).toEqual({ "pay.naver": 1, "opi26.mx": 1 });
  });

  it("저장을 막아 둔 브라우저도 쪽을 닫을 때까지는 같은 사람이다", async () => {
    vi.stubGlobal("localStorage", { getItem: () => { throw new Error("denied"); }, setItem: () => { throw new Error("denied"); } });
    server.mockImplementation(async () => counted([1, 0, 0]));
    await createVote("pay.naver").cast(1);
    await createVote("pay.kakao").cast(1);
    expect(new Set(sent().map(({ body }) => body.voter)).size).toBe(1);
    expect(myVote("pay.naver")).toBe(1);
  });

  it("저장된 것이 망가져 있으면 새로 시작한다", () => {
    for (const broken of ["{", "null", "[]", '{"voter":"x","mine":{"pay.naver":1}}', '{"voter":"21926472-c435-4fe1-87c2-67d735a302bf","mine":{"pay.daum":9}}', '{"voter":"21926472-c435-4fe1-87c2-67d735a302bf","mine":{"pay.daum":"1"}}']) {
      saved.set(KEY, broken);
      expect(myVote("pay.daum"), broken).toBe(0);
    }
  });

  it("답을 받지 못해 다시 누를 때도 같은 번호로 보낸다 — 두 번 세지 않게", async () => {
    server.mockRejectedValueOnce(new TypeError("Failed to fetch")).mockResolvedValueOnce(counted([1, 0, 0]));
    const vote = createVote("pay.naver");
    await vote.cast(1);
    expect(vote.get()).toMatchObject({ problem: "down", mine: 0, counts: null });
    await vote.cast(1);
    const [one, two] = sent();
    expect(one.body.voter).toBe(two.body.voter);
    expect(vote.get()).toMatchObject({ mine: 1, problem: undefined });
  });
});

describe("방문 기록(GA4)", () => {
  it("한 표에 한 번, 무엇을 물었는지만 보낸다 — 답도 사업부도 넣지 않는다", async () => {
    server.mockImplementation(async () => counted([1, 0, 0, 0, 0]));
    const ds = createVote("opi26.ds");
    await ds.cast(5);
    await ds.cast(4); // 바꾸기
    await createVote("opi26.mx").cast(1); // 사업부 바꾸기
    expect(track.mock.calls).toEqual([["opi_rate"]]);
    server.mockImplementation(async () => counted([1, 0, 0]));
    await createVote("pay.naver").cast(3);
    expect(track.mock.calls).toEqual([["opi_rate"], ["company_pay"]]);
  });

  it("받지 못한 표는 보내지 않는다", async () => {
    server.mockImplementation(async () => reply({ ok: false, error: "UNAVAILABLE" }, 503));
    await createVote("pay.naver").cast(3);
    expect(track).not.toHaveBeenCalled();
  });
});

describe("잘 안 될 때", () => {
  const failed = async (make: () => Response | Promise<Response>) => {
    server.mockImplementation(async () => make());
    const vote = createVote("pay.naver");
    await vote.cast(1);
    expect(vote.get()).toMatchObject({ mine: 0, counts: null, waiting: 0, fresh: false });
    expect(myVote("pay.naver")).toBe(0);
    return vote.get();
  };

  it("서버가 멈췄거나 모르는 답이 왔다 — 0표라고 하지 않는다", async () => {
    for (const make of [() => reply({ ok: false, error: "UNAVAILABLE" }, 503), () => reply({ ok: true, open: true, counts: [0, 0] }), () => new Response("<html>"), () => reply(null), () => Promise.reject(new TypeError("net"))])
      expect((await failed(make)).problem).toBe("down");
  });

  it("인터넷이 끊겼다", async () => {
    vi.stubGlobal("navigator", { onLine: false });
    expect(voteProblem(await failed(() => Promise.reject(new TypeError("net"))))).toContain("인터넷에 연결되어 있지 않습니다");
  });

  it("한꺼번에 몰렸다 — 몇 분 뒤인지 말한다", async () => {
    const state = await failed(() => reply({ ok: false, error: "RATE_LIMITED" }, 429, { "Retry-After": "1381" }));
    expect(state).toMatchObject({ problem: "busy", minutes: 24 });
    expect(voteProblem(state)).toContain("24분쯤 뒤에");
    expect(voteProblem(await failed(() => reply({ ok: false, error: "RATE_LIMITED" }, 429)))).toContain("1분쯤 뒤에");
  });

  it("답이 없으면 10초 뒤에 그만둔다", async () => {
    vi.useFakeTimers();
    server.mockImplementation((_, init) => new Promise((_, reject) => { init!.signal!.addEventListener("abort", () => reject(new DOMException("stop", "AbortError"))); }));
    const vote = createVote("pay.naver");
    const done = vote.cast(1);
    await vi.advanceTimersByTimeAsync(9_900);
    expect(vote.get().waiting).toBe(1);
    await vi.advanceTimersByTimeAsync(200);
    await done;
    expect(vote.get()).toMatchObject({ waiting: 0, problem: "down" });
  });

  it("그사이 투표가 끝났다 — 끝났다고 알리고 결과를 보인다. 내 표는 들어가지 않았다", async () => {
    server.mockResolvedValueOnce(reply({ ok: false, error: "CLOSED" }, 409)).mockResolvedValueOnce(counted([5, 5, 5, 5, 20], false));
    const vote = createVote("opi26.ds");
    await vote.cast(5);
    expect(vote.get()).toMatchObject({ closed: true, counts: [5, 5, 5, 5, 20], mine: 0, fresh: false });
    await vote.cast(1);
    expect(server).toHaveBeenCalledTimes(2);
  });

  it("바꾸려다 실패하면 앞의 답과 결과가 남는다", async () => {
    server.mockResolvedValueOnce(counted([1, 0, 0])).mockResolvedValueOnce(reply({ ok: false, error: "UNAVAILABLE" }, 503));
    const vote = createVote("pay.naver");
    await vote.cast(1);
    await vote.cast(2);
    expect(vote.get()).toMatchObject({ mine: 1, counts: [1, 0, 0], problem: "down" });
  });
});

describe("결과 한 줄", () => {
  const say = (counts: number[], mine = 0, closed = false) => voteSummary(counts, PAY_ANSWERS, mine, closed);
  it("적으면 적은 대로 말한다", () => {
    expect(say([0, 0, 0])).toBe("아직 참여한 사람이 없습니다. 첫 번째로 골라 보세요.");
    expect(say([0, 1, 0], 2)).toBe("첫 번째로 참여했습니다. 이제부터 다른 사람의 답이 여기에 쌓입니다.");
    expect(say([0, 1, 0])).toBe("아직 1명이 참여했습니다.");
    expect(say([4, 2, 1], 1)).toBe("아직 7명이 참여했습니다. 가장 많은 답은 ‘비슷해요’(4명)입니다.");
    expect(say([3, 3, 1], 1)).toBe("아직 7명이 참여했습니다."); // 가장 많은 답이 둘이면 고르지 않는다
  });
  it("많으면 사람 수와 가장 많은 답을 말한다", () => {
    expect(SHARE_FROM).toBe(10);
    expect(say([1200, 30, 40], 1)).toBe("지금까지 1,270명이 참여했습니다. 가장 많은 답은 ‘비슷해요’(1,200명)입니다.");
    expect(say([2, 9, 1], 0, true)).toBe("모두 12명이 참여했습니다. 가장 많은 답은 ‘실제보다 높아요’(9명)입니다.");
    expect(say([0, 0, 0], 0, true)).toBe("참여한 사람이 없습니다.");
  });
  it("문제를 말할 때 느낌표도 영어 코드도 없다", () => {
    for (const problem of ["offline", "busy", "down"] as const) expect(voteProblem({ problem, minutes: 3 } as VoteState)).toMatch(/^[^!A-Z_]+습니다\. [^!A-Z_]+세요\.$/);
  });
});

describe("기록에 담기는 것", () => {
  it("vote_cast 는 물음의 이름만 싣는다", async () => {
    const source = (await import("node:fs")).readFileSync("src/lib/analytics.ts", "utf8");
    expect(source).toContain('export function trackVote(question: "opi_rate" | "company_pay"): void {\n  trackEvent("vote_cast", { question });\n}');
  });
});
