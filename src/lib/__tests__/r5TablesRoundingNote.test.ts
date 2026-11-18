// R5 TABLES — 2027 연봉·월급 표의 '원 단위 처리 차이' 문장 삭제 (N2-lib-08 A 후속, 2026-11-18)
//
//  - 요율 코어도 10원 미만 절사를 하므로 두 표를 직접 뺀 값과 '요율 비교' 열이 같다 — 차이 안내는 거짓.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");

describe("2027 연봉·월급 표의 원 단위 처리 차이 안내 (N2-lib-08 A 뒤 거짓)", () => {
  it("요율 코어도 10원 절사를 하므로 '두 표를 직접 뺀 값과 소액 차이' 문장을 싣지 않는다", () => {
    for (const t of ["annual", "monthly"]) {
      const src = read(`src/app/table/2027/${t}/page.tsx`);
      expect(src).not.toContain("원 단위 처리 방식이 달라");
      expect(src).not.toContain("소액 차이가 날 수 있습니다");
    }
    // 같은 문단·답변의 나머지 문장은 그대로
    expect(read("src/app/table/2027/annual/page.tsx")).toContain("는 같은 계산 모형에서 요율만 바꾼 값입니다.");
    expect(read("src/app/table/2027/monthly/page.tsx")).toContain("건강보험은 3.595%, 고용보험은 2026년 값을 적용합니다.\",");
  });
});
