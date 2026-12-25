// 데이터 모듈 동결값 회귀 테스트 (2026-09-05, 10배 계획 L13b ① — 7종 계산기 Client 인라인 상수 → data.ts 분리)
//
// 기대값은 화면 데이터의 "동결 스냅샷"이다(2026-12-25 에 고침: 보도로 확인되는 값은 800% 뿐이고 나머지는 가정·어림값 — data.ts 주석).
// 새 지급률 보도로 data.ts 를 갱신할 때는 이 파일의 동결값도 같은 커밋에서 갱신한다
// (bonusData.ts 프로필·verify-bonus-data.mjs 와 3중 정합). jsdom 없음 — 순수 데이터만 검증.
import { describe, expect, it } from "vitest";
import { DEFAULT_BASIC_MANWON, DEFAULT_SCENARIO_ID, SCENARIOS } from "./data";

describe("posco-bonus/data 동결값", () => {
  it("SCENARIOS — 800% 는 흑자 때 최소치(보도), 100%·400% 는 가정값", () => {
    expect(SCENARIOS).toEqual([
      { id: "deficit", label: "적자기 (100%)", percent: 100, hint: "가정값" },
      { id: "middle", label: "중간 (400%)", percent: 400, hint: "가정값" },
      { id: "profit", label: "흑자 (800%)", percent: 800, hint: "흑자 때 최소치 보도" },
      { id: "super", label: "슈퍼사이클 (1,000%)", percent: 1000, hint: "2021 영업익 9조 수준" },
    ]);
  });
  it("기본값", () => {
    expect(DEFAULT_BASIC_MANWON).toBe(450);
    expect(DEFAULT_SCENARIO_ID).toBe("profit");
  });
});
