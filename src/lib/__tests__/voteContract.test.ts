// 한 번 누르는 투표의 약속·말·기억 (2027-01-01) — 정해진 것만 오가고, 적으면 적은 대로 말하고, 표를 줄 때에만 브라우저에 남긴다.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { OPI_ANSWERS, OPI_GROUPS } from "@/data/opiVote";
import { isPollOpen, parsePoll, parseVote, parseVoteCounts, PAY_ANSWERS } from "@/lib/voteContract";
import { percentOf, topOf, votesAloud, voteSentence } from "@/lib/voteWords";

const voter = "21926472-c435-4fe1-87c2-67d735a302bf";

describe("투표의 이름과 한 표", () => {
  it("삼성전자 사업부 넷과 회사 쪽만 투표다", () => {
    for (const { id } of OPI_GROUPS) {
      const poll = parsePoll(`opi26.${id}`)!;
      expect(poll).toMatchObject({ id: `opi26.${id}`, answers: OPI_ANSWERS.length });
      expect(poll.company).toBeUndefined();
      // 다른 세 사업부 — dropSiblings 문장의 자리도 셋이다
      expect(poll.siblings).toEqual(OPI_GROUPS.filter((group) => group.id !== id).map((group) => `opi26.${group.id}`));
      expect(poll.siblings).toHaveLength(3);
    }
    expect(parsePoll("pay.sk-hynix")).toEqual({ id: "pay.sk-hynix", company: "sk-hynix", answers: PAY_ANSWERS.length, siblings: [] });
    for (const name of [undefined, null, 5, "", "pay", "pay.", ".ds", "payx", "opi26", "opi26.", "opi26.memory", "opi27.ds", "pay.ranking", "pay.listed",
      "pay.SK", "pay.sk hynix", "pay.sk:hynix", "pay.sk;", "pay.a/b", `pay.${"a".repeat(65)}`, "pay.sk\n", ["pay.sk"], { toString: () => "pay.sk" }]) expect(parsePoll(name), String(name)).toBeNull();
  });

  it("세 칸이 모두 맞고 다른 칸이 없을 때만 한 표다", () => {
    expect(parseVote({ poll: "opi26.ds", answer: 5, voter })).toMatchObject({ answer: 5, voter, poll: { id: "opi26.ds" } });
    expect(parseVote({ poll: "pay.naver", answer: 3, voter })).toMatchObject({ answer: 3, poll: { company: "naver" } });
    for (const value of [null, [], "x", 1, {}, { poll: "opi26.ds", answer: 5 }, { poll: "opi26.ds", voter }, { answer: 1, voter },
      { poll: "opi26.ds", answer: 0, voter }, { poll: "opi26.ds", answer: 6, voter }, { poll: "pay.naver", answer: 4, voter }, { poll: "opi26.ds", answer: 1.5, voter },
      { poll: "opi26.ds", answer: "1", voter }, { poll: "opi26.ds", answer: 1, voter: voter.toUpperCase() }, { poll: "opi26.ds", answer: 1, voter: `${voter}x` },
      { poll: "opi26.ds", answer: 1, voter: "21926472-c435-1fe1-87c2-67d735a302bf" }, { poll: "opi26.ds", answer: 1, voter, comment: "글" }]) expect(parseVote(value), JSON.stringify(value)).toBeNull();
  });

  it("저장하는 칸이 1~5 만 받으므로 답은 다섯 가지까지다", () => {
    expect(OPI_ANSWERS.length).toBeLessThanOrEqual(5);
    expect(PAY_ANSWERS.length).toBeLessThanOrEqual(5);
  });

  it("회사 투표는 늘 열려 있다", () => {
    expect(isPollOpen(parsePoll("pay.naver")!, Date.parse("2031-01-01"))).toBe(true);
  });

  it("받은 결과가 약속한 모양일 때만 쓴다", () => {
    expect(parseVoteCounts({ ok: true, open: true, counts: [1, 0, 2] }, 3)).toEqual({ open: true, counts: [1, 0, 2] });
    for (const value of [null, undefined, "x", {}, { ok: false, error: "UNAVAILABLE" }, { ok: true, counts: [1, 0, 2] }, { ok: true, open: true, counts: [1, 0] },
      { ok: true, open: true, counts: [1, 0, -1] }, { ok: true, open: true, counts: [1, 0, 0.5] }, { ok: true, open: true, counts: ["1", 0, 0] }, { ok: true, open: true, counts: "100" }]) expect(parseVoteCounts(value, 3), JSON.stringify(value)).toBeNull();
  });
});

describe("결과를 말로", () => {
  const labels = [...PAY_ANSWERS];
  const say = (counts: number[], more: Partial<Parameters<typeof voteSentence>[1]> = {}) => {
    const [before, crowd, after, next] = voteSentence(counts, { labels, mine: 0, ...more });
    return `${before}${crowd ? `${crowd.toLocaleString("ko-KR")}명` : ""}${after}${next && ` ${next}`}`;
  };

  it("아무도 없으면 없다고, 첫 사람은 반갑게, 적으면 '아직'을 붙인다", () => {
    expect(say([0, 0, 0])).toBe("아직 아무도 답하지 않았습니다. 첫 번째로 골라 주세요.");
    expect(say([0, 1, 0], { mine: 2 })).toBe("첫 번째로 답해 주셨어요. 감사합니다!");
    expect(say([0, 1, 0])).toBe("아직 1명이 참여했습니다.");
    expect(say([3, 1, 3], { mine: 3 })).toBe("아직 7명이 참여했습니다. 나와 같은 답은 3명입니다.");
    expect(say([0, 0, 0], { over: true })).toBe("참여한 분이 없습니다.");
  });

  it("열 명부터는 내 답이 몇 명인지, 안 골랐으면 1위를 말한다. 공동 1위는 말하지 않는다", () => {
    expect(say([24, 14, 5], { mine: 1 })).toBe("43명이 참여했습니다. 나와 같은 답은 24명입니다.");
    expect(say([24, 14, 5])).toBe("43명이 참여했습니다. 1위는 ‘비슷해요’입니다.");
    expect(say([7, 7, 1])).toBe("15명이 참여했습니다.");
    expect(say([402, 786, 46], { decided: 1, over: true })).toBe("1,234명이 참여했고, 402명이 맞혔습니다.");
  });

  it("몇 %는 열 명이 모인 뒤에만, 0 이 아닌 작은 몫은 '1% 미만'이라고 한다", () => {
    expect([0, 1, 2].map((i) => percentOf([3, 5, 1], i))).toEqual(["", "", ""]);
    expect([0, 1, 2].map((i) => percentOf([5, 5, 0], i))).toEqual(["50%", "50%", "0%"]);
    expect(percentOf([6, 1228, 0], 0)).toBe("1% 미만");
    expect(topOf([1, 2, 3])).toBe(-1);
    expect(topOf([1, 2, 9])).toBe(2);
    expect(topOf([5, 5, 0])).toBe(-1);
    expect(votesAloud([6, 1228, 0], labels)).toBe("비슷해요 6명 1% 미만, 실제보다 높아요 1,228명 100%, 실제보다 낮아요 0명 0%");
    expect(votesAloud([0, 0, 0], labels)).toBe("");
  });
});

describe("이 브라우저의 기억", () => {
  let shelf: Map<string, string>;
  const storage = (broken = false) => ({
    getItem: (key: string) => { if (broken) throw new Error("blocked"); return shelf.get(key) ?? null; },
    setItem: (key: string, value: string) => { if (broken) throw new Error("blocked"); shelf.set(key, value); },
  });
  const load = () => import("@/lib/voteMemory");
  beforeEach(() => { shelf = new Map(); vi.resetModules(); vi.stubGlobal("localStorage", storage()); });
  afterEach(() => vi.unstubAllGlobals());

  it("읽기만 해서는 아무것도 남기지 않고, 표를 준 뒤에 같은 번호로 기억한다", async () => {
    const memory = await load();
    expect(memory.savedAnswer("opi26.ds")).toBe(0);
    const id = memory.voterId();
    expect(shelf.size).toBe(0);
    const heard = vi.fn(), stop = memory.onVoteMemory(heard);
    memory.saveAnswer("pay.naver", 2);
    memory.saveAnswer("opi26.ds", 4);
    stop();
    memory.saveAnswer("pay.naver", 1);
    expect(heard).toHaveBeenCalledTimes(2);
    expect(JSON.parse(shelf.get(memory.VOTE_MEMORY_KEY)!)).toEqual({ voter: id, answers: { "pay.naver": 1, "opi26.ds": 4 } });
    vi.resetModules();
    const again = await load();
    expect([again.voterId(), again.savedAnswer("opi26.ds"), again.savedAnswer("pay.naver")]).toEqual([id, 4, 1]);
  });

  it("다른 사업부에 표를 주면 앞 사업부의 답은 잊는다", async () => {
    const memory = await load();
    memory.saveAnswer("opi26.ds", 5);
    memory.saveAnswer("opi26.mx", 1);
    expect([memory.savedAnswer("opi26.ds"), memory.savedAnswer("opi26.mx")]).toEqual([0, 1]);
  });

  it("깨진 내용, 모르는 투표, 범위를 벗어난 답은 버리고, 저장소가 막혀도 이번 방문 동안은 기억한다", async () => {
    shelf.set("moneysalary-votes", "{oops");
    expect((await load()).savedAnswer("opi26.ds")).toBe(0);
    vi.resetModules();
    shelf.set("moneysalary-votes", JSON.stringify({ voter, answers: { "opi26.ds": 9, "opi99.ds": 1, "pay.naver": 3, __proto__: { x: 1 } } }));
    const memory = await load();
    expect([memory.voterId(), memory.savedAnswer("opi26.ds"), memory.savedAnswer("opi99.ds"), memory.savedAnswer("pay.naver")]).toEqual([voter, 0, 0, 3]);
    vi.resetModules();
    vi.stubGlobal("localStorage", storage(true));
    const blocked = await load();
    blocked.saveAnswer("pay.naver", 2);
    expect(blocked.savedAnswer("pay.naver")).toBe(2);
    expect(blocked.voterId()).toBe(blocked.voterId());
  });
});
