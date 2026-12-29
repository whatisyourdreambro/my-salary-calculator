// 사이트 글꼴 여섯 조각이 실제로 가진 글자 — 시험이 함께 쓴다 (2026-12-28).
// siteFonts.generated.ts 의 unicode-range 는 브라우저에 알리는 범위라 파일이 가진 글자보다 넓다(fonts/README.md "알리는 범위").
// 한국어 조각의 글자는 korean-subsets.json, 영문 조각의 글자는 그 범위 그대로다.
import { readFileSync } from "node:fs";
import subsets from "@/app/fonts/korean-subsets.json";

const codes = (text: string) => [...text].map((ch) => ch.codePointAt(0)!);

const latin = /const latin = localFont\(\{[\s\S]*?prop: "unicode-range", value: "([^"]+)"/.exec(readFileSync("src/app/fonts/siteFonts.generated.ts", "utf8"))![1]
  .split(",")
  .flatMap((part) => {
    const [first, last = first] = part.trim().slice(2).split("-").map((v) => parseInt(v, 16));
    return Array.from({ length: last - first + 1 }, (_, i) => first + i);
  });

/** 거의 모든 쪽이 받는 두 조각(영문·공통 한국어)의 글자 — 메뉴와 홈의 글은 이 안의 글자만 쓴다 */
export const baseGlyphs = new Set([...latin, ...codes(subsets.commonCharacters)]);
/** 여섯 조각 모두의 글자 — 여기에 없는 글자는 그 글자만 시스템 글꼴로 보인다 */
export const allGlyphs = new Set([...baseGlyphs, ...subsets.extraCharacters.flatMap(codes)]);
/** 글 가운데 glyphs 에 없는 글자 */
export const outside = (text: string, glyphs: ReadonlySet<number> = allGlyphs) =>
  [...new Set([...text].filter((ch) => ch.codePointAt(0)! > 127 && !glyphs.has(ch.codePointAt(0)!)))];
