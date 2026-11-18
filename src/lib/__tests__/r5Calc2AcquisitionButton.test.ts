// R5 CALC2 (2026-11-18) N2-lib-07 3단계(lib-b10-F04) — /tools/real-estate/acquisition-tax 본문 3번째 섹션 문단(GuideMidAd 위).
// 10/04(352451886)에 버튼 이름이 '2주택 이상' -> '8% 중과 가정'으로 바뀌었는데 본문은 옛 이름을 가리켰다. 새 문장은 한글 17/19·공백 6/6·
// 그 밖 7/6 이고 16px 줄바꿈 모형에서 줄이 늘 수 있는 폭은 158~175px 뿐(이 문단의 실제 폭은 320px 화면에서도 약 250px).
// 이 커밋만 되돌리면 이 파일도 빠진다.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getToolContent } from "@/lib/toolContent";

describe("취득세 도구 본문 — 실제 버튼 이름 '8% 중과 가정'", () => {
  it("본문 문장과 버튼 라벨이 같다", () => {
    const paras = getToolContent("/tools/real-estate/acquisition-tax")?.sections?.flatMap((s) => s.paragraphs ?? []) ?? [];
    const p = paras.find((x) => x.includes("본 계산기의")) ?? "";
    expect(p.endsWith("본 계산기의 '8% 중과 가정'은 8%로만 계산합니다.")).toBe(true);
    expect(paras.join(" ")).not.toContain("'2주택 이상'은");
    expect(readFileSync("src/app/tools/real-estate/acquisition-tax/page.tsx", "utf8")).toContain('l:"8% 중과 가정"');
  });
});
