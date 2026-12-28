// 장면 엔진(src/lib/motion/scene.ts, 2026-12-27)과 순위 막대·메달·맞대결 막대의 한계를 지킨다.
//  - 서버 HTML 은 끝난 모습이고, 화면 아래에서 다가올 때만 첫 모습으로 둔다. 벌써 보이는 것·광고 옆·동작 줄이기에서는 그대로 둔다.
//  - 한꺼번에 움직이는 조각은 12개까지. 인쇄하거나 쪽을 떠나면 기다리던 것이 끝난 모습으로 돌아온다.
//  - 막대와 메달은 자리를 차지하지 않는다(absolute, 줄 높이보다 작은 원).
import { readdirSync, readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { readCss, siteCss } from "./siteCss";
import { Duel, Medal, PairLines, RankTrack, RowBar, share } from "@/components/motion/RowBar";

const read = (file: string) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const css = siteCss;

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.useRealTimers(); });

type Box = { width: number; height: number };
type Entry = { target: unknown; isIntersecting: boolean; boundingClientRect: Box; intersectionRect: Box };
class FakeObserver {
  static all: FakeObserver[] = [];
  targets = new Set<unknown>();
  constructor(public notify: (entries: Entry[]) => void, public options: { rootMargin?: string; threshold?: number[] }) { FakeObserver.all.push(this); }
  observe(el: unknown) { this.targets.add(el); }
  unobserve(el: unknown) { this.targets.delete(el); }
  disconnect() { this.targets.clear(); }
  /** 지켜보는 것만 알린다 */
  see(...els: unknown[]) { els.forEach((el) => this.part(el, 1, 1)); }
  /** 지켜보던 자리에서 벗어났다 */
  gone(el: unknown) {
    if (this.targets.has(el)) this.notify([{ target: el, isIntersecting: false, boundingClientRect: { width: 0, height: 0 }, intersectionRect: { width: 0, height: 0 } }]);
  }
  /** 너비와 높이의 이만큼이 화면에 있다 */
  part(el: unknown, wide: number, high: number) {
    if (!this.targets.has(el)) return;
    const { width, height } = (el as { getBoundingClientRect(): Box }).getBoundingClientRect();
    this.notify([{ target: el, isIntersecting: true, boundingClientRect: { width, height }, intersectionRect: { width: width * wide, height: height * high } }]);
  }
}

function stage({ reduce = false, ads = [] as { top: number; bottom: number }[] } = {}) {
  FakeObserver.all = [];
  vi.useFakeTimers();
  const listeners = new Map<string, () => void>();
  const adEls = ads.map((ad) => ({ getBoundingClientRect: () => ({ ...ad, left: 0, right: 390, width: 390, height: ad.bottom - ad.top }) }));
  vi.stubGlobal("matchMedia", () => ({ matches: reduce }));
  vi.stubGlobal("IntersectionObserver", FakeObserver);
  vi.stubGlobal("innerHeight", 800);
  vi.stubGlobal("window", globalThis);
  vi.stubGlobal("Text", class {});
  vi.stubGlobal("Element", class { getAnimations() { return []; } });
  vi.stubGlobal("document", { querySelectorAll: () => adEls });
  vi.stubGlobal("addEventListener", (type: string, run: () => void) => listeners.set(type, run));
  vi.stubGlobal("removeEventListener", (type: string) => listeners.delete(type));
  const make = (top: number, pieces = 1, height = 50, state = "") => {
    let finish = () => {};
    const finished = new Promise<void>((done) => { finish = done; });
    const el = {
      state,
      /** 조각이 모두 끝났다 */
      finish,
      getAnimations: () => [{ finished }],
      setAttribute: (_name: string, value: string) => { el.state = value; },
      getAttribute: () => el.state,
      hasAttribute: () => false,
      getBoundingClientRect: () => ({ top, bottom: top + height, left: 0, right: 358, width: 358, height }),
      closest: () => null,
      querySelector: () => null,
      querySelectorAll: (selector: string) => (selector.includes("data-ms-run") ? Array.from({ length: pieces }) : []),
    };
    return el;
  };
  return { make, listeners };
}
const root = (list: unknown[]) => ({ querySelectorAll: () => list }) as unknown as ParentNode;

describe("장면", () => {
  it("다가오면 첫 모습, 절반 넘게 보이면 움직이고, 벌써 보이는 것은 그대로 둔다", async () => {
    const { make } = stage();
    const { watchScenes } = await import("@/lib/motion/scene");
    const [seen, far] = [make(300), make(900)];
    watchScenes(root([seen, far]));
    const [enough, near] = FakeObserver.all;
    expect(near.options.rootMargin).toBe("0px 0px 240px 0px");
    near.see(seen, far);
    expect([seen.state, far.state]).toEqual(["", "wait"]);
    enough.see(seen, far);
    expect([seen.state, far.state]).toEqual(["", "go"]);
    expect(near.targets.size + enough.targets.size).toBe(0); // 한 번만
  });

  it("옆으로 미는 표의 줄은 넓이의 절반이 늘 화면 밖이다 — 높이로 재서 시작한다 (320px 에서 막대가 끝내 나오지 않던 것)", async () => {
    const { make } = stage();
    const { watchScenes } = await import("@/lib/motion/scene");
    const [row, tall] = [make(900, 1, 35), make(1000, 1, 2_000)];
    watchScenes(root([row, tall]));
    const [enough, near] = FakeObserver.all;
    near.see(row, tall);
    enough.part(row, 0.51, 0.4);
    expect(row.state).toBe("wait");
    enough.part(row, 0.51, 0.6);
    expect(row.state).toBe("go");
    // 화면(800px)보다 긴 것은 화면의 절반이 찼을 때
    enough.part(tall, 1, 0.15);
    expect(tall.state).toBe("wait");
    enough.part(tall, 1, 0.21);
    expect(tall.state).toBe("go");
    // 보이는 몫이 열에 하나씩 늘 때마다 알린다 — 한 번 모자랐다고 다시 알리지 않는 일이 없게 끝(1)까지
    expect(enough.options.threshold).toEqual([0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]);
  });

  it("동작 줄이기면 지켜보지도 않는다", async () => {
    const { make } = stage({ reduce: true });
    const { watchScenes } = await import("@/lib/motion/scene");
    const el = make(900);
    watchScenes(root([el]))();
    expect(FakeObserver.all).toHaveLength(0);
    expect(el.state).toBe("");
  });

  it("광고에서 40px 안쪽이면 움직이지 않는다", async () => {
    const { make } = stage({ ads: [{ top: 980, bottom: 1250 }] });
    const { watchScenes } = await import("@/lib/motion/scene");
    const [close, clear] = [make(895), make(880)]; // 아래쪽 끝에서 광고까지 35px · 50px
    watchScenes(root([close, clear]));
    FakeObserver.all[1].see(close, clear);
    expect([close.state, clear.state]).toEqual(["", "wait"]);
  });

  it("큰 장면은 자리를 맡아 두고 잠깐 기다렸다 시작한다. 작은 것은 자리가 모자라면 끝난 모습 그대로다", async () => {
    const { make } = stage();
    const { watchScenes } = await import("@/lib/motion/scene");
    const { runningCount } = await import("@/lib/motion/core");
    const [a, b, c, small] = [make(810, 5), make(850, 5), make(890, 5), make(930, 2)];
    watchScenes(root([a, b, c, small]));
    const [enough, near] = FakeObserver.all;
    near.see(a, b, c, small);
    expect(runningCount()).toBe(15); // 셋이 다섯 자리씩 맡아 두었다 — 엔진은 그동안 새 카드를 움직이지 않는다
    enough.see(a, b, c, small);
    // 맡아 둔 자리끼리는 막지 않는다. 열이 움직이는 동안 셋째는 기다리고, 작은 것은 그대로 보인다
    expect([a, b, c, small].map((el) => el.state)).toEqual(["go", "go", "wait", ""]);
    vi.advanceTimersByTime(300);
    expect(c.state).toBe("wait");
    a.finish();
    await vi.waitFor(() => expect(runningCount()).toBe(10));
    vi.advanceTimersByTime(100);
    expect(c.state).toBe("go");
    expect(runningCount()).toBe(10);
  });

  it("보이지 않은 채 휙 지나간 큰 장면은 맡아 둔 자리를 돌려준다. 아래로 멀어졌다 다시 오면 그때 움직인다", async () => {
    const { make } = stage();
    const { watchScenes } = await import("@/lib/motion/scene");
    const { runningCount } = await import("@/lib/motion/core");
    const big = make(900, 6);
    watchScenes(root([big]));
    const [enough, near] = FakeObserver.all;
    near.gone(big); // 처음 지켜보기 시작할 때 오는 '아직 멀다'는 알림
    expect([big.state, runningCount()]).toEqual(["", 0]);
    near.see(big);
    expect([big.state, runningCount()]).toEqual(["wait", 6]);
    near.gone(big);
    expect([big.state, runningCount(), enough.targets.size]).toEqual(["", 0, 0]);
    near.see(big);
    enough.see(big);
    expect([big.state, runningCount(), near.targets.size]).toEqual(["go", 6, 0]); // 움직인 것은 다시 보지 않는다
  });

  it("끝내 자리가 나지 않으면 끝난 모습으로 두고 맡아 둔 자리를 돌려준다", async () => {
    const { make } = stage();
    const { watchScenes } = await import("@/lib/motion/scene");
    const { hold, runningCount } = await import("@/lib/motion/core");
    hold(10);
    const big = make(900, 6);
    watchScenes(root([big]));
    const [enough, near] = FakeObserver.all;
    near.see(big);
    enough.see(big);
    vi.advanceTimersByTime(700);
    expect(big.state).toBe("wait");
    vi.advanceTimersByTime(300);
    expect([big.state, runningCount()]).toEqual(["", 10]);
  });

  it("엔진이 움직이는 것과 같은 셈이다 — 둘을 합쳐 12개를 넘지 않는다", async () => {
    const { make } = stage();
    const { watchScenes } = await import("@/lib/motion/scene");
    const { hold, runningCount } = await import("@/lib/motion/core");
    hold(11); // 엔진의 카드 열하나
    const [two, one] = [make(900, 2), make(950, 1)];
    watchScenes(root([two, one]));
    const [enough, near] = FakeObserver.all;
    near.see(two, one);
    enough.see(two, one);
    expect([two.state, one.state, runningCount()]).toEqual(["", "go", 12]);
    // 첫 그림부터 움직이는 장면(load)도 끝날 때까지 자리를 차지한다
    const load = make(300, 11, 200, "load");
    hold(-12);
    watchScenes(root([load]));
    expect([load.state, runningCount()]).toEqual(["load", 11]);
    load.finish();
    await vi.waitFor(() => expect(runningCount()).toBe(0));
  });

  it("옆으로 더 있는 표는 막대가 달린 뒤 한 번 40px 밀렸다 돌아온다. 손으로 밀었거나 더 없으면 그대로다", async () => {
    const { make } = stage();
    const { watchScenes } = await import("@/lib/motion/scene");
    const box = (scrollWidth: number, scrollLeft = 0) => {
      const el = Object.assign(make(900), { hasAttribute: () => true, scrollWidth, clientWidth: 358, scrollLeft, moves: [] as number[], scrollTo: ({ left }: { left: number }) => { el.moves.push(left); el.scrollLeft = left; } });
      return el;
    };
    const [more, fits, pushed, grabbed] = [box(700), box(380), box(700, 120), box(700)];
    watchScenes(root([more, fits, pushed, grabbed]));
    const [enough, near] = FakeObserver.all;
    near.see(more, fits, pushed, grabbed);
    enough.see(more, fits, pushed, grabbed);
    vi.advanceTimersByTime(1_250);
    expect([more, fits, pushed, grabbed].map((el) => el.moves)).toEqual([[40], [], [], [40]]);
    grabbed.scrollLeft = 200; // 그사이 손으로 밀었다
    vi.advanceTimersByTime(1_000);
    expect([more.scrollLeft, grabbed.scrollLeft]).toEqual([0, 200]);
  });

  it("인쇄하거나 쪽을 떠나면 기다리던 것이 끝난 모습으로 돌아온다", async () => {
    const { make, listeners } = stage();
    const { watchScenes } = await import("@/lib/motion/scene");
    const [a, b] = [make(900), make(950)];
    const stop = watchScenes(root([a, b]));
    FakeObserver.all[1].see(a);
    listeners.get("beforeprint")!();
    expect(a.state).toBe("");
    FakeObserver.all[1].see(b);
    expect(b.state).toBe("wait");
    stop();
    expect(b.state).toBe("");
    expect(listeners.size).toBe(0);
  });

  it("장면을 단 요소 안에는 광고가 없고, 처음부터 움직이는 장면(load)은 첫 화면에 걸치는 표뿐이다", () => {
    const files = readdirSync("src", { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".tsx") && !f.includes("__tests__")).map((f) => `src/${f.replace(/\\/g, "/")}`);
    const users = files.filter((f) => read(f).includes("data-ms-scene="));
    expect(users.length).toBeGreaterThanOrEqual(10);
    expect(users.filter((f) => read(f).includes('data-ms-scene="load"')).sort()).toEqual([
      // 두 회사를 고른 뒤에 생기는 표 — 높이가 정해진 칸 안에서 자란다(2026-12-28)
      "src/app/company/compare/CompareSelectionClient.tsx",
      "src/app/salary-db/compare/[slug]/page.tsx",
      "src/components/CareerPayTable.tsx",
      "src/components/ComparisonResultContent.tsx",
    ]);
    // 장면을 지켜보는 조각은 장면이 있는 쪽에만 싣는다
    for (const file of ["src/app/salary-db/layout.tsx", "src/app/company/compare/[slug]/page.tsx"]) expect(read(file).match(/<Scenes \/>/g), file).toHaveLength(1);
    expect(read("src/components/motion/Scenes.tsx")).toContain("return null;");
  });
});

describe("막대와 메달", () => {
  const html = (node: React.ReactNode) => renderToStaticMarkup(createElement("div", null, node));

  it("몫은 0~1 로 자르고, 셀 수 없는 값은 빈 막대다", () => {
    expect([share(0.4), share(3), share(-1), share(Number.NaN)]).toEqual([0.4, 1, 0, 0]);
    expect(html(createElement(RowBar, { value: 0.8979 }))).toBe('<div><span class="ms-row-bar" style="--v:0.898"><i data-ms-run=""></i></span></div>');
  });

  it("메달은 1~3위만, 순위 글자는 그대로다", () => {
    expect([1, 2, 3, 4, 100].map((rank) => html(createElement(Medal, { rank })).replace(/<[^>]+>/g, ""))).toEqual(["1", "2", "3", "4", "100"]);
    expect(html(createElement(Medal, { rank: 2 }))).toContain('class="ms-medal ms-medal-2"');
    expect(html(createElement(Medal, { rank: 4 }))).toBe("<div>4</div>");
  });

  it("메달은 숫자 한 글자의 자리만 차지하고, 글자와 바탕의 명암비가 4.5 를 넘고, 기다리는 동안에도 숫자가 보인다", () => {
    // 너비 1.5rem + 양쪽 (0.5ch − 0.75rem) = 1ch, 높이 1.5rem − 0.5rem = 1rem
    expect(css).toContain(".ms-medal { display: inline-block; width: 1.5rem; height: 1.5rem; margin: -0.25rem calc(0.5ch - 0.75rem);");
    expect(css).toContain('[data-ms-scene="wait"] .ms-medal { opacity: 1; scale: 0.4; }');
    expect(css).toContain("@keyframes ms-medal { from { scale: 0.4; } to { scale: none; } }");
    const light = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    const medals = [...css.matchAll(/\n\.ms-medal(?:-[23])? \{[^}]*?background: (#[0-9a-f]{6});[^}]*\}/g)];
    expect(medals).toHaveLength(3);
    for (const [rule, ground] of medals) {
      const ink = /[ ;]color: (#[0-9a-f]{6})/.exec(rule)![1];
      expect((light(ground) + 0.05) / (light(ink) + 0.05), rule.slice(0, 20)).toBeGreaterThan(4.5);
    }
  });

  it("맞대결은 큰 쪽이 가득이고 작은 쪽이 회색, 같으면 둘 다 가득이다", () => {
    expect(html(createElement(Duel, { left: 90, right: 75 }))).toContain('<span style="--v:1"><i data-ms-run="left"></i></span><span class="ms-quiet" style="--v:0.833"><i data-ms-run=""></i></span>');
    expect(html(createElement(Duel, { left: 5, right: 5 }))).not.toContain("ms-quiet");
    expect(html(createElement(PairLines, { own: 80, average: 100 }))).toContain('style="--v:0.8"');
  });

  it("자리 표시는 1위가 오른쪽 끝, 꼴찌가 왼쪽 끝이다", () => {
    const at = (rank: number, total: number) => Number(/--v:([\d.]+)/.exec(html(createElement(RankTrack, { rank, total })))![1]);
    expect([at(1, 422), at(422, 422), at(1, 1)]).toEqual([1, 0, 1]);
    expect(at(50, 422)).toBeCloseTo(0.884, 2);
  });

  it("CSS: 막대는 모두 흐름 밖(absolute)이고, 줄 막대는 글 뒤에 깔린다. 움직임은 translate·scale·opacity 뿐이다", () => {
    const block = ["src/components/motion/rows.css", "src/components/motion/scene.css", "src/app/salary-db/cards.css", "src/app/salary-db/[id]/ladder.css"].map(readCss).join("\n");
    expect(block.length).toBeGreaterThan(1_000);
    for (const name of [".ms-row-bar", ".ms-race", ".ms-duel", ".ms-pair", ".ms-under-bar", ".ms-line-bar", ".ms-edge-bar", ".ms-range"]) {
      expect(block, name).toMatch(new RegExp(`\\n\\${name} \\{ position: absolute;`));
    }
    expect(block).toMatch(/\.ms-row-bar \{ position: absolute; z-index: -1;/);
    expect(block).toMatch(/\.ms-bars \{[^}]*isolation: isolate;/);
    expect(block).not.toMatch(/animation[^;]*(?:both|forwards|infinite)/);
    expect(block).not.toMatch(/transition: (?:all|width|height|left|top)/);
  });
});
