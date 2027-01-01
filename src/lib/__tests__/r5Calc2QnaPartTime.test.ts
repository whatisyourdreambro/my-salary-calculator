// R5 CALC2 (2026-11-18) RL-50 T21b 1/2 — /qna '실업급여 받는 중에 알바하면 안 되나요? 신고해야 하나요?'
// 결론(GuideMidAd 위, 18px 굵게)과 상세 4줄(InArticleAd 위)의 비공식 기준(월 60만원 소득, 5년 박탈, 수급 기간 연장)을 공식 기준으로.
// 10월 86730d3aec21 의 최종 문구(운영 폭 이하로 실측)에 '일용직 등'만 더 지웠다(일용 근로는 그날 취업으로 본다 — 생활법령 실업의 인정).
// 이 커밋만 되돌리면 이 파일도 빠진다.
import { describe, expect, it } from "vitest";
import { qnaData } from "@/data/qnaData";

const item = () => {
  const q = qnaData.find((x) => x.question === "실업급여 받는 중에 알바하면 안 되나요? 신고해야 하나요?");
  if (!q) throw new Error("missing qna");
  return q;
};
const shape = (s: string) => s.split(" ").map((w) => `${[...w].filter((c) => /[가-힣]/.test(c)).length}|${[...w].filter((c) => !/[가-힣]/.test(c)).join("")}`);

describe("실업급여 알바 Q&A — 공식 기준", () => {
  it("결론: 남은 일수 이월 (종전과 어절 구성이 같아 폭 동일)", () => {
    const c = item().answer.conclusion;
    expect(c).toBe("신고하면 일한 날은 급여가 차감되지만 남은 일수가 이월됩니다. 신고 안 하면 부정수급으로 반환 + 추가 징수까지 맞습니다.");
    expect(shape(c)).toEqual(shape("신고하면 일한 날은 급여가 차감되지만 수급 기간이 연장됩니다. 신고 안 하면 부정수급으로 반환 + 추가 징수까지 맞습니다."));
  });
  // 2027-01-01 부터 취업으로 보는 기준이 월 60시간에서 월 보수 80만원으로 바뀌었다(고용보험법 시행규칙 제92조 제1호, 고용노동부령 제495호 2026-12-31)
  it("상세: 짧은 알바도 인정일 신고, 수급기간 안 총액, 5년 박탈 없음, 월 60만원 기준 없음", () => {
    const d = item().answer.details;
    expect(d).toEqual([
      "<strong>취업 신고 의무:</strong> 하루나 몇 시간만 한 알바도 일한 날은 그다음 실업인정일에 신고해야 합니다.",
      "<strong>일한 날 처리:</strong> 취업한 날은 구직급여 지급 대상에서 제외되고, 그만큼 지급 일수가 뒤로 밀립니다. 수급기간 안에서 총액 유지.",
      "<strong>부정수급 제재:</strong> 신고 없이 수령 시 받은 급여 전액 반환 + 추가 징수(최대 5배) + 그 뒤 급여 지급 중단.",
      "<strong>취업으로 보는 기준:</strong> 2027년부터 한 달 보수를 80만원 이상으로 정하거나 3개월 이상 이어서 일하면 취업입니다.",
    ]);
    const all = d.join(" ");
    for (const bad of ["60만원 초과", "60만원 이하", "5년간 수급 자격 박탈", "급여 총액은 줄지 않습니다", "일용직 등"]) expect(all).not.toContain(bad);
  });
});
