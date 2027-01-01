// 투표의 답이 상태마다 무엇을 보이고 무엇이라 읽히는지 (2027-01-02). 진짜 상태(voteClient·voteMemory)에 흉내 낸 서버를 물려 그린다.
// 브라우저에서 눌러 보는 시험은 scripts/qa-votes.mjs.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// 서버 렌더는 늘 처음 상태를 그린다 — live 가 켜지면 브라우저가 들고 있는 상태를 그린다
const { screen } = vi.hoisted(() => ({ screen: { live: false } }));
vi.mock("react", async (original) => {
  const react = await original<typeof import("react")>();
  return { ...react, useSyncExternalStore: ((_, get, server) => (screen.live ? get() : server!())) as typeof react.useSyncExternalStore };
});
vi.mock("@/lib/analytics", () => ({ trackVote: () => {} }));

const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const server = vi.fn<typeof fetch>();
let kit: { html: () => string; vote: import("@/lib/voteClient").Vote };

beforeEach(async () => {
  vi.resetModules();
  const saved = new Map<string, string>();
  vi.stubGlobal("localStorage", { getItem: (key: string) => saved.get(key) ?? null, setItem: (key: string, value: string) => { saved.set(key, value); } });
  vi.stubGlobal("fetch", server);
  server.mockReset();
  const { voteOf } = await import("@/lib/voteClient");
  const { default: PayBallot } = await import("@/components/vote/PayBallot");
  screen.live = true;
  kit = { vote: voteOf("pay.naver", 3), html: () => renderToStaticMarkup(createElement(PayBallot, { poll: "pay.naver", labelledBy: "pay-vote-title" })) };
});
afterEach(() => { screen.live = false; vi.unstubAllGlobals(); });

/** 줄마다: 태그, 눌려 있는지, 화면 읽기 도구가 읽는 이름, 막대의 길이 */
const rows = (html: string) => [...html.matchAll(/<(button|div)(?: type="button")? class="ms-ballot-row"([^>]*)>([\s\S]*?)<\/\1>/g)].map(([, tag, attributes, inside]) => ({
  tag, pressed: /aria-pressed="(\w+)"/.exec(attributes)?.[1], name: text(inside.replace(/<svg[\s\S]*?<\/svg>/g, "")), bar: Number(/--v:([\d.]+)/.exec(inside)![1]), crown: inside.includes("ms-ballot-crown") }));
const status = (html: string) => text(/<p role="status"[^>]*>([\s\S]*?)<\/p>/.exec(html)![1]);
const counted = (counts: number[], open = true) => server.mockResolvedValueOnce(reply({ ok: true, open, counts }));

describe("누르기 전", () => {
  it("답 셋과 '결과만 보기'가 있고 숫자는 하나도 없다. 서버가 그린 것과 처음 화면이 같다", () => {
    const html = kit.html();
    expect(rows(html).map(({ tag, pressed, name, bar }) => [tag, pressed, name, bar])).toEqual([["button", "false", "비슷해요", 0], ["button", "false", "실제보다 높아요", 0], ["button", "false", "실제보다 낮아요", 0]]);
    expect(text(html)).toContain("결과만 보기 이름도 연봉도 묻지 않습니다. 방문자 투표이며 공시 자료가 아닙니다.");
    expect(html).not.toMatch(/\d명/);
    expect(status(html)).toBe("");
    screen.live = false;
    expect(kit.html()).toBe(html);
  });
});

describe("누른 뒤", () => {
  it("보내는 동안 누른 답이 골라져 있고, 결과가 오면 답마다 사람 수와 몫이 이름에 들어가며, 한 번에 읽힌다", async () => {
    let answer!: (response: Response) => void;
    server.mockImplementationOnce(() => new Promise((resolve) => { answer = resolve; }));
    const done = kit.vote.cast(2);
    expect(rows(kit.html()).map(({ pressed }) => pressed)).toEqual(["false", "true", "false"]);
    expect(kit.html()).toContain("ms-ballot-wait");
    answer(reply({ ok: true, open: true, counts: [20, 10, 5] }));
    await done;
    const html = kit.html();
    expect(rows(html)).toEqual([
      { tag: "button", pressed: "false", name: "비슷해요 20명 57%", bar: 0.5714, crown: true },
      { tag: "button", pressed: "true", name: "실제보다 높아요 내가 고른 답 실제는 더 적군요 10명 29%", bar: 0.2857, crown: false },
      { tag: "button", pressed: "false", name: "실제보다 낮아요 5명 14%", bar: 0.1429, crown: false },
    ]);
    expect(status(html)).toBe("35명이 참여했습니다. 나와 같은 답은 10명입니다. 비슷해요 20명 57%, 실제보다 높아요 10명 29%, 실제보다 낮아요 5명 14%");
    expect(html.match(/role="status"|role="alert"|aria-live/g)).toHaveLength(1); // 결과는 한 곳에서만 읽어 준다
    expect(text(html)).toContain("다른 답을 누르면 내 표가 바뀝니다.");
    expect(html).not.toMatch(/ms-ballot-peek|ms-ballot-wait/);
    expect(html).toContain("data-fresh"); // 고른 표시가 먼저, 막대는 조금 뒤에
  });

  it("열 명이 안 되면 몇 %도 왕관도 없고, 적은 대로 말한다", async () => {
    counted([4, 2, 1]);
    await kit.vote.cast(1);
    const html = kit.html();
    expect(text(html)).not.toMatch(/\d%/);
    expect(html).not.toContain("ms-ballot-crown");
    expect(status(html)).toContain("아직 7명이 참여했습니다. 나와 같은 답은 4명입니다.");
  });

  it("첫 사람을 반기고, 결과만 본 사람에게는 비어 있다고 말한다", async () => {
    counted([0, 0, 0]);
    await kit.vote.look();
    expect(text(kit.html())).toContain("아직 아무도 답하지 않았습니다. 첫 번째로 골라 주세요. 답을 누르면 투표에 들어갑니다.");
    expect(rows(kit.html()).map(({ bar }) => bar)).toEqual([0, 0, 0]);
    counted([1, 0, 0]);
    await kit.vote.cast(1);
    expect(status(kit.html())).toBe("첫 번째로 답해 주셨어요. 감사합니다! 비슷해요 1명, 실제보다 높아요 0명, 실제보다 낮아요 0명");
  });

  it("결과만 본 사람의 낭독 구역에는 답마다의 수만 있다 — 문장은 자리가 옮겨 가며 듣는다", async () => {
    counted([20, 10, 5]);
    await kit.vote.look();
    expect(status(kit.html())).toBe("비슷해요 20명 57%, 실제보다 높아요 10명 29%, 실제보다 낮아요 5명 14%");
    expect(kit.html()).toMatch(/<p tabindex="-1" class="ms-ballot-sum">/);
    expect(kit.html()).not.toContain("data-fresh");
  });
});

describe("잘 안 됐을 때와 끝났을 때", () => {
  it("까닭을 바로 읽어 주고, 고른 표시를 되돌리고, 답은 그대로 누를 수 있다", async () => {
    server.mockResolvedValueOnce(reply({ ok: false, error: "UNAVAILABLE" }, 503));
    await kit.vote.cast(1);
    const html = kit.html();
    expect(html).toMatch(/<p role="alert"[^>]*>지금은 투표를 주고받지 못하고 있습니다\./);
    expect(rows(html).every(({ tag, pressed }) => tag === "button" && pressed === "false")).toBe(true);
    expect(html).not.toMatch(/disabled|\d명/);
  });

  it("쪽을 열어 둔 사이에 끝났으면 더 누를 수 없고, 새 표를 받지 않았다고 말한다", async () => {
    server.mockResolvedValueOnce(reply({ ok: false, error: "CLOSED" }, 409));
    counted([20, 10, 5], false);
    await kit.vote.cast(2);
    const html = kit.html();
    expect(rows(html).map(({ tag, pressed }) => [tag, pressed])).toEqual([["div", undefined], ["div", undefined], ["div", undefined]]);
    expect(text(html)).toContain("이 참여했습니다. 1위는 ‘비슷해요’입니다. 투표가 끝나 새 표는 받지 않습니다.");
    expect(status(html)).toMatch(/^투표가 끝나 새 표는 받지 않습니다\. 비슷해요 20명/);
  });
});
