// 따라오는 목차(src/lib/motion/reading.ts)와 표 복사(copyRow.ts) — 광고를 덮지 않고, 지금 자리를 바로 알려 준다 (2026-12-27).
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { siteCss } from "./siteCss";
import TableOfContents from "@/components/guides/TableOfContents";
import { minutesLeft } from "@/components/guides/ReadingBar";
import { getGlossaryBySlug } from "@/data/glossaryData";
import { koGuides } from "@/lib/guidesContent";
import { guideTerms, termAt } from "@/lib/guideTerms";
import { placeBubble } from "@/lib/motion/bubble";
import { rowText, tableHtml, tableText } from "@/lib/motion/copyRow";
import type { Reading } from "@/lib/motion/reading";

const read = (file: string) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const css = siteCss;

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.useRealTimers(); });

/** 390×800 화면, 머리글 69px. 제목 셋(쪽 안 자리 1000·2000·3000px)과 글의 끝(4000px), 광고(쪽 안 자리) */
async function stage(ads: readonly [top: number, height: number, left?: number, width?: number][] = [], wide = 390) {
  vi.useFakeTimers();
  let y = 0;
  let clock = 0;
  const box = (top: number, height: number, left = 0, width = 390) => ({ top: top - y, bottom: top - y + height, left, right: left + width, width, height });
  // 글의 칸: 왼쪽에서 40px, 폭 720px
  const at = (top: number, height = 30, left?: number, width?: number) => ({ getBoundingClientRect: () => box(top, height, left, width), parentElement: { getBoundingClientRect: () => box(500, 4000, 40, 720) } }) as unknown as Element;
  const header = { getBoundingClientRect: () => ({ top: 0, bottom: 69, left: 0, right: 390, width: 390, height: 69 }) };
  const boxes = ads.map((ad) => at(ad[0], ad[1], ad[2], ad[3]));
  const listeners = new Map<string, () => void>();
  vi.stubGlobal("window", globalThis);
  vi.stubGlobal("innerHeight", 800);
  vi.stubGlobal("innerWidth", wide);
  vi.stubGlobal("performance", { now: () => clock });
  vi.stubGlobal("requestAnimationFrame", (run: () => void) => { run(); return 0; });
  vi.stubGlobal("cancelAnimationFrame", () => {});
  Object.defineProperty(globalThis, "scrollY", { configurable: true, get: () => y });
  vi.stubGlobal("addEventListener", (type: string, run: () => void) => listeners.set(type, run));
  vi.stubGlobal("removeEventListener", (type: string) => listeners.delete(type));
  vi.stubGlobal("document", { querySelector: () => header, querySelectorAll: (selector: string) => (selector.includes("ad-container") ? boxes : []), addEventListener: () => {}, removeEventListener: () => {} });
  const { followReading, BAR, CLEAR } = await import("@/lib/motion/reading");
  const said: Reading[] = [];
  const shares: number[] = [];
  const stop = followReading([at(1000), at(2000), at(3000)], at(4000), (now) => said.push(now), (share) => shares.push(share));
  const scroll = (to: number, ms = 1000) => { y = to; clock += ms; listeners.get("scroll")!(); };
  return { said, shares, scroll, stop, listeners, BAR, CLEAR, now: () => said[said.length - 1] };
}

describe("따라오는 목차", () => {
  it("첫 제목이 머리글을 지나면 나오고, 글이 끝나면 들어간다. 읽는 줄은 쪽 안 이동이 멈추는 자리(위에서 200px)보다 아래다", async () => {
    const page = await stage();
    expect(page.now()).toEqual({ at: -1, bar: "out", top: 69, done: false, left: 0, width: 0 });
    page.scroll(800); // 첫 제목이 위에서 200px — 목차에서 고르면 여기에 선다
    expect(page.now()).toMatchObject({ at: 0, bar: "out" });
    page.scroll(960);
    expect(page.now()).toMatchObject({ at: 0, bar: "in" });
    page.scroll(1800);
    expect(page.now()).toMatchObject({ at: 1, bar: "in" });
    page.scroll(3750); // 글의 끝이 읽는 줄에 닿았다 — "끝까지 읽었어요"가 보일 동안 남아 있다
    expect(page.now()).toMatchObject({ at: 2, bar: "in", done: true });
    page.scroll(4040);
    expect(page.now()).toMatchObject({ at: 2, bar: "out", done: true });
    expect(page.shares[0]).toBe(0);
    expect(Math.max(...page.shares)).toBeLessThanOrEqual(1);
  });

  it("같은 자리면 다시 말하지 않는다 — 스크롤마다 다시 그리지 않는다", async () => {
    const page = await stage();
    page.scroll(1100);
    const count = page.said.length;
    page.scroll(1200);
    page.scroll(1300);
    expect(page.said).toHaveLength(count);
  });

  it("광고가 다가오면 먼저 비키고, 덮게 될 만큼 갑자기 오면 바로 사라지고, 지나가면 돌아온다", async () => {
    const page = await stage([[1500, 280]]);
    page.scroll(1100);
    vi.advanceTimersByTime(250); // 광고가 화면에 있으면 멈춘 뒤에 나온다
    expect(page.now().bar).toBe("in");
    // 줄의 아래 끝(69+44)에서 40px 안쪽에 광고가 왔다
    page.scroll(1500 - 69 - page.BAR - page.CLEAR + 1);
    expect(page.now().bar).toBe("out");
    page.scroll(1450); // 광고가 줄 자리에 들어왔다
    expect(page.now().bar).toBe("cut");
    page.scroll(1500 + 280 - 69 + page.CLEAR + 3); // 지나갔지만 아직 가깝다 — 멈춰도 나오지 않는다
    vi.advanceTimersByTime(250);
    expect(page.now().bar).toBe("out");
    page.scroll(1500 + 280 - 69 + page.CLEAR + 65); // 넉넉히 지나갔다
    expect(page.now().bar).toBe("out");
    vi.advanceTimersByTime(250); // 멈추면 나온다
    expect(page.now().bar).toBe("in");
  });

  it("두 광고 사이를 지나는 동안 깜박이지 않는다 — 움직이는 중에는 광고가 아주 멀 때만 나온다", async () => {
    const page = await stage([[1500, 280], [2200, 280]]); // 사이 420px
    page.scroll(1100);
    page.said.length = 0;
    for (let y = 1120; y < 2520; y += 20) page.scroll(y, y % 200 ? 33 : 240); // 가끔 멈칫해도
    expect(page.said.filter((now) => now.bar === "in")).toEqual([]);
    // 사이에서 멈추면 나온다
    page.scroll(1950, 33);
    vi.advanceTimersByTime(250);
    expect(page.now().bar).toBe("in");
  });

  it("넓은 화면에서는 글의 폭에만 붙어 옆 칸의 광고를 덮지 않는다. 글 속 광고 앞에서는 똑같이 비킨다", async () => {
    const page = await stage([[1000, 3000, 800, 300], [1500, 280, 40, 720]], 1100);
    page.scroll(1100); // 옆 칸의 광고가 줄과 같은 높이에 있다
    vi.advanceTimersByTime(250);
    expect(page.now()).toMatchObject({ bar: "in", left: 40, width: 720 });
    page.scroll(980, 60); // 2px/ms 로 밀어도 옆 칸의 광고 때문에 비키지는 않는다
    expect(page.now().bar).toBe("in");
    page.scroll(1450);
    expect(page.now().bar).toBe("cut");
    // 좁은 화면이면 줄이 화면을 다 쓰니 비킨다
    const phone = await stage([[1000, 3000, 800, 300]], 1000);
    phone.scroll(1100);
    expect(phone.now()).toMatchObject({ bar: "cut", left: 0, width: 0 });
  });

  it("빠르게 밀수록 더 일찍 비킨다", async () => {
    const page = await stage([[1500, 280]]);
    page.scroll(1000);
    page.scroll(1200, 100); // 2px/ms — 광고는 아직 187px 아래
    expect(page.now().bar).toBe("out");
    // 멈추면 다시 보고 돌아온다
    vi.advanceTimersByTime(250);
    expect(page.now().bar).toBe("in");
  });

  it("떠날 때 듣던 것을 모두 놓는다", async () => {
    const page = await stage();
    page.stop();
    expect(page.listeners.size).toBe(0);
  });

  it("줄은 본문 밖(body 끝)에 있고 위에 붙는다 — 아래쪽 고정 광고 자리에는 아무것도 두지 않는다", () => {
    const bar = read("src/components/guides/ReadingBar.tsx");
    expect(bar).toContain("document.body,");
    expect(css).toMatch(/\.ms-reading \{ position: fixed; inset: calc\(var\(--header-line, 69px\)\) 0 auto; z-index: 40; height: 44px;/);
    // 겹치게 된 순간에는 움직임 없이 사라진다
    expect(css).toMatch(/\.ms-reading\[data-bar="cut"\], \.ms-reading\[data-bar="cut"\] > button \{ visibility: hidden; transition: none; \}/);
    expect(css).toContain("@media (min-width: 1280px) { .ms-reading { display: none; } }");
  });

  it("남은 시간은 짧게 말한다", () => {
    expect(minutesLeft(6, 0)).toBe("약 6분 남음");
    expect(minutesLeft(6, 0.5)).toBe("약 3분 남음");
    expect(minutesLeft(1, 0.9)).toBe("약 1분 남음");
    expect(minutesLeft(6, 0.97)).toBe("거의 다 읽었어요");
  });

  it("목차는 스크립트 없이도 쓰는 링크 목록이고, 표가 있는 구역에 '표'라고 적는다", () => {
    const html = renderToStaticMarkup(createElement(TableOfContents, { headings: [{ id: "a", text: "가" }, { id: "나 다", text: "나 다", table: true }] }));
    expect(html).toContain('href="#a"');
    expect(html).toContain(`href="#${encodeURIComponent("나 다")}"`);
    expect(html.match(/<small>표<\/small>/g)).toHaveLength(1);
    expect(html).not.toContain("class=\"flex"); // 목차가 둘이라 겉모습은 CSS 에 둔다
    expect(renderToStaticMarkup(createElement(TableOfContents, { headings: [] }))).toBe("");
  });
});

describe("글에 나온 어려운 말", () => {
  it("용어 사전에 있는 말만, 처음 나온 차례로 여섯까지. 제목·표·링크 속의 말과 낱말 가운데는 세지 않는다", () => {
    const words = (html: string) => guideTerms(html).map((term) => term.word);
    expect(words("<p>원천징수한 뒤 과세표준에 세율을</p>")).toEqual(["원천징수", "과세표준"]);
    expect(words('<h2>과세표준</h2><table><tr><td>과세표준</td></tr></table><p><a href="/x">과세표준</a></p>')).toEqual([]);
    expect(words("<p>개인형IRP 와 비과세표준</p>")).toEqual([]);
    expect(termAt("비과세표준과 과세표준", "과세표준")).toBe(7);
    for (const guide of koGuides) expect(guideTerms(guide.content).length, guide.slug).toBeLessThanOrEqual(6);
  });

  it("모든 말의 뜻과 주소가 용어 사전에 있다", () => {
    const all = guideTerms(koGuides.map((guide) => guide.content).join("")).concat(...koGuides.map((guide) => guideTerms(guide.content)));
    expect(new Set(all.map((term) => term.word)).size).toBeGreaterThan(20);
    for (const term of all) expect(getGlossaryBySlug(term.slug)?.summary, term.word).toBe(term.meaning);
  });

  it("글에 태그를 넣지 않고 점선만 긋는다", () => {
    expect(read("src/lib/motion/terms.ts")).toContain('CSS.highlights.set("ms-term"');
    expect(css).toMatch(/::highlight\(ms-term\) \{ text-decoration: underline dotted/);
    expect(css).toMatch(/\.ms-term \{ position: absolute;/);
  });
});

describe("표 복사", () => {
  it("줄은 말로, 표는 칸으로 담는다", () => {
    expect(rowText(["직급", "평균 연봉", "세후 월급"], ["과장", "9,146만원", "603만원"])).toBe("과장: 평균 연봉 9,146만원 · 세후 월급 603만원");
    expect(rowText([], ["과장", "9,146만원"])).toBe("과장: 9,146만원");
    expect(rowText(["직급", "평균", "세후"], ["과장", "", "603만원"])).toBe("과장: 세후 603만원");
    expect(rowText(["직급"], ["과장"])).toBe("과장");
    expect(tableText([["직급", "세후"], ["과장", "603만원"]])).toBe("직급\t세후\n과장\t603만원");
    expect(tableHtml([["<b>", "a"], ["1 & 2", "3"]], "출처: 머니샐러리")).toBe('<table border="1"><tr><th>&lt;b&gt;</th><th>a</th></tr><tr><td>1 &amp; 2</td><td>3</td></tr></table><p>출처: 머니샐러리</p>');
  });

  it("단추는 줄 위, 머리글에 가리거나 광고가 가까우면 줄 아래, 둘 다 안 되면 띄우지 않는다", () => {
    vi.stubGlobal("innerWidth", 390);
    const rect = (top: number, height: number, left = 16, width = 358) => ({ top, bottom: top + height, left, right: left + width, width, height }) as DOMRect;
    const size = { width: 190, height: 44 };
    const box = rect(100, 600);
    expect(placeBubble(rect(400, 40), box, size, 200, 69, [])).toEqual({ left: 105, top: 350 });
    expect(placeBubble(rect(100, 40), box, size, 200, 69, [])).toEqual({ left: 105, top: 146 });
    expect(placeBubble(rect(400, 40), box, size, 200, 69, [rect(100, 230)])).toEqual({ left: 105, top: 446 });
    expect(placeBubble(rect(400, 40), box, size, 200, 69, [rect(100, 230), rect(500, 250)])).toBeNull();
    // 화면과 표의 양 끝을 넘지 않는다
    expect(placeBubble(rect(400, 40), box, size, 20, 69, [])!.left).toBe(16);
    expect(placeBubble(rect(400, 40), box, size, 380, 69, [])!.left).toBe(184);
  });

  it("표를 누를 때만 받는다", () => {
    const tools = read("src/components/TableTools.tsx");
    expect(tools).toContain('if (typeof window !== "undefined") import("@/lib/motion/copyRow")');
    expect(tools).toContain("return null;");
    expect(css).toMatch(/\.ms-copy \{ position: absolute;/);
  });
});
