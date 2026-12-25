// R5 TABLES — 2026 월급·주급·시급 표 H1 '미리보기' -> '표' (N2-app-data-pages-10, 2026-11-18)
//
//  - 적용 중인 표를 미리보기라 부르지 않는다. 2027 표 4종도 2027-01-01 부터 '표'.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");

describe("2026 월급·주급·시급 표 H1 — 올해 표를 '미리보기'라 부르지 않는다 (app-data-pages-b04-F07)", () => {
  for (const t of ["monthly", "weekly", "hourly"]) {
    it(`/table/2026/${t} 제목 끝말은 '표'`, () => {
      const src = read(`src/app/table/2026/${t}/page.tsx`);
      const title = src.slice(src.indexOf("title={"), src.indexOf("description={"));
      expect(title).toMatch(/<span[^>]*>\s*표\s*<\/span>/);
      expect(title).not.toContain("미리보기");
      expect(src).not.toContain("미리 확인해보세요");
    });
  }
  it("2027 표 4종의 제목 끝말도 '표' — 미리보기·선반영이라 부르지 않는다", () => {
    for (const t of ["annual", "monthly", "weekly", "hourly"]) {
      const src = read(`src/app/table/2027/${t}/page.tsx`);
      const title = src.slice(src.indexOf("title={"), src.indexOf("description={"));
      expect(title).toMatch(/<span[^>]*>\s*표\s*<\/span>/);
      expect(src).not.toMatch(/미리보기|선반영/);
    }
  });
});
