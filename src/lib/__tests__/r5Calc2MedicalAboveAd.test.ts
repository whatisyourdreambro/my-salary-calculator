// R5 CALC2 (2026-11-18) RL-26 T05a/T05b-4 2/2 — /calc/medical-expense-coverage 광고 위 문구.
// 계산 방식 설명(GuideMidAd 위·meta 재료), 공식(InArticleAd 위), FAQ1 질문 summary 와 유의사항 1·3(calc/layout 광고 위).
// 바뀐 문구는 모두 종전보다 좁다(사이트 서브셋 글꼴 16px 줄바꿈 모형으로 150~1000px 폭에서 줄 수 증가 0 — 커밋 본문).
// 여기서는 문구와 글자 종류별 폭 근사(한글 0.864em·숫자 약 0.6em·공백 0.251em)가 종전 이하인지를 고정한다.
// 이 커밋만 되돌리면 이 파일과 calcDescriptionFreeze 의 해당 칸·fixture 항목이 함께 빠진다.
import { describe, expect, it } from "vitest";
import { getCalculatorBySlug } from "@/lib/simpleCalculators";

const em = (s: string) =>
  [...s].reduce((sum, ch) => sum + (/[가-힣]/.test(ch) ? 0.864 : /[0-9]/.test(ch) ? 0.6 : ch === " " ? 0.251 : 0.45), 0);
const calc = () => {
  const c = getCalculatorBySlug("medical-expense-coverage");
  if (!c) throw new Error("missing");
  return c;
};

describe("실손보험 청구 가능액 — 광고 위 사실 정정 (금융위원회 2024-06-07·2026-05-06)", () => {
  it("설명: 보장률 50~90%, 갱신 주기는 약관마다 다름(근거 없는 5년 갱신 삭제)", () => {
    const e = calc().explanation ?? "";
    expect(e.startsWith("실손의료보험(실손보험)은 병원비 본인부담금의 50~90%를 보장하는 보험으로,")).toBe(true);
    expect(e.endsWith("도수치료·MRI 등 일부는 한도가 제한됩니다. 갱신 주기는 약관마다 다릅니다.")).toBe(true);
    expect(e).not.toContain("5년마다");
    expect(em("갱신 주기는 약관마다 다릅니다.")).toBeLessThanOrEqual(em("갱신형이라 5년마다 보험료가 바뀝니다."));
  });
  it("공식 50~90%, FAQ1 질문 1~5세대", () => {
    const c = calc();
    expect(c.formula).toContain("× 보장률 (50~90%)");
    expect(c.faqs?.[0]?.q).toBe("1~5세대 실손보험의 차이는?");
  });
  it("유의사항 1·3: 약관별 갱신·4세대 매년 조정, 중복 가입은 비례보상", () => {
    const cv = calc().caveats ?? [];
    expect(cv[0]).toBe("갱신 주기와 인상 폭은 약관마다 다르며 4세대는 매년 조정됩니다.");
    expect(cv[2]).toBe("중복 가입해도 실제 낸 의료비 안에서 나눠 보상(비례보상)합니다.");
    expect(em(cv[0])).toBeLessThanOrEqual(em("실손보험은 갱신형이며 5년마다 보험료가 인상됩니다(평균 10~30%)."));
    expect(em(cv[2])).toBeLessThanOrEqual(em("실손보험은 중복 가입해도 1개사에서만 보장받으므로 한 개만 유지하면 됩니다."));
    expect(cv.join(" ")).not.toContain("1개사에서만");
  });
});
