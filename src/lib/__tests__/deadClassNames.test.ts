// 이름만 있고 색이 나오지 않는 스타일을 막는다 (2026-12-25).
// 색 이름 electric·navy 가 tailwind.config 에 없어서 bg-navy(복사 알림·홈 화면 추가 안내·SK하이닉스 카드), bg-electric/10,
// border-electric-20 등 30여 종 약 300곳이 빌드 CSS 에 생기지 않았다. 흰 글씨만 남아 밝은 화면에서 읽을 수 없는 곳도 있었다.
// 소스의 클래스 이름을 모아 Tailwind 로 실제로 만들어 보고, 생기지 않는 색 이름이 있으면 실패한다(약 2초).
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import postcss from "postcss";
import tailwindcss from "tailwindcss";
import { beforeAll, describe, expect, it } from "vitest";
import config from "../../../tailwind.config";

const PREFIX = "bg|text|border(?:-[trblxy])?|ring|from|via|to|accent|outline|decoration|fill|stroke|divide|caret|placeholder";
/** 이 사이트가 쓰는 색 이름 — 숫자·투명도가 붙은 꼴까지 본다 */
const COLOR = "electric|navy|canvas|muted-blue|faint-blue|link|primary|secondary|card|popover|background|foreground|muted|accent|destructive|danger|success|warning|input|ring|light|dark|brand|slate|blue";
const CLASS = new RegExp(`^(?:[a-z0-9_[\\]&=.>*:()-]+:)*-?(?:${PREFIX})-(?:${COLOR})(?:-[a-z0-9-]+)?(?:/(?:\\d+|\\[[^\\]]+\\]))?$`);

const files: string[] = [];
const walk = (dir: string) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== "__tests__") walk(path);
    } else if (/\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)) files.push(path);
  }
};
walk("src");

const used = new Map<string, string>();
for (const file of files) {
  const source = readFileSync(file, "utf8").replace(/^\s*(?:\/\/|\*|\{\/\*).*$/gm, "");
  for (const word of source.split(/[\s"'`{}$<>,;]+/)) if (CLASS.test(word) && word.split("[").length === word.split("]").length && !used.has(word)) used.set(word, file.replace(/\\/g, "/"));
}

/** CSS 선택자 → 클래스 이름 */
const unescapeCss = (name: string) => name.replace(/\\([0-9a-f]{1,6}) |\\(.)/gi, (_all, hex: string, ch: string) => (hex ? String.fromCodePoint(parseInt(hex, 16)) : ch));

let known: Set<string>;
beforeAll(async () => {
  const css = readFileSync("src/app/globals.css", "utf8");
  const result = await postcss([tailwindcss({ ...config, content: [{ raw: [...used.keys()].join(" "), extension: "html" }] } as never)]).process(css, { from: undefined });
  known = new Set([...result.css.matchAll(/\.((?:\\[0-9a-f]{1,6} |\\.|[\w-])+)/gi)].map(([, name]) => unescapeCss(name)));
}, 30_000);

describe("이름만 있고 색이 나오지 않는 스타일", () => {
  it("소스에서 색 클래스를 충분히 모았다", () => {
    expect(used.size).toBeGreaterThan(200);
    for (const name of ["bg-navy", "bg-electric/10", "border-electric-20", "text-navy"]) expect(used.has(name), name).toBe(true);
  });
  it("모은 색 클래스가 모두 CSS 로 만들어진다", () => {
    const missing = [...used].filter(([name]) => !known.has(name)).map(([name, file]) => `${name} (${file})`);
    expect(missing).toEqual([]);
  });
});
