// 데이터 모듈 동결값 회귀 테스트 (2026-09-05, 10배 계획 L13b ① — 7종 계산기 Client 인라인 상수 → data.ts 분리)
//
// 기대값은 화면 데이터의 "동결 스냅샷"이다(2026-12-25 에 보도로 확인되는 지급률로 바꿨다).
// 새 지급률 보도로 data.ts 를 갱신할 때는 이 파일의 동결값도 같은 커밋에서 갱신한다
// (bonusData.ts 프로필·verify-bonus-data.mjs 와 3중 정합). jsdom 없음 — 순수 데이터만 검증.
import { describe, expect, it } from "vitest";
import {
  DEFAULT_NAVER_STOCK,
  DEFAULT_PI_PERCENT,
  DEFAULT_RSU_SHARES,
  DEFAULT_SALARY_MANWON,
  PI_SCENARIOS,
} from "./data";

describe("naver-bonus/data 동결값", () => {
  it("PI_SCENARIOS — 2025년분 보도 등급(뉴스1 2026-03-10)을 정수로 반올림한 값", () => {
    expect(PI_SCENARIOS).toEqual([
      { value: 10, label: "10% (B)" },
      { value: 16, label: "16% (A)" },
      { value: 26, label: "26% (Ss)" },
      { value: 40, label: "40% (Sss)" },
    ]);
    expect(PI_SCENARIOS.map((s) => s.value)).toContain(DEFAULT_PI_PERCENT);
  });
  it("기본값", () => {
    expect(DEFAULT_SALARY_MANWON).toBe(8000);
    expect(DEFAULT_NAVER_STOCK).toBe(160_000);
    expect(DEFAULT_RSU_SHARES).toBe(50);
  });
});
