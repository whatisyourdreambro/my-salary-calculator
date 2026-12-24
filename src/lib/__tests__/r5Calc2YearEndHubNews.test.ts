// R5 CALC2 (2026-11-18) RL-27 T10c — /year-end-tax-2027 허브 '올해 달라진 점·변경사항' 3행(CalcResultAd 와 InArticleAd 사이, 광고 위).
// 2026년 귀속 확정 개정만: 1행 카드 공제 자녀 한도(조특법 §126의2⑩), 2행 보육수당(그대로), 3행 교육비·예체능·배우자 월세(소득세법 §59의4③,
// 조특법 §95의2②). 투표 전 정부안 행은 뺀다(R5 규칙 6). 3행 유지(seasonAboveAdListGuard). 이 커밋만 되돌리면 이 파일도 빠진다.
import { describe, expect, it } from "vitest";
import { YEAR_END_NEWS } from "@/data/yearEndTaxHub";

describe("연말정산 허브 올해 달라진 점 — 2026년 귀속 확정 개정 3행", () => {
  it("행 문구·날짜", () => {
    expect(YEAR_END_NEWS).toEqual([
      { date: "2026-01", text: "카드 공제 한도 자녀 1명 +50만·2명 이상 +100만원(7천만원 초과 절반)" },
      { date: "2026-01", text: "보육수당 비과세 한도 자녀 1인당 월 20만원 적용" },
      { date: "2026-01", text: "대학생 교육비 소득요건 폐지·초1~2 예체능 학원비·별거 배우자 월세 공제" },
    ]);
  });
  it("투표 전 정부안 표현이 없다", () => {
    for (const r of YEAR_END_NEWS) for (const w of ["정부안", "국회 통과", "올해가 마지막", "세제개편안"]) expect(r.text, w).not.toContain(w);
  });
});
