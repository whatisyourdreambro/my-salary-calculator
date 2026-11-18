// R5 CALC2 (2026-11-18) N2-lib-07 1단계(lib-b10-F02) — /tools/deposit 본문 목록 첫 줄(CalcResultAd 와 GuideMidAd 사이, 광고 위).
// 조세특례제한법 제88조의2(법률 제21223호, 2026-01-01 시행): 비과세종합저축 가입 대상 '만 65세 이상 거주자' -> '기초연금 수급자'.
// 새 문장은 한글 52/54·공백 11/14·그 밖 11/12 로 모든 글자 종류에서 종전 이하이고, 16px 줄바꿈 모형에서 줄이 늘 수 있는 폭은
// 185~197px 뿐이다(이 목록의 실제 글 폭은 320px 화면에서도 약 237px — ToolPageContent page-width·max-w-3xl·ms-panel). 이 커밋만 되돌리면 이 파일도 빠진다.
import { describe, expect, it } from "vitest";
import { getToolContent } from "@/lib/toolContent";

const kinds = (s: string) => ({
  hangul: [...s].filter((c) => /[가-힣]/.test(c)).length,
  space: [...s].filter((c) => c === " ").length,
  other: [...s].filter((c) => !/[가-힣 ]/.test(c)).length,
});
const OLD = "비과세종합저축: 만 65세 이상, 장애인, 기초생활수급자, 독립유공자 등이 대상이며 전 금융기관 합산 5,000만원까지 이자소득세가 면제됩니다.";

describe("예적금 계산기 — 비과세종합저축 가입 대상", () => {
  it("기초연금 수급자·1인당 5,000만원, 글자 종류별로 종전 이하", () => {
    const items = getToolContent("/tools/deposit")?.sections?.flatMap((s) => s.list?.items ?? []) ?? [];
    const line = items.find((x) => x.startsWith("비과세종합저축:")) ?? "";
    expect(line).toBe("비과세종합저축: 기초연금 수급자, 장애인, 기초생활수급자, 독립유공자 등이 대상이며 1인당 5,000만원까지 이자소득세가 면제됩니다.");
    expect(items.join(" ")).not.toContain("만 65세 이상, 장애인");
    const a = kinds(line);
    const b = kinds(OLD);
    expect(a.hangul).toBeLessThanOrEqual(b.hangul);
    expect(a.space).toBeLessThanOrEqual(b.space);
    expect(a.other).toBeLessThanOrEqual(b.other);
  });
});
