// 헤더 시즌 메뉴 2027 공무원 봉급표 문구 고정 (PT-05, SEO 신선도 정비 2026-09-29)
//
//  - 3.9% 는 2026-12-02 국회를 통과한 2027년 예산의 총보수 인상률이다. 봉급표는 공무원보수규정 공포로 확정되므로 헤더 드롭다운
//    네 시즌 세트 모두 '예산 3.9%' 로만 쓰고 '인상 확정'으로 적지 않는다(2026-12-25 '예산안' 에서 바꿈). 비활성 SEP 세트 SeasonalLinks 제목의 '인상 확정(예산안)' 자기모순도 다시 들어오면 안 된다.
//  - 원래 publicPayLinks2026.test.ts 에 붙어 있던 단언이다. 그 파일은 10/15 슬롯 커밋(4f34e3b7)이 만들므로,
//    10/2 에 나가는 문구 정정(beb4fab8)과 함께 돌도록 독립 파일로 떼어 냈다.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("헤더 시즌 메뉴 2027 봉급표 문구 (PT-05)", () => {
  it("모든 시즌 세트에서 3.9% 인상으로 쓴다 — 2026-12-29 국무회의 의결, 봉급표는 공포 전", () => {
    const src = readFileSync("src/config/seasonLinks.ts", "utf8");
    expect(src.match(/2027 공무원 봉급표 — 3\.9% 인상"/g)).toHaveLength(4);
    expect(src).not.toContain("예산안 3.9%");
    expect(src).not.toMatch(/봉급표[^"]*확정/);
    expect(readFileSync("src/app/table/2026/SeasonalLinks.tsx", "utf8")).not.toContain("인상 확정(예산안)");
  });
});
