// 움직임 엔진(src/lib/motion)의 한계를 지킨다 (2026-12-26): 광고 이웃·개수·크기·글자 폭·받는 때.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { build } from "esbuild";
import { afterEach, describe, expect, it, vi } from "vitest";
import AnimatedNumber from "@/components/AnimatedNumber";
import Meter, { fill, SplitBar } from "@/components/motion/Meter";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { AD, AD_GAP, EASE, holdsAd, MAX_RUNNING, move, MS, nearAd, RISE, runningCount, SPRING } from "@/lib/motion/core";
import { below } from "@/lib/motion/fold";
import { blend, canRoll, startDigits } from "@/lib/motion/roll";

const read = (file: string) => readFileSync(path.resolve(process.cwd(), file), "utf8").replace(/\r\n/g, "\n");
const engine = readdirSync("src/lib/motion").map((name) => `src/lib/motion/${name}`);

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("말투", () => {
  it("CSS 변수와 엔진의 길이·곡선이 같다", () => {
    const token = (name: string) => new RegExp(`--motion-${name}: ([^;]+);`).exec(read("src/app/globals.css"))?.[1];
    expect(token("ease")).toBe(EASE);
    expect(token("spring")).toBe(SPRING);
    expect(token("enter")).toBe(`${MS.enter}ms`);
    expect(token("grow")).toBe(`${MS.grow}ms`);
    expect(token("open")).toBe(`${MS.open}ms`);
    expect(token("close")).toBe(`${MS.close}ms`);
    expect(token("rise")).toBe(`${RISE}px`);
  });

  it("무엇이든 0.8초 안에 끝난다", () => {
    for (const ms of Object.values(MS)) expect(ms).toBeLessThanOrEqual(800);
  });
});

describe("광고", () => {
  const box = (left: number, top: number, width: number, height: number) => ({ left, top, right: left + width, bottom: top + height });
  const ad = box(16, 1000, 358, 270);

  it("40px 안쪽 이웃은 움직이지 않는다 — 위아래와 옆 모두", () => {
    expect(nearAd(box(16, 860, 358, 120), [ad], AD_GAP)).toBe(true); // 20px 위
    expect(nearAd(box(16, 1290, 358, 80), [ad], AD_GAP)).toBe(true); // 20px 아래
    expect(nearAd(box(390, 1100, 200, 80), [ad], AD_GAP)).toBe(true); // 16px 옆
    expect(nearAd(box(16, 840, 358, 120), [ad], AD_GAP)).toBe(false); // 40px 위
    expect(nearAd(box(416, 1100, 200, 80), [ad], AD_GAP)).toBe(false); // 42px 옆
    expect(AD_GAP - RISE).toBeGreaterThanOrEqual(16); // 올라오는 동안에도 광고에서 16px 넘게 떨어져 있다
  });

  it("우리 광고 자리·제휴 상자·자동광고·iframe 을 모두 광고로 본다", () => {
    for (const part of [".ad-container", "ins.adsbygoogle", ".google-auto-placed", ".adsbygoogle-noablate", "[data-affiliate-offer]", "[data-msy-ad]", ".coupang-banner-wrapper", "iframe"]) expect(AD.split(",")).toContain(part);
    expect(read("src/components/AdPlacement.tsx")).toContain('containerClassName ?? "ad-container"');
    expect(read("src/components/affiliate/CoupangBannerCore.tsx")).toContain("coupang-banner-wrapper");
  });

  it("광고를 품었거나 광고 안에 있으면 고르지 않는다", () => {
    const el = (inside: boolean, around: boolean) => ({ querySelector: () => (inside ? {} : null), closest: () => (around ? {} : null) }) as unknown as Element;
    expect(holdsAd(el(true, false))).toBe(true);
    expect(holdsAd(el(false, true))).toBe(true);
    expect(holdsAd(el(false, false))).toBe(false);
  });

  it("접힌 칸을 열 때 아래에서 따라 움직이는 것은 첫 광고 앞까지다", () => {
    vi.stubGlobal("innerHeight", 800);
    const make = (name: string, top: number, ad = false) => ({ name, id: "", nextElementSibling: null as unknown, parentElement: null as unknown,
      getBoundingClientRect: () => ({ top, height: 60 }), closest: () => null, querySelector: () => (ad ? {} : null) });
    const main = { ...make("main", 0), id: "main-content" };
    const list = [make("열리는 칸", 100), make("다음 질문", 180), make("그다음 질문", 260), make("광고", 340, true), make("광고 뒤", 640)];
    list.forEach((el, i) => { el.nextElementSibling = list[i + 1] ?? null; el.parentElement = main; });
    expect(below(list[0] as unknown as Element).map((el) => (el as unknown as { name: string }).name)).toEqual(["다음 질문", "그다음 질문"]);
    const far = [make("열리는 칸", 700), make("화면 밖", 860)];
    far.forEach((el, i) => { el.nextElementSibling = far[i + 1] ?? null; el.parentElement = main; });
    expect(below(far[0] as unknown as Element)).toEqual([]);
  });
});

describe("한꺼번에 움직이는 개수와 동작 줄이기", () => {
  type Fake = { onfinish: (() => void) | null; oncancel: (() => void) | null };
  const stage = (reduce: boolean) => vi.stubGlobal("matchMedia", () => ({ matches: reduce }));

  it("12개를 넘으면 그대로 두고, 끝나거나 취소되면 자리가 난다", async () => {
    stage(false);
    const core = await import("@/lib/motion/core");
    const made: Fake[] = [];
    const el = { animate: vi.fn(() => { const a: Fake = { onfinish: null, oncancel: null }; made.push(a); return a; }) } as unknown as Element;
    for (let i = 0; i < 20; i++) core.move(el, { opacity: [0, 1] }, 100);
    expect(made).toHaveLength(MAX_RUNNING);
    expect(core.runningCount()).toBe(12);
    made[0].onfinish!();
    made[0].oncancel!(); // 끝난 것을 지워도 두 번 세지 않는다
    made[1].oncancel!();
    expect(core.runningCount()).toBe(10);
    expect(core.move(el, { opacity: [0, 1] }, 100)).not.toBeNull();
  });

  it("동작 줄이기 설정이면 아무것도 움직이지 않는다", async () => {
    stage(true);
    const core = await import("@/lib/motion/core");
    const animate = vi.fn();
    expect(core.move({ animate } as unknown as Element, { opacity: [0, 1] }, 100)).toBeNull();
    expect(animate).not.toHaveBeenCalled();
    expect(move).toBeTypeOf("function");
    expect(runningCount()).toBe(0);
  });
});

describe("구르는 숫자", () => {
  const texts = ["3,571,546", "7억 2,685만원", "1억 200만원", "9,800만원", "상위 33.5%", "25", "월 약 494만원", "0.35%", "-1,234,500원"];

  it("어느 순간에도 글자 수·쉼표·단위 자리가 마지막 글과 같고, 끝은 받은 글 그대로다", () => {
    for (const to of texts) {
      expect(canRoll(to), to).toBe(true);
      for (const from of [null, ...texts]) {
        const start = startDigits(from, to);
        for (let p = 0; p <= 1.0001; p += 0.05) {
          const now = blend(start, to, p);
          expect(now.length, `${from} → ${to} (${p})`).toBe(to.length);
          expect(now.replace(/\d/g, "0"), `${from} → ${to}`).toBe(to.replace(/\d/g, "0"));
        }
        expect(blend(start, to, 1)).toBe(to);
      }
    }
  });

  it("모양이 같으면 앞 값에서, 처음이면 아래에서, 자리 수가 줄면 위에서 시작한다", () => {
    expect(startDigits("3,000,000", "3,571,546")).toBe(3_000_000);
    expect(startDigits("7억 2,685만원", "6억 8,685만원")).toBe(72_685);
    expect(startDigits(null, "3,571,546")).toBe(Math.round(3_571_546 * 0.35));
    expect(startDigits(null, "1,200")).toBe(1_000); // 자리 수를 지키는 가장 작은 수
    expect(startDigits("1억 200만원", "9,800만원", true)).toBe(9_999);
    expect(startDigits("9,800만원", "1억 200만원")).toBe(1_000); // "1억 000만원" 에서 오른다
  });

  it("값은 한 방향으로만 간다", () => {
    const run = Array.from({ length: 21 }, (_, i) => Number(blend(3_000_000, "3,571,546", i / 20).replace(/\D/g, "")));
    expect(run).toEqual([...run].sort((a, b) => a - b));
  });

  it("수가 둘 이상인 글은 굴리지 않는다", () => {
    for (const text of ["8/10", "3,200~4,200만원", "2026년 1억원", "현금 중심", "", "12345678901234567890"]) expect(canRoll(text), text).toBe(false);
  });

  it("AnimatedNumber 의 서버 HTML 은 마지막 글이다", () => {
    expect(renderToStaticMarkup(createElement(AnimatedNumber, { value: 3571545.6, suffix: "원" }))).toBe('<span data-ms-number="">3,571,546원</span>');
    expect(renderToStaticMarkup(createElement(AnimatedNumber, { value: 72_685, format: formatManwonKorean, className: "font-bold" }))).toBe('<span class="font-bold" data-ms-number="">7억 2,685만원</span>');
  });
});

describe("막대", () => {
  it("값은 0~1 로 자르고, 셀 수 없는 값은 빈 막대다", () => {
    const v = (n: number) => (fill(n) as Record<string, string>)["--v"];
    expect([v(0.424), v(1.7), v(-1), v(Number.NaN), v(Number.POSITIVE_INFINITY)]).toEqual(["0.4240", "1.0000", "0.0000", "0.0000", "0.0000"]);
    expect(renderToStaticMarkup(createElement(Meter, { value: 0.5 }))).toBe('<span aria-hidden="true" class="ms-meter "><span class="ms-fill" data-ms-bar="" style="--v:0.5000"></span></span>');
  });

  it("나눈 막대는 몫을 이어 붙이고 화면 읽기 도구에 한 번에 읽어 준다", () => {
    const html = renderToStaticMarkup(createElement(SplitBar, { parts: [{ label: "실수령", value: 86, color: "blue" }, { label: "세금", value: 6, color: "red" }, { label: "4대보험", value: 8, color: "gray" }] }));
    expect(html).toContain('role="img" aria-label="실수령 86%, 세금 6%, 4대보험 8%"');
    expect([...html.matchAll(/--from:([\d.]+);--v:([\d.]+)/g)].map((m) => [m[1], m[2]])).toEqual([["0.0000", "0.8600"], ["0.8600", "0.9200"], ["0.9200", "1.0000"]]);
    expect(renderToStaticMarkup(createElement(SplitBar, { parts: [{ label: "실수령", value: 0, color: "blue" }] }))).toContain("실수령 0%");
  });
});

describe("코드의 한계", () => {
  it("엔진은 옮기기·크기·투명도·자르기·선·배경 자리·색만 움직인다", () => {
    const allowed = new Set(["translate", "scale", "opacity", "clipPath", "strokeDasharray", "strokeDashoffset", "backgroundPosition", "backgroundColor", "backgroundImage", "backgroundRepeat", "color"]);
    for (const file of engine) {
      const source = read(file).replace(/\/\/.*$/gm, "");
      for (const [, frames] of source.matchAll(/(?:\bmove\([^{]*|\.animate\(\s*)\{([^}]*)\}/g)) {
        for (const [, name] of frames.matchAll(/\b([a-z]+(?:[A-Z][a-z]+)*):/g)) {
          if (!/^(?:duration|easing|delay|fill|pseudoElement)$/.test(name)) expect(allowed.has(name), `${file}: ${name}`).toBe(true);
        }
      }
      expect(source, file).not.toMatch(/\b(?:width|height|top|left|margin\w*|padding\w*|fontSize): \[/);
      expect(source, file).not.toMatch(/iterations|Infinity/);
      // 끝난 뒤 모습을 붙들어 두지 않는다
      expect(source, file).not.toMatch(/fill: "(?:both|forwards)"/);
    }
    // 접힌 칸은 브라우저가 여닫는다 — 열린 상태가 움직임을 기다리지 않는다
    expect(read("src/lib/motion/fold.ts")).not.toMatch(/preventDefault|\.open = /);
  });

  it("DOM 과 클래스를 바꾸지 않는다 — body 끝에 붙였다 지우는 진행 줄·불꽃·표 복사 단추·낱말 뜻, 제 상자에 잠시 얹는 움직이는 그림(art)과, 테마를 바꾸는 순간의 style 하나만 예외", () => {
    for (const file of engine) {
      const source = read(file).replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
      expect(source, file).not.toMatch(/classList|innerHTML|insertBefore|replaceWith|\.wrap|appendChild|viewTransitionName|willChange/);
      if (!/(?:art|progress|burst|bubble|copyRow|terms|theme)\.ts$/.test(file)) expect(source, file).not.toMatch(/createElement|\.append\(|className\s*=/);
    }
  });

  it("엔진은 한가할 때 따로 받는다 — 화면 코드가 곧바로 불러오지 않고, framer-motion 을 쓰지 않는다", () => {
    const starter = read("src/components/motion/MotionRuntime.tsx");
    expect(starter).toContain('if (typeof window !== "undefined") import("@/lib/motion/runtime")');
    expect(starter).not.toMatch(/from "@\/lib\/motion/);
    expect(starter).toContain("return null;");
    expect(starter).toContain('whenIdle(start, document.readyState === "complete" ? undefined : "load");');
    expect(read("src/app/layout.tsx").match(/<MotionRuntime \/>/g)).toHaveLength(1);
    const sources = readdirSync("src", { recursive: true, encoding: "utf8" }).filter((f) => /\.tsx?$/.test(f) && !f.includes("__tests__")).map((f) => `src/${f.replace(/\\/g, "/")}`);
    // 화면 코드가 바로 불러와도 되는 것은 빈 자리(engine)와, 쓰는 쪽에서만 싣는 flip·burst·scene·swipe·reading·room 과 flip 을 나중에 받는 glide 뿐이다
    for (const file of sources) if (!file.startsWith("src/lib/motion/")) expect(read(file), file).not.toMatch(/^import (?!type).*from "@\/lib\/motion\/(?!engine"|flip"|burst"|scene"|swipe"|reading"|room"|glide")/m);
    // 따라오는 목차·광고까지의 거리·표 복사는 늦게 받는 조각에서만 부른다
    const users = (name: string) => sources.filter((file) => !file.startsWith("src/lib/motion/") && new RegExp(`^(?:import|export) (?!type).*from "@/lib/motion/${name}"`, "m").test(read(file)));
    expect(users("reading").sort()).toEqual(["src/components/guides/ReadingBar.tsx", "src/components/guides/ReadingSheet.tsx"]);
    expect(users("room")).toEqual(["src/components/ListHits.tsx"]);
    expect(sources.filter((file) => /^(?:import|export) (?!type).*\/ListHits"/m.test(read(file)))).toEqual(["src/lib/listTools.ts"]);
    for (const name of ["copyRow", "terms", "bubble"]) expect(users(name), name).toEqual([]);
    for (const file of sources) expect(read(file), file).not.toMatch(/^(?:import|export) (?!type).*from "(?:@\/lib\/listTools|[^"]*\/Reading(?:Bar|Sheet))"/m);
    // 테마가 번지는 움직임은 테마 단추에 손이 닿을 때 받는다 — 엔진에 싣지 않는다
    expect(sources.filter((file) => read(file).includes("lib/motion/theme"))).toEqual(["src/components/header/ThemeToggle.tsx"]);
    expect(read("src/components/header/ThemeToggle.tsx")).toContain('spread ??= import("@/lib/motion/theme")');
    expect(read("src/lib/motion/runtime.ts")).not.toContain("./theme");
    expect(read("src/lib/motion/glide.ts")).toMatch(/^type Flip = typeof import\("\.\/flip"\)\.flip;$/m);
    // 밀어 닫기는 늦게 받는 메뉴 조각에서만 부른다
    expect(sources.filter((file) => !file.startsWith("src/lib/motion/") && /from "@\/lib\/motion\/swipe"/.test(read(file)))).toEqual(["src/components/header/menuExtras.ts"]);
    for (const file of sources) if (!file.endsWith("menuExtras.ts")) expect(read(file), file).not.toMatch(/^(?:import|export) (?!type).*from "[^"]*menuExtras"/m);
    expect(read("src/lib/motion/engine.ts")).not.toMatch(/^import (?!type)/m);
    for (const file of [...engine, "src/components/motion/MotionRuntime.tsx", "src/components/motion/Meter.tsx", "src/components/AnimatedNumber.tsx"]) expect(read(file), file).not.toMatch(/from "(?:framer-motion|react-countup)"/);
  });

  // 그림을 움직이는 조각(art.ts)은 그림이 있는 쪽에서만 따로 받으므로 아래에서 따로 잰다(2027-01-01)
  const ART = { name: "art-apart", setup: (b: { onResolve: (o: { filter: RegExp }, f: () => { path: string; external: boolean }) => void }) => b.onResolve({ filter: /^\.\/art$/ }, () => ({ path: "./art", external: true })) };
  it("모든 쪽에 더해지는 스크립트는 gzip 6KB 를 넘지 않는다", async () => {
    const result = await build({
      plugins: [ART],
      stdin: { contents: 'export * from "@/components/motion/MotionRuntime"; export { startMotion } from "@/lib/motion/runtime"; export { default } from "@/components/AnimatedNumber";', resolveDir: process.cwd(), loader: "ts" },
      bundle: true, minify: true, write: false, format: "esm", target: "es2022", jsx: "automatic", logLevel: "silent",
      external: ["react", "react-dom", "react/jsx-runtime", "next/*"], loader: { ".css": "empty" }, alias: { "@": path.resolve("src") },
    });
    const bytes = gzipSync(result.outputFiles[0].contents, { level: 9 }).length;
    expect(bytes).toBeGreaterThan(2_000);
    expect(bytes).toBeLessThanOrEqual(6 * 1024);
  });

  it("그림을 움직이는 조각은 누르는 그림이 있는 쪽에서만 따로 받고, 그 크기는 gzip 4KB 를 넘지 않는다", async () => {
    expect(read("src/lib/motion/runtime.ts")).toContain('import("./art").then(');
    const result = await build({
      entryPoints: ["src/lib/motion/art.ts"], bundle: true, minify: true, write: false, format: "esm", target: "es2022", logLevel: "silent",
      external: ["./burst"], alias: { "@": path.resolve("src") },
    });
    const bytes = gzipSync(result.outputFiles[0].contents, { level: 9 }).length;
    expect(bytes).toBeGreaterThan(1_000);
    expect(bytes).toBeLessThanOrEqual(4 * 1024);
  });
});
