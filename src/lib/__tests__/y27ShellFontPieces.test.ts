// 머리글·바닥글·시즌 메뉴의 글자는 기본 글꼴 조각 안에 있어야 한다(2026-12-25).
// PC 메뉴는 닫혀 있어도 그려져 있어, 여기에 드문 글자가 하나라도 있으면 거의 모든 쪽이 글꼴 조각(개당 약 90KB)을 더 받는다.
// '재미용 논리 퀴즈'의 두 글자(논·퀴) 때문에 2,450여 쪽이 두 조각을 더 받던 일이 있었다.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import subsets from "@/app/fonts/korean-subsets.json";

const FILES = [
  "src/components/header/navConfig.ts",
  "src/components/header/navConfigEn.ts",
  "src/components/header/DesktopDropdown.tsx",
  "src/components/header/MobileDropdown.tsx",
  "src/config/seasonLinks.ts",
  "src/components/Header.tsx",
  "src/components/Footer.tsx",
];
const base = new Set(subsets.commonCharacters);
const extra = new Set(subsets.extraCharacters.join(""));
const withoutComments = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/[^\n]*/g, "$1");

describe("머리글·바닥글 글자와 글꼴 조각", () => {
  it.each(FILES)("%s 의 글자는 기본 조각에 있다", (file) => {
    const text = withoutComments(readFileSync(file, "utf8"));
    expect([...new Set(text)].filter((ch) => extra.has(ch) && !base.has(ch))).toEqual([]);
  });
});
