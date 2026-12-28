// 사이트의 스타일 전부를 이은 글 — 모든 쪽이 받는 globals.css, 한가할 때 받는 late.css, 쓰는 조각 옆에 둔 *.css (2026-12-28 나눔).
// 규칙이 어느 파일에 있는지는 styleFiles.test.ts 가 따로 본다. CSS 모듈(*.module.css)은 넣지 않는다.
import { readdirSync, readFileSync } from "node:fs";

export const cssFiles = readdirSync("src", { recursive: true, encoding: "utf8" })
  .map((file) => `src/${file.replace(/\\/g, "/")}`)
  .filter((file) => file.endsWith(".css") && !file.endsWith(".module.css"))
  .sort();

export const readCss = (file: string) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");

export const siteCss = cssFiles.map(readCss).join("\n");

/** 한 쪽만 쓰는 모양(`.lotto-fbc02d { @apply … }`)의 이름을 원래 낱말로 풀어 쓴 글 — 색과 크기를 소스의 글자로 보는 시험이 쓴다 */
export const spellOut = (source: string, file: string) =>
  [...readCss(file).matchAll(/^\.([\w-]+) \{ @apply ([^;]+); \}$/gm)].reduce(
    (text, [, name, words]) => text.replace(new RegExp(`(?<=["'\`\\s])${name}(?=["'\`\\s])`, "g"), words), source);
