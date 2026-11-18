// R5 TABLES — 실수령액 표 8종 사실·구조화 데이터 고정 (RL-40 재착지, 2026-11-18)
//
//  - 표 8종 Dataset JSON-LD 는 적용 연도(temporalCoverage)를 밝힌다 (10월 647e31b79).
//  - 2026 주급·시급 Dataset 설명은 모호한 '최신 세법 기준' 대신 실제 계산 기준을 밝힌다.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");

describe("표 8종 Dataset temporalCoverage", () => {
  for (const y of ["2026", "2027"]) {
    for (const t of ["annual", "monthly", "weekly", "hourly"]) {
      it(`/table/${y}/${t} 는 temporalCoverage ${y} 를 넘긴다`, () => {
        expect(read(`src/app/table/${y}/${t}/page.tsx`)).toContain(`temporalCoverage: "${y}"`);
      });
    }
  }
});

describe("2026 주급·시급 Dataset 설명", () => {
  it("모호한 '최신 세법 기준' 대신 계산 기준(비과세·가족 수·간이세액표 적용일)을 밝힌다", () => {
    for (const t of ["weekly", "hourly"]) {
      const src = read(`src/app/table/2026/${t}/page.tsx`);
      expect(src).not.toContain("최신 세법 기준");
      expect(src).toContain("SALARY_MODEL_2026.defaultConditions");
      expect(src).toContain("근로소득 간이세액표(2026년 3월 1일 지급분부터)");
    }
  });
});
