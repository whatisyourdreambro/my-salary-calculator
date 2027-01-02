// 가이드·Q&A·용어 목록의 찾기와 고르기 (2026-12-27)
import { readFileSync } from "node:fs";
import { createElement, type AnchorHTMLAttributes } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { siteCss } from "./siteCss";

vi.mock("@/components/AppLink", () => ({ default: ({ prefetch, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { prefetch?: boolean }) => (void prefetch, createElement("a", props)) }));
vi.mock("@/components/AdPlacement", () => ({ HomeTopAd: () => null, InArticleAd: () => null, GuideMidAd: () => null, MultiplexAd: () => null }));
vi.mock("@/components/CoupangBanner", () => ({ default: () => null }));

import GuidesListClient, { TRY_WORDS } from "@/app/guides/GuidesListClient";
import GlossaryCard from "@/app/glossary/GlossaryCard";
import GlossaryExplorer, { type GlossaryIndexItem } from "@/app/glossary/GlossaryExplorer";
import GuideListingCard from "@/components/guides/GuideListingCard";
import ListSearch from "@/components/ListSearch";
import { glossaryData, toGlossarySlug } from "@/data/glossaryData";
import { qnaData } from "@/data/qnaData";
import { filterAndSortGuides } from "@/lib/guideDiscovery";
import { directGuides, sortGuides } from "@/lib/guideFilter";
import { withoutHeldBackGuides } from "@/lib/guideReleaseHoldback";
import { categories, koGuideCards } from "@/lib/guidesData";
import * as tools from "@/lib/listTools";
import { initials } from "@/lib/searchHangul";

const read = (file: string) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const guides = withoutHeldBackGuides(koGuideCards);

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

/** 목록 화면이 고르는 차례 그대로: 그대로 있는 글, 없으면 다시 찾기 */
const find = (query: string) => {
  const direct = directGuides(guides, query);
  if (direct.length || !query.trim()) return direct;
  const fits = tools.findLoose(query, guides.map((g) => [g.title, g.description, ...g.tags]));
  return guides.filter((_, i) => fits[i]);
};

describe("가이드 찾기", () => {
  it("글자를 치는 사이사이에도 빈 화면이 나오지 않는다 — '성과급'·'연말정산'·'퇴직금'", () => {
    const typing: Record<string, string[]> = {
      성과급: ["ㅅ", "서", "성", "성ㄱ", "성고", "성과", "성과ㄱ", "성과그", "성과급"],
      연말정산: ["ㅇ", "여", "연", "연ㅁ", "연마", "연말", "연말ㅈ", "연말저", "연말정", "연말정ㅅ", "연말정사", "연말정산"],
      퇴직금: ["ㅌ", "토", "퇴", "퇴ㅈ", "퇴지", "퇴직", "퇴직ㄱ", "퇴직그", "퇴직금"],
    };
    for (const [word, steps] of Object.entries(typing)) for (const step of steps) expect(find(step).length, `${word}: ${step}`).toBeGreaterThan(0);
  });

  it("첫소리, 한/영 자판을 안 바꾼 글, 띄어쓰기가 다른 말도 찾는다. 없는 말은 없다고 한다", () => {
    expect(find("ㅇㅁㅈㅅ").every((g) => /연말정산/.test(initials(g.title).includes("ㅇㅁㅈㅅ") ? "연말정산" : g.title))).toBe(true);
    expect(find("ㅇㅁㅈㅅ").length).toBeGreaterThan(5);
    expect(find("xhlwlrrma").some((g) => g.title.includes("퇴직금"))).toBe(true);
    expect(find("성과급 세금 계산").length).toBeGreaterThan(0);
    expect(find("MSY_QA_NO_MATCH_20261017")).toEqual([]);
  });

  it("그대로 있는 말의 결과는 종전 규칙과 같다 — 광고 자리가 결과 수에 묶여 있다", () => {
    for (const query of ["", "연봉", "성과급", "2027", "IT", "소득공제", "임대소득"]) {
      expect(sortGuides(directGuides(guides, query)).map((g) => g.slug), query).toEqual(filterAndSortGuides(guides, { query }).map((g) => g.slug));
      expect(sortGuides(directGuides(guides, query, "세금"), "oldest").map((g) => g.slug), query).toEqual(filterAndSortGuides(guides, { query, category: "세금", order: "oldest" }).map((g) => g.slug));
    }
  });

  it("찾은 것이 없을 때 권하는 말은 모두 결과가 있다", () => {
    for (const word of TRY_WORDS) expect(directGuides(guides, word).length, word).toBeGreaterThan(2);
    const qna = qnaData.map((item) => [item.question, item.answer.conclusion, ...item.answer.details].join(" "));
    for (const word of ["퇴직금", "실업급여", "연말정산", "연차"]) expect(qna.filter((text) => text.includes(word)).length, word).toBeGreaterThan(0);
    const terms = glossaryData.map((item) => `${item.title} ${item.summary}`);
    for (const word of ["국민연금", "통상임금", "IRP", "과세표준"]) expect(terms.filter((text) => text.includes(word)).length, word).toBeGreaterThan(0);
  });

  it("서버 HTML 에는 카드 아홉 장과 개수가 있고, 뜨는 목록과 지우기 단추는 없다", () => {
    const html = renderToStaticMarkup(createElement(GuidesListClient, { guides, categories }));
    expect(html).toMatch(/role="status"[^>]*>총 294개</);
    expect(html).toContain('aria-label="가이드 키워드 검색"');
    expect(html).toContain('action="/guides"');
    expect(html).not.toMatch(/검색어 지우기|guide-search-near/);
    expect(html).toContain("294편 중 9편을 보고 있어요");
  });
});

describe("찾기 칸", () => {
  const hits = Array.from({ length: 5 }, (_, i) => ({ href: `/guides/g${i}`, name: `성과급 ${i}`, sub: "설명" }));
  const props = { id: "s", label: "찾기", placeholder: "예: 성과급", value: "성과급", onChange: () => {}, tools, count: "5편", hits, all: "5편 모두 보기", inputClassName: "ms-field" };

  it("친 글이 있으면 개수와 지우기 단추가 있고, 손을 대기 전에는 목록이 뜨지 않는다", () => {
    const html = renderToStaticMarkup(createElement(ListSearch, props));
    expect(html).toContain('aria-label="검색어 지우기"');
    expect(html).toContain("5편");
    expect(html).not.toContain("5편 모두 보기");
  });

  it("뜨는 목록은 흐름 밖이고, 줄 수는 아래 첫 광고까지의 거리로 정한다", async () => {
    const source = read("src/components/ListHits.tsx");
    expect(source).toContain('ms-suggest absolute inset-x-0 top-full');
    expect(source).toContain("roomBelow(box.current) - CLEAR");
    expect(source).toContain("useState({ room: 0, foot: false })"); // 재기 전에는 띄우지 않는다
    const box = (top: number, left = 0, width = 390, height = 100) => ({ getBoundingClientRect: () => ({ top, bottom: top + height, left, right: left + width, width, height }) }) as unknown as Element;
    vi.stubGlobal("document", { querySelectorAll: () => [box(900), box(640), box(300, 500), box(20)] });
    const { roomBelow } = await import("@/lib/motion/room");
    // 옆 칸의 광고와 위의 광고는 보지 않는다
    expect(roomBelow(box(250, 16, 358, 50))).toBe(340);
    vi.stubGlobal("document", { querySelectorAll: () => [] });
    expect(roomBelow(box(250))).toBe(9999);
  });
});

describe("카드", () => {
  const guide = guides.find((g) => g.category === "세금")!;

  it("분류마다 그림이 있고, 글 쪽과 같은 분량을 적고, 찾을 때만 제목에 표시가 들어간다", () => {
    const html = renderToStaticMarkup(createElement(GuideListingCard, { guide }));
    expect(html).toContain('aria-hidden="true" class="ms-cat" style="--c:var(--chart-5)"><span data-art="receipt" aria-hidden="true"');
    expect(html).toContain(`${Math.ceil(guide.contentChars / 1000)}분 분량`);
    expect(html).toContain(`>${guide.title}</h3>`);
    const english = renderToStaticMarkup(createElement(GuideListingCard, { guide: { ...guide, category: "Tax" }, locale: "en" }));
    expect(english).not.toMatch(/분 분량|undefined/);
    for (const { category } of guides) expect(renderToStaticMarkup(createElement(GuideListingCard, { guide: { ...guide, category } })), category).toContain("ms-cat");
  });
});

describe("용어 사전", () => {
  const index: GlossaryIndexItem[] = glossaryData.map((item) => ({ title: item.title, category: item.category, slug: toGlossarySlug(item.title), summary: item.summary, first: /[a-z]/i.test(item.title[0]) ? "A~Z" : initials(item.title)[0] }));
  const picks = glossaryData.slice(0, 2).map((item) => ({ title: item.title, summary: item.summary, content: item.content, slug: toGlossarySlug(item.title) }));
  const html = renderToStaticMarkup(createElement(GlossaryExplorer, { index, picks, cards: glossaryData.map((item) => createElement(GlossaryCard, { key: item.title, item })) }));

  it("첫 글자 단추는 있는 글자만, ㄱ 부터 ㅎ 그리고 영문 차례다", () => {
    const letters = [...html.matchAll(/aria-label="([^"]+) 로 시작하는 용어"/g)].map((m) => m[1]);
    expect(letters).toEqual([...letters].sort((a, b) => (a === "A~Z" ? 1 : b === "A~Z" ? -1 : a.localeCompare(b, "ko"))));
    expect(letters.at(-1)).toBe("A~Z");
    expect(new Set(letters)).toEqual(new Set(index.map((item) => item.first)));
  });

  it("카드의 비유와 알아둘 점은 접혀 있어도 HTML 에 있고, 넘기는 카드는 처음에 겹쳐 그리지 않는다", () => {
    for (const item of glossaryData) {
      const text = html.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
      expect(text, item.title).toContain(item.analogy);
      expect(text, item.title).toContain(item.tip);
    }
    expect(html).not.toContain("ms-dealt");
    expect(html).toContain("다른 용어 보기");
  });

  it("누르기만 해도 글이 늘어나 누르려던 것이 밀리는 일이 없다", () => {
    expect(read("src/app/glossary/GlossaryCard.tsx")).not.toContain("group-hover:line-clamp-none");
  });
});

describe("Q&A", () => {
  const source = read("src/app/qna/QnaPageClient.tsx");

  it("누르면 바로 열린다 — 높이를 천천히 바꾸지 않아 아래 광고가 밀려 다니지 않는다. 한 번에 하나만 열리고, 누른 질문은 그 자리에 있다", () => {
    expect(source).not.toMatch(/transition-\[grid-template-rows\]|transition-all duration-300 overflow-hidden/);
    expect(source).toContain("isActive={openSlug === item.slug}");
    expect(source).toContain('window.scrollBy({ top: button.getBoundingClientRect().top - top, behavior: "instant" })');
    expect(siteCss).toMatch(/\[aria-expanded="true"\] \.ms-qa > :last-child \{ transform: none; \}/);
  });
});

describe("미끄러지기(flip)", () => {
  async function stage(leave: boolean) {
    vi.stubGlobal("window", globalThis);
    vi.stubGlobal("innerHeight", 800);
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    vi.stubGlobal("document", { querySelectorAll: () => [] });
    const moved: Record<string, string> = {};
    const tops: Record<string, [before: number, after: number]> = { 누른것: [100, 100], 바로아래: [300, 1200], 숨어있던것: [0, 500], 멀리있던것: [2000, 2900] };
    let after = false;
    const make = (name: string) => ({
      name,
      getBoundingClientRect: () => { const top = tops[name][after ? 1 : 0]; const height = name === "숨어있던것" && !after ? 0 : 60; return { top, bottom: top + height, left: 0, right: 300, width: 300, height }; },
      closest: () => null, querySelector: () => null,
      animate: (frames: { translate: string[] }) => { moved[name] = frames.translate[0]; return {}; },
    });
    const items = Object.keys(tops).map(make);
    const { flip } = await import("@/lib/motion/flip");
    flip({ querySelectorAll: () => items, closest: () => null } as unknown as Element, () => { after = true; }, ".x", "white", 0, leave);
    return moved;
  }

  it("화면 밖으로 밀려나는 것도 따라가게 할 수 있다. 숨어 있던 것은 구석에서 날아오지 않고 그 자리에서 떠오른다", async () => {
    expect(await stage(true)).toEqual({ 바로아래: "0px -900px", 숨어있던것: "0 10px" });
  });

  it("켜지 않으면 종전 그대로 — 화면에 남는 것만 움직인다", async () => {
    expect(await stage(false)).toEqual({ 숨어있던것: "0 10px" });
  });
});
