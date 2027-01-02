// 투표 화면의 속(src/lib/voteClient.ts·voteMemory.ts) — 언제 보내고, 무엇을 기억하고, 받지 못했을 때 무엇이라 말하는지.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { parsePoll } from "@/lib/server/votePolls";
import { isVoterId } from "@/lib/voteContract";

const { track } = vi.hoisted(() => ({ track: vi.fn() }));
vi.mock("@/lib/analytics", () => ({ trackVote: track }));

const KEY = "moneysalary-votes", voter = "21926472-c435-4fe1-87c2-67d735a302bf";
const reply = (body: unknown, status = 200, headers: Record<string, string> = {}) => new Response(JSON.stringify(body), { status, headers });
const counted = (counts: number[], open = true) => reply({ ok: true, open, counts });
const server = vi.fn<typeof fetch>();
const sent = () => server.mock.calls.map(([url, init]) => ({ url, method: init?.method ?? "GET", body: init?.body ? JSON.parse(init.body as string) : undefined }));
const shelf = (broken = false) => ({
  getItem: (key: string) => { if (broken) throw new Error("denied"); return saved.get(key) ?? null; },
  setItem: (key: string, value: string) => { if (broken) throw new Error("denied"); saved.set(key, value); },
});
const stored = () => JSON.parse(saved.get(KEY)!) as { voter: string; answers: Record<string, number> };
let saved: Map<string, string>;
let memory: typeof import("@/lib/voteMemory");
let client: typeof import("@/lib/voteClient");

/** 쪽을 새로 연다. 화면이 넘기는 답의 수와 다른 사업부는 서버의 약속(parsePoll)에서 얻는다 */
async function visit() {
  vi.resetModules();
  memory = await import("@/lib/voteMemory");
  client = await import("@/lib/voteClient");
}
const vote = (poll: string) => { const { answers, siblings } = parsePoll(poll)!; return client.voteOf(poll, answers, siblings); };

beforeEach(async () => {
  saved = new Map();
  vi.stubGlobal("localStorage", shelf());
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("fetch", server);
  server.mockReset();
  track.mockReset();
  await visit();
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("언제 보내는가", () => {
  it("쪽을 열고 앞의 답을 되살리기만 하면 아무것도 보내지 않고 적지도 않는다", () => {
    expect(memory.savedAnswer("pay.naver")).toBe(0);
    expect(vote("pay.naver").get()).toEqual(client.VOTE_START);
    expect(saved.size).toBe(0);
    saved.set(KEY, JSON.stringify({ voter, answers: { "pay.naver": 2 } }));
    expect(memory.savedAnswer("pay.naver")).toBe(2);
    expect(server).not.toHaveBeenCalled();
  });

  it("결과만 보기는 묻기만 하고, 번호를 적지 않는다", async () => {
    server.mockResolvedValue(counted([3, 1, 2]));
    await vote("pay.naver").look();
    expect(sent()).toEqual([{ url: "/api/participation/votes?poll=pay.naver", method: "GET", body: undefined }]);
    expect(vote("pay.naver").get()).toEqual({ counts: [3, 1, 2], going: null, closed: false, peeked: true, trouble: "" });
    expect(saved.size).toBe(0);
    expect(track).not.toHaveBeenCalled();
    await vote("pay.naver").look(); // 본 결과는 다시 묻지 않는다
    expect(server).toHaveBeenCalledTimes(1);
  });

  it("답을 누르면 투표 이름, 답의 번호, 이 브라우저의 번호 셋만 보내고, 쪽을 떠나도 간다(keepalive)", async () => {
    server.mockResolvedValue(counted([0, 1, 0]));
    await vote("pay.naver").cast(2);
    const [{ url, method, body }] = sent();
    expect([url, method, Object.keys(body).sort()]).toEqual(["/api/participation/votes", "POST", ["answer", "poll", "voter"]]);
    expect(body).toMatchObject({ poll: "pay.naver", answer: 2 });
    expect(isVoterId(body.voter)).toBe(true);
    expect(server.mock.calls[0][1]!.keepalive).toBe(true);
    expect(vote("pay.naver").get()).toMatchObject({ counts: [0, 1, 0], peeked: false });
    expect(stored()).toEqual({ voter: body.voter, answers: { "pay.naver": 2 } });
  });

  it("보내는 사이에 다른 답을 누르면 이어서 보내고(잘못 눌러 바로 고친 것), 같은 답을 또 누르면 한 번만 간다", async () => {
    const answers: ((response: Response) => void)[] = [];
    server.mockImplementation(() => new Promise((resolve) => { answers.push(resolve); }));
    const naver = vote("pay.naver"), first = naver.cast(1);
    void naver.cast(1);
    void naver.look();
    void naver.cast(2);
    void naver.cast(3);
    expect(naver.get().going).toBe(3); // 화면에는 마지막에 누른 답이 골라져 있다
    expect(answers).toHaveLength(1);
    answers[0](counted([1, 0, 0]));
    await vi.waitFor(() => expect(answers).toHaveLength(2));
    answers[1](counted([0, 0, 1]));
    await first;
    expect(sent().map(({ body }) => body.answer)).toEqual([1, 3]);
    expect(naver.get()).toMatchObject({ counts: [0, 0, 1], going: null });
    expect(memory.savedAnswer("pay.naver")).toBe(3);
    await naver.cast(3); // 이미 고른 답
    expect(server).toHaveBeenCalledTimes(2);
  });

  it("다시 온 사람이 앞서 고른 답을 누르면 결과만 묻는다", async () => {
    saved.set(KEY, JSON.stringify({ voter, answers: { "pay.naver": 2 } }));
    server.mockResolvedValue(counted([1, 5, 1]));
    await vote("pay.naver").cast(2);
    expect(sent()).toMatchObject([{ method: "GET" }]);
    expect(vote("pay.naver").get()).toMatchObject({ counts: [1, 5, 1], peeked: false });
  });
});

describe("한 브라우저에 한 표", () => {
  it("다른 쪽과 다음 방문에서도 같은 번호를 쓰고, 답을 바꾸면 기억도 바뀐다", async () => {
    server.mockImplementation(async () => counted([1, 0, 0]));
    await vote("pay.naver").cast(1);
    await visit();
    await vote("pay.naver").cast(3);
    await vote("pay.kakao").cast(2);
    expect(new Set(sent().map(({ body }) => body.voter)).size).toBe(1);
    expect(stored().answers).toEqual({ "pay.naver": 3, "pay.kakao": 2 });
  });

  it("사업부를 바꿔 투표하면 앞 사업부의 답은 잊는다 — 서버도 그 표를 지운다", async () => {
    server.mockImplementation(async (_, init) => counted(String(init!.body).includes("opi26") ? [1, 0, 0, 0, 0] : [1, 0, 0]));
    const heard = vi.fn(), stop = memory.onVoteMemory(heard);
    await vote("opi26.ds").cast(4);
    await vote("pay.naver").cast(1);
    await vote("opi26.mx").cast(1);
    expect(stored().answers).toEqual({ "pay.naver": 1, "opi26.mx": 1 });
    expect([memory.savedAnswer("opi26.ds"), memory.savedAnswer("opi26.mx")]).toEqual([0, 1]);
    expect(heard).toHaveBeenCalledTimes(3);
    stop();
    await vote("pay.naver").cast(2);
    expect(heard).toHaveBeenCalledTimes(3);
  });

  it("다른 창에서 그사이 준 표를 지우지 않는다", async () => {
    let answer!: (response: Response) => void;
    server.mockImplementation(() => new Promise((resolve) => { answer = resolve; }));
    const done = vote("pay.naver").cast(1);
    const { voter: number } = stored();
    saved.set(KEY, JSON.stringify({ voter: number, answers: { "pay.kakao": 3 } }));
    answer(counted([1, 0, 0]));
    await done;
    expect(stored()).toEqual({ voter: number, answers: { "pay.kakao": 3, "pay.naver": 1 } });
  });

  it("저장을 막아 둔 브라우저도 쪽을 닫을 때까지는 같은 사람이다", async () => {
    vi.stubGlobal("localStorage", shelf(true));
    server.mockImplementation(async () => counted([1, 0, 0]));
    await vote("pay.naver").cast(1);
    await vote("pay.kakao").cast(1);
    expect(new Set(sent().map(({ body }) => body.voter)).size).toBe(1);
    expect(memory.savedAnswer("pay.naver")).toBe(1);
  });

  it("저장된 것이 망가져 있으면 새로 시작한다", () => {
    for (const broken of ["{", "null", "[]", '{"voter":"x","answers":{"pay.naver":1}}', `{"voter":"${voter}"}`, `{"voter":"${voter}","answers":{"pay.daum":9}}`, `{"voter":"${voter}","answers":{"pay.daum":"1"}}`]) {
      saved.set(KEY, broken);
      expect(memory.savedAnswer("pay.daum"), broken).toBe(0);
    }
  });

  it("답을 받지 못해 다시 누를 때도, 그대로 떠났다 다시 와도 같은 번호로 보낸다 — 두 번 세지 않게", async () => {
    server.mockRejectedValueOnce(new TypeError("Failed to fetch")).mockRejectedValueOnce(new TypeError("Failed to fetch")).mockResolvedValueOnce(counted([1, 0, 0]));
    await vote("pay.naver").cast(1);
    expect(vote("pay.naver").get().counts).toBeNull();
    expect(memory.savedAnswer("pay.naver")).toBe(0); // 들어갔는지 모르는 표를 골랐다고 적지 않는다
    await vote("pay.naver").cast(1);
    await visit();
    await vote("pay.naver").cast(1);
    expect(new Set(sent().map(({ body }) => body.voter)).size).toBe(1);
    expect(vote("pay.naver").get()).toMatchObject({ counts: [1, 0, 0], trouble: "" });
  });
});

describe("방문 기록(GA4)", () => {
  it("한 사람의 한 물음에 한 번, 어느 투표인지만 보낸다 — 답을 바꾸거나 사업부를 옮긴 것은 세지 않는다", async () => {
    server.mockImplementation(async () => counted([1, 0, 0, 0, 0]));
    await vote("opi26.ds").cast(5);
    await vote("opi26.ds").cast(4);
    await vote("opi26.mx").cast(1);
    expect(track.mock.calls).toEqual([["opi"]]);
    server.mockImplementation(async () => counted([1, 0, 0]));
    await vote("pay.naver").cast(3);
    await vote("pay.kakao").cast(3);
    expect(track.mock.calls).toEqual([["opi"], ["pay"], ["pay"]]);
  });

  it("받지 못한 표는 보내지 않는다", async () => {
    server.mockImplementation(async () => reply({ ok: false, error: "UNAVAILABLE" }, 503));
    await vote("pay.naver").cast(3);
    expect(track).not.toHaveBeenCalled();
  });
});

describe("잘 안 될 때", () => {
  const failed = async (make: () => Response | Promise<Response>) => {
    await visit();
    server.mockImplementation(async () => make());
    await vote("pay.naver").cast(1);
    const state = vote("pay.naver").get();
    expect(state).toMatchObject({ counts: null, going: null, closed: false });
    expect(memory.savedAnswer("pay.naver")).toBe(0);
    expect(state.trouble).toMatch(/^[^!A-Za-z_]+습니다\. [^!A-Za-z_]+세요\.$/); // 느낌표도 영어 코드도 없다
    return state.trouble;
  };

  it("서버가 멈췄거나 모르는 답이 왔다 — 0표라고 하지 않는다", async () => {
    for (const make of [() => reply({ ok: false, error: "UNAVAILABLE" }, 503), () => reply({ ok: true, open: true, counts: [0, 0] }), () => new Response("<html>"), () => reply(null), () => Promise.reject(new TypeError("net"))])
      expect(await failed(make)).toBe("지금은 투표를 주고받지 못하고 있습니다. 잠시 뒤 다시 눌러 주세요.");
  });

  it("인터넷이 끊겼다", async () => {
    vi.stubGlobal("navigator", { onLine: false });
    expect(await failed(() => Promise.reject(new TypeError("net")))).toContain("인터넷에 연결되어 있지 않습니다");
  });

  it("한꺼번에 몰렸다 — 몇 분 뒤인지 말한다", async () => {
    expect(await failed(() => reply({ ok: false, error: "RATE_LIMITED" }, 429, { "Retry-After": "1381" }))).toContain("24분쯤 뒤에");
    expect(await failed(() => reply({ ok: false, error: "RATE_LIMITED" }, 429))).toContain("1분쯤 뒤에");
  });

  it("답이 없으면 10초 뒤에 그만둔다", async () => {
    vi.useFakeTimers();
    server.mockImplementation((_, init) => new Promise((_, reject) => { init!.signal!.addEventListener("abort", () => reject(new DOMException("stop", "AbortError"))); }));
    const done = vote("pay.naver").cast(1);
    await vi.advanceTimersByTimeAsync(9_900);
    expect(vote("pay.naver").get().going).toBe(1);
    await vi.advanceTimersByTimeAsync(200);
    await done;
    expect(vote("pay.naver").get()).toMatchObject({ going: null, trouble: expect.stringContaining("주고받지 못하고") });
  });

  it("그사이 투표가 끝났다 — 결과를 보이고, 내 표는 들어가지 않았다. 더는 보내지 않는다", async () => {
    server.mockResolvedValueOnce(reply({ ok: false, error: "CLOSED" }, 409)).mockResolvedValueOnce(counted([5, 5, 5, 5, 20], false));
    await vote("opi26.ds").cast(5);
    expect(vote("opi26.ds").get()).toMatchObject({ closed: true, counts: [5, 5, 5, 5, 20], peeked: true });
    expect(memory.savedAnswer("opi26.ds")).toBe(0);
    await vote("opi26.ds").cast(1);
    expect(sent().map(({ method }) => method)).toEqual(["POST", "GET"]);
  });

  it("바꾸려다 실패하면 앞의 답과 결과가 남는다", async () => {
    server.mockResolvedValueOnce(counted([1, 0, 0])).mockResolvedValueOnce(reply({ ok: false, error: "UNAVAILABLE" }, 503));
    await vote("pay.naver").cast(1);
    await vote("pay.naver").cast(2);
    expect(vote("pay.naver").get()).toMatchObject({ counts: [1, 0, 0], trouble: expect.stringContaining("다시 눌러") });
    expect(memory.savedAnswer("pay.naver")).toBe(1);
  });
});
