// 한 번 누르는 투표의 약속과 닫는 법 (2027-01-01 운영자 결정: 투표만, 글은 받지 않는다).
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DX_GROUPS, OPI1_MAX_RATE } from "@/app/calc/samsung-bonus/opiData";
import { OPI_2026_ANNOUNCEMENT } from "@/data/opiAnnouncement";
import { isOpiVoteOpen, OPI_ANSWERS, OPI_GROUP_IDS, OPI_VOTE_ENDS, OPI_VOTE_RESULT, opiAnswerOf, type OpiVoteResult } from "@/data/opiVote";
import { companyRepository } from "@/lib/salary-data/CompanyRepository";
import { isPollOpen, isVoterId, parsePoll, parseVote, parseVoteCounts, PAY_ANSWERS } from "@/lib/voteContract";
import { uuidV4 } from "@/lib/uuidV4";

const voter = "21926472-c435-4fe1-87c2-67d735a302bf";
const JANUARY = Date.parse("2027-01-10T12:00:00+09:00");

describe("무엇을 받는가", () => {
  it("정해진 세 칸만 — 글이나 연봉처럼 그 밖의 것이 있으면 받지 않는다", () => {
    const vote = { poll: "opi26.ds", answer: 4, voter };
    expect(parseVote(vote)).toMatchObject({ answer: 4, voter, poll: { id: "opi26.ds", answers: 5 } });
    for (const extra of [{ text: "안녕" }, { salary: 8000 }, { name: "" }, { poll2: 1 }]) expect(parseVote({ ...vote, ...extra })).toBeNull();
    for (const [poll, answer, who] of [
      ["opi26.ds", 0, voter], ["opi26.ds", 6, voter], ["opi26.ds", 2.5, voter], ["opi26.ds", "4", voter], ["pay.naver", 4, voter],
      ["opi26.ds", 4, "someone"], ["opi26.ds", 4, voter.toUpperCase()], ["opi26.ds", 4, voter.replace("-4fe1", "-1fe1")], ["opi26", 4, voter], ["opi26.ds ", 4, voter],
      ["pay.__proto__", 1, voter], ["pay.a:b", 1, voter], ["pay.a;", 1, voter], ["pay.%", 1, voter], [`pay.${"a".repeat(65)}`, 1, voter],
    ] as const) expect(parseVote({ poll, answer, voter: who }), `${poll} ${answer} ${who}`).toBeNull();
    for (const value of [null, [], "opi26.ds", 1, undefined, {}]) expect(parseVote(value)).toBeNull();
  });

  it("브라우저가 만드는 번호는 서버가 받는 모양이다", () => {
    for (let i = 0; i < 20; i++) expect(isVoterId(uuidV4())).toBe(true);
  });

  it("한 사람은 네 사업부 가운데 하나에만 투표한다 — 다른 세 곳의 표는 지운다", () => {
    for (const group of OPI_GROUP_IDS) {
      const { siblings } = parsePoll(`opi26.${group}`)!;
      expect([`opi26.${group}`, ...siblings].sort()).toEqual(OPI_GROUP_IDS.map((id) => `opi26.${id}`).sort());
      expect(siblings).toHaveLength(3); // voteSql.ts dropSiblings 의 물음표 셋
    }
    expect(parsePoll("pay.naver")).toMatchObject({ company: "naver", answers: 3, siblings: [] });
  });

  it("회사 쪽 430여 곳의 id 를 모두 받고, 회사가 아닌 쪽은 받지 않는다", () => {
    for (const { id } of companyRepository.getAll()) expect(parsePoll(`pay.${id}`)?.company, id).toBe(id);
    // /salary-db 바로 아래의 회사 아닌 쪽 — 새로 생기면 voteContract.ts 의 NOT_COMPANIES 에 넣는다
    const pages = readdirSync("src/app/salary-db", { withFileTypes: true }).filter((dir) => dir.isDirectory() && /^[a-z]/.test(dir.name)
      && readdirSync(`src/app/salary-db/${dir.name}`).includes("page.tsx")).map((dir) => dir.name);
    expect(pages.sort()).toEqual(["listed", "ranking"]);
    for (const name of pages) expect(parsePoll(`pay.${name}`)).toBeNull();
    expect(companyRepository.getAll().some(({ id }) => pages.includes(id))).toBe(false);
  });

  it("답은 다섯 가지까지다 — 저장하는 칸이 1~5 만 받는다", () => {
    expect(readFileSync("migrations/0001_private_contact.sql", "utf8")).toContain("attempts INTEGER NOT NULL CHECK (attempts BETWEEN 1 AND 5)");
    expect(Math.max(OPI_ANSWERS.length, PAY_ANSWERS.length)).toBeLessThanOrEqual(5);
  });
});

describe("받은 결과", () => {
  it("약속한 모양일 때만 쓴다 — 아니면 지어낸 0 을 보이지 않는다", () => {
    expect(parseVoteCounts({ ok: true, open: true, counts: [1, 2, 3] }, 3)).toEqual({ open: true, counts: [1, 2, 3] });
    for (const value of [null, {}, { ok: false, error: "UNAVAILABLE" }, { ok: true, counts: [1, 2, 3] }, { ok: true, open: true, counts: [1, 2] },
      { ok: true, open: true, counts: [1, 2, -1] }, { ok: true, open: true, counts: [1, 2, 0.5] }, { ok: true, open: true, counts: "123" }, { ok: true, open: true, counts: [1, 2, null] }])
      expect(parseVoteCounts(value, 3), JSON.stringify(value)).toBeNull();
  });
});

describe("OPI 투표의 답과 닫는 법", () => {
  const result: OpiVoteResult = { date: "2027-01-15", press: "시험 신문", source: "https://example.com/", rates: { ds: 47, mx: 0 } };

  it("답은 0%부터 상한까지 빈틈없이 이어지고, 확정 지급률은 꼭 한 답에 든다", () => {
    expect(OPI_ANSWERS.map(({ from }) => from)).toEqual([0, 1, 20, 40, OPI1_MAX_RATE]);
    expect(Array.from({ length: 51 }, (_, rate) => opiAnswerOf(rate)).filter((answer, i, all) => i && answer < all[i - 1])).toEqual([]);
    expect([0, 1, 19, 20, 39, 40, 47, 49, 50].map(opiAnswerOf)).toEqual([1, 2, 2, 3, 3, 4, 4, 4, 5]);
    // 답에 적힌 말과 from 이 어긋나지 않는다
    for (const { label, from } of OPI_ANSWERS) expect(Number(/^\d+/.exec(label)![0]), label).toBe(from);
  });

  it("사업부 묶음은 계산기의 DX부문 묶음과 같다", () => {
    expect(OPI_GROUP_IDS).toEqual(["ds", ...DX_GROUPS.map(({ id }) => id)]);
  });

  it("상수 하나로 닫히고, 잊어도 2027년 2월에는 닫힌다", () => {
    expect(isOpiVoteOpen(JANUARY, null)).toBe(true);
    expect(isOpiVoteOpen(JANUARY, result)).toBe(false);
    expect(isOpiVoteOpen(Date.parse(OPI_VOTE_ENDS) - 1, null)).toBe(true);
    expect(isOpiVoteOpen(Date.parse(OPI_VOTE_ENDS), null)).toBe(false);
    expect(isPollOpen(parsePoll("pay.naver")!, Date.parse("2028-01-01"))).toBe(true);
  });

  it("지급률이 확정됐다고 적은 날에는 투표도 닫는다 — 둘 중 하나만 채우지 않는다", () => {
    expect(OPI_VOTE_RESULT !== null).toBe(OPI_2026_ANNOUNCEMENT.announced);
    if (!OPI_VOTE_RESULT) return;
    expect(OPI_VOTE_RESULT.date).toBe(OPI_2026_ANNOUNCEMENT.date);
    expect(OPI_VOTE_RESULT.source).toMatch(/^https:\/\//);
    expect(OPI_VOTE_RESULT.press.trim()).not.toBe("");
    expect(Object.keys(OPI_VOTE_RESULT.rates).length).toBeGreaterThan(0);
    for (const rate of Object.values(OPI_VOTE_RESULT.rates)) expect(rate! >= 0 && rate! <= OPI1_MAX_RATE).toBe(true);
  });
});
