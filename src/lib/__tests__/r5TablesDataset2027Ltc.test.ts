// R5 TABLES — 2027 표 4종 Dataset 설명의 장기요양 13.90% (N2-app-data-pages-10, 2026-11-18)
//
//  - datasetLd 설명이 확정된 장기요양 13.90% 를 적용 요율로 밝힌다(보이지 않음).
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");

describe("2027 표 4종 Dataset 설명 — 장기요양 13.90% 확정 반영 (app-data-pages-b04-F04 1단계)", () => {
  // 2026년 제5차 장기요양위원회 2026-10-30 의결: 2027 건강보험료 대비 13.90% (소득 대비 0.9994%)
  for (const t of ["annual", "monthly", "weekly", "hourly"]) {
    it(`/table/2027/${t} Dataset 설명이 장기요양 13.90% 를 적용 요율로 밝힌다`, () => {
      const src = read(`src/app/table/2027/${t}/page.tsx`);
      expect(src).toMatch(/\(건강보험 3\.595%·장기요양 13\.90%(?:·고용보험 1\.0%)? 적용/);
      expect(src).not.toContain("(건강보험 3.595% 적용, 고용보험");
    });
  }
});
