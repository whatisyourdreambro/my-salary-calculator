// R5 CALC2 (2026-11-18) RL-26 T05a/T05b-5 2/2 — /calc/wedding-cost-quick 광고 위 문구에서 출처 없는 결혼정보회사 평균(2.5~3억)을 뺀다.
// 결과 칸 안내(note, CalcResultAd 바로 위 12px)는 더 짧은 문장으로, 계산 방식 설명(GuideMidAd 위·meta 재료)은 그 문장 절반을
// 지우고 '그중'을 같은 폭의 '대개'로 — 어느 폭에서도 줄 수가 늘 수 없는 삭제다. 이 커밋만 되돌리면 이 파일·freeze 칸·fixture 항목도 빠진다.
import { describe, expect, it } from "vitest";
import { getCalculatorBySlug } from "@/lib/simpleCalculators";

const em = (s: string) =>
  [...s].reduce((sum, ch) => sum + (/[가-힣]/.test(ch) ? 0.864 : /[0-9]/.test(ch) ? 0.6 : ch === " " ? 0.251 : 0.45), 0);

describe("결혼 평균 비용 — 광고 위 출처 없는 평균 삭제", () => {
  const c = getCalculatorBySlug("wedding-cost-quick");
  if (!c) throw new Error("missing");
  const d = Object.fromEntries(c.fields.map((f) => [f.name, f.defaultValue])) as Record<string, number>;
  it("결과 칸 안내: 세 항목 단순 합산, 축의금 미반영 (종전보다 짧다)", () => {
    const note = c.compute(d).note ?? "";
    expect(note).toBe("세 항목 단순 합산. 축의금 수입은 빼지 않음.");
    expect(em(note)).toBeLessThan(em("결혼정보회사 평균 약 2.5~3억. 신혼집 비중 가장 큼."));
  });
  it("설명: 결혼정보회사·2.5~3억 문구가 없고 나머지 문장은 그대로", () => {
    const e = c.explanation ?? "";
    expect(e).not.toContain("결혼정보회사");
    expect(e).not.toContain("2.5~3억");
    expect(e).toContain("예단·예물 등이 포함됩니다. 대개 신혼집(전세보증금 또는 주택 매입) 마련 비용이 가장 큰 비중을 차지합니다. 예식 자체 비용은");
  });
});
