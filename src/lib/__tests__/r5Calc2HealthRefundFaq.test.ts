// R5 CALC2 (2026-11-18) RL-27 T11b 1/2 — /health-insurance-fee-2026 접힌 FAQ '본인부담상한제는 무엇인가요?'(닫힌 details, FAQPage JSON-LD).
// 상한 초과금 사후환급은 지급동의계좌를 등록한 사람만 자동 입금되고 나머지는 8월 말 안내문을 받은 뒤 신청한다(보건복지부 2026-08-30,
// 국민건강보험법 제91조 3년 소멸시효). 투표에 묶인 정부안 문구는 쓰지 않는다(R5 규칙 6).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const answer = () => {
  const src = readFileSync("src/app/health-insurance-fee-2026/page.tsx", "utf8");
  const m = src.match(/q: "본인부담상한제는 무엇인가요\?",\s*a: "([^"]+)"/);
  if (!m) throw new Error("FAQ not found");
  return m[1];
};

describe("건보료 계산기 본인부담상한제 FAQ — 안내 뒤 신청", () => {
  it("8월 말 안내 뒤 신청, 지급동의계좌면 자동 입금, 3년 이내", () => {
    const a = answer();
    expect(a).toContain("다음해 8월 말 공단 안내를 받은 뒤 신청하면 환급됩니다(지급동의계좌를 등록해 두면 이후 자동 입금, 신청은 3년 이내).");
    expect(a).not.toContain("별도 신청 없이 환급");
    expect(a).not.toContain("8월 자동 환급");
  });
  it("이 답에 투표 전 정부안 표현이 없다", () => {
    for (const w of ["정부안", "국회 통과", "올해가 마지막"]) expect(answer()).not.toContain(w);
  });
});
