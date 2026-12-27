// 계산기 마지막 광고 아래의 글은 그 쪽에서만 받는다 (2026-12-27, 구역 D)
// 종전에는 26쪽의 글이 calc/layout 의 청크 하나에 모여 계산기 270여 쪽의 첫 스크립트에 8KB 씩 실렸다.
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/calc" }));

import { CALC_AFTER_ADS_SLOTS } from "@/components/CalcAfterAdsLink";
import { CALC_NEWS_NOTE_SLOTS } from "@/components/CalcNewsNote";
import { CALC_AFTER_ADS_FACTS, CALC_AFTER_ADS_LINKS, CALC_NEWS_NOTES } from "@/components/calc-after/all";

const read = (file: string) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const files = readdirSync("src/components/calc-after/data").filter((f) => f !== "shared.ts").map((f) => `/calc/${f.replace(/\.ts$/, "")}`);

describe("계산기마다 나눠 받는 글", () => {
  it("화면의 자리와 글 목록이 하나씩 짝이다 — 한쪽에만 있으면 글이 조용히 사라진다", () => {
    expect(Object.keys(CALC_NEWS_NOTE_SLOTS)).toEqual(Object.keys(CALC_NEWS_NOTES));
    expect(Object.keys(CALC_AFTER_ADS_SLOTS).sort()).toEqual([...new Set([...CALC_AFTER_ADS_LINKS.keys(), ...CALC_AFTER_ADS_FACTS.keys()])].sort());
    expect(files.sort()).toEqual([...new Set([...Object.keys(CALC_NEWS_NOTES), ...Object.keys(CALC_AFTER_ADS_SLOTS)])].sort());
  });
  it("자리마다 자기 파일의 자기 글을 넣는다", async () => {
    const news = read("src/components/CalcNewsNote.tsx"), links = read("src/components/CalcAfterAdsLink.tsx");
    for (const path of files) {
      const slug = path.slice("/calc/".length), from = `  "${path}": dynamic(() => import("@/components/calc-after/data/${slug}").then((m) => () =>`;
      const data = (await import(`../../components/calc-after/data/${slug}.ts`)) as Record<string, unknown>;
      expect(news.includes(`${from} <NewsView item={m.news} />)),`), path).toBe(Boolean(data.news));
      const props = ["facts", "links"].filter((key) => data[key]).map((key) => `${key}={m.${key}}`).join(" ");
      expect(links.includes(`${from} <LinksView ${props} />)),`), path).toBe(Boolean(props));
      expect(data.news, path).toBe(CALC_NEWS_NOTES[path]);
      expect(data.links, path).toBe(CALC_AFTER_ADS_LINKS.get(path));
      expect(data.facts, path).toBe(CALC_AFTER_ADS_FACTS.get(path));
    }
  });
  it("클라이언트 쪽 파일은 글을 정적으로 가져오지 않는다", () => {
    for (const file of ["src/app/calc/layout.tsx", "src/components/CalcNewsNote.tsx", "src/components/CalcAfterAdsLink.tsx", "src/components/calc-after/NewsView.tsx", "src/components/calc-after/LinksView.tsx"]) {
      expect(read(file), file).not.toMatch(/from "[^"]*calc-after\/(all|data)/);
    }
  });
});
