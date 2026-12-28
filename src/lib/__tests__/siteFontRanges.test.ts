// 글꼴 파일이 브라우저에 알리는 범위(unicode-range)와 실제로 가진 글자 (2026-12-28, fonts/README.md "알리는 범위").
// 브라우저는 --font-site-sans 의 차례대로 찾는다: 범위에 든 첫 글꼴을 부르고, 그 글꼴에 글자가 없으면 다음으로 넘어간다.
// 범위를 잘못 적으면 흔한 글자 하나 때문에 모든 쪽이 파일을 더 받는다 — 글자마다 부르는 파일을 셈해 막는다.
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import subsets from "@/app/fonts/korean-subsets.json";
import { allGlyphs, baseGlyphs } from "./fontPieces";

const source = readFileSync("src/app/fonts/siteFonts.generated.ts", "utf8");
const stack = [...source.matchAll(/const (\w+) = localFont\(\{[\s\S]*?variable: "([^"]+)"[\s\S]*?prop: "unicode-range", value: "([^"]+)"/g)].map(([, name, variable, value]) => ({
  name,
  variable,
  value,
  range: value.split(",").map((part) => {
    const [first, last = first] = part.slice(2).split("-").map((v) => parseInt(v, 16));
    return [first, last] as const;
  }),
}));
const holds: Record<string, Set<number>> = Object.fromEntries([["korean", subsets.commonCharacters], ...subsets.extraCharacters.map((text, i) => [`koreanExtra${i + 1}`, text])].map(([name, text]) => [name, new Set([...text].map((ch) => ch.codePointAt(0)!))]));
holds.latin = new Set([...baseGlyphs].filter((code) => !holds.korean.has(code)));

/** 이 글자를 그리려고 차례로 부르는 파일 */
function asked(code: number): string[] {
  const names: string[] = [];
  for (const { name, range } of stack) {
    if (!range.some(([first, last]) => code >= first && code <= last)) continue;
    names.push(name);
    if (holds[name].has(code)) break;
  }
  return names;
}

describe("글꼴 파일이 알리는 범위", () => {
  it("선언한 차례가 글꼴 목록의 차례와 같다", () => {
    const listed = /--font-site-sans:\s*([^;]+);/.exec(readFileSync("src/app/globals.css", "utf8"))![1];
    expect([...listed.matchAll(/var\((--font-pretendard[\w-]*)\)/g)].map((m) => m[1])).toEqual(stack.map((font) => font.variable));
    expect(stack.map((font) => font.name)).toEqual(["latin", "korean", "koreanExtra1", "koreanExtra2", "koreanExtra3", "koreanExtra4"]);
  });

  it("글자마다 제 파일을 찾고, 두 기본 파일의 글자는 다른 파일을 부르지 않는다", () => {
    for (const { name } of stack) {
      for (const code of holds[name]) {
        const files = asked(code);
        const letter = `${String.fromCodePoint(code)} (${name})`;
        expect(files[files.length - 1], letter).toBe(name);
        if (/^(latin|korean|koreanExtra1)$/.test(name)) expect(files, letter).toEqual([name]);
        else expect(files.length, letter).toBeLessThanOrEqual(3);
      }
    }
    expect(allGlyphs.size).toBe(3029);
  });

  it("범위 목록은 짧다 — 모든 쪽이 첫 그림 전에 기다리는 스타일 파일에 들어간다", () => {
    expect(gzipSync(stack.map((font) => font.value).join("\n"), { level: 9 }).length).toBeLessThan(2_100);
  });
});
