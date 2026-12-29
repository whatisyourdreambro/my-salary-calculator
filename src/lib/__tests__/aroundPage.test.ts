// 쪽 둘레(머리글·메뉴·즐겨찾기·공유·바닥글·404, 2026-12-27)의 약속을 지킨다.
//  - 창은 단추에서 펼쳐지되, 다 펼쳐진 뒤에는 아무것도 자르지 않는다. 글 두 벌이 겹쳐 비치지 않는다(투명도로 나타나지 않는다).
//  - 메뉴는 한 번에 한 묶음만 열리고, 옆으로 밀어 닫을 수 있다. 위아래 스크롤은 방해하지 않는다.
//  - 날아가는 별은 광고를 지나가지 않는다. 공유 알림은 자리를 차지하지 않는다.
//  - 404 의 그림은 한 번만 움직이고, 움직임이 없어도 같은 그림이다.
import { existsSync, readFileSync } from "node:fs";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { siteCss } from "./siteCss";

const place = vi.hoisted(() => ({ pathname: "/calc/samsung-bonus" }));
vi.mock("next/navigation", () => ({ usePathname: () => place.pathname, useRouter: () => ({ push: vi.fn() }) }));
vi.mock("next-themes", () => ({ useTheme: () => ({ resolvedTheme: "light", setTheme: vi.fn() }) }));
vi.mock("@/components/AppLink", () => ({ default: ({ children, ...props }: { children: ReactNode }) => createElement("a", props, children) }));

import NotFound from "@/app/not-found";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import MobileDropdown from "@/components/header/MobileDropdown";
import SavedInMenu from "@/components/header/SavedInMenu";
import { CATEGORY_LOOKS, TOOL_LOOKS } from "@/components/header/categoryLook";
import { navConfig, type DropdownItem } from "@/components/header/navConfig";
import { navConfigEn } from "@/components/header/navConfigEn";
import { openFrom } from "@/components/header/openFrom";
import * as links from "@/config/seasonLinks";
import * as menu from "@/config/seasonMenu.generated";

const read = (file: string) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const css = siteCss;
const rule = (selector: string) => css.split("\n").find((line) => line.trimStart().startsWith(`${selector} {`)) ?? "";

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.useRealTimers(); place.pathname = "/calc/samsung-bonus"; });

describe("단추에서 펼쳐지는 창", () => {
  it("자르는 일은 움직이는 동안(키프레임)에만 있고, 검색과 메뉴가 함께 쓴다", () => {
    expect(css).toMatch(/@keyframes ms-unfold \{ from \{ clip-path: circle\(0 at var\(--ux\) var\(--uy\)\); \} to \{ clip-path: circle\(1[45]\d% at/);
    for (const line of css.split("\n").filter((l) => /^\s*dialog\[data-ms-unfold\]/.test(l))) expect(line, line.slice(0, 80)).not.toMatch(/clip-path/);
    expect(rule("dialog[data-ms-unfold][open]")).toMatch(/animation: ms-unfold \d+ms [^;]*backwards; transition: none;/);
    for (const file of ["src/components/Header.tsx", "src/components/header/HeaderSearch.tsx"]) expect(read(file)).toContain('data-ms-unfold=""');
  });

  it("닫힐 때 창은 동그라미가 다 닫히기 전에 치워진다 — 끝에서 다시 번쩍이지 않게", () => {
    const line = css.split("\n").find((l) => l.includes("animation: ms-refold"))!;
    const refold = Number(/ms-refold (\d+)ms/.exec(line)![1]);
    const display = Number(/display (\d+)ms allow-discrete/.exec(line)![1]);
    expect(display).toBeLessThan(refold);
    expect(refold - display).toBeLessThanOrEqual(30);
  });

  it("누른 단추의 가운데에서 펼친다. 보이지 않는 단추면 화면 오른쪽 위", () => {
    vi.stubGlobal("window", { innerWidth: 390 });
    const set = vi.fn();
    const dialog = { style: { setProperty: set } } as unknown as HTMLElement;
    openFrom(dialog, { getBoundingClientRect: () => ({ left: 300, top: 12, width: 44, height: 44 }) } as unknown as Element);
    expect(set.mock.calls).toEqual([["--x", "322px"], ["--y", "34px"]]);
    set.mockClear();
    openFrom(dialog, { getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0 }) } as unknown as Element);
    openFrom(dialog, null);
    expect(set.mock.calls).toEqual([["--x", "352px"], ["--y", "38px"], ["--x", "352px"], ["--y", "38px"]]);
  });

  it("데스크톱 메뉴는 투명도 없이 단추에서 아래로 펼쳐지고, 그림자가 잘리지 않는다", () => {
    const source = read("src/components/header/DesktopDropdown.tsx");
    expect(source).toContain("overscroll-contain ms-menu");
    expect(source.replace(/^\/\/.*$/gm, "")).not.toMatch(/opacity-|scale-|translate-y-[1-9]/);
    expect(rule(".ms-menu")).toMatch(/clip-path: inset\(-1rem -2\.5rem -3\.5rem/);
    expect(rule(".ms-menu.invisible")).toContain("var(--at)");
  });

  it("한꺼번에 움직이는 줄은 넷까지 — 창·줄·✕ 를 모두 세도 12개를 넘지 않는다", () => {
    expect(rule('dialog[open] [data-ms-cascade="4"] > :nth-child(n+5)')).toContain("animation: none");
    expect(read("src/components/Header.tsx")).toContain('data-ms-cascade="4"');
    expect(rule('[aria-expanded="true"] > .ms-burger > path')).toContain("transition: none");
  });
});

describe("휴대폰 메뉴", () => {
  const category = (name: string) => navConfig.find((item) => item.name === name) as DropdownItem;

  it("맨 위에 찾기와 가장 많이 쓰는 둘, 맨 아래에 언어와 대시보드", () => {
    const html = renderToStaticMarkup(createElement(Header));
    const dialog = html.slice(html.indexOf('<dialog'));
    const at = (text: string) => { const i = dialog.indexOf(text); expect(i, text).toBeGreaterThan(0); return i; };
    const order = [at("회사·계산기·가이드 검색"), at("연봉 계산기"), at("회사 연봉 찾기"), at('data-msy-module="header-nav"'), at("한국어"), at("내 대시보드 열기")];
    expect(order).toEqual([...order].sort((a, b) => a - b));
    // 메뉴를 열기 전에는 묶음 안의 링크를 그리지 않는다(데스크톱 메뉴가 모든 링크를 서버 HTML 에 갖고 있다)
    expect(dialog).not.toContain('href="/calc/kia-bonus"');
    expect(html.slice(0, html.indexOf("<dialog"))).toContain('href="/calc/kia-bonus"');
  });

  it("지금 쪽이 든 묶음 하나만 열려 있다", () => {
    const html = renderToStaticMarkup(createElement(Header));
    const buttons = [...html.slice(html.indexOf("<dialog")).matchAll(/aria-expanded="(true|false)"/g)].map((m) => m[1]);
    expect(buttons).toHaveLength(7);
    expect(buttons.filter((state) => state === "true")).toHaveLength(1);
    place.pathname = "/about";
    const elsewhere = renderToStaticMarkup(createElement(Header));
    expect(elsewhere.slice(elsewhere.indexOf("<dialog"))).not.toContain('aria-expanded="true"');
  });

  it("저절로 열린 긴 묶음은 다섯 줄과 '모두 보기'만 — 손으로 열면 전부", () => {
    const item = category("성과급");
    const props = { item, pathname: "/calc/samsung-bonus", onClose: vi.fn(), open: true, onToggle: vi.fn() };
    const brief = renderToStaticMarkup(createElement(MobileDropdown, { ...props, brief: true }));
    expect([...brief.matchAll(/<a /g)]).toHaveLength(5);
    expect(brief).toContain(`${item.items.length}개 모두 보기`);
    const full = renderToStaticMarkup(createElement(MobileDropdown, props));
    expect([...full.matchAll(/<a /g)]).toHaveLength(item.items.length);
    expect(full).not.toContain("모두 보기</button>");
    // 닫힌 묶음은 hidden — 탭 이동·화면 읽기에서도 빠진다
    expect(renderToStaticMarkup(createElement(MobileDropdown, { ...props, open: false }))).toMatch(/<div id="[^"]+" hidden="">/);
  });

  it("저장한 쪽은 마지막 셋까지, 없으면 그리지 않는다", () => {
    const items = [1, 2, 3, 4].map((n) => ({ path: `/p${n}`, title: `쪽 ${n}`, addedAt: `2026-12-0${n}T00:00:00Z` }));
    const html = renderToStaticMarkup(createElement(SavedInMenu, { items, english: false, dashboard: "/dashboard", onClose: vi.fn() }));
    expect(html).toContain("저장한 쪽 4개");
    expect([...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1])).toEqual(["/dashboard", "/p4", "/p3", "/p2"]);
    expect(renderToStaticMarkup(createElement(SavedInMenu, { items: [], english: false, dashboard: "/dashboard", onClose: vi.fn() }))).toBe("");
  });
});

describe("모든 쪽에 실리는 머리글을 가볍게", () => {
  it("그림은 메뉴를 열 때 받고, 묶음 수와 맞는다 — 도착하기 전에도 자리는 비워 둔다", () => {
    for (const config of [navConfig, navConfigEn]) expect(config.filter((item) => item.type === "dropdown").length).toBeLessThanOrEqual(CATEGORY_LOOKS.length);
    expect(navConfig.filter((item) => item.type === "dropdown")).toHaveLength(CATEGORY_LOOKS.length);
    expect(TOOL_LOOKS).toHaveLength(2);
    for (const file of ["Header.tsx", "header/MobileDropdown.tsx", "header/MenuTile.tsx"]) expect(read(`src/components/${file}`), file).not.toMatch(/^import (?!type).*from "\.[^"]*(?:categoryLook|menuExtras|SavedInMenu)"/m);
    const html = renderToStaticMarkup(createElement(Header));
    expect(html.slice(html.indexOf("<dialog")).match(/<span aria-hidden="true" class="ms-tile"><\/span>/g)).toHaveLength(CATEGORY_LOOKS.length + TOOL_LOOKS.length);
    expect(rule(".ms-tile")).toMatch(/width: 2\.5rem; height: 2\.5rem/);
  });

  it("브라우저에는 지금 철의 메뉴만 — 뽑아 둔 목록이 seasonLinks.ts 와 같다 (다르면 npx tsx scripts/gen-season-key.ts)", () => {
    const plain = (value: unknown) => JSON.parse(JSON.stringify(value));
    expect(plain(menu.headerSeasonItems)).toEqual(plain(links.headerSeasonItems));
    expect(plain(menu.footerSeasonLinks)).toEqual(plain(links.footerSeasonLinks));
    for (const file of ["src/components/Footer.tsx", "src/components/header/navConfig.ts"]) expect(read(file), file).not.toMatch(/^import (?!type).*from "@\/config\/seasonLinks"/m);
  });
});

describe("옆으로 밀어 닫기", () => {
  async function menu({ reduce = false } = {}) {
    vi.useFakeTimers();
    vi.stubGlobal("matchMedia", () => ({ matches: reduce }));
    const { swipeAway, letGo } = await import("@/lib/motion/swipe");
    const on = new Map<string, (event: object) => void>();
    const animations: { onfinish: (() => void) | null; frames: { translate: string[] } }[] = [];
    const dialog = {
      style: { translate: "" }, dataset: {} as Record<string, string>, setPointerCapture: vi.fn(),
      addEventListener: (type: string, run: (event: object) => void) => on.set(type, run),
      removeEventListener: (type: string) => on.delete(type),
      animate: (frames: { translate: string[] }) => { const a = { onfinish: null, frames }; animations.push(a); return a; },
    };
    const close = vi.fn();
    const stop = swipeAway(dialog as unknown as HTMLDialogElement, close);
    const touch = (type: string, x: number, y: number, at: number, extra = {}) => on.get(type)?.({ type, pointerType: "touch", isPrimary: true, pointerId: 1, clientX: x, clientY: y, timeStamp: at, ...extra });
    return { dialog, close, stop, touch, animations, letGo, on };
  }

  it("80px 넘게 밀면 화면 밖으로 마저 나간 뒤 닫힌다", async () => {
    const { dialog, close, touch, animations } = await menu();
    touch("pointerdown", 40, 300, 0);
    touch("pointermove", 90, 304, 60);
    expect(dialog.setPointerCapture).toHaveBeenCalledWith(1);
    expect(dialog.style.translate).toBe("38px 0"); // 손가락 그대로(떨림 12px 은 뺀다)
    touch("pointermove", 180, 306, 200);
    touch("pointerup", 180, 306, 210);
    expect(animations[0].frames.translate).toEqual(["128px 0", "100% 0"]);
    expect(dialog.dataset.msGone).toBe("");
    expect(close).not.toHaveBeenCalled();
    animations[0].onfinish!();
    expect(close).toHaveBeenCalledTimes(1);
    vi.runAllTimers();
    expect([dialog.style.translate, dialog.dataset.msGone]).toEqual(["", undefined]);
  });

  it("조금 밀었다 놓으면 제자리로 돌아오고, 위아래로 밀면 끼어들지 않는다", async () => {
    const { dialog, close, touch, animations } = await menu();
    touch("pointerdown", 40, 300, 0);
    touch("pointermove", 90, 302, 400);
    touch("pointerup", 90, 302, 900);
    expect(animations[0].frames.translate).toEqual(["38px 0", "none"]);
    expect(dialog.style.translate).toBe("");
    touch("pointerdown", 40, 300, 1000);
    touch("pointermove", 60, 380, 1050);
    touch("pointercancel", 60, 380, 1060);
    touch("pointerdown", 40, 300, 2000, { pointerType: "mouse" });
    touch("pointermove", 300, 300, 2050, { pointerType: "mouse" });
    expect(animations).toHaveLength(1);
    expect(dialog.style.translate).toBe("");
    expect(close).not.toHaveBeenCalled();
  });

  it("빠르게 튕기면 짧아도 닫히고, 동작 줄이기면 움직임 없이 닫힌다", async () => {
    const { letGo, close, touch, animations, stop, on } = await menu({ reduce: true });
    expect([letGo(81, 1000), letGo(60, 80), letGo(60, 400), letGo(20, 10)]).toEqual([true, true, false, false]);
    touch("pointerdown", 40, 300, 0);
    touch("pointermove", 200, 300, 200);
    touch("pointerup", 200, 300, 220);
    expect(animations).toHaveLength(0);
    expect(close).toHaveBeenCalledTimes(1);
    stop();
    expect(on.size).toBe(0);
  });
});

describe("날아가는 별", () => {
  function stage(ads: { top: number; bottom: number }[]) {
    const layers: { removed: boolean; children: unknown[] }[] = [];
    const element = () => {
      const el = { style: {} as Record<string, string>, children: [] as unknown[], removed: false, setAttribute: vi.fn(), append: (child: unknown) => { el.children.push(child); }, animate: () => ({ onfinish: null, finished: Promise.resolve() }), remove: () => { el.removed = true; } };
      return el;
    };
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    vi.stubGlobal("document", {
      createElement: element,
      querySelectorAll: () => ads.map((ad) => ({ getBoundingClientRect: () => ({ ...ad, left: 16, right: 374, width: 358, height: ad.bottom - ad.top }) })),
      body: { append: (el: { removed: boolean; children: unknown[] }) => layers.push(el) },
    });
    const flown: { onfinish: (() => void) | null }[] = [];
    const picture = { getBoundingClientRect: () => ({ left: 100, top: 500, right: 116, bottom: 516, width: 16, height: 16 }), cloneNode: () => ({ animate: () => { const a = { onfinish: null }; flown.push(a); return a; } }) } as unknown as Element;
    const button = { getBoundingClientRect: () => ({ left: 330, top: 12, right: 374, bottom: 56, width: 44, height: 44 }) } as unknown as Element;
    return { layers, flown, picture, button };
  }

  it("저장한 곳으로 날아가 앉은 뒤 사라진다", async () => {
    const { layers, flown, picture, button } = stage([{ top: 700, bottom: 980 }]);
    const { fly } = await import("@/lib/motion/burst");
    fly(picture, button);
    expect(layers).toHaveLength(1);
    flown[0].onfinish!();
    expect(layers[0].removed).toBe(true);
  });

  it("가는 길에 광고가 있거나, 갈 곳이 보이지 않으면 날지 않는다", async () => {
    const { layers, picture, button } = stage([{ top: 200, bottom: 480 }]);
    const { fly } = await import("@/lib/motion/burst");
    fly(picture, button);
    fly(picture, { getBoundingClientRect: () => ({ left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }) } as unknown as Element);
    fly(picture, null);
    expect(layers).toHaveLength(0);
  });

  it("코드는 별을 누른 뒤에 받고, 저장된 쪽을 다시 열 때는 별이 튀지 않는다", () => {
    const source = read("src/components/FavoritesButton.tsx");
    expect(source).toContain('if (typeof window !== "undefined") import("@/lib/motion/burst")');
    expect(source).not.toMatch(/^import (?!type).*lib\/motion/m);
    expect(source).toContain('data-ms-enter={justSaved ? "pop" : undefined}');
    expect(read("src/components/Header.tsx").match(/data-favorites-home=""/g)).toHaveLength(2);
  });
});

describe("목록이 미끄러질 때(flip)", () => {
  type Row = { name: string; top: number };
  async function run({ inDialog, ads, rows, next, stagger = 0 }: { inDialog: boolean; ads: { top: number; bottom: number }[]; rows: Row[]; next: Row[]; stagger?: number }) {
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    vi.stubGlobal("innerHeight", 800);
    vi.stubGlobal("window", globalThis);
    vi.stubGlobal("document", { querySelectorAll: () => ads.map((ad) => ({ getBoundingClientRect: () => ({ ...ad, left: 0, right: 390, width: 390, height: ad.bottom - ad.top }) })) });
    const moved: Record<string, { translate: string[]; delay?: number }> = {};
    let now = new Map(rows.map((row) => [row.name, row.top]));
    const els = new Map([...new Set([...rows, ...next].map((row) => row.name))].map((name) => [name, {
      closest: () => null, querySelector: () => null,
      getBoundingClientRect: () => { const top = now.get(name)!; return { top, bottom: top + 60, left: 0, right: 390, width: 390, height: 60 }; },
      animate: (frames: { translate: string[] }, options: { delay?: number }) => { moved[name] = { translate: frames.translate, delay: options.delay }; return {}; },
    }]));
    let shown = rows;
    const list = { closest: () => (inDialog ? {} : null), querySelectorAll: () => shown.map((row) => els.get(row.name)) } as unknown as Element;
    const { flip } = await import("@/lib/motion/flip");
    flip(list, () => { shown = next; now = new Map(next.map((row) => [row.name, row.top])); }, "[data-hit]", undefined, stagger);
    return moved;
  }

  it("열린 창 안에서는 뒤에 가려진 쪽의 광고를 보지 않는다 — 쪽 안에서는 광고 위를 지나가지 않는다", async () => {
    const change = { ads: [{ top: 200, bottom: 480 }], rows: [{ name: "가", top: 100 }], next: [{ name: "가", top: 500 }] };
    expect(await run({ inDialog: true, ...change })).toEqual({ 가: { translate: ["0px -400px", "none"], delay: undefined } });
    expect(await run({ inDialog: false, ...change })).toEqual({});
  });

  it("화면 반보다 멀리서 오는 것은 화면 반 거리에서 출발하고, 새 줄은 차례로 떠오른다", async () => {
    const moved = await run({ inDialog: true, ads: [], rows: [{ name: "가", top: 2_400 }], next: [{ name: "가", top: 100 }, { name: "나", top: 160 }, { name: "다", top: 220 }], stagger: 34 });
    expect(moved.가.translate).toEqual(["0px 400px", "none"]);
    expect([moved.나.delay, moved.다.delay]).toEqual([0, 34]);
  });
});

describe("공유 알림", () => {
  it("말풍선은 자리를 차지하지 않고, 타이머보다 조금 길게 한 번만 돈다", () => {
    expect(rule(".ms-note")).toMatch(/position: absolute; bottom: calc\(100% \+ 0\.5rem\)/);
    const run = Number(/ms-note (\d+)ms/.exec(rule(".ms-note"))![1]);
    const source = read("src/components/ShareButtons.tsx");
    const timer = Number(/setToast\(null\), (\d+)\)/.exec(source)![1]);
    expect(run).toBeGreaterThanOrEqual(timer);
    expect(run - timer).toBeLessThanOrEqual(300);
    // 광고가 바로 위에 있으면 아래로, 아래에도 있으면 단추 줄 위로 — 광고를 가리지 않는다(실측은 쪽마다)
    expect(source).toContain('free(row.top - 80) ? "" : free(row.bottom) ? "below" : "over"');
    for (const ad of [".ad-container", ".google-auto-placed", "ins", "iframe", "[data-affiliate-offer]"]) expect(source).toMatch(new RegExp(`querySelectorAll\\("[^"]*${ad.replace(/[.[\]]/g, "\\$&")}`));
    expect(rule('.ms-note[data-side="below"]')).toContain("bottom: auto");
    // 떠 있는 막대에서만 막대 안에 적는다
    expect(source).toContain('variant === "floating" ? "mt-3 text-sm');
    expect(source).toContain("copied === id ? tick(id) : <ChannelIcon id={id} />");
  });
});

describe("바닥글", () => {
  it("휴대폰에서는 첫 묶음만 열려 있고, 접힌 묶음의 링크도 서버 HTML 에 모두 있다", () => {
    const html = renderToStaticMarkup(createElement(Footer));
    const folds = [...html.matchAll(/<details class="[^"]*footer-accordion[^"]*"( open="")?>/g)].map((m) => Boolean(m[1]));
    expect(folds).toEqual([true, false, false, false, false]);
    for (const href of ["/money-check", "/insights", "/embed", "/salary-db/sk-hynix", "/contact", "/en"]) expect(html.split(`href="${href}"`).length - 1, href).toBe(2); // 접는 칸과 넓은 화면
    expect(html).toContain("위로 가기</button>");
  });
});

describe("없는 쪽(404)", () => {
  const html = renderToStaticMarkup(createElement(NotFound));
  const scene = read("src/components/header/missing.css");

  it("그림은 옮기기·돌리기·투명도만으로 한 번 움직이고 2.5초 안에 끝난다", () => {
    const frames = [...scene.matchAll(/@keyframes [\w-]+ \{(.*)\}\n/g)];
    expect(frames.length).toBeGreaterThanOrEqual(7);
    for (const [, body] of frames) for (const [, prop] of body.matchAll(/([a-z-]+):/g)) expect(["transform", "opacity"]).toContain(prop);
    expect(scene).not.toMatch(/infinite|forwards|both/);
    const ends = [...scene.matchAll(/animation: [\w-]+ (\d+)ms (?:cubic-bezier\([^)]*\)|[\w-]+)(?: (\d+)ms)? backwards/g)].map(([, run, wait]) => Number(run) + Number(wait ?? 0));
    expect(ends.length).toBeGreaterThanOrEqual(8);
    for (const end of ends) expect(end).toBeLessThanOrEqual(2_500);
    // 쪽지·동전·뚜껑이 다 끝난 자리가 원래 자리다: 남는 변형은 접혀 사라진 뚜껑 하나뿐
    expect([...scene.matchAll(/\{ transform: [^}]*?; transform-origin/g)]).toHaveLength(1);
  });

  it("그림은 모든 쪽에 실리는 not-found 에 그리지 않고, 같은 크기의 빈 자리에 나중에 들어온다", () => {
    // 이 파일이 그린 것은 찾지 못한 쪽의 대비로 모든 쪽의 HTML 에 들어간다 — 그림을 빼면 쪽마다 1KB 남짓 줄어든다(2026-12-28 실측)
    expect(html).not.toMatch(/nf-|@keyframes/);
    expect(html).toContain('<div data-missing-scene="" aria-hidden="true" class="mx-auto mb-5 h-44 w-[260px] max-w-full"></div>');
    expect(read("src/components/header/MissingScene.tsx")).toContain('width="260" height="176"');
    expect(read("src/components/header/MissingPageHelp.tsx")).toContain('querySelector("[data-missing-scene]")');
  });

  it("비슷한 쪽이 들어올 자리를 두고, 스크립트가 없으면 그 자리를 감춘다. 채우는 것은 Header 다", () => {
    expect(html).toContain('data-missing-page=""');
    expect(html).toContain("<noscript><style>[data-missing-page],[data-missing-scene]{display:none}</style></noscript>");
    expect(html).toMatch(/data-missing-wait="" aria-hidden="true"/);
    expect(html.match(/<h1\b/g)).toHaveLength(1);
    const header = read("src/components/Header.tsx");
    expect(header).toContain('document.querySelector<HTMLElement>("[data-missing-page]")');
    expect(header).not.toMatch(/^import (?!type).*MissingPageHelp/m); // 404 가 아닌 쪽에는 싣지 않는다
    expect(header).toContain('() => { box.dataset.ready = ""; }'); // 받지 못하면 회색 줄만 치운다
    // 영어 404 도 같은 자리를 둔다
    expect(read("src/app/en/not-found.tsx")).toMatch(/data-missing-page=""[\s\S]*data-missing-wait=""/);
    expect(existsSync("src/components/header/MissingPageHelp.tsx")).toBe(true);
  });
});
