// R5 TABLES — /table/2026/hourly Q&A 카드 2027 최저임금 의결 -> 확정 (RL-40 647e31b79 재착지, 2026-11-18)
//
//  - 2027 최저임금 시간급 10,700원은 2026-08-05 고용노동부 결정 고시 뒤라 '확정'으로 쓴다.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");

describe("2026 시급 표 Q&A 카드", () => {
  it("2027 최저임금 10,700원은 8/5 결정 고시 뒤라 '확정'으로 쓴다 (의결은 7/14 최저임금위원회 단계)", () => {
    const src = read("src/app/table/2026/hourly/page.tsx");
    expect(src).toContain("<strong>10,700원</strong>으로 확정됐습니다.");
    expect(src).not.toContain("으로 의결되어");
  });
});
