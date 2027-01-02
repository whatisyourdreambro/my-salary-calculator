// 데이터 모듈 동결값 회귀 테스트 (2026-09-05, 10배 계획 L13b ① — 7종 계산기 Client 인라인 상수 → data.ts 분리)
//
// 기대값은 분리 직전 Client.tsx 인라인 리터럴을 그대로 복사한 "동결 스냅샷"이다.
// 새 지급률 보도로 data.ts 를 갱신할 때는 이 파일의 동결값도 같은 커밋에서 갱신한다
// (bonusData.ts 프로필·verify-bonus-data.mjs 와 3중 정합). jsdom 없음 — 순수 데이터만 검증.
import { describe, expect, it } from "vitest";
import { ANNUAL_PER_BASIC, DEFAULT_BASIC_MANWON, SCENARIOS } from "./data";

describe("hd-hyundai-bonus/data 동결값", () => {
  it("SCENARIOS — 보도된 지급률(2027-01-02 갱신: 2026년분 763%)", () => {
    expect(SCENARIOS).toEqual([
      { id: "average", label: "2025 연말 (638%)", percent: 638, hint: "옛 미포는 559%" },
      { id: "current", label: "2026 연말 (763%)", percent: 763, hint: "비연봉제 지급률" },
      { id: "samho", label: "HD현대삼호 (1,000%)", percent: 1000, hint: "추가분 포함 상한" },
      { id: "extra", label: "추가분 포함 (800%)", percent: 800, hint: "2025년분 상단" },
    ]);
  });
  it("기본값", () => {
    expect(DEFAULT_BASIC_MANWON).toBe(250);
    expect(ANNUAL_PER_BASIC).toBe(28);
    // 기본값의 추정 연봉 7,000만원 = 회사가 밝힌 2025년 고정연봉 비관리직 6,300만 ~ 관리직 8,900만원(남) 사이
    expect(DEFAULT_BASIC_MANWON * ANNUAL_PER_BASIC).toBeGreaterThan(6300);
    expect(DEFAULT_BASIC_MANWON * ANNUAL_PER_BASIC).toBeLessThan(8900);
  });
});
