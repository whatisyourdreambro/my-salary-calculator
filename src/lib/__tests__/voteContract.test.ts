// 한 번 누르는 투표의 약속과 말 (2027-01-01 운영자 결정: 투표만, 글은 받지 않는다) — 정해진 것만 오가고, 적으면 적은 대로 말한다.
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { OPI_ANSWERS, OPI_GROUPS } from "@/data/opiVote";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { uuidV4 } from "@/lib/uuidV4";
import { isPollOpen, parsePoll, parseVote } from "@/lib/server/votePolls";
import { isVoterId, parseVoteCounts, PAY_ANSWERS } from "@/lib/voteContract";
import { percentOf, topOf, votesAloud, voteSentence } from "@/lib/voteWords";

const voter = "21926472-c435-4fe1-87c2-67d735a302bf";

describe("무엇을 받는가", () => {
  it("한 사람은 삼성전자 네 사업부 가운데 하나에만 투표한다 — 다른 세 곳의 표는 지운다", () => {
    for (const { id } of OPI_GROUPS) {
      const poll = parsePoll(`opi26.${id}`)!;
      expect(poll).toMatchObject({ id: `opi26.${id}`, answers: OPI_ANSWERS.length });
      expect(poll.company).toBeUndefined();
      expect(poll.siblings).toEqual(OPI_GROUPS.filter((group) => group.id !== id).map((group) => `opi26.${group.id}`));
      expect(poll.siblings).toHaveLength(3); // voteSql.ts dropSiblings 의 물음표 셋
    }
    expect(parsePoll("pay.naver")).toEqual({ id: "pay.naver", company: "naver", answers: PAY_ANSWERS.length, siblings: [] });
  });

  it("회사 쪽 430곳의 id 를 모두 받고, 회사가 아닌 쪽과 모르는 이름은 받지 않는다", () => {
    for (const { id } of companyRepository.getAll()) expect(parsePoll(`pay.${id}`)?.company, id).toBe(id);
    // /salary-db 바로 아래의 회사 아닌 쪽 — 새로 생기면 votePolls.ts 의 NOT_COMPANIES 에 넣는다
    const pages = readdirSync("src/app/salary-db", { withFileTypes: true }).filter((dir) => dir.isDirectory() && /^[a-z]/.test(dir.name)
      && readdirSync(`src/app/salary-db/${dir.name}`).includes("page.tsx")).map((dir) => dir.name);
    expect(pages.sort()).toEqual(["listed", "ranking"]);
    for (const name of [...pages.map((page) => `pay.${page}`), undefined, null, 5, "", "pay", "pay.", ".ds", "payx", "opi26", "opi26.", "opi26.memory", "opi27.ds", "opi26.ds ", "pay.SK",
      "pay.__proto__", "pay.a:b", "pay.a;", "pay.%", "pay.a/b", `pay.${"a".repeat(65)}`, "pay.sk\n", ["pay.sk"], { toString: () => "pay.sk" }]) expect(parsePoll(name), String(name)).toBeNull();
  });

  it("정해진 세 칸만 — 글이나 연봉처럼 그 밖의 것이 있으면 받지 않는다", () => {
    const vote = { poll: "opi26.ds", answer: 4, voter };
    expect(parseVote(vote)).toMatchObject({ answer: 4, voter, poll: { id: "opi26.ds" } });
    for (const extra of [{ text: "안녕" }, { salary: 8000 }, { name: "" }, { poll2: 1 }]) expect(parseVote({ ...vote, ...extra })).toBeNull();
    for (const change of [{ answer: 0 }, { answer: 6 }, { answer: 2.5 }, { answer: "4" }, { answer: undefined }, { poll: "pay.naver" }, { poll: "opi26" }, { voter: "someone" }, { voter: undefined },
      { voter: voter.toUpperCase() }, { voter: `${voter}x` }, { voter: voter.replace("-4fe1", "-1fe1") }]) expect(parseVote({ ...vote, ...change }), JSON.stringify(change)).toBeNull();
    for (const value of [null, [], "opi26.ds", 1, undefined, {}]) expect(parseVote(value)).toBeNull();
  });

  it("브라우저가 만드는 번호는 서버가 받는 모양이다", () => {
    for (let i = 0; i < 20; i++) expect(isVoterId(uuidV4())).toBe(true);
  });

  it("답은 다섯 가지까지다 — 저장하는 칸이 1~5 만 받는다", () => {
    expect(readFileSync("migrations/0001_private_contact.sql", "utf8")).toContain("attempts INTEGER NOT NULL CHECK (attempts BETWEEN 1 AND 5)");
    expect(Math.max(OPI_ANSWERS.length, PAY_ANSWERS.length)).toBeLessThanOrEqual(5);
  });

  it("회사 투표는 늘 열려 있다", () => {
    expect(isPollOpen(parsePoll("pay.naver")!, Date.parse("2031-01-01"))).toBe(true);
  });
});

describe("받은 결과", () => {
  it("약속한 모양일 때만 쓴다 — 아니면 지어낸 0 을 보이지 않는다", () => {
    expect(parseVoteCounts({ ok: true, open: true, counts: [1, 0, 2] }, 3)).toEqual({ open: true, counts: [1, 0, 2] });
    for (const value of [null, undefined, "x", {}, { ok: false, error: "UNAVAILABLE" }, { ok: true, counts: [1, 0, 2] }, { ok: true, open: true, counts: [1, 0] }, { ok: true, open: true, counts: [1, 0, -1] },
      { ok: true, open: true, counts: [1, 0, 0.5] }, { ok: true, open: true, counts: [1, 2, null] }, { ok: true, open: true, counts: ["1", 0, 0] }, { ok: true, open: true, counts: "100" }]) expect(parseVoteCounts(value, 3), JSON.stringify(value)).toBeNull();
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
    // 세어진 한 표가 내 것이 아니다(내 표는 다른 곳에서 막 들어갔다) — 첫 번째라고 하지 않는다
    expect(say([0, 1, 0], { mine: 1 })).toBe("아직 1명이 참여했습니다. 같은 답을 고른 분은 아직 없습니다.");
    expect(say([3, 1, 3], { mine: 3 })).toBe("아직 7명이 참여했습니다. 나와 같은 답은 3명입니다.");
    // 그 한 명이 나다 — '나와 같은 답은 1명'이라고 하면 다른 사람이 한 명 있다고 읽힌다
    expect(say([3, 1, 3], { mine: 2 })).toBe("아직 7명이 참여했습니다. 같은 답을 고른 분은 아직 없습니다.");
    expect(say([30, 1, 3], { mine: 2, over: true })).toBe("34명이 참여했습니다. 같은 답을 고른 분은 없었습니다.");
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
    // 다른 답을 고른 사람이 한 명이라도 있으면 100%라고 하지 않는다
    expect([percentOf([1, 999, 0], 1), percentOf([0, 999, 0], 1), percentOf([1, 9, 0], 1)]).toEqual(["99%", "100%", "90%"]);
    expect(topOf([1, 2, 3])).toBe(-1);
    expect(topOf([1, 2, 9])).toBe(2);
    expect(topOf([5, 5, 0])).toBe(-1);
    expect(votesAloud([6, 1228, 0], labels)).toBe("비슷해요 6명 1% 미만, 실제보다 높아요 1,228명 99%, 실제보다 낮아요 0명 0%");
    expect(votesAloud([0, 0, 0], labels)).toBe("");
  });
});
