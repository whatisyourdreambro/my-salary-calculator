// /calc/hd-hyundai-bonus 면책 안내 마지막 문장 (2026-11-15 N2-calc-09 calc-02-F01 안내 줄)
//
// 2026 임단협은 10/27 가결됐으므로 '2026년 최종 합의 미확정.' 은 틀린 문장. 2026년분 지급률(763%)도 2026-12-30 보도돼 '미반영' 문장을 뺐다(2027-01-02).
// 줄은 GuideMidAd 아래·쿠팡 배너와 calc 레이아웃 광고 위 — 한글 8자 그대로, 공백 하나 줄어 14px 144.25px -> 140.74px.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const page = readFileSync(resolve(process.cwd(), "src/app/calc/hd-hyundai-bonus/page.tsx"), "utf8");

describe("HD현대중공업 면책 안내 (calc-02-F01)", () => {
  it("2026년분 지급률이 들어온 뒤라 '미반영'과 '최종 합의 미확정' 문장이 없다", () => {
    expect(page).not.toContain("2026년분 지급률 미반영");
    expect(page).toContain("2025·2026년 실 지급 보도 기반 추정.");
    expect(page).not.toContain("2026년 최종 합의 미확정");
  });
});
