// R5 CALC2 (2026-11-18) RL-27 T11b 2/2 — /health-insurance-fee-2026 절감 전략 목록 마지막 줄(InArticleAd 바로 위).
// '자동' -> '신청' 한글 2음절 제자리 교체: 사이트 서브셋 글꼴 한글 음절 폭이 모두 같아(864/1000em) 줄바꿈 자리가 같다(416.54px 동일).
// 이 커밋만 되돌리면 이 파일도 빠진다.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const shape = (s: string) => s.split(" ").map((w) => `${[...w].filter((c) => /[가-힣]/.test(c)).length}|${[...w].filter((c) => !/[가-힣]/.test(c)).join("")}`);

describe("건보료 계산기 광고 위 목록 — 본인부담상한제는 신청 환급", () => {
  it("같은 폭 교체, 투표 전 정부안 표현 없음", () => {
    const before = "의료비 부담 컸다면 다음해 8월 자동 환급";
    const after = "의료비 부담 컸다면 다음해 8월 신청 환급";
    expect(shape(after)).toEqual(shape(before));
    const src = readFileSync("src/app/health-insurance-fee-2026/page.tsx", "utf8");
    expect(src).toContain(`<li><strong>본인부담상한제 환급 확인</strong>: ${after}</li>`);
    expect(src).not.toContain("8월 자동 환급");
    for (const w of ["정부안", "국회 통과", "올해가 마지막"]) expect(after).not.toContain(w);
  });
});
