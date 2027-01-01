// 투표 상자의 모습과 자리 — 서버 HTML, 화면 읽기 도구가 읽는 이름, 마지막 광고 아래, 닫힌 뒤.
// 진짜로 누르는 시험은 scripts/lib/qa-votes.mjs 가 광고 없는 시험 빌드에서 한다(QA_VOTES_MODE=1, scripts/qa-calculator-experience.mjs).
import { createElement, type ComponentType, type ReactElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import postcss, { type AtRule, type Rule } from "postcss";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OPI_ACTUAL_2025 } from "@/app/calc/samsung-bonus/opiData";
import CompanyVote from "@/components/vote/CompanyVote";
import OpiVote from "@/components/vote/OpiVote";
import { OPI_ANSWERS, OPI_GROUP_IDS, type OpiVoteResult } from "@/data/opiVote";
import type { VoteState } from "@/lib/voteClient";
import { PAY_ANSWERS } from "@/lib/voteContract";

const box = vi.hoisted(() => ({ state: null as VoteState | null, path: "/calc/samsung-bonus" }));
// 서버 렌더는 늘 처음 상태를 그린다 — 결과와 오류의 모습은 상태를 바꿔 끼워 본다
vi.mock("react", async (original) => {
  const react = await original<typeof import("react")>();
  return { ...react, useSyncExternalStore: ((subscribe, get, server) => react.useSyncExternalStore(subscribe, get, box.state ? () => box.state as never : server)) as typeof react.useSyncExternalStore };
});
vi.mock("next/navigation", () => ({ usePathname: () => box.path }));
vi.mock("@/components/AppLink", () => ({ default: ({ children, ...props }: { children?: ReactNode }) => createElement("a", props, children) }));

const draw = (state: Partial<VoteState> | null, node: ReactElement = createElement(CompanyVote, { id: "naver", name: "네이버", entry: "6,500만원", senior: "1억 2,000만원" })) => {
  box.state = state && { mine: 0, waiting: 0, counts: null, closed: false, fresh: false, ...state };
  const html = renderToStaticMarkup(node);
  box.state = null;
  return html;
};
const text = (html: string) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const rows = (html: string) => [...html.matchAll(/<(button|div) class="ms-vote-row"([^>]*)>([\s\S]*?)<\/\1>/g)].map(([, tag, attributes, inside]) => ({ tag, attributes, name: text(inside.replace(/<span aria-hidden="true"[\s\S]*?<\/span>/, "")), bar: /--v:([\d.]+)/.exec(inside)?.[1] }));
const status = (html: string) => text(/<p role="status"[^>]*>([\s\S]*?)<\/p>/.exec(html)![1]);
afterEach(() => { box.state = null; box.path = "/calc/samsung-bonus"; });

describe("서버 HTML — 누르기 전", () => {
  it("묻는 말과 답이 모두 글로 있고, 숫자는 하나도 지어내지 않는다", () => {
    const html = draw(null);
    expect(html).toMatch(/^<aside data-vote="pay\.naver" aria-labelledby="company-vote-title"/);
    expect(html).toContain('<h2 id="company-vote-title">이 연봉, 실제와 비슷한가요?</h2>');
    expect(rows(html).map(({ tag, name }) => [tag, name])).toEqual(PAY_ANSWERS.map((label) => ["button", label]));
    expect(rows(html).every(({ attributes, bar }) => attributes.includes('type="button"') && attributes.includes('aria-pressed="false"') && bar === "0")).toBe(true);
    expect(html).not.toMatch(/\d+명/);
    expect(text(html)).toContain("신입 6,500만원, 시니어(6~10년차) 1억 2,000만원");
    expect(html).toContain(">결과만 보기</button>");
  });

  it("네 사업부의 지난해 지급률은 계산기의 표(opiData.ts)와 같다", () => {
    const source = readFileSync("src/components/vote/OpiVote.tsx", "utf8");
    const before = Object.fromEntries([...source.matchAll(/^ {2}"?([a-z-]+)"?: \{ short: .* before: (\d+) \},$/gm)].map(([, id, rate]) => [id, Number(rate)]));
    expect(before).toEqual(Object.fromEntries(OPI_GROUP_IDS.map((id) => [id, OPI_ACTUAL_2025.rates.find((row) => row.id === (id === "ds" ? "ds-common" : id))!.rate])));
    expect(OPI_ACTUAL_2025.payDate).toBe("2026-01-30");
  });

  it("OPI 투표는 DS부문부터 묻는다", () => {
    const html = draw(null, createElement(OpiVote, {}));
    expect(rows(html).map(({ name }) => name)).toEqual(OPI_ANSWERS.map(({ label }) => label));
    expect(text(html)).toContain("2026년 실적분 OPI, 몇 %로 예상하세요?");
    expect(text(html)).toContain("2025년 실적분은 47%였습니다(2026년 1월 30일 지급)");
    expect(html).toMatch(/<div role="group" aria-label="내 사업부"[^>]*><button type="button" aria-pressed="true">DS부문<\/button>/);
    expect(text(html)).not.toMatch(/올해|내년|작년|!/);
  });
});

describe("누른 뒤", () => {
  it("내 답이 표시되고, 답마다 사람 수와 몫이 이름에 들어간다", () => {
    const html = draw({ counts: [20, 10, 5], mine: 2, fresh: true });
    expect(rows(html).map(({ name }) => name)).toEqual(["비슷해요 20명 57%", "실제보다 높아요 10명 29%", "실제보다 낮아요 5명 14%"]);
    expect(rows(html).map(({ attributes }) => attributes.includes('aria-pressed="true"'))).toEqual([false, true, false]);
    expect(rows(html).map(({ bar }) => bar)).toEqual(["0.5714", "0.2857", "0.1429"]);
    expect(status(html)).toBe("실제로는 더 적군요. 알려 주셔서 고맙습니다. 지금까지 35명이 참여했습니다. 가장 많은 답은 ‘비슷해요’(20명)입니다.");
    expect(html.match(/role="status"|aria-live/g)).toHaveLength(1); // 결과는 한 번만 읽어 준다
    expect(html).not.toContain("결과만 보기");
  });

  it("열 명이 안 되면 몫을 적지 않는다", () => {
    const html = draw({ counts: [4, 2, 1], mine: 1, fresh: true });
    expect(text(html)).not.toMatch(/\d%/);
    expect(status(html)).toContain("아직 7명이 참여했습니다.");
  });

  it("첫 사람을 반긴다", () => {
    expect(status(draw({ counts: [1, 0, 0], mine: 1, fresh: true }))).toContain("첫 번째로 참여했습니다.");
    expect(status(draw({ counts: [0, 0, 0] }))).toContain("첫 번째로 골라 보세요.");
  });

  it("보내는 동안과 잘 안 됐을 때를 알리고, 답은 그대로 누를 수 있다", () => {
    expect(rows(draw({ waiting: 1 }))[0].attributes).toContain('aria-busy="true"');
    const html = draw({ problem: "down" });
    expect(html).toContain('<p role="status" data-problem="">지금은 투표를 주고받지 못하고 있습니다.');
    expect(rows(html).every(({ tag, attributes }) => tag === "button" && !attributes.includes("disabled"))).toBe(true);
  });
});

describe("닫힌 OPI 투표", () => {
  const result: OpiVoteResult = { date: "2027-01-15", press: "시험신문", source: "https://example.com/opi", rates: { ds: 47 } };
  const closed = (state: Partial<VoteState> | null, rates = result.rates) => draw(state, createElement(OpiVote, { result: { ...result, rates } }));

  it("확정 지급률과 그 답을 투표 결과 옆에 적고, 답은 더 누를 수 없다", () => {
    const html = closed({ counts: [1, 2, 3, 30, 4], mine: 5 });
    expect(text(html)).toContain("확정 지급률은 연봉의 47%입니다.");
    expect(html).toContain('<a href="https://example.com/opi" target="_blank" rel="nofollow noopener noreferrer">시험신문 2027년 1월 15일 보도</a>');
    expect(rows(html).map(({ tag, name }) => [tag, name])).toEqual([["div", "0% 1명 3%"], ["div", "1~19% 2명 5%"], ["div", "20~39% 3명 8%"], ["div", "40~49% 확정 30명 75%"], ["div", "50% (상한) 4명 10% 내가 고른 답"]]);
    expect(status(html)).toBe("투표가 끝났습니다. 모두 40명이 참여했습니다. 가장 많은 답은 ‘40~49%’(30명)입니다.");
  });

  it("아직 누르지 않았으면 결과를 볼 단추만 있다", () => {
    const html = closed(null);
    expect(html).toContain(">지금 결과 보기</button>");
    expect(html).not.toMatch(/\d+명/);
  });

  it("보도에 없는 사업부는 없다고 말한다", () => {
    expect(text(closed(null, { mx: 0 }))).toContain("확정 지급률은 보도되지 않았습니다.");
  });
});

describe("자리 — 마지막 광고 아래", () => {
  const read = (file: string) => readFileSync(file, "utf8").replace(/\r\n/g, "\n").replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/^\s*(?:\/\/|\/?\*).*$/gm, "");

  it("삼성전자 계산기: 모든 광고 뒤, 긴 글 바로 앞이고 다른 계산기에는 없다", async () => {
    const { default: CalcArticle, CALC_ASKS, CALC_ARTICLES } = await import("@/components/CalcArticle");
    expect(Object.keys(CALC_ASKS)).toEqual(["/calc/samsung-bonus"]);
    expect(Object.keys(CALC_ARTICLES)).toEqual(expect.arrayContaining(Object.keys(CALC_ASKS)));
    expect(read("src/components/CalcArticle.tsx")).toContain("return Article ? <>{Ask && <Ask />}<Article /></> : null;");
    const layout = read("src/app/calc/layout.tsx");
    for (const ad of ["<InArticleAd />", "<CoupangBanner", "<HomeTopAd />"]) expect(layout.lastIndexOf(ad), ad).toBeGreaterThan(-1);
    expect(layout.indexOf("<CalcArticle />")).toBeGreaterThan(Math.max(...["<InArticleAd />", "<CoupangBanner", "<HomeTopAd />"].map((ad) => layout.lastIndexOf(ad))));
    for (const file of ["page.tsx", "Client.tsx"]) expect(read(`src/app/calc/samsung-bonus/${file}`)).not.toMatch(/components\/vote/);
    box.path = "/calc/kia-bonus";
    expect(renderToStaticMarkup(createElement(CalcArticle))).toBe("");
  });

  it("회사 쪽: 광고 묶음 뒤의 {below} 안에서 비교 블록 바로 앞이고, 상장사·비교 쪽에는 없다", async () => {
    const { default: CompanyBelowAdsBlocks } = await import("@/components/CompanyBelowAdsBlocks");
    const Vote = CompanyVote as ComponentType<never> as typeof CompanyVote;
    const at = (path: string) => renderToStaticMarkup(createElement(CompanyBelowAdsBlocks, { path, Vote }));
    for (const id of ["samsung-electronics", "sk-hynix", "naver", "nhis"]) {
      const html = at(`/salary-db/${id}`);
      expect(html, id).toContain(`data-vote="pay.${id}"`);
      expect(html.indexOf("data-vote="), id).toBeLessThan(html.indexOf('data-msy-module="company-after-ads"'));
      expect(html.indexOf("data-vote="), id).toBeGreaterThan(html.indexOf('data-msy-module="job-related"'));
      expect(html, id).not.toMatch(/ms-vote-far|NaN|undefined/);
    }
    for (const path of ["/salary-db/listed/005930", "/salary-db/compare/samsung-electronics-vs-sk-hynix", "/salary-db/ranking", "/salary-db/no-such-company"]) expect(at(path), path).not.toContain("data-vote");
    expect(read("src/app/salary-db/@below/[id]/page.tsx")).toContain("Vote={CompanyVote}");
    const layout = read("src/app/salary-db/layout.tsx");
    expect(layout.lastIndexOf("{below}")).toBeGreaterThan(layout.lastIndexOf("<PageFooterAds"));
  }, 60_000);

  it("바로 위가 광고인 자리에서는 120px 넘게 띄운다", async () => {
    const css = postcss.parse(readFileSync("src/components/vote/vote.css", "utf8"));
    let gap = 0;
    css.walkRules(".ms-vote-far", (rule) => rule.walkDecls("margin-top", ({ value }) => { gap = parseFloat(value) * 16; }));
    expect(gap).toBeGreaterThanOrEqual(120);
    expect(draw(null, createElement(OpiVote, {}))).toContain("ms-vote-far");
    // 회사 쪽에서 그 자리 위에 아무 블록도 없는 회사
    const { default: CompanyBelowAdsBlocks } = await import("@/components/CompanyBelowAdsBlocks");
    const { companyRepository } = await import("@/lib/salary-data/CompanyRepository");
    for (const { id } of companyRepository.getAll()) {
      const html = renderToStaticMarkup(createElement(CompanyBelowAdsBlocks, { path: `/salary-db/${id}`, Vote: CompanyVote }));
      expect(html.startsWith("<aside data-vote="), id).toBe(html.includes("ms-vote-far"));
      expect(html.split("data-vote=").length, id).toBe(2);
    }
  }, 120_000);
});

describe("움직임", () => {
  it("투명도·위치·크기·색만 움직이고, 답 단추는 44px 보다 크며, 글은 처음부터 보인다", () => {
    const css = postcss.parse(readFileSync("src/components/vote/vote.css", "utf8"));
    const allowed = new Set(["transform", "translate", "scale", "opacity"]);
    css.walkAtRules("keyframes", (frames: AtRule) => frames.walkDecls(({ prop }) => { expect(allowed.has(prop), `${frames.params}: ${prop}`).toBe(true); }));
    css.walkDecls("transition", ({ value }) => { for (const part of value.split(/,(?![^(]*\))/)) expect(part.trim()).toMatch(/^(?:transform|background-color|border-color|color|box-shadow) /); });
    css.walkDecls("animation", ({ value }) => { expect(value).toMatch(/\bbackwards\b/); expect(value).not.toMatch(/\b(?:forwards|both)\b/); });
    const heights = new Map<string, number>();
    css.walkRules((rule: Rule) => { rule.walkDecls("min-height", ({ value }) => { if (rule.parent?.type === "root") heights.set(rule.selector, parseFloat(value) * 16); }); });
    for (const name of [".ms-vote-row", ".ms-vote-groups > button", ".ms-vote-foot > button"]) expect(heights.get(name), name).toBeGreaterThanOrEqual(44);
    css.walkDecls("opacity", (declaration) => { expect((declaration.parent!.parent as AtRule).name).toBe("keyframes"); });
  });
});
