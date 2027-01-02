// 삼성 성과급 계산기의 투표 — 답의 범위가 지급률의 규칙과 맞는지, 상수 하나로 닫히는지 (2027-01-01).
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DX_GROUPS, OPI1_MAX_RATE, OPI_ACTUAL_2025 } from "@/app/calc/samsung-bonus/opiData";
import { OPI_2026_ANNOUNCEMENT } from "@/data/opiAnnouncement";
import { isOpiVoteOpen, OPI_ANSWERS, OPI_GROUPS, OPI_VOTE_ENDS, OPI_VOTE_RESULT, opiAnswerOf, type OpiVoteResult } from "@/data/opiVote";

const RESULT: OpiVoteResult = { date: "2027-01-05", press: "시험신문", source: "https://example.com/opi", rates: { ds: 47, mx: 0 } };

describe("답과 사업부", () => {
  it("0%부터 회사 제도의 상한까지 빈 곳도 겹치는 곳도 없다", () => {
    expect(OPI_ANSWERS[0].from).toBe(0);
    expect(OPI_ANSWERS.at(-1)!.from).toBe(OPI1_MAX_RATE);
    expect(OPI_ANSWERS.map(({ label }) => label)).toEqual(["0%", "1~19%", "20~39%", "40~49%", `${OPI1_MAX_RATE}% (상한)`]);
    for (let rate = 0; rate <= OPI1_MAX_RATE; rate++) {
      const [from, to = from] = OPI_ANSWERS[opiAnswerOf(rate) - 1].label.match(/\d+/g)!.map(Number);
      expect(rate >= from && rate <= to, `${rate}%`).toBe(true);
    }
  });

  it("2025년 실적분의 실제 지급률이 서로 다른 답에 든다", () => {
    const rate = (id: string) => OPI_ACTUAL_2025.rates.find((row) => row.id === id)!.rate;
    expect(["ds-common", "mx", "vd-da-nw-med", "biz-support"].map((id) => opiAnswerOf(rate(id)))).toEqual([4, 5, 2, 3]);
  });

  it("DX부문 묶음은 계산기의 단추와 같은 id·이름이다 — 계산기에서 고른 부문이 투표로 이어진다", () => {
    expect(OPI_GROUPS).toEqual([{ id: "ds", label: "DS부문" }, ...DX_GROUPS.map(({ id, label }) => ({ id, label }))]);
  });

  it("투표에 적힌 2025년 실적분 지급률과 사업부 이름은 계산기의 표(opiData.ts)와 같다", () => {
    const source = readFileSync("src/components/vote/OpiVote.tsx", "utf8");
    const written = [...source.matchAll(/^ {2}"?([a-z-]+)"?: \{ who: "([^"]+)", last: (\d+) \},\r?$/gm)].map(([, id, who, last]) => [id, who, Number(last)]);
    expect(written).toEqual(OPI_GROUPS.map(({ id }) => {
      const { division, rate } = OPI_ACTUAL_2025.rates.find((row) => row.id === (id === "ds" ? "ds-common" : id))!;
      return [id, division.replace(/ \(.+\)$/, ""), rate];
    }));
    expect(OPI_ACTUAL_2025.payDate).toBe("2026-01-30");
  });
});

describe("닫기", () => {
  it("확정 지급률을 채울 때의 모양", () => {
    if (!OPI_VOTE_RESULT) return;
    const { date, press, source, rates } = OPI_VOTE_RESULT as OpiVoteResult;
    expect(date).toMatch(/^2027-0[12]-\d\d$/);
    expect(new Date(date).toISOString().slice(0, 10)).toBe(date);
    expect(press.trim()).not.toBe("");
    expect(source).toMatch(/^https:\/\/\S+$/);
    expect(Object.keys(rates).length).toBeGreaterThan(0);
    for (const [id, rate] of Object.entries(rates)) {
      expect(OPI_GROUPS.map((group) => group.id as string)).toContain(id);
      expect(Number.isInteger(rate) && rate >= 0 && rate <= OPI1_MAX_RATE, `${id} ${rate}`).toBe(true);
    }
  });

  it("홈에 확정 발표를 알린 판에서는 투표도 같은 보도일로 닫혀 있다 — opiAnnouncement.ts 와 opiVote.ts(OPI_VOTE_RESULT) 가운데 하나만 채우지 않는다", () => {
    expect(OPI_VOTE_RESULT !== null).toBe(OPI_2026_ANNOUNCEMENT.announced);
    expect((OPI_VOTE_RESULT as OpiVoteResult | null)?.date ?? null).toBe(OPI_2026_ANNOUNCEMENT.date);
  });

  it("상수를 채우거나 1월이 지나면 닫힌다", () => {
    const january = Date.parse("2027-01-10T12:00:00+09:00"), end = Date.parse(OPI_VOTE_ENDS);
    expect([isOpiVoteOpen(january, null), isOpiVoteOpen(january, RESULT), isOpiVoteOpen(end - 1, null), isOpiVoteOpen(end, null)]).toEqual([true, false, true, false]);
  });
});

describe("화면", () => {
  /** 상수를 바꿔 끼운 화면과 서버. isOpiVoteOpen 은 제 파일의 상수를 읽으므로 함께 바꾼다 */
  async function load(result: OpiVoteResult | null) {
    vi.resetModules();
    vi.doMock("@/data/opiVote", async (original) => {
      const real = await original<typeof import("@/data/opiVote")>();
      return { ...real, OPI_VOTE_RESULT: result, isOpiVoteOpen: (now: number) => real.isOpiVoteOpen(now, result) };
    });
    const { default: OpiVote } = await import("@/components/vote/OpiVote");
    const { handleVotes } = await import("@/lib/server/voteHandler");
    return { html: renderToStaticMarkup(createElement(OpiVote)), handleVotes };
  }
  const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const buttons = (html: string) => html.match(/<button type="button" class="ms-ballot-row"/g)?.length ?? 0;
  const bindings = { FEEDBACK_DB: { prepare: vi.fn(), batch: vi.fn() }, FEEDBACK_RATE_LIMIT_SECRET: "test-only-long-secret-for-votes-1234567890" };
  const post = () => new Request("https://www.moneysalary.com/api/participation/votes", { method: "POST",
    headers: { origin: "https://www.moneysalary.com", "content-type": "application/json", "cf-connecting-ip": "192.0.2.1" },
    body: JSON.stringify({ poll: "opi26.ds", answer: 5, voter: "21926472-c435-4fe1-87c2-67d735a302bf" }) });
  afterEach(() => { vi.doUnmock("@/data/opiVote"); vi.resetModules(); });

  it("열려 있을 때: 연도를 적은 물음, 답 다섯, 결과는 아직 없다", async () => {
    const { html } = await load(null), words = text(html);
    expect(words).toContain("2027년 1월에 받을 OPI, 몇 %로 예상하세요?");
    expect(words).toContain("DS부문의 2025년 실적분은 47%였습니다.");
    expect(words).toContain("특별경영성과급(OPI2)은 빼고 생각해 주세요.");
    expect(words).toContain("방문자 투표이며 회사나 이 사이트의 전망이 아닙니다.");
    expect(words).not.toMatch(/올해|내년|작년|—|\d명/);
    expect(buttons(html)).toBe(5);
    expect(html.match(/class="ms-ballot-row" aria-pressed="false"/g)).toHaveLength(5);
    expect(words).toContain("결과만 보기");
    expect(html).toMatch(/<p role="status" class="sr-only"><\/p>/);
  });

  it("닫혔을 때: 확정 지급률이 제 답 옆에 서고, 더 누를 수 없고, 서버도 새 표를 받지 않는다", async () => {
    const { html, handleVotes } = await load(RESULT), words = text(html);
    expect(words).toContain("DS부문 OPI는 연봉의 47%로 정해졌습니다");
    expect(words).toContain("2026년 실적분이며, 2027년 1월 5일 시험신문 보도 입니다.");
    expect(html).toContain('href="https://example.com/opi" target="_blank" rel="nofollow noopener noreferrer"');
    expect(html).toMatch(/40~49%<b class="ms-ballot-mark">확정 47%<\/b>/);
    expect(words).not.toContain("예상하세요");
    expect(buttons(html)).toBe(0);
    expect(words).toContain("투표 결과 보기");
    const response = await handleVotes(post(), bindings, () => false, Date.parse("2027-01-10T12:00:00+09:00"));
    expect([response.status, await response.json()]).toEqual([409, { ok: false, error: "CLOSED" }]);
    expect(bindings.FEEDBACK_DB.batch).not.toHaveBeenCalled();
  });
});
