// R5 CALC2 (2026-11-18) RL-50 T21b 2/2 — /qna '실업급여 받고 재취업하면 남은 급여는 어떻게 되나요?' 상세(InArticleAd 위).
// 조기재취업수당: 소정급여일수 2분의 1 이상 남기고 재취업 + 12개월 이상 계속 고용, 청구는 재취업일부터 12개월이 지난 뒤
// (생활법령 조기재취업 수당). 마지막 줄은 10월안('12개월이 꼭 지나야 신청할 수 있습니다')이 200px 근처 폭에서 한 줄 늘어
// 더 짧은 '12개월이 지나야 신청합니다'로 했다. 이 커밋만 되돌리면 이 파일도 빠진다.
import { describe, expect, it } from "vitest";
import { qnaData } from "@/data/qnaData";

describe("실업급여 재취업 Q&A — 조기재취업수당 공식 요건", () => {
  it("상세 첫 줄·마지막 줄", () => {
    const q = qnaData.find((x) => x.question === "실업급여 받고 재취업하면 남은 급여는 어떻게 되나요?");
    const d = q?.answer.details ?? [];
    expect(d[0]).toBe("<strong>조기재취업수당 조건:</strong> 소정 급여 일수 절반 이상 남기고 재취업(12개월 이상 계속 고용), 취업일 전날까지 구직급여를 수령하고 있어야 합니다.");
    expect(d[3]).toBe("<strong>신청 시점:</strong> 재취업일부터 12개월이 지나야 신청합니다.");
    const all = d.join(" ");
    for (const bad of ["30일 이상 남은", "6개월 이상 근무 예정", "12개월 이내에 신청"]) expect(all).not.toContain(bad);
    expect(q?.answer.conclusion).toBe("재취업 시 남은 급여 일수의 50%를 '조기재취업수당'으로 한꺼번에 받을 수 있습니다.");
  });
});
