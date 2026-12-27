// 계산기 마지막 광고 아래의 글은 그 쪽에서만 받는다 (2026-12-27, 구역 D)
// 종전에는 26쪽의 글이 calc/layout 의 청크 하나에 모여 계산기 270여 쪽의 첫 스크립트에 8KB 씩 실렸다.
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/calc" }));

import { CALC_AFTER_ADS_GROUPS } from "@/components/CalcAfterAdsLink";
import { CALC_NEWS_NOTE_SLUGS } from "@/components/CalcNewsNote";
import type { AfterTexts } from "@/components/calc-after/texts";
import { CALC_AFTER_ADS_FACTS, CALC_AFTER_ADS_LINKS, CALC_NEWS_NOTES } from "@/components/calc-after/all";

const read = (file: string) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const files = readdirSync("src/components/calc-after/data").filter((f) => f !== "shared.ts").map((f) => `/calc/${f.replace(/\.ts$/, "")}`);

describe("계산기마다 나눠 받는 글", () => {
  it("화면의 자리와 글 목록이 하나씩 짝이다 — 한쪽에만 있으면 글이 조용히 사라진다", () => {
    const paths = (slugs: Iterable<string>) => [...slugs].map((slug) => `/calc/${slug}`).sort();
    expect(paths(CALC_NEWS_NOTE_SLUGS)).toEqual(Object.keys(CALC_NEWS_NOTES).sort());
    expect(paths(Object.keys(CALC_AFTER_ADS_GROUPS))).toEqual([...new Set([...CALC_AFTER_ADS_LINKS.keys(), ...CALC_AFTER_ADS_FACTS.keys()])].sort());
  });
  it("글이 있는 계산기는 한 묶음에만 들어 있고, 자리 표가 그 묶음을 가리킨다", async () => {
    const groups: Record<string, Record<string, AfterTexts>> = {
      top: (await import("@/components/calc-after/groups/top")).default,
      bonus: (await import("@/components/calc-after/groups/bonus")).default,
      simple: (await import("@/components/calc-after/groups/simple")).default,
    };
    expect(Object.values(groups).flatMap((texts) => Object.keys(texts)).sort()).toEqual(files.map((path) => path.slice("/calc/".length)).sort());
    for (const path of files) {
      const slug = path.slice("/calc/".length), [group] = Object.keys(groups).filter((name) => groups[name][slug]);
      const data = (await import(`../../components/calc-after/data/${slug}.ts`)) as AfterTexts, own = groups[group][slug];
      expect([own.news, own.links, own.facts], path).toEqual([data.news, data.links, data.facts]);
      expect(CALC_NEWS_NOTE_SLUGS.has(slug), path).toBe(Boolean(data.news));
      if (data.news) expect(group, path).toBe("bonus"); // CalcNewsNote 는 이 묶음만 받는다
      expect(CALC_AFTER_ADS_GROUPS[slug], path).toBe(data.links || data.facts ? group : undefined);
      expect(data.news, path).toBe(CALC_NEWS_NOTES[path]);
      expect(data.links, path).toBe(CALC_AFTER_ADS_LINKS.get(path));
      expect(data.facts, path).toBe(CALC_AFTER_ADS_FACTS.get(path));
    }
  });
  it("클라이언트 쪽 파일은 글을 정적으로 가져오지 않는다", () => {
    for (const file of ["src/app/calc/layout.tsx", "src/components/CalcNewsNote.tsx", "src/components/CalcAfterAdsLink.tsx", "src/components/calc-after/NewsView.tsx", "src/components/calc-after/LinksView.tsx"]) {
      expect(read(file), file).not.toMatch(/from "[^"]*calc-after\/(all|data|groups)/);
    }
  });
});
