// 스타일 파일을 나눈 약속을 지킨다 (2026-12-28).
//
// globals.css 는 모든 쪽이 첫 그림을 그리기 전에 기다리는 파일이다. 화면 개편으로 38KB 에서 51KB 까지 늘었던 것을 38KB 대로 되돌렸다:
// 한 조각만 쓰는 모양은 그 조각 옆의 *.css 로(조각이 import 한다), 누른 뒤에야 나타나는 것은 late.css 로(lateStyles.ts 가 한가할 때 받는다),
// 한 쪽만 쓰는 모양은 그 쪽의 *.css 로 옮겼다. 여기서 보는 것은 셋이다 — 크기, 빠진 import, 두 곳에 적힌 이름.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { gzipSync } from "node:zlib";
import autoprefixer from "autoprefixer";
import postcss, { type Rule } from "postcss";
import tailwind from "tailwindcss";
import { describe, expect, it } from "vitest";
import tailwindConfig from "../../../tailwind.config";
import { cssFiles, readCss } from "./siteCss";

const MAIN = "src/app/globals.css";
/** 한가할 때 누구에게나 온다 — 쓰는 쪽이 import 하지 않는다 */
const LATE = "src/app/late.css";
const own = cssFiles.filter((file) => file !== MAIN && file !== LATE);

const sources = new Map(readdirSync("src", { recursive: true, encoding: "utf8" })
  .map((file) => `src/${file.replace(/\\/g, "/")}`)
  .filter((file) => /\.tsx?$/.test(file) && !file.includes("__tests__") && !file.endsWith(".test.ts"))
  .map((file) => [file, readFileSync(file, "utf8")]));

/** 곧바로 불러오는 파일들(import() 로 나중에 받는 것은 빼고) */
const importsOf = new Map([...sources].map(([file, text]) => [file, [...text.matchAll(/^(?:import|export)\s(?!type\b)(?:[^"';]*?from\s+)?["']([^"']+)["']/gm)].flatMap(([, name]) => {
  const base = name.startsWith("@/") ? `src/${name.slice(2)}` : name.startsWith(".") ? path.posix.join(path.posix.dirname(file), name) : "";
  const found = base && [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`, `${base}/index.tsx`].find((f) => sources.has(f) || (f.endsWith(".css") && existsSync(f)));
  return found ? [found] : [];
})]));
function reach(file: string): Set<string> {
  const seen = new Set<string>();
  const stack = [file];
  while (stack.length) {
    const next = stack.pop()!;
    if (seen.has(next)) continue;
    seen.add(next);
    stack.push(...(importsOf.get(next) ?? []));
  }
  return seen;
}

/** 그 파일과, 그 쪽을 감싸는 layout 들이 불러오는 것 모두 */
const onPageOf = (file: string) => {
  const dirs = file.startsWith("src/app/") ? path.posix.dirname(file).split("/") : [];
  const layouts = dirs.map((_, i) => `${dirs.slice(0, i + 1).join("/")}/layout.tsx`).filter((layout) => layout !== "src/app/layout.tsx" && sources.has(layout));
  return new Set([file, ...layouts].flatMap((f) => [...reach(f)]));
};

/** 파일이 정하는 클래스 이름. 다른 파일의 것을 거드는 이름(앞에 오는 조상, :is 안)은 여러 파일에 나와도 된다 */
const classesIn = (file: string) => {
  const names = new Set<string>();
  postcss.parse(readCss(file)).walkRules((rule: Rule) => {
    if (rule.parent?.type === "atrule" && /keyframes/.test((rule.parent as postcss.AtRule).name)) return;
    for (const selector of rule.selectors) for (const [, name] of selector.matchAll(/\.(-?[a-z][\w-]*)/g)) names.add(name);
  });
  return names;
};

/** 파일이 보는 표시(data-*) */
const marksIn = (file: string) => new Set([...readCss(file).replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/\[(data-[\w-]+)/g)].map((m) => m[1]));

describe("스타일 파일", () => {
  it("모든 쪽이 첫 그림 전에 받는 globals.css 는 gzip 37.6KB 를 넘지 않는다(글꼴 범위 1.9KB 는 siteFontRanges 시험이 따로 본다)", async () => {
    // 게시 빌드보다 0.3KB 쯤 크게 나온다(줄이는 도구가 조금 다르다). 넘으면: 한 쪽만 쓰는 모양을 그 쪽의 *.css 로, 누른 뒤의 것은 late.css 로 옮긴다
    const nano = createRequire(import.meta.url)("next/dist/compiled/cssnano-simple");
    const built = await postcss([tailwind(tailwindConfig), autoprefixer]).process(readCss(MAIN), { from: MAIN });
    const small = await postcss([nano({}, postcss)]).process(built.css, { from: undefined });
    expect(gzipSync(small.css, { level: 9 }).length).toBeLessThanOrEqual(37_600);
    // class 속성을 보는 고르개가 조상이나 가짜 요소(::placeholder)와 만나면, 쪽을 열며 html 의 class 가 바뀌는 순간 문서 전체의 스타일을 다시 셈한다
    // (2026-12-28 실측: 쪽마다 10~75ms). 글 모양(prose)의 것은 tailwind.config.ts 가 클래스 고르개로 바꾼다. 회색 이름(gray·slate)의 placeholder 색은 쓰지 않는다
    const heavy = [...small.css.matchAll(/([^{}]*\[class[^{}]*)\{/g)].map((m) => m[1]).filter((selector) => /\[class[^\]]*not-prose|::(?:-moz-)?placeholder$/.test(selector.trim()));
    expect(heavy).toEqual([]);
  }, 60_000);

  it("조각 옆의 스타일은 그 이름을 쓰는 파일이 모두 불러온다", () => {
    const missing: string[] = [];
    // 모든 쪽에 있는 이름(막대 .ms-fill, 초점 테두리 .ms-focus-inset …)에 덧붙인 규칙은 그 이름을 쓰는 곳 모두의 것이 아니다
    const everywhere = classesIn(MAIN);
    for (const css of own) {
      const names = [...classesIn(css)].filter((name) => !everywhere.has(name) && !["dark", "group", "prose", "my-2"].includes(name));
      if (!names.length) expect(readCss(css), css).toMatch(/^\S*\[data-/m); // 표시(data-*)만으로 된 파일
      for (const [file, text] of sources) {
        // 주석에 적힌 이름은 쓰는 것이 아니다
        const code = text.replace(/\/\*[\s\S]*?\*\/|(^|\s)\/\/[^\n]*/g, "$1");
        const used = names.filter((name) => new RegExp(`["'\`\\s]${name}(?=["'\`\\s])`).test(code));
        if (used.length && !onPageOf(file).has(css)) missing.push(`${file}: ${used.join(" ")} ← ${css}`);
      }
    }
    // 서버·엔진의 순수 함수가 이름만 적는 곳 — 그 표시를 화면에 넣는 조각이 스타일을 불러온다
    // 머리글의 찾는 칸은 창과 함께 온다: 창의 내용(SearchBody)이 스타일을 갖고, 칸은 창이 열린 뒤에만 보인다
    expect(missing.filter((line) => !/^src\/lib\/(?:readingMarks|guideLooks|payAdjust)\.ts: |^src\/components\/header\/HeaderSearch\.tsx: ms-quick-font ←/.test(line))).toEqual([]);
  });

  it("한 파일만 보는 표시(data-*)를 다는 화면도 그 파일을 불러온다", () => {
    const where = new Map<string, string[]>();
    for (const file of cssFiles) for (const mark of marksIn(file)) where.set(mark, [...(where.get(mark) ?? []), file]);
    // 여러 조각이 함께 쓰는 표시(장면·기다림·처음 보임)는 그것을 보는 파일이 여럿이다
    // 값이 있을 때만 다는 표시(data-lit), 드럼(Reels)이 안에 있을 때만 뜻이 있는 표시(data-ms-live), 머리글이 나중에 채우는 404 의 자리는 뺀다
    const single = [...where].filter(([mark, files]) => files.length === 1 && own.includes(files[0]) && !/^data-(?:lit|ms-live|missing-\w+)$/.test(mark));
    expect(single.length).toBeGreaterThan(10);
    const missing: string[] = [];
    for (const [mark, [css]] of single) for (const [file, text] of sources) {
      if (!file.endsWith(".tsx") || !new RegExp(`\\s${mark}(?=[=\\s/>])`).test(text.replace(/\/\*[\s\S]*?\*\/|(^|\s)\/\/[^\n]*/g, "$1"))) continue;
      if (!onPageOf(file).has(css)) missing.push(`${file}: ${mark} ← ${css}`);
    }
    expect(missing).toEqual([]);
  });

  it("같은 규칙을 두 파일에 적지 않는다 — 키프레임과 홀로 선 클래스", () => {
    const frames = cssFiles.flatMap((file) => [...readCss(file).matchAll(/@keyframes ([\w-]+)/g)].map((m) => m[1]));
    expect(frames.filter((name, i) => frames.indexOf(name) !== i)).toEqual([]);
    const alone = cssFiles.flatMap((file) => {
      const names = new Set<string>();
      postcss.parse(readCss(file)).each((node) => {
        if (node.type === "rule") for (const selector of node.selectors) if (/^\.[a-z][\w-]*$/.test(selector)) names.add(selector);
      });
      return [...names];
    });
    expect(alone.filter((name, i) => alone.indexOf(name) !== i)).toEqual([]);
  });

  it("late.css 는 엔진과 따로, 누구에게나 온다 — 첫 그림에 필요한 자리는 여기에 두지 않는다", () => {
    expect(sources.get("src/lib/lateStyles.ts")).toContain('if (typeof window !== "undefined") import("@/app/late.css")');
    const starter = sources.get("src/components/motion/MotionRuntime.tsx")!;
    expect(starter.indexOf("lateStyles();")).toBeLessThan(starter.indexOf("!motionAllowed()"));
    // 말풍선은 스타일이 늦게 와도 줄을 밀지 않고, 그동안에도 바탕이 있어 읽힌다
    expect(sources.get("src/components/ShareButtons.tsx")).toContain('"ms-note absolute z-20 rounded-xl bg-card ');
    expect(sources.get("src/components/Header.tsx")).toContain('className="ms-nav-strip absolute opacity-0"');
    // 곧바로 불러오면 모든 쪽의 첫 그림이 다시 기다린다. 나중에 받는 조각(불꽃, 휴대폰 메뉴)만 불러온다
    const users = [...sources.keys()].filter((file) => importsOf.get(file)!.includes(LATE));
    expect(users.sort()).toEqual(["src/components/header/menuExtras.ts", "src/lib/motion/burst.ts"]);
  });

  it("쪽마다 제 스타일을 한 파일로 받는다 — 서로 다른 쪽의 파일을 합치지 않는다", () => {
    expect(readFileSync("next.config.mjs", "utf8")).toContain("cssChunking: false,");
  });
});
